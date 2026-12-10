import {
  doc,
  setDoc,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import {
  masterDb,
  masterAuth,
  OperationType,
  handleFirestoreError,
  type MasterUserProfile,
} from './masterFirebase';

export type CrashReportSource = 'js_error' | 'promise_rejection' | 'android_native' | 'manual';
export type CrashReportPlatform = 'android_webview' | 'web_mobile' | 'web_desktop';
export type CrashReportStatus = 'open' | 'resolved';

export interface CapturedCrashDraft {
  message: string;
  stackTrace: string;
  source: CrashReportSource;
  screen: string;
  deviceInfo: string;
  platform: CrashReportPlatform;
  appVersion: string;
  capturedAtIso: string;
}

export interface CrashReportRecord {
  id: string;
  uid: string;
  userEmail: string;
  userName: string;
  message: string;
  stackTrace: string;
  userNote: string;
  screen: string;
  appVersion: string;
  deviceInfo: string;
  platform: CrashReportPlatform;
  source: CrashReportSource;
  status: CrashReportStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

const LOCAL_QUEUE_KEY = 'bseb_saarthi_pending_crash_queue_v1';
const APP_VERSION_FALLBACK = 'v4.5-saarthi';

let captureInstalled = false;
let lastCapturedFingerprint = '';
let lastCapturedAtMs = 0;

function getNativeBridge(): {
  getPendingNativeCrashJson?: () => string;
  clearPendingNativeCrash?: () => boolean;
  getAppVersion?: () => string;
} | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, unknown>;
  const bridge = (w.AndroidBridge || w.NativeBridge) as {
    getPendingNativeCrashJson?: () => string;
    clearPendingNativeCrash?: () => boolean;
    getAppVersion?: () => string;
  } | undefined;
  return bridge && typeof bridge === 'object' ? bridge : null;
}

export function detectCrashPlatform(): CrashReportPlatform {
  if (getNativeBridge()) return 'android_webview';
  if (typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '')) {
    return 'web_mobile';
  }
  return 'web_desktop';
}

export function collectDeviceInfoSummary(): string {
  if (typeof navigator === 'undefined') return 'Unknown Environment';
  const ua = (navigator.userAgent || '').trim();
  const screenDims =
    typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : 'unknown';
  const platformTag = detectCrashPlatform();
  return `${platformTag} | ${screenDims} | ${ua}`.slice(0, 280);
}

export function getAppVersionLabel(): string {
  try {
    const bridge = getNativeBridge();
    if (bridge?.getAppVersion) {
      const v = String(bridge.getAppVersion() || '').trim();
      if (v) return v.slice(0, 48);
    }
  } catch {
    // ignore
  }
  return APP_VERSION_FALLBACK;
}

function buildSafeReportId(uid: string): string {
  const shortUid = uid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12) || 'usr';
  const rand = Math.random().toString(36).slice(2, 8);
  return `cr_${Date.now()}_${shortUid}_${rand}`.slice(0, 64);
}

function sanitizeText(raw: unknown, maxLen: number): string {
  return String(raw ?? '')
    .replace(/\u0000/g, '')
    .trim()
    .slice(0, maxLen);
}

function readPendingNativeCrashDraft(getActiveScreen: () => string): CapturedCrashDraft | null {
  try {
    const bridge = getNativeBridge();
    if (!bridge?.getPendingNativeCrashJson) return null;
    const raw = String(bridge.getPendingNativeCrashJson() || '').trim();
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const message = sanitizeText(parsed.message || 'Android native uncaught exception', 400);
    const stackTrace = sanitizeText(parsed.stackTrace || message, 4800);
    const model = sanitizeText(parsed.deviceModel || 'Android Device', 120);
    const sdk = parsed.androidSdk ? `SDK ${parsed.androidSdk}` : '';
    const appVersion = sanitizeText(parsed.appVersion || getAppVersionLabel(), 48);
    return {
      message,
      stackTrace,
      source: 'android_native',
      screen: sanitizeText(getActiveScreen() || 'android_startup', 96),
      deviceInfo: sanitizeText(`Android Native | ${model} ${sdk}`.trim(), 280),
      platform: 'android_webview',
      appVersion,
      capturedAtIso: sanitizeText(parsed.timestampIso || new Date().toISOString(), 64),
    };
  } catch {
    return null;
  }
}

export function clearPendingNativeCrashOnDevice(): void {
  try {
    getNativeBridge()?.clearPendingNativeCrash?.();
  } catch {
    // ignore
  }
}

