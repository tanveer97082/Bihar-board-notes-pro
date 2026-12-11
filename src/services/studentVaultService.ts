import { initializeApp, deleteApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  doc,
  collection,
  query,
  orderBy,
  limit,
  setDoc,
  getDoc,
  getDocs,
  onSnapshot,
  writeBatch,
  serverTimestamp,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  initResilientFirestore,
  OperationType,
  handleFirestoreError,
  isValidPersonalConfig,
  type PersonalFirebaseConfig,
  type StorageMode,
} from './masterFirebase';

const STUDENT_VAULT_APP_NAME = 'studentVault';
const ENCRYPTED_VAULT_KEY_PREFIX = 'bseb_encrypted_local_vault_v1_';

export interface VaultTestHistoryEntry {
  id: string;
  title: string;
  subjectId: string;
  mode: string;
  score: number;
  maxMarks: number;
  percentage: number;
  accuracyPct: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  durationSec: number;
  timestampIso: string;
}

export interface VaultFocusLogEntry {
  id: string;
  subjectId: string;
  chapterId: number;
  totalMinutes: number;
  sessions: number;
  updatedAt: string;
}

export interface VaultBookmarkEntry {
  id: string;
  subjectId: string;
  chapterId: number;
  title: string;
  savedAt: string;
}

export interface StudentVaultSnapshot {
  storageMode: StorageMode;
  projectId: string | null;
  connected: boolean;
  lastSyncedAt: string | null;
  streakDays: number;
  avgScorePct: number;
  testsCompleted: number;
  dailyGoalQ: number;
  completedChapters: Record<string, number>;
  testHistory: VaultTestHistoryEntry[];
  focusLogs: VaultFocusLogEntry[];
  bookmarks: VaultBookmarkEntry[];
}

export interface StudentVaultSyncCallbacks {
  onSnapshotUpdate: (snapshot: StudentVaultSnapshot) => void;
  onSyncError?: (message: string) => void;
}

let vaultApp: FirebaseApp | null = null;
let vaultDb: Firestore | null = null;
let vaultConfigActive: PersonalFirebaseConfig | null = null;
let activeListeners: Unsubscribe[] = [];
let activeSyncUid = '';
let lastWrittenSignature = '';
let debounceTimer: number | null = null;

let currentSnapshot: StudentVaultSnapshot = {
  storageMode: 'local_fallback',
  projectId: null,
  connected: false,
  lastSyncedAt: null,
  streakDays: 1,
  avgScorePct: 0,
  testsCompleted: 0,
  dailyGoalQ: 25,
  completedChapters: {},
  testHistory: [],
  focusLogs: [],
  bookmarks: [],
};

// ==================== BYOB DOC-TIMESTAMP REGISTRY (SEC-17) ====================
// The generated personal-vault rules enforce spec invariant #5:
//   create → createdAt == request.time AND updatedAt == request.time
//   update → updatedAt == request.time AND createdAt preserved
// Merge writes keep untouched fields, so each push only needs to know whether a
// doc already exists remotely AND whether it already carries a server createdAt:
//   known + has createdAt → write only updatedAt (merge preserves createdAt)
//   known legacy / unknown → write createdAt + updatedAt as serverTimestamp()
const vaultDocTimestamps: Record<
  'testHistory' | 'chapterProgress' | 'focusLogs' | 'bookmarks',
  Map<string, boolean>
> = {
  testHistory: new Map(),
  chapterProgress: new Map(),
  focusLogs: new Map(),
  bookmarks: new Map(),
};

let vaultSummaryHasCreatedAt = false;

function hasServerCreatedAt(data: unknown): boolean {
  return (
    !!data &&
    typeof data === 'object' &&
    'createdAt' in (data as Record<string, unknown>) &&
    (data as Record<string, unknown>).createdAt != null
  );
}

/** Converts Firestore Timestamp | ISO string | null into an ISO string for the UI. */
function isoFromUnknown(value: unknown): string {
  if (typeof value === 'string') return value;
  const maybeDate = (value as { toDate?: () => Date } | null)?.toDate;
  if (typeof maybeDate === 'function') {
    try {
      return (value as { toDate: () => Date }).toDate().toISOString();
    } catch {
      // fall through to a safe default
    }
  }
  return new Date().toISOString();
}

