export interface BsebExamSlot2027 {
  subjectId: string;
  labelHi: string;
  labelEn: string;
  examIso: string; // ISO date-time with +05:30 IST offset
  dateLabelHi: string;
  dateLabelEn: string;
  shiftHi: string;
  shiftEn: string;
  code: string;
}

export const BSEB_2027_TIMETABLE: BsebExamSlot2027[] = [
  {
    subjectId: 'biology',
    labelHi: 'जीव विज्ञान',
    labelEn: 'Biology',
    examIso: '2027-02-02T09:30:00+05:30',
    dateLabelHi: '2 फरवरी 2027 · 09:30 AM',
    dateLabelEn: 'Feb 2, 2027 · 09:30 AM',
    shiftHi: 'प्रथम पाली (70M + 30M)',
    shiftEn: '1st Sitting (70M + 30M)',
    code: '119',
  },
  {
    subjectId: 'mathematics',
    labelHi: 'गणित',
    labelEn: 'Mathematics',
    examIso: '2027-02-03T09:30:00+05:30',
    dateLabelHi: '3 फरवरी 2027 · 09:30 AM',
    dateLabelEn: 'Feb 3, 2027 · 09:30 AM',
    shiftHi: 'प्रथम पाली (100M)',
    shiftEn: '1st Sitting (100M)',
    code: '121',
  },
  {
    subjectId: 'physics',
    labelHi: 'भौतिकी',
    labelEn: 'Physics',
    examIso: '2027-02-04T09:30:00+05:30',
    dateLabelHi: '4 फरवरी 2027 · 09:30 AM',
    dateLabelEn: 'Feb 4, 2027 · 09:30 AM',
    shiftHi: 'प्रथम पाली (70M + 30M)',
    shiftEn: '1st Sitting (70M + 30M)',
    code: '117',
  },
  {
    subjectId: 'english',
    labelHi: 'अंग्रेजी',
    labelEn: 'English',
    examIso: '2027-02-05T09:30:00+05:30',
    dateLabelHi: '5 फरवरी 2027 · 09:30 AM',
    dateLabelEn: 'Feb 5, 2027 · 09:30 AM',
    shiftHi: 'प्रथम पाली (100M)',
    shiftEn: '1st Sitting (100M)',
    code: '105',
  },
  {
    subjectId: 'chemistry',
    labelHi: 'रसायन विज्ञान',
    labelEn: 'Chemistry',
    examIso: '2027-02-06T09:30:00+05:30',
    dateLabelHi: '6 फरवरी 2027 · 09:30 AM',
    dateLabelEn: 'Feb 6, 2027 · 09:30 AM',
    shiftHi: 'प्रथम पाली (70M + 30M)',
    shiftEn: '1st Sitting (70M + 30M)',
    code: '118',
  },
  {
    subjectId: 'hindi',
    labelHi: 'हिंदी',
    labelEn: 'Hindi',
    examIso: '2027-02-08T09:30:00+05:30',
    dateLabelHi: '8 फरवरी 2027 · 09:30 AM',
    dateLabelEn: 'Feb 8, 2027 · 09:30 AM',
    shiftHi: 'प्रथम पाली (100M)',
    shiftEn: '1st Sitting (100M)',
    code: '106',
  },
  {
    subjectId: 'urdu',
    labelHi: 'उर्दू',
    labelEn: 'Urdu',
    examIso: '2027-02-09T09:30:00+05:30',
    dateLabelHi: '9 फरवरी 2027 · 09:30 AM',
    dateLabelEn: 'Feb 9, 2027 · 09:30 AM',
    shiftHi: 'प्रथम पाली (100M)',
    shiftEn: '1st Sitting (100M)',
    code: '107',
  },
];

export interface BsebOfficialNotice {
  id: string;
  issuedDate: string;
  categoryKey?: string;
  category: string;
  circularNo: string;
  officialSource?: string;
  titleHi: string;
  titleEn: string;
  summaryHi: string;
  summaryEn: string;
  url: string;
  pdfUrl?: string;
}