export function installGlobalCrashCapture(params: {
  getActiveScreen: () => string;
  onCrashCaptured: (draft: CapturedCrashDraft) => void;
}): void {
  if (typeof window === 'undefined' || captureInstalled) return;
  captureInstalled = true;

  const emitDeduped = (draft: CapturedCrashDraft) => {
    const fingerprint = `${draft.source}:${draft.message.slice(0, 120)}`;
    const now = Date.now();
    if (fingerprint === lastCapturedFingerprint && now - lastCapturedAtMs < 6000) {
      return;
    }
    lastCapturedFingerprint = fingerprint;
    lastCapturedAtMs = now;
    try {
      params.onCrashCaptured(draft);
    } catch {
      // Never recurse inside crash reporter callback
    }
  };

  window.addEventListener('error', (event: ErrorEvent) => {
    const msg = sanitizeText(event.message || event.error?.message || 'Unexpected runtime error', 400);
    if (!msg || /ResizeObserver loop|Script error\.?$/i.test(msg)) return;
    const stack = sanitizeText(
      event.error?.stack || `${msg}\nSource: ${event.filename || 'inline'}:${event.lineno || 0}:${event.colno || 0}`,
      4800
    );
    emitDeduped({
      message: msg,
      stackTrace: stack,
      source: 'js_error',
      screen: sanitizeText(params.getActiveScreen() || 'unknown', 96),
      deviceInfo: collectDeviceInfoSummary(),
      platform: detectCrashPlatform(),
      appVersion: getAppVersionLabel(),
      capturedAtIso: new Date().toISOString(),
    });
  });

  window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
    const reason = event.reason;
    const msg = sanitizeText(
      reason instanceof Error ? reason.message : typeof reason === 'string' ? reason : JSON.stringify(reason || 'Unhandled promise rejection'),
      400
    );
    // Skip benign offline / cancelled popup noise
    if (!msg || /auth\/popup-closed-by-user|auth\/cancelled-popup-request|AbortError/i.test(msg)) return;
    const stack = sanitizeText(reason instanceof Error && reason.stack ? reason.stack : msg, 4800);
    emitDeduped({
      message: msg,
      stackTrace: stack,
      source: 'promise_rejection',
      screen: sanitizeText(params.getActiveScreen() || 'unknown', 96),
      deviceInfo: collectDeviceInfoSummary(),
      platform: detectCrashPlatform(),
      appVersion: getAppVersionLabel(),
      capturedAtIso: new Date().toISOString(),
    });
  });

  // Check if Android recorded a native crash in the previous session
  const nativeDraft = readPendingNativeCrashDraft(params.getActiveScreen);
  if (nativeDraft) {
    setTimeout(() => emitDeduped(nativeDraft), 900);
  }
}

export function buildManualGlitchDraft(activeScreen: string): CapturedCrashDraft {
  return {
    message: 'User-reported glitch or layout issue',
    stackTrace: `Manual report from screen: ${activeScreen || 'dashboard'}`,
    source: 'manual',
    screen: sanitizeText(activeScreen || 'dashboard', 96),
    deviceInfo: collectDeviceInfoSummary(),
    platform: detectCrashPlatform(),
    appVersion: getAppVersionLabel(),
    capturedAtIso: new Date().toISOString(),
  };
}

function saveToLocalPendingQueue(entry: {
  draft: CapturedCrashDraft;
  userNote: string;
  queuedAtIso: string;
}): void {
  try {
    const raw = localStorage.getItem(LOCAL_QUEUE_KEY);
    const list = raw ? (JSON.parse(raw) as unknown[]) : [];
    const next = [entry, ...(Array.isArray(list) ? list : [])].slice(0, 5);
    localStorage.setItem(LOCAL_QUEUE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

export async function submitCrashReportToMasterVault(params: {
  draft: CapturedCrashDraft;
  userNote: string;
  profile: MasterUserProfile | null;
}): Promise<{ ok: boolean; reportId?: string; savedLocally?: boolean; message: string }> {
  const cleanNote = sanitizeText(params.userNote, 600);
  const cleanMessage = sanitizeText(
    params.draft.source === 'manual' && cleanNote ? cleanNote.slice(0, 180) : params.draft.message,
    400
  ) || 'App glitch report';
  const cleanStack = sanitizeText(params.draft.stackTrace || cleanMessage, 4800);
  const cleanScreen = sanitizeText(params.draft.screen || 'unknown', 96);
  const cleanVersion = sanitizeText(params.draft.appVersion || getAppVersionLabel(), 48);
  const cleanDevice = sanitizeText(params.draft.deviceInfo || collectDeviceInfoSummary(), 280);

  const authUser = masterAuth?.currentUser || null;
  if (!masterDb || !authUser) {
    saveToLocalPendingQueue({
      draft: params.draft,
      userNote: cleanNote,
      queuedAtIso: new Date().toISOString(),
    });
    if (params.draft.source === 'android_native') {
      clearPendingNativeCrashOnDevice();
    }
    return {
      ok: true,
      savedLocally: true,
      message: 'Sign in with Google to sync crash logs directly to Admin. Saved locally on device for now.',
    };
  }

  const reportId = buildSafeReportId(authUser.uid);
  const docPath = `crash_reports/${reportId}`;
  const email = sanitizeText(params.profile?.email || authUser.email || 'student@bseb.local', 140);
  const userName = sanitizeText(params.profile?.name || authUser.displayName || 'BSEB Student', 64);

  try {
    await setDoc(doc(masterDb, 'crash_reports', reportId), {
      id: reportId,
      uid: authUser.uid,
      userEmail: email,
      userName,
      message: cleanMessage,
      stackTrace: cleanStack,
      userNote: cleanNote,
      screen: cleanScreen,
      appVersion: cleanVersion,
      deviceInfo: cleanDevice,
      platform: params.draft.platform,
      source: params.draft.source,
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    if (params.draft.source === 'android_native') {
      clearPendingNativeCrashOnDevice();
    }
    return {
      ok: true,
      reportId,
      message: 'Crash & glitch report sent to Admin Dashboard. Thank you for helping improve BSEB Saarthi!',
    };
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.CREATE, docPath);
    } catch {
      // fall through to graceful response
    }
    saveToLocalPendingQueue({
      draft: params.draft,
      userNote: cleanNote,
      queuedAtIso: new Date().toISOString(),
    });
    return {
      ok: false,
      savedLocally: true,
      message: `Could not upload right now (${err instanceof Error ? err.message : 'network/permission error'}). Saved locally.`,
    };
  }
}
