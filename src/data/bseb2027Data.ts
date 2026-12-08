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

export function getRollingSevenDayStreak(activeDates: string[], isEn: boolean): Array<{
  iso: string;
  dayShort: string;
  dateNum: number;
  active: boolean;
  isToday: boolean;
}> {
  const activeSet = new Set(activeDates || []);
  const daysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const daysHi = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
  const today = new Date();
  const out: Array<{ iso: string; dayShort: string; dateNum: number; active: boolean; isToday: boolean }> = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    out.push({
      iso,
      dayShort: isEn ? daysEn[d.getDay()] : daysHi[d.getDay()],
      dateNum: d.getDate(),
      active: activeSet.has(iso) || offset === 0,
      isToday: offset === 0,
    });
  }
  return out;
}

/**
 * Automatic Subjective Answer Rubric Grader (2M / 5M BSEB Pattern).
 * Evaluates student written/OCR text against official NCERT model answer points
 * using multilingual keyword & concept coverage.
 */
export function autoGradeSubjectiveAnswer(
  studentAnswer: string,
  modelPoints: string[],
  maxMarks: number,
): { score: number; matchedPoints: number; totalPoints: number; feedback: string } {
  const cleanAns = (studentAnswer || '').trim();
  const safeMax = Math.max(1, maxMarks);
  const pts = (modelPoints || []).filter((p) => p && p.trim().length > 0);
  if (!cleanAns) {
    return {
      score: 0,
      matchedPoints: 0,
      totalPoints: pts.length,
      feedback: 'No answer written or scanned yet.',
    };
  }

  const stopWords = new Set([
    'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'are', 'was', 'were', 'have', 'has', 'had', 'not',
    'और', 'तथा', 'एवं', 'होता', 'होती', 'होते', 'करता', 'करती', 'कहते', 'कहलाता', 'एक', 'यह', 'वह', 'इस', 'उस', 'में', 'पर', 'को', 'से', 'के', 'की', 'का', 'है', 'हैं',
  ]);

  const tokenize = (text: string): string[] =>
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}=+\-*/^]/gu, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !stopWords.has(w));

  const studentTokens = new Set(tokenize(cleanAns));
  if (studentTokens.size === 0) {
    return { score: 0, matchedPoints: 0, totalPoints: pts.length, feedback: 'Answer is too short to evaluate.' };
  }

  if (pts.length === 0) {
    const wordScore = cleanAns.length >= safeMax * 35 ? safeMax : Math.max(1, Math.round((cleanAns.length / (safeMax * 35)) * safeMax));
    return {
      score: Math.min(safeMax, wordScore),
      matchedPoints: 1,
      totalPoints: 1,
      feedback: `Length & completeness evaluated (${studentTokens.size} key terms).`,
    };
  }

  let matchedPoints = 0;
  let totalKeywords = 0;
  let matchedKeywords = 0;

  pts.forEach((pt) => {
    const kw = Array.from(new Set(tokenize(pt)));
    if (kw.length === 0) return;
    totalKeywords += kw.length;
    let hit = 0;
    kw.forEach((w) => {
      if (studentTokens.has(w) || Array.from(studentTokens).some((st) => st.length >= 4 && w.length >= 4 && (st.includes(w) || w.includes(st)))) {
        hit += 1;
      }
    });
    matchedKeywords += hit;
    if (hit / kw.length >= 0.3 || hit >= 2) {
      matchedPoints += 1;
    }
  });

  const pointRatio = matchedPoints / Math.max(1, pts.length);
  const kwRatio = matchedKeywords / Math.max(1, totalKeywords);
  const lengthBonus = cleanAns.length >= safeMax * 28 ? 0.12 : 0;
  const combined = Math.min(1, pointRatio * 0.65 + kwRatio * 0.35 + lengthBonus);
  const rawScore = Math.round(combined * safeMax);
  const score = Math.max(cleanAns.length >= 20 && matchedKeywords >= 1 ? 1 : 0, Math.min(safeMax, rawScore));

  return {
    score,
    matchedPoints,
    totalPoints: pts.length,
    feedback: `${matchedPoints}/${pts.length} model rubric points matched (${Math.round(kwRatio * 100)}% keyword coverage)`,
  };
}