export interface OfficialEbookChapter {
  ch: number;
  titleHi: string;
  titleEn: string;
  bsebRationalized: boolean;
  urlHi: string;
  urlEn: string;
}

export interface OfficialEbookSubject {
  bookTitleHi: string;
  bookTitleEn: string;
  chapters: OfficialEbookChapter[];
}

export interface OfficialEbooksCatalog {
  version: string;
  subjects: Record<string, OfficialEbookSubject>;
}

export function filterSep2026OnwardNotices(list: BsebOfficialNotice[]): BsebOfficialNotice[] {
  const seen = new Set<string>();
  return list
    .filter((n) => {
      if (!n || typeof n.issuedDate !== 'string' || n.issuedDate < '2026-09-01') return false;
      const key = (n.id || n.circularNo || n.titleEn || n.titleHi).toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => b.issuedDate.localeCompare(a.issuedDate));
}

export function computeExamCountdown(examIso: string): { days: number; hours: number; mins: number; passed: boolean } {
  const targetMs = Date.parse(examIso);
  const diff = targetMs - Date.now();
  if (!Number.isFinite(diff) || diff <= 0) {
    return { days: 0, hours: 0, mins: 0, passed: true };
  }
  const totalMins = Math.floor(diff / 60000);
  const days = Math.floor(totalMins / (60 * 24));
  const hours = Math.floor((totalMins % (60 * 24)) / 60);
  const mins = totalMins % 60;
  return { days, hours, mins, passed: false };
}

export interface StreakFreezeState {
  freezesAvailable: number;
  frozenDates: string[];
  lastGrantDate: string;
  lastAutoAppliedDate: string;
}

export interface StreakFreezeSyncResult {
  state: StreakFreezeState;
  autoProtectedYesterday: boolean;
  daysUntilNextGrant: number;
  effectiveStreakDays: number;
}

const STREAK_FREEZE_KEY = 'bseb_saarthi_streak_freeze_v1';

function toLocalIsoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function diffDaysLocalIso(fromIso: string, toIso: string): number {
  const a = Date.parse(`${fromIso}T00:00:00`);
  const b = Date.parse(`${toIso}T00:00:00`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.round((b - a) / 86400000);
}

export function loadStreakFreezeState(): StreakFreezeState {
  const todayIso = toLocalIsoDate(new Date());
  const fallback: StreakFreezeState = {
    freezesAvailable: 1,
    frozenDates: [],
    lastGrantDate: todayIso,
    lastAutoAppliedDate: '',
  };
  try {
    const raw = localStorage.getItem(STREAK_FREEZE_KEY);
    if (!raw) {
      localStorage.setItem(STREAK_FREEZE_KEY, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<StreakFreezeState>;
    return {
      freezesAvailable: Math.max(0, Math.min(2, Number(parsed.freezesAvailable ?? 1) || 0)),
      frozenDates: Array.isArray(parsed.frozenDates)
        ? parsed.frozenDates.filter((x): x is string => typeof x === 'string').slice(-30)
        : [],
      lastGrantDate: typeof parsed.lastGrantDate === 'string' && parsed.lastGrantDate ? parsed.lastGrantDate : todayIso,
      lastAutoAppliedDate: typeof parsed.lastAutoAppliedDate === 'string' ? parsed.lastAutoAppliedDate : '',
    };
  } catch {
    return fallback;
  }
}

export function saveStreakFreezeState(st: StreakFreezeState): void {
  try {
    localStorage.setItem(STREAK_FREEZE_KEY, JSON.stringify({
      ...st,
      freezesAvailable: Math.max(0, Math.min(2, st.freezesAvailable)),
      frozenDates: (st.frozenDates || []).slice(-30),
    }));
  } catch {
    // ignore storage errors
  }
}

export function computeEffectiveStreakDays(activeDates: string[], frozenDates: string[] = []): number {
  const covered = new Set<string>([...(activeDates || []), ...(frozenDates || [])]);
  const today = new Date();
  covered.add(toLocalIsoDate(today));
  let streak = 0;
  for (let offset = 0; offset < 365; offset++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const iso = toLocalIsoDate(d);
    if (covered.has(iso)) {
      streak += 1;
    } else {
      break;
    }
  }
  return Math.max(1, streak);
}

/**
 * Automatic Streak Freeze Shield:
 * - Grants 1 free Streak Freeze every 7 days (starts with 1 free shield, max 2 stored).
 * - If the student missed yesterday (a 1-day gap after studying 2 days ago), automatically
 *   applies a Streak Freeze to yesterday so their study streak stays protected.
 */
export function syncStreakFreezeShield(activeDates: string[]): StreakFreezeSyncResult {
  const st = loadStreakFreezeState();
  const today = new Date();
  const todayIso = toLocalIsoDate(today);
  const yesterdayIso = toLocalIsoDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1));
  const twoDaysAgoIso = toLocalIsoDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2));

  let changed = false;

  // 1) Recharge 1 free shield every 7 days (up to 2 banked)
  const daysSinceGrant = Math.max(0, diffDaysLocalIso(st.lastGrantDate, todayIso));
  if (daysSinceGrant >= 7) {
    const grantsEarned = Math.floor(daysSinceGrant / 7);
    if (st.freezesAvailable < 2) {
      st.freezesAvailable = Math.min(2, st.freezesAvailable + grantsEarned);
    }
    st.lastGrantDate = todayIso;
    changed = true;
  }

  // 2) Auto-apply Freeze Shield if yesterday was missed right after an active/frozen day
  const activeSet = new Set(activeDates || []);
  const frozenSet = new Set(st.frozenDates || []);
  let autoProtectedYesterday = false;
  if (
    !activeSet.has(yesterdayIso) &&
    !frozenSet.has(yesterdayIso) &&
    (activeSet.has(twoDaysAgoIso) || frozenSet.has(twoDaysAgoIso)) &&
    st.freezesAvailable > 0
  ) {
    st.freezesAvailable = Math.max(0, st.freezesAvailable - 1);
    st.frozenDates = [...st.frozenDates, yesterdayIso].slice(-30);
    st.lastAutoAppliedDate = yesterdayIso;
    autoProtectedYesterday = true;
    changed = true;
  }

  if (changed) {
    saveStreakFreezeState(st);
  }

  const daysUntilNextGrant = Math.max(1, 7 - (Math.max(0, diffDaysLocalIso(st.lastGrantDate, todayIso)) % 7));
  const effectiveStreakDays = computeEffectiveStreakDays(activeDates, st.frozenDates);

  return {
    state: st,
    autoProtectedYesterday,
    daysUntilNextGrant,
    effectiveStreakDays,
  };
}