/**
 * One-time bounded seeding (4 reads, same limits as the live listeners) so the very
 * first push right after connect still writes spec-compliant timestamps instead of
 * waiting for the real-time listeners to populate the registry.
 */
async function seedVaultDocTimestamps(db: Firestore): Promise<void> {
  try {
    const [history, chapters, focus, marks] = await Promise.all([
      getDocs(query(collection(db, 'test_history'), orderBy('timestampIso', 'desc'), limit(50))),
      getDocs(query(collection(db, 'chapter_progress'), limit(150))),
      getDocs(query(collection(db, 'focus_logs'), orderBy('updatedAt', 'desc'), limit(60))),
      getDocs(query(collection(db, 'bookmarks'), limit(100))),
    ]);
    history.docs.forEach((d) => vaultDocTimestamps.testHistory.set(d.id, hasServerCreatedAt(d.data())));
    chapters.docs.forEach((d) => vaultDocTimestamps.chapterProgress.set(d.id, hasServerCreatedAt(d.data())));
    focus.docs.forEach((d) => vaultDocTimestamps.focusLogs.set(d.id, hasServerCreatedAt(d.data())));
    marks.docs.forEach((d) => vaultDocTimestamps.bookmarks.set(d.id, hasServerCreatedAt(d.data())));
  } catch {
    // Non-fatal: pushes fall back to create-style timestamps until listeners warm the registry.
  }
}

function clearVaultDocTimestamps(): void {
  vaultDocTimestamps.testHistory.clear();
  vaultDocTimestamps.chapterProgress.clear();
  vaultDocTimestamps.focusLogs.clear();
  vaultDocTimestamps.bookmarks.clear();
  vaultSummaryHasCreatedAt = false;
}

export function getActiveStudentVaultDb(): Firestore | null {
  return vaultDb;
}

export function getActiveStudentVaultSnapshot(): StudentVaultSnapshot {
  return currentSnapshot;
}

/**
 * Drops the in-memory vault snapshot on sign-out so the next user on a shared
 * device never sees the previous student's cached progress (SEC-20).
 */
export function resetStudentVaultSnapshot(): StudentVaultSnapshot {
  lastWrittenSignature = '';
  lastEmittedSnapshotSignature = '';
  clearVaultDocTimestamps();
  currentSnapshot = {
    storageMode: 'local_fallback',
    projectId: null,
    connected: false,
    lastSyncedAt: null,
    streakDays: 1,
    avgScorePct: 0,
    testsCompleted: 0,
    dailyGoalQ: 25,
    completedChapters: {},
    testHistory: [],
    focusLogs: [],
    bookmarks: [],
  };
  return currentSnapshot;
}

let snapshotEmitTimer: number | null = null;
let lastEmittedSnapshotSignature = '';

function computeSnapshotSignature(snap: StudentVaultSnapshot): string {
  return JSON.stringify({
    mode: snap.storageMode,
    projectId: snap.projectId,
    connected: snap.connected,
    streakDays: snap.streakDays,
    avgScorePct: snap.avgScorePct,
    testsCompleted: snap.testsCompleted,
    dailyGoalQ: snap.dailyGoalQ,
    completedChapters: snap.completedChapters,
    testHistory: snap.testHistory.map((h) => `${h.id}:${h.score}:${h.percentage}:${h.timestampIso}`),
    focusLogs: snap.focusLogs.map((f) => `${f.id}:${f.totalMinutes}:${f.sessions}`),
    bookmarks: snap.bookmarks.map((b) => `${b.id}:${b.title}`),
  });
}

