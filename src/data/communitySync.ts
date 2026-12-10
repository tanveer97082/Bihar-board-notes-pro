export const BIHAR_DISTRICTS: readonly string[] = [
  'Patna', 'Gaya', 'Muzaffarpur', 'Bhagalpur', 'Darbhanga', 'Purnia', 'Begusarai',
  'Saran (Chhapra)', 'Nalanda', 'Rohtas', 'Vaishali', 'Samastipur', 'Katihar',
  'East Champaran', 'West Champaran', 'Siwan', 'Gopalganj', 'Madhubani', 'Saharsa',
  'Munger', 'Bhojpur (Ara)', 'Buxar', 'Aurangabad', 'Nawada', 'Jamui', 'Jehanabad',
  'Kaimur (Bhabua)', 'Kishanganj', 'Araria', 'Supaul', 'Madhepura', 'Sitamarhi',
  'Sheohar', 'Lakhisarai', 'Sheikhpura', 'Banka', 'Khagaria', 'Arwal',
];

export type LeaderboardScope = 'all' | 'weekly' | 'mega';

export interface StudentIdentity {
  deviceUuid: string;
  studentName: string;
  district: string;
  supabaseConfigured: boolean;
}

export interface LeaderboardEntry {
  id: string;
  rank: number;
  device_uuid: string;
  student_name: string;
  district: string;
  subject_id: string;
  event_id?: string | null;
  mode_tag: string;
  score: number;
  max_marks: number;
  accuracy_pct: number;
  duration_sec: number;
  created_at: string;
  isMe?: boolean;
  composite_xp?: number;
  is_composite_xp?: boolean;
}

export interface LeaderboardSnapshot {
  source: string;
  supabaseConfigured: boolean;
  pendingQueueCount: number;
  entries: LeaderboardEntry[];
  myRank: number;
  myEntry: LeaderboardEntry | null;
  myDeviceUuid: string;
  myName: string;
  myDistrict: string;
}

export interface LiveMegaEvent {
  id: string;
  title: string;
  subject_id: string;
  pattern: string;
  chapters_csv?: string;
  duration_minutes: number;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
  updated_at?: string;
}

export interface ModularScheduledTest {
  id: string;
  title: string;
  subject_id: string;
  chapters_csv?: string;
  question_count: number;
  duration_minutes: number;
  is_active: boolean;
}

export interface BroadcastNotice {
  id: string;
  title: string;
  message: string;
  is_active: boolean;
}

export interface LiveCommunityState {
  source: string;
  supabaseConfigured: boolean;
  activeLiveEvent: LiveMegaEvent | null;
  modularTests: ModularScheduledTest[];
  broadcastNotice: BroadcastNotice | null;
}

export interface StudyActivityMetrics {
  testsCount: number;
  avgScorePct: number;
  practiceQuestions: number;
  focusMinutes: number;
  completedChapters: number;
  streakDays: number;
}

export interface StudyXpBreakdown {
  testsXp: number;
  practiceXp: number;
  focusXp: number;
  chaptersXp: number;
  streakXp: number;
  totalXp: number;
  maxXp: number;
  practiceQuestions: number;
  focusMinutes: number;
  completedChapters: number;
  streakDays: number;
}

export interface ParsedStudyXpTag {
  isXp: boolean;
  questions: number;
  focusMinutes: number;
  chapters: number;
  streak: number;
}

const KEY_DEVICE_UUID = 'bseb_zero_login_device_uuid_v1';
const KEY_DISTRICT = 'bseb_student_district_v1';
const KEY_PENDING_LB = 'bseb_pending_leaderboard_queue_v1';
const KEY_CACHED_LB = 'bseb_cached_leaderboard_v1';
const KEY_CACHED_COMMUNITY = 'bseb_cached_community_state_v1';
const KEY_LOCAL_LIVE_EVENT = 'bseb_local_published_live_event_v1';
const KEY_SUPABASE_URL = 'bseb_supabase_url_v1';
const KEY_SUPABASE_ANON_KEY = 'bseb_supabase_anon_key_v1';
const SYNC_CHANNEL_NAME = 'bseb_live_sync_v1';

