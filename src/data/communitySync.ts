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

const KEY_DEVICE_UUID = 'bseb_zero_login_device_uuid_v1';
const KEY_DISTRICT = 'bseb_student_district_v1';
const KEY_PENDING_LB = 'bseb_pending_leaderboard_queue_v1';
const KEY_CACHED_LB = 'bseb_cached_leaderboard_v1';
const KEY_CACHED_COMMUNITY = 'bseb_cached_community_state_v1';

interface CommunityBridge {
  getStudentIdentityJson?: () => string;
  setStudentIdentity?: (name: string, district: string) => void;
  submitLeaderboardResult?: (resultJson: string) => void;
  fetchLeaderboard?: (callbackId: string, scope: string, district: string, eventId: string) => void;
  fetchLiveCommunityState?: (callbackId: string) => void;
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
  return {
    deviceUuid: getOrCreateLocalDeviceUuid(),
    studentName: fallbackName,
    district: getLocalStudentDistrict(),
    supabaseConfigured: false,
  };
}

export function saveStudentIdentity(name: string, district: string): void {
  setLocalStudentDistrict(district);
  const bridge = getBridge();
  if (bridge && typeof bridge.setStudentIdentity === 'function') {
    bridge.setStudentIdentity(name, district);
  }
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
    student_name: payload.studentName || 'Student',
    district: payload.district || getLocalStudentDistrict(),
    subject_id: payload.subjectId,
    event_id: payload.eventId || null,
    mode_tag: payload.modeTag,
    score: payload.score,
    max_marks: payload.maxMarks,
    accuracy_pct: payload.accuracyPct,
    duration_sec: payload.durationSec,
    created_at: new Date().toISOString(),
    isMe: true,
  };
  try {
    const queue = JSON.parse(safeGet(KEY_PENDING_LB) || '[]') as LeaderboardEntry[];
    queue.push(entry);
    safeSet(KEY_PENDING_LB, JSON.stringify(queue.slice(-80)));
    const cached = JSON.parse(safeGet(KEY_CACHED_LB) || '[]') as LeaderboardEntry[];
    cached.unshift(entry);
    safeSet(KEY_CACHED_LB, JSON.stringify(cached.slice(0, 150)));
  } catch {
    // ignore
  }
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

  const weekAgoIso = new Date(Date.now() - 7 * 86400_000).toISOString();
  const filtered = raw.filter((row) => {
    if (districtFilter && districtFilter !== 'all' && row.district.toLowerCase() !== districtFilter.toLowerCase()) {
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

  filtered.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.accuracy_pct !== a.accuracy_pct) return b.accuracy_pct - a.accuracy_pct;
    return (a.duration_sec || 0) - (b.duration_sec || 0);
  });

  let myRank = -1;
  let myEntry: LeaderboardEntry | null = null;
  const entries = filtered.map((row, idx) => {
    const rank = idx + 1;
    const isMe = row.device_uuid === identity.deviceUuid;
    const mapped: LeaderboardEntry = { ...row, rank, isMe };
    if (isMe && myRank === -1) {
      myRank = rank;
      myEntry = mapped;
    }
    return mapped;
  });

  return {
    source: 'offline_cache',
    supabaseConfigured: identity.supabaseConfigured,
    pendingQueueCount: pendingCount,
    entries: entries.slice(0, 100),
    myRank,
    myEntry,
    myDeviceUuid: identity.deviceUuid,
    myName: identity.studentName,
    myDistrict: identity.district,
  };
}

export function loadCachedCommunityState(): LiveCommunityState {
  try {
    const parsed = JSON.parse(safeGet(KEY_CACHED_COMMUNITY) || '{}') as Partial<LiveCommunityState>;
    return {
      source: parsed.source || 'offline_cache',
      supabaseConfigured: Boolean(parsed.supabaseConfigured),
      activeLiveEvent: parsed.activeLiveEvent && parsed.activeLiveEvent.is_active ? parsed.activeLiveEvent : null,
      modularTests: Array.isArray(parsed.modularTests) ? parsed.modularTests.filter((t) => t && t.is_active) : [],
      broadcastNotice: parsed.broadcastNotice && parsed.broadcastNotice.is_active ? parsed.broadcastNotice : null,
    };
  } catch {
    return {
      source: 'offline_cache',
      supabaseConfigured: false,
      activeLiveEvent: null,
      modularTests: [],
      broadcastNotice: null,
    };
  }
}

export function saveCachedCommunityState(state: LiveCommunityState): void {
  safeSet(KEY_CACHED_COMMUNITY, JSON.stringify(state));
}