export async function disconnectStudentVault(): Promise<void> {
  if (debounceTimer !== null) {
    window.clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  if (snapshotEmitTimer !== null) {
    window.clearTimeout(snapshotEmitTimer);
    snapshotEmitTimer = null;
  }
  activeListeners.forEach((unsub) => {
    try {
      unsub();
    } catch {
      // ignore
    }
  });
  activeListeners = [];
  activeSyncUid = '';
  lastWrittenSignature = '';
  lastEmittedSnapshotSignature = '';
  clearVaultDocTimestamps();
  vaultDb = null;
  vaultConfigActive = null;

  if (vaultApp) {
    const appToDelete = vaultApp;
    vaultApp = null;
    try {
      await deleteApp(appToDelete);
    } catch {
      // ignore
    }
  }
  // Clean up any stray named instance
  const existing = getApps().find((a) => a.name === STUDENT_VAULT_APP_NAME);
  if (existing) {
    try {
      await deleteApp(existing);
    } catch {
      // ignore
    }
  }
  currentSnapshot = {
    ...currentSnapshot,
    connected: false,
    projectId: null,
  };
}

/**
 * Dynamically initializes the secondary named Firebase App ("studentVault")
 * from the signed-in student's personalFirebaseConfig and attaches real-time
 * onSnapshot listeners so every device, WebView, and AI Studio preview stays
 * synced immediately without relying on localStorage as primary source of truth.
 */
export async function connectStudentVault(params: {
  uid: string;
  storageMode: StorageMode;
  personalFirebaseConfig: PersonalFirebaseConfig | null;
  callbacks: StudentVaultSyncCallbacks;
}): Promise<StudentVaultSnapshot> {
  await disconnectStudentVault();
  activeSyncUid = params.uid;

  if (params.storageMode !== 'personal_firebase' || !isValidPersonalConfig(params.personalFirebaseConfig)) {
    const localData = await loadEncryptedLocalVault(params.uid);
    currentSnapshot = {
      ...localData,
      storageMode: 'local_fallback',
      projectId: null,
      connected: true,
    };
    params.callbacks.onSnapshotUpdate(currentSnapshot);
    return currentSnapshot;
  }

  const cfg = params.personalFirebaseConfig;
  try {
    vaultApp = initializeApp(cfg, STUDENT_VAULT_APP_NAME);
    vaultDb = initResilientFirestore(vaultApp);
    vaultConfigActive = cfg;
    // Seed doc-existence registry so the first push satisfies the hardened temporal rules (SEC-17).
    void seedVaultDocTimestamps(vaultDb);
    currentSnapshot = {
      ...currentSnapshot,
      storageMode: 'personal_firebase',
      projectId: cfg.projectId,
      connected: true,
      lastSyncedAt: new Date().toISOString(),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    params.callbacks.onSyncError?.(`Could not connect personal vault (${cfg.projectId}): ${msg}`);
    const localData = await loadEncryptedLocalVault(params.uid);
    currentSnapshot = {
      ...localData,
      storageMode: 'local_fallback',
      projectId: null,
      connected: false,
    };
    params.callbacks.onSnapshotUpdate(currentSnapshot);
    return currentSnapshot;
  }

  const db = vaultDb;
  const flushEmit = () => {
    snapshotEmitTimer = null;
    const candidate: StudentVaultSnapshot = {
      ...currentSnapshot,
      storageMode: 'personal_firebase',
      projectId: cfg.projectId,
      connected: true,
      lastSyncedAt: currentSnapshot.lastSyncedAt || new Date().toISOString(),
    };
    const sig = computeSnapshotSignature(candidate);
    if (sig === lastEmittedSnapshotSignature) return;
    lastEmittedSnapshotSignature = sig;
    currentSnapshot = {
      ...candidate,
      lastSyncedAt: new Date().toISOString(),
    };
    params.callbacks.onSnapshotUpdate(currentSnapshot);
  };
  const emit = () => {
    if (snapshotEmitTimer !== null) {
      window.clearTimeout(snapshotEmitTimer);
    }
    snapshotEmitTimer = window.setTimeout(flushEmit, 450);
  };

  // 1. Real-time summary listener (streaks, daily goal, avg score)
  activeListeners.push(
    onSnapshot(
      doc(db, 'vault_state', 'summary'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data() as Record<string, unknown>;
          vaultSummaryHasCreatedAt = hasServerCreatedAt(d);
          currentSnapshot = {
            ...currentSnapshot,
            streakDays: Math.max(1, Number(d.streakDays || currentSnapshot.streakDays || 1)),
            avgScorePct: Math.max(0, Math.min(100, Number(d.avgScorePct || 0))),
            testsCompleted: Math.max(0, Number(d.testsCompleted || 0)),
            dailyGoalQ: Math.max(5, Math.min(200, Number(d.dailyGoalQ || 25))),
          };
          emit();
        }
      },
      (error) => {
        params.callbacks.onSyncError?.(error.message);
        try {
          handleFirestoreError(error, OperationType.GET, 'studentVault/vault_state/summary');
        } catch {
          // surfaced via onSyncError
        }
      },
    ),
  );

  // 2. Real-time test history listener (bounded to latest 50 tests)
  activeListeners.push(
    onSnapshot(
      query(collection(db, 'test_history'), orderBy('timestampIso', 'desc'), limit(50)),
      (snap) => {
        const rows: VaultTestHistoryEntry[] = snap.docs.map((d) => {
          const x = d.data() as Record<string, unknown>;
          return {
            id: d.id,
            title: String(x.title || 'BSEB Mock Test'),
            subjectId: String(x.subjectId || 'biology'),
            mode: String(x.mode || 'practice'),
            score: Number(x.score || 0),
            maxMarks: Math.max(1, Number(x.maxMarks || 70)),
            percentage: Math.max(0, Math.min(100, Number(x.percentage || 0))),
            accuracyPct: Math.max(0, Math.min(100, Number(x.accuracyPct || x.percentage || 0))),
            correctCount: Math.max(0, Number(x.correctCount || 0)),
            wrongCount: Math.max(0, Number(x.wrongCount || 0)),
            skippedCount: Math.max(0, Number(x.skippedCount || 0)),
            durationSec: Math.max(0, Number(x.durationSec || 0)),
            timestampIso: String(x.timestampIso || new Date().toISOString()),
          };
        });
        snap.docs.forEach((d) => vaultDocTimestamps.testHistory.set(d.id, hasServerCreatedAt(d.data())));
        currentSnapshot = { ...currentSnapshot, testHistory: rows, testsCompleted: rows.length };
        emit();
      },
      (error) => {
        params.callbacks.onSyncError?.(error.message);
      },
    ),
  );

  // 3. Real-time chapter completion listener (bounded to 150 chapters)
  activeListeners.push(
    onSnapshot(
      query(collection(db, 'chapter_progress'), limit(150)),
      (snap) => {
        const map: Record<string, number> = {};
        snap.docs.forEach((d) => {
          const x = d.data() as Record<string, unknown>;
          if (x.completed) {
            map[d.id] = Number(x.completedAtMs || Date.now());
          }
        });
        snap.docs.forEach((d) => vaultDocTimestamps.chapterProgress.set(d.id, hasServerCreatedAt(d.data())));
        currentSnapshot = { ...currentSnapshot, completedChapters: map };
        emit();
      },
      (error) => {
        params.callbacks.onSyncError?.(error.message);
      },
    ),
  );

  // 4. Real-time focus timer logs listener (bounded to 60 logs)
  activeListeners.push(
    onSnapshot(
      query(collection(db, 'focus_logs'), orderBy('updatedAt', 'desc'), limit(60)),
      (snap) => {
        const logs: VaultFocusLogEntry[] = snap.docs.map((d) => {
          const x = d.data() as Record<string, unknown>;
          return {
            id: d.id,
            subjectId: String(x.subjectId || 'biology'),
            chapterId: Number(x.chapterId || 1),
            totalMinutes: Math.max(0, Number(x.totalMinutes || 0)),
            sessions: Math.max(0, Number(x.sessions || 0)),
            updatedAt: isoFromUnknown(x.updatedAt),
          };
        });
        snap.docs.forEach((d) => vaultDocTimestamps.focusLogs.set(d.id, hasServerCreatedAt(d.data())));
        currentSnapshot = { ...currentSnapshot, focusLogs: logs };
        emit();
      },
      (error) => {
        params.callbacks.onSyncError?.(error.message);
      },
    ),
  );

  // 5. Real-time bookmarks listener (bounded to 100 bookmarks)
  activeListeners.push(
    onSnapshot(
      query(collection(db, 'bookmarks'), limit(100)),
      (snap) => {
        const bms: VaultBookmarkEntry[] = snap.docs.map((d) => {
          const x = d.data() as Record<string, unknown>;
          return {
            id: d.id,
            subjectId: String(x.subjectId || 'biology'),
            chapterId: Number(x.chapterId || 1),
            title: String(x.title || ''),
            savedAt: String(x.savedAt || new Date().toISOString()),
          };
        });
        snap.docs.forEach((d) => vaultDocTimestamps.bookmarks.set(d.id, hasServerCreatedAt(d.data())));
        currentSnapshot = { ...currentSnapshot, bookmarks: bms };
        emit();
      },
      (error) => {
        params.callbacks.onSyncError?.(error.message);
      },
    ),
  );

  emit();
  return currentSnapshot;
}

/**
 * Debounced push of student study state to their personal Firebase vault
 * (or encrypted local vault when storageMode === 'local_fallback').
 */
export function scheduleVaultProgressPush(payload: {
  uid: string;
  storageMode: StorageMode;
  streakDays: number;
  avgScorePct: number;
  dailyGoalQ: number;
  completedChapters: Record<string, number>;
  testHistory: VaultTestHistoryEntry[];
  focusLogs: VaultFocusLogEntry[];
  bookmarks: VaultBookmarkEntry[];
}): void {
  const sig = JSON.stringify({
    s: payload.streakDays,
    a: payload.avgScorePct,
    g: payload.dailyGoalQ,
    c: Object.keys(payload.completedChapters).sort(),
    t: payload.testHistory.slice(0, 20).map((h) => `${h.id}:${h.score}`),
    f: payload.focusLogs.slice(0, 30).map((l) => `${l.id}:${l.totalMinutes}`),
    b: payload.bookmarks.slice(0, 40).map((b) => b.id),
  });
  if (sig === lastWrittenSignature) return;
  lastWrittenSignature = sig;

  if (debounceTimer !== null) window.clearTimeout(debounceTimer);
  debounceTimer = window.setTimeout(() => {
    debounceTimer = null;
    void pushVaultProgressNow(payload);
  }, 1200);
}

export async function pushVaultProgressNow(payload: {
  uid: string;
  storageMode: StorageMode;
  streakDays: number;
  avgScorePct: number;
  dailyGoalQ: number;
  completedChapters: Record<string, number>;
  testHistory: VaultTestHistoryEntry[];
  focusLogs: VaultFocusLogEntry[];
  bookmarks: VaultBookmarkEntry[];
}): Promise<void> {
  if (payload.storageMode === 'local_fallback' || !vaultDb || !vaultConfigActive) {
    await saveEncryptedLocalVault(payload.uid || activeSyncUid || 'guest', {
      storageMode: 'local_fallback',
      projectId: null,
      connected: true,
      lastSyncedAt: new Date().toISOString(),
      streakDays: payload.streakDays,
      avgScorePct: payload.avgScorePct,
      testsCompleted: payload.testHistory.length,
      dailyGoalQ: payload.dailyGoalQ,
      completedChapters: payload.completedChapters,
      testHistory: payload.testHistory.slice(0, 50),
      focusLogs: payload.focusLogs.slice(0, 60),
      bookmarks: payload.bookmarks.slice(0, 100),
    });
    return;
  }

  const db = vaultDb;
  // SEC-17: personal-vault rules require createdAt/updatedAt == request.time on create
  // and createdAt preserved on update. Merge writes keep untouched fields, so updates
  // of already-provisioned docs only send updatedAt; new/legacy docs get both stamps.
  const temporalFieldsFor = (collection: keyof typeof vaultDocTimestamps, docId: string) =>
    vaultDocTimestamps[collection].get(docId) === true
      ? { updatedAt: serverTimestamp() }
      : { createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
  const clampNum = (value: number, min: number, max: number) =>
    Math.max(min, Math.min(max, Number.isFinite(value) ? value : min));

  try {
    const summarySnap = await getDoc(doc(db, 'vault_state', 'summary'));
    vaultSummaryHasCreatedAt = summarySnap.exists() && hasServerCreatedAt(summarySnap.data());
    await setDoc(
      doc(db, 'vault_state', 'summary'),
      {
        streakDays: Math.max(1, Math.round(payload.streakDays)),
        avgScorePct: Math.max(0, Math.min(100, Math.round(payload.avgScorePct))),
        testsCompleted: payload.testHistory.length,
        dailyGoalQ: Math.max(5, Math.min(200, Math.round(payload.dailyGoalQ))),
        completedChaptersCount: Object.keys(payload.completedChapters).length,
        ...(vaultSummaryHasCreatedAt ? {} : { createdAt: serverTimestamp() }),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );

    const batch = writeBatch(db);
    const written: { collection: keyof typeof vaultDocTimestamps; id: string }[] = [];
    let ops = 0;

    for (const h of payload.testHistory.slice(0, 25)) {
      const safeId = h.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 96);
      if (!safeId) continue;
      batch.set(
        doc(db, 'test_history', safeId),
        {
          title: h.title.slice(0, 140),
          subjectId: h.subjectId.slice(0, 32),
          mode: h.mode.slice(0, 32),
          score: clampNum(h.score, 0, 1000),
          maxMarks: clampNum(h.maxMarks, 1, 1000),
          percentage: clampNum(h.percentage, 0, 100),
          accuracyPct: clampNum(h.accuracyPct, 0, 100),
          correctCount: clampNum(h.correctCount, 0, 1000),
          wrongCount: clampNum(h.wrongCount, 0, 1000),
          skippedCount: clampNum(h.skippedCount, 0, 1000),
          durationSec: clampNum(h.durationSec, 0, 86400),
          timestampIso: h.timestampIso.slice(0, 64),
          ...temporalFieldsFor('testHistory', safeId),
        },
        { merge: true },
      );
      written.push({ collection: 'testHistory', id: safeId });
      ops++;
    }

    for (const [key, completedAtMs] of Object.entries(payload.completedChapters).slice(0, 100)) {
      const safeKey = key.replace(/[^a-zA-Z0-9_:-]/g, '_').replace(/:/g, '__').slice(0, 96);
      if (!safeKey) continue;
      batch.set(
        doc(db, 'chapter_progress', safeKey),
        {
          chapterKey: key.slice(0, 64),
          completed: true,
          completedAtMs: Math.max(0, Number(completedAtMs || Date.now())),
          ...temporalFieldsFor('chapterProgress', safeKey),
        },
        { merge: true },
      );
      written.push({ collection: 'chapterProgress', id: safeKey });
      ops++;
    }

    for (const f of payload.focusLogs.slice(0, 30)) {
      const safeId = f.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 96);
      if (!safeId) continue;
      batch.set(
        doc(db, 'focus_logs', safeId),
        {
          subjectId: f.subjectId.slice(0, 32),
          chapterId: clampNum(f.chapterId, 0, 10000),
          totalMinutes: clampNum(f.totalMinutes, 0, 1000000),
          sessions: clampNum(f.sessions, 0, 100000),
          ...temporalFieldsFor('focusLogs', safeId),
        },
        { merge: true },
      );
      written.push({ collection: 'focusLogs', id: safeId });
      ops++;
    }

    for (const b of payload.bookmarks.slice(0, 40)) {
      const safeId = b.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 96);
      if (!safeId) continue;
      batch.set(
        doc(db, 'bookmarks', safeId),
        {
          subjectId: b.subjectId.slice(0, 32),
          chapterId: clampNum(b.chapterId, 0, 10000),
          title: b.title.slice(0, 120),
          savedAt: b.savedAt.slice(0, 64),
          ...temporalFieldsFor('bookmarks', safeId),
        },
        { merge: true },
      );
      written.push({ collection: 'bookmarks', id: safeId });
      ops++;
    }

    if (ops > 0) {
      await batch.commit();
      // Optimistically mark committed docs as timestamp-bearing so later pushes preserve createdAt.
      written.forEach((w) => vaultDocTimestamps[w.collection].set(w.id, true));
    }
  } catch (err) {
    console.warn('Personal Firebase vault push deferred:', err);
  }
}

