interface UnitModel {
  id: string;
  roman: string;
  titleHindi: string;
  titleEnglish: string;
  bsebWeightage: string;
  chapterIds: number[];
}

interface ChapterSummary {
  id: number;
  unitId: string;
  unitLabel: string;
  titleHindi: string;
  titleEnglish: string;
  bsebMarksRange: string;
  file?: string;
}

interface SubjectSummary {
  id: string;
  nameHindi: string;
  nameEnglish: string;
  shortCode: string;
  totalMarksLabel: string;
  subtitleHindi: string;
  units: UnitModel[];
  chapterSummaries: ChapterSummary[];
}

interface QuestionVariant {
  question: string;
  year: string;
}

interface McqItem {
  id: string;
  year: string;
  question: string;
  variants?: QuestionVariant[];
  options: string[];
  correctIndex: number;
  explanation: string;
  chapterId?: number;
  chapterTitle?: string;
  source?: string;
  difficulty?: string;
  _source?: string;
  _difficulty?: string;
}

interface PracticeExtraSubjectBank {
  mcqs?: McqItem[];
  shortQuestions?: SubjectiveItem[];
  longQuestions?: SubjectiveItem[];
}

type PracticeCategory = 'all' | 'models' | 'sentup' | 'ncert' | 'vvi' | 'pyq_builder';
type DifficultyMode = 'board' | 'ncert' | 'vvi' | 'repeated';
type PracticeMode = 'timed' | 'instant';
type PyqFilterMode = 'all' | 'repeated';

interface PracticeCatalogItem {
  id: string;
  category: Exclude<PracticeCategory, 'all' | 'pyq_builder'>;
  categoryLabel: string;
  subjectId: string;
  subjectHindi: string;
  year: number;
  title: string;
  patternLabel: string;
  totalMarks: number;
  durationMinutes: number;
  predictedTopics: string[];
  mcqCount: number;
  shortCount: number;
  longCount: number;
  sourceType: 'model' | 'generated';
  paperRef?: ModelPaper;
  difficulty?: DifficultyMode;
  chapterIds?: number[];
  officialPattern?: boolean;
  seed?: number;
}

interface SubjectiveItem {
  id: string;
  year: string;
  marks: number;
  question: string;
  variants?: QuestionVariant[];
  answerPoints: string[];
  chapterId?: number;
  chapterTitle?: string;
}

interface ChapterModel {
  id: number;
  unitId: string;
  unitLabel: string;
  titleHindi: string;
  titleEnglish: string;
  bsebMarksRange: string;
  overview: string;
  keyPointGroups?: Array<{ heading: string; points: string[] }>;
  definitions?: Array<{ term: string; englishTerm: string; definition: string }>;
  table?: { title: string; headers: string[]; rows: string[][] } | null;
  importantFacts?: string[];
  mcqs?: McqItem[];
  shortQuestions?: SubjectiveItem[];
  longQuestions?: SubjectiveItem[];
  fullNotesHtml?: string;
}

interface SubjectFull extends SubjectSummary {
  chapters: ChapterModel[];
}

interface ModelPaper {
  id: string;
  subjectId: string;
  subjectHindi: string;
  subjectEnglish: string;
  year: number;
  title: string;
  patternLabel: string;
  totalMarks: number;
  durationMinutes: number;
  mcqChoiceCap: number;
  shortChoiceCap: number;
  longChoiceCap: number;
  predictedTopics: string[];
  mcqCount?: number;
  shortCount?: number;
  longCount?: number;
  mcqs?: McqItem[];
  shortQuestions?: SubjectiveItem[];
  longQuestions?: SubjectiveItem[];
}

interface TestResultSummary {
  mcqEarned: number;
  mcqMax: number;
  shortEarned: number;
  shortMax: number;
  longEarned: number;
  longMax: number;
  totalEarned: number;
  totalMax: number;
  percentage: number;
  chapterBreakdown: Array<{
    subjectId: string;
    subjectHindi: string;
    chapterId: number;
    chapterTitle: string;
    correct: number;
    total: number;
  }>;
}

interface ActiveTestSession {
  id: string;
  subjectId: string;
  subjectHindi: string;
  title: string;
  durationMinutes: number;
  remainingSec: number;
  practiceMode?: PracticeMode;
  mcqChoiceCap: number;
  shortChoiceCap: number;
  longChoiceCap: number;
  mcqs: McqItem[];
  shortQuestions: SubjectiveItem[];
  longQuestions: SubjectiveItem[];
  mcqAnswers: Record<number, number>;
  shortDrafts: Record<number, string>;
  shortScores: Record<number, number>;
  shortRevealed: Record<number, boolean>;
  longDrafts: Record<number, string>;
  longScores: Record<number, number>;
  longRevealed: Record<number, boolean>;
  submitted: boolean;
  resultSummary: TestResultSummary | null;
}

interface AnalyticsState {
  history: Array<{
    id: string;
    title: string;
    subjectId: string;
    subjectHindi: string;
    mcqEarned: number;
    mcqMax: number;
    subjEarned: number;
    subjMax: number;
    percentage: number;
    questionsAttempted: number;
    date: string;
  }>;
  streakDays: number;
  lastPracticeDate: string;
  chapterStats: Record<
    string,
    {
      subjectId: string;
      subjectHindi: string;
      chapterId: number;
      chapterTitle: string;
      correct: number;
      total: number;
    }
  >;
  subjectStats: Record<string, { attempts: number; avgPct: number }>;
  resumableTest: ActiveTestSession | null;
}

interface PrintState {
  fontSizePx: number;
  lineHeight: number;
  marginMm: number;
  columnCount: 1 | 2 | 3;
  orientation: 'portrait' | 'landscape';
  inkMode: 'full' | 'eco' | 'bw';
  hideAnswers: boolean;
  includeTheory: boolean;
  includeDiagrams: boolean;
  includeTables: boolean;
  includeVviCallouts: boolean;
  includeMcqs: boolean;
  includeShortQuestions: boolean;
  includeLongQuestions: boolean;
  showChapterHeader: boolean;
  showPageNumbers: boolean;
  realPhysicalScale: boolean;
  pyqFilterMode: PyqFilterMode;
  hindiFontStyle: 'handwritten' | 'textbook';
}

type ActiveTab = 'dashboard' | 'notes' | 'tests';
type ExportScope = 'single' | 'unit' | 'book';
type ThemeMode = 'amoled' | 'light' | 'system';
type PresetPref = 'pocket' | 'exam' | 'large';

interface WebReleaseInfo {
  tagName: string;
  releaseName: string;
  releaseNotes: string;
  publishedAt: string;
  apkName: string;
  apkDownloadUrl: string;
  apkSizeBytes: number;
  htmlUrl: string;
}

const ANALYTICS_KEY = 'bseb_notes_studio_analytics_v2';
const PREFS_KEY = 'bseb_notes_studio_settings_v1';
const BOOKMARKS_KEY = 'bseb_notes_studio_bookmarks_v1';
const INSTALLED_VERSION_NAME = '1.0.0';
const INSTALLED_VERSION_CODE = 1;
const GITHUB_LATEST_API = 'https://api.github.com/repos/tanveer97082/Bihar-board-notes-pro/releases/latest';

interface ChapterBookmark {
  subjectId: string;
  subjectHindi: string;
  chapterId: number;
  chapterTitle: string;
  savedAt: number;
}

function loadBookmarks(): ChapterBookmark[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    return raw ? (JSON.parse(raw) as ChapterBookmark[]) : [];
  } catch {
    return [];
  }
}

function saveBookmarks(list: ChapterBookmark[]): void {
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

interface StoredSettings {
  themeMode: ThemeMode;
  defaultSubjectId: string;
  defaultPrintPreset: PresetPref;
}

function loadSettings(): StoredSettings {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { themeMode: 'light', defaultSubjectId: 'biology', defaultPrintPreset: 'exam' };
    return { themeMode: 'light', defaultSubjectId: 'biology', defaultPrintPreset: 'exam', ...JSON.parse(raw) };
  } catch {
    return { themeMode: 'light', defaultSubjectId: 'biology', defaultPrintPreset: 'exam' };
  }
}

function saveSettings(s: StoredSettings): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(s));
  } catch {
    // ignore storage errors
  }
}

function applyDocumentTheme(mode: ThemeMode): void {
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = mode === 'amoled' || (mode === 'system' && prefersDark);
  if (isDark) document.documentElement.setAttribute('data-theme', 'amoled');
  else document.documentElement.removeAttribute('data-theme');
}

const initialSettings = loadSettings();
applyDocumentTheme(initialSettings.themeMode);

const state = {
  tab: 'dashboard' as ActiveTab,
  printModalOpen: false,
  settingsModalOpen: false,
  chapterPickerOpen: false,
  chapterPickerSearch: '',
  chapterSearchOpen: false,
  chapterSearchQuery: '',
  chapterSearchMatchLabel: '',
  bookmarks: loadBookmarks(),
  settings: initialSettings,
  updateChecking: false,
  updateStatusText: '',
  latestRelease: null as WebReleaseInfo | null,
  subjectsIndex: [] as SubjectSummary[],
  subjectCache: new Map<string, SubjectFull>(),
  modelPapers: [] as ModelPaper[],
  modelPaperBanks: new Map<string, ModelPaper[]>(),
  practiceExtraBank: {} as Record<string, PracticeExtraSubjectBank>,
  practiceSetsCatalogCache: null as PracticeCatalogItem[] | null,
  activeSubjectId: initialSettings.defaultSubjectId,
  activeScope: 'single' as ExportScope,
  activeUnitId: 'unit-1',
  activeChapterId: 1,
  customDiagramImages: new Map<string, string>(),

  print: {
    fontSizePx: 11.5,
    lineHeight: 1.4,
    marginMm: 8,
    columnCount: 2,
    orientation: 'portrait',
    inkMode: 'full',
    hideAnswers: false,
    includeTheory: true,
    includeDiagrams: true,
    includeTables: true,
    includeVviCallouts: true,
    includeMcqs: true,
    includeShortQuestions: true,
    includeLongQuestions: true,
    showChapterHeader: true,
    showPageNumbers: true,
    realPhysicalScale: false,
    pyqFilterMode: 'all',
    hindiFontStyle: 'handwritten',
  } as PrintState,

  // Upgraded Mobile-First Custom Model Test Builder
  builderSubjectId: 'biology',
  builderSelectedChapters: new Set<number>(),
  builderChapterSearch: '',
  builderDifficulty: 'board' as DifficultyMode,
  builderPracticeMode: 'timed' as PracticeMode,
  builderMcqCount: 35,
  builderShortCount: 10,
  builderLongCount: 3,
  builderDurationMin: 90,

  // Multi-Source Practice Test Library
  activeCategory: 'all' as PracticeCategory,
  filterSubject: 'all',
  filterYear: 'all',
  launchPracticeMode: 'timed' as PracticeMode,
  pyqSubjectId: 'biology',
  pyqChapterMode: 'full' as 'full' | 'specific',
  pyqSelectedChapters: new Set<number>(),
  pyqTimerMin: 60,

  // Live CBT
  activeTest: null as ActiveTestSession | null,
  activeSection: 'A' as 'A' | 'B' | 'C',
  timerHandle: null as number | null,

  analytics: loadAnalytics(),
};

function defaultAnalytics(): AnalyticsState {
  return {
    history: [],
    streakDays: 1,
    lastPracticeDate: new Date().toISOString().slice(0, 10),
    chapterStats: {},
    subjectStats: {},
    resumableTest: null,
  };
}

function loadAnalytics(): AnalyticsState {
  try {
    const raw = localStorage.getItem(ANALYTICS_KEY);
    if (!raw) return defaultAnalytics();
    return { ...defaultAnalytics(), ...JSON.parse(raw) };
  } catch {
    return defaultAnalytics();
  }
}

function persistAnalytics(): void {
  try {
    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(state.analytics));
  } catch {
    // ignore quota errors
  }
}

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Web-app equivalent of the exam-portal showActionError notice: a temporary
 * fixed alert toast. No stored question/year data is touched.
 */
function showActionError(message: string): void {
  const detail = String(message ?? 'Unknown error');
  try {
    const existing = document.querySelector('.app-action-error');
    if (existing) existing.remove();
    const notice = document.createElement('div');
    notice.className = 'app-action-error';
    notice.setAttribute('role', 'alert');
    notice.textContent = 'This action could not be completed. ' + detail;
    Object.assign(notice.style, {
      position: 'fixed',
      zIndex: '99999',
      left: '12px',
      right: '12px',
      bottom: '16px',
      padding: '12px 14px',
      borderRadius: '8px',
      background: '#7f1d1d',
      color: '#fff',
      font: '14px system-ui, sans-serif',
      boxShadow: '0 4px 18px rgba(0,0,0,.25)',
    });
    document.body.appendChild(notice);
    window.setTimeout(() => notice.remove(), 6000);
  } catch {
    // ignore DOM failures while reporting an error
  }
}


function isHundredMarkSubject(subjectId: string): boolean {
  return ['mathematics', 'english', 'urdu'].includes(subjectId);
}

function hashStr(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) || 1;
}

function seededShuffle<T>(items: T[], seedInput: number): T[] {
  const arr = [...items];
  let seed = (seedInput >>> 0) || 12345;
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('json')) {
    throw new Error(`Expected JSON at ${url}, received ${contentType || 'an unknown content type'}`);
  }
  return (await res.json()) as T;
}

function normalizeSubjectsIndex(raw: unknown): SubjectSummary[] {
  if (!Array.isArray(raw)) throw new Error('Invalid subjects index: expected a JSON array.');
  return raw.map((entry: Record<string, unknown>) => {
    const units = Array.isArray(entry.r)
      ? entry.r.map((unit: unknown[]) => ({
          id: String(unit[0] || ''),
          roman: String(unit[1] || ''),
          titleHindi: String(unit[2] || ''),
          titleEnglish: String(unit[3] || ''),
          bsebWeightage: String(unit[4] || ''),
          chapterIds: Array.isArray(unit[5]) ? unit[5].map(Number) : [],
        }))
      : (entry.units as UnitModel[] | undefined) || [];
    const chapterSummaries = Array.isArray(entry.c)
      ? entry.c.map((chapter: Record<string, unknown>) => ({
          id: Number(chapter.i),
          unitId: String(chapter.u || ''),
          unitLabel: String(chapter.l || ''),
          titleHindi: String(chapter.h || ''),
          titleEnglish: String(chapter.e || ''),
          bsebMarksRange: String(chapter.m || ''),
          file: String(chapter.f || ''),
        }))
      : (entry.chapterSummaries as ChapterSummary[] | undefined) || [];
    return {
      id: String(entry.i || entry.id || ''),
      nameHindi: String(entry.h || entry.nameHindi || ''),
      nameEnglish: String(entry.e || entry.nameEnglish || ''),
      shortCode: String(entry.s || entry.shortCode || ''),
      totalMarksLabel: String(entry.t || entry.totalMarksLabel || ''),
      subtitleHindi: String(entry.u || entry.subtitleHindi || ''),
      units,
      chapterSummaries,
    };
  });
}

async function ensureSubjectLoaded(subjectId: string): Promise<SubjectFull> {
  const cached = state.subjectCache.get(subjectId);
  if (cached) return cached;
  const summary = state.subjectsIndex.find((subject) => subject.id === subjectId);
  if (!summary) throw new Error(`Subject '${subjectId}' is missing from the offline notes index.`);
  const chapters = await Promise.all(
    summary.chapterSummaries.map((chapter) =>
      fetchJson<ChapterModel>(
        `./notes_data/${chapter.file || `${subjectId}/ch${String(chapter.id).padStart(2, '0')}.json`}`,
      ),
    ),
  );
  const data: SubjectFull = { ...summary, chapters };
  state.subjectCache.set(subjectId, data);
  return data;
}

async function ensureModelPapersLoaded(): Promise<ModelPaper[]> {
  if (state.modelPapers.length > 0) return state.modelPapers;
  state.modelPapers = await fetchJson<ModelPaper[]>('./notes_data/model_papers/index.json');
  state.practiceSetsCatalogCache = null;
  return state.modelPapers;
}

async function ensureModelPaperLoaded(subjectId: string, paperId: string): Promise<ModelPaper> {
  let papers = state.modelPaperBanks.get(subjectId);
  if (!papers) {
    papers = await fetchJson<ModelPaper[]>(`./notes_data/model_papers/${subjectId}.json`);
    state.modelPaperBanks.set(subjectId, papers);
  }
  const paper = papers.find((item) => item.id === paperId);
  if (!paper) throw new Error(`Model paper '${paperId}' was not found in the ${subjectId} asset.`);
  return paper;
}

async function ensurePracticeExtraBankLoaded(
  subjectId: string,
): Promise<PracticeExtraSubjectBank> {
  const cached = state.practiceExtraBank[subjectId];
  if (cached) return cached;
  const bank = await fetchJson<PracticeExtraSubjectBank>(
    `./notes_data/practice_bank/${subjectId}.json`,
  );
  state.practiceExtraBank[subjectId] = bank;
  return bank;
}

function getSelectedChapters(sub: SubjectFull): ChapterModel[] {
  if (state.activeScope === 'book') return sub.chapters;
  if (state.activeScope === 'unit') {
    const unit = sub.units.find((u) => u.id === state.activeUnitId);
    if (unit) return sub.chapters.filter((ch) => unit.chapterIds.includes(ch.id));
    return sub.chapters;
  }
  const single = sub.chapters.filter((ch) => ch.id === state.activeChapterId);
  return single.length ? single : sub.chapters.slice(0, 1);
}

function estimatePrintCost(chaptersCount: number): {
  pages: number;
  duplex: number;
  bwInr: number;
  colorInr: number;
} {
  const p = state.print;
  const effCols = p.columnCount === 3 && p.orientation === 'landscape' ? 3 : p.columnCount >= 2 ? 2 : 1;
  const fontFactor = (p.fontSizePx / 11.5) ** 2;
  const colFactor = effCols === 3 ? 0.48 : effCols === 2 ? 0.62 : 1.0;
  const marginFactor = 1.0 + (p.marginMm - 8) * 0.024;
  const diagFactor = p.includeDiagrams ? 1.0 : 0.78;
  const tabFactor = p.includeTables ? 1.0 : 0.86;
  const toc = chaptersCount > 1 ? 1 : 0;
  const pages = Math.max(1, Math.round(chaptersCount * 3.6 * fontFactor * colFactor * marginFactor * diagFactor * tabFactor)) + toc;
  return {
    pages,
    duplex: Math.max(1, Math.ceil(pages / 2)),
    bwInr: pages,
    colorInr: pages * 5,
  };
}

function readabilityLabel(fontPx: number): string {
  const f = fontPx.toFixed(1);
  if (fontPx <= 9.5) return `${f}px — Pocket Cheat-Sheet`;
  if (fontPx <= 11.5) return `${f}px — Ideal Exam Print`;
  if (fontPx <= 13.5) return `${f}px — Comfortable Standard`;
  return `${f}px — Large Print`;
}

function getActiveTabBarTitle(): string {
  if (state.tab === 'dashboard') return 'Test Dashboard';
  if (state.tab === 'notes') return 'A4 Notes & PDF';
  return 'Live Test & Sets';
}