interface CommunityBridge {
  getStudentIdentityJson?: () => string;
  setStudentIdentity?: (name: string, district: string) => void;
  submitLeaderboardResult?: (resultJson: string) => void;
  fetchLeaderboard?: (callbackId: string, scope: string, district: string, eventId: string) => void;
  fetchLiveCommunityState?: (callbackId: string) => void;
  publishSectionLiveTest?: (payloadJson: string) => void;
  closeActiveLiveTest?: () => void;
}

function getBridge(): CommunityBridge | null {
  return ((window as unknown as { AndroidBridge?: CommunityBridge }).AndroidBridge) || null;
}

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, val: string): void {
  try {
    window.localStorage.setItem(key, val);
  } catch {
    // ignore storage quota errors
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export function normalizeSupabaseUrl(raw: string): string {
  return raw.trim().replace(/\/+$/, '').replace(/\/rest\/v1$/i, '').replace(/\/+$/, '');
}

export function isValidSupabaseHttpsUrl(raw: string): boolean {
  const clean = normalizeSupabaseUrl(raw);
  if (!clean) return false;
  try {
    const u = new URL(clean);
    return u.protocol === 'https:' && Boolean(u.hostname);
  } catch {
    return false;
  }
}

export function getSupabaseConfig(): { url: string; anonKey: string } {
  const envObj = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};
  const envUrl = normalizeSupabaseUrl(String(envObj.VITE_SUPABASE_URL || ''));
  const envKey = String(envObj.VITE_SUPABASE_ANON_KEY || '').trim();
  const storedUrl = normalizeSupabaseUrl(safeGet(KEY_SUPABASE_URL) || '');
  const storedKey = (safeGet(KEY_SUPABASE_ANON_KEY) || '').trim();
  return {
    url: isValidSupabaseHttpsUrl(storedUrl) ? storedUrl : (isValidSupabaseHttpsUrl(envUrl) ? envUrl : ''),
    anonKey: storedKey.length >= 20 ? storedKey : envKey.length >= 20 ? envKey : '',
  };
}

export function saveSupabaseConfig(url: string, anonKey: string): boolean {
  const cleanUrl = normalizeSupabaseUrl(url);
  const cleanKey = anonKey.trim();
  if (!cleanUrl && !cleanKey) {
    safeRemove(KEY_SUPABASE_URL);
    safeRemove(KEY_SUPABASE_ANON_KEY);
    broadcastCommunitySyncPing('supabase_config');
    return true;
  }
  if (!isValidSupabaseHttpsUrl(cleanUrl) || cleanKey.length < 20) {
    return false;
  }
  safeSet(KEY_SUPABASE_URL, cleanUrl);
  safeSet(KEY_SUPABASE_ANON_KEY, cleanKey);
  broadcastCommunitySyncPing('supabase_config');
  return true;
}

export function isSupabaseRemoteConfigured(): boolean {
  const bridge = getBridge();
  if (bridge && typeof bridge.getStudentIdentityJson === 'function') {
    try {
      const parsed = JSON.parse(bridge.getStudentIdentityJson());
      if (parsed && typeof parsed.supabaseConfigured === 'boolean') {
        return parsed.supabaseConfigured;
      }
    } catch {
      // fall through
    }
  }
  const cfg = getSupabaseConfig();
  return isValidSupabaseHttpsUrl(cfg.url) && cfg.anonKey.length >= 20;
}

let syncChannel: BroadcastChannel | null = null;
function getSyncChannel(): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null;
  if (!syncChannel) {
    try {
      syncChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    } catch {
      return null;
    }
  }
  return syncChannel;
}

export function broadcastCommunitySyncPing(reason: string): void {
  const ch = getSyncChannel();
  if (ch) {
    try {
      ch.postMessage({ type: 'sync', reason, ts: Date.now() });
    } catch {
      // ignore
    }
  }
}