// ==================== ENCRYPTED LOCAL FALLBACK VAULT (WEBCRYPTO AES-GCM) ====================

async function deriveLocalCryptoKey(uid: string): Promise<CryptoKey | null> {
  if (typeof crypto === 'undefined' || !crypto.subtle) return null;
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(`bseb-local-vault::${uid}::${window.location.origin}`),
    { name: 'PBKDF2' },
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: enc.encode('bseb-notes-studio-v1-salt'),
      iterations: 60000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function saveEncryptedLocalVault(
  uid: string,
  snapshot: StudentVaultSnapshot,
): Promise<void> {
  const keyName = `${ENCRYPTED_VAULT_KEY_PREFIX}${uid}`;
  const json = JSON.stringify(snapshot);
  try {
    const cryptoKey = await deriveLocalCryptoKey(uid);
    if (cryptoKey) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const cipher = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        cryptoKey,
        new TextEncoder().encode(json),
      );
      window.localStorage.setItem(
        keyName,
        JSON.stringify({
          enc: 'aes-gcm-v1',
          iv: bytesToBase64(iv),
          ct: bytesToBase64(new Uint8Array(cipher)),
        }),
      );
      return;
    }
    window.localStorage.setItem(keyName, json);
  } catch {
    // ignore storage quota errors
  }
}