// ==================== A4 NOTES RENDERER ====================
function buildRulerSvg(lengthMm: number, vertical: boolean): string {
  const pxPerMm = 96 / 25.4;
  const totalPx = Math.round(lengthMm * pxPerMm);
  const parts: string[] = [];

  if (!vertical) {
    parts.push(`<svg width="${totalPx}" height="25" viewBox="0 0 ${totalPx} 25" xmlns="http://www.w3.org/2000/svg">`);
    parts.push(`<rect x="0" y="0" width="${totalPx}" height="25" fill="#F8FAFC"/>`);
    for (let mm = 0; mm <= lengthMm; mm++) {
      const x = (mm * pxPerMm).toFixed(2);
      const isCm = mm % 10 === 0;
      const isHalf = mm % 5 === 0 && !isCm;
      const yTop = isCm ? 11 : isHalf ? 16 : 20;
      parts.push(`<line x1="${x}" y1="${yTop}" x2="${x}" y2="25" stroke="${isCm ? '#0F4C5C' : '#64748B'}" stroke-width="${isCm ? 1 : 0.6}"/>`);
      if (isCm && mm < lengthMm) {
        parts.push(`<text x="${(mm * pxPerMm + 2).toFixed(1)}" y="10" font-size="8.5" font-weight="700" fill="#0F4C5C" font-family="sans-serif">${mm / 10}</text>`);
      }
    }
    parts.push(`</svg>`);
  } else {
    parts.push(`<svg width="27" height="${totalPx}" viewBox="0 0 27 ${totalPx}" xmlns="http://www.w3.org/2000/svg">`);
    parts.push(`<rect x="0" y="0" width="27" height="${totalPx}" fill="#F8FAFC"/>`);
    for (let mm = 0; mm <= lengthMm; mm++) {
      const y = (mm * pxPerMm).toFixed(2);
      const isCm = mm % 10 === 0;
      const isHalf = mm % 5 === 0 && !isCm;
      const xLeft = isCm ? 13 : isHalf ? 18 : 22;
      parts.push(`<line x1="${xLeft}" y1="${y}" x2="27" y2="${y}" stroke="${isCm ? '#0F4C5C' : '#64748B'}" stroke-width="${isCm ? 1 : 0.6}"/>`);
      if (isCm && mm < lengthMm) {
        parts.push(`<text x="2" y="${(mm * pxPerMm + 8).toFixed(1)}" font-size="8" font-weight="700" fill="#0F4C5C" font-family="sans-serif">${mm / 10}</text>`);
      }
    }
    parts.push(`</svg>`);
  }
  return parts.join('');
}