export function getRollingSevenDayStreak(
  activeDates: string[],
  isEn: boolean,
  frozenDates: string[] = [],
): Array<{
  iso: string;
  dayShort: string;
  dateNum: number;
  active: boolean;
  frozen: boolean;
  isToday: boolean;
}> {
  const activeSet = new Set(activeDates || []);
  const frozenSet = new Set(frozenDates || []);
  const daysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const daysHi = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
  const today = new Date();
  const out: Array<{ iso: string; dayShort: string; dateNum: number; active: boolean; frozen: boolean; isToday: boolean }> = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const iso = toLocalIsoDate(d);
    const isStudied = activeSet.has(iso) || offset === 0;
    const isFrozen = !isStudied && frozenSet.has(iso);
    out.push({
      iso,
      dayShort: isEn ? daysEn[d.getDay()] : daysHi[d.getDay()],
      dateNum: d.getDate(),
      active: isStudied || isFrozen,
      frozen: isFrozen,
      isToday: offset === 0,
    });
  }
  return out;
}

export interface SubjectiveRubricResult {
  score: number;
  maxMarks: number;
  percentage: number;
  matchedPoints: number;
  totalPoints: number;
  matchedPointsList: string[];
  missedPoints: string[];
  breakdown: {
    concepts: boolean;
    definitions: boolean;
    equationsUnits: boolean;
    diagramsExamples: boolean;
  };
  feedback: string;
}