export async function loadEncryptedLocalVault(uid: string): Promise<StudentVaultSnapshot> {
  const empty: StudentVaultSnapshot = {
    storageMode: 'local_fallback',
    projectId: null,
    connected: true,
    lastSyncedAt: null,
    streakDays: 1,
    avgScorePct: 0,
    testsCompleted: 0,
    dailyGoalQ: 25,
    completedChapters: {},
    testHistory: [],
    focusLogs: [],
    bookmarks: [],
  };
  try {
    const raw = window.localStorage.getItem(`${ENCRYPTED_VAULT_KEY_PREFIX}${uid}`);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (parsed.enc === 'aes-gcm-v1' && typeof parsed.iv === 'string' && typeof parsed.ct === 'string') {
      const cryptoKey = await deriveLocalCryptoKey(uid);
      if (!cryptoKey) return empty;
      const ivBytes = base64ToBytes(parsed.iv);
      const ctBytes = base64ToBytes(parsed.ct);
      const plainBuf = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: ivBytes.buffer as ArrayBuffer },
        cryptoKey,
        ctBytes.buffer as ArrayBuffer,
      );
      const decoded = JSON.parse(new TextDecoder().decode(plainBuf)) as Partial<StudentVaultSnapshot>;
      return { ...empty, ...decoded, storageMode: 'local_fallback' };
    }
    return { ...empty, ...(parsed as Partial<StudentVaultSnapshot>), storageMode: 'local_fallback' };
  } catch {
    return empty;
  }
}