function buildChapterPyqFlowHtml(chapter: ChapterModel, isUrdu = false): string {
  const parts: string[] = [];
  const labels = isUrdu ? ['الف', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
  const filterQuestions = <T extends { year: string; variants?: QuestionVariant[] }>(
    questions: T[],
  ): T[] =>
    state.print.pyqFilterMode === 'repeated'
      ? questions.filter(hasRepeatedYearEvidence)
      : questions;
  const mcqs = filterQuestions(chapter.mcqs || []);
  const shorts = state.print.includeShortQuestions ? filterQuestions(chapter.shortQuestions || []) : [];
  const longs = state.print.includeLongQuestions ? filterQuestions(chapter.longQuestions || []) : [];
  const includedMcqs = state.print.includeMcqs ? mcqs : [];
  const questionCount = includedMcqs.length + shorts.length + longs.length;

  if (!questionCount) {
    return state.print.pyqFilterMode === 'repeated' &&
      (state.print.includeMcqs || state.print.includeShortQuestions || state.print.includeLongQuestions)
      ? `<div class="pyq-count-summary">No PYQ entries with two or more distinct recorded years are available for this chapter.</div>`
      : '';
  }

  parts.push(
    `<div class="pyq-count-summary">Available entries in this chapter: ${includedMcqs.length} MCQs · ${shorts.length} short · ${longs.length} long · ${questionCount} total. Alternatives are not counted as separate entries.</div>`,
  );

  if (includedMcqs.length > 0) {
    parts.push(
      `<div class="pyq-section-title">${
        isUrdu
          ? 'دستیاب معروضی سوالات (Objective MCQs)'
          : 'उपलब्ध वस्तुनिष्ठ प्रश्न (Objective MCQs)'
      }</div>`,
    );
    includedMcqs.forEach((m, idx) => {
      const altHtml = (m.variants || [])
        .map(
          (v) =>
            `<div class="alt-q">${isUrdu ? '↳ یا: ' : '↳ या: '}${esc(v.question)} ${
              v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''
            }</div>`,
        )
        .join('');
      const optsHtml = (m.options || [])
        .map((opt, oi) => `<div><strong>(${labels[oi] || oi})</strong> ${esc(opt)}</div>`)
        .join('');
      const ansLabel = labels[m.correctIndex] || (isUrdu ? 'الف' : 'A');
      const ansText = (m.options || [])[m.correctIndex] || '';
      parts.push(`
        <div class="mcq-compact">
          <div class="mcq-q-line">${isUrdu ? `سوال ${idx + 1}. ` : `Q${idx + 1}. `}${esc(m.question)} ${
            m.year ? `<span class="yr-tag">[${esc(m.year)}]</span>` : ''
          }</div>
          ${altHtml}
          <div class="mcq-opts-grid">${optsHtml}</div>
          <div class="mcq-ans-line">${isUrdu ? 'جواب:' : 'उत्तर:'} (${ansLabel}) ${esc(ansText)}${
            m.explanation ? ` — ${esc(m.explanation)}` : ''
          }</div>
        </div>
      `);
    });
  }

  if (shorts.length > 0) {
    parts.push(
      `<div class="pyq-section-title">${
        isUrdu
          ? 'دستیاب مختصر سوالات — ۲ نمبر (2-Mark Short PYQs)'
          : 'उपलब्ध लघु उत्तरीय प्रश्न (2-Mark Short PYQs)'
      }</div>`,
    );
    shorts.forEach((s, idx) => {
      const altHtml = (s.variants || [])
        .map(
          (v) =>
            `<div class="alt-q">${isUrdu ? '↳ یا: ' : '↳ या: '}${esc(v.question)} ${
              v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''
            }</div>`,
        )
        .join('');
      parts.push(`
        <div class="subj-compact">
          <div class="subj-q">${isUrdu ? `مختصر ${idx + 1}. ` : `S${idx + 1}. `}${esc(s.question)} ${
            s.year ? `<span class="yr-tag">[${esc(s.year)}]</span>` : ''
          }</div>
          ${altHtml}
          <ul class="subj-ans">${(s.answerPoints || []).map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
        </div>
      `);
    });
  }

  if (longs.length > 0) {
    parts.push(
      `<div class="pyq-section-title">${
        isUrdu
          ? 'دستیاب طویل سوالات — ۵ نمبر (5-Mark Long PYQs)'
          : 'उपलब्ध दीर्घ उत्तरीय प्रश्न (5-Mark Long PYQs)'
      }</div>`,
    );
    longs.forEach((l, idx) => {
      const altHtml = (l.variants || [])
        .map(
          (v) =>
            `<div class="alt-q">${isUrdu ? '↳ یا: ' : '↳ या: '}${esc(v.question)} ${
              v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''
            }</div>`,
        )
        .join('');
      parts.push(`
        <div class="subj-compact">
          <div class="subj-q">${isUrdu ? `طویل ${idx + 1}. ` : `L${idx + 1}. `}${esc(l.question)} ${
            l.year ? `<span class="yr-tag">[${esc(l.year)}]</span>` : ''
          }</div>
          ${altHtml}
          <ul class="subj-ans">${(l.answerPoints || []).map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
        </div>
      `);
    });
  }

  return parts.join('');
}

function buildStructuredNotesHtml(chapter: ChapterModel, isUrdu = false): string {
  if (chapter.fullNotesHtml && chapter.fullNotesHtml.trim().length > 0) {
    // Wrap inline SVGs with replace-with-NCERT-photo triggers
    let svgIdx = 0;
    return chapter.fullNotesHtml.replace(/<svg[\s\S]*?<\/svg>/gi, (svgBlock) => {
      const slotId = `${state.activeSubjectId}-ch${chapter.id}-svg-${svgIdx++}`;
      const customImg = state.customDiagramImages.get(slotId);
      const visual = customImg
        ? `<img class="ncert-photo" src="${customImg}" alt="NCERT Diagram" />`
        : svgBlock;
      return `<div class="diagram-slot" data-slot="${slotId}">${visual}<button type="button" class="diagram-replace-btn no-print" data-replace-slot="${slotId}">📷 Replace with NCERT Photo</button></div>`;
    });
  }

  const out: string[] = [];
  if (chapter.overview) {
    out.push(`<p class="theory-block"><strong>${isUrdu ? 'سبق کا خلاصہ:' : 'अध्याय सारांश:'}</strong> ${esc(chapter.overview)}</p>`);
  }
  (chapter.keyPointGroups || []).forEach((grp) => {
    out.push(`<h3 class="theory-block">${esc(grp.heading)}</h3><ul class="theory-block">${grp.points.map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>`);
  });
  if (chapter.definitions && chapter.definitions.length > 0) {
    out.push(`<h3 class="theory-block">${isUrdu ? 'اہم اصطلاحات و تعریفات' : 'प्रमुख परिभाषाएँ एवं शब्दावली'}</h3><ul class="theory-block">`);
    chapter.definitions.forEach((d) => {
      out.push(`<li><strong>${esc(d.term)} (${esc(d.englishTerm)}):</strong> ${esc(d.definition)}</li>`);
    });
    out.push(`</ul>`);
  }
  if (chapter.table && chapter.table.headers.length > 0) {
    out.push(`<h3>${esc(chapter.table.title)}</h3><table class="bio-table"><thead><tr>${chapter.table.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>`);
    chapter.table.rows.forEach((row) => {
      out.push(`<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>`);
    });
    out.push(`</tbody></table>`);
  }
  if (chapter.importantFacts && chapter.importantFacts.length > 0) {
    out.push(`<h3 class="theory-block">${isUrdu ? 'امتحان کے لیے اہم نکات (Board One-Liners)' : 'परीक्षा-उपयोगी मुख्य तथ्य (Board One-Liners)'}</h3><ul class="theory-block">${chapter.importantFacts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`);
  }
  return out.join('');
}

function buildNotesDropdownBarHtml(sub: SubjectFull): string {
  const isUrdu = sub.id === 'urdu';
  const activeCh = sub.chapters.find((c) => c.id === state.activeChapterId) || sub.chapters[0];
  const activeUnit = sub.units.find((u) => u.id === state.activeUnitId) || sub.units[0];
  const isBookmarked = state.bookmarks.some(
    (b) => b.subjectId === sub.id && b.chapterId === (activeCh?.id || state.activeChapterId),
  );

  let pickerLabel = '';
  if (state.activeScope === 'book') {
    pickerLabel = isUrdu
      ? `${sub.nameHindi} · مکمل کتاب (${sub.chapters.length} اسباق)`
      : `${sub.nameHindi} · पूरी पुस्तक (${sub.chapters.length} Chapters)`;
  } else if (state.activeScope === 'unit' && activeUnit) {
    pickerLabel = isUrdu
      ? `${activeUnit.roman}: ${activeUnit.titleHindi} (${activeUnit.bsebWeightage})`
      : `इकाई ${activeUnit.roman}: ${activeUnit.titleHindi} (${activeUnit.bsebWeightage})`;
  } else if (activeCh) {
    pickerLabel = isUrdu ? `سبق ${activeCh.id}. ${activeCh.titleHindi}` : `Ch ${activeCh.id}. ${activeCh.titleHindi}`;
  }

  const q = state.chapterPickerSearch.trim().toLowerCase();
  let pickerItemsHtml = '';
  if (state.chapterPickerOpen) {
    sub.units.forEach((u) => {
      const unitChs = sub.chapters.filter(
        (ch) =>
          u.chapterIds.includes(ch.id) &&
          (!q ||
            ch.titleHindi.toLowerCase().includes(q) ||
            ch.titleEnglish.toLowerCase().includes(q) ||
            u.titleHindi.toLowerCase().includes(q) ||
            `ch ${ch.id}`.includes(q) ||
            `${ch.id}`.includes(q)),
      );
      if (q && unitChs.length === 0) return;

      const unitHeading = isUrdu
        ? `${esc(u.titleHindi)} (${esc(u.bsebWeightage)})`
        : `इकाई ${esc(u.roman)}: ${esc(u.titleHindi)} (${esc(u.bsebWeightage)})`;
      pickerItemsHtml += `<button type="button" class="tree-unit-btn ${state.activeScope === 'unit' && state.activeUnitId === u.id ? 'active' : ''}" data-picker-unit="${esc(u.id)}">${unitHeading}</button>`;
      unitChs.forEach((ch) => {
        const isAct = state.activeScope === 'single' && state.activeChapterId === ch.id;
        const chLbl = isUrdu ? `سبق ${ch.id}. ${esc(ch.titleHindi)}` : `Ch ${ch.id}. ${esc(ch.titleHindi)}`;
        pickerItemsHtml += `<button type="button" class="tree-ch-btn ${isAct ? 'active' : ''}" data-picker-ch="${ch.id}" data-picker-ch-unit="${esc(ch.unitId)}">${chLbl}</button>`;
      });
    });
  }

  return `
    <section class="notes-control-strip no-print" aria-label="Notes Navigation and Utilities">
      <div class="notes-dropdown-row">
        <select id="notesSubjectSelect" class="notes-select" aria-label="Subject">
          ${state.subjectsIndex
            .map(
              (s) =>
                `<option value="${esc(s.id)}" ${s.id === state.activeSubjectId ? 'selected' : ''}>${
                  s.id === 'urdu'
                    ? `${esc(s.nameHindi)} (${esc(s.nameEnglish)})`
                    : `${esc(s.nameHindi)} (${esc(s.nameEnglish)})`
                }</option>`,
            )
            .join('')}
        </select>

        <select id="notesScopeSelect" class="notes-select" aria-label="Scope">
          <option value="single" ${state.activeScope === 'single' ? 'selected' : ''}>${isUrdu ? '۱ سبق (Single Chapter)' : '1 अध्याय (Single Chapter)'}</option>
          <option value="unit" ${state.activeScope === 'unit' ? 'selected' : ''}>${isUrdu ? 'مکمل اکائی (Complete Unit)' : 'पूर्ण इकाई (Complete Unit)'}</option>
          <option value="book" ${state.activeScope === 'book' ? 'selected' : ''}>${isUrdu ? 'مکمل کتاب (Full Subject Book)' : 'पूरी पुस्तक (Full Subject Book)'}</option>
        </select>

        <div class="chapter-picker-wrap">
          <button type="button" id="btnChapterPickerTrigger" class="chapter-picker-btn ${isUrdu ? 'rtl-urdu' : ''}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''}>
            <span class="picker-lbl">${esc(pickerLabel)}</span>
            <span style="color:var(--brand);font-size:13px;">▾</span>
          </button>
          ${
            state.chapterPickerOpen
              ? `<div class="chapter-picker-popover ${isUrdu ? 'rtl-urdu' : ''}" id="chapterPickerPopover" ${isUrdu ? 'dir="rtl" lang="ur"' : ''}>
                  <input type="text" id="chapterPickerSearchInput" class="chapter-picker-search" placeholder="${isUrdu ? '🔍 سبق یا باب تلاش کریں...' : '🔍 Filter units or chapters...'}" value="${esc(state.chapterPickerSearch)}" />
                  <div class="chapter-picker-list">${pickerItemsHtml || `<div style="padding:10px;font-size:12px;color:var(--muted);">${isUrdu ? 'کوئی سبق نہیں ملا' : 'कोई अध्याय नहीं मिला'}</div>`}</div>
                </div>`
              : ''
          }
        </div>
      </div>

      <div class="notes-utility-row">
        <button type="button" class="utility-btn primary" id="btnNotesPrintStudio">🖨️ Print Studio</button>
        <button type="button" class="utility-btn emerald" id="btnNotesExportPdf">📄 A4 PDF</button>
        <button type="button" class="utility-btn" data-notes-jump="theory">📝 Summary &amp; Theory</button>
        <button type="button" class="utility-btn" data-notes-jump="tables">📊 Tables &amp; SVGs</button>
        <button type="button" class="utility-btn" data-notes-jump="pyqs">🎯 Available PYQs</button>
        <button type="button" class="utility-btn ${state.chapterSearchOpen ? 'accent' : ''}" id="btnToggleChapterSearch">🔍 Search</button>
        <button type="button" class="utility-btn ${isBookmarked ? 'bookmarked' : ''}" id="btnBookmarkChapter">${isBookmarked ? '★ Bookmarked' : '☆ Bookmark'}</button>
      </div>

      ${
        state.chapterSearchOpen
          ? `<div class="chapter-search-bar">
              <input type="text" id="chapterSearchInput" placeholder="Search inside chapter..." value="${esc(state.chapterSearchQuery)}" />
              <span id="chapterSearchCount" style="font-size:11px;color:var(--muted);white-space:nowrap;">${esc(state.chapterSearchMatchLabel)}</span>
              <button type="button" class="btn btn-sm" id="btnChapterSearchPrev" style="padding:3px 7px;">▲</button>
              <button type="button" class="btn btn-sm" id="btnChapterSearchNext" style="padding:3px 7px;">▼</button>
              <button type="button" class="btn btn-sm" id="btnChapterSearchClose" style="padding:3px 7px;">✕</button>
            </div>`
          : ''
      }
    </section>
  `;
}

function renderNotesTabHtml(): string {
  const sub = state.subjectCache.get(state.activeSubjectId);
  if (!sub) return `<div class="portal-wrap"><div class="panel-card">Loading subject notes...</div></div>`;

  const isUrdu = sub.id === 'urdu';
  const chapters = getSelectedChapters(sub);
  const p = state.print;
  const pyqCounts = countChapterPyqs(chapters);
  const effCols = p.columnCount === 3 && p.orientation === 'landscape' ? 3 : p.columnCount >= 2 ? 2 : 1;
  const sheetClasses = [
    'a4-sheet',
    isUrdu ? 'rtl-urdu' : '',
    p.hindiFontStyle === 'handwritten' ? 'hindi-font-handwritten' : 'hindi-font-textbook',
    p.orientation === 'landscape' ? 'orient-landscape' : 'orient-portrait',
    effCols === 3 ? 'cols-3' : effCols === 2 ? 'cols-2' : '',
    p.inkMode === 'eco' ? 'eco-color-mode' : p.inkMode === 'bw' ? 'bw-mode' : '',
    p.hideAnswers ? 'hide-answers' : '',
    !p.includeTheory ? 'hide-theory' : '',
    !p.includeDiagrams ? 'hide-diagrams' : '',
    !p.includeTables ? 'hide-tables' : '',
    !p.includeVviCallouts ? 'hide-vvi' : '',
    !p.showChapterHeader ? 'hide-chapter-header' : '',
    p.showPageNumbers ? 'with-page-numbers' : 'hide-page-numbers',
  ]
    .filter(Boolean)
    .join(' ');

  const effectiveLh = isUrdu ? Math.max(1.92, p.lineHeight) : p.lineHeight;
  const sheetStyle = `--notes-font:${p.fontSizePx}px;--notes-lh:${effectiveLh};--notes-pad:${p.marginMm}mm;`;

  const sheetsHtml = chapters
    .map((ch) => {
      const notesHtml = `<div class="theory-content">${buildStructuredNotesHtml(ch, isUrdu)}</div>`;
      const pyqHtml = buildChapterPyqFlowHtml(ch, isUrdu);
      return `
        <article class="${sheetClasses}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''} style="${sheetStyle}">
          <header class="ch-banner">
            <div class="ch-banner-top">
              <span>${esc(sub.nameHindi)} (${esc(sub.nameEnglish)}) · ${esc(ch.unitLabel || '')}</span>
              <span>BSEB Class 12 · ${esc(ch.bsebMarksRange || sub.totalMarksLabel)}</span>
            </div>
            <h1>${isUrdu ? `سبق ${ch.id}: ${esc(ch.titleHindi)}` : `अध्याय ${ch.id}: ${esc(ch.titleHindi)}`}</h1>
            <div class="ch-banner-en">${esc(ch.titleEnglish)}</div>
          </header>
          <div class="notes-body-source">
            ${notesHtml}
            ${pyqHtml}
          </div>
          <footer class="web-pdf-footer"></footer>
        </article>
      `;
    })
    .join('');

  const controlStripHtml = buildNotesDropdownBarHtml(sub);

  if (p.realPhysicalScale) {
    const wMm = p.orientation === 'landscape' ? 297 : 210;
    const hMm = p.orientation === 'landscape' ? 210 : 297;
    return `
      ${controlStripHtml}
      <div class="notes-stage-wrap real-1to1">
        <div class="ruler-meta-bar no-print">
          <span>📏 1:1 Physical A4 Scale · ${p.orientation === 'landscape' ? 'Landscape 29.7 × 21.0 cm' : 'Portrait 21.0 × 29.7 cm'} · ${effCols}-Col Continuous Flow</span>
          <button type="button" class="topbar-btn-outline" id="btnExitRealScale">Switch to Fit Screen</button>
        </div>
        <div class="ruler-grid-shell" dir="ltr">
          <div class="ruler-corner no-print">cm</div>
          <div class="ruler-top-wrap no-print">${buildRulerSvg(wMm, false)}</div>
          <div class="ruler-left-wrap no-print">${buildRulerSvg(hMm, true)}</div>
          <div class="physical-sheet-host">${sheetsHtml}</div>
        </div>
      </div>
    `;
  }

  return `
    ${controlStripHtml}
    <div class="notes-stage-wrap">
      <div class="fit-stage-frame">${sheetsHtml}</div>
    </div>
  `;
}

// ==================== DASHBOARD TAB RENDERER ====================
function computeDashboardStats() {
  const hist = state.analytics.history || [];
  const totalTests = hist.length;
  const avgAccuracy = totalTests
    ? Math.round(hist.reduce((acc, h) => acc + h.percentage, 0) / totalTests)
    : 0;
  const totalSolved = hist.reduce((acc, h) => acc + h.questionsAttempted, 0);
  let mastered = 0;
  Object.values(state.analytics.chapterStats || {}).forEach((st) => {
    mastered += st.correct || 0;
  });
  return {
    totalTests,
    avgAccuracy,
    masteredQ: Math.max(mastered, totalSolved),
    streak: state.analytics.streakDays || 1,
  };
}

function getSubjectMasteredChaptersCount(subjectId: string): number {
  let count = 0;
  Object.values(state.analytics.chapterStats || {}).forEach((st) => {
    if (st.subjectId === subjectId && st.total > 0) count++;
  });
  return count;
}

function computeWeakChapters() {
  const entries = Object.values(state.analytics.chapterStats || {})
    .filter((st) => st.total > 0)
    .map((st) => ({
      ...st,
      accuracy: Math.round((st.correct / st.total) * 100),
      marksRange: '',
    }))
    .filter((x) => x.accuracy < 75)
    .sort((a, b) => a.accuracy - b.accuracy);

  if (entries.length > 0) return entries.slice(0, 6);

  return state.subjectsIndex.slice(0, 5).flatMap((sub) => {
    const ch = sub.chapterSummaries?.[0];
    if (!ch) return [];
    return [
      {
        subjectId: sub.id,
        subjectHindi: sub.nameHindi,
        chapterId: ch.id,
        chapterTitle: ch.titleHindi,
        accuracy: null as number | null,
        total: 0,
        marksRange: ch.bsebMarksRange || '',
      },
    ];
  });
}

function renderDashboardTabHtml(): string {
  const subs = state.subjectsIndex;
  const builderSub = subs.find((s) => s.id === state.builderSubjectId) || subs[0];
  const kpi = computeDashboardStats();
  const weakList = computeWeakChapters();
  const resumable = state.analytics.resumableTest;
  const isUrBuilder = state.builderSubjectId === 'urdu';

  const radius = 21;
  const circ = 2 * Math.PI * radius;
  const ringPct = kpi.totalTests > 0 ? Math.min(100, Math.max(0, kpi.avgAccuracy)) : 0;
  const dashOffset = circ * (1 - ringPct / 100);

  let html = `<div class="portal-wrap">`;

  // 1. Crisp 2x2 Responsive Dashboard Stats Grid
  html += `
    <div class="kpi-grid">
      <div class="kpi-card kpi-card-ring">
        <div class="ring-wrap" aria-label="Overall Accuracy">
          <svg viewBox="0 0 52 52">
            <circle class="ring-bg" cx="26" cy="26" r="${radius}"></circle>
            <circle class="ring-fg" cx="26" cy="26" r="${radius}" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"></circle>
          </svg>
          <span class="ring-text">${kpi.totalTests > 0 ? `${kpi.avgAccuracy}%` : '0%'}</span>
        </div>
        <div class="kpi-info">
          <div class="kpi-label">Overall Accuracy</div>
          <div class="kpi-sub">${kpi.totalTests > 0 ? 'MCQ + Rubric Avg' : 'Start 1st test'}</div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Tests Attempted</div>
        <div class="kpi-val">${kpi.totalTests}</div>
        <div class="kpi-sub">Practice Sets · years as recorded</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Study Streak</div>
        <div class="kpi-val">${kpi.streak} दिन</div>
        <div class="kpi-sub">BSEB 2026 Prep</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Questions Mastered</div>
        <div class="kpi-val">${kpi.masteredQ}</div>
        <div class="kpi-sub">Available PYQs + NCERT</div>
      </div>
    </div>
  `;

  // 2. Quick Resume Card
  if (resumable && !resumable.submitted) {
    const savedAns =
      Object.keys(resumable.mcqAnswers).length +
      Object.keys(resumable.shortScores).length +
      Object.keys(resumable.longScores).length;
    const minsLeft = Math.max(1, Math.ceil(resumable.remainingSec / 60));
    html += `
      <div class="resume-banner">
        <div>
          <div style="font-weight:800;font-size:13.8px;color:var(--brand-dark);">Quick Resume: ${esc(resumable.title)}</div>
          <div style="font-size:11.6px;color:var(--muted);margin-top:2px;">${esc(resumable.subjectHindi)} · ${savedAns} saved · ${minsLeft} min left</div>
        </div>
        <div style="display:flex;gap:7px;">
          <button type="button" class="btn btn-primary btn-sm" data-dash-act="resume-test">▶ Resume</button>
          <button type="button" class="btn btn-sm" data-dash-act="discard-resume">Discard</button>
        </div>
      </div>
    `;
  } else {
    html += `
      <div class="resume-banner">
        <div>
          <div style="font-weight:800;font-size:13.8px;color:var(--brand-dark);">2026 Official Model Papers &amp; Rapid Drills Ready</div>
          <div style="font-size:11.6px;color:var(--muted);margin-top:2px;">Model Sets · Sent-Up Papers · NCERT Master · VVI Guess Sets</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-dash-act="quick-2026">▶ Start 2026 Set</button>
      </div>
    `;
  }

  // 3. Upgraded Mobile-First Custom Model Test Builder
  const allBuilderChs = builderSub?.chapterSummaries || [];
  const builderFull = state.subjectCache.get(state.builderSubjectId);
  const builderPyqChapters = builderFull?.chapters.filter(
    (chapter) => state.builderSelectedChapters.size === 0 || state.builderSelectedChapters.has(chapter.id),
  ) || [];
  const builderPyqCounts = countChapterPyqs(builderPyqChapters);
  const qTerm = state.builderChapterSearch.trim().toLowerCase();
  const filteredChs = allBuilderChs.filter(
    (ch) =>
      !qTerm ||
      ch.titleHindi.toLowerCase().includes(qTerm) ||
      ch.titleEnglish.toLowerCase().includes(qTerm) ||
      String(ch.id).includes(qTerm),
  );

  html += `
    <div class="section-bar">
      <h2>Custom Model Test Builder</h2>
      <span style="font-size:11.5px;color:var(--muted);">CBT or A4 Paper</span>
    </div>
    <div class="panel-card">
      <div class="builder-stack">
        <div class="field">
          <label>Subject (सभी विषय)</label>
          <select id="dashSubSel">
            ${subs.map((s) => `<option value="${esc(s.id)}" ${s.id === state.builderSubjectId ? 'selected' : ''}>${esc(s.nameHindi)} (${esc(s.nameEnglish)})</option>`).join('')}
          </select>
        </div>

        <div class="builder-stack-2col">
          <div class="field">
            <label>PYQ / Difficulty Filter</label>
            <div class="seg-group">
              <button type="button" class="seg-btn ${state.builderDifficulty === 'board' ? 'active' : ''}" data-diff="board">All Available PYQs (${builderPyqCounts.allAvailable})</button>
              <button type="button" class="seg-btn ${state.builderDifficulty === 'repeated' ? 'active' : ''}" data-diff="repeated">Repeated VVI Only (${builderPyqCounts.repeated})</button>
              <button type="button" class="seg-btn ${state.builderDifficulty === 'ncert' ? 'active' : ''}" data-diff="ncert">NCERT Deep-Dive</button>
              <button type="button" class="seg-btn ${state.builderDifficulty === 'vvi' ? 'active' : ''}" data-diff="vvi">High-Yield VVI</button>
            </div>
          </div>

          <div class="field">
            <label>Practice Mode</label>
            <div class="seg-group">
              <button type="button" class="seg-btn ${state.builderPracticeMode === 'timed' ? 'active' : ''}" data-pmode="timed">Timed Exam Simulation</button>
              <button type="button" class="seg-btn ${state.builderPracticeMode === 'instant' ? 'active' : ''}" data-pmode="instant">Instant Feedback</button>
            </div>
          </div>
        </div>

        <div class="field">
          <label>${isUrBuilder ? 'اسباق منتخب کریں (Smart Chapter Selector — خالی = پورا نصاب)' : `Smart Chapter Selector (${state.builderSelectedChapters.size === 0 ? 'Full Syllabus' : `${state.builderSelectedChapters.size} Selected`})`}</label>
          <div class="ch-toolbar">
            <input type="text" id="dashChSearch" style="flex:1 1 160px;border:1px solid var(--border);border-radius:7px;padding:6px 9px;font-size:12.2px;background:var(--card);color:var(--ink);font-family:inherit;" placeholder="${isUrBuilder ? 'سبق تلاش کریں...' : 'Search chapters...'}" value="${esc(state.builderChapterSearch)}" />
            <button type="button" class="btn btn-sm" data-dash-act="ch-select-all">Select All</button>
            <button type="button" class="btn btn-sm" data-dash-act="ch-select-weak">Weak Only</button>
            <button type="button" class="btn btn-sm" data-dash-act="ch-clear">Clear</button>
          </div>
          <div class="chapter-chip-grid ${isUrBuilder ? 'rtl-urdu' : ''}" ${isUrBuilder ? 'dir="rtl" lang="ur"' : ''}>
            ${filteredChs
              .map((ch) => {
                const isSel = state.builderSelectedChapters.has(ch.id);
                return `<button type="button" class="ch-chip ${isSel ? 'selected' : ''}" data-dash-ch-chip="${ch.id}">${isUrBuilder ? `سبق ${ch.id}: ${esc(ch.titleHindi)}` : `Ch ${ch.id}: ${esc(ch.titleHindi)}`}</button>`;
              })
              .join('')}
          </div>
        </div>

        <div class="slider-block">
          <div class="studio-lbl"><span>Objective MCQs (1 Mark each)</span><strong style="color:var(--brand);" id="dashMcqVal">${state.builderMcqCount} MCQs</strong></div>
          <div class="quick-num-row">
            ${[10, 25, 35, 50, 70]
              .map(
                (n) =>
                  `<button type="button" class="quick-num-btn ${state.builderMcqCount === n ? 'active' : ''}" data-quick-mcq="${n}">${n}</button>`,
              )
              .join('')}
          </div>
          <div class="slider-row">
            <input type="range" id="dashMcqRange" min="0" max="100" step="5" value="${state.builderMcqCount}" />
          </div>
          <div class="builder-stack-2col" style="margin-top:10px;">
            <div>
              <div class="studio-lbl"><span>2M Short Questions</span><strong style="color:var(--brand);" id="dashShortVal">${state.builderShortCount}</strong></div>
              <div class="slider-row"><input type="range" id="dashShortRange" min="0" max="30" step="1" value="${state.builderShortCount}" /></div>
            </div>
            <div>
              <div class="studio-lbl"><span>5M Long Questions</span><strong style="color:var(--brand);" id="dashLongVal">${state.builderLongCount}</strong></div>
              <div class="slider-row"><input type="range" id="dashLongRange" min="0" max="10" step="1" value="${state.builderLongCount}" /></div>
            </div>
          </div>
          <div style="margin-top:10px;">
            <div class="studio-lbl"><span>Exam Timer (Minutes)</span><strong style="color:var(--brand);" id="dashTimerVal">${state.builderDurationMin} min</strong></div>
            <div class="slider-row"><input type="range" id="dashTimerRange" min="10" max="195" step="5" value="${state.builderDurationMin}" /></div>
          </div>
        </div>

        <div class="builder-cta-row">
          <button type="button" class="btn btn-primary" data-dash-act="start-custom-test">🚀 Generate &amp; Start Custom Test</button>
          <button type="button" class="btn btn-ok" data-dash-act="export-custom-pdf">📄 Export Custom Test as A4 Question Paper PDF</button>
        </div>
      </div>
    </div>
  `;

  // 4. Subject-Wise Mastery Cards (Single-Column Mobile Friendly)
  html += `
    <div class="section-bar">
      <h2>Subject-Wise Mastery</h2>
      <span style="font-size:11.5px;color:var(--muted);">Notes + Practice Progress</span>
    </div>
    <div class="mastery-grid">
  `;
  subs.forEach((s) => {
    const st = state.analytics.subjectStats[s.id] || { attempts: 0, avgPct: 0 };
    const pct = st.attempts > 0 ? Math.round(st.avgPct) : 0;
    const cls = pct >= 75 ? 'high' : pct >= 45 ? 'mid' : st.attempts > 0 ? 'low' : '';
    const doneCh = getSubjectMasteredChaptersCount(s.id);
    const totalCh = s.chapterSummaries.length;
    html += `
      <div class="mastery-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <strong style="font-size:13.6px;">${esc(s.nameHindi)} <span style="font-weight:500;color:var(--muted);font-size:11.6px;">(${esc(s.nameEnglish)})</span></strong>
          <strong style="font-size:12.4px;color:var(--brand);font-variant-numeric:tabular-nums;">${st.attempts > 0 ? `${pct}%` : 'Not Tested'}</strong>
        </div>
        <div class="bar-track"><div class="bar-fill ${cls}" style="width:${st.attempts > 0 ? Math.max(8, pct) : 0}%;"></div></div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-size:11.6px;color:var(--muted);">${doneCh} / ${totalCh} Chapters · ${st.attempts} Tests</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-sm" data-open-notes-sub="${esc(s.id)}" data-open-notes-ch="1">📖 Notes</button>
            <button type="button" class="btn btn-sm btn-primary" data-quick-model-sub="${esc(s.id)}">⚡ Practice</button>
          </div>
        </div>
      </div>
    `;
  });
  html += `</div>`;

  // Bookmarked Chapters (Saved from A4 Notes & PDF)
  if (state.bookmarks.length > 0) {
    html += `
      <div class="section-bar">
        <h2>🔖 Bookmarked Chapters (${state.bookmarks.length})</h2>
        <span style="font-size:11.5px;color:var(--muted);">Saved from A4 Notes &amp; PDF</span>
      </div>
      <div class="panel-card">
        ${state.bookmarks
          .map((bm) => {
            const isUrBm = bm.subjectId === 'urdu';
            return `
            <div class="weak-row">
              <div ${isUrBm ? 'class="rtl-urdu" dir="rtl" lang="ur" style="flex:1;"' : ''}>
                <div style="font-weight:700;font-size:12.8px;">${isUrBm ? `${esc(bm.subjectHindi)} · سبق ${bm.chapterId}: ${esc(bm.chapterTitle)}` : `${esc(bm.subjectHindi)} · Ch ${bm.chapterId}: ${esc(bm.chapterTitle)}`}</div>
                <div style="font-size:11.2px;color:var(--muted);">Bookmarked for quick revision &amp; chapter test</div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="btn btn-sm" data-open-notes-sub="${esc(bm.subjectId)}" data-open-notes-ch="${bm.chapterId}">📄 Open Notes</button>
                <button type="button" class="btn btn-sm btn-primary" data-practice-sub="${esc(bm.subjectId)}" data-practice-ch="${bm.chapterId}">📝 Chapter Test</button>
                <button type="button" class="btn btn-sm" data-remove-bm-sub="${esc(bm.subjectId)}" data-remove-bm-ch="${bm.chapterId}" title="Remove Bookmark">✕</button>
              </div>
            </div>
          `;
          })
          .join('')}
      </div>
    `;
  }

  // Weak Chapters Radar
  html += `
    <div class="section-bar">
      <h2>🎯 Weak Chapters Radar &amp; Priority Revision</h2>
      <span style="font-size:11.5px;color:var(--muted);">One-tap revision or PYQ drill</span>
    </div>
    <div class="panel-card">
      ${weakList
        .map(
          (w) => `
          <div class="weak-row">
            <div>
              <div style="font-weight:700;font-size:12.8px;">${esc(w.subjectHindi)} · Ch ${w.chapterId}: ${esc(w.chapterTitle)}</div>
              <div style="font-size:11.2px;color:var(--muted);">
                ${w.accuracy !== null ? `Accuracy: <strong style="color:var(--danger);">${w.accuracy}%</strong> (${w.total} Qs)` : `High-Yield Board Chapter ${w.marksRange ? `· ${esc(w.marksRange)}` : ''}`}
              </div>
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" class="btn btn-sm" data-open-notes-sub="${esc(w.subjectId)}" data-open-notes-ch="${w.chapterId}">📄 Revise A4 Notes</button>
              <button type="button" class="btn btn-sm btn-primary" data-practice-sub="${esc(w.subjectId)}" data-practice-ch="${w.chapterId}">⚡ Practice PYQs</button>
            </div>
          </div>
        `,
        )
        .join('')}
    </div>
  `;

  // Recent Test History
  if (state.analytics.history.length > 0) {
    html += `
      <div class="section-bar">
        <h2>🕒 Recent Test History</h2>
      </div>
      <div class="panel-card" style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:12.2px;">
          <thead>
            <tr style="border-bottom:1px solid var(--border);color:var(--muted);text-align:left;">
              <th style="padding:6px;">Test</th>
              <th style="padding:6px;">Subject</th>
              <th style="padding:6px;">MCQ</th>
              <th style="padding:6px;">2M+5M</th>
              <th style="padding:6px;">Score</th>
              <th style="padding:6px;">Date</th>
            </tr>
          </thead>
          <tbody>
            ${state.analytics.history
              .slice(0, 8)
              .map(
                (h) => `
                <tr style="border-bottom:1px solid #EEF2F5;">
                  <td style="padding:6px;"><strong>${esc(h.title)}</strong></td>
                  <td style="padding:6px;">${esc(h.subjectHindi)}</td>
                  <td style="padding:6px;">${h.mcqEarned}/${h.mcqMax}</td>
                  <td style="padding:6px;">${h.subjEarned}/${h.subjMax}</td>
                  <td style="padding:6px;"><strong>${h.percentage}%</strong></td>
                  <td style="padding:6px;">${esc(h.date)}</td>
                </tr>
              `,
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  html += `</div>`;
  return html;
}

// ==================== TESTS & LIVE CBT TAB RENDERER ====================
function formatTimer(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
}

function stopCbtTimer(): void {
  if (state.timerHandle !== null) {
    window.clearInterval(state.timerHandle);
    state.timerHandle = null;
  }
}

function startCbtTimer(): void {
  stopCbtTimer();
  const active = state.activeTest;
  if (!active || active.submitted || active.practiceMode === 'instant') return;
  state.timerHandle = window.setInterval(() => {
    const t = state.activeTest;
    if (!t || t.submitted || t.practiceMode === 'instant') {
      stopCbtTimer();
      return;
    }
    t.remainingSec = Math.max(0, t.remainingSec - 1);
    const el = document.getElementById('webLiveTimer');
    if (el) {
      el.textContent = `⏱ ${formatTimer(t.remainingSec)}`;
      if (t.remainingSec <= 300) el.classList.add('low');
    }
    if (t.remainingSec % 15 === 0) {
      state.analytics.resumableTest = t;
      persistAnalytics();
    }
    if (t.remainingSec === 0) {
      submitActiveTest();
    }
  }, 1000);
}

function hasRepeatedYearEvidence(question: { year?: string; variants?: QuestionVariant[] }): boolean {
  const yearText = [question.year, ...(question.variants || []).map((variant) => variant.year)].join(' ');
  const years = yearText.match(/(?<!\d)(?:201[1-9]|202[0-6])(?!\d)/g) || [];
  return new Set(years).size >= 2;
}

function countChapterPyqs(chapters: ChapterModel[]): { allAvailable: number; repeated: number } {
  let allAvailable = 0;
  let repeated = 0;
  chapters.forEach((chapter) => {
    [...(chapter.mcqs || []), ...(chapter.shortQuestions || []), ...(chapter.longQuestions || [])].forEach((question) => {
      allAvailable++;
      if (hasRepeatedYearEvidence(question)) repeated++;
    });
  });
  return { allAvailable, repeated };
}

async function buildQuestionPoolSession(
  subjectId: string,
  chapterIds: number[],
  mcqLimit: number,
  shortLimit: number,
  longLimit: number,
  durationMin: number,
  officialPattern: boolean,
  difficultyFilter: DifficultyMode = 'board',
  practiceMode: PracticeMode = 'timed',
  customTitle?: string,
  seedVal?: number,
): Promise<ActiveTestSession> {
  const [sub, extraBank] = await Promise.all([
    ensureSubjectLoaded(subjectId),
    ensurePracticeExtraBankLoaded(subjectId),
  ]);
  const extra = extraBank;
  const chMap: Record<number, string> = {};
  sub.chapters.forEach((c) => {
    chMap[c.id] = c.titleHindi;
  });
  const poolChapters =
    chapterIds.length > 0 ? sub.chapters.filter((ch) => chapterIds.includes(ch.id)) : sub.chapters;

  const allMcqs: McqItem[] = [];
  const allShorts: SubjectiveItem[] = [];
  const allLongs: SubjectiveItem[] = [];
  const seenQ = new Set<string>();

  const pushMcq = (
    m: McqItem,
    cid?: number,
    ctitle?: string,
    srcTag?: string,
    diffTag?: string,
  ) => {
    const key = (m.question || '').trim().slice(0, 80);
    if (!key || seenQ.has(key)) return;
    seenQ.add(key);
    const resolvedCid = cid || m.chapterId || 1;
    allMcqs.push({
      ...m,
      chapterId: resolvedCid,
      chapterTitle: ctitle || chMap[resolvedCid] || `Ch ${resolvedCid}`,
      _source: srcTag || m.source || 'board',
      _difficulty: diffTag || m.difficulty || 'board',
    });
  };

  if (difficultyFilter === 'ncert' || difficultyFilter === 'vvi') {
    (extra.mcqs || []).forEach((m) => {
      if (chapterIds.length === 0 || (m.chapterId && chapterIds.includes(m.chapterId))) {
        pushMcq(m, m.chapterId, m.chapterId ? chMap[m.chapterId] : undefined, m.source, m.difficulty);
      }
    });
    (extra.shortQuestions || []).forEach((s) => {
      if (chapterIds.length === 0 || (s.chapterId && chapterIds.includes(s.chapterId))) {
        allShorts.push({ ...s, chapterTitle: s.chapterId ? chMap[s.chapterId] : '', marks: 2 });
      }
    });
    (extra.longQuestions || []).forEach((l) => {
      if (chapterIds.length === 0 || (l.chapterId && chapterIds.includes(l.chapterId))) {
        allLongs.push({ ...l, chapterTitle: l.chapterId ? chMap[l.chapterId] : '', marks: 5 });
      }
    });
  }

  poolChapters.forEach((ch) => {
    (ch.mcqs || []).forEach((m) => {
      const yr = String(m.year || '');
      const isVvi =
        (m.variants && m.variants.length > 0) ||
        yr.split(',').length >= 2 ||
        yr.includes('2025') ||
        yr.includes('2026');
      pushMcq(m, ch.id, ch.titleHindi, 'pyq', isVvi ? 'vvi' : 'board');
    });
    (ch.shortQuestions || []).forEach((s) =>
      allShorts.push({ ...s, chapterId: ch.id, chapterTitle: ch.titleHindi, marks: 2 }),
    );
    (ch.longQuestions || []).forEach((l) =>
      allLongs.push({ ...l, chapterId: ch.id, chapterTitle: ch.titleHindi, marks: 5 }),
    );
  });

  const pick = <T,>(arr: T[], limit: number, salt: number): T[] => {
    if (limit <= 0 || arr.length === 0) return [];
    const list = seededShuffle(arr, (seedVal ?? Date.now()) + salt);
    return list.slice(0, Math.min(limit, list.length));
  };

  const availableMcqs =
    difficultyFilter === 'repeated' ? allMcqs.filter(hasRepeatedYearEvidence) : allMcqs;
  const availableShorts =
    difficultyFilter === 'repeated' ? allShorts.filter(hasRepeatedYearEvidence) : allShorts;
  const availableLongs =
    difficultyFilter === 'repeated' ? allLongs.filter(hasRepeatedYearEvidence) : allLongs;

  let mcqs: McqItem[];
  if (difficultyFilter === 'ncert' || difficultyFilter === 'vvi') {
    const primary = availableMcqs.filter((m) => m._difficulty === difficultyFilter || m._source === difficultyFilter);
    const secondary = availableMcqs.filter((m) => !(m._difficulty === difficultyFilter || m._source === difficultyFilter));
    mcqs = [
      ...pick(primary, mcqLimit, 11),
      ...pick(secondary, Math.max(0, mcqLimit - primary.length), 23),
    ].slice(0, Math.min(mcqLimit, availableMcqs.length));
  } else {
    mcqs = pick(availableMcqs, mcqLimit, 17);
  }
  const shorts = pick(availableShorts, shortLimit, 31);
  const longs = pick(availableLongs, longLimit, 47);
  const is100 = isHundredMarkSubject(subjectId);

  return {
    id: `custom-${Date.now()}`,
    subjectId,
    subjectHindi: sub.nameHindi,
    title:
      customTitle ||
      `Custom Model Test — ${sub.nameHindi}${chapterIds.length ? ` (${chapterIds.length} Ch)` : ' (Full Syllabus)'}`,
    durationMinutes: durationMin,
    remainingSec: durationMin * 60,
    practiceMode,
    mcqChoiceCap: officialPattern ? Math.min(mcqs.length, is100 ? 50 : 35) : mcqs.length,
    shortChoiceCap: officialPattern ? Math.min(shorts.length, is100 ? 15 : 10) : shorts.length,
    longChoiceCap: officialPattern ? Math.min(longs.length, is100 ? 4 : 3) : longs.length,
    mcqs,
    shortQuestions: shorts,
    longQuestions: longs,
    mcqAnswers: {},
    shortDrafts: {},
    shortScores: {},
    shortRevealed: {},
    longDrafts: {},
    longScores: {},
    longRevealed: {},
    submitted: false,
    resultSummary: null,
  };
}

function launchSession(session: ActiveTestSession): void {
  state.activeTest = session;
  state.activeSection = session.mcqs.length > 0 ? 'A' : session.shortQuestions.length > 0 ? 'B' : 'C';
  state.analytics.resumableTest = session;
  persistAnalytics();
  state.tab = 'tests';
  startCbtTimer();
  renderApp();
}

async function startCustomTest(
  subjectId: string,
  chapterIds: number[],
  mcqLimit: number,
  shortLimit: number,
  longLimit: number,
  durationMin: number,
  officialPattern: boolean,
  customTitle?: string,
  difficultyFilter: DifficultyMode = 'board',
  practiceMode: PracticeMode = 'timed',
): Promise<void> {
  const session = await buildQuestionPoolSession(
    subjectId,
    chapterIds,
    mcqLimit,
    shortLimit,
    longLimit,
    durationMin,
    officialPattern,
    difficultyFilter,
    practiceMode,
    customTitle,
  );
  launchSession(session);
}

function getPracticeSetsCatalog(): PracticeCatalogItem[] {
  if (state.practiceSetsCatalogCache) return state.practiceSetsCatalogCache;
  const subs = state.subjectsIndex;
  const catalog: PracticeCatalogItem[] = [];

  // 1. Official BSEB Model Sets (2018-2026)
  state.modelPapers.forEach((p) => {
    catalog.push({
      id: p.id,
      category: 'models',
      categoryLabel: 'Official BSEB Model Set',
      subjectId: p.subjectId,
      subjectHindi: p.subjectHindi,
      year: p.year,
      title: p.title,
      patternLabel: p.patternLabel,
      totalMarks: p.totalMarks,
      durationMinutes: p.durationMinutes || 195,
      predictedTopics: p.predictedTopics || [],
      mcqCount: p.mcqCount ?? p.mcqs?.length ?? 0,
      shortCount: p.shortCount ?? p.shortQuestions?.length ?? 0,
      longCount: p.longCount ?? p.longQuestions?.length ?? 0,
      sourceType: 'model',
    });
  });

  const sentupYears = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018];
  const ncertThemes: Array<{ key: string; hi: string; ur: string }> = [
    { key: 'line1', hi: 'NCERT Line-by-Line Master — Part I (Units 1–2)', ur: 'این سی ای آر ٹی مکمل مشق — حصہ اول (نثر و خاکہ)' },
    { key: 'line2', hi: 'NCERT Line-by-Line Master — Part II (Core Chapters)', ur: 'این سی ای آر ٹی مکمل مشق — حصہ دوم (افسانہ و انشائیہ)' },
    { key: 'exemplar', hi: 'NCERT Exemplar Conceptual & Assertion-Reason Set', ur: 'تصوراتی و ادبی تنقید ماسٹر سیٹ (Exemplar)' },
    { key: 'diagram', hi: 'Diagram, Formula & Key-Term Master Drill', ur: 'اردو قواعد، اصنافِ ادب اور شعری اصطلاحات ماسٹر سیٹ' },
    { key: 'full', hi: 'Complete Syllabus NCERT Mastery Paper', ur: 'مکمل نصاب این سی ای آر ٹی ماسٹر پیپر' },
  ];

  subs.forEach((sub) => {
    const is100 = isHundredMarkSubject(sub.id);
    const isUr = sub.id === 'urdu';
    const marks = is100 ? 100 : 70;
    const chCount = sub.chapterSummaries.length;

    // 2. BSEB Sent-Up Exam & Compartment Papers (2018-2026)
    sentupYears.forEach((yr, idx) => {
      const isComp = idx % 2 === 1;
      const kindLabel = isComp ? 'Compartment Paper' : 'Sent-Up Exam Paper';
      const title = isUr
        ? `بہار بورڈ ${isComp ? 'کمپارٹمنٹل' : 'سینٹ اپ'} امتحان ${yr} — ${sub.nameHindi}`
        : `BSEB ${kindLabel} ${yr} — ${sub.nameHindi}`;
      const startIdx = idx % Math.max(1, chCount - 2);
      catalog.push({
        id: `sentup-${sub.id}-${yr}`,
        category: 'sentup',
        categoryLabel: `BSEB ${kindLabel}`,
        subjectId: sub.id,
        subjectHindi: sub.nameHindi,
        year: yr,
        title,
        patternLabel: isUr
          ? `پری بورڈ پیٹرن: معروضی + مختصر ۲ نمبر + طویل ۵ نمبر (${marks} نمبر)`
          : `Pre-Board ${kindLabel} Pattern · ${marks} Marks · 195 Min`,
        totalMarks: marks,
        durationMinutes: 195,
        predictedTopics: sub.chapterSummaries.slice(startIdx, startIdx + 3).map((c) => c.titleHindi),
        mcqCount: is100 ? 40 : 35,
        shortCount: 10,
        longCount: 3,
        sourceType: 'generated',
        difficulty: 'board',
        officialPattern: true,
        seed: hashStr(`sentup-${sub.id}-${yr}`),
      });
    });

    // 3. NCERT Exemplar & Line-by-Line Master Sets (5 per subject)
    ncertThemes.forEach((th, idx) => {
      const half = Math.max(1, Math.ceil(chCount / 2));
      let chSlice: number[] = [];
      if (idx === 0) chSlice = sub.chapterSummaries.slice(0, half).map((c) => c.id);
      else if (idx === 1) chSlice = sub.chapterSummaries.slice(half).map((c) => c.id);
      catalog.push({
        id: `ncert-${sub.id}-${th.key}`,
        category: 'ncert',
        categoryLabel: 'NCERT Exemplar & Master',
        subjectId: sub.id,
        subjectHindi: sub.nameHindi,
        year: 2026,
        title: isUr ? `${th.ur} — ${sub.nameHindi}` : `${th.hi} — ${sub.nameHindi}`,
        patternLabel: isUr
          ? 'تصوراتی اور نصابی معروضی + مختصر سوالات · ۴۵ منٹ'
          : 'Conceptual, Diagram & Assertion-Reason Practice · 45 Min',
        totalMarks: 40,
        durationMinutes: 45,
        predictedTopics: sub.chapterSummaries.slice(0, 3).map((c) => c.titleHindi),
        mcqCount: 25,
        shortCount: 5,
        longCount: 1,
        sourceType: 'generated',
        difficulty: 'ncert',
        chapterIds: chSlice,
        officialPattern: false,
        seed: hashStr(`ncert-${sub.id}-${th.key}`),
      });
    });

    // 4. Board VVI Guess & 15-Minute Rapid Drill Sets (Set 1 to Set 10 per subject)
    for (let n = 1; n <= 10; n++) {
      const isRapid = n >= 6;
      const title = isRapid
        ? isUr
          ? `۱۵ منٹ تیز رفتار مشق (Rapid Drill) — سیٹ ${n} · ${sub.nameHindi}`
          : `15-Minute Rapid Drill — Set ${n} (${sub.nameHindi})`
        : isUr
          ? `بورڈ VVI گیس پیپر — سیٹ ${n} · ${sub.nameHindi}`
          : `Board VVI Guess Paper — Set ${n} (${sub.nameHindi})`;
      catalog.push({
        id: `vvi-${sub.id}-set${n}`,
        category: 'vvi',
        categoryLabel: isRapid ? '15-Min Rapid Drill' : 'Board VVI Guess Set',
        subjectId: sub.id,
        subjectHindi: sub.nameHindi,
        year: 2026,
        title,
        patternLabel: isRapid
          ? isUr
            ? '۲۰ اہم ترین معروضی سوالات · ۱۵ منٹ اسپیڈ ڈرل'
            : '20 High-Yield MCQs · 15-Min Speed Drill'
          : isUr
            ? 'اہم ترین بورڈ گیس پیپر: ۳۵ معروضی + ۸ مختصر + ۳ طویل'
            : 'High-Probability Board Guess: 35 MCQs · 8 Short (2M) · 3 Long (5M)',
        totalMarks: isRapid ? 20 : 66,
        durationMinutes: isRapid ? 15 : 90,
        predictedTopics: [],
        mcqCount: isRapid ? 20 : 35,
        shortCount: isRapid ? 0 : 8,
        longCount: isRapid ? 0 : 3,
        sourceType: 'generated',
        difficulty: 'vvi',
        officialPattern: false,
        seed: hashStr(`vvi-${sub.id}-set${n}`),
      });
    }
  });

  state.practiceSetsCatalogCache = catalog;
  return catalog;
}

async function buildSessionFromCatalogItem(
  item: PracticeCatalogItem,
  modeOverride?: PracticeMode,
): Promise<ActiveTestSession> {
  const mode = modeOverride || state.launchPracticeMode || 'timed';
  if (item.sourceType === 'model') {
    const p = await ensureModelPaperLoaded(item.subjectId, item.id);
    const mcqs = p.mcqs || [];
    const shortQuestions = p.shortQuestions || [];
    const longQuestions = p.longQuestions || [];
    return {
      id: `${p.id}-${Date.now()}`,
      subjectId: p.subjectId,
      subjectHindi: p.subjectHindi,
      title: p.title,
      durationMinutes: p.durationMinutes || 195,
      remainingSec: (p.durationMinutes || 195) * 60,
      practiceMode: mode,
      mcqChoiceCap: p.mcqChoiceCap || Math.max(1, Math.floor(mcqs.length / 2)),
      shortChoiceCap: p.shortChoiceCap || Math.max(1, Math.floor(shortQuestions.length / 2)),
      longChoiceCap: p.longChoiceCap || Math.max(1, Math.floor(longQuestions.length / 2)),
      mcqs,
      shortQuestions,
      longQuestions,
      mcqAnswers: {},
      shortDrafts: {},
      shortScores: {},
      shortRevealed: {},
      longDrafts: {},
      longScores: {},
      longRevealed: {},
      submitted: false,
      resultSummary: null,
    };
  }
  return buildQuestionPoolSession(
    item.subjectId,
    item.chapterIds || [],
    item.mcqCount,
    item.shortCount,
    item.longCount,
    item.durationMinutes,
    !!item.officialPattern,
    item.difficulty || 'board',
    mode,
    item.title,
    item.seed,
  );
}

async function startModelPaper(paperId: string): Promise<void> {
  await ensureModelPapersLoaded();
  const catalog = getPracticeSetsCatalog();
  const item = catalog.find((x) => x.id === paperId) || catalog[0];
  if (!item) return;
  const session = await buildSessionFromCatalogItem(item);
  launchSession(session);
}

function printTestSessionAsA4Paper(session: ActiveTestSession): void {
  const host = document.getElementById('printPaperHost');
  if (!host) return;
  const isUrdu = session.subjectId === 'urdu';
  const labels = isUrdu ? ['الف', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
  const totalMarks = session.mcqChoiceCap + session.shortChoiceCap * 2 + session.longChoiceCap * 5;

  const mcqHtml = session.mcqs
    .map(
      (m, i) => `
      <div style="padding:4px 0;border-bottom:0.5px dotted #CBD5E1;break-inside:avoid;">
        <div style="font-weight:700;">${isUrdu ? `سوال ${i + 1}. ` : `Q${i + 1}. `}${esc(m.question)} ${
          m.year ? `<span style="font-size:0.86em;color:#475569;direction:ltr;unicode-bidi:embed;">[${esc(m.year)}]</span>` : ''
        }</div>
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 8px;margin-top:3px;font-weight:600;">
          ${(m.options || []).map((o, oi) => `<div><strong>(${labels[oi] || oi})</strong> ${esc(o)}</div>`).join('')}
        </div>
      </div>`,
    )
    .join('');

  const shortHtml = session.shortQuestions
    .map(
      (s, i) =>
        `<div style="padding:4px 0;border-bottom:0.5px dotted #CBD5E1;break-inside:avoid;font-weight:700;">${
          isUrdu ? `مختصر ${i + 1}. ` : `S${i + 1}. `
        }${esc(s.question)} <span style="font-size:0.86em;color:#475569;">[2 Marks]</span></div>`,
    )
    .join('');

  const longHtml = session.longQuestions
    .map(
      (l, i) =>
        `<div style="padding:4px 0;border-bottom:0.5px dotted #CBD5E1;break-inside:avoid;font-weight:700;">${
          isUrdu ? `طویل ${i + 1}. ` : `L${i + 1}. `
        }${esc(l.question)} <span style="font-size:0.86em;color:#475569;">[5 Marks]</span></div>`,
    )
    .join('');

  const ansKeyHtml = session.mcqs
    .map((m, i) => `<span><strong>${i + 1}:</strong> (${labels[m.correctIndex] || labels[0]})</span>`)
    .join(' · ');

  host.innerHTML = `
    <div class="${isUrdu ? 'rtl-urdu' : ''}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''} style="background:#FFFFFF;color:#0F172A;font-size:${isUrdu ? '14px' : '11.5px'};line-height:${isUrdu ? '2.0' : '1.45'};">
      <div style="border:1.5px solid #0F172A;padding:8px 12px;text-align:center;margin-bottom:10px;">
        <div style="font-size:13px;font-weight:800;letter-spacing:0.4px;">BIHAR SCHOOL EXAMINATION BOARD (BSEB) — CLASS 12 PRACTICE PAPER</div>
        <div style="font-size:15px;font-weight:800;margin-top:3px;">${esc(session.title)}</div>
        <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;border-top:1px solid #94A3B8;margin-top:6px;padding-top:5px;">
          <span>Subject: ${esc(session.subjectHindi)}</span>
          <span>Full Marks: ${totalMarks}</span>
          <span>Time: ${session.durationMinutes} Min</span>
        </div>
      </div>
      ${
        session.mcqs.length
          ? `<div style="font-weight:800;font-size:12.5px;background:#F1F5F9;border:1px solid #CBD5E1;padding:4px 8px;margin:10px 0 6px;">${
              isUrdu
                ? `حصہ الف — معروضی سوالات (کل ${session.mcqs.length} میں سے ${session.mcqChoiceCap} حل کریں)`
                : `Section A — Objective MCQs (Attempt ${session.mcqChoiceCap} out of ${session.mcqs.length} · 1 Mark each)`
            }</div><div style="column-count:${isUrdu ? '1' : '2'};column-gap:6mm;">${mcqHtml}</div>`
          : ''
      }
      ${
        session.shortQuestions.length
          ? `<div style="font-weight:800;font-size:12.5px;background:#F1F5F9;border:1px solid #CBD5E1;padding:4px 8px;margin:10px 0 6px;">${
              isUrdu
                ? `حصہ ب — مختصر سوالات (۲ نمبر — ${session.shortChoiceCap} حل کریں)`
                : `Section B — Short Answer Questions (Attempt ${session.shortChoiceCap} out of ${session.shortQuestions.length} · 2 Marks each)`
            }</div>${shortHtml}`
          : ''
      }
      ${
        session.longQuestions.length
          ? `<div style="font-weight:800;font-size:12.5px;background:#F1F5F9;border:1px solid #CBD5E1;padding:4px 8px;margin:10px 0 6px;">${
              isUrdu
                ? `حصہ ج — طویل سوالات (۵ نمبر — ${session.longChoiceCap} حل کریں)`
                : `Section C — Long Answer Questions (Attempt ${session.longChoiceCap} out of ${session.longQuestions.length} · 5 Marks each)`
            }</div>${longHtml}`
          : ''
      }
      ${
        session.mcqs.length
          ? `<div style="margin-top:14px;padding-top:8px;border-top:1.5px solid #0F172A;font-size:11px;break-inside:avoid;"><strong>${
              isUrdu ? 'جوابی کلید (Answer Key):' : 'Objective Answer Key:'
            }</strong> ${ansKeyHtml}</div>`
          : ''
      }
    </div>
  `;

  document.body.classList.add('printing-test-paper');
  const cleanup = () => {
    document.body.classList.remove('printing-test-paper');
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.setTimeout(() => {
    window.print();
    window.setTimeout(cleanup, 1200);
  }, 80);
}

function submitActiveTest(): void {
  const t = state.activeTest;
  if (!t || t.submitted) return;
  stopCbtTimer();
  t.submitted = true;

  let mcqAttempted = 0;
  let mcqCorrect = 0;
  const chDelta: Record<
    string,
    { subjectId: string; subjectHindi: string; chapterId: number; chapterTitle: string; correct: number; total: number }
  > = {};

  t.mcqs.forEach((m, idx) => {
    const picked = t.mcqAnswers[idx];
    if (picked !== undefined) {
      mcqAttempted++;
      const ok = picked === m.correctIndex;
      if (mcqAttempted <= t.mcqChoiceCap && ok) mcqCorrect++;
      const cid = m.chapterId || 1;
      const key = `${t.subjectId}_${cid}`;
      if (!chDelta[key]) {
        chDelta[key] = {
          subjectId: t.subjectId,
          subjectHindi: t.subjectHindi,
          chapterId: cid,
          chapterTitle: m.chapterTitle || `Chapter ${cid}`,
          correct: 0,
          total: 0,
        };
      }
      chDelta[key].total += 1;
      if (ok) chDelta[key].correct += 1;
    }
  });

  let shortEarned = 0;
  let shortCounted = 0;
  t.shortQuestions.forEach((_s, idx) => {
    const sc = t.shortScores[idx];
    if (sc !== undefined && shortCounted < t.shortChoiceCap) {
      shortCounted++;
      shortEarned += sc;
    }
  });

  let longEarned = 0;
  let longCounted = 0;
  t.longQuestions.forEach((_l, idx) => {
    const sc = t.longScores[idx];
    if (sc !== undefined && longCounted < t.longChoiceCap) {
      longCounted++;
      longEarned += sc;
    }
  });

  const mcqMax = Math.min(t.mcqChoiceCap, t.mcqs.length);
  const shortMax = Math.min(t.shortChoiceCap, t.shortQuestions.length) * 2;
  const longMax = Math.min(t.longChoiceCap, t.longQuestions.length) * 5;
  const totalEarned = mcqCorrect + shortEarned + longEarned;
  const totalMax = Math.max(1, mcqMax + shortMax + longMax);
  const pct = Math.round((totalEarned / totalMax) * 100);

  t.resultSummary = {
    mcqEarned: mcqCorrect,
    mcqMax,
    shortEarned,
    shortMax,
    longEarned,
    longMax,
    totalEarned,
    totalMax,
    percentage: pct,
    chapterBreakdown: Object.values(chDelta),
  };

  const today = new Date().toISOString().slice(0, 10);
  if (state.analytics.lastPracticeDate !== today) {
    state.analytics.streakDays += 1;
    state.analytics.lastPracticeDate = today;
  }

  state.analytics.history.unshift({
    id: t.id,
    title: t.title,
    subjectId: t.subjectId,
    subjectHindi: t.subjectHindi,
    mcqEarned: mcqCorrect,
    mcqMax,
    subjEarned: shortEarned + longEarned,
    subjMax: shortMax + longMax,
    percentage: pct,
    questionsAttempted: mcqAttempted + shortCounted + longCounted,
    date: today,
  });
  state.analytics.history = state.analytics.history.slice(0, 40);

  const prevSub = state.analytics.subjectStats[t.subjectId] || { attempts: 0, avgPct: 0 };
  const nextAttempts = prevSub.attempts + 1;
  state.analytics.subjectStats[t.subjectId] = {
    attempts: nextAttempts,
    avgPct: (prevSub.avgPct * prevSub.attempts + pct) / nextAttempts,
  };

  Object.entries(chDelta).forEach(([k, d]) => {
    const prev = state.analytics.chapterStats[k] || { ...d, correct: 0, total: 0 };
    prev.correct += d.correct;
    prev.total += d.total;
    state.analytics.chapterStats[k] = prev;
  });

  state.analytics.resumableTest = null;
  persistAnalytics();
  renderApp();
}

function renderTestsTabHtml(): string {
  if (state.activeTest) return renderLiveCbtHtml(state.activeTest);

  const subs = state.subjectsIndex;
  const catalog = getPracticeSetsCatalog();
  const years = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018];

  const categories: Array<{ id: PracticeCategory; label: string }> = [
    { id: 'all', label: `All Sets (${catalog.length})` },
    { id: 'models', label: 'Official Model Sets' },
    { id: 'sentup', label: 'Sent-Up Papers' },
    { id: 'ncert', label: 'NCERT Master' },
    { id: 'vvi', label: 'VVI Guess & Rapid Drills' },
    { id: 'pyq_builder', label: 'Available PYQ Builder' },
  ];

  let html = `
    <div class="portal-wrap">
      <div class="cat-strip" role="tablist">
        ${categories
          .map(
            (c) =>
              `<button type="button" class="cat-chip ${state.activeCategory === c.id ? 'active' : ''}" data-cat-tab="${c.id}">${esc(c.label)}</button>`,
          )
          .join('')}
      </div>
  `;

  if (state.activeCategory !== 'pyq_builder') {
    const filtered = catalog.filter((item) => {
      if (state.activeCategory !== 'all' && item.category !== state.activeCategory) return false;
      if (state.filterSubject !== 'all' && item.subjectId !== state.filterSubject) return false;
      if (
        (state.activeCategory === 'models' || state.activeCategory === 'sentup') &&
        state.filterYear !== 'all' &&
        String(item.year) !== state.filterYear
      ) {
        return false;
      }
      return true;
    });

    const showYearFilter = state.activeCategory === 'models' || state.activeCategory === 'sentup';

    html += `
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px;">
        <select id="filterModelSub" class="filter-select">
          <option value="all" ${state.filterSubject === 'all' ? 'selected' : ''}>All Subjects</option>
          ${subs.map((s) => `<option value="${esc(s.id)}" ${state.filterSubject === s.id ? 'selected' : ''}>${esc(s.nameHindi)} (${esc(s.nameEnglish)})</option>`).join('')}
        </select>
        ${
          showYearFilter
            ? `<select id="filterModelYear" class="filter-select">
                <option value="all" ${state.filterYear === 'all' ? 'selected' : ''}>All Years (2018–2026)</option>
                ${years.map((y) => `<option value="${y}" ${state.filterYear === String(y) ? 'selected' : ''}>BSEB ${y}</option>`).join('')}
              </select>`
            : ''
        }
        <select id="filterLaunchMode" class="filter-select">
          <option value="timed" ${state.launchPracticeMode === 'timed' ? 'selected' : ''}>Mode: Timed Exam</option>
          <option value="instant" ${state.launchPracticeMode === 'instant' ? 'selected' : ''}>Mode: Instant Feedback</option>
        </select>
        <span style="font-size:11.6px;color:var(--muted);font-weight:700;">${filtered.length} Offline Sets</span>
      </div>
      <div class="paper-grid">
        ${filtered
          .slice(0, 84)
          .map((p) => {
            const isUrPaper = p.subjectId === 'urdu';
            return `
            <div class="paper-card ${isUrPaper ? 'rtl-urdu' : ''}" ${isUrPaper ? 'dir="rtl" lang="ur"' : ''}>
              <div>
                <div class="paper-year" style="font-size:11.2px;font-weight:800;color:var(--brand);">${esc(p.categoryLabel)} · ${p.year} · ${p.totalMarks}M · ${p.durationMinutes}m</div>
                <div style="font-size:14px;font-weight:800;margin-top:3px;">${esc(p.title)}</div>
                <div style="font-size:11.8px;color:var(--muted);margin-top:3px;">${esc(p.patternLabel)}</div>
                ${p.predictedTopics.length ? `<div class="predicted-box"><strong>${isUrPaper ? 'اہم عنوانات:' : 'Key Topics:'}</strong> ${esc(p.predictedTopics.join(' · '))}</div>` : ''}
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-top:6px;">
                <span style="font-size:11.2px;color:var(--muted);font-variant-numeric:tabular-nums;">${p.mcqCount} MCQs${p.shortCount ? ` · ${p.shortCount} (2M)` : ''}${p.longCount ? ` · ${p.longCount} (5M)` : ''}</span>
                <div style="display:flex;gap:6px;direction:ltr;">
                  <button type="button" class="btn btn-sm" data-print-catalog="${esc(p.id)}" title="Export A4 Question Paper PDF">📄 Print Paper</button>
                  <button type="button" class="btn btn-primary btn-sm" data-start-catalog="${esc(p.id)}">${isUrPaper ? '▶ شروع کریں' : '▶ Start Test'}</button>
                </div>
              </div>
            </div>
          `;
          })
          .join('')}
      </div>
    `;
  } else {
    const pyqSub = subs.find((s) => s.id === state.pyqSubjectId) || subs[0];
    const isUrPyq = state.pyqSubjectId === 'urdu';
    html += `
      <div class="panel-card">
        <h2 style="margin:0 0 10px;font-size:15px;color:var(--brand-dark);">Available PYQ Test Mode (Chapter-Wise &amp; Full Syllabus)</h2>
        <div class="form-grid">
          <div class="field">
            <label>Subject</label>
            <select id="pyqSubSelect">
              ${subs.map((s) => `<option value="${esc(s.id)}" ${s.id === state.pyqSubjectId ? 'selected' : ''}>${esc(s.nameHindi)} (${esc(s.nameEnglish)})</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>Scope</label>
            <select id="pyqModeSelect">
              <option value="full" ${state.pyqChapterMode === 'full' ? 'selected' : ''}>Full Syllabus · Available PYQs</option>
              <option value="specific" ${state.pyqChapterMode === 'specific' ? 'selected' : ''}>Chapter-Wise Selected PYQ Test</option>
            </select>
          </div>
        </div>
        ${
          state.pyqChapterMode === 'specific'
            ? `
          <div class="field" style="margin-top:10px;">
            <label>${isUrPyq ? 'اسباق منتخب کریں (Select Urdu Chapters)' : 'Select Chapters'}</label>
            <div class="chapter-checklist ${isUrPyq ? 'rtl-urdu' : ''}" ${isUrPyq ? 'dir="rtl" lang="ur"' : ''}>
              ${(pyqSub?.chapterSummaries || [])
                .map(
                  (ch) => `
                <label class="ch-check">
                  <input type="checkbox" class="pyq-ch-check" value="${ch.id}" ${state.pyqSelectedChapters.has(ch.id) ? 'checked' : ''} />
                  <span>${isUrPyq ? `سبق ${ch.id}: ${esc(ch.titleHindi)}` : `Ch ${ch.id}: ${esc(ch.titleHindi)}`}</span>
                </label>
              `,
                )
                .join('')}
            </div>
          </div>
        `
            : ''
        }
        <div class="form-grid" style="margin-top:10px;">
          <div class="field">
            <label>CBT Timer (Minutes)</label>
            <select id="pyqTimerSelect">
              <option value="30" ${state.pyqTimerMin === 30 ? 'selected' : ''}>30 Minutes (Quick PYQ Sprint)</option>
              <option value="60" ${state.pyqTimerMin === 60 ? 'selected' : ''}>60 Minutes (Chapter Mastery)</option>
              <option value="120" ${state.pyqTimerMin === 120 ? 'selected' : ''}>120 Minutes (Half-Syllabus Mock)</option>
              <option value="195" ${state.pyqTimerMin === 195 ? 'selected' : ''}>195 Minutes (Full 3h 15m Exam)</option>
            </select>
          </div>
          <div class="field" style="display:flex;align-items:flex-end;">
            <button type="button" class="btn btn-primary" style="width:100%;" id="btnLaunchPyqTest">🚀 Start Available PYQ Test</button>
          </div>
        </div>
      </div>
    `;
  }

  html += `</div>`;
  return html;
}

function renderLiveCbtHtml(t: ActiveTestSession): string {
  const isUrdu = t.subjectId === 'urdu';
  const isInstant = t.practiceMode === 'instant';
  const mcqAnsCount = Object.keys(t.mcqAnswers).length;
  const shortScCount = Object.keys(t.shortScores).length;
  const longScCount = Object.keys(t.longScores).length;
  const labels = isUrdu ? ['الف', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];

  let html = `
    <div class="portal-wrap">
      <div class="cbt-sticky ${isUrdu ? 'rtl-urdu' : ''}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''}>
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-size:14px;font-weight:800;color:var(--brand-dark);">${esc(t.title)}</div>
            <div style="font-size:11.5px;color:var(--muted);">${esc(t.subjectHindi)} · ${
              t.submitted
                ? isUrdu
                  ? '✅ نتیجہ تیار ہے'
                  : '✅ Submitted &amp; Graded'
                : isInstant
                  ? isUrdu
                    ? 'فوری جواب پریکٹس موڈ'
                    : 'Instant Feedback Practice Mode'
                  : isUrdu
                    ? 'لائیو CBT امتحان'
                    : 'Timed Exam Simulation'
            }</div>
          </div>
          <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;direction:ltr;">
            ${!t.submitted && !isInstant ? `<span id="webLiveTimer" class="timer-pill ${t.remainingSec <= 300 ? 'low' : ''}">⏱ ${formatTimer(t.remainingSec)}</span>` : ''}
            <button type="button" class="btn btn-sm" id="btnCbtPrintPaper">📄 Print Paper</button>
            ${!t.submitted ? `<button type="button" class="btn btn-sm" id="btnCbtSaveExit">Save &amp; Exit</button>` : `<button type="button" class="btn btn-sm" id="btnCbtBackArchive">← All Practice Sets</button>`}
            ${!t.submitted ? `<button type="button" class="btn btn-ok btn-sm" id="btnCbtSubmit">✓ Submit &amp; Grade</button>` : ''}
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
          ${t.mcqs.length ? `<button type="button" class="btn btn-sm ${state.activeSection === 'A' ? 'btn-primary' : ''}" data-cbt-sec="A">${isUrdu ? `حصہ الف: معروضی (${mcqAnsCount}/${t.mcqChoiceCap})` : `Sec A: MCQs (${mcqAnsCount}/${t.mcqChoiceCap})`}</button>` : ''}
          ${t.shortQuestions.length ? `<button type="button" class="btn btn-sm ${state.activeSection === 'B' ? 'btn-primary' : ''}" data-cbt-sec="B">${isUrdu ? `حصہ ب: مختصر ۲ نمبر (${shortScCount}/${t.shortChoiceCap})` : `Sec B: 2M Short (${shortScCount}/${t.shortChoiceCap})`}</button>` : ''}
          ${t.longQuestions.length ? `<button type="button" class="btn btn-sm ${state.activeSection === 'C' ? 'btn-primary' : ''}" data-cbt-sec="C">${isUrdu ? `حصہ ج: طویل ۵ نمبر (${longScCount}/${t.longChoiceCap})` : `Sec C: 5M Long (${longScCount}/${t.longChoiceCap})`}</button>` : ''}
        </div>
      </div>
  `;

  if (t.submitted && t.resultSummary) {
    const r = t.resultSummary;
    html += `
      <div class="panel-card" style="border-color:var(--ok);background:var(--ok-soft);">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <h2 style="margin:0;font-size:15.5px;color:var(--ok);">Exam Result — ${r.percentage}%</h2>
          <strong style="font-size:18px;color:var(--ok);font-variant-numeric:tabular-nums;">${r.totalEarned} / ${r.totalMax} Marks</strong>
        </div>
        <div class="kpi-grid" style="margin-bottom:8px;">
          <div class="kpi-card"><div class="kpi-label">Sec A (MCQ Auto)</div><div class="kpi-val">${r.mcqEarned}/${r.mcqMax}</div></div>
          <div class="kpi-card"><div class="kpi-label">Sec B (2M Self-Eval)</div><div class="kpi-val">${r.shortEarned}/${r.shortMax}</div></div>
          <div class="kpi-card"><div class="kpi-label">Sec C (5M Self-Eval)</div><div class="kpi-val">${r.longEarned}/${r.longMax}</div></div>
          <div class="kpi-card"><div class="kpi-label">Percentage</div><div class="kpi-val">${r.percentage}%</div></div>
        </div>
        ${
          r.chapterBreakdown.length
            ? `<div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${r.chapterBreakdown
                .map((cb) => {
                  const pct = Math.round((cb.correct / Math.max(1, cb.total)) * 100);
                  return `<button type="button" class="btn btn-sm" data-open-notes-sub="${esc(cb.subjectId)}" data-open-notes-ch="${cb.chapterId}">${isUrdu ? `سبق ${cb.chapterId}` : `Ch ${cb.chapterId}`}: ${pct}% (${cb.correct}/${cb.total}) · 📖 Revise Notes</button>`;
                })
                .join('')}
            </div>`
            : ''
        }
      </div>
    `;
  }

  html += `<div class="${isUrdu ? 'rtl-urdu' : ''}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''}>`;
  if (state.activeSection === 'A') {
    html += isUrdu
      ? `<div class="panel-card rule-banner" style="padding:9px 11px;font-size:13.5px;"><strong>حصہ الف — معروضی سوالات (BSEB 50% Choice Rule):</strong> کل ${t.mcqs.length} میں سے کسی بھی <strong>${t.mcqChoiceCap}</strong> سوالات کے جوابات کا انتخاب کریں (ہر سوال ۱ نمبر)۔</div>`
      : `<div class="panel-card" style="padding:9px 11px;font-size:12px;"><strong>Section A — Objective MCQs (BSEB 50% Choice Rule):</strong> कुल ${t.mcqs.length} में से किसी भी <strong>${t.mcqChoiceCap}</strong> प्रश्नों का मूल्यांकन होगा (1 अंक प्रत्येक)।</div>`;
    t.mcqs.forEach((m, idx) => {
      const picked = t.mcqAnswers[idx];
      const revealAns = t.submitted || (isInstant && picked !== undefined);
      html += `
        <div class="q-card">
          <div class="q-head-web" style="font-weight:700;font-size:13.6px;">${isUrdu ? `سوال ${idx + 1}. ` : `Q${idx + 1}. `}${esc(m.question)} ${m.year ? `<span class="yr-tag">[${esc(m.year)}]</span>` : ''}</div>
          ${(m.variants || []).map((v) => `<div class="q-alt">${isUrdu ? '↳ یا: ' : '↳ या: '}${esc(v.question)} ${v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''}</div>`).join('')}
          <div class="opt-grid">
            ${(m.options || [])
              .map((opt, oi) => {
                let cls = 'opt-choice';
                if (revealAns) {
                  if (oi === m.correctIndex) cls += ' correct';
                  else if (picked === oi) cls += ' wrong';
                } else if (picked === oi) {
                  cls += ' selected';
                }
                return `<button type="button" class="${cls}" data-mcq-q="${idx}" data-mcq-o="${oi}" ${t.submitted ? 'disabled' : ''}><strong>(${labels[oi] || oi})</strong><span>${esc(opt)}</span></button>`;
              })
              .join('')}
          </div>
          ${
            revealAns
              ? `<div class="explain-box"><strong>${isUrdu ? 'درست جواب:' : 'सही उत्तर:'} (${labels[m.correctIndex] || (isUrdu ? 'الف' : 'A')}) ${esc(m.options[m.correctIndex] || '')}</strong>${m.explanation ? ` — ${esc(m.explanation)}` : ''}</div>`
              : ''
          }
        </div>
      `;
    });
  } else if (state.activeSection === 'B') {
    html += isUrdu
      ? `<div class="panel-card rule-banner" style="padding:9px 11px;font-size:13.5px;"><strong>حصہ ب — مختصر سوالات (۲ نمبر — خود تشخیصی):</strong> کسی بھی <strong>${t.shortChoiceCap}</strong> سوالات کے جوابات لکھیں (ہر سوال ۲ نمبر)، پھر <em>آفیشل ماڈل جواب</em> سے ملا کر <strong>0 / 1 / 2</strong> نمبر دیں۔</div>`
      : `<div class="panel-card" style="padding:9px 11px;font-size:12px;"><strong>Section B — 2-Mark Short Subjective Self-Evaluation:</strong> किसी भी <strong>${t.shortChoiceCap}</strong> प्रश्नों के उत्तर लिखें (2 अंक प्रत्येक), फिर <em>Model Answer &amp; Rubric</em> से मिलान कर <strong>0 / 1 / 2</strong> अंक दें।</div>`;
    t.shortQuestions.forEach((s, idx) => {
      const rev = !!t.shortRevealed[idx] || t.submitted;
      const sc = t.shortScores[idx];
      html += `
        <div class="q-card">
          <div class="q-head-web" style="font-weight:700;font-size:13.6px;">${isUrdu ? `مختصر ${idx + 1}. ` : `S${idx + 1}. `}${esc(s.question)} <span class="yr-tag">[2 Marks${s.year ? ` · ${esc(s.year)}` : ''}]</span></div>
          ${(s.variants || []).map((v) => `<div class="q-alt">${isUrdu ? '↳ یا: ' : '↳ या: '}${esc(v.question)} ${v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''}</div>`).join('')}
          <div class="field" style="margin-top:8px;"><textarea rows="2" placeholder="${isUrdu ? 'اپنا مختصر جواب یا اہم نکات یہاں لکھیں...' : 'अपना उत्तर या मुख्य बिंदु लिखें...'}" data-short-draft="${idx}">${esc(t.shortDrafts[idx] || '')}</textarea></div>
          <div style="margin-top:7px;"><button type="button" class="btn btn-sm" data-rev-short="${idx}">${rev ? (isUrdu ? 'ماڈل جواب چھپائیں' : 'Hide Model Answer') : (isUrdu ? '👁️ آفیشل ماڈل جواب اور ۲ نمبر روبرک دیکھیں' : '👁️ Show Model Answer &amp; 2-Mark Rubric')}</button></div>
          ${
            rev
              ? `<div class="rubric-box">
                  <div style="font-weight:800;font-size:12px;color:var(--brand-dark);">${isUrdu ? 'آفیشل ماڈل جواب (۲ نمبر بورڈ کلید):' : 'Official 2-Mark Model Answer:'}</div>
                  <ul class="rubric-points" style="margin:4px 0 8px;font-size:12.4px;">${(s.answerPoints || []).map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;direction:ltr;">
                    <span style="font-size:11.5px;font-weight:700;color:var(--muted);">Self-Score:</span>
                    ${[0, 1, 2]
                      .map(
                        (val) =>
                          `<button type="button" class="score-btn ${sc === val ? 'picked' : ''}" data-short-sc="${idx}" data-val="${val}">${val} ${val === 0 ? '(Skip/Wrong)' : val === 1 ? 'Mark (Partial)' : 'Marks (Full)'}</button>`,
                      )
                      .join('')}
                  </div>
                </div>`
              : ''
          }
        </div>
      `;
    });
  } else {
    html += isUrdu
      ? `<div class="panel-card rule-banner" style="padding:9px 11px;font-size:13.5px;"><strong>حصہ ج — طویل سوالات (۵ نمبر — خود تشخیصی):</strong> کسی بھی <strong>${t.longChoiceCap}</strong> طویل سوالات کے جوابات دیں (ہر سوال ۵ نمبر)، پھر <em>آفیشل ماڈل جواب</em> سے <strong>0 سے 5</strong> نمبر منتخب کریں۔</div>`
      : `<div class="panel-card" style="padding:9px 11px;font-size:12px;"><strong>Section C — 5-Mark Long Subjective Self-Evaluation:</strong> किसी भी <strong>${t.longChoiceCap}</strong> दीर्घ प्रश्नों का उत्तर दें (5 अंक प्रत्येक), फिर <em>5-Point Rubric</em> से <strong>0 से 5</strong> अंक चुनें।</div>`;
    t.longQuestions.forEach((l, idx) => {
      const rev = !!t.longRevealed[idx] || t.submitted;
      const sc = t.longScores[idx];
      html += `
        <div class="q-card">
          <div class="q-head-web" style="font-weight:700;font-size:13.6px;">${isUrdu ? `طویل ${idx + 1}. ` : `L${idx + 1}. `}${esc(l.question)} <span class="yr-tag">[5 Marks${l.year ? ` · ${esc(l.year)}` : ''}]</span></div>
          ${(l.variants || []).map((v) => `<div class="q-alt">${isUrdu ? '↳ یا: ' : '↳ یا: '}${esc(v.question)} ${v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''}</div>`).join('')}
          <div class="field" style="margin-top:8px;"><textarea rows="3" placeholder="${isUrdu ? 'طویل جواب کے اہم نکات / خلاصہ / اشعار یہاں نوٹ کریں...' : 'दीर्घ उत्तर के मुख्य चरण / सूत्र / चित्र संकेत लिखें...'}" data-long-draft="${idx}">${esc(t.longDrafts[idx] || '')}</textarea></div>
          <div style="margin-top:7px;"><button type="button" class="btn btn-sm" data-rev-long="${idx}">${rev ? (isUrdu ? 'ماڈل جواب چھپائیں' : 'Hide Model Answer') : (isUrdu ? '👁️ آفیشل ماڈل جواب اور ۵ نمبر روبرک دیکھیں' : '👁️ Show Model Answer &amp; 5-Mark Rubric')}</button></div>
          ${
            rev
              ? `<div class="rubric-box">
                  <div style="font-weight:800;font-size:12px;color:var(--brand-dark);">${isUrdu ? 'آفیشل ماڈل جواب (۵ نمبر مرحلہ وار کلید):' : 'Official 5-Mark Model Answer (Step-Wise Rubric):'}</div>
                  <ul class="rubric-points" style="margin:4px 0 8px;font-size:12.4px;">${(l.answerPoints || []).map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;direction:ltr;">
                    <span style="font-size:11.5px;font-weight:700;color:var(--muted);">Self-Score (0–5):</span>
                    ${[0, 1, 2, 3, 4, 5]
                      .map(
                        (val) =>
                          `<button type="button" class="score-btn ${sc === val ? 'picked' : ''}" data-long-sc="${idx}" data-val="${val}">${val} ${val === 1 ? 'Mark' : 'Marks'}</button>`,
                      )
                      .join('')}
                  </div>
                </div>`
              : ''
          }
        </div>
      `;
    });
  }

  html += `</div></div>`;
  return html;
}

// ==================== SETTINGS & PURE WHITE PRINT MODAL ====================
function formatFileBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return 'Unknown size';
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(2)} MB` : `${Math.round(bytes / 1024)} KB`;
}

function renderSettingsModalHtml(): string {
  const s = state.settings;
  const rel = state.latestRelease;
  return `
    <div class="modal-backdrop ${state.settingsModalOpen ? 'open' : ''}" id="settingsModalBackdrop">
      <div class="settings-modal" role="dialog" aria-label="Settings">
        <div class="modal-head">
          <div class="modal-title">⚙ Settings</div>
          <button type="button" class="modal-close" id="btnCloseSettingsModal">✕</button>
        </div>

        <div class="settings-card">
          <h3>Appearance &amp; Theme</h3>
          <div style="font-size:11.6px;color:var(--muted);margin-bottom:6px;">
            Applies immediately without losing your active study or test session. Exported A4 PDFs always stay strictly Pure White (#FFFFFF).
          </div>
          <label class="theme-radio-row ${s.themeMode === 'amoled' ? 'active' : ''}">
            <input type="radio" name="appThemeMode" value="amoled" ${s.themeMode === 'amoled' ? 'checked' : ''} />
            <span>Pure Pitch-Black (AMOLED Dark #000000)</span>
          </label>
          <label class="theme-radio-row ${s.themeMode === 'light' ? 'active' : ''}">
            <input type="radio" name="appThemeMode" value="light" ${s.themeMode === 'light' ? 'checked' : ''} />
            <span>Crisp Pure White (Light #FFFFFF)</span>
          </label>
          <label class="theme-radio-row ${s.themeMode === 'system' ? 'active' : ''}">
            <input type="radio" name="appThemeMode" value="system" ${s.themeMode === 'system' ? 'checked' : ''} />
            <span>Follow System Default</span>
          </label>
        </div>

        <div class="settings-card">
          <h3>Study &amp; Test Preferences</h3>
          <div class="field" style="margin-top:8px;">
            <label>Default Subject</label>
            <select id="settingsDefaultSub">
              ${state.subjectsIndex.map((sub) => `<option value="${esc(sub.id)}" ${sub.id === s.defaultSubjectId ? 'selected' : ''}>${esc(sub.nameHindi)} (${esc(sub.nameEnglish)})</option>`).join('')}
            </select>
          </div>
          <div class="field" style="margin-top:9px;">
            <label>Default Print Preset</label>
            <div class="btn-row btn-row-3">
              <button type="button" class="btn btn-sm ${s.defaultPrintPreset === 'pocket' ? 'btn-primary' : ''}" data-def-preset="pocket">Pocket</button>
              <button type="button" class="btn btn-sm ${s.defaultPrintPreset === 'exam' ? 'btn-primary' : ''}" data-def-preset="exam">Exam Print</button>
              <button type="button" class="btn btn-sm ${s.defaultPrintPreset === 'large' ? 'btn-primary' : ''}" data-def-preset="large">Large Print</button>
            </div>
          </div>
          <div style="margin-top:11px;">
            <button type="button" class="btn btn-sm" id="btnSettingsResetAnalytics" style="width:100%;color:var(--danger);border-color:var(--danger);">
              Reset Test Analytics &amp; Clear Offline Cache
            </button>
          </div>
        </div>

        <div class="settings-card" style="margin-bottom:0;">
          <h3>App Updates (Manual GitHub Releases)</h3>
          <div style="font-size:12.4px;font-weight:800;color:var(--brand);margin-top:4px;">
            Installed Version: v${INSTALLED_VERSION_NAME} (Build ${INSTALLED_VERSION_CODE})
          </div>
          <div style="font-size:11.4px;color:var(--muted);margin-top:2px;">
            Zero automatic launch popups. Tap below to manually check <code>tanveer97082/Bihar-board-notes-pro</code>.
          </div>
          <button type="button" class="btn btn-primary" id="btnManualGitHubCheck" style="width:100%;margin-top:10px;" ${state.updateChecking ? 'disabled' : ''}>
            ${state.updateChecking ? 'Checking GitHub Releases...' : 'Check for Updates on GitHub'}
          </button>
          ${state.updateStatusText ? `<div style="margin-top:8px;font-size:12px;color:var(--muted);">${esc(state.updateStatusText)}</div>` : ''}
          ${
            rel
              ? `<div style="margin-top:9px;padding:10px;border:1px solid var(--border);border-radius:8px;">
                  <div style="font-weight:800;font-size:13px;">${esc(rel.releaseName)} (${esc(rel.tagName)})${rel.publishedAt ? ` · ${esc(rel.publishedAt)}` : ''}</div>
                  <div style="font-size:11.6px;color:var(--brand);font-weight:700;margin-top:2px;">APK: ${esc(rel.apkName)} (${formatFileBytes(rel.apkSizeBytes)})</div>
                  <div style="font-size:11.8px;color:var(--muted);margin-top:5px;white-space:pre-wrap;">${esc(rel.releaseNotes)}</div>
                  <a href="${esc(rel.apkDownloadUrl)}" download="${esc(rel.apkName)}" class="btn btn-ok" style="width:100%;margin-top:9px;text-decoration:none;">
                    Download &amp; Install Update (.apk)
                  </a>
                </div>`
              : ''
          }
        </div>
      </div>
    </div>
  `;
}

function renderPrintStudioModalHtml(): string {
  const p = state.print;
  const sub = state.subjectCache.get(state.activeSubjectId);
  const selectedChapters = sub ? getSelectedChapters(sub) : [];
  const pyqCounts = countChapterPyqs(selectedChapters);
  const chCount = selectedChapters.length || 1;
  const est = estimatePrintCost(chCount);
  const isLand = p.orientation === 'landscape';

  return `
    <div class="modal-backdrop ${state.printModalOpen ? 'open' : ''}" id="printModalBackdrop">
      <div class="print-modal" role="dialog" aria-label="Print Optimizer Studio">
        <div class="modal-head">
          <div class="modal-title">⚙️ Print Optimizer Studio</div>
          <button type="button" class="modal-close" id="btnClosePrintModal">✕</button>
        </div>

        <div class="modal-estimate">
          ~${est.pages} A4 Pages (${isLand ? 'Landscape' : 'Portrait'}) | ₹${est.bwInr} B&amp;W / ₹${est.colorInr} Color · ${est.duplex} Duplex Sheets
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>Quick Presets</span></div>
          <div class="btn-row btn-row-3">
            <button type="button" class="opt-chip-btn" data-preset="pocket">Pocket Cheat-Sheet</button>
            <button type="button" class="opt-chip-btn" data-preset="exam">Exam Print</button>
            <button type="button" class="opt-chip-btn" data-preset="large">Large Print</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>Paper Orientation</span></div>
          <div class="btn-row btn-row-2">
            <button type="button" class="opt-chip-btn ${!isLand ? 'active' : ''}" data-orient="portrait">Portrait (210mm × 297mm)</button>
            <button type="button" class="opt-chip-btn ${isLand ? 'active' : ''}" data-orient="landscape">Landscape (297mm × 210mm)</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>Columns (Continuous Flow)</span></div>
          <div class="btn-row btn-row-3">
            <button type="button" class="opt-chip-btn ${p.columnCount === 1 ? 'active' : ''}" data-cols="1">1-Column</button>
            <button type="button" class="opt-chip-btn ${p.columnCount === 2 ? 'active' : ''}" data-cols="2">2-Column Sequential</button>
            <button type="button" class="opt-chip-btn ${p.columnCount === 3 && isLand ? 'active' : ''}" data-cols="3">3-Column Ultra-Compact</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>Color &amp; Ink Saver Mode</span></div>
          <div class="btn-row btn-row-3">
            <button type="button" class="opt-chip-btn ${p.inkMode === 'full' ? 'active' : ''}" data-ink="full">Full Color</button>
            <button type="button" class="opt-chip-btn ${p.inkMode === 'eco' ? 'active' : ''}" data-ink="eco">Eco-Color</button>
            <button type="button" class="opt-chip-btn ${p.inkMode === 'bw' ? 'active' : ''}" data-ink="bw">Pure Black &amp; White (Ink Saver)</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>PYQ Coverage (recorded entries only)</span></div>
          <div class="btn-row btn-row-2">
            <button type="button" class="opt-chip-btn ${p.pyqFilterMode === 'all' ? 'active' : ''}" data-pyq-filter="all">All Available PYQs (${pyqCounts.allAvailable})</button>
            <button type="button" class="opt-chip-btn ${p.pyqFilterMode === 'repeated' ? 'active' : ''}" data-pyq-filter="repeated">Repeated VVI Only (${pyqCounts.repeated})</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>Notes Font Style</span></div>
          <div class="btn-row btn-row-2">
            <button type="button" class="opt-chip-btn ${p.hindiFontStyle === 'handwritten' ? 'active' : ''}" data-hindi-font="handwritten">Handwritten Notes (Kalam)</button>
            <button type="button" class="opt-chip-btn ${p.hindiFontStyle === 'textbook' ? 'active' : ''}" data-hindi-font="textbook">Clean Textbook Print</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>Exact Font Size</span><strong style="color:var(--brand);">${p.fontSizePx}px</strong></div>
          <div class="btn-row btn-row-3">
            ${[8.5, 9.5, 10.5, 11.5, 13, 14.5].map((size) => `<button type="button" class="opt-chip-btn ${p.fontSizePx === size ? 'active' : ''}" data-font-size="${size}">${size}px</button>`).join('')}
          </div>
          <div class="slider-row">
            <button type="button" class="btn btn-sm" id="btnFontMinus" aria-label="Decrease font size">−</button>
            <span style="font-weight:700;min-width:52px;text-align:center;">${p.fontSizePx}px</span>
            <button type="button" class="btn btn-sm" id="btnFontPlus" aria-label="Increase font size">+</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>Line Spacing (Leading)</span></div>
          <div class="btn-row btn-row-3">
            <button type="button" class="opt-chip-btn ${p.lineHeight === 1.25 ? 'active' : ''}" data-leading="1.25">Compact (1.25)</button>
            <button type="button" class="opt-chip-btn ${p.lineHeight === 1.4 ? 'active' : ''}" data-leading="1.4">Balanced (1.4)</button>
            <button type="button" class="opt-chip-btn ${p.lineHeight === 1.6 ? 'active' : ''}" data-leading="1.6">Relaxed (1.6)</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>Page Margins</span></div>
          <div class="btn-row btn-row-3">
            <button type="button" class="opt-chip-btn ${p.marginMm === 4 ? 'active' : ''}" data-margin="4">Ultra-Narrow (4mm)</button>
            <button type="button" class="opt-chip-btn ${p.marginMm === 8 ? 'active' : ''}" data-margin="8">Standard (8mm)</button>
            <button type="button" class="opt-chip-btn ${p.marginMm === 14 ? 'active' : ''}" data-margin="14">Wide Binding (14mm)</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>A4 Preview Scale</span></div>
          <div class="btn-row btn-row-2">
            <button type="button" class="opt-chip-btn ${!p.realPhysicalScale ? 'active' : ''}" data-scale="fit">Fit Screen</button>
            <button type="button" class="opt-chip-btn ${p.realPhysicalScale ? 'active' : ''}" data-scale="real">1:1 Real A4 Ruler</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>Content Sections (Live View &amp; Export)</span></div>
          <div class="check-row">
            <label><input type="checkbox" id="chkIncludeTheory" ${p.includeTheory ? 'checked' : ''} /> Theory &amp; NCERT Key Facts</label>
            <label><input type="checkbox" id="chkShowTbl" ${p.includeTables ? 'checked' : ''} /> Comparison &amp; Data Tables</label>
            <label><input type="checkbox" id="chkShowDiag" ${p.includeDiagrams ? 'checked' : ''} /> Inline SVG Diagrams &amp; NCERT Image Slots</label>
            <label><input type="checkbox" id="chkIncludeVvi" ${p.includeVviCallouts ? 'checked' : ''} /> VVI Board Alert Callouts</label>
            <label><input type="checkbox" id="chkIncludeMcqs" ${p.includeMcqs ? 'checked' : ''} /> 1-Mark Objective PYQs (2011–2026)</label>
            <label><input type="checkbox" id="chkIncludeShort" ${p.includeShortQuestions ? 'checked' : ''} /> 2-Mark Short Answer PYQs (2011–2026)</label>
            <label><input type="checkbox" id="chkIncludeLong" ${p.includeLongQuestions ? 'checked' : ''} /> 5-Mark Long Answer PYQs (2011–2026)</label>
            <label><input type="checkbox" id="chkHideAns" ${p.hideAnswers ? 'checked' : ''} /> Hide Answers (Practice Worksheet Mode)</label>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>PDF Header &amp; Footer</span></div>
          <div class="check-row">
            <label><input type="checkbox" id="chkChapterHeader" ${p.showChapterHeader ? 'checked' : ''} /> Chapter title header</label>
            <label><input type="checkbox" id="chkPageNumbers" ${p.showPageNumbers ? 'checked' : ''} /> Page numbers (Page X of Y)</label>
          </div>
        </div>

        <div style="display:flex;gap:8px;margin-top:14px;">
          <button type="button" class="btn btn-primary" style="flex:1;" id="btnModalExportPdf">📄 Print / Save Pure-White A4 PDF</button>
        </div>
      </div>
    </div>
  `;
}

// ==================== MASTER RENDER & EVENT BINDING ====================
function renderApp(): void {
  const root = document.getElementById('app');
  if (!root) return;

  const viewportHtml =
    state.tab === 'dashboard'
      ? renderDashboardTabHtml()
      : state.tab === 'notes'
        ? renderNotesTabHtml()
        : renderTestsTabHtml();

  root.innerHTML = `
    <div class="app-shell">
      <header class="top-bar no-print">
        <div class="top-bar-left">
          <div class="top-bar-title">${esc(getActiveTabBarTitle())}</div>
        </div>
        <div class="top-bar-right">
          <button type="button" class="topbar-icon-btn" id="btnOpenSettings" aria-label="Settings" title="Settings &amp; Updates">⚙</button>
        </div>
      </header>

      <main class="main-viewport" id="mainViewport">
        ${viewportHtml}
      </main>

      <nav class="bottom-nav no-print" aria-label="Primary Tabs">
        <button type="button" class="bottom-tab ${state.tab === 'dashboard' ? 'active' : ''}" data-tab="dashboard">
          <span class="tab-ico">📊</span>
          <span>Test Dashboard</span>
        </button>
        <button type="button" class="bottom-tab ${state.tab === 'notes' ? 'active' : ''}" data-tab="notes">
          <span class="tab-ico">📄</span>
          <span>A4 Notes &amp; PDF</span>
        </button>
        <button type="button" class="bottom-tab ${state.tab === 'tests' ? 'active' : ''}" data-tab="tests">
          <span class="tab-ico">📝</span>
          <span>Live Test &amp; Sets</span>
        </button>
      </nav>

      ${renderPrintStudioModalHtml()}
      ${renderSettingsModalHtml()}
      <input type="file" id="hiddenDiagramPicker" accept="image/*" style="display:none;" />
    </div>
    <div class="print-paper-only" id="printPaperHost"></div>
  `;

  bindEvents();
  if (state.tab === 'notes' && state.chapterSearchOpen && state.chapterSearchQuery.trim()) {
    applyWebChapterSearch(state.chapterSearchQuery, 0);
  }
}

let activeReplaceSlotId: string | null = null;
let webSearchMarks: HTMLElement[] = [];
let webSearchIndex = -1;

function clearWebChapterSearchMarks(): void {
  document.querySelectorAll('mark.notes-search-mark').forEach((m) => {
    const parent = m.parentNode;
    if (!parent) return;
    parent.replaceChild(document.createTextNode(m.textContent || ''), m);
    parent.normalize();
  });
  webSearchMarks = [];
  webSearchIndex = -1;
}

function applyWebChapterSearch(rawQuery: string, stepDir: number): void {
  const q = rawQuery.trim();
  const countEl = document.getElementById('chapterSearchCount');
  if (!q) {
    clearWebChapterSearchMarks();
    state.chapterSearchMatchLabel = '';
    if (countEl) countEl.textContent = '';
    return;
  }

  if (stepDir === 0 || webSearchMarks.length === 0) {
    clearWebChapterSearchMarks();
    const lowerQ = q.toLowerCase();
    document.querySelectorAll('.a4-sheet').forEach((sheet) => {
      const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      let cur: Node | null;
      while ((cur = walker.nextNode())) {
        const parent = cur.parentElement;
        if (!cur.nodeValue || !parent) continue;
        if (parent.closest('script, style, svg, .no-print')) continue;
        if (cur.nodeValue.toLowerCase().includes(lowerQ)) nodes.push(cur as Text);
      }
      nodes.forEach((txtNode) => {
        const val = txtNode.nodeValue || '';
        const low = val.toLowerCase();
        const frag = document.createDocumentFragment();
        let cursor = 0;
        let pos = low.indexOf(lowerQ, cursor);
        while (pos !== -1) {
          if (pos > cursor) frag.appendChild(document.createTextNode(val.slice(cursor, pos)));
          const mark = document.createElement('mark');
          mark.className = 'notes-search-mark';
          mark.textContent = val.slice(pos, pos + q.length);
          frag.appendChild(mark);
          webSearchMarks.push(mark);
          cursor = pos + q.length;
          pos = low.indexOf(lowerQ, cursor);
        }
        if (cursor < val.length) frag.appendChild(document.createTextNode(val.slice(cursor)));
        txtNode.parentNode?.replaceChild(frag, txtNode);
      });
    });
    webSearchIndex = webSearchMarks.length > 0 ? 0 : -1;
  } else {
    webSearchIndex = (webSearchIndex + stepDir + webSearchMarks.length) % webSearchMarks.length;
  }

  webSearchMarks.forEach((m, idx) => {
    if (idx === webSearchIndex) {
      m.classList.add('current');
      m.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      m.classList.remove('current');
    }
  });
  const label = webSearchMarks.length > 0 ? `${webSearchIndex + 1}/${webSearchMarks.length}` : '0/0';
  state.chapterSearchMatchLabel = label;
  if (countEl) countEl.textContent = label;
}

function triggerPrintExport(): void {
  const doPrint = () => {
    const prevReal = state.print.realPhysicalScale;
    state.print.realPhysicalScale = false;
    renderApp();
    window.setTimeout(() => {
      window.print();
      if (prevReal) {
        state.print.realPhysicalScale = true;
        renderApp();
      }
    }, 120);
  };

  if (state.tab !== 'notes') {
    state.tab = 'notes';
    ensureSubjectLoaded(state.activeSubjectId).then(() => {
      renderApp();
      doPrint();
    });
  } else {
    doPrint();
  }
}

function bindEvents(): void {
  // Top Bar (Ultra-clean: Active Screen Title + Settings only)
  document.getElementById('btnOpenSettings')?.addEventListener('click', () => {
    state.settingsModalOpen = true;
    renderApp();
  });

  // Settings Modal Events (Theme Selector, Study Prefs, Manual GitHub Release Check)
  const closeSettings = () => {
    state.settingsModalOpen = false;
    renderApp();
  };
  document.getElementById('btnCloseSettingsModal')?.addEventListener('click', closeSettings);
  document.getElementById('settingsModalBackdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeSettings();
  });
  document.querySelectorAll<HTMLInputElement>('input[name="appThemeMode"]').forEach((rb) => {
    rb.addEventListener('change', () => {
      if (!rb.checked) return;
      state.settings.themeMode = rb.value as ThemeMode;
      saveSettings(state.settings);
      applyDocumentTheme(state.settings.themeMode);
      renderApp();
    });
  });
  (document.getElementById('settingsDefaultSub') as HTMLSelectElement | null)?.addEventListener('change', (e) => {
    state.settings.defaultSubjectId = (e.target as HTMLSelectElement).value;
    saveSettings(state.settings);
  });
  document.querySelectorAll<HTMLButtonElement>('[data-def-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pr = btn.dataset.defPreset as PresetPref;
      state.settings.defaultPrintPreset = pr;
      saveSettings(state.settings);
      if (pr === 'pocket') {
        state.print = { ...state.print, fontSizePx: 9.0, marginMm: 4, columnCount: 2, inkMode: 'bw' };
      } else if (pr === 'exam') {
        state.print = { ...state.print, fontSizePx: 11.0, marginMm: 7, columnCount: 2, inkMode: 'eco' };
      } else {
        state.print = { ...state.print, fontSizePx: 13.5, marginMm: 10, columnCount: 1, inkMode: 'full' };
      }
      renderApp();
    });
  });
  document.getElementById('btnSettingsResetAnalytics')?.addEventListener('click', () => {
    state.analytics = defaultAnalytics();
    persistAnalytics();
    state.updateStatusText = 'Test analytics and cached progress have been reset.';
    renderApp();
  });
  document.getElementById('btnManualGitHubCheck')?.addEventListener('click', async () => {
    state.updateChecking = true;
    state.latestRelease = null;
    state.updateStatusText = 'Checking github.com/tanveer97082/Bihar-board-notes-pro...';
    renderApp();
    try {
      const resp = await fetch(GITHUB_LATEST_API, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!resp.ok) {
        state.updateStatusText = `GitHub Releases returned HTTP ${resp.status}.`;
      } else {
        const data = (await resp.json()) as {
          tag_name?: string;
          name?: string;
          body?: string;
          html_url?: string;
          published_at?: string;
          assets?: Array<{ name?: string; size?: number; browser_download_url?: string }>;
        };
        const assets = data.assets || [];
        const apkAsset =
          assets.find((a) => (a.name || '').toLowerCase().endsWith('.apk') && !(a.name || '').toLowerCase().includes('debug')) ||
          assets.find((a) => (a.name || '').toLowerCase().endsWith('.apk'));
        const tag = (data.tag_name || '').trim();
        if (!apkAsset || !apkAsset.browser_download_url) {
          state.updateStatusText = `Latest release (${tag || 'latest'}) does not have an .apk asset attached yet.`;
        } else {
          state.latestRelease = {
            tagName: tag,
            releaseName: (data.name || tag || 'Latest Release').trim(),
            releaseNotes: (data.body || 'Latest BSEB Notes Studio release.').trim(),
            publishedAt: (data.published_at || '').slice(0, 10),
            apkName: apkAsset.name || 'bseb-notes-update.apk',
            apkDownloadUrl: apkAsset.browser_download_url,
            apkSizeBytes: apkAsset.size || 0,
            htmlUrl: data.html_url || '',
          };
          state.updateStatusText = `Release ${tag} found on GitHub Releases.`;
        }
      }
    } catch (err) {
      state.updateStatusText = `Unable to reach GitHub API: ${String(err)}`;
    } finally {
      state.updateChecking = false;
      renderApp();
    }
  });

  // Bottom Navigation
  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = btn.dataset.tab as ActiveTab;
      state.tab = target;
      state.chapterPickerOpen = false;
      if (target === 'notes') await ensureSubjectLoaded(state.activeSubjectId);
      if (target === 'tests') await ensureModelPapersLoaded();
      renderApp();
    });
  });

  // Consolidated Dropdown Selector Bar & Quick-Action Utilities inside A4 Notes Tab
  (document.getElementById('notesSubjectSelect') as HTMLSelectElement | null)?.addEventListener('change', async (e) => {
    const subId = (e.target as HTMLSelectElement).value;
    state.activeSubjectId = subId;
    state.chapterPickerOpen = false;
    state.chapterPickerSearch = '';
    const loaded = await ensureSubjectLoaded(subId);
    state.activeChapterId = loaded.chapters[0]?.id || 1;
    state.activeUnitId = loaded.units[0]?.id || '';
    renderApp();
  });

  (document.getElementById('notesScopeSelect') as HTMLSelectElement | null)?.addEventListener('change', async (e) => {
    state.activeScope = ((e.target as HTMLSelectElement).value as ExportScope) || 'single';
    state.chapterPickerOpen = false;
    await ensureSubjectLoaded(state.activeSubjectId);
    renderApp();
  });

  document.getElementById('btnChapterPickerTrigger')?.addEventListener('click', () => {
    state.chapterPickerOpen = !state.chapterPickerOpen;
    renderApp();
    if (state.chapterPickerOpen) {
      (document.getElementById('chapterPickerSearchInput') as HTMLInputElement | null)?.focus();
    }
  });

  const pickerSearch = document.getElementById('chapterPickerSearchInput') as HTMLInputElement | null;
  if (pickerSearch) {
    pickerSearch.addEventListener('input', () => {
      const pos = pickerSearch.selectionStart || pickerSearch.value.length;
      state.chapterPickerSearch = pickerSearch.value;
      renderApp();
      const refreshed = document.getElementById('chapterPickerSearchInput') as HTMLInputElement | null;
      if (refreshed) {
        refreshed.focus();
        refreshed.setSelectionRange(pos, pos);
      }
    });
  }

  document.querySelectorAll<HTMLButtonElement>('[data-picker-unit]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      state.activeUnitId = btn.dataset.pickerUnit || '';
      state.activeScope = 'unit';
      state.chapterPickerOpen = false;
      await ensureSubjectLoaded(state.activeSubjectId);
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-picker-ch]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      state.activeChapterId = Number(btn.dataset.pickerCh || 1);
      state.activeUnitId = btn.dataset.pickerChUnit || state.activeUnitId;
      state.activeScope = 'single';
      state.chapterPickerOpen = false;
      await ensureSubjectLoaded(state.activeSubjectId);
      renderApp();
    });
  });

  document.getElementById('btnNotesPrintStudio')?.addEventListener('click', () => {
    state.chapterPickerOpen = false;
    state.printModalOpen = true;
    renderApp();
  });
  document.getElementById('btnNotesExportPdf')?.addEventListener('click', triggerPrintExport);

  document.querySelectorAll<HTMLButtonElement>('[data-notes-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.notesJump || 'theory';
      const selector =
        target === 'tables'
          ? '.a4-sheet table, .a4-sheet .diagram-slot, .a4-sheet svg'
          : target === 'pyqs'
            ? '.a4-sheet .pyq-section-title, .a4-sheet .mcq-compact'
            : '.a4-sheet .ch-banner, .a4-sheet .notes-body-source';
      const el = document.querySelector(selector);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  document.getElementById('btnToggleChapterSearch')?.addEventListener('click', () => {
    state.chapterSearchOpen = !state.chapterSearchOpen;
    if (!state.chapterSearchOpen) {
      state.chapterSearchQuery = '';
      state.chapterSearchMatchLabel = '';
      clearWebChapterSearchMarks();
    }
    renderApp();
    if (state.chapterSearchOpen) {
      (document.getElementById('chapterSearchInput') as HTMLInputElement | null)?.focus();
    }
  });

  const chSearchInput = document.getElementById('chapterSearchInput') as HTMLInputElement | null;
  if (chSearchInput) {
    chSearchInput.addEventListener('input', () => {
      state.chapterSearchQuery = chSearchInput.value;
      applyWebChapterSearch(state.chapterSearchQuery, 0);
    });
  }
  document.getElementById('btnChapterSearchPrev')?.addEventListener('click', () => {
    applyWebChapterSearch(state.chapterSearchQuery, -1);
  });
  document.getElementById('btnChapterSearchNext')?.addEventListener('click', () => {
    applyWebChapterSearch(state.chapterSearchQuery, 1);
  });
  document.getElementById('btnChapterSearchClose')?.addEventListener('click', () => {
    state.chapterSearchOpen = false;
    state.chapterSearchQuery = '';
    state.chapterSearchMatchLabel = '';
    clearWebChapterSearchMarks();
    renderApp();
  });

  document.getElementById('btnBookmarkChapter')?.addEventListener('click', () => {
    const sub = state.subjectCache.get(state.activeSubjectId);
    if (!sub) return;
    const ch = sub.chapters.find((c) => c.id === state.activeChapterId) || sub.chapters[0];
    if (!ch) return;
    const exists = state.bookmarks.some((b) => b.subjectId === sub.id && b.chapterId === ch.id);
    if (exists) {
      state.bookmarks = state.bookmarks.filter((b) => !(b.subjectId === sub.id && b.chapterId === ch.id));
    } else {
      state.bookmarks.unshift({
        subjectId: sub.id,
        subjectHindi: sub.nameHindi,
        chapterId: ch.id,
        chapterTitle: ch.titleHindi,
        savedAt: Date.now(),
      });
    }
    saveBookmarks(state.bookmarks);
    renderApp();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-remove-bm-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const subId = btn.dataset.removeBmSub || '';
      const chId = Number(btn.dataset.removeBmCh || 0);
      state.bookmarks = state.bookmarks.filter((b) => !(b.subjectId === subId && b.chapterId === chId));
      saveBookmarks(state.bookmarks);
      renderApp();
    });
  });

  // Pure White Print Studio Modal
  const closeModal = () => {
    state.printModalOpen = false;
    renderApp();
  };
  document.getElementById('btnClosePrintModal')?.addEventListener('click', closeModal);
  document.getElementById('printModalBackdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pr = btn.dataset.preset;
      if (pr === 'pocket') {
        state.print = {
          ...state.print,
          fontSizePx: 9.0,
          lineHeight: 1.25,
          marginMm: 4,
          columnCount: state.print.orientation === 'landscape' ? 3 : 2,
          inkMode: 'bw',
        };
      } else if (pr === 'exam') {
        state.print = {
          ...state.print,
          fontSizePx: 11.0,
          lineHeight: 1.4,
          marginMm: 8,
          columnCount: 2,
          inkMode: 'eco',
        };
      } else if (pr === 'large') {
        state.print = {
          ...state.print,
          fontSizePx: 13.5,
          lineHeight: 1.6,
          marginMm: 14,
          columnCount: 1,
          inkMode: 'full',
        };
      }
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-orient]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const orient = btn.dataset.orient as 'portrait' | 'landscape';
      state.print.orientation = orient;
      if (orient === 'portrait' && state.print.columnCount === 3) state.print.columnCount = 2;
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-cols]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cols = Number(btn.dataset.cols) as 1 | 2 | 3;
      state.print.columnCount = cols;
      if (cols === 3) state.print.orientation = 'landscape';
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-ink]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.print.inkMode = btn.dataset.ink as 'full' | 'eco' | 'bw';
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-pyq-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.print.pyqFilterMode = btn.dataset.pyqFilter === 'repeated' ? 'repeated' : 'all';
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-font-size]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.print.fontSizePx = Number(btn.dataset.fontSize);
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-leading]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.print.lineHeight = Number(btn.dataset.leading);
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-margin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.print.marginMm = Number(btn.dataset.margin);
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-hindi-font]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.print.hindiFontStyle = btn.dataset.hindiFont === 'textbook' ? 'textbook' : 'handwritten';
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-scale]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.print.realPhysicalScale = btn.dataset.scale === 'real';
      if (state.print.realPhysicalScale) state.tab = 'notes';
      renderApp();
    });
  });

  document.getElementById('btnFontMinus')?.addEventListener('click', () => {
    state.print.fontSizePx = Math.max(8, Number((state.print.fontSizePx - 0.5).toFixed(1)));
    renderApp();
  });
  document.getElementById('btnFontPlus')?.addEventListener('click', () => {
    state.print.fontSizePx = Math.min(16, Number((state.print.fontSizePx + 0.5).toFixed(1)));
    renderApp();
  });
  (document.getElementById('chkIncludeTheory') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeTheory = (e.target as HTMLInputElement).checked;
    renderApp();
  });
  (document.getElementById('chkHideAns') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.hideAnswers = (e.target as HTMLInputElement).checked;
    renderApp();
  });
  (document.getElementById('chkShowDiag') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeDiagrams = (e.target as HTMLInputElement).checked;
    renderApp();
  });
  (document.getElementById('chkShowTbl') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeTables = (e.target as HTMLInputElement).checked;
    renderApp();
  });
  (document.getElementById('chkIncludeVvi') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeVviCallouts = (e.target as HTMLInputElement).checked;
    renderApp();
  });
  (document.getElementById('chkIncludeMcqs') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeMcqs = (e.target as HTMLInputElement).checked;
    renderApp();
  });
  (document.getElementById('chkIncludeShort') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeShortQuestions = (e.target as HTMLInputElement).checked;
    renderApp();
  });
  (document.getElementById('chkIncludeLong') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeLongQuestions = (e.target as HTMLInputElement).checked;
    renderApp();
  });
  (document.getElementById('chkChapterHeader') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.showChapterHeader = (e.target as HTMLInputElement).checked;
    renderApp();
  });
  (document.getElementById('chkPageNumbers') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.showPageNumbers = (e.target as HTMLInputElement).checked;
    renderApp();
  });
  document.getElementById('btnModalExportPdf')?.addEventListener('click', () => {
    state.printModalOpen = false;
    triggerPrintExport();
  });

  // Notes Tab: Replace Diagram with NCERT Photo + Exit 1:1 Ruler
  document.getElementById('btnExitRealScale')?.addEventListener('click', () => {
    state.print.realPhysicalScale = false;
    renderApp();
  });
  const filePicker = document.getElementById('hiddenDiagramPicker') as HTMLInputElement | null;
  document.querySelectorAll<HTMLButtonElement>('[data-replace-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeReplaceSlotId = btn.dataset.replaceSlot || null;
      filePicker?.click();
    });
  });
  filePicker?.addEventListener('change', () => {
    const file = filePicker.files?.[0];
    if (!file || !activeReplaceSlotId) return;
    const slot = activeReplaceSlotId;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        state.customDiagramImages.set(slot, reader.result);
        renderApp();
      }
    };
    reader.readAsDataURL(file);
  });

  // Dashboard Upgraded Custom Test Builder Events
  (document.getElementById('dashSubSel') as HTMLSelectElement | null)?.addEventListener('change', (e) => {
    const subjectId = (e.target as HTMLSelectElement).value;
    state.builderSubjectId = subjectId;
    state.builderSelectedChapters.clear();
    state.builderChapterSearch = '';
    void ensureSubjectLoaded(subjectId)
      .then(renderApp)
      .catch((error: unknown) => {
        console.error('Could not load custom-test subject data', error);
        showActionError('Subject PYQ data could not be loaded.');
      });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-diff]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.builderDifficulty = (btn.dataset.diff as DifficultyMode) || 'board';
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-pmode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.builderPracticeMode = (btn.dataset.pmode as PracticeMode) || 'timed';
      renderApp();
    });
  });

  const dashChSearchEl = document.getElementById('dashChSearch') as HTMLInputElement | null;
  if (dashChSearchEl) {
    dashChSearchEl.addEventListener('input', () => {
      const pos = dashChSearchEl.selectionStart || dashChSearchEl.value.length;
      state.builderChapterSearch = dashChSearchEl.value;
      renderApp();
      const refreshed = document.getElementById('dashChSearch') as HTMLInputElement | null;
      if (refreshed) {
        refreshed.focus();
        refreshed.setSelectionRange(pos, pos);
      }
    });
  }

  document.querySelectorAll<HTMLButtonElement>('[data-dash-ch-chip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.dashChChip || 0);
      if (state.builderSelectedChapters.has(id)) state.builderSelectedChapters.delete(id);
      else state.builderSelectedChapters.add(id);
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-quick-mcq]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.builderMcqCount = Number(btn.dataset.quickMcq || 35);
      renderApp();
    });
  });

  (document.getElementById('dashMcqRange') as HTMLInputElement | null)?.addEventListener('input', (e) => {
    state.builderMcqCount = Number((e.target as HTMLInputElement).value);
    const lbl = document.getElementById('dashMcqVal');
    if (lbl) lbl.textContent = `${state.builderMcqCount} MCQs`;
  });
  (document.getElementById('dashShortRange') as HTMLInputElement | null)?.addEventListener('input', (e) => {
    state.builderShortCount = Number((e.target as HTMLInputElement).value);
    const lbl = document.getElementById('dashShortVal');
    if (lbl) lbl.textContent = String(state.builderShortCount);
  });
  (document.getElementById('dashLongRange') as HTMLInputElement | null)?.addEventListener('input', (e) => {
    state.builderLongCount = Number((e.target as HTMLInputElement).value);
    const lbl = document.getElementById('dashLongVal');
    if (lbl) lbl.textContent = String(state.builderLongCount);
  });
  (document.getElementById('dashTimerRange') as HTMLInputElement | null)?.addEventListener('input', (e) => {
    state.builderDurationMin = Number((e.target as HTMLInputElement).value);
    const lbl = document.getElementById('dashTimerVal');
    if (lbl) lbl.textContent = `${state.builderDurationMin} min`;
  });

  document.querySelectorAll<HTMLButtonElement>('[data-dash-act]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const act = btn.dataset.dashAct;
      const bSub = state.subjectsIndex.find((s) => s.id === state.builderSubjectId);
      if (act === 'ch-select-all') {
        state.builderSelectedChapters.clear();
        (bSub?.chapterSummaries || []).forEach((c) => state.builderSelectedChapters.add(c.id));
        renderApp();
      } else if (act === 'ch-select-weak') {
        state.builderSelectedChapters.clear();
        Object.values(state.analytics.chapterStats || {}).forEach((st) => {
          if (st.subjectId === state.builderSubjectId && st.total > 0 && st.correct / st.total < 0.75) {
            state.builderSelectedChapters.add(st.chapterId);
          }
        });
        if (state.builderSelectedChapters.size === 0 && bSub) {
          bSub.chapterSummaries.slice(0, 3).forEach((c) => state.builderSelectedChapters.add(c.id));
        }
        renderApp();
      } else if (act === 'ch-clear') {
        state.builderSelectedChapters.clear();
        renderApp();
      } else if (act === 'start-custom-test') {
        await startCustomTest(
          state.builderSubjectId,
          Array.from(state.builderSelectedChapters),
          state.builderMcqCount,
          state.builderShortCount,
          state.builderLongCount,
          state.builderDurationMin,
          false,
          undefined,
          state.builderDifficulty,
          state.builderPracticeMode,
        );
      } else if (act === 'export-custom-pdf') {
        const session = await buildQuestionPoolSession(
          state.builderSubjectId,
          Array.from(state.builderSelectedChapters),
          state.builderMcqCount,
          state.builderShortCount,
          state.builderLongCount,
          state.builderDurationMin,
          false,
          state.builderDifficulty,
          state.builderPracticeMode,
        );
        printTestSessionAsA4Paper(session);
      } else if (act === 'quick-2026') {
        await startModelPaper('bseb-biology-2026');
      } else if (act === 'resume-test' && state.analytics.resumableTest) {
        state.activeTest = state.analytics.resumableTest;
        state.activeSection = 'A';
        state.tab = 'tests';
        startCbtTimer();
        renderApp();
      } else if (act === 'discard-resume') {
        state.analytics.resumableTest = null;
        persistAnalytics();
        renderApp();
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-open-notes-sub]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const subId = btn.dataset.openNotesSub || 'biology';
      const chId = Number(btn.dataset.openNotesCh || 1);
      state.activeSubjectId = subId;
      state.activeChapterId = chId;
      state.activeScope = 'single';
      const loaded = await ensureSubjectLoaded(subId);
      const foundCh = loaded.chapters.find((c) => c.id === chId);
      if (foundCh) state.activeUnitId = foundCh.unitId;
      state.tab = 'notes';
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-quick-model-sub]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const subId = btn.dataset.quickModelSub || 'biology';
      state.filterSubject = subId;
      state.activeCategory = 'all';
      state.activeTest = null;
      state.tab = 'tests';
      await ensureModelPapersLoaded();
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-practice-sub]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const subId = btn.dataset.practiceSub || 'biology';
      const chId = Number(btn.dataset.practiceCh || 1);
      await startCustomTest(subId, [chId], 20, 5, 2, 35, false, undefined, 'vvi', 'instant');
    });
  });

  // Multi-Source Practice Test Library Events
  document.querySelectorAll<HTMLButtonElement>('[data-cat-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeCategory = (btn.dataset.catTab as PracticeCategory) || 'all';
      renderApp();
    });
  });
  (document.getElementById('filterModelSub') as HTMLSelectElement | null)?.addEventListener('change', (e) => {
    state.filterSubject = (e.target as HTMLSelectElement).value;
    renderApp();
  });
  (document.getElementById('filterModelYear') as HTMLSelectElement | null)?.addEventListener('change', (e) => {
    state.filterYear = (e.target as HTMLSelectElement).value;
    renderApp();
  });
  (document.getElementById('filterLaunchMode') as HTMLSelectElement | null)?.addEventListener('change', (e) => {
    state.launchPracticeMode = ((e.target as HTMLSelectElement).value as PracticeMode) || 'timed';
  });
  document.querySelectorAll<HTMLButtonElement>('[data-start-catalog]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const item = getPracticeSetsCatalog().find((x) => x.id === btn.dataset.startCatalog);
      if (!item) return;
      const session = await buildSessionFromCatalogItem(item);
      launchSession(session);
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-print-catalog]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const item = getPracticeSetsCatalog().find((x) => x.id === btn.dataset.printCatalog);
      if (!item) return;
      const session = await buildSessionFromCatalogItem(item);
      printTestSessionAsA4Paper(session);
    });
  });

  (document.getElementById('pyqSubSelect') as HTMLSelectElement | null)?.addEventListener('change', (e) => {
    state.pyqSubjectId = (e.target as HTMLSelectElement).value;
    state.pyqSelectedChapters.clear();
    renderApp();
  });
  (document.getElementById('pyqModeSelect') as HTMLSelectElement | null)?.addEventListener('change', (e) => {
    state.pyqChapterMode = (e.target as HTMLSelectElement).value as 'full' | 'specific';
    renderApp();
  });
  (document.getElementById('pyqTimerSelect') as HTMLSelectElement | null)?.addEventListener('change', (e) => {
    state.pyqTimerMin = Number((e.target as HTMLSelectElement).value || 60);
  });
  document.querySelectorAll<HTMLInputElement>('.pyq-ch-check').forEach((cb) => {
    cb.addEventListener('change', () => {
      const id = Number(cb.value);
      if (cb.checked) state.pyqSelectedChapters.add(id);
      else state.pyqSelectedChapters.delete(id);
    });
  });
  document.getElementById('btnLaunchPyqTest')?.addEventListener('click', async () => {
    const chIds = state.pyqChapterMode === 'specific' ? Array.from(state.pyqSelectedChapters) : [];
    const subSummary = state.subjectsIndex.find((s) => s.id === state.pyqSubjectId);
    const title = `Available PYQ Test — ${subSummary?.nameHindi || state.pyqSubjectId}${chIds.length ? ` (Ch ${chIds.join(', ')})` : ' (Full Syllabus)'}`;
    const is100 = isHundredMarkSubject(state.pyqSubjectId);
    await startCustomTest(
      state.pyqSubjectId,
      chIds,
      chIds.length ? 30 : is100 ? 60 : 50,
      chIds.length ? 8 : 14,
      chIds.length ? 3 : 6,
      state.pyqTimerMin,
      chIds.length === 0,
      title,
      'board',
      state.launchPracticeMode,
    );
  });

  // Live CBT Events
  document.querySelectorAll<HTMLButtonElement>('[data-cbt-sec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeSection = btn.dataset.cbtSec as 'A' | 'B' | 'C';
      renderApp();
      document.getElementById('mainViewport')?.scrollTo(0, 0);
    });
  });
  document.getElementById('btnCbtPrintPaper')?.addEventListener('click', () => {
    if (state.activeTest) printTestSessionAsA4Paper(state.activeTest);
  });
  document.getElementById('btnCbtSubmit')?.addEventListener('click', submitActiveTest);
  document.getElementById('btnCbtSaveExit')?.addEventListener('click', () => {
    stopCbtTimer();
    state.analytics.resumableTest = state.activeTest;
    persistAnalytics();
    state.activeTest = null;
    renderApp();
  });
  document.getElementById('btnCbtBackArchive')?.addEventListener('click', () => {
    state.activeTest = null;
    renderApp();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-mcq-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.activeTest || state.activeTest.submitted) return;
      const qi = Number(btn.dataset.mcqQ);
      const oi = Number(btn.dataset.mcqO);
      state.activeTest.mcqAnswers[qi] = oi;
      state.analytics.resumableTest = state.activeTest;
      persistAnalytics();
      renderApp();
    });
  });

  document.querySelectorAll<HTMLTextAreaElement>('[data-short-draft]').forEach((ta) => {
    ta.addEventListener('input', () => {
      if (!state.activeTest) return;
      state.activeTest.shortDrafts[Number(ta.dataset.shortDraft)] = ta.value;
    });
  });
  document.querySelectorAll<HTMLTextAreaElement>('[data-long-draft]').forEach((ta) => {
    ta.addEventListener('input', () => {
      if (!state.activeTest) return;
      state.activeTest.longDrafts[Number(ta.dataset.longDraft)] = ta.value;
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-rev-short]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.activeTest) return;
      const idx = Number(btn.dataset.revShort);
      state.activeTest.shortRevealed[idx] = !state.activeTest.shortRevealed[idx];
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-rev-long]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.activeTest) return;
      const idx = Number(btn.dataset.revLong);
      state.activeTest.longRevealed[idx] = !state.activeTest.longRevealed[idx];
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-short-sc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.activeTest) return;
      state.activeTest.shortScores[Number(btn.dataset.shortSc)] = Number(btn.dataset.val);
      state.analytics.resumableTest = state.activeTest;
      persistAnalytics();
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-long-sc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.activeTest) return;
      state.activeTest.longScores[Number(btn.dataset.longSc)] = Number(btn.dataset.val);
      state.analytics.resumableTest = state.activeTest;
      persistAnalytics();
      renderApp();
    });
  });
}

async function init(): Promise<void> {
  try {
    state.subjectsIndex = normalizeSubjectsIndex(
      await fetchJson<unknown>('./notes_data/subjects_index.json'),
    );
    const validSub = state.subjectsIndex.some((s) => s.id === state.activeSubjectId)
      ? state.activeSubjectId
      : 'biology';
    state.activeSubjectId = validSub;
    state.builderSubjectId = validSub;
    if (state.settings.defaultPrintPreset === 'pocket') {
      state.print = { ...state.print, fontSizePx: 9.0, marginMm: 4, columnCount: 2, inkMode: 'bw' };
    } else if (state.settings.defaultPrintPreset === 'large') {
      state.print = { ...state.print, fontSizePx: 13.5, marginMm: 10, columnCount: 1, inkMode: 'full' };
    }
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (state.settings.themeMode === 'system') applyDocumentTheme('system');
      });
    }
    await Promise.all([ensureSubjectLoaded(validSub), ensureModelPapersLoaded()]);
    renderApp();
  } catch (err) {
    const root = document.getElementById('app');
    if (root) {
      root.innerHTML = `<div style="padding:24px;font-family:sans-serif;"><h2>BSEB Notes Studio</h2><p>Unable to load offline notes assets: ${esc(err)}</p></div>`;
    }
  }
}

init();