export function onCommunitySyncEvent(handler: (reason: string) => void): () => void {
  const ch = getSyncChannel();
  const onMsg = (ev: MessageEvent) => {
    const data = ev.data as { type?: string; reason?: string } | null;
    if (data && data.type === 'sync') {
      handler(String(data.reason || 'broadcast'));
    }
  };
  const onStorage = (ev: StorageEvent) => {
    if (
      ev.key === KEY_CACHED_COMMUNITY ||
      ev.key === KEY_LOCAL_LIVE_EVENT ||
      ev.key === KEY_CACHED_LB ||
      ev.key === KEY_SUPABASE_URL
    ) {
      handler(`storage:${ev.key}`);
    }
  };
  ch?.addEventListener('message', onMsg);
  window.addEventListener('storage', onStorage);
  return () => {
    ch?.removeEventListener('message', onMsg);
    window.removeEventListener('storage', onStorage);
  };
}

export function getOrCreateLocalDeviceUuid(): string {
  const existing = safeGet(KEY_DEVICE_UUID);
  if (existing && /^[A-Za-z0-9-]{16,64}$/.test(existing)) return existing;
  const generated =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `bseb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  safeSet(KEY_DEVICE_UUID, generated);
  return generated;
}

export function getLocalStudentDistrict(): string {
  const d = safeGet(KEY_DISTRICT)?.trim();
  return d || 'Patna';
}

export function setLocalStudentDistrict(district: string): void {
  const clean = district.trim().slice(0, 48) || 'Patna';
  safeSet(KEY_DISTRICT, clean);
}

export function getStudentIdentity(fallbackName = 'Student'): StudentIdentity {
  const bridge = getBridge();
  if (bridge && typeof bridge.getStudentIdentityJson === 'function') {
    try {
      const parsed = JSON.parse(bridge.getStudentIdentityJson());
      return {
        deviceUuid: String(parsed.deviceUuid || getOrCreateLocalDeviceUuid()),
        studentName: String(parsed.studentName || fallbackName),
        district: String(parsed.district || getLocalStudentDistrict()),
        supabaseConfigured: Boolean(parsed.supabaseConfigured),
      };
    } catch {
      // fall through
    }
  }
  const cfg = getSupabaseConfig();
  return {
    deviceUuid: getOrCreateLocalDeviceUuid(),
    studentName: fallbackName,
    district: getLocalStudentDistrict(),
    supabaseConfigured: isValidSupabaseHttpsUrl(cfg.url) && cfg.anonKey.length >= 20,
  };
}

export function saveStudentIdentity(name: string, district: string): void {
  setLocalStudentDistrict(district);
  const bridge = getBridge();
  if (bridge && typeof bridge.setStudentIdentity === 'function') {
    bridge.setStudentIdentity(name, district);
  }
}

// ==================== COMPOSITE MULTI-METRIC STUDY XP ENGINE ====================
export function computeStudyXpBreakdown(m: StudyActivityMetrics): StudyXpBreakdown {
  const testsCount = Math.max(0, Math.round(m.testsCount || 0));
  const avgScorePct = Math.max(0, Math.min(100, Math.round(m.avgScorePct || 0)));
  const practiceQuestions = Math.max(0, Math.round(m.practiceQuestions || 0));
  const focusMinutes = Math.max(0, Math.round(m.focusMinutes || 0));
  const completedChapters = Math.max(0, Math.round(m.completedChapters || 0));
  const streakDays = Math.max(1, Math.round(m.streakDays || 1));

  const testsXp = Math.min(450, testsCount * 35 + (testsCount > 0 ? Math.round(avgScorePct * 1.5) : 0));
  const practiceXp = Math.min(350, practiceQuestions * 3);
  const focusXp = Math.min(250, Math.round(focusMinutes * 1.5));
  const chaptersXp = Math.min(200, completedChapters * 12);
  const streakXp = Math.min(150, streakDays * 10);
  const totalXp = testsXp + practiceXp + focusXp + chaptersXp + streakXp;

  return {
    testsXp,
    practiceXp,
    focusXp,
    chaptersXp,
    streakXp,
    totalXp,
    maxXp: 1400,
    practiceQuestions,
    focusMinutes,
    completedChapters,
    streakDays,
  };
}

export function encodeStudyXpTag(xp: StudyXpBreakdown): string {
  // Strictly <= 32 chars for Supabase VARCHAR compatibility
  return `xp:${Math.min(9999, xp.practiceQuestions)}:${Math.min(9999, xp.focusMinutes)}:${Math.min(999, xp.completedChapters)}:${Math.min(999, xp.streakDays)}`.slice(0, 32);
}

export function parseStudyXpTag(modeTag: string | null | undefined): ParsedStudyXpTag {
  const raw = String(modeTag || '').trim();
  if (!raw.startsWith('xp:')) {
    return { isXp: false, questions: 0, focusMinutes: 0, chapters: 0, streak: 0 };
  }
  const parts = raw.split(':');
  return {
    isXp: true,
    questions: Math.max(0, Number(parts[1] || 0) || 0),
    focusMinutes: Math.max(0, Number(parts[2] || 0) || 0),
    chapters: Math.max(0, Number(parts[3] || 0) || 0),
    streak: Math.max(0, Number(parts[4] || 0) || 0),
  };
}

async function supabaseFetchJson(
  pathAndQuery: string,
  options: { method?: 'GET' | 'POST' | 'PATCH'; body?: unknown; prefer?: string } = {},
): Promise<unknown> {
  const { url, anonKey } = getSupabaseConfig();
  if (!isValidSupabaseHttpsUrl(url) || anonKey.length < 20) {
    throw new Error('Supabase not configured');
  }
  const method = options.method || 'GET';
  const headers: Record<string, string> = {
    apikey: anonKey,
    Authorization: `Bearer ${anonKey}`,
    Accept: 'application/json',
  };
  if (options.prefer) headers.Prefer = options.prefer;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? window.setTimeout(() => ctrl.abort(), 12000) : null;
  try {
    const resp = await fetch(`${url}${pathAndQuery}`, {
      method,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: ctrl?.signal,
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    const text = await resp.text();
    if (!text.trim()) return [];
    return JSON.parse(text) as unknown;
  } finally {
    if (timer !== null) window.clearTimeout(timer);
  }
}

export async function flushPendingLeaderboardWeb(): Promise<number> {
  const cfg = getSupabaseConfig();
  if (!isValidSupabaseHttpsUrl(cfg.url) || cfg.anonKey.length < 20) return 0;
  let queue: LeaderboardEntry[] = [];
  try {
    queue = JSON.parse(safeGet(KEY_PENDING_LB) || '[]') as LeaderboardEntry[];
  } catch {
    queue = [];
  }
  if (!Array.isArray(queue) || queue.length === 0) return 0;

  const remaining: LeaderboardEntry[] = [];
  let flushed = 0;
  for (const row of queue) {
    const payload: Record<string, unknown> = {
      device_uuid: row.device_uuid,
      student_name: (row.student_name || 'Student').slice(0, 36),
      district: (row.district || 'Patna').slice(0, 48),
      subject_id: (row.subject_id || 'biology').slice(0, 32),
      mode_tag: (row.mode_tag || 'practice').slice(0, 32),
      score: Math.max(0, Number(row.score || 0)),
      max_marks: Math.max(1, Number(row.max_marks || 70)),
      accuracy_pct: Math.max(0, Math.min(100, Math.round(Number(row.accuracy_pct || 0)))),
      duration_sec: Math.max(0, Math.round(Number(row.duration_sec || 0))),
      created_at: row.created_at || new Date().toISOString(),
    };
    if (row.event_id) payload.event_id = row.event_id;
    try {
      await supabaseFetchJson('/rest/v1/leaderboard_entries', {
        method: 'POST',
        body: payload,
        prefer: 'return=minimal',
      });
      flushed++;
    } catch {
      remaining.push(row);
    }
  }
  safeSet(KEY_PENDING_LB, JSON.stringify(remaining.slice(-80)));
  return flushed;
}

export function submitLeaderboardScore(payload: {
  studentName: string;
  district: string;
  subjectId: string;
  eventId?: string;
  modeTag: string;
  score: number;
  maxMarks: number;
  accuracyPct: number;
  durationSec: number;
}): void {
  const bridge = getBridge();
  if (bridge && typeof bridge.submitLeaderboardResult === 'function') {
    bridge.submitLeaderboardResult(JSON.stringify(payload));
    return;
  }
  const uuid = getOrCreateLocalDeviceUuid();
  const entry: LeaderboardEntry = {
    id: `loc_${Date.now()}_${Math.floor(Math.random() * 9000 + 1000)}`,
    rank: 0,
    device_uuid: uuid,
    student_name: (payload.studentName || 'Student').slice(0, 36),
    district: (payload.district || getLocalStudentDistrict()).slice(0, 48),
    subject_id: payload.subjectId.slice(0, 32),
    event_id: payload.eventId || null,
    mode_tag: payload.modeTag.slice(0, 32),
    score: payload.score,
    max_marks: payload.maxMarks,
    accuracy_pct: payload.accuracyPct,
    duration_sec: payload.durationSec,
    created_at: new Date().toISOString(),
    isMe: true,
  };
  try {
    const queue = JSON.parse(safeGet(KEY_PENDING_LB) || '[]') as LeaderboardEntry[];
    // Replace prior queued xp snapshot from same device so queue stays slim
    const nextQueue = payload.modeTag.startsWith('xp:')
      ? queue.filter((q) => !(q.device_uuid === uuid && String(q.mode_tag || '').startsWith('xp:')))
      : queue;
    nextQueue.push(entry);
    safeSet(KEY_PENDING_LB, JSON.stringify(nextQueue.slice(-80)));

    const cached = JSON.parse(safeGet(KEY_CACHED_LB) || '[]') as LeaderboardEntry[];
    const nextCached = payload.modeTag.startsWith('xp:')
      ? [entry, ...cached.filter((c) => !(c.device_uuid === uuid && String(c.mode_tag || '').startsWith('xp:')))]
      : [entry, ...cached];
    safeSet(KEY_CACHED_LB, JSON.stringify(nextCached.slice(0, 200)));
  } catch {
    // ignore
  }
  void flushPendingLeaderboardWeb();
  broadcastCommunitySyncPing('leaderboard_submit');
}

export function rankLeaderboardEntries(
  raw: LeaderboardEntry[],
  scope: LeaderboardScope,
  districtFilter: string,
  eventId: string,
  myDeviceUuid: string,
): { entries: LeaderboardEntry[]; myRank: number; myEntry: LeaderboardEntry | null } {
  const weekAgoIso = new Date(Date.now() - 7 * 86400_000).toISOString();
  const filtered = raw.filter((row) => {
    if (
      districtFilter &&
      districtFilter !== 'all' &&
      String(row.district || '').toLowerCase() !== districtFilter.toLowerCase()
    ) {
      return false;
    }
    if (scope === 'mega') {
      if (eventId && row.event_id !== eventId) return false;
      if (!eventId && row.mode_tag !== 'mega') return false;
    } else if (scope === 'weekly' && row.created_at && row.created_at < weekAgoIso) {
      return false;
    }
    return true;
  });

  let finalRows: LeaderboardEntry[];
  if (scope === 'mega') {
    finalRows = [...filtered].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.accuracy_pct !== a.accuracy_pct) return b.accuracy_pct - a.accuracy_pct;
      return (a.duration_sec || 0) - (b.duration_sec || 0);
    });
  } else {
    const bestByDevice = new Map<string, LeaderboardEntry>();
    for (const row of filtered) {
      const uuid = row.device_uuid || row.id;
      const isXp = String(row.mode_tag || '').startsWith('xp:');
      const xpVal = isXp
        ? Number(row.score || 0)
        : Math.min(500, Math.round(Number(row.score || 0) * 2.5 + Number(row.accuracy_pct || 0) * 1.2));
      const candidate: LeaderboardEntry = {
        ...row,
        composite_xp: xpVal,
        is_composite_xp: isXp,
      };
      const existing = bestByDevice.get(uuid);
      if (!existing) {
        bestByDevice.set(uuid, candidate);
      } else {
        const prevIsXp = Boolean(existing.is_composite_xp);
        const prevXp = Number(existing.composite_xp || 0);
        if ((isXp && !prevIsXp) || (isXp === prevIsXp && xpVal > prevXp)) {
          bestByDevice.set(uuid, candidate);
        }
      }
    }
    finalRows = Array.from(bestByDevice.values()).sort((a, b) => {
      const ax = Number(a.composite_xp ?? a.score ?? 0);
      const bx = Number(b.composite_xp ?? b.score ?? 0);
      if (bx !== ax) return bx - ax;
      if (b.accuracy_pct !== a.accuracy_pct) return b.accuracy_pct - a.accuracy_pct;
      return (b.duration_sec || 0) - (a.duration_sec || 0);
    });
  }

  let myRank = -1;
  let myEntry: LeaderboardEntry | null = null;
  const entries = finalRows.map((row, idx) => {
    const rank = idx + 1;
    const isMe = row.device_uuid === myDeviceUuid;
    const mapped: LeaderboardEntry = { ...row, rank, isMe };
    if (isMe && myRank === -1) {
      myRank = rank;
      myEntry = mapped;
    }
    return mapped;
  });

  return { entries: entries.slice(0, 100), myRank, myEntry };
}

export function buildLocalLeaderboardSnapshot(
  scope: LeaderboardScope,
  districtFilter: string,
  eventId: string,
  studentName: string,
): LeaderboardSnapshot {
  const identity = getStudentIdentity(studentName);
  let raw: LeaderboardEntry[] = [];
  let pendingCount = 0;
  try {
    raw = JSON.parse(safeGet(KEY_CACHED_LB) || '[]') as LeaderboardEntry[];
    pendingCount = (JSON.parse(safeGet(KEY_PENDING_LB) || '[]') as unknown[]).length;
  } catch {
    raw = [];
  }

  const ranked = rankLeaderboardEntries(raw, scope, districtFilter, eventId, identity.deviceUuid);
  return {
    source: 'offline_cache',
    supabaseConfigured: identity.supabaseConfigured,
    pendingQueueCount: pendingCount,
    entries: ranked.entries,
    myRank: ranked.myRank,
    myEntry: ranked.myEntry,
    myDeviceUuid: identity.deviceUuid,
    myName: identity.studentName,
    myDistrict: identity.district,
  };
}

export async function fetchLeaderboardRemote(
  scope: LeaderboardScope,
  districtFilter: string,
  eventId: string,
  studentName: string,
): Promise<LeaderboardSnapshot> {
  const fallback = buildLocalLeaderboardSnapshot(scope, districtFilter, eventId, studentName);
  const cfg = getSupabaseConfig();
  if (!isValidSupabaseHttpsUrl(cfg.url) || cfg.anonKey.length < 20) {
    return fallback;
  }
  try {
    await flushPendingLeaderboardWeb();
    const parts = [
      'select=id,device_uuid,student_name,district,subject_id,event_id,mode_tag,score,max_marks,accuracy_pct,duration_sec,created_at',
      'order=score.desc,accuracy_pct.desc,duration_sec.asc',
      'limit=250',
    ];
    if (districtFilter && districtFilter !== 'all') {
      parts.push(`district=eq.${encodeURIComponent(districtFilter)}`);
    }
    if (scope === 'mega' && eventId) {
      parts.push(`event_id=eq.${encodeURIComponent(eventId)}`);
    } else if (scope === 'mega') {
      parts.push('mode_tag=eq.mega');
    } else if (scope === 'weekly') {
      const weekAgo = new Date(Date.now() - 7 * 86400_000).toISOString();
      parts.push(`created_at=gte.${encodeURIComponent(weekAgo)}`);
    }
    const rows = (await supabaseFetchJson(`/rest/v1/leaderboard_entries?${parts.join('&')}`)) as LeaderboardEntry[];
    if (Array.isArray(rows)) {
      safeSet(KEY_CACHED_LB, JSON.stringify(rows.slice(0, 250)));
      const identity = getStudentIdentity(studentName);
      let pendingCount = 0;
      try {
        pendingCount = (JSON.parse(safeGet(KEY_PENDING_LB) || '[]') as unknown[]).length;
      } catch {
        pendingCount = 0;
      }
      const ranked = rankLeaderboardEntries(rows, scope, districtFilter, eventId, identity.deviceUuid);
      return {
        source: 'supabase_live',
        supabaseConfigured: true,
        pendingQueueCount: pendingCount,
        entries: ranked.entries,
        myRank: ranked.myRank,
        myEntry: ranked.myEntry,
        myDeviceUuid: identity.deviceUuid,
        myName: identity.studentName,
        myDistrict: identity.district,
      };
    }
  } catch {
    // fallback cleanly to cached snapshot
  }
  return fallback;
}

function loadLocalPublishedLiveEvent(): LiveMegaEvent | null {
  try {
    const raw = safeGet(KEY_LOCAL_LIVE_EVENT);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LiveMegaEvent;
    if (!parsed || !parsed.is_active) return null;
    const endMs = Date.parse(parsed.ends_at || '');
    if (Number.isFinite(endMs) && endMs < Date.now()) {
      safeRemove(KEY_LOCAL_LIVE_EVENT);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function loadCachedCommunityState(): LiveCommunityState {
  const localPublished = loadLocalPublishedLiveEvent();
  try {
    const parsed = JSON.parse(safeGet(KEY_CACHED_COMMUNITY) || '{}') as Partial<LiveCommunityState>;
    const cachedEv = parsed.activeLiveEvent && parsed.activeLiveEvent.is_active ? parsed.activeLiveEvent : null;
    return {
      source: parsed.source || 'offline_cache',
      supabaseConfigured: Boolean(parsed.supabaseConfigured || isSupabaseRemoteConfigured()),
      activeLiveEvent: cachedEv || localPublished,
      modularTests: Array.isArray(parsed.modularTests) ? parsed.modularTests.filter((t) => t && t.is_active) : [],
      broadcastNotice: parsed.broadcastNotice && parsed.broadcastNotice.is_active ? parsed.broadcastNotice : null,
    };
  } catch {
    return {
      source: 'offline_cache',
      supabaseConfigured: isSupabaseRemoteConfigured(),
      activeLiveEvent: localPublished,
      modularTests: [],
      broadcastNotice: null,
    };
  }
}

export function saveCachedCommunityState(state: LiveCommunityState): void {
  safeSet(KEY_CACHED_COMMUNITY, JSON.stringify(state));
}

export async function fetchLiveCommunityStateRemote(): Promise<LiveCommunityState> {
  const cached = loadCachedCommunityState();
  const cfg = getSupabaseConfig();
  if (!isValidSupabaseHttpsUrl(cfg.url) || cfg.anonKey.length < 20) {
    return cached;
  }
  let liveEvent = cached.activeLiveEvent;
  let modularTests = cached.modularTests;
  let broadcastNotice = cached.broadcastNotice;
  let anySuccess = false;

  try {
    const evArr = (await supabaseFetchJson(
      '/rest/v1/active_live_event?select=*&is_active=eq.true&order=updated_at.desc&limit=1',
    )) as LiveMegaEvent[];
    if (Array.isArray(evArr)) {
      liveEvent = evArr[0] && evArr[0].is_active ? evArr[0] : loadLocalPublishedLiveEvent();
      anySuccess = true;
    }
  } catch {
    // keep cached
  }

  try {
    const modArr = (await supabaseFetchJson(
      '/rest/v1/scheduled_modular_tests?select=*&is_active=eq.true&order=created_at.desc&limit=25',
    )) as ModularScheduledTest[];
    if (Array.isArray(modArr)) {
      modularTests = modArr.filter((t) => t && t.is_active);
      anySuccess = true;
    }
  } catch {
    // keep cached
  }

  try {
    const bcArr = (await supabaseFetchJson(
      '/rest/v1/broadcast_notices?select=*&is_active=eq.true&order=created_at.desc&limit=1',
    )) as BroadcastNotice[];
    if (Array.isArray(bcArr)) {
      broadcastNotice = bcArr[0] && bcArr[0].is_active ? bcArr[0] : null;
      anySuccess = true;
    }
  } catch {
    // keep cached
  }

  const nextState: LiveCommunityState = {
    source: anySuccess ? 'supabase_live' : 'offline_cache',
    supabaseConfigured: true,
    activeLiveEvent: liveEvent,
    modularTests,
    broadcastNotice,
  };
  saveCachedCommunityState(nextState);
  return nextState;
}

export async function publishSectionLiveTestRemote(opts: {
  title: string;
  subjectId: string;
  chapterIds: number[];
  pattern?: string;
  durationMinutes?: number;
  windowMinutes?: number;
}): Promise<LiveMegaEvent> {
  const nowMs = Date.now();
  const winMins = Math.max(15, Math.min(240, opts.windowMinutes || 90));
  const payload: LiveMegaEvent = {
    id: `sec_${nowMs}`,
    title: opts.title.trim().slice(0, 110) || `BSEB Live Section Test (${opts.subjectId.toUpperCase()})`,
    subject_id: opts.subjectId,
    pattern: opts.pattern || 'custom_35',
    chapters_csv: opts.chapterIds.join(','),
    duration_minutes: Math.max(10, Math.min(195, opts.durationMinutes || 35)),
    starts_at: new Date(nowMs).toISOString(),
    ends_at: new Date(nowMs + winMins * 60_000).toISOString(),
    is_active: true,
    updated_at: new Date(nowMs).toISOString(),
  };

  safeSet(KEY_LOCAL_LIVE_EVENT, JSON.stringify(payload));
  const cur = loadCachedCommunityState();
  cur.activeLiveEvent = payload;
  saveCachedCommunityState(cur);

  const bridge = getBridge();
  if (bridge && typeof bridge.publishSectionLiveTest === 'function') {
    bridge.publishSectionLiveTest(JSON.stringify(payload));
  } else if (isSupabaseRemoteConfigured()) {
    try {
      await supabaseFetchJson('/rest/v1/active_live_event?is_active=eq.true', {
        method: 'PATCH',
        body: { is_active: false },
        prefer: 'return=minimal',
      });
      await supabaseFetchJson('/rest/v1/active_live_event', {
        method: 'POST',
        body: payload,
        prefer: 'return=minimal',
      });
    } catch {
      // local cached event stays active as offline fallback
    }
  }
  broadcastCommunitySyncPing('section_live');
  return payload;
}

export async function closeActiveLiveEventRemote(): Promise<void> {
  safeRemove(KEY_LOCAL_LIVE_EVENT);
  const cur = loadCachedCommunityState();
  cur.activeLiveEvent = null;
  saveCachedCommunityState(cur);

  const bridge = getBridge();
  if (bridge && typeof bridge.closeActiveLiveTest === 'function') {
    bridge.closeActiveLiveTest();
  } else if (isSupabaseRemoteConfigured()) {
    try {
      await supabaseFetchJson('/rest/v1/active_live_event?is_active=eq.true', {
        method: 'PATCH',
        body: { is_active: false },
        prefer: 'return=minimal',
      });
    } catch {
      // ignore
    }
  }
  broadcastCommunitySyncPing('section_close');
}