export function exportVaultBackupJson(snapshot: StudentVaultSnapshot, ownerName: string): string {
  return JSON.stringify(
    {
      format: 'bseb-firebase-vault-backup',
      version: 2,
      exportedAt: new Date().toISOString(),
      ownerName: ownerName.slice(0, 64),
      snapshot,
    },
    null,
    2,
  );
}

export function parseVaultBackupJson(rawText: string): StudentVaultSnapshot | null {
  try {
    const parsed = JSON.parse(rawText) as { format?: string; snapshot?: Partial<StudentVaultSnapshot> };
    if (parsed.format !== 'bseb-firebase-vault-backup' || !parsed.snapshot) return null;
    return {
      storageMode: 'local_fallback',
      projectId: null,
      connected: true,
      lastSyncedAt: new Date().toISOString(),
      streakDays: Math.max(1, Number(parsed.snapshot.streakDays || 1)),
      avgScorePct: Math.max(0, Math.min(100, Number(parsed.snapshot.avgScorePct || 0))),
      testsCompleted: Array.isArray(parsed.snapshot.testHistory) ? parsed.snapshot.testHistory.length : 0,
      dailyGoalQ: Math.max(5, Math.min(200, Number(parsed.snapshot.dailyGoalQ || 25))),
      completedChapters:
        parsed.snapshot.completedChapters && typeof parsed.snapshot.completedChapters === 'object'
          ? parsed.snapshot.completedChapters
          : {},
      testHistory: Array.isArray(parsed.snapshot.testHistory) ? parsed.snapshot.testHistory.slice(0, 50) : [],
      focusLogs: Array.isArray(parsed.snapshot.focusLogs) ? parsed.snapshot.focusLogs.slice(0, 60) : [],
      bookmarks: Array.isArray(parsed.snapshot.bookmarks) ? parsed.snapshot.bookmarks.slice(0, 100) : [],
    };
  } catch {
    return null;
  }
}