/**
 * 100% Offline On-Device NCERT Rubric & Concept Evaluator (2M / 5M BSEB Pattern).
 * Evaluates written or ML Kit OCR-scanned answers against official NCERT marking points across:
 * 1) Key Concepts, 2) Definitions, 3) Equations / SI Units, and 4) Diagrams / Examples.
 * Awards step-wise marks (0..2 or 0..5) and returns exact missed NCERT marking points.
 */
export function autoGradeSubjectiveAnswer(
  studentAnswer: string,
  modelPoints: string[],
  maxMarks: number,
  questionText = '',
): SubjectiveRubricResult {
  const cleanAns = (studentAnswer || '').trim();
  const safeMax = Math.max(1, maxMarks);
  const pts = (modelPoints || []).map((p) => String(p || '').trim()).filter((p) => p.length > 0);
  if (!cleanAns) {
    return {
      score: 0,
      maxMarks: safeMax,
      percentage: 0,
      matchedPoints: 0,
      totalPoints: pts.length,
      matchedPointsList: [],
      missedPoints: pts.slice(0, 5),
      breakdown: { concepts: false, definitions: false, equationsUnits: false, diagramsExamples: false },
      feedback: 'No answer written or scanned yet.',
    };
  }

  const stopWords = new Set([
    'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'are', 'was', 'were', 'have', 'has', 'had', 'not',
    'can', 'also', 'when', 'where', 'which', 'their', 'there', 'they', 'called', 'known', 'between', 'under',
    'और', 'तथा', 'एवं', 'होता', 'होती', 'होते', 'करता', 'करती', 'कहते', 'कहलाता', 'एक', 'यह', 'वह', 'इस', 'उस',
    'में', 'पर', 'को', 'से', 'के', 'की', 'का', 'है', 'हैं', 'था', 'थी', 'थे', 'कि', 'जो', 'द्वारा', 'लिए',
  ]);

  const tokenize = (text: string): string[] =>
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}=+\-*/^₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹%°]/gu, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !stopWords.has(w));

  const studentTokensArr = tokenize(cleanAns);
  const studentTokens = new Set(studentTokensArr);
  if (studentTokens.size === 0) {
    return {
      score: 0,
      maxMarks: safeMax,
      percentage: 0,
      matchedPoints: 0,
      totalPoints: pts.length,
      matchedPointsList: [],
      missedPoints: pts.slice(0, 5),
      breakdown: { concepts: false, definitions: false, equationsUnits: false, diagramsExamples: false },
      feedback: 'Answer is too short to evaluate.',
    };
  }

  const eqRegex = /[=→⟶∝∫∑√ΔλμΩπ°]|(\b(si|unit|volt|ampere|ohm|joule|watt|newton|tesla|weber|farad|henry|mol|hz|nm|ev|kg|m\/s|মাত্রक|मात्रक|सूत्र|समीकरण)\b)/i;
  const diagExRegex = /\b(diagram|figure|fig|graph|chart|example|e\.g\.|ex:|such as|like|for instance|चित्र|आरेख|ग्राफ|उदाहरण|जैसे)\b/i;
  const defRegex = /\b(is defined as|refers to|means|law states|principle|process of|phenomenon|परिभाषा|नियम|सिद्धांत|प्रक्रिया|कहते हैं|कहलाता)\b/i;

  const modelAll = `${questionText} ${pts.join(' ')}`;
  const modelNeedsEq = eqRegex.test(modelAll);
  const modelNeedsDiagEx = diagExRegex.test(modelAll) || safeMax >= 5;

  const hasEquationsUnits = eqRegex.test(cleanAns);
  const hasDiagramsExamples = diagExRegex.test(cleanAns);
  const hasDefinition = defRegex.test(cleanAns) || cleanAns.length >= 42;

  if (pts.length === 0) {
    const wordScore = cleanAns.length >= safeMax * 35 ? safeMax : Math.max(1, Math.round((cleanAns.length / (safeMax * 35)) * safeMax));
    const finalScore = Math.min(safeMax, wordScore);
    const pct = Math.round((finalScore / safeMax) * 100);
    return {
      score: finalScore,
      maxMarks: safeMax,
      percentage: pct,
      matchedPoints: 1,
      totalPoints: 1,
      matchedPointsList: ['Core explanation provided'],
      missedPoints: [],
      breakdown: {
        concepts: studentTokens.size >= 4,
        definitions: hasDefinition,
        equationsUnits: hasEquationsUnits,
        diagramsExamples: hasDiagramsExamples,
      },
      feedback: `Evaluated ${studentTokens.size} NCERT key terms (${pct}%).`,
    };
  }

  const matchedPointsList: string[] = [];
  const missedPoints: string[] = [];
  let totalKeywords = 0;
  let matchedKeywords = 0;

  pts.forEach((pt) => {
    const kw = Array.from(new Set(tokenize(pt)));
    if (kw.length === 0) return;
    totalKeywords += kw.length;
    let hit = 0;
    kw.forEach((w) => {
      if (
        studentTokens.has(w) ||
        studentTokensArr.some((st) => st.length >= 4 && w.length >= 4 && (st.includes(w) || w.includes(st)))
      ) {
        hit += 1;
      }
    });
    matchedKeywords += hit;
    const hitRatio = hit / kw.length;
    if (hitRatio >= 0.32 || hit >= 2) {
      matchedPointsList.push(pt);
    } else {
      missedPoints.push(pt);
    }
  });

  const matchedPoints = matchedPointsList.length;
  const pointRatio = matchedPoints / Math.max(1, pts.length);
  const kwRatio = matchedKeywords / Math.max(1, totalKeywords);

  // Dimension bonuses aligned to BSEB step-wise marking scheme
  const eqBonus = modelNeedsEq && hasEquationsUnits ? 0.1 : 0;
  const diagExBonus = modelNeedsDiagEx && hasDiagramsExamples ? 0.08 : 0;
  const defBonus = hasDefinition && matchedKeywords >= 2 ? 0.06 : 0;
  const lengthBonus = cleanAns.length >= safeMax * 26 ? 0.06 : 0;

  const combined = Math.min(1, pointRatio * 0.58 + kwRatio * 0.28 + eqBonus + diagExBonus + defBonus + lengthBonus);
  // Fair step-wise half-mark precision (e.g. 0.5, 1, 1.5, 2 for 2M; 0.5..5 for 5M)
  const rawHalfScore = Math.round(combined * safeMax * 2) / 2;
  const minFloor = cleanAns.length >= 20 && (matchedPoints >= 1 || matchedKeywords >= 2) ? 0.5 : 0;
  const score = Math.max(minFloor, Math.min(safeMax, rawHalfScore));
  const percentage = Math.round((score / safeMax) * 100);

  return {
    score,
    maxMarks: safeMax,
    percentage,
    matchedPoints,
    totalPoints: pts.length,
    matchedPointsList,
    missedPoints,
    breakdown: {
      concepts: matchedPoints >= 1 || kwRatio >= 0.25,
      definitions: hasDefinition && matchedKeywords >= 1,
      equationsUnits: hasEquationsUnits,
      diagramsExamples: hasDiagramsExamples,
    },
    feedback: `${matchedPoints}/${pts.length} NCERT points matched (${Math.round(kwRatio * 100)}% concepts)${
      missedPoints.length > 0 ? ` · ${missedPoints.length} point(s) missed` : ' · Full NCERT rubric covered!'
    }`,
  };
}

