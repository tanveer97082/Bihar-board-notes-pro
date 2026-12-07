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
  questionEn?: string;
  variants?: QuestionVariant[];
  options: string[];
  optionsEn?: string[];
  correctIndex: number;
  explanation: string;
  explanationEn?: string;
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
type DifficultyMode = 'board' | 'ncert' | 'vvi';
type PracticeMode = 'timed' | 'instant';
type StudyMedium = 'hi' | 'en';
type ActiveLanguageSubject = 'hindi' | 'urdu';
type PyqFilterMode = 'all' | 'repeated_vvi' | 'unique_only';

interface Expected2027Model {
  title?: string;
  titleEn?: string;
  mcqs?: McqItem[];
  shortQuestions?: SubjectiveItem[];
  longQuestions?: SubjectiveItem[];
}

interface QuickRevMistake {
  id: string;
  subjectId: string;
  chapterId: number;
  question: string;
  questionEn?: string;
  options: string[];
  optionsEn?: string[];
  correctIndex: number;
  explanation?: string;
  explanationEn?: string;
  year?: string;
  missedAt: number;
}

interface QuickRevState {
  cardMastery: Record<string, { status: 'known' | 'revise'; count: number; updatedAt: number }>;
  mistakes: QuickRevMistake[];
  sprintBestScore: number;
  sprintsCompleted: number;
}

interface RapidSprintSession {
  subjectId: string;
  chapterId: number;
  mcqs: Array<McqItem & { _tag?: string }>;
  idx: number;
  answers: Record<number, number>;
  remainingSec: number;
  finished: boolean;
}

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
  questionEn?: string;
  variants?: QuestionVariant[];
  answerPoints?: string[];
  answerPointsEn?: string[];
  answer?: string;
  answerEn?: string;
  chapterId?: number;
  chapterTitle?: string;
}

interface ChapterModel {
  id: number;
  unitId: string;
  unitLabel: string;
  unitLabelEn?: string;
  titleHindi: string;
  titleEnglish: string;
  bsebMarksRange: string;
  overview: string;
  overviewEn?: string;
  keyPointGroups?: Array<{ heading: string; points: string[] }>;
  keyPointGroupsEn?: Array<{ heading: string; points: string[] }>;
  definitions?: Array<{ term: string; englishTerm: string; definition: string }>;
  table?: { title: string; headers: string[]; rows: string[][] } | null;
  tableEn?: { title: string; headers: string[]; rows: string[][] } | null;
  importantFacts?: string[];
  importantFactsEn?: string[];
  mcqs?: McqItem[];
  shortQuestions?: SubjectiveItem[];
  longQuestions?: SubjectiveItem[];
  expected2027?: Expected2027Model;
  fullNotesHtml?: string;
  fullNotesHtmlEn?: string;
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
  includeVvi: boolean;
  includeObjectivePyqs: boolean;
  includeShortPyqs: boolean;
  includeLongPyqs: boolean;
  includeExpected2027: boolean;
  includePageHeader: boolean;
  useHandwrittenFont: boolean;
  pyqFilterMode: PyqFilterMode;
  realPhysicalScale: boolean;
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
const QUICK_REV_KEY = 'bseb_quick_revision_v1';
const INSTALLED_VERSION_NAME = '1.0.0';
const INSTALLED_VERSION_CODE = 1;
const GITHUB_LATEST_API = 'https://api.github.com/repos/tanveer97082/Bihar-board-notes-pro/releases/latest';
const GITHUB_RELEASES_WEB_URL = 'https://github.com/tanveer97082/Bihar-board-notes-pro/releases/latest';

function loadQuickRevState(): QuickRevState {
  const defaults: QuickRevState = {
    cardMastery: {},
    mistakes: [],
    sprintBestScore: 0,
    sprintsCompleted: 0,
  };
  try {
    const raw = localStorage.getItem(QUICK_REV_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<QuickRevState>;
    return {
      cardMastery: parsed.cardMastery && typeof parsed.cardMastery === 'object' ? parsed.cardMastery : {},
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      sprintBestScore: Number(parsed.sprintBestScore || 0),
      sprintsCompleted: Number(parsed.sprintsCompleted || 0),
    };
  } catch {
    return defaults;
  }
}

function saveQuickRevState(qr: QuickRevState): void {
  try {
    localStorage.setItem(QUICK_REV_KEY, JSON.stringify(qr));
  } catch {
    // ignore storage errors
  }
}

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
  studyMedium: StudyMedium;
  activeLanguageSubject: ActiveLanguageSubject;
  useHandwrittenFont: boolean;
  pyqFilterMode: PyqFilterMode;
}

const PRINT_PREFS_KEY = 'bseb_notes_studio_print_v1';

function loadSettings(): StoredSettings {
  const defaults: StoredSettings = {
    themeMode: 'light',
    defaultSubjectId: 'biology',
    defaultPrintPreset: 'exam',
    studyMedium: 'hi',
    activeLanguageSubject: 'hindi',
    useHandwrittenFont: false,
    pyqFilterMode: 'all',
  };
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<StoredSettings>;
    return {
      ...defaults,
      ...parsed,
      activeLanguageSubject: parsed.activeLanguageSubject === 'urdu' ? 'urdu' : 'hindi',
    };
  } catch {
    return defaults;
  }
}

function saveSettings(s: StoredSettings): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(s));
  } catch {
    // ignore storage errors
  }
}

function loadSavedPrintState(settings: StoredSettings): PrintState {
  const defaults: PrintState = {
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
    includeVvi: true,
    includeObjectivePyqs: true,
    includeShortPyqs: true,
    includeLongPyqs: true,
    includeExpected2027: true,
    includePageHeader: true,
    useHandwrittenFont: settings.useHandwrittenFont,
    pyqFilterMode: settings.pyqFilterMode,
    realPhysicalScale: false,
  };
  try {
    const raw = localStorage.getItem(PRINT_PREFS_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

function savePrintState(p: PrintState): void {
  try {
    localStorage.setItem(PRINT_PREFS_KEY, JSON.stringify(p));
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
  inlinePrintBarOpen: false,
  settingsModalOpen: false,
  shareApkModalOpen: false,
  shareApkStatusText: '',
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

  print: loadSavedPrintState(initialSettings),

  // Smart Quick Revision Studio state & Compact Dashboard UI state
  dashTab: 'revision' as 'revision' | 'board' | 'custom',
  qrModalOpen: false,
  builderExpanded: false,
  boardSubId: initialSettings.defaultSubjectId,
  boardModelYear: '2026',
  quickRev: loadQuickRevState(),
  qrMode: 'flashcards' as 'flashcards' | 'rapid_sheet' | 'sprint' | 'mistakes',
  qrSubjectId: initialSettings.defaultSubjectId,
  qrChapterId: 1,
  qrCardIdx: 0,
  qrCardFlipped: false,
  qrDrillRevealed: {} as Record<string, boolean>,
  qrSprint: null as RapidSprintSession | null,
  qrSprintHandle: null as number | null,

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
  cbtChoiceNotice: '',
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

function isHundredMarkSubject(subjectId: string): boolean {
  return ['mathematics', 'hindi', 'english', 'urdu'].includes(subjectId);
}

interface BoardBlueprint {
  is100: boolean;
  totalMarks: number;
  durationMin: number;
  mcqTotal: number;
  mcqCap: number;
  shortTotal: number;
  shortCap: number;
  longTotal: number;
  longCap: number;
}

function getBoardBlueprint(subjectId: string): BoardBlueprint {
  const is100 = isHundredMarkSubject(subjectId);
  return is100
    ? {
        is100: true,
        totalMarks: 100,
        durationMin: 195,
        mcqTotal: 100,
        mcqCap: 50,
        shortTotal: 30,
        shortCap: 15,
        longTotal: 8,
        longCap: 4,
      }
    : {
        is100: false,
        totalMarks: 70,
        durationMin: 195,
        mcqTotal: 70,
        mcqCap: 35,
        shortTotal: 20,
        shortCap: 10,
        longTotal: 6,
        longCap: 3,
      };
}

function ui(en: string, hi: string): string {
  return state.settings.studyMedium === 'en' ? en : hi;
}

function formatSubjectOptionLabel(s: SubjectSummary): string {
  if (s.id === 'urdu') return `${s.nameHindi} (${s.nameEnglish})`;
  return state.settings.studyMedium === 'en'
    ? `${s.nameEnglish} (${s.nameHindi})`
    : `${s.nameHindi} (${s.nameEnglish})`;
}

function supportsMediumToggle(subjectId: string): boolean {
  return ['biology', 'physics', 'chemistry', 'mathematics'].includes(subjectId);
}

function useEnglishFor(subjectId: string): boolean {
  return state.settings.studyMedium === 'en' && supportsMediumToggle(subjectId);
}

function countDistinctYears(yearText?: string, variants?: QuestionVariant[]): number {
  const years = new Set<string>();
  const scan = (txt?: string) => {
    if (!txt) return;
    const matches = txt.match(/\b(?:19|20)\d{2}\b/g);
    if (matches) matches.forEach((y) => years.add(y));
  };
  scan(yearText);
  (variants || []).forEach((v) => scan(v.year));
  return years.size;
}

function matchesPyqFilter(mode: PyqFilterMode, yearText?: string, variants?: QuestionVariant[]): boolean {
  if (mode === 'all') return true;
  const distinct = countDistinctYears(yearText, variants);
  if (mode === 'repeated_vvi') return distinct >= 2;
  return distinct === 1;
}

function resolveMcqQuestion(m: McqItem, useEn: boolean): string {
  return useEn && m.questionEn && m.questionEn.trim() ? m.questionEn : m.question;
}

function resolveMcqOptions(m: McqItem, useEn: boolean): string[] {
  return useEn && Array.isArray(m.optionsEn) && m.optionsEn.length >= 2 ? m.optionsEn : m.options || [];
}

function resolveMcqExplanation(m: McqItem, useEn: boolean): string {
  return useEn && m.explanationEn && m.explanationEn.trim() ? m.explanationEn : m.explanation || '';
}

function resolveSubjQuestion(s: SubjectiveItem, useEn: boolean): string {
  return useEn && s.questionEn && s.questionEn.trim() ? s.questionEn : s.question;
}

function resolveSubjPoints(s: SubjectiveItem, useEn: boolean): string[] {
  if (useEn) {
    if (Array.isArray(s.answerPointsEn) && s.answerPointsEn.length > 0) return s.answerPointsEn;
    if (typeof s.answerEn === 'string' && s.answerEn.trim()) {
      return s.answerEn
        .split(/\r?\n+/)
        .map((x) => x.trim())
        .filter(Boolean);
    }
  }
  if (Array.isArray(s.answerPoints) && s.answerPoints.length > 0) return s.answerPoints;
  if (typeof s.answer === 'string' && s.answer.trim()) {
    return s.answer
      .split(/\r?\n+/)
      .map((x) => x.trim())
      .filter(Boolean);
  }
  return [];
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
  if (state.tab === 'dashboard') return ui('Test Dashboard', 'टेस्ट डैशबोर्ड');
  if (state.tab === 'notes') return ui('A4 Notes & PDF', 'A4 नोट्स एवं PDF');
  return ui('Live Test & Sets', 'लाइव टेस्ट एवं सेट');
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

function buildChapterPyqFlowHtml(chapter: ChapterModel, isUrdu = false, useEn = false): string {
  const parts: string[] = [];
  const p = state.print;
  const labels = isUrdu ? ['الف', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
  const mode = p.pyqFilterMode;
  const filterBadge =
    mode === 'repeated_vvi'
      ? isUrdu
        ? ' · بار بار پوچھے گئے (2+ سال)'
        : useEn
          ? ' · Repeated VVI (2+ Years)'
          : ' · Repeated VVI (2+ वर्ष)'
      : mode === 'unique_only'
        ? isUrdu
          ? ' · منفرد سوالات (1 سال)'
          : useEn
            ? ' · Unique Single-Year (1 Yr)'
            : ' · एक-वर्षीय अद्वितीय (1 वर्ष)'
        : '';

  const emptyNoticeText = (kindEn: string, kindHi: string) =>
    mode === 'unique_only'
      ? useEn
        ? `No single-year unique ${kindEn} found in this chapter. Switch PYQ filter to All PYQs to view every question.`
        : `इस अध्याय में केवल 1 वर्ष में पूछे गए ${kindHi} नहीं हैं। सभी प्रश्न देखने के लिए All PYQs चुनें।`
      : useEn
        ? `No ${kindEn} repeated in 2+ distinct BSEB years in this chapter. Switch PYQ filter to All PYQs to view every question.`
        : `इस अध्याय में 2+ अलग वर्षों में दोहराए गए ${kindHi} नहीं हैं। सभी प्रश्न देखने के लिए All PYQs चुनें।`;

  const rawMcqs = chapter.mcqs || [];
  const mcqs = rawMcqs.filter((m) => matchesPyqFilter(mode, m.year, m.variants));
  if (p.includeObjectivePyqs && rawMcqs.length > 0) {
    parts.push(
      `<div class="pyq-section-title">${
        isUrdu
          ? `معروضی سوالات (Objective MCQs · BSEB 2011–2026${filterBadge})`
          : useEn
            ? `Objective MCQs · BSEB 2011–2026${filterBadge}`
            : `वस्तुनिष्ठ प्रश्न (Objective MCQs · BSEB 2011–2026${filterBadge})`
      }</div>`,
    );
    if (mcqs.length === 0) {
      parts.push(`<div class="pyq-empty-notice">${emptyNoticeText('Objective MCQs', 'वस्तुनिष्ठ प्रश्न')}</div>`);
    } else {
      mcqs.forEach((m, idx) => {
        const opts = resolveMcqOptions(m, useEn);
        const expl = resolveMcqExplanation(m, useEn);
        const altHtml =
          useEn
            ? ''
            : (m.variants || [])
                .map(
                  (v) =>
                    `<div class="alt-q">${isUrdu ? '↳ یا: ' : '↳ या: '}${esc(v.question)} ${
                      v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''
                    }</div>`,
                )
                .join('');
        const optsHtml = opts
          .map((opt, oi) => `<div><strong>(${labels[oi] || oi})</strong> ${esc(opt)}</div>`)
          .join('');
        const ansLabel = labels[m.correctIndex] || (isUrdu ? 'الف' : 'A');
        const ansText = opts[m.correctIndex] || '';
        parts.push(`
          <div class="mcq-compact">
            <div class="mcq-q-line">${isUrdu ? `سوال ${idx + 1}. ` : `Q${idx + 1}. `}${esc(resolveMcqQuestion(m, useEn))} ${
              m.year ? `<span class="yr-tag">[${esc(m.year)}]</span>` : ''
            }</div>
            ${altHtml}
            <div class="mcq-opts-grid">${optsHtml}</div>
            <div class="mcq-ans-line">${isUrdu ? 'جواب:' : useEn ? 'Ans:' : 'उत्तर:'} (${ansLabel}) ${esc(ansText)}${
              expl ? ` — ${esc(expl)}` : ''
            }</div>
          </div>
        `);
      });
    }
  }

  const rawShorts = chapter.shortQuestions || [];
  const shorts = rawShorts.filter((s) => matchesPyqFilter(mode, s.year, s.variants));
  if (p.includeShortPyqs && rawShorts.length > 0) {
    parts.push(
      `<div class="pyq-section-title">${
        isUrdu
          ? `مختصر سوالات — ۲ نمبر (2-Mark Short PYQs · BSEB 2011–2026${filterBadge})`
          : useEn
            ? `2-Mark Short Answer PYQs · BSEB 2011–2026${filterBadge}`
            : `लघु उत्तरीय प्रश्न (2-Mark Short PYQs · BSEB 2011–2026${filterBadge})`
      }</div>`,
    );
    if (shorts.length === 0) {
      parts.push(`<div class="pyq-empty-notice">${emptyNoticeText('2-Mark Short PYQs', 'लघु उत्तरीय प्रश्न')}</div>`);
    } else {
      shorts.forEach((s, idx) => {
        const altHtml =
          useEn
            ? ''
            : (s.variants || [])
                .map(
                  (v) =>
                    `<div class="alt-q">${isUrdu ? '↳ یا: ' : '↳ या: '}${esc(v.question)} ${
                      v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''
                    }</div>`,
                )
                .join('');
        parts.push(`
          <div class="subj-compact">
            <div class="subj-q">${isUrdu ? `مختصر ${idx + 1}. ` : `S${idx + 1}. `}${esc(resolveSubjQuestion(s, useEn))} ${
              s.year ? `<span class="yr-tag">[${esc(s.year)}]</span>` : ''
            }</div>
            ${altHtml}
            <ul class="subj-ans">${resolveSubjPoints(s, useEn).map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
          </div>
        `);
      });
    }
  }

  const rawLongs = chapter.longQuestions || [];
  const longs = rawLongs.filter((l) => matchesPyqFilter(mode, l.year, l.variants));
  if (p.includeLongPyqs && rawLongs.length > 0) {
    parts.push(
      `<div class="pyq-section-title">${
        isUrdu
          ? `طویل سوالات — ۵ نمبر (5-Mark Long PYQs · BSEB 2011–2026${filterBadge})`
          : useEn
            ? `5-Mark Long Answer PYQs · BSEB 2011–2026${filterBadge}`
            : `दीर्घ उत्तरीय प्रश्न (5-Mark Long PYQs · BSEB 2011–2026${filterBadge})`
      }</div>`,
    );
    if (longs.length === 0) {
      parts.push(`<div class="pyq-empty-notice">${emptyNoticeText('5-Mark Long PYQs', 'दीर्घ उत्तरीय प्रश्न')}</div>`);
    } else {
      longs.forEach((l, idx) => {
        const altHtml =
          useEn
            ? ''
            : (l.variants || [])
                .map(
                  (v) =>
                    `<div class="alt-q">${isUrdu ? '↳ یا: ' : '↳ या: '}${esc(v.question)} ${
                      v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''
                    }</div>`,
                )
                .join('');
        parts.push(`
          <div class="subj-compact">
            <div class="subj-q">${isUrdu ? `طویل ${idx + 1}. ` : `L${idx + 1}. `}${esc(resolveSubjQuestion(l, useEn))} ${
              l.year ? `<span class="yr-tag">[${esc(l.year)}]</span>` : ''
            }</div>
            ${altHtml}
            <ul class="subj-ans">${resolveSubjPoints(l, useEn).map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
          </div>
        `);
      });
    }
  }

  return parts.join('');
}

function buildExpected2027Html(chapter: ChapterModel, isUrdu = false, useEn = false): string {
  const exp = chapter.expected2027;
  if (!state.print.includeExpected2027 || !exp) return '';
  const expMcqs = exp.mcqs || [];
  const expShorts = exp.shortQuestions || [];
  const expLongs = exp.longQuestions || [];
  if (!expMcqs.length && !expShorts.length && !expLongs.length) return '';

  const labels = isUrdu ? ['الف', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
  const heading = isUrdu
    ? '🎯 2027 بورڈ متوقع / انتہائی اہم سوالات (Expected 2027)'
    : useEn
      ? exp.titleEn || '🎯 2027 Board Expected / High-Probability Questions'
      : exp.title || '🎯 2027 बोर्ड संभावित / अति महत्वपूर्ण प्रश्न (Expected 2027)';

  const chunks: string[] = [`<div class="expected-2027-box" data-section="expected2027"><h3>${esc(heading)}</h3>`];
  expMcqs.forEach((m, i) => {
    const opts = resolveMcqOptions(m, useEn);
    const expl = resolveMcqExplanation(m, useEn);
    const optsHtml = opts.map((o, oi) => `<div><strong>(${labels[oi] || oi})</strong> ${esc(o)}</div>`).join('');
    chunks.push(`
      <div class="mcq-compact">
        <div class="mcq-q-line">${isUrdu ? `متوقع ${i + 1}. ` : `E${i + 1}. `}${esc(resolveMcqQuestion(m, useEn))} <span class="yr-tag">[2027 Expected]</span></div>
        <div class="mcq-opts-grid">${optsHtml}</div>
        <div class="mcq-ans-line">${isUrdu ? 'جواب:' : useEn ? 'Ans:' : 'उत्तर:'} (${labels[m.correctIndex] || 'A'}) ${esc(opts[m.correctIndex] || '')}${expl ? ` — ${esc(expl)}` : ''}</div>
      </div>
    `);
  });
  expShorts.forEach((s, i) => {
    chunks.push(`
      <div class="subj-compact">
        <div class="subj-q">${isUrdu ? `متوقع مختصر ${i + 1}. ` : `ES${i + 1}. `}${esc(resolveSubjQuestion(s, useEn))} <span class="yr-tag">[2M · 2027 Expected]</span></div>
        <ul class="subj-ans">${resolveSubjPoints(s, useEn).map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
      </div>
    `);
  });
  expLongs.forEach((l, i) => {
    chunks.push(`
      <div class="subj-compact">
        <div class="subj-q">${isUrdu ? `متوقع طویل ${i + 1}. ` : `EL${i + 1}. `}${esc(resolveSubjQuestion(l, useEn))} <span class="yr-tag">[5M · 2027 Expected]</span></div>
        <ul class="subj-ans">${resolveSubjPoints(l, useEn).map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
      </div>
    `);
  });
  chunks.push(`</div>`);
  return chunks.join('');
}

function buildStructuredNotesHtml(chapter: ChapterModel, isUrdu = false, useEn = false): string {
  const htmlSource =
    useEn && chapter.fullNotesHtmlEn && chapter.fullNotesHtmlEn.trim().length > 0
      ? chapter.fullNotesHtmlEn
      : !useEn && chapter.fullNotesHtml && chapter.fullNotesHtml.trim().length > 0
        ? chapter.fullNotesHtml
        : '';

  if (htmlSource) {
    let svgIdx = 0;
    return htmlSource.replace(/<svg[\s\S]*?<\/svg>/gi, (svgBlock) => {
      const slotId = `${state.activeSubjectId}-ch${chapter.id}-svg-${svgIdx++}`;
      const customImg = state.customDiagramImages.get(slotId);
      const visual = customImg
        ? `<img class="ncert-photo" src="${customImg}" alt="NCERT Diagram" />`
        : svgBlock;
      return `<div class="diagram-slot" data-section="diagrams" data-slot="${slotId}">${visual}<button type="button" class="diagram-replace-btn no-print" data-replace-slot="${slotId}">📷 Replace with NCERT Photo</button></div>`;
    });
  }

  const out: string[] = [];
  const overview = useEn && chapter.overviewEn ? chapter.overviewEn : chapter.overview;
  const keyGroups =
    useEn && chapter.keyPointGroupsEn && chapter.keyPointGroupsEn.length > 0
      ? chapter.keyPointGroupsEn
      : chapter.keyPointGroups || [];
  const tbl = useEn && chapter.tableEn ? chapter.tableEn : chapter.table;
  const facts =
    useEn && chapter.importantFactsEn && chapter.importantFactsEn.length > 0
      ? chapter.importantFactsEn
      : chapter.importantFacts || [];

  const theoryChunks: string[] = [];
  if (overview) {
    theoryChunks.push(
      `<p><strong>${isUrdu ? 'سبق کا خلاصہ:' : useEn ? 'Chapter Overview:' : 'अध्याय सारांश:'}</strong> ${esc(overview)}</p>`,
    );
  }
  keyGroups.forEach((grp) => {
    theoryChunks.push(`<h3>${esc(grp.heading)}</h3><ul>${grp.points.map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>`);
  });
  if (!useEn && chapter.definitions && chapter.definitions.length > 0) {
    theoryChunks.push(`<h3>${isUrdu ? 'اہم اصطلاحات و تعریفات' : 'प्रमुख परिभाषाएँ एवं शब्दावली'}</h3><ul>`);
    chapter.definitions.forEach((d) => {
      theoryChunks.push(`<li><strong>${esc(d.term)} (${esc(d.englishTerm)}):</strong> ${esc(d.definition)}</li>`);
    });
    theoryChunks.push(`</ul>`);
  }
  if (theoryChunks.length > 0) {
    out.push(`<div data-section="theory">${theoryChunks.join('')}</div>`);
  }

  if (tbl && tbl.headers.length > 0) {
    out.push(
      `<div data-section="tables"><h3>${esc(tbl.title)}</h3><table><thead><tr>${tbl.headers
        .map((h) => `<th>${esc(h)}</th>`)
        .join('')}</tr></thead><tbody>${tbl.rows
        .map((row) => `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>`)
        .join('')}</tbody></table></div>`,
    );
  }

  if (facts.length > 0) {
    out.push(
      `<div class="vvi-box" data-section="vvi"><h3>${
        isUrdu
          ? 'امتحان کے لیے اہم نکات (Board One-Liners)'
          : useEn
            ? 'VVI Exam Facts & High-Yield One-Liners'
            : 'परीक्षा-उपयोगी मुख्य तथ्य (Board One-Liners)'
      }</h3><ul>${facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>`,
    );
  }
  return out.join('');
}

function isSubjectEnabled(subjectId: string): boolean {
  if (subjectId === 'hindi') return state.settings.activeLanguageSubject === 'hindi';
  if (subjectId === 'urdu') return state.settings.activeLanguageSubject === 'urdu';
  return true;
}

function getVisibleSubjects(): SubjectSummary[] {
  return state.subjectsIndex.filter((s) => isSubjectEnabled(s.id));
}

function buildNotesDropdownBarHtml(sub: SubjectFull): string {
  const isUrdu = sub.id === 'urdu';
  const useEn = useEnglishFor(sub.id);
  const visibleSubs = getVisibleSubjects();
  const activeCh = sub.chapters.find((c) => c.id === state.activeChapterId) || sub.chapters[0];
  const activeUnit = sub.units.find((u) => u.id === state.activeUnitId) || sub.units[0];
  const isBookmarked = state.bookmarks.some(
    (b) => b.subjectId === sub.id && b.chapterId === (activeCh?.id || state.activeChapterId),
  );
  const p = state.print;
  const pyqsOn = p.includeObjectivePyqs || p.includeShortPyqs || p.includeLongPyqs;

  let pickerLabel = '';
  if (state.activeScope === 'book') {
    pickerLabel = isUrdu
      ? `${sub.nameHindi} · مکمل کتاب (${sub.chapters.length} اسباق)`
      : useEn
        ? `${sub.nameEnglish} · Complete Book (${sub.chapters.length} Chapters)`
        : `${sub.nameHindi} · पूरी पुस्तक (${sub.chapters.length} Chapters)`;
  } else if (state.activeScope === 'unit' && activeUnit) {
    pickerLabel = isUrdu
      ? `${activeUnit.roman}: ${activeUnit.titleHindi} (${activeUnit.bsebWeightage})`
      : useEn
        ? `Unit ${activeUnit.roman}: ${activeUnit.titleEnglish || activeUnit.titleHindi} (${activeUnit.bsebWeightage})`
        : `इकाई ${activeUnit.roman}: ${activeUnit.titleHindi} (${activeUnit.bsebWeightage})`;
  } else if (activeCh) {
    pickerLabel = isUrdu
      ? `سبق ${activeCh.id}. ${activeCh.titleHindi}`
      : useEn
        ? `Ch ${activeCh.id}. ${activeCh.titleEnglish || activeCh.titleHindi}`
        : `Ch ${activeCh.id}. ${activeCh.titleHindi}`;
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
            u.titleEnglish.toLowerCase().includes(q) ||
            `ch ${ch.id}`.includes(q) ||
            `${ch.id}`.includes(q)),
      );
      if (q && unitChs.length === 0) return;

      const unitHeading = isUrdu
        ? `${esc(u.titleHindi)} (${esc(u.bsebWeightage)})`
        : useEn
          ? `Unit ${esc(u.roman)}: ${esc(u.titleEnglish || u.titleHindi)} (${esc(u.bsebWeightage)})`
          : `इकाई ${esc(u.roman)}: ${esc(u.titleHindi)} (${esc(u.bsebWeightage)})`;
      pickerItemsHtml += `<button type="button" class="tree-unit-btn ${state.activeScope === 'unit' && state.activeUnitId === u.id ? 'active' : ''}" data-picker-unit="${esc(u.id)}">${unitHeading}</button>`;
      unitChs.forEach((ch) => {
        const isAct = state.activeScope === 'single' && state.activeChapterId === ch.id;
        const chLbl = isUrdu
          ? `سبق ${ch.id}. ${esc(ch.titleHindi)}`
          : useEn
            ? `Ch ${ch.id}. ${esc(ch.titleEnglish || ch.titleHindi)}`
            : `Ch ${ch.id}. ${esc(ch.titleHindi)}`;
        pickerItemsHtml += `<button type="button" class="tree-ch-btn ${isAct ? 'active' : ''}" data-picker-ch="${ch.id}" data-picker-ch-unit="${esc(ch.unitId)}">${chLbl}</button>`;
      });
    });
  }

  const inlinePrintBarHtml = state.inlinePrintBarOpen
    ? `
      <div class="inline-print-bar" id="inlinePrintControlBar">
        <div class="inline-print-row">
          <div class="inline-seg-group" aria-label="Font Style">
            <button type="button" class="inline-seg-btn ${!p.useHandwrittenFont ? 'active' : ''}" data-font-style="clean">${ui('Textbook Print', 'प्रिंट फ़ॉन्ट')}</button>
            <button type="button" class="inline-seg-btn ${p.useHandwrittenFont ? 'active' : ''}" data-font-style="kalam">${ui('Kalam Handwritten', 'कलम हस्तलिखित')}</button>
          </div>
          <div class="inline-seg-group" aria-label="Columns">
            <button type="button" class="inline-seg-btn ${p.columnCount === 1 ? 'active' : ''}" data-cols="1">1 Col</button>
            <button type="button" class="inline-seg-btn ${p.columnCount >= 2 ? 'active' : ''}" data-cols="2">2 Col</button>
          </div>
          <div class="inline-seg-group" aria-label="Font Size">
            <button type="button" class="inline-seg-btn" id="btnInlineFontMinus">A-</button>
            <span class="inline-size-val">${p.fontSizePx}px</span>
            <button type="button" class="inline-seg-btn" id="btnInlineFontPlus">A+</button>
          </div>
        </div>
        <div class="inline-print-row">
          <div class="inline-seg-group" aria-label="PYQ Filter">
            <button type="button" class="inline-seg-btn ${p.pyqFilterMode === 'all' ? 'active' : ''}" data-pyq-filter="all">${ui('All PYQs', 'सभी PYQ')}</button>
            <button type="button" class="inline-seg-btn ${p.pyqFilterMode === 'repeated_vvi' ? 'active' : ''}" data-pyq-filter="repeated_vvi">${ui('Repeated VVI', 'दोहराए गए VVI')}</button>
            <button type="button" class="inline-seg-btn ${p.pyqFilterMode === 'unique_only' ? 'active' : ''}" data-pyq-filter="unique_only">${ui('Unique', 'अद्वितीय')}</button>
          </div>
          <div class="inline-seg-group" aria-label="Color Mode">
            <button type="button" class="inline-seg-btn ${p.inkMode === 'full' ? 'active' : ''}" data-ink="full">${ui('Full Color', 'रंगीन')}</button>
            <button type="button" class="inline-seg-btn ${p.inkMode === 'eco' ? 'active' : ''}" data-ink="eco">Eco</button>
            <button type="button" class="inline-seg-btn ${p.inkMode === 'bw' ? 'active' : ''}" data-ink="bw">B&amp;W</button>
          </div>
        </div>
        <div class="inline-print-row">
          <button type="button" class="inline-toggle-btn ${p.includeTheory ? 'active' : ''}" data-inline-toggle="theory">${p.includeTheory ? '✓ ' : ''}${ui('Theory', 'थ्योरी')}</button>
          <button type="button" class="inline-toggle-btn ${p.includeDiagrams ? 'active' : ''}" data-inline-toggle="diagrams">${p.includeDiagrams ? '✓ ' : ''}${ui('Diagrams & Graphs', 'चित्र व ग्राफ़')}</button>
          <button type="button" class="inline-toggle-btn ${pyqsOn ? 'active' : ''}" data-inline-toggle="pyqs">${pyqsOn ? '✓ ' : ''}PYQs</button>
          <button type="button" class="inline-toggle-btn ${p.hideAnswers ? 'active' : ''}" data-inline-toggle="hideAns">${p.hideAnswers ? '✓ ' : ''}${ui('Hide Answers', 'उत्तर छिपाएँ')}</button>
          <button type="button" class="inline-more-btn" id="btnNotesPrintStudio">${ui('More Options ⚙', 'अधिक विकल्प ⚙')}</button>
        </div>
      </div>
    `
    : '';

  return `
    <section class="notes-control-strip no-print" aria-label="Notes Navigation and Utilities">
      <div class="notes-dropdown-row">
        <select id="notesSubjectSelect" class="notes-select" aria-label="${ui('Subject', 'विषय')}">
          ${visibleSubs
            .map(
              (s) =>
                `<option value="${esc(s.id)}" ${s.id === state.activeSubjectId ? 'selected' : ''}>${esc(formatSubjectOptionLabel(s))}</option>`,
            )
            .join('')}
        </select>

        <select id="notesScopeSelect" class="notes-select" aria-label="${ui('Scope', 'दायरा')}">
          <option value="single" ${state.activeScope === 'single' ? 'selected' : ''}>${isUrdu ? '۱ سبق (Single Chapter)' : useEn ? '1 Chapter (Single)' : '1 अध्याय (Single Chapter)'}</option>
          <option value="unit" ${state.activeScope === 'unit' ? 'selected' : ''}>${isUrdu ? 'مکمل اکائی (Complete Unit)' : useEn ? 'Complete Unit' : 'पूर्ण इकाई (Complete Unit)'}</option>
          <option value="book" ${state.activeScope === 'book' ? 'selected' : ''}>${isUrdu ? 'مکمل کتاب (Full Subject Book)' : useEn ? 'Full Subject Book' : 'पूरी पुस्तक (Full Subject Book)'}</option>
        </select>

        <div class="chapter-picker-wrap">
          <button type="button" id="btnChapterPickerTrigger" class="chapter-picker-btn ${isUrdu ? 'rtl-urdu' : ''}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''}>
            <span class="picker-lbl">${esc(pickerLabel)}</span>
            <span style="color:var(--brand);font-size:13px;">▾</span>
          </button>
          ${
            state.chapterPickerOpen
              ? `<div class="chapter-picker-popover ${isUrdu ? 'rtl-urdu' : ''}" id="chapterPickerPopover" ${isUrdu ? 'dir="rtl" lang="ur"' : ''}>
                  <input type="text" id="chapterPickerSearchInput" class="chapter-picker-search" placeholder="${isUrdu ? '🔍 سبق یا باب تلاش کریں...' : ui('🔍 Filter units or chapters...', '🔍 इकाई या अध्याय खोजें...')}" value="${esc(state.chapterPickerSearch)}" />
                  <div class="chapter-picker-list">${pickerItemsHtml || `<div style="padding:10px;font-size:12px;color:var(--muted);">${isUrdu ? 'کوئی سبق نہیں ملا' : ui('No matching chapters', 'कोई अध्याय नहीं मिला')}</div>`}</div>
                </div>`
              : ''
          }
        </div>
      </div>

      <div class="notes-utility-row">
        <button type="button" class="utility-btn primary" id="btnToggleInlinePrint">🎛️ ${ui('Print Controls', 'प्रिंट कंट्रोल')} ${state.inlinePrintBarOpen ? '▴' : '▾'}</button>
        <button type="button" class="utility-btn emerald" id="btnNotesExportPdf">📄 ${ui('Export A4 PDF', 'A4 PDF')}</button>
        <button type="button" class="utility-btn" data-notes-jump="theory">📝 ${ui('Theory', 'थ्योरी')}</button>
        <button type="button" class="utility-btn" data-notes-jump="tables">📊 ${ui('Diagrams & Tables', 'सारणी व चित्र')}</button>
        <button type="button" class="utility-btn" data-notes-jump="pyqs">🎯 ${ui('2011–2026 PYQs', '2011–2026 PYQ')}</button>
        <button type="button" class="utility-btn ${state.chapterSearchOpen ? 'accent' : ''}" id="btnToggleChapterSearch">🔍 ${ui('Search', 'खोजें')}</button>
        <button type="button" class="utility-btn ${isBookmarked ? 'bookmarked' : ''}" id="btnBookmarkChapter">${isBookmarked ? ui('★ Bookmarked', '★ सहेजा गया') : ui('☆ Bookmark', '☆ बुकमार्क')}</button>
      </div>

      ${inlinePrintBarHtml}

      ${
        state.chapterSearchOpen
          ? `<div class="chapter-search-bar">
              <input type="text" id="chapterSearchInput" placeholder="${ui('Search inside chapter...', 'अध्याय में खोजें...')}" value="${esc(state.chapterSearchQuery)}" />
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
  if (!sub) return `<div class="portal-wrap"><div class="panel-card">${ui('Loading subject notes...', 'अध्याय नोट्स लोड हो रहे हैं...')}</div></div>`;

  const isUrdu = sub.id === 'urdu';
  const useEn = useEnglishFor(sub.id);
  const chapters = getSelectedChapters(sub);
  const p = state.print;
  const effCols = p.columnCount === 3 && p.orientation === 'landscape' ? 3 : p.columnCount >= 2 ? 2 : 1;
  const sheetClasses = [
    'a4-sheet',
    isUrdu ? 'rtl-urdu' : '',
    !isUrdu && p.useHandwrittenFont ? 'handwritten-kalam' : '',
    p.orientation === 'landscape' ? 'orient-landscape' : 'orient-portrait',
    effCols === 3 ? 'cols-3' : effCols === 2 ? 'cols-2' : '',
    p.inkMode === 'eco' ? 'eco-color-mode' : p.inkMode === 'bw' ? 'bw-mode' : '',
    p.hideAnswers ? 'hide-answers' : '',
    !p.includeTheory ? 'hide-theory' : '',
    !p.includeDiagrams ? 'hide-diagrams' : '',
    !p.includeTables ? 'hide-tables' : '',
    !p.includeVvi ? 'hide-vvi' : '',
    !p.includeExpected2027 ? 'hide-expected2027' : '',
    !p.includePageHeader ? 'hide-page-header' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const effectiveLh = isUrdu ? Math.max(1.92, p.lineHeight) : p.lineHeight;
  const sheetStyle = `--notes-font:${p.fontSizePx}px;--notes-lh:${effectiveLh};--notes-pad:${p.marginMm}mm;`;

  const sheetsHtml = chapters
    .map((ch) => {
      const notesHtml = buildStructuredNotesHtml(ch, isUrdu, useEn);
      const pyqHtml = buildChapterPyqFlowHtml(ch, isUrdu, useEn);
      const exp2027Html = buildExpected2027Html(ch, isUrdu, useEn);
      const unitLbl = useEn && ch.unitLabelEn ? ch.unitLabelEn : ch.unitLabel || '';
      const headingText = isUrdu
        ? `سبق ${ch.id}: ${esc(ch.titleHindi)}`
        : useEn
          ? `Chapter ${ch.id}: ${esc(ch.titleEnglish || ch.titleHindi)}`
          : `अध्याय ${ch.id}: ${esc(ch.titleHindi)}`;
      const subHeading = useEn ? ch.titleHindi : ch.titleEnglish;
      return `
        <article class="${sheetClasses}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''} style="${sheetStyle}">
          <header class="ch-banner">
            <div class="ch-banner-top">
              <span>${useEn ? esc(sub.nameEnglish) : `${esc(sub.nameHindi)} (${esc(sub.nameEnglish)})`} · ${esc(unitLbl)}</span>
              <span>BSEB Class 12${useEn ? ' (English Medium)' : ''} · ${esc(ch.bsebMarksRange || sub.totalMarksLabel)}</span>
            </div>
            <h1>${headingText}</h1>
            <div class="ch-banner-en">${esc(subHeading)}</div>
          </header>
          <div class="notes-body-source">
            ${notesHtml}
            ${pyqHtml}
            ${exp2027Html}
          </div>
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

// ==================== SMART QUICK REVISION STUDIO (WEB) ====================
function stopQrSprintTimer(): void {
  if (state.qrSprintHandle !== null) {
    window.clearInterval(state.qrSprintHandle);
    state.qrSprintHandle = null;
  }
}

function recordQuickRevMistake(subjectId: string, chapterId: number, m: McqItem): void {
  if (!m || !m.question) return;
  const id = `${subjectId}_${chapterId || m.chapterId || 1}_${hashStr(m.question.slice(0, 80))}`;
  state.quickRev.mistakes = state.quickRev.mistakes.filter((x) => x.id !== id);
  state.quickRev.mistakes.unshift({
    id,
    subjectId,
    chapterId: chapterId || m.chapterId || 1,
    question: m.question,
    questionEn: m.questionEn,
    options: m.options || [],
    optionsEn: m.optionsEn,
    correctIndex: m.correctIndex,
    explanation: m.explanation,
    explanationEn: m.explanationEn,
    year: m.year,
    missedAt: Date.now(),
  });
  state.quickRev.mistakes = state.quickRev.mistakes.slice(0, 60);
  saveQuickRevState(state.quickRev);
}

function clearQuickRevMistake(id: string): void {
  const before = state.quickRev.mistakes.length;
  state.quickRev.mistakes = state.quickRev.mistakes.filter((x) => x.id !== id);
  if (state.quickRev.mistakes.length !== before) saveQuickRevState(state.quickRev);
}

interface QrFlashcard {
  id: string;
  tag: string;
  front: string;
  back: string;
}

function buildWebChapterFlashcards(subjectId: string, chapter?: ChapterModel): QrFlashcard[] {
  if (!chapter) return [];
  const isUrdu = subjectId === 'urdu';
  const useEn = useEnglishFor(subjectId);
  const cards: QrFlashcard[] = [];

  if (!useEn && Array.isArray(chapter.definitions)) {
    chapter.definitions.slice(0, 8).forEach((d, i) => {
      if (!d || !d.term || !d.definition) return;
      cards.push({
        id: `${subjectId}_c${chapter.id}_def_${i}`,
        tag: isUrdu ? 'اصطلاح' : 'परिभाषा (Definition)',
        front: d.englishTerm ? `${d.term} (${d.englishTerm})` : d.term,
        back: d.definition,
      });
    });
  }

  const facts =
    useEn && chapter.importantFactsEn && chapter.importantFactsEn.length
      ? chapter.importantFactsEn
      : chapter.importantFacts || [];
  facts.slice(0, 10).forEach((f, i) => {
    const text = String(f || '').trim();
    if (!text) return;
    const colon = text.indexOf(':');
    const dash = text.indexOf('—');
    const sep = colon > 2 && colon < 65 ? colon : dash > 2 && dash < 65 ? dash : -1;
    cards.push({
      id: `${subjectId}_c${chapter.id}_fact_${i}`,
      tag: isUrdu ? 'اہم نکتہ' : useEn ? 'VVI Formula / Fact' : 'VVI सूत्र / तथ्य',
      front:
        sep > 0
          ? text.slice(0, sep).trim()
          : useEn
            ? `Key Concept #${i + 1} — ${chapter.titleEnglish || chapter.titleHindi}`
            : `मुख्य तथ्य #${i + 1} — ${chapter.titleHindi}`,
      back: sep > 0 ? text.slice(sep + 1).trim() : text,
    });
  });

  if (chapter.expected2027 && Array.isArray(chapter.expected2027.mcqs)) {
    chapter.expected2027.mcqs.slice(0, 5).forEach((m, i) => {
      const opts = resolveMcqOptions(m, useEn);
      const ans = opts[m.correctIndex] || '';
      const expl = resolveMcqExplanation(m, useEn);
      cards.push({
        id: `${subjectId}_c${chapter.id}_e27_${i}`,
        tag: isUrdu ? '🎯 2027 متوقع' : useEn ? '🎯 2027 Expected' : '🎯 2027 संभावित',
        front: resolveMcqQuestion(m, useEn),
        back: ans + (expl ? ` — ${expl}` : ''),
      });
    });
  }

  (chapter.mcqs || []).slice(0, 12).forEach((m, i) => {
    const opts = resolveMcqOptions(m, useEn);
    const ans = opts[m.correctIndex] || '';
    const expl = resolveMcqExplanation(m, useEn);
    cards.push({
      id: `${subjectId}_c${chapter.id}_mcq_${i}`,
      tag: `${m.year ? `[${m.year}] ` : ''}${isUrdu ? 'معروضی PYQ' : useEn ? 'PYQ Active Recall' : 'PYQ त्वरित अभ्यास'}`,
      front: resolveMcqQuestion(m, useEn),
      back: ans + (expl ? ` — ${expl}` : ''),
    });
  });

  const prio = (c: QrFlashcard) => {
    const st = state.quickRev.cardMastery[c.id];
    if (st?.status === 'revise') return 0;
    if (!st) return 1;
    return 2;
  };
  return cards.sort((a, b) => prio(a) - prio(b));
}

async function startWebRapidFireSprint(subjectId: string, chapterId: number): Promise<void> {
  stopQrSprintTimer();
  const sub = await ensureSubjectLoaded(subjectId);
  const selectedCh = sub.chapters.find((c) => c.id === chapterId) || sub.chapters[0];
  const pool: Array<McqItem & { _tag?: string }> = [];
  const seen = new Set<string>();
  const pushQ = (m: McqItem, cid: number, tag: string) => {
    const key = (m.question || '').trim().slice(0, 75);
    if (!key || seen.has(key)) return;
    seen.add(key);
    pool.push({ ...m, chapterId: cid || m.chapterId || 1, _tag: tag });
  };

  state.quickRev.mistakes
    .filter((x) => x.subjectId === subjectId)
    .slice(0, 4)
    .forEach((mk) =>
      pushQ(
        {
          id: mk.id,
          year: mk.year || '',
          question: mk.question,
          questionEn: mk.questionEn,
          options: mk.options,
          optionsEn: mk.optionsEn,
          correctIndex: mk.correctIndex,
          explanation: mk.explanation || '',
          explanationEn: mk.explanationEn,
        },
        mk.chapterId,
        'Mistake Retry',
      ),
    );
  if (selectedCh) {
    (selectedCh.expected2027?.mcqs || []).forEach((m) => pushQ(m, selectedCh.id, '2027 Expected'));
    (selectedCh.mcqs || []).forEach((m) => pushQ(m, selectedCh.id, 'Chapter PYQ'));
  }
  sub.chapters.forEach((ch) => {
    if (pool.length >= 20) return;
    (ch.mcqs || []).slice(0, 4).forEach((m) => pushQ(m, ch.id, `Ch ${ch.id}`));
  });

  const chosen = seededShuffle(pool, Date.now()).slice(0, Math.min(10, pool.length));
  state.qrSprint = {
    subjectId,
    chapterId,
    mcqs: chosen,
    idx: 0,
    answers: {},
    remainingSec: 300,
    finished: false,
  };
  state.qrSprintHandle = window.setInterval(() => {
    if (!state.qrSprint || state.qrSprint.finished) {
      stopQrSprintTimer();
      return;
    }
    state.qrSprint.remainingSec = Math.max(0, state.qrSprint.remainingSec - 1);
    const el = document.getElementById('webQrSprintTimer');
    if (el) {
      el.textContent = `⏱ ${formatTimer(state.qrSprint.remainingSec)}`;
      if (state.qrSprint.remainingSec <= 60) el.classList.add('low');
    }
    if (state.qrSprint.remainingSec <= 0) finishWebRapidFireSprint();
  }, 1000);
  renderApp();
}

function finishWebRapidFireSprint(): void {
  stopQrSprintTimer();
  const sp = state.qrSprint;
  if (!sp || sp.finished) return;
  sp.finished = true;
  let correct = 0;
  sp.mcqs.forEach((m, i) => {
    const picked = sp.answers[i];
    if (picked === m.correctIndex) {
      correct++;
      clearQuickRevMistake(`${sp.subjectId}_${m.chapterId || 1}_${hashStr(m.question.slice(0, 80))}`);
    } else if (picked !== undefined) {
      recordQuickRevMistake(sp.subjectId, m.chapterId || sp.chapterId, m);
    }
  });
  const pct = sp.mcqs.length ? Math.round((correct / sp.mcqs.length) * 100) : 0;
  state.quickRev.sprintsCompleted += 1;
  if (pct > state.quickRev.sprintBestScore) state.quickRev.sprintBestScore = pct;
  saveQuickRevState(state.quickRev);
  renderApp();
}

function renderWebQuickRevisionStudioHtml(subs: SubjectSummary[]): string {
  const qrSubSummary = subs.find((s) => s.id === state.qrSubjectId) || subs[0];
  const chSummaries = qrSubSummary?.chapterSummaries || [];
  if (chSummaries.length && !chSummaries.some((c) => c.id === state.qrChapterId)) {
    state.qrChapterId = chSummaries[0].id;
  }
  const isUrQr = state.qrSubjectId === 'urdu';
  const useEnQr = useEnglishFor(state.qrSubjectId);
  const fullSub = state.subjectCache.get(state.qrSubjectId);
  const activeCh = fullSub?.chapters.find((c) => c.id === state.qrChapterId) || fullSub?.chapters[0];
  const cards = buildWebChapterFlashcards(state.qrSubjectId, activeCh);
  if (state.qrCardIdx >= cards.length) state.qrCardIdx = 0;

  const knownCount = cards.filter((c) => state.quickRev.cardMastery[c.id]?.status === 'known').length;
  const reviseCount = cards.filter((c) => state.quickRev.cardMastery[c.id]?.status === 'revise').length;
  const mistakeCount = state.quickRev.mistakes.length;

  let bodyHtml = '';
  if (!fullSub) {
    bodyHtml = `<div style="font-size:12.4px;color:var(--muted);padding:8px 0;">${ui('Loading chapter revision data...', 'अध्याय रिवीज़न डेटा लोड हो रहा है...')}</div>`;
  } else if (state.qrMode === 'flashcards') {
    if (cards.length === 0) {
      bodyHtml = `<div style="font-size:12.4px;color:var(--muted);">${ui('No flashcards available for this chapter.', 'इस अध्याय के लिए अभी फ्लैशकार्ड उपलब्ध नहीं हैं।')}</div>`;
    } else {
      const card = cards[state.qrCardIdx] || cards[0];
      const st = state.quickRev.cardMastery[card.id];
      const statusLbl = st
        ? st.status === 'known'
          ? ui('✓ Mastered', '✓ याद है')
          : ui('↻ Revise Queue', '↻ दोहराएं')
        : ui('New Card', 'नया कार्ड');
      bodyHtml = `
        <div class="qr-stat-strip">
          <span>${ui('Card', 'कार्ड')} <strong>${state.qrCardIdx + 1}/${cards.length}</strong> · ${statusLbl}</span>
          <span>${ui('Known', 'याद')}: <strong style="color:var(--ok);">${knownCount}</strong> · ${ui('Revise', 'दोहराएं')}: <strong style="color:var(--warn);">${reviseCount}</strong></span>
        </div>
        <div class="fc-scene ${isUrQr ? 'rtl-urdu' : ''}" ${isUrQr ? 'dir="rtl" lang="ur"' : ''}>
          <div class="fc-card ${state.qrCardFlipped ? 'flipped' : ''}" id="webQrFlipCard">
            <div class="fc-face fc-front">
              <div class="fc-tag">${esc(card.tag)}</div>
              <div class="fc-body">${esc(card.front)}</div>
              <div class="fc-hint"><span>${isUrQr ? 'جواب دیکھنے کے لیے کلک کریں' : ui('Tap card to flip & reveal answer', 'उत्तर देखने के लिए कार्ड पर टैप करें')}</span><span>↻</span></div>
            </div>
            <div class="fc-face fc-back">
              <div class="fc-tag">${isUrQr ? 'درست جواب / وضاحت' : ui('Answer / Board Key', 'उत्तर / बोर्ड कुंजी')}</div>
              <div class="fc-body">${esc(card.back)}</div>
              <div class="fc-hint"><span>${isUrQr ? 'اپنی یادداشت منتخب کریں' : ui('Rate recall below for spaced repetition', 'स्पेस्ड रिवीज़न के लिए नीचे चुनें')}</span><span>✓</span></div>
            </div>
          </div>
        </div>
        <div class="fc-actions">
          <button type="button" class="btn btn-ok btn-sm" data-web-qr-rate="known" data-web-qr-card="${esc(card.id)}">✓ ${ui('Know It', 'याद हो गया')}</button>
          <button type="button" class="btn btn-warn btn-sm" data-web-qr-rate="revise" data-web-qr-card="${esc(card.id)}">↻ ${ui('Revise Again', 'फिर दोहराएं')}</button>
          <button type="button" class="btn btn-sm" data-web-qr-nav="-1">◀</button>
          <button type="button" class="btn btn-sm" data-web-qr-nav="1">▶</button>
        </div>
      `;
    }
  } else if (state.qrMode === 'rapid_sheet') {
    const facts =
      useEnQr && activeCh?.importantFactsEn?.length
        ? activeCh.importantFactsEn
        : activeCh?.importantFacts || [];
    const keyGroups =
      useEnQr && activeCh?.keyPointGroupsEn?.length
        ? activeCh.keyPointGroupsEn
        : activeCh?.keyPointGroups || [];
    const tbl = useEnQr && activeCh?.tableEn ? activeCh.tableEn : activeCh?.table;
    const expMcqs = activeCh?.expected2027?.mcqs || [];
    const expShorts = activeCh?.expected2027?.shortQuestions || [];
    const chLbl = useEnQr ? activeCh?.titleEnglish || activeCh?.titleHindi || '' : activeCh?.titleHindi || '';
    bodyHtml = `
      <div class="rapid-sheet-box ${isUrQr ? 'rtl-urdu' : ''}" ${isUrQr ? 'dir="rtl" lang="ur"' : ''}>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
          <strong>⚡ ${esc(chLbl)}</strong>
          <button type="button" class="btn btn-sm" data-open-notes-sub="${esc(state.qrSubjectId)}" data-open-notes-ch="${state.qrChapterId}">📖 ${ui('Full A4 Notes', 'पूर्ण A4 नोट्स')}</button>
        </div>
        ${facts.length ? `<h4>${isUrQr ? 'اہم فارمولے اور VVI نکات' : ui('Key Formulas, Exceptions & VVI Facts', 'मुख्य सूत्र, अपवाद और VVI तथ्य')}</h4><ul>${facts.slice(0, 7).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
        ${keyGroups.length ? `<h4>${isUrQr ? 'فوری نظرثانی خلاصہ' : ui('High-Yield Concept Summary', 'त्वरित अवधारणा सारांश')}</h4><ul>${keyGroups.slice(0, 4).map((g) => `<li><strong>${esc(g.heading)}:</strong> ${esc(g.points.slice(0, 2).join(' · '))}</li>`).join('')}</ul>` : ''}
        ${
          tbl && tbl.headers.length
            ? `<h4>${esc(tbl.title || ui('Quick Comparison Table', 'त्वरित तुलना तालिका'))}</h4>
               <div style="overflow-x:auto;">
                 <table class="rapid-sheet-table">
                   <thead><tr>${tbl.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
                   <tbody>${tbl.rows.slice(0, 4).map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
                 </table>
               </div>`
            : ''
        }
        ${
          expMcqs.length || expShorts.length
            ? `<h4>🎯 ${isUrQr ? '2027 بورڈ متوقع نکات' : ui('2027 Board Expected High-Probability Pointers', '2027 बोर्ड संभावित महत्वपूर्ण बिंदु')}</h4>
               <ul>
                 ${expMcqs
                   .slice(0, 3)
                   .map((m) => {
                     const opts = resolveMcqOptions(m, useEnQr);
                     return `<li><strong>${esc(resolveMcqQuestion(m, useEnQr))}</strong> → ${esc(opts[m.correctIndex] || '')}</li>`;
                   })
                   .join('')}
                 ${expShorts.slice(0, 2).map((s) => `<li><strong>2M:</strong> ${esc(resolveSubjQuestion(s, useEnQr))}</li>`).join('')}
               </ul>`
            : ''
        }
      </div>
    `;
  } else if (state.qrMode === 'sprint') {
    if (!state.qrSprint) {
      bodyHtml = `
        <div class="rapid-sheet-box">
          <div style="font-weight:800;font-size:13.5px;color:var(--brand-dark);margin-bottom:4px;">🔥 ${ui('10-Question Rapid-Fire Active Recall Sprint', '10-प्रश्न रैपिड-फायर एक्टिव रिकॉल स्प्रिंट')}</div>
          <div style="font-size:11.8px;color:var(--muted);margin-bottom:10px;">
            ${ui('5-minute timer · Prioritizes your Mistake Book, 2027 Expected & Chapter VVI PYQs · Auto-updates weak topic queue.', '5 मिनट टाइमर · आपकी मिस्टेक बुक, 2027 संभावित और VVI PYQ को प्राथमिकता · कमजोर टॉपिक ऑटो-अपडेट।')}
          </div>
          <div class="qr-stat-strip" style="padding-top:0;">
            <span>${ui('Sprints Done', 'पूर्ण स्प्रिंट')}: <strong>${state.quickRev.sprintsCompleted}</strong></span>
            <span>${ui('Best Accuracy', 'सर्वश्रेष्ठ सटीकता')}: <strong style="color:var(--ok);">${state.quickRev.sprintBestScore}%</strong></span>
          </div>
          <button type="button" class="btn btn-primary" style="width:100%;" id="btnWebStartQrSprint">⚡ ${ui('Start 10Q Rapid-Fire (5:00)', '10 प्रश्न रैपिड-फायर शुरू करें (5:00)')}</button>
        </div>
      `;
    } else if (state.qrSprint.finished) {
      const sp = state.qrSprint;
      let score = 0;
      sp.mcqs.forEach((m, i) => {
        if (sp.answers[i] === m.correctIndex) score++;
      });
      const total = Math.max(1, sp.mcqs.length);
      const pct = Math.round((score / total) * 100);
      bodyHtml = `
        <div class="rapid-sheet-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="font-size:14.5px;color:var(--brand-dark);">🏁 ${ui('Sprint Complete!', 'स्प्रिंट पूर्ण!')}</strong>
            <strong style="font-size:18px;color:${pct >= 70 ? 'var(--ok)' : 'var(--warn)'};">${score}/${total} (${pct}%)</strong>
          </div>
          <div style="font-size:11.8px;color:var(--muted);margin-bottom:10px;">
            ${ui('Missed questions were automatically added to your Mistake Book for targeted revision.', 'गलत हुए प्रश्न स्वतः आपकी मिस्टेक बुक में सहेज दिए गए हैं।')}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" id="btnWebStartQrSprint">↻ ${ui('New 10Q Sprint', 'नया 10Q स्प्रिंट')}</button>
            <button type="button" class="btn btn-sm" data-web-qr-tab="mistakes">📕 ${ui('Review Mistake Book', 'मिस्टेक बुक देखें')} (${state.quickRev.mistakes.length})</button>
          </div>
        </div>
      `;
    } else {
      const sp = state.qrSprint;
      const m = sp.mcqs[sp.idx];
      const isUrSp = sp.subjectId === 'urdu';
      const useEnSp = useEnglishFor(sp.subjectId);
      const opts = resolveMcqOptions(m, useEnSp);
      const labels = isUrSp ? ['الف', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
      const picked = sp.answers[sp.idx];
      const answered = picked !== undefined;
      const progPct = Math.round(((sp.idx + (answered ? 1 : 0)) / Math.max(1, sp.mcqs.length)) * 100);
      bodyHtml = `
        <div class="qr-stat-strip">
          <span><strong>Q${sp.idx + 1}/${sp.mcqs.length}</strong>${m._tag ? ` · ${esc(m._tag)}` : ''}</span>
          <span id="webQrSprintTimer" class="timer-pill ${sp.remainingSec <= 60 ? 'low' : ''}">⏱ ${formatTimer(sp.remainingSec)}</span>
        </div>
        <div class="sprint-progress-track"><div class="sprint-progress-fill" style="width:${progPct}%;"></div></div>
        <div class="${isUrSp ? 'rtl-urdu' : ''}" ${isUrSp ? 'dir="rtl" lang="ur"' : ''}>
          <div style="font-weight:700;font-size:13.8px;margin-bottom:8px;">${esc(resolveMcqQuestion(m, useEnSp))}</div>
          <div class="opt-grid">
            ${opts
              .map((opt, oi) => {
                let cls = 'opt-choice';
                let mark = '';
                if (answered) {
                  if (oi === m.correctIndex) {
                    cls += ' correct';
                    mark = ' ✓';
                  } else if (oi === picked) {
                    cls += ' wrong';
                    mark = ' ✗';
                  }
                }
                return `<button type="button" class="${cls}" data-web-qr-sprint-opt="${oi}" ${answered ? 'disabled' : ''}><strong>(${labels[oi] || oi})</strong><span>${esc(opt)}${mark}</span></button>`;
              })
              .join('')}
          </div>
          ${
            answered
              ? `<div class="explain-box"><strong>${isUrSp ? 'درست جواب:' : ui('Correct:', 'सही उत्तर:')} (${labels[m.correctIndex] || 'A'}) ${esc(opts[m.correctIndex] || '')}</strong>${resolveMcqExplanation(m, useEnSp) ? ` — ${esc(resolveMcqExplanation(m, useEnSp))}` : ''}</div>`
              : ''
          }
        </div>
        <div style="display:flex;justify-content:space-between;gap:8px;margin-top:10px;">
          <button type="button" class="btn btn-sm" id="btnWebCancelQrSprint">${ui('End Sprint', 'समाप्त करें')}</button>
          ${answered ? `<button type="button" class="btn btn-primary btn-sm" id="btnWebNextQrSprint">${sp.idx + 1 < sp.mcqs.length ? ui('Next Question →', 'अगला प्रश्न →') : ui('View Result →', 'परिणाम देखें →')}</button>` : ''}
        </div>
      `;
    }
  } else {
    const tbl = useEnQr && activeCh?.tableEn ? activeCh.tableEn : activeCh?.table;
    const drillRows =
      tbl && tbl.rows.length
        ? tbl.rows.slice(0, 4).map((r, ri) => ({
            id: `tbl_${state.qrSubjectId}_${state.qrChapterId}_${ri}`,
            prompt: `${tbl.headers[0] || ui('Topic', 'विषय')}: ${r[0] || ''}`,
            answer: tbl.headers
              .slice(1)
              .map((h, hi) => `${h}: ${r[hi + 1] || ''}`)
              .join(' | '),
          }))
        : ((useEnQr && activeCh?.importantFactsEn?.length ? activeCh.importantFactsEn : activeCh?.importantFacts) || [])
            .slice(0, 4)
            .map((f, fi) => ({
              id: `fact_${state.qrSubjectId}_${state.qrChapterId}_${fi}`,
              prompt: ui(`Recall Key Formula / Board Fact #${fi + 1}`, `मुख्य सूत्र / बोर्ड तथ्य #${fi + 1} याद करें`),
              answer: f,
            }));

    bodyHtml = `
      <div style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong style="font-size:12.6px;color:var(--brand-dark);">📕 ${ui('Mistake Book Auto-Queue', 'मिस्टेक बुक ऑटो-क्यू')} (${mistakeCount})</strong>
          ${mistakeCount > 0 ? `<button type="button" class="btn btn-sm" id="btnWebClearAllMistakes">${ui('Clear All', 'सभी साफ करें')}</button>` : ''}
        </div>
        ${
          mistakeCount === 0
            ? `<div style="font-size:11.8px;color:var(--muted);">${ui('No mistakes logged yet! Wrong MCQs from CBT Tests or Rapid-Fire Sprints appear here automatically.', 'अभी कोई गलती दर्ज नहीं है! CBT या रैपिड-फायर में गलत हुए MCQ यहाँ स्वतः जुड़ते हैं।')}</div>`
            : state.quickRev.mistakes
                .slice(0, 6)
                .map((mk) => {
                  const isUrM = mk.subjectId === 'urdu';
                  const useEnM = useEnglishFor(mk.subjectId);
                  const opts = useEnM && mk.optionsEn?.length ? mk.optionsEn : mk.options;
                  const qTxt = useEnM && mk.questionEn ? mk.questionEn : mk.question;
                  const eTxt = useEnM && mk.explanationEn ? mk.explanationEn : mk.explanation || '';
                  const rev = !!state.qrDrillRevealed[mk.id];
                  return `
                    <div class="drill-item ${isUrM ? 'rtl-urdu' : ''}" ${isUrM ? 'dir="rtl" lang="ur"' : ''}>
                      <div style="font-weight:700;font-size:12.6px;">${esc(qTxt)}</div>
                      ${rev ? `<div class="drill-ans"><strong>✓ ${esc(opts[mk.correctIndex] || '')}</strong>${eTxt ? ` — ${esc(eTxt)}` : ''}</div>` : ''}
                      <div style="display:flex;gap:6px;margin-top:6px;direction:ltr;">
                        <button type="button" class="btn btn-sm" data-web-qr-reveal="${esc(mk.id)}">${rev ? ui('Hide', 'छुपाएं') : ui('Reveal Answer', 'उत्तर देखें')}</button>
                        <button type="button" class="btn btn-ok btn-sm" data-web-qr-master="${esc(mk.id)}">✓ ${ui('Mastered', 'याद हो गया')}</button>
                      </div>
                    </div>
                  `;
                })
                .join('')
        }
      </div>
      <div>
        <strong style="font-size:12.6px;color:var(--brand-dark);display:block;margin-bottom:6px;">🧪 ${ui('Formula & Table Active-Recall Drill', 'सूत्र एवं तालिका एक्टिव-रिकॉल अभ्यास')}</strong>
        ${drillRows
          .map((dr) => {
            const rev = !!state.qrDrillRevealed[dr.id];
            return `
              <div class="drill-item ${isUrQr ? 'rtl-urdu' : ''}" ${isUrQr ? 'dir="rtl" lang="ur"' : ''}>
                <div style="font-weight:700;font-size:12.4px;">${esc(dr.prompt)}</div>
                ${rev ? `<div class="drill-ans">${esc(dr.answer)}</div>` : ''}
                <div style="margin-top:6px;direction:ltr;">
                  <button type="button" class="btn btn-sm" data-web-qr-reveal="${esc(dr.id)}">${rev ? ui('Hide Key', 'छुपाएं') : ui('Check Answer', 'उत्तर जांचें')}</button>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  return `
    <div class="qr-tabs" role="tablist">
      <button type="button" class="qr-tab-btn ${state.qrMode === 'flashcards' ? 'active' : ''}" data-web-qr-tab="flashcards">🃏 ${ui('Flashcards', 'फ्लैशकार्ड')}</button>
      <button type="button" class="qr-tab-btn ${state.qrMode === 'rapid_sheet' ? 'active' : ''}" data-web-qr-tab="rapid_sheet">⚡ ${ui('5-Min Sheet', '5-मिनट शीट')}</button>
      <button type="button" class="qr-tab-btn ${state.qrMode === 'sprint' ? 'active' : ''}" data-web-qr-tab="sprint">🔥 ${ui('10-Q Sprint', '10-Q स्प्रिंट')}</button>
      <button type="button" class="qr-tab-btn ${state.qrMode === 'mistakes' ? 'active' : ''}" data-web-qr-tab="mistakes">📕 ${ui('Mistakes', 'मिस्टेक बुक')} (${mistakeCount})</button>
    </div>
    <div class="qr-controls-row">
      <select id="webQrSubSel">
        ${subs.map((s) => `<option value="${esc(s.id)}" ${s.id === state.qrSubjectId ? 'selected' : ''}>${esc(formatSubjectOptionLabel(s))}</option>`).join('')}
      </select>
      <select id="webQrChSel">
        ${chSummaries
          .map(
            (ch) =>
              `<option value="${ch.id}" ${ch.id === state.qrChapterId ? 'selected' : ''}>${
                isUrQr
                  ? `سبق ${ch.id}: ${esc(ch.titleHindi)}`
                  : `Ch ${ch.id}. ${esc(useEnQr ? ch.titleEnglish || ch.titleHindi : ch.titleHindi)}`
              }</option>`,
          )
          .join('')}
      </select>
    </div>
    ${bodyHtml}
  `;
}

function renderDashboardTabHtml(): string {
  const subs = getVisibleSubjects();
  if ((!state.builderSubjectId || !isSubjectEnabled(state.builderSubjectId)) && subs[0]) {
    state.builderSubjectId = subs[0].id;
    state.builderSelectedChapters.clear();
  }
  if ((!state.qrSubjectId || !isSubjectEnabled(state.qrSubjectId)) && subs[0]) {
    state.qrSubjectId = subs[0].id;
  }
  if ((!state.boardSubId || !isSubjectEnabled(state.boardSubId)) && subs[0]) {
    state.boardSubId = subs[0].id;
  }
  const builderSub = subs.find((s) => s.id === state.builderSubjectId) || subs[0];
  const qrSub = subs.find((s) => s.id === state.qrSubjectId) || subs[0];
  const boardSub = subs.find((s) => s.id === state.boardSubId) || subs[0];
  const kpi = computeDashboardStats();
  const weakList = computeWeakChapters().filter((w) => isSubjectEnabled(w.subjectId));
  const resumable = state.analytics.resumableTest;
  const isUrBuilder = state.builderSubjectId === 'urdu';
  const useEnBuilder = useEnglishFor(state.builderSubjectId);
  const activeSubCount = subs.length;

  const qrChList = qrSub?.chapterSummaries || [];
  if (qrChList.length && !qrChList.some((c) => c.id === state.qrChapterId)) {
    state.qrChapterId = qrChList[0].id;
  }
  const isUrQr = state.qrSubjectId === 'urdu';
  const useEnQr = useEnglishFor(state.qrSubjectId);
  const mistakeCount = state.quickRev.mistakes.length;

  const bp = getBoardBlueprint(boardSub?.id || 'biology');
  const years = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018];
  const selectedYear = Number(state.boardModelYear || 2026);
  const selectedModelPaperId = `bseb-${boardSub?.id || 'biology'}-${selectedYear}`;

  let html = `<div class="portal-wrap">`;

  // 1. Compact 4-Metric Top Summary Strip
  html += `
    <div class="kpi-strip-4">
      <div class="kpi-tile">
        <div class="kpi-tile-val brand">${kpi.totalTests > 0 ? `${kpi.avgAccuracy}%` : '0%'}</div>
        <div class="kpi-tile-lbl">${ui('Accuracy', 'सटीकता')}</div>
      </div>
      <div class="kpi-tile">
        <div class="kpi-tile-val">${kpi.totalTests}</div>
        <div class="kpi-tile-lbl">${ui('Tests Taken', 'दिए गए टेस्ट')}</div>
      </div>
      <div class="kpi-tile">
        <div class="kpi-tile-val">${kpi.masteredQ}</div>
        <div class="kpi-tile-lbl">${ui('Solved', 'हल प्रश्न')}</div>
      </div>
      <div class="kpi-tile">
        <div class="kpi-tile-val">${kpi.streak}d</div>
        <div class="kpi-tile-lbl">${ui('Streak', 'स्ट्रीक')}</div>
      </div>
    </div>
  `;

  // Compact Resume Active Test Banner (only when an unfinished test exists)
  if (resumable && !resumable.submitted) {
    const savedAns =
      Object.keys(resumable.mcqAnswers).length +
      Object.keys(resumable.shortScores).length +
      Object.keys(resumable.longScores).length;
    const minsLeft = Math.max(1, Math.ceil(resumable.remainingSec / 60));
    html += `
      <div class="resume-banner">
        <div>
          <div style="font-weight:800;font-size:13px;color:var(--brand-dark);">${ui('Resume Active Test:', 'जारी रखें:')} ${esc(resumable.title)}</div>
          <div style="font-size:11.2px;color:var(--muted);margin-top:2px;">${esc(resumable.subjectHindi)} · ${savedAns} ${ui('saved', 'सहेजे')} · ${minsLeft} ${ui('min left', 'मिनट शेष')}</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn btn-primary btn-sm" data-dash-act="resume-test">▶ ${ui('Resume', 'जारी रखें')}</button>
          <button type="button" class="btn btn-sm" data-dash-act="discard-resume">✕</button>
        </div>
      </div>
    `;
  }

  // 2. Clean 3-Tab Segmented Switcher
  html += `
    <div class="dash-seg-tabs" role="tablist">
      <button type="button" class="dash-seg-tab ${state.dashTab === 'revision' ? 'active' : ''}" data-dash-tab="revision">⚡ ${ui('Quick Revision', 'क्विक रिवीज़न')}</button>
      <button type="button" class="dash-seg-tab ${state.dashTab === 'board' ? 'active' : ''}" data-dash-tab="board">🎯 ${ui('BSEB Board Sets', 'बोर्ड सेट्स')}</button>
      <button type="button" class="dash-seg-tab ${state.dashTab === 'custom' ? 'active' : ''}" data-dash-tab="custom">📊 ${ui('Custom & Mastery', 'कस्टम और प्रगति')}</button>
    </div>
  `;

  if (state.dashTab === 'revision') {
    // TAB 1: QUICK REVISION
    html += `
      <div class="panel-card">
        <div class="qr-controls-row" style="margin-bottom:10px;">
          <select id="webQrSubSel" aria-label="${ui('Revision Subject', 'रिवीज़न विषय')}">
            ${subs.map((s) => `<option value="${esc(s.id)}" ${s.id === state.qrSubjectId ? 'selected' : ''}>${esc(formatSubjectOptionLabel(s))}</option>`).join('')}
          </select>
          <select id="webQrChSel" aria-label="${ui('Revision Chapter', 'रिवीज़न अध्याय')}">
            ${qrChList
              .map(
                (ch) =>
                  `<option value="${ch.id}" ${ch.id === state.qrChapterId ? 'selected' : ''}>${
                    isUrQr
                      ? `سبق ${ch.id}: ${esc(ch.titleHindi)}`
                      : `Ch ${ch.id}. ${esc(useEnQr ? ch.titleEnglish || ch.titleHindi : ch.titleHindi)}`
                  }</option>`,
              )
              .join('')}
          </select>
        </div>
        <div class="qr-launcher-grid">
          <button type="button" class="qr-launch-card" data-open-qr="flashcards">
            <span class="qr-launch-icon">🃏</span>
            <span class="qr-launch-title">${ui('3D Flashcards', '3D फ्लैशकार्ड')}</span>
            <span class="qr-launch-sub">${ui('Spaced repetition active recall cards', 'स्पेस्ड रिवीज़न कार्ड')}</span>
          </button>
          <button type="button" class="qr-launch-card" data-open-qr="rapid_sheet">
            <span class="qr-launch-icon">⚡</span>
            <span class="qr-launch-title">${ui('5-Min Rapid Sheet', '5-मिनट रैपिड शीट')}</span>
            <span class="qr-launch-sub">${ui('Formulas, tables & 2027 key pointers', 'मुख्य सूत्र, तालिका और 2027 तथ्य')}</span>
          </button>
          <button type="button" class="qr-launch-card" data-open-qr="sprint">
            <span class="qr-launch-icon">🔥</span>
            <span class="qr-launch-title">${ui('10-Q Sprint', '10-प्रश्न स्प्रिंट')}</span>
            <span class="qr-launch-sub">${ui('5-min timed high-yield MCQ recall', '5 मिनट त्वरित MCQ अभ्यास')}</span>
          </button>
          <button type="button" class="qr-launch-card" data-open-qr="mistakes">
            <span class="qr-launch-icon">📕</span>
            <span class="qr-launch-title">${ui('Mistake Book', 'मिस्टेक बुक')} (${mistakeCount})</span>
            <span class="qr-launch-sub">${ui('Auto-saved wrong MCQs & drills', 'गलत प्रश्नों का ऑटो-पुनरावलोकन')}</span>
          </button>
        </div>
      </div>
    `;
  } else if (state.dashTab === 'board') {
    // TAB 2: BSEB BOARD SETS
    html += `
      <div class="panel-card">
        <div class="qr-controls-row" style="margin-bottom:8px;">
          <select id="dashBoardSubject" aria-label="${ui('Board Subject', 'बोर्ड विषय')}">
            ${subs.map((s) => `<option value="${esc(s.id)}" ${s.id === boardSub?.id ? 'selected' : ''}>${esc(formatSubjectOptionLabel(s))}</option>`).join('')}
          </select>
          <select id="dashBoardYearSel" aria-label="${ui('Model Paper Year', 'मॉडल पेपर वर्ष')}">
            ${years.map((y) => `<option value="${y}" ${selectedYear === y ? 'selected' : ''}>BSEB Official Model ${y}</option>`).join('')}
          </select>
        </div>
        <div class="blueprint-bar">
          <span>📋 ${bp.totalMarks}M Official Pattern · 3h 15m (195m)</span>
          <span>MCQs: ${bp.mcqCap}/${bp.mcqTotal}</span>
          <span>2M: ${bp.shortCap}/${bp.shortTotal}</span>
          <span>5M: ${bp.longCap}/${bp.longTotal}</span>
        </div>
        <div class="board-sets-grid" style="margin-bottom:0;">
          <div class="board-set-card">
            <div>
              <div class="board-set-title">${ui(`Official Model Paper (${selectedYear})`, `आधिकारिक मॉडल पेपर (${selectedYear})`)}</div>
              <div class="board-set-meta">${ui(`Full ${bp.mcqTotal} MCQs (attempt ${bp.mcqCap}) · ${bp.shortTotal} Short · ${bp.longTotal} Long`, `पूर्ण ${bp.mcqTotal} MCQ (${bp.mcqCap} हल) · ${bp.shortTotal} लघु · ${bp.longTotal} दीर्घ`)}</div>
            </div>
            <div class="board-set-actions">
              <button type="button" class="btn btn-primary btn-sm" data-dash-act="launch-official-latest" data-paper-id="${esc(selectedModelPaperId)}">▶ ${ui(`Start ${selectedYear} Set`, `${selectedYear} सेट शुरू करें`)}</button>
              <button type="button" class="btn btn-sm" data-dash-act="browse-official-sets">${ui('All 2018–2026', 'सभी वर्ष')}</button>
            </div>
          </div>
          <div class="board-set-card">
            <div>
              <div class="board-set-title">${ui('2027 Expected Full-Length Board Set', '2027 संभावित पूर्ण-लंबाई बोर्ड सेट')}</div>
              <div class="board-set-meta">${ui(`Exact ${bp.totalMarks}-mark 2027 prediction paper (${bp.mcqTotal} MCQs · ${bp.shortTotal} 2M · ${bp.longTotal} 5M)`, `सटीक ${bp.totalMarks} अंक 2027 संभावित पेपर (${bp.mcqTotal} MCQ · ${bp.shortTotal} लघु · ${bp.longTotal} दीर्घ)`)}</div>
            </div>
            <div class="board-set-actions">
              <button type="button" class="btn btn-primary btn-sm" data-dash-act="launch-expected-2027" data-sub="${esc(boardSub?.id || 'biology')}">🎯 ${ui('Start 2027 Full Set', '2027 फुल सेट शुरू करें')}</button>
              <button type="button" class="btn btn-sm" data-open-notes-sub="${esc(boardSub?.id || 'biology')}" data-open-notes-ch="1">📖 ${ui('Notes', 'नोट्स')}</button>
            </div>
          </div>
          <div class="board-set-card">
            <div>
              <div class="board-set-title">${ui('Chapter PYQ Bank (2011–2026)', 'अध्याय PYQ बैंक (2011–2026)')}</div>
              <div class="board-set-meta">${ui('Repeated high-frequency VVI PYQs & unique NCERT board questions', 'बार-बार पूछे गए VVI PYQ और अद्वितीय NCERT प्रश्न')}</div>
            </div>
            <div class="board-set-actions">
              <button type="button" class="btn btn-primary btn-sm" data-dash-act="launch-pyq-vvi" data-sub="${esc(boardSub?.id || 'biology')}">⚡ ${ui('Repeated VVI', 'दोहराए VVI')}</button>
              <button type="button" class="btn btn-sm" data-dash-act="launch-pyq-unique" data-sub="${esc(boardSub?.id || 'biology')}">${ui('Unique PYQs', 'यूनिक PYQ')}</button>
            </div>
          </div>
        </div>
      </div>
    `;
  } else {
    // TAB 3: CUSTOM & MASTERY
    const allBuilderChs = builderSub?.chapterSummaries || [];
    const qTerm = state.builderChapterSearch.trim().toLowerCase();
    const filteredChs = allBuilderChs.filter(
      (ch) =>
        !qTerm ||
        ch.titleHindi.toLowerCase().includes(qTerm) ||
        ch.titleEnglish.toLowerCase().includes(qTerm) ||
        String(ch.id).includes(qTerm),
    );
    const builderBp = getBoardBlueprint(state.builderSubjectId);

    html += `
      <button type="button" class="collapsible-trigger" id="btnToggleCustomBuilder" aria-expanded="${state.builderExpanded ? 'true' : 'false'}">
        <span>🛠️ ${ui('Custom Mock Test Builder', 'कस्टम मॉक टेस्ट बिल्डर')}</span>
        <span style="font-size:11.5px;color:var(--brand);">${state.builderExpanded ? ui('▲ Hide', '▲ बंद करें') : ui('▼ Configure Test', '▼ सेटिंग खोलें')}</span>
      </button>
    `;

    if (state.builderExpanded) {
      html += `
        <div class="panel-card">
          <div class="builder-stack">
            <div class="field">
              <label>${ui('Subject', 'विषय')} (${activeSubCount} ${ui('Active', 'सक्रिय')})</label>
              <select id="dashSubSel">
                ${subs.map((s) => `<option value="${esc(s.id)}" ${s.id === state.builderSubjectId ? 'selected' : ''}>${esc(formatSubjectOptionLabel(s))}</option>`).join('')}
              </select>
            </div>

            <div class="builder-stack-2col">
              <div class="field">
                <label>${ui('Difficulty Filter', 'कठिनाई स्तर')}</label>
                <div class="seg-group">
                  <button type="button" class="seg-btn ${state.builderDifficulty === 'board' ? 'active' : ''}" data-diff="board">${ui('Board', 'बोर्ड')}</button>
                  <button type="button" class="seg-btn ${state.builderDifficulty === 'ncert' ? 'active' : ''}" data-diff="ncert">NCERT</button>
                  <button type="button" class="seg-btn ${state.builderDifficulty === 'vvi' ? 'active' : ''}" data-diff="vvi">VVI</button>
                </div>
              </div>

              <div class="field">
                <label>${ui('Practice Mode', 'अभ्यास मोड')}</label>
                <div class="seg-group">
                  <button type="button" class="seg-btn ${state.builderPracticeMode === 'timed' ? 'active' : ''}" data-pmode="timed">${ui('Timed Exam', 'टाइम्ड परीक्षा')}</button>
                  <button type="button" class="seg-btn ${state.builderPracticeMode === 'instant' ? 'active' : ''}" data-pmode="instant">${ui('Instant Check', 'तुरंत उत्तर')}</button>
                </div>
              </div>
            </div>

            <div class="field">
              <label>${isUrBuilder ? 'اسباق منتخب کریں (خالی = پورا نصاب)' : `${ui('Chapters', 'अध्याय')} (${state.builderSelectedChapters.size === 0 ? ui('Full Syllabus', 'पूर्ण पाठ्यक्रम') : `${state.builderSelectedChapters.size} ${ui('Selected', 'चयनित')}`})`}</label>
              <div class="ch-toolbar">
                <input type="text" id="dashChSearch" style="flex:1 1 140px;border:1px solid var(--border);border-radius:7px;padding:6px 9px;font-size:12px;background:var(--card);color:var(--ink);font-family:inherit;" placeholder="${isUrBuilder ? 'سبق تلاش کریں...' : ui('Search chapters...', 'अध्याय खोजें...')}" value="${esc(state.builderChapterSearch)}" />
                <button type="button" class="btn btn-sm" data-dash-act="ch-select-all">${ui('All', 'सभी')}</button>
                <button type="button" class="btn btn-sm" data-dash-act="ch-select-weak">${ui('Weak', 'कमजोर')}</button>
                <button type="button" class="btn btn-sm" data-dash-act="ch-clear">${ui('Clear', 'साफ')}</button>
              </div>
              <div class="chapter-chip-grid ${isUrBuilder ? 'rtl-urdu' : ''}" ${isUrBuilder ? 'dir="rtl" lang="ur"' : ''}>
                ${filteredChs
                  .map((ch) => {
                    const isSel = state.builderSelectedChapters.has(ch.id);
                    const lbl = isUrBuilder
                      ? `سبق ${ch.id}: ${esc(ch.titleHindi)}`
                      : `Ch ${ch.id}: ${esc(useEnBuilder ? ch.titleEnglish || ch.titleHindi : ch.titleHindi)}`;
                    return `<button type="button" class="ch-chip ${isSel ? 'selected' : ''}" data-dash-ch-chip="${ch.id}">${lbl}</button>`;
                  })
                  .join('')}
              </div>
            </div>

            <div class="slider-block">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                <span style="font-size:11.4px;font-weight:700;color:var(--muted);">${ui('One-Tap Official Blueprint:', 'एक-टैप आधिकारिक पैटर्न:')}</span>
                <button type="button" class="btn btn-sm" data-dash-act="apply-board-preset">📋 ${builderBp.totalMarks}M (${builderBp.mcqTotal} MCQ · ${builderBp.shortTotal} 2M · ${builderBp.longTotal} 5M · 195m)</button>
              </div>
              <div class="studio-lbl"><span>${ui('Objective MCQs', 'वस्तुनिष्ठ प्रश्न')}</span><strong style="color:var(--brand);" id="dashMcqVal">${state.builderMcqCount} MCQs</strong></div>
              <div class="quick-num-row">
                ${[15, 35, 50, 70, 100]
                  .map(
                    (n) =>
                      `<button type="button" class="quick-num-btn ${state.builderMcqCount === n ? 'active' : ''}" data-quick-mcq="${n}">${n}</button>`,
                  )
                  .join('')}
              </div>
              <div class="slider-row">
                <input type="range" id="dashMcqRange" min="0" max="100" step="5" value="${state.builderMcqCount}" />
              </div>
              <div class="builder-stack-2col" style="margin-top:8px;">
                <div>
                  <div class="studio-lbl"><span>${ui('2M Short', '2M लघु')}</span><strong style="color:var(--brand);" id="dashShortVal">${state.builderShortCount}</strong></div>
                  <div class="slider-row"><input type="range" id="dashShortRange" min="0" max="30" step="1" value="${state.builderShortCount}" /></div>
                </div>
                <div>
                  <div class="studio-lbl"><span>${ui('5M Long', '5M दीर्घ')}</span><strong style="color:var(--brand);" id="dashLongVal">${state.builderLongCount}</strong></div>
                  <div class="slider-row"><input type="range" id="dashLongRange" min="0" max="10" step="1" value="${state.builderLongCount}" /></div>
                </div>
              </div>
              <div style="margin-top:8px;">
                <div class="studio-lbl"><span>${ui('Timer (Min)', 'अवधि (मिनट)')}</span><strong style="color:var(--brand);" id="dashTimerVal">${state.builderDurationMin} min</strong></div>
                <div class="slider-row"><input type="range" id="dashTimerRange" min="10" max="195" step="5" value="${state.builderDurationMin}" /></div>
              </div>
            </div>

            <div class="builder-cta-row">
              <button type="button" class="btn btn-primary" data-dash-act="start-custom-test">🚀 ${ui('Start Custom Test', 'कस्टम टेस्ट शुरू करें')}</button>
              <button type="button" class="btn btn-ok" data-dash-act="export-custom-pdf">📄 ${ui('Print A4 Question Paper', 'A4 प्रश्न-पत्र प्रिंट करें')}</button>
            </div>
          </div>
        </div>
      `;
    }

    // Compact 2-Column Subject Mastery Grid
    html += `
      <div class="section-bar" style="margin-top:4px;">
        <h2>${ui('Subject Mastery', 'विषय-वार प्रगति')}</h2>
        <span style="font-size:11.2px;color:var(--muted);">${activeSubCount} ${ui('Active', 'सक्रिय')}</span>
      </div>
      <div class="mastery-grid-2">
    `;
    subs.forEach((s) => {
      const st = state.analytics.subjectStats[s.id] || { attempts: 0, avgPct: 0 };
      const pct = st.attempts > 0 ? Math.round(st.avgPct) : 0;
      const cls = pct >= 75 ? 'high' : pct >= 45 ? 'mid' : st.attempts > 0 ? 'low' : '';
      const doneCh = getSubjectMasteredChaptersCount(s.id);
      const totalCh = s.chapterSummaries.length;
      html += `
        <div class="mastery-tile">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong style="font-size:12.6px;line-height:1.25;">${esc(formatSubjectOptionLabel(s))}</strong>
            <strong style="font-size:12px;color:var(--brand);font-variant-numeric:tabular-nums;">${st.attempts > 0 ? `${pct}%` : ui('Ready', 'तैयार')}</strong>
          </div>
          <div class="bar-track"><div class="bar-fill ${cls}" style="width:${st.attempts > 0 ? Math.max(8, pct) : 0}%;"></div></div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
            <span style="font-size:10.8px;color:var(--muted);">${doneCh}/${totalCh} Ch · ${st.attempts}T</span>
            <div style="display:flex;gap:4px;">
              <button type="button" class="btn btn-sm" data-open-notes-sub="${esc(s.id)}" data-open-notes-ch="1">📖</button>
              <button type="button" class="btn btn-sm btn-primary" data-quick-model-sub="${esc(s.id)}">▶</button>
            </div>
          </div>
        </div>
      `;
    });
    html += `</div>`;

    // Bookmarked Chapters (compact)
    const visibleBookmarks = state.bookmarks.filter((bm) => isSubjectEnabled(bm.subjectId));
    if (visibleBookmarks.length > 0) {
      html += `
        <div class="section-bar">
          <h2>🔖 ${ui('Bookmarked Chapters', 'बुकमार्क अध्याय')} (${visibleBookmarks.length})</h2>
        </div>
        <div class="panel-card">
          ${visibleBookmarks
            .slice(0, 6)
            .map((bm) => {
              const isUrBm = bm.subjectId === 'urdu';
              return `
              <div class="weak-row">
                <div ${isUrBm ? 'class="rtl-urdu" dir="rtl" lang="ur" style="flex:1;"' : ''}>
                  <div style="font-weight:700;font-size:12.4px;">${isUrBm ? `${esc(bm.subjectHindi)} · سبق ${bm.chapterId}: ${esc(bm.chapterTitle)}` : `${esc(bm.subjectHindi)} · Ch ${bm.chapterId}: ${esc(bm.chapterTitle)}`}</div>
                </div>
                <div style="display:flex;gap:5px;">
                  <button type="button" class="btn btn-sm" data-open-notes-sub="${esc(bm.subjectId)}" data-open-notes-ch="${bm.chapterId}">📄</button>
                  <button type="button" class="btn btn-sm btn-primary" data-practice-sub="${esc(bm.subjectId)}" data-practice-ch="${bm.chapterId}">▶</button>
                  <button type="button" class="btn btn-sm" data-remove-bm-sub="${esc(bm.subjectId)}" data-remove-bm-ch="${bm.chapterId}">✕</button>
                </div>
              </div>
            `;
            })
            .join('')}
        </div>
      `;
    }

    // Weak Chapters Radar (compact)
    if (weakList.length > 0) {
      html += `
        <div class="section-bar">
          <h2>🎯 ${ui('Priority Chapters', 'प्राथमिकता अध्याय')}</h2>
        </div>
        <div class="panel-card">
          ${weakList
            .slice(0, 5)
            .map(
              (w) => `
              <div class="weak-row">
                <div>
                  <div style="font-weight:700;font-size:12.4px;">${esc(w.subjectHindi)} · Ch ${w.chapterId}: ${esc(w.chapterTitle)}</div>
                  <div style="font-size:11px;color:var(--muted);">
                    ${w.accuracy !== null ? `${ui('Accuracy:', 'सटीकता:')} <strong style="color:var(--danger);">${w.accuracy}%</strong>` : `${ui('High-Yield', 'महत्वपूर्ण')} ${w.marksRange ? `· ${esc(w.marksRange)}` : ''}`}
                  </div>
                </div>
                <div style="display:flex;gap:5px;">
                  <button type="button" class="btn btn-sm" data-open-notes-sub="${esc(w.subjectId)}" data-open-notes-ch="${w.chapterId}">📄</button>
                  <button type="button" class="btn btn-sm btn-primary" data-practice-sub="${esc(w.subjectId)}" data-practice-ch="${w.chapterId}">⚡</button>
                </div>
              </div>
            `,
            )
            .join('')}
        </div>
      `;
    }

    // Recent Test History (compact)
    if (state.analytics.history.length > 0) {
      html += `
        <div class="section-bar">
          <h2>🕒 ${ui('Recent Tests', 'हालिया टेस्ट')}</h2>
        </div>
        <div class="panel-card" style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:11.8px;">
            <thead>
              <tr style="border-bottom:1px solid var(--border);color:var(--muted);text-align:left;">
                <th style="padding:5px;">${ui('Test', 'टेस्ट')}</th>
                <th style="padding:5px;">MCQ</th>
                <th style="padding:5px;">${ui('Score', 'अंक')}</th>
                <th style="padding:5px;">${ui('Date', 'दिनांक')}</th>
              </tr>
            </thead>
            <tbody>
              ${state.analytics.history
                .slice(0, 6)
                .map(
                  (h) => `
                  <tr style="border-bottom:1px solid var(--border);">
                    <td style="padding:5px;"><strong>${esc(h.title)}</strong></td>
                    <td style="padding:5px;">${h.mcqEarned}/${h.mcqMax}</td>
                    <td style="padding:5px;"><strong>${h.percentage}%</strong></td>
                    <td style="padding:5px;">${esc(h.date)}</td>
                  </tr>
                `,
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `;
    }
  }

  // Quick Revision Modal Sheet (opened cleanly from any Quick Revision launcher card)
  if (state.qrModalOpen) {
    html += `
      <div class="qr-modal-overlay" id="qrModalOverlay">
        <div class="qr-modal-sheet" role="dialog" aria-label="${ui('Quick Revision Studio', 'क्विक रिवीज़न स्टूडियो')}">
          <div class="qr-modal-head">
            <strong style="font-size:13.8px;color:var(--brand-dark);">⚡ ${ui('Quick Revision Studio', 'क्विक रिवीज़न स्टूडियो')}</strong>
            <button type="button" class="btn btn-sm" id="btnCloseQrModal">✕ ${ui('Close', 'बंद करें')}</button>
          </div>
          <div class="qr-modal-body">
            ${renderWebQuickRevisionStudioHtml(subs)}
          </div>
        </div>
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
  const seenS = new Set<string>();
  const seenL = new Set<string>();

  const pushMcq = (
    m: McqItem,
    cid?: number,
    ctitle?: string,
    srcTag?: string,
    diffTag?: string,
  ) => {
    const key = (m.question || '').trim().toLowerCase().slice(0, 80);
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

  const pushShort = (s: SubjectiveItem, cid?: number, ctitle?: string) => {
    const key = (s.question || '').trim().toLowerCase().slice(0, 80);
    if (!key || seenS.has(key)) return;
    seenS.add(key);
    const resolvedCid = cid || s.chapterId || 1;
    allShorts.push({ ...s, chapterId: resolvedCid, chapterTitle: ctitle || chMap[resolvedCid] || '', marks: 2 });
  };

  const pushLong = (l: SubjectiveItem, cid?: number, ctitle?: string) => {
    const key = (l.question || '').trim().toLowerCase().slice(0, 80);
    if (!key || seenL.has(key)) return;
    seenL.add(key);
    const resolvedCid = cid || l.chapterId || 1;
    allLongs.push({ ...l, chapterId: resolvedCid, chapterTitle: ctitle || chMap[resolvedCid] || '', marks: 5 });
  };

  (extra.mcqs || []).forEach((m) => {
    if (chapterIds.length === 0 || (m.chapterId && chapterIds.includes(m.chapterId))) {
      pushMcq(m, m.chapterId, m.chapterId ? chMap[m.chapterId] : undefined, m.source, m.difficulty);
    }
  });
  (extra.shortQuestions || []).forEach((s) => {
    if (chapterIds.length === 0 || (s.chapterId && chapterIds.includes(s.chapterId))) {
      pushShort(s, s.chapterId, s.chapterId ? chMap[s.chapterId] : '');
    }
  });
  (extra.longQuestions || []).forEach((l) => {
    if (chapterIds.length === 0 || (l.chapterId && chapterIds.includes(l.chapterId))) {
      pushLong(l, l.chapterId, l.chapterId ? chMap[l.chapterId] : '');
    }
  });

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
    (ch.expected2027?.mcqs || []).forEach((m) => {
      pushMcq(m, ch.id, ch.titleHindi, 'expected2027', 'vvi');
    });
    (ch.shortQuestions || []).forEach((s) => pushShort(s, ch.id, ch.titleHindi));
    (ch.expected2027?.shortQuestions || []).forEach((s) => pushShort(s, ch.id, ch.titleHindi));
    (ch.longQuestions || []).forEach((l) => pushLong(l, ch.id, ch.titleHindi));
    (ch.expected2027?.longQuestions || []).forEach((l) => pushLong(l, ch.id, ch.titleHindi));
  });

  const pick = <T,>(arr: T[], limit: number, salt: number): T[] => {
    if (limit <= 0 || arr.length === 0) return [];
    const list = seededShuffle(arr, (seedVal ?? Date.now()) + salt);
    return list.slice(0, Math.min(limit, list.length));
  };

  let mcqs: McqItem[];
  if (difficultyFilter === 'ncert' || difficultyFilter === 'vvi') {
    const primary = allMcqs.filter((m) => m._difficulty === difficultyFilter || m._source === difficultyFilter);
    const secondary = allMcqs.filter((m) => !(m._difficulty === difficultyFilter || m._source === difficultyFilter));
    mcqs = [
      ...pick(primary, mcqLimit, 11),
      ...pick(secondary, Math.max(0, mcqLimit - primary.length), 23),
    ].slice(0, Math.min(mcqLimit, allMcqs.length));
  } else {
    mcqs = pick(allMcqs, mcqLimit, 17);
  }
  const shorts = pick(allShorts, shortLimit, 31);
  const longs = pick(allLongs, longLimit, 47);
  const bp = getBoardBlueprint(subjectId);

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
    mcqChoiceCap: officialPattern ? Math.min(mcqs.length, bp.mcqCap) : mcqs.length,
    shortChoiceCap: officialPattern ? Math.min(shorts.length, bp.shortCap) : shorts.length,
    longChoiceCap: officialPattern ? Math.min(longs.length, bp.longCap) : longs.length,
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
  state.cbtChoiceNotice = '';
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
  const subs = getVisibleSubjects();
  const catalog: PracticeCatalogItem[] = [];

  // 1. Official BSEB Model Sets (2018-2026) — filtered by active language subject
  state.modelPapers
    .filter((p) => isSubjectEnabled(p.subjectId))
    .forEach((p) => {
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
    const bp = getBoardBlueprint(sub.id);
    const isUr = sub.id === 'urdu';
    const marks = bp.totalMarks;
    const chCount = sub.chapterSummaries.length;

    // 1b. 2027 Expected Full-Length Board Set (Exact 70/100 Marks Blueprint)
    catalog.push({
      id: `expected-2027-${sub.id}`,
      category: 'models',
      categoryLabel: '2027 Expected Full Board Set',
      subjectId: sub.id,
      subjectHindi: sub.nameHindi,
      year: 2027,
      title: isUr
        ? `بہار بورڈ 2027 متوقع مکمل ماڈل پیپر — ${sub.nameHindi}`
        : `BSEB 2027 Expected Full-Length Board Paper — ${sub.nameHindi}`,
      patternLabel: isUr
        ? `مکمل ${marks} نمبر (۳ گھنٹے ۱۵ منٹ): ${bp.mcqTotal} معروضی (${bp.mcqCap} حل) · ${bp.shortTotal} مختصر (${bp.shortCap} حل) · ${bp.longTotal} طویل (${bp.longCap} حل)`
        : `Full ${marks} Marks · 195 Min: ${bp.mcqTotal} MCQs (Attempt ${bp.mcqCap}) · ${bp.shortTotal} Short (${bp.shortCap}) · ${bp.longTotal} Long (${bp.longCap})`,
      totalMarks: marks,
      durationMinutes: 195,
      predictedTopics: sub.chapterSummaries.slice(0, 4).map((c) => c.titleHindi),
      mcqCount: bp.mcqTotal,
      shortCount: bp.shortTotal,
      longCount: bp.longTotal,
      sourceType: 'generated',
      difficulty: 'vvi',
      officialPattern: true,
      seed: hashStr(`expected-2027-${sub.id}`),
    });

    // 2. BSEB Sent-Up Exam & Compartment Papers (2018-2026) — Exact 70/100M full-length blueprint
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
          ? `مکمل ${marks} نمبر (${bp.mcqTotal} معروضی میں سے ${bp.mcqCap}، ${bp.shortTotal} مختصر میں سے ${bp.shortCap}، ${bp.longTotal} طویل میں سے ${bp.longCap})`
          : `Exact ${marks}M · 195m: ${bp.mcqTotal} MCQs (${bp.mcqCap}) · ${bp.shortTotal} 2M (${bp.shortCap}) · ${bp.longTotal} 5M (${bp.longCap})`,
        totalMarks: marks,
        durationMinutes: 195,
        predictedTopics: sub.chapterSummaries.slice(startIdx, startIdx + 3).map((c) => c.titleHindi),
        mcqCount: bp.mcqTotal,
        shortCount: bp.shortTotal,
        longCount: bp.longTotal,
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
      if (!ok) {
        recordQuickRevMistake(t.subjectId, m.chapterId || 1, m);
      } else {
        clearQuickRevMistake(`${t.subjectId}_${m.chapterId || 1}_${hashStr(m.question.slice(0, 80))}`);
      }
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

  const subs = getVisibleSubjects();
  const catalog = getPracticeSetsCatalog();
  const years = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018];

  const categories: Array<{ id: PracticeCategory; label: string }> = [
    { id: 'all', label: `${ui('All Sets', 'सभी सेट')} (${catalog.length})` },
    { id: 'models', label: ui('Official Model Sets', 'ऑफिशियल मॉडल सेट') },
    { id: 'sentup', label: ui('Sent-Up Papers', 'सेंट-अप पेपर्स') },
    { id: 'ncert', label: ui('NCERT Master', 'NCERT मास्टर') },
    { id: 'vvi', label: ui('VVI Guess & Rapid Drills', 'VVI गेस और रैपिड ड्रिल') },
    { id: 'pyq_builder', label: ui('2011–2026 PYQ Builder', '2011–2026 PYQ बिल्डर') },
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
          <option value="all" ${state.filterSubject === 'all' ? 'selected' : ''}>${ui('All Subjects', 'सभी विषय')}</option>
          ${subs.map((s) => `<option value="${esc(s.id)}" ${state.filterSubject === s.id ? 'selected' : ''}>${esc(formatSubjectOptionLabel(s))}</option>`).join('')}
        </select>
        ${
          showYearFilter
            ? `<select id="filterModelYear" class="filter-select">
                <option value="all" ${state.filterYear === 'all' ? 'selected' : ''}>${ui('All Years (2018–2026)', 'सभी वर्ष (2018–2026)')}</option>
                ${years.map((y) => `<option value="${y}" ${state.filterYear === String(y) ? 'selected' : ''}>BSEB ${y}</option>`).join('')}
              </select>`
            : ''
        }
        <select id="filterLaunchMode" class="filter-select">
          <option value="timed" ${state.launchPracticeMode === 'timed' ? 'selected' : ''}>${ui('Mode: Timed Exam', 'मोड: टाइम्ड परीक्षा')}</option>
          <option value="instant" ${state.launchPracticeMode === 'instant' ? 'selected' : ''}>${ui('Mode: Instant Feedback', 'मोड: तुरंत उत्तर')}</option>
        </select>
        <span style="font-size:11.6px;color:var(--muted);font-weight:700;">${filtered.length} ${ui('Offline Sets', 'ऑफ़लाइन सेट')}</span>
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
                ${p.predictedTopics.length ? `<div class="predicted-box"><strong>${isUrPaper ? 'اہم عنوانات:' : ui('Key Topics:', 'मुख्य टॉपिक:')}</strong> ${esc(p.predictedTopics.join(' · '))}</div>` : ''}
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-top:6px;">
                <span style="font-size:11.2px;color:var(--muted);font-variant-numeric:tabular-nums;">${p.mcqCount} MCQs${p.shortCount ? ` · ${p.shortCount} (2M)` : ''}${p.longCount ? ` · ${p.longCount} (5M)` : ''}</span>
                <div style="display:flex;gap:6px;direction:ltr;">
                  <button type="button" class="btn btn-sm" data-print-catalog="${esc(p.id)}" title="${ui('Export A4 Question Paper PDF', 'A4 प्रश्न पत्र PDF निर्यात')}">📄 ${ui('Print Paper', 'प्रिंट पेपर')}</button>
                  <button type="button" class="btn btn-primary btn-sm" data-start-catalog="${esc(p.id)}">${isUrPaper ? '▶ شروع کریں' : `▶ ${ui('Start Test', 'टेस्ट शुरू करें')}`}</button>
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
        <h2 style="margin:0 0 10px;font-size:15px;color:var(--brand-dark);">${ui('2011–2026 PYQ Test Mode (Chapter-Wise & Full Syllabus)', '2011–2026 PYQ टेस्ट मोड (अध्याय-वार व पूर्ण पाठ्यक्रम)')}</h2>
        <div class="form-grid">
          <div class="field">
            <label>${ui('Subject', 'विषय')}</label>
            <select id="pyqSubSelect">
              ${subs.map((s) => `<option value="${esc(s.id)}" ${s.id === state.pyqSubjectId ? 'selected' : ''}>${esc(formatSubjectOptionLabel(s))}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>${ui('Scope', 'दायरा')}</label>
            <select id="pyqModeSelect">
              <option value="full" ${state.pyqChapterMode === 'full' ? 'selected' : ''}>${ui('Full Syllabus 2011–2026 PYQ Test', 'पूर्ण पाठ्यक्रम 2011–2026 PYQ टेस्ट')}</option>
              <option value="specific" ${state.pyqChapterMode === 'specific' ? 'selected' : ''}>${ui('Chapter-Wise Selected PYQ Test', 'अध्याय-वार चयनित PYQ टेस्ट')}</option>
            </select>
          </div>
        </div>
        ${
          state.pyqChapterMode === 'specific'
            ? `
          <div class="field" style="margin-top:10px;">
            <label>${isUrPyq ? 'اسباق منتخب کریں (Select Urdu Chapters)' : ui('Select Chapters', 'अध्याय चुनें')}</label>
            <div class="chapter-checklist ${isUrPyq ? 'rtl-urdu' : ''}" ${isUrPyq ? 'dir="rtl" lang="ur"' : ''}>
              ${(pyqSub?.chapterSummaries || [])
                .map(
                  (ch) => `
                <label class="ch-check">
                  <input type="checkbox" class="pyq-ch-check" value="${ch.id}" ${state.pyqSelectedChapters.has(ch.id) ? 'checked' : ''} />
                  <span>${isUrPyq ? `سبق ${ch.id}: ${esc(ch.titleHindi)}` : `Ch ${ch.id}: ${esc(useEnglishFor(state.pyqSubjectId) && ch.titleEnglish ? ch.titleEnglish : ch.titleHindi)}`}</span>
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
            <label>${ui('CBT Timer (Minutes)', 'CBT टाइमर (मिनट)')}</label>
            <select id="pyqTimerSelect">
              <option value="30" ${state.pyqTimerMin === 30 ? 'selected' : ''}>${ui('30 Minutes (Quick PYQ Sprint)', '30 मिनट (त्वरित PYQ स्प्रिंट)')}</option>
              <option value="60" ${state.pyqTimerMin === 60 ? 'selected' : ''}>${ui('60 Minutes (Chapter Mastery)', '60 मिनट (अध्याय मास्टरी)')}</option>
              <option value="120" ${state.pyqTimerMin === 120 ? 'selected' : ''}>${ui('120 Minutes (Half-Syllabus Mock)', '120 मिनट (अर्ध-पाठ्यक्रम मॉक)')}</option>
              <option value="195" ${state.pyqTimerMin === 195 ? 'selected' : ''}>${ui('195 Minutes (Full 3h 15m Exam)', '195 मिनट (पूर्ण 3 घंटे 15 मिनट परीक्षा)')}</option>
            </select>
          </div>
          <div class="field" style="display:flex;align-items:flex-end;">
            <button type="button" class="btn btn-primary" style="width:100%;" id="btnLaunchPyqTest">🚀 ${ui('Start 2011–2026 PYQ Test', '2011–2026 PYQ टेस्ट शुरू करें')}</button>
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
          ${t.mcqs.length ? `<button type="button" class="btn btn-sm ${state.activeSection === 'A' ? 'btn-primary' : ''}" data-cbt-sec="A">${isUrdu ? `حصہ الف: معروضی (${mcqAnsCount}/${t.mcqChoiceCap} · کل ${t.mcqs.length})` : `Sec A: Attempted ${mcqAnsCount}/${t.mcqChoiceCap} (Total ${t.mcqs.length})`}</button>` : ''}
          ${t.shortQuestions.length ? `<button type="button" class="btn btn-sm ${state.activeSection === 'B' ? 'btn-primary' : ''}" data-cbt-sec="B">${isUrdu ? `حصہ ب: مختصر ۲ نمبر (${shortScCount}/${t.shortChoiceCap} · کل ${t.shortQuestions.length})` : `Sec B: 2M (${shortScCount}/${t.shortChoiceCap} of ${t.shortQuestions.length})`}</button>` : ''}
          ${t.longQuestions.length ? `<button type="button" class="btn btn-sm ${state.activeSection === 'C' ? 'btn-primary' : ''}" data-cbt-sec="C">${isUrdu ? `حصہ ج: طویل ۵ نمبر (${longScCount}/${t.longChoiceCap} · کل ${t.longQuestions.length})` : `Sec C: 5M (${longScCount}/${t.longChoiceCap} of ${t.longQuestions.length})`}</button>` : ''}
        </div>
      </div>
  `;

  if (state.cbtChoiceNotice && !t.submitted) {
    html += `
      <div class="choice-limit-alert" role="status">
        <span>⚠ ${esc(state.cbtChoiceNotice)}</span>
        <button type="button" class="btn btn-sm" id="btnDismissChoiceNotice">✕</button>
      </div>
    `;
  }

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

  const useEnCbt = useEnglishFor(t.subjectId);
  const mcqCapReached = !t.submitted && t.mcqChoiceCap < t.mcqs.length && mcqAnsCount >= t.mcqChoiceCap;
  const shortCapReached = !t.submitted && t.shortChoiceCap < t.shortQuestions.length && shortScCount >= t.shortChoiceCap;
  const longCapReached = !t.submitted && t.longChoiceCap < t.longQuestions.length && longScCount >= t.longChoiceCap;

  html += `<div class="${isUrdu ? 'rtl-urdu' : ''}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''}>`;
  if (state.activeSection === 'A') {
    html += isUrdu
      ? `<div class="panel-card rule-banner" style="padding:9px 11px;font-size:13.5px;"><strong>حصہ الف — معروضی سوالات (BSEB Choice Rule):</strong> حل شدہ: <strong>${mcqAnsCount} / ${t.mcqChoiceCap}</strong> (کل ${t.mcqs.length})۔ ${mcqCapReached ? 'حد مکمل! تبدیلی کے لیے کسی منتخب جواب پر دوبارہ ٹیپ کریں۔' : `کسی بھی ${t.mcqChoiceCap} سوالات کے جواب دیں (دوبارہ ٹیپ کر کے جواب ہٹایا جا سکتا ہے)۔`}</div>`
      : `<div class="panel-card" style="padding:9px 11px;font-size:12px;"><strong>Section A — Objective MCQs (BSEB Choice Rule):</strong> <strong>Attempted: ${mcqAnsCount} / ${t.mcqChoiceCap} (Total ${t.mcqs.length})</strong>. ${mcqCapReached ? (useEnCbt ? 'Limit reached — tap any selected option again to unselect before answering another.' : 'सीमा पूर्ण — दूसरा प्रश्न चुनने के लिए पहले किसी चयनित उत्तर पर दोबारा टैप कर हटाएं।') : (useEnCbt ? `Attempt any ${t.mcqChoiceCap} out of ${t.mcqs.length} (tap a selected choice again to unselect).` : `कुल ${t.mcqs.length} में से किसी भी ${t.mcqChoiceCap} का उत्तर दें (हटाने के लिए चयनित विकल्प पर दोबारा टैप करें)।`)}</div>`;
    t.mcqs.forEach((m, idx) => {
      const picked = t.mcqAnswers[idx];
      const isLockedByCap = mcqCapReached && picked === undefined;
      const revealAns = t.submitted || (isInstant && picked !== undefined);
      const opts = resolveMcqOptions(m, useEnCbt);
      const expl = resolveMcqExplanation(m, useEnCbt);
      html += `
        <div class="q-card">
          <div class="q-head-web" style="font-weight:700;font-size:13.6px;">${isUrdu ? `سوال ${idx + 1}. ` : `Q${idx + 1}. `}${esc(resolveMcqQuestion(m, useEnCbt))} ${m.year ? `<span class="yr-tag">[${esc(m.year)}]</span>` : ''}</div>
          ${useEnCbt ? '' : (m.variants || []).map((v) => `<div class="q-alt">${isUrdu ? '↳ یا: ' : '↳ या: '}${esc(v.question)} ${v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''}</div>`).join('')}
          <div class="opt-grid">
            ${opts
              .map((opt, oi) => {
                let cls = 'opt-choice';
                if (revealAns) {
                  if (oi === m.correctIndex) cls += ' correct';
                  else if (picked === oi) cls += ' wrong';
                } else if (picked === oi) {
                  cls += ' selected';
                } else if (isLockedByCap) {
                  cls += ' locked-cap';
                }
                return `<button type="button" class="${cls}" data-mcq-q="${idx}" data-mcq-o="${oi}" ${t.submitted ? 'disabled' : ''}><strong>(${labels[oi] || oi})</strong><span>${esc(opt)}</span></button>`;
              })
              .join('')}
          </div>
          ${
            revealAns
              ? `<div class="explain-box"><strong>${isUrdu ? 'درست جواب:' : useEnCbt ? 'Correct Answer:' : 'सही उत्तर:'} (${labels[m.correctIndex] || (isUrdu ? 'الف' : 'A')}) ${esc(opts[m.correctIndex] || '')}</strong>${expl ? ` — ${esc(expl)}` : ''}</div>`
              : ''
          }
        </div>
      `;
    });
  } else if (state.activeSection === 'B') {
    html += isUrdu
      ? `<div class="panel-card rule-banner" style="padding:9px 11px;font-size:13.5px;"><strong>حصہ ب — مختصر سوالات (۲ نمبر):</strong> خود تشخیصی مکمل: <strong>${shortScCount} / ${t.shortChoiceCap}</strong> (کل ${t.shortQuestions.length})۔</div>`
      : `<div class="panel-card" style="padding:9px 11px;font-size:12px;"><strong>Section B — 2-Mark Short Subjective:</strong> <strong>Attempted: ${shortScCount} / ${t.shortChoiceCap} (Total ${t.shortQuestions.length})</strong>. ${shortCapReached ? 'Choice cap reached — tap a selected score again to clear it.' : 'Self-evaluate up to the choice cap using the 2-mark rubric.'}</div>`;
    t.shortQuestions.forEach((s, idx) => {
      const rev = !!t.shortRevealed[idx] || t.submitted;
      const sc = t.shortScores[idx];
      const lockedShort = shortCapReached && sc === undefined;
      html += `
        <div class="q-card">
          <div class="q-head-web" style="font-weight:700;font-size:13.6px;">${isUrdu ? `مختصر ${idx + 1}. ` : `S${idx + 1}. `}${esc(resolveSubjQuestion(s, useEnCbt))} <span class="yr-tag">[2 Marks${s.year ? ` · ${esc(s.year)}` : ''}]</span></div>
          ${useEnCbt ? '' : (s.variants || []).map((v) => `<div class="q-alt">${isUrdu ? '↳ یا: ' : '↳ या: '}${esc(v.question)} ${v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''}</div>`).join('')}
          <div class="field" style="margin-top:8px;"><textarea rows="2" placeholder="${isUrdu ? 'اپنا مختصر جواب یا اہم نکات یہاں لکھیں...' : useEnCbt ? 'Write your concise answer or key points...' : 'अपना उत्तर या मुख्य बिंदु लिखें...'}" data-short-draft="${idx}">${esc(t.shortDrafts[idx] || '')}</textarea></div>
          <div style="margin-top:7px;"><button type="button" class="btn btn-sm" data-rev-short="${idx}">${rev ? (isUrdu ? 'ماڈل جواب چھپائیں' : 'Hide Model Answer') : (isUrdu ? '👁️ آفیشل ماڈل جواب اور ۲ نمبر روبرک دیکھیں' : '👁️ Show Model Answer &amp; 2-Mark Rubric')}</button></div>
          ${
            rev
              ? `<div class="rubric-box">
                  <div style="font-weight:800;font-size:12px;color:var(--brand-dark);">${isUrdu ? 'آفیشل ماڈل جواب (۲ نمبر بورڈ کلید):' : 'Official 2-Mark Model Answer:'}</div>
                  <ul class="rubric-points" style="margin:4px 0 8px;font-size:12.4px;">${resolveSubjPoints(s, useEnCbt).map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;direction:ltr;">
                    <span style="font-size:11.5px;font-weight:700;color:var(--muted);">Self-Score:</span>
                    ${[0, 1, 2]
                      .map(
                        (val) =>
                          `<button type="button" class="score-btn ${sc === val ? 'picked' : ''} ${lockedShort ? 'locked-cap' : ''}" data-short-sc="${idx}" data-val="${val}">${val} ${val === 0 ? '(Skip/Wrong)' : val === 1 ? 'Mark (Partial)' : 'Marks (Full)'}</button>`,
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
      ? `<div class="panel-card rule-banner" style="padding:9px 11px;font-size:13.5px;"><strong>حصہ ج — طویل سوالات (۵ نمبر):</strong> خود تشخیصی مکمل: <strong>${longScCount} / ${t.longChoiceCap}</strong> (کل ${t.longQuestions.length})۔</div>`
      : `<div class="panel-card" style="padding:9px 11px;font-size:12px;"><strong>Section C — 5-Mark Long Subjective:</strong> <strong>Attempted: ${longScCount} / ${t.longChoiceCap} (Total ${t.longQuestions.length})</strong>. ${longCapReached ? 'Choice cap reached — tap a selected score again to clear it.' : 'Self-evaluate up to the choice cap using the 5-mark rubric.'}</div>`;
    t.longQuestions.forEach((l, idx) => {
      const rev = !!t.longRevealed[idx] || t.submitted;
      const sc = t.longScores[idx];
      const lockedLong = longCapReached && sc === undefined;
      html += `
        <div class="q-card">
          <div class="q-head-web" style="font-weight:700;font-size:13.6px;">${isUrdu ? `طویل ${idx + 1}. ` : `L${idx + 1}. `}${esc(resolveSubjQuestion(l, useEnCbt))} <span class="yr-tag">[5 Marks${l.year ? ` · ${esc(l.year)}` : ''}]</span></div>
          ${useEnCbt ? '' : (l.variants || []).map((v) => `<div class="q-alt">${isUrdu ? '↳ یا: ' : '↳ या: '}${esc(v.question)} ${v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''}</div>`).join('')}
          <div class="field" style="margin-top:8px;"><textarea rows="3" placeholder="${isUrdu ? 'طویل جواب کے اہم نکات / خلاصہ / اشعار یہاں نوٹ کریں...' : useEnCbt ? 'Write key steps, derivations, formulas, or diagram points...' : 'दीर्घ उत्तर के मुख्य चरण / सूत्र / चित्र संकेत लिखें...'}" data-long-draft="${idx}">${esc(t.longDrafts[idx] || '')}</textarea></div>
          <div style="margin-top:7px;"><button type="button" class="btn btn-sm" data-rev-long="${idx}">${rev ? (isUrdu ? 'ماڈل جواب چھپائیں' : 'Hide Model Answer') : (isUrdu ? '👁️ آفیشل ماڈل جواب اور ۵ نمبر روبرک دیکھیں' : '👁️ Show Model Answer &amp; 5-Mark Rubric')}</button></div>
          ${
            rev
              ? `<div class="rubric-box">
                  <div style="font-weight:800;font-size:12px;color:var(--brand-dark);">${isUrdu ? 'آفیشل ماڈل جواب (۵ نمبر مرحلہ وار کلید):' : 'Official 5-Mark Model Answer (Step-Wise Rubric):'}</div>
                  <ul class="rubric-points" style="margin:4px 0 8px;font-size:12.4px;">${resolveSubjPoints(l, useEnCbt).map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;direction:ltr;">
                    <span style="font-size:11.5px;font-weight:700;color:var(--muted);">Self-Score (0–5):</span>
                    ${[0, 1, 2, 3, 4, 5]
                      .map(
                        (val) =>
                          `<button type="button" class="score-btn ${sc === val ? 'picked' : ''} ${lockedLong ? 'locked-cap' : ''}" data-long-sc="${idx}" data-val="${val}">${val} ${val === 1 ? 'Mark' : 'Marks'}</button>`,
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

function renderShareApkModalHtml(): string {
  const apkUrl = state.latestRelease?.apkDownloadUrl || GITHUB_RELEASES_WEB_URL;
  return `
    <div class="modal-backdrop ${state.shareApkModalOpen ? 'open' : ''}" id="shareApkModalBackdrop">
      <div class="settings-modal" role="dialog" aria-label="${ui('Share App (APK)', 'ऐप शेयर करें (APK)')}">
        <div class="modal-head">
          <div class="modal-title">📤 ${ui('Share BSEB Notes Studio (APK)', 'BSEB Notes Studio शेयर करें (APK)')}</div>
          <button type="button" class="modal-close" id="btnCloseShareApkModal">✕</button>
        </div>
        <div class="settings-card" style="margin-bottom:0;">
          <h3>${ui('Share with Classmates Offline or Online', 'दोस्तों के साथ ऑफ़लाइन या ऑनलाइन शेयर करें')}</h3>
          <div style="font-size:12px;color:var(--muted);margin:6px 0 10px;line-height:1.5;">
            ${ui(
              'On Android, tapping Share App (APK) packages your installed offline app directly so classmates can install it via WhatsApp, Telegram, Nearby Share, or Bluetooth without internet. On Web, share or download the latest Android APK below:',
              'Android ऐप में Share App (APK) सीधे इंस्टॉल ऐप की APK फ़ाइल पैकेज कर WhatsApp, Telegram, Nearby Share या Bluetooth से बिना इंटरनेट भेजता है। वेब पर नीचे से नवीनतम APK लिंक शेयर या डाउनलोड करें:',
            )}
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button type="button" class="btn btn-primary" id="btnWebNativeShareApk">📤 ${ui('Share APK Link', 'APK लिंक शेयर करें')}</button>
            <button type="button" class="btn" id="btnWebCopyApkLink">📋 ${ui('Copy Official APK Release Link', 'आधिकारिक APK लिंक कॉपी करें')}</button>
            <a href="${esc(apkUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ok" style="text-decoration:none;">⬇ ${ui('Download Latest Android APK', 'नवीनतम Android APK डाउनलोड करें')}</a>
          </div>
          ${state.shareApkStatusText ? `<div style="margin-top:8px;font-size:12px;font-weight:700;color:var(--ok);">${esc(state.shareApkStatusText)}</div>` : ''}
        </div>
      </div>
    </div>
  `;
}

function renderSettingsModalHtml(): string {
  const s = state.settings;
  const rel = state.latestRelease;
  return `
    <div class="modal-backdrop ${state.settingsModalOpen ? 'open' : ''}" id="settingsModalBackdrop">
      <div class="settings-modal" role="dialog" aria-label="${ui('Settings', 'सेटिंग्स')}">
        <div class="modal-head">
          <div class="modal-title">⚙ ${ui('Settings', 'सेटिंग्स')}</div>
          <button type="button" class="modal-close" id="btnCloseSettingsModal">✕</button>
        </div>

        <div class="settings-card">
          <h3>${ui('Appearance & Theme', 'थीम और दिखावट')}</h3>
          <div style="font-size:11.6px;color:var(--muted);margin-bottom:6px;">
            ${ui('Applies immediately without losing your active study or test session. Exported A4 PDFs always stay strictly Pure White (#FFFFFF).', 'तुरंत लागू होता है। एक्सपोर्ट किए गए A4 PDF हमेशा शुद्ध सफेद (#FFFFFF) रहते हैं।')}
          </div>
          <label class="theme-radio-row ${s.themeMode === 'amoled' ? 'active' : ''}">
            <input type="radio" name="appThemeMode" value="amoled" ${s.themeMode === 'amoled' ? 'checked' : ''} />
            <span>${ui('Pure Pitch-Black (AMOLED Dark #000000)', 'शुद्ध काला (AMOLED डार्क #000000)')}</span>
          </label>
          <label class="theme-radio-row ${s.themeMode === 'light' ? 'active' : ''}">
            <input type="radio" name="appThemeMode" value="light" ${s.themeMode === 'light' ? 'checked' : ''} />
            <span>${ui('Crisp Pure White (Light #FFFFFF)', 'शुद्ध सफेद (लाइट #FFFFFF)')}</span>
          </label>
          <label class="theme-radio-row ${s.themeMode === 'system' ? 'active' : ''}">
            <input type="radio" name="appThemeMode" value="system" ${s.themeMode === 'system' ? 'checked' : ''} />
            <span>${ui('Follow System Default', 'सिस्टम डिफ़ॉल्ट के अनुसार')}</span>
          </label>
        </div>

        <div class="settings-card">
          <h3>${ui('Study & Test Preferences', 'अध्ययन और टेस्ट सेटिंग्स')}</h3>
          <div class="field" style="margin-top:8px;">
            <label>${ui('Default Subject', 'डिफ़ॉल्ट विषय')}</label>
            <select id="settingsDefaultSub">
              ${getVisibleSubjects().map((sub) => `<option value="${esc(sub.id)}" ${sub.id === s.defaultSubjectId ? 'selected' : ''}>${esc(formatSubjectOptionLabel(sub))}</option>`).join('')}
            </select>
          </div>
          <div class="field" style="margin-top:9px;">
            <label>${ui('Study Medium (Bio, Physics, Chemistry, Math)', 'अध्ययन माध्यम (जीव विज्ञान, भौतिकी, रसायन, गणित)')}</label>
            <div class="btn-row btn-row-2">
              <button type="button" class="btn btn-sm ${s.studyMedium === 'hi' ? 'btn-primary' : ''}" data-def-medium="hi">हिंदी माध्यम</button>
              <button type="button" class="btn btn-sm ${s.studyMedium === 'en' ? 'btn-primary' : ''}" data-def-medium="en">English Medium</button>
            </div>
          </div>
          <div class="field" style="margin-top:9px;">
            <label>${ui('Language Subject (Hindi / Urdu — Choose One)', 'भाषा विषय चुनें (हिंदी या उर्दू — कोई एक)')}</label>
            <div class="btn-row btn-row-2">
              <button type="button" class="btn btn-sm ${s.activeLanguageSubject === 'hindi' ? 'btn-primary' : ''}" data-active-lang="hindi">हिंदी (Hindi)</button>
              <button type="button" class="btn btn-sm ${s.activeLanguageSubject === 'urdu' ? 'btn-primary' : ''}" data-active-lang="urdu">اردو (Urdu)</button>
            </div>
            <div style="font-size:11px;color:var(--muted);margin-top:4px;">
              ${ui('Only the selected language appears in Notes, Dashboard, Flashcards & Mock Tests alongside English.', 'चयनित भाषा विषय ही नोट्स, डैशबोर्ड, फ्लैशकार्ड और मॉक टेस्ट में दिखेगा।')}
            </div>
          </div>
          <div class="field" style="margin-top:9px;">
            <label>${ui('Default Print Preset', 'डिफ़ॉल्ट प्रिंट प्रीसेट')}</label>
            <div class="btn-row btn-row-3">
              <button type="button" class="btn btn-sm ${s.defaultPrintPreset === 'pocket' ? 'btn-primary' : ''}" data-def-preset="pocket">${ui('Pocket', 'पॉकेट')}</button>
              <button type="button" class="btn btn-sm ${s.defaultPrintPreset === 'exam' ? 'btn-primary' : ''}" data-def-preset="exam">${ui('Exam Print', 'एग्ज़ाम प्रिंट')}</button>
              <button type="button" class="btn btn-sm ${s.defaultPrintPreset === 'large' ? 'btn-primary' : ''}" data-def-preset="large">${ui('Large Print', 'बड़ा फ़ॉन्ट')}</button>
            </div>
          </div>
          <div style="margin-top:11px;">
            <button type="button" class="btn btn-sm" id="btnSettingsResetAnalytics" style="width:100%;color:var(--danger);border-color:var(--danger);">
              ${ui('Reset Test Analytics & Clear Offline Cache', 'टेस्ट एनालिटिक्स रीसेट करें')}
            </button>
          </div>
        </div>

        <div class="settings-card">
          <h3>📤 ${ui('Share App Directly (APK)', 'ऐप सीधे शेयर करें (APK)')}</h3>
          <div style="font-size:11.6px;color:var(--muted);margin-top:3px;">
            ${ui('Share the offline Bihar Board Notes Pro APK with classmates via WhatsApp, Telegram, or Nearby Share.', 'बिना इंटरनेट दोस्तों को WhatsApp, Telegram या Nearby Share से ऐप भेजें।')}
          </div>
          <button type="button" class="btn btn-ok" id="btnSettingsShareApk" style="width:100%;margin-top:9px;">
            📤 ${ui('Share App (APK)', 'ऐप शेयर करें (APK)')}
          </button>
        </div>

        <div class="settings-card" style="margin-bottom:0;">
          <h3>${ui('App Updates (Manual GitHub Releases)', 'ऐप अपडेट (GitHub Releases)')}</h3>
          <div style="font-size:12.4px;font-weight:800;color:var(--brand);margin-top:4px;">
            ${ui('Installed Version:', 'इंस्टॉल संस्करण:')} v${INSTALLED_VERSION_NAME} (Build ${INSTALLED_VERSION_CODE})
          </div>
          <div style="font-size:11.4px;color:var(--muted);margin-top:2px;">
            ${ui('Zero automatic launch popups. Tap below to manually check', 'कोई स्वचालित पॉपअप नहीं। मैन्युअल जांच के लिए नीचे टैप करें:')} <code>tanveer97082/Bihar-board-notes-pro</code>.
          </div>
          <button type="button" class="btn btn-primary" id="btnManualGitHubCheck" style="width:100%;margin-top:10px;" ${state.updateChecking ? 'disabled' : ''}>
            ${state.updateChecking ? ui('Checking GitHub Releases...', 'GitHub पर जांच हो रही है...') : ui('Check for Updates on GitHub', 'GitHub पर अपडेट जांचें')}
          </button>
          ${state.updateStatusText ? `<div style="margin-top:8px;font-size:12px;color:var(--muted);">${esc(state.updateStatusText)}</div>` : ''}
          ${
            rel
              ? `<div style="margin-top:9px;padding:10px;border:1px solid var(--border);border-radius:8px;">
                  <div style="font-weight:800;font-size:13px;">${esc(rel.releaseName)} (${esc(rel.tagName)})${rel.publishedAt ? ` · ${esc(rel.publishedAt)}` : ''}</div>
                  <div style="font-size:11.6px;color:var(--brand);font-weight:700;margin-top:2px;">APK: ${esc(rel.apkName)} (${formatFileBytes(rel.apkSizeBytes)})</div>
                  <div style="font-size:11.8px;color:var(--muted);margin-top:5px;white-space:pre-wrap;">${esc(rel.releaseNotes)}</div>
                  <a href="${esc(rel.apkDownloadUrl)}" download="${esc(rel.apkName)}" class="btn btn-ok" style="width:100%;margin-top:9px;text-decoration:none;">
                    ${ui('Download & Install Update (.apk)', 'अपडेट डाउनलोड और इंस्टॉल करें (.apk)')}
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
  const chCount = sub ? getSelectedChapters(sub).length : 1;
  const est = estimatePrintCost(chCount);
  const isLand = p.orientation === 'landscape';

  return `
    <div class="modal-backdrop ${state.printModalOpen ? 'open' : ''}" id="printModalBackdrop">
      <div class="print-modal" role="dialog" aria-label="${ui('Print Optimizer Studio', 'प्रिंट ऑप्टिमाइज़र स्टूडियो')}">
        <div class="modal-head">
          <div class="modal-title">⚙️ ${ui('Print Optimizer Studio', 'प्रिंट ऑप्टिमाइज़र स्टूडियो')}</div>
          <button type="button" class="modal-close" id="btnClosePrintModal">✕</button>
        </div>

        <div class="modal-estimate">
          ~${est.pages} A4 ${ui('Pages', 'पृष्ठ')} (${isLand ? ui('Landscape', 'लैंडस्केप') : ui('Portrait', 'पोर्ट्रेट')}) | ₹${est.bwInr} B&amp;W / ₹${est.colorInr} Color · ${est.duplex} ${ui('Duplex Sheets', 'डुप्लेक्स शीट')}
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>${ui('Quick Presets', 'त्वरित प्रीसेट')}</span></div>
          <div class="btn-row btn-row-3">
            <button type="button" class="opt-chip-btn" data-preset="pocket">${ui('Pocket Cheat-Sheet', 'पॉकेट चीट-शीट')}</button>
            <button type="button" class="opt-chip-btn" data-preset="exam">${ui('Exam Print', 'एग्ज़ाम प्रिंट')}</button>
            <button type="button" class="opt-chip-btn" data-preset="large">${ui('Large Print', 'बड़ा प्रिंट')}</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>${ui('Paper Orientation', 'कागज़ का अभिविन्यास')}</span></div>
          <div class="btn-row btn-row-2">
            <button type="button" class="opt-chip-btn ${!isLand ? 'active' : ''}" data-orient="portrait">${ui('Portrait', 'पोर्ट्रेट')} (21×29.7cm)</button>
            <button type="button" class="opt-chip-btn ${isLand ? 'active' : ''}" data-orient="landscape">${ui('Landscape', 'लैंडस्केप')} (29.7×21cm)</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>${ui('Columns (Continuous Flow)', 'कॉलम लेआउट')}</span></div>
          <div class="btn-row btn-row-3">
            <button type="button" class="opt-chip-btn ${p.columnCount === 1 ? 'active' : ''}" data-cols="1">1-Column</button>
            <button type="button" class="opt-chip-btn ${p.columnCount === 2 ? 'active' : ''}" data-cols="2">2-Column</button>
            <button type="button" class="opt-chip-btn ${p.columnCount === 3 && isLand ? 'active' : ''}" data-cols="3" ${!isLand ? 'disabled' : ''}>3-Col (Land)</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>${ui('Color & Ink Saver Mode', 'रंग और स्याही बचत मोड')}</span></div>
          <div class="btn-row btn-row-3">
            <button type="button" class="opt-chip-btn ${p.inkMode === 'full' ? 'active' : ''}" data-ink="full">${ui('Full Color', 'पूर्ण रंग')}</button>
            <button type="button" class="opt-chip-btn ${p.inkMode === 'eco' ? 'active' : ''}" data-ink="eco">${ui('Eco-Color', 'इको-कलर')}</button>
            <button type="button" class="opt-chip-btn ${p.inkMode === 'bw' ? 'active' : ''}" data-ink="bw">${ui('Pure B&W', 'शुद्ध B&W')}</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>${ui('Font Size (8.5px–14.5px)', 'फ़ॉन्ट आकार (8.5px–14.5px)')}</span><strong style="color:var(--brand);">${readabilityLabel(p.fontSizePx)}</strong></div>
          <div class="slider-row">
            <button type="button" class="btn btn-sm" id="btnFontMinus">A-</button>
            <input type="range" id="rangeFontSize" min="8.5" max="14.5" step="0.5" value="${p.fontSizePx}" />
            <button type="button" class="btn btn-sm" id="btnFontPlus">A+</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>${ui('Notes Typography Style', 'नोट्स लेखन शैली')}</span></div>
          <div class="btn-row btn-row-2">
            <button type="button" class="opt-chip-btn ${!p.useHandwrittenFont ? 'active' : ''}" data-font-style="clean">${ui('Clean Textbook', 'क्लीन टेक्स्टबुक')}</button>
            <button type="button" class="opt-chip-btn ${p.useHandwrittenFont ? 'active' : ''}" data-font-style="kalam">${ui('Handwritten (Kalam)', 'हस्तलिखित (Kalam)')}</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>${ui('Line Spacing & Page Margins', 'लाइन अंतराल और मार्जिन')}</span></div>
          <div class="btn-row btn-row-3" style="margin-bottom:6px;">
            <button type="button" class="opt-chip-btn ${p.lineHeight <= 1.3 ? 'active' : ''}" data-lh="1.25">Compact (1.25)</button>
            <button type="button" class="opt-chip-btn ${p.lineHeight > 1.3 && p.lineHeight < 1.55 ? 'active' : ''}" data-lh="1.4">Standard (1.4)</button>
            <button type="button" class="opt-chip-btn ${p.lineHeight >= 1.55 ? 'active' : ''}" data-lh="1.6">Airy (1.6)</button>
          </div>
          <div class="btn-row btn-row-3">
            <button type="button" class="opt-chip-btn ${p.marginMm <= 5 ? 'active' : ''}" data-margin="4">Narrow (4mm)</button>
            <button type="button" class="opt-chip-btn ${p.marginMm > 5 && p.marginMm < 12 ? 'active' : ''}" data-margin="8">Normal (8mm)</button>
            <button type="button" class="opt-chip-btn ${p.marginMm >= 12 ? 'active' : ''}" data-margin="14">Wide (14mm)</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>${ui('PYQ Year Filter (2011–2026)', 'PYQ वर्ष फ़िल्टर (2011–2026)')}</span></div>
          <div class="btn-row btn-row-3">
            <button type="button" class="opt-chip-btn ${p.pyqFilterMode === 'all' ? 'active' : ''}" data-pyq-filter="all">${ui('All PYQs', 'सभी PYQ')}</button>
            <button type="button" class="opt-chip-btn ${p.pyqFilterMode === 'repeated_vvi' ? 'active' : ''}" data-pyq-filter="repeated_vvi">${ui('Repeated (2+ Yrs)', 'दोहराए गए (2+ वर्ष)')}</button>
            <button type="button" class="opt-chip-btn ${p.pyqFilterMode === 'unique_only' ? 'active' : ''}" data-pyq-filter="unique_only">${ui('Unique (1 Yr)', 'अद्वितीय (1 वर्ष)')}</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>${ui('A4 Preview Scale', 'A4 प्रीव्यू स्केल')}</span></div>
          <div class="btn-row btn-row-2">
            <button type="button" class="opt-chip-btn ${!p.realPhysicalScale ? 'active' : ''}" data-scale="fit">${ui('Fit Screen', 'स्क्रीन फ़िट')}</button>
            <button type="button" class="opt-chip-btn ${p.realPhysicalScale ? 'active' : ''}" data-scale="real">${ui('1:1 Real A4 Ruler', '1:1 वास्तविक A4 रूलर')}</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>${ui('Content Sections (Include / Exclude)', 'सामग्री अनुभाग (शामिल / हटाएं)')}</span></div>
          <div class="check-row">
            <label><input type="checkbox" id="chkShowTheory" ${p.includeTheory ? 'checked' : ''} /> ${ui('Theory & NCERT', 'सिद्धांत और NCERT')}</label>
            <label><input type="checkbox" id="chkShowTbl" ${p.includeTables ? 'checked' : ''} /> ${ui('Tables', 'तालिकाएँ')}</label>
            <label><input type="checkbox" id="chkShowDiag" ${p.includeDiagrams ? 'checked' : ''} /> ${ui('SVG Diagrams', 'SVG चित्र')}</label>
            <label><input type="checkbox" id="chkShowVvi" ${p.includeVvi ? 'checked' : ''} /> ${ui('VVI Callouts', 'VVI तथ्य')}</label>
            <label><input type="checkbox" id="chkShowObjPyq" ${p.includeObjectivePyqs ? 'checked' : ''} /> ${ui('Objective MCQs', 'वस्तुनिष्ठ MCQ')}</label>
            <label><input type="checkbox" id="chkShowShortPyq" ${p.includeShortPyqs ? 'checked' : ''} /> ${ui('2M Short PYQs', '2M लघु PYQ')}</label>
            <label><input type="checkbox" id="chkShowLongPyq" ${p.includeLongPyqs ? 'checked' : ''} /> ${ui('5M Long PYQs', '5M दीर्घ PYQ')}</label>
            <label><input type="checkbox" id="chkShowExpected2027" ${p.includeExpected2027 ? 'checked' : ''} /> 🎯 ${ui('2027 Expected', '2027 संभावित')}</label>
            <label><input type="checkbox" id="chkShowHeader" ${p.includePageHeader ? 'checked' : ''} /> ${ui('Page Header', 'पेज हेडर')}</label>
            <label><input type="checkbox" id="chkHideAns" ${p.hideAnswers ? 'checked' : ''} /> ${ui('Hide Answers', 'उत्तर छुपाएं')}</label>
          </div>
        </div>

        <div style="display:flex;gap:8px;margin-top:14px;">
          <button type="button" class="btn btn-primary" style="flex:1;" id="btnModalExportPdf">📄 ${ui('Print / Save Pure-White A4 PDF', 'शुद्ध सफेद A4 PDF प्रिंट / सेव करें')}</button>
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
          <button type="button" class="topbar-icon-btn" id="btnOpenSettings" aria-label="${ui('Settings', 'सेटिंग्स')}" title="${ui('Settings & Updates', 'सेटिंग्स एवं अपडेट')}">⚙</button>
        </div>
      </header>

      <main class="main-viewport" id="mainViewport">
        ${viewportHtml}
      </main>

      <nav class="bottom-nav no-print" aria-label="Primary Tabs">
        <button type="button" class="bottom-tab ${state.tab === 'dashboard' ? 'active' : ''}" data-tab="dashboard">
          <span class="tab-ico">📊</span>
          <span>${ui('Test Dashboard', 'टेस्ट डैशबोर्ड')}</span>
        </button>
        <button type="button" class="bottom-tab ${state.tab === 'notes' ? 'active' : ''}" data-tab="notes">
          <span class="tab-ico">📄</span>
          <span>${ui('A4 Notes & PDF', 'A4 नोट्स एवं PDF')}</span>
        </button>
        <button type="button" class="bottom-tab ${state.tab === 'tests' ? 'active' : ''}" data-tab="tests">
          <span class="tab-ico">📝</span>
          <span>${ui('Live Test & Sets', 'लाइव टेस्ट एवं सेट')}</span>
        </button>
      </nav>

      ${renderPrintStudioModalHtml()}
      ${renderSettingsModalHtml()}
      ${renderShareApkModalHtml()}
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
  // Clean Top Bar: Settings ONLY
  document.getElementById('btnOpenSettings')?.addEventListener('click', () => {
    state.settingsModalOpen = true;
    renderApp();
  });

  // Share APK Modal Events
  const closeShareApk = () => {
    state.shareApkModalOpen = false;
    renderApp();
  };
  document.getElementById('btnCloseShareApkModal')?.addEventListener('click', closeShareApk);
  document.getElementById('shareApkModalBackdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeShareApk();
  });
  document.getElementById('btnSettingsShareApk')?.addEventListener('click', () => {
    state.settingsModalOpen = false;
    state.shareApkStatusText = '';
    state.shareApkModalOpen = true;
    renderApp();
  });
  document.getElementById('btnWebNativeShareApk')?.addEventListener('click', async () => {
    const shareUrl = state.latestRelease?.apkDownloadUrl || GITHUB_RELEASES_WEB_URL;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'BSEB Notes Studio — Class 12 Offline APK',
          text: 'Download Bihar Board Class 12 Notes, 2011–2026 PYQs, 2027 Expected Questions & CBT Tests APK:',
          url: shareUrl,
        });
        state.shareApkStatusText = ui('Share sheet opened!', 'शेयर शीट खुल गई!');
      } catch {
        // user cancelled share
      }
    } else if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareUrl);
      state.shareApkStatusText = ui('APK release link copied to clipboard!', 'APK लिंक क्लिपबोर्ड पर कॉपी हो गया!');
    }
    renderApp();
  });
  document.getElementById('btnWebCopyApkLink')?.addEventListener('click', async () => {
    const shareUrl = state.latestRelease?.apkDownloadUrl || GITHUB_RELEASES_WEB_URL;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        state.shareApkStatusText = ui('Official APK link copied!', 'आधिकारिक APK लिंक कॉपी हो गया!');
      } else {
        state.shareApkStatusText = shareUrl;
      }
    } catch {
      state.shareApkStatusText = shareUrl;
    }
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
  document.querySelectorAll<HTMLButtonElement>('[data-def-medium]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settings.studyMedium = btn.dataset.defMedium === 'en' ? 'en' : 'hi';
      saveSettings(state.settings);
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-active-lang]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const nextLang: ActiveLanguageSubject = btn.dataset.activeLang === 'urdu' ? 'urdu' : 'hindi';
      const disabledLang = nextLang === 'urdu' ? 'hindi' : 'urdu';
      state.settings.activeLanguageSubject = nextLang;
      if (state.settings.defaultSubjectId === disabledLang) {
        state.settings.defaultSubjectId = nextLang;
      }
      saveSettings(state.settings);
      state.practiceSetsCatalogCache = null;
      if (state.builderSubjectId === disabledLang) {
        state.builderSubjectId = nextLang;
        state.builderSelectedChapters.clear();
      }
      if (state.qrSubjectId === disabledLang) {
        state.qrSubjectId = nextLang;
        state.qrChapterId = 1;
      }
      if (state.boardSubId === disabledLang) {
        state.boardSubId = nextLang;
      }
      if (state.pyqSubjectId === disabledLang) {
        state.pyqSubjectId = nextLang;
      }
      if (state.filterSubject === disabledLang) {
        state.filterSubject = 'all';
      }
      if (state.activeSubjectId === disabledLang) {
        state.activeSubjectId = nextLang;
        const loaded = await ensureSubjectLoaded(nextLang);
        state.activeChapterId = loaded.chapters[0]?.id || 1;
        state.activeUnitId = loaded.units[0]?.id || '';
      }
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-def-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pr = btn.dataset.defPreset as PresetPref;
      state.settings.defaultPrintPreset = pr;
      saveSettings(state.settings);
      if (pr === 'pocket') {
        state.print = { ...state.print, fontSizePx: 9.0, marginMm: 4, columnCount: 2, inkMode: 'bw' };
      } else if (pr === 'exam') {
        state.print = { ...state.print, fontSizePx: 11.0, marginMm: 8, columnCount: 2, inkMode: 'eco' };
      } else {
        state.print = { ...state.print, fontSizePx: 13.5, marginMm: 14, columnCount: 1, inkMode: 'full' };
      }
      savePrintState(state.print);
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

  document.getElementById('btnToggleInlinePrint')?.addEventListener('click', () => {
    state.chapterPickerOpen = false;
    state.inlinePrintBarOpen = !state.inlinePrintBarOpen;
    renderApp();
  });
  document.getElementById('btnNotesPrintStudio')?.addEventListener('click', () => {
    state.chapterPickerOpen = false;
    state.printModalOpen = true;
    renderApp();
  });
  document.getElementById('btnNotesExportPdf')?.addEventListener('click', triggerPrintExport);

  // Inline Print Control Bar quick steppers & section toggles
  document.getElementById('btnInlineFontMinus')?.addEventListener('click', () => {
    state.print.fontSizePx = Math.max(8.5, Number((state.print.fontSizePx - 0.5).toFixed(1)));
    savePrintState(state.print);
    renderApp();
  });
  document.getElementById('btnInlineFontPlus')?.addEventListener('click', () => {
    state.print.fontSizePx = Math.min(14.5, Number((state.print.fontSizePx + 0.5).toFixed(1)));
    savePrintState(state.print);
    renderApp();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-inline-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.inlineToggle;
      if (key === 'theory') state.print.includeTheory = !state.print.includeTheory;
      else if (key === 'diagrams') state.print.includeDiagrams = !state.print.includeDiagrams;
      else if (key === 'pyqs') {
        const currentlyOn = state.print.includeObjectivePyqs || state.print.includeShortPyqs || state.print.includeLongPyqs;
        const nextOn = !currentlyOn;
        state.print.includeObjectivePyqs = nextOn;
        state.print.includeShortPyqs = nextOn;
        state.print.includeLongPyqs = nextOn;
      } else if (key === 'hideAns') state.print.hideAnswers = !state.print.hideAnswers;
      savePrintState(state.print);
      renderApp();
    });
  });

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
          lineHeight: 1.32,
          marginMm: 4,
          columnCount: state.print.orientation === 'landscape' ? 3 : 2,
          inkMode: 'bw',
        };
      } else if (pr === 'exam') {
        state.print = {
          ...state.print,
          fontSizePx: 11.0,
          lineHeight: 1.38,
          marginMm: 7,
          columnCount: 2,
          inkMode: 'eco',
        };
      } else if (pr === 'large') {
        state.print = {
          ...state.print,
          fontSizePx: 13.5,
          lineHeight: 1.48,
          marginMm: 10,
          columnCount: 1,
          inkMode: 'full',
        };
      }
      savePrintState(state.print);
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-orient]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const orient = btn.dataset.orient as 'portrait' | 'landscape';
      state.print.orientation = orient;
      if (orient === 'portrait' && state.print.columnCount === 3) state.print.columnCount = 2;
      savePrintState(state.print);
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-cols]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cols = Number(btn.dataset.cols) as 1 | 2 | 3;
      state.print.columnCount = cols;
      if (cols === 3) state.print.orientation = 'landscape';
      savePrintState(state.print);
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-ink]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.print.inkMode = btn.dataset.ink as 'full' | 'eco' | 'bw';
      savePrintState(state.print);
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-scale]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.print.realPhysicalScale = btn.dataset.scale === 'real';
      if (state.print.realPhysicalScale) state.tab = 'notes';
      savePrintState(state.print);
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-font-style]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const handwritten = btn.dataset.fontStyle === 'kalam';
      state.print.useHandwrittenFont = handwritten;
      state.settings.useHandwrittenFont = handwritten;
      saveSettings(state.settings);
      savePrintState(state.print);
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-lh]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.print.lineHeight = Number(btn.dataset.lh || 1.4);
      savePrintState(state.print);
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-margin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.print.marginMm = Number(btn.dataset.margin || 8);
      savePrintState(state.print);
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-pyq-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const raw = btn.dataset.pyqFilter;
      const mode: PyqFilterMode =
        raw === 'repeated_vvi' ? 'repeated_vvi' : raw === 'unique_only' ? 'unique_only' : 'all';
      state.print.pyqFilterMode = mode;
      state.settings.pyqFilterMode = mode;
      saveSettings(state.settings);
      savePrintState(state.print);
      renderApp();
    });
  });

  document.getElementById('btnFontMinus')?.addEventListener('click', () => {
    state.print.fontSizePx = Math.max(8.5, Number((state.print.fontSizePx - 0.5).toFixed(1)));
    savePrintState(state.print);
    renderApp();
  });
  document.getElementById('btnFontPlus')?.addEventListener('click', () => {
    state.print.fontSizePx = Math.min(14.5, Number((state.print.fontSizePx + 0.5).toFixed(1)));
    savePrintState(state.print);
    renderApp();
  });
  (document.getElementById('rangeFontSize') as HTMLInputElement | null)?.addEventListener('input', (e) => {
    state.print.fontSizePx = Number((e.target as HTMLInputElement).value);
    savePrintState(state.print);
    renderApp();
  });
  (document.getElementById('chkHideAns') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.hideAnswers = (e.target as HTMLInputElement).checked;
    savePrintState(state.print);
    renderApp();
  });
  (document.getElementById('chkShowTheory') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeTheory = (e.target as HTMLInputElement).checked;
    savePrintState(state.print);
    renderApp();
  });
  (document.getElementById('chkShowDiag') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeDiagrams = (e.target as HTMLInputElement).checked;
    savePrintState(state.print);
    renderApp();
  });
  (document.getElementById('chkShowTbl') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeTables = (e.target as HTMLInputElement).checked;
    savePrintState(state.print);
    renderApp();
  });
  (document.getElementById('chkShowVvi') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeVvi = (e.target as HTMLInputElement).checked;
    savePrintState(state.print);
    renderApp();
  });
  (document.getElementById('chkShowObjPyq') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeObjectivePyqs = (e.target as HTMLInputElement).checked;
    savePrintState(state.print);
    renderApp();
  });
  (document.getElementById('chkShowShortPyq') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeShortPyqs = (e.target as HTMLInputElement).checked;
    savePrintState(state.print);
    renderApp();
  });
  (document.getElementById('chkShowLongPyq') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeLongPyqs = (e.target as HTMLInputElement).checked;
    savePrintState(state.print);
    renderApp();
  });
  (document.getElementById('chkShowExpected2027') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeExpected2027 = (e.target as HTMLInputElement).checked;
    savePrintState(state.print);
    renderApp();
  });
  (document.getElementById('chkShowHeader') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includePageHeader = (e.target as HTMLInputElement).checked;
    savePrintState(state.print);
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
    state.builderSubjectId = (e.target as HTMLSelectElement).value;
    state.builderSelectedChapters.clear();
    state.builderChapterSearch = '';
    renderApp();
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

  // Compact Dashboard Segmented Tabs, Board Pickers, Quick Revision Modal & Collapsible Builder
  document.querySelectorAll<HTMLButtonElement>('[data-dash-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.dashTab as 'revision' | 'board' | 'custom';
      if (next === 'revision' || next === 'board' || next === 'custom') {
        state.dashTab = next;
        renderApp();
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-open-qr]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const next = (btn.dataset.openQr as 'flashcards' | 'rapid_sheet' | 'sprint' | 'mistakes') || 'flashcards';
      state.qrMode = next;
      state.qrModalOpen = true;
      await ensureSubjectLoaded(state.qrSubjectId);
      renderApp();
    });
  });

  document.getElementById('btnCloseQrModal')?.addEventListener('click', () => {
    stopQrSprintTimer();
    state.qrModalOpen = false;
    renderApp();
  });

  document.getElementById('qrModalOverlay')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      stopQrSprintTimer();
      state.qrModalOpen = false;
      renderApp();
    }
  });

  document.getElementById('btnToggleCustomBuilder')?.addEventListener('click', () => {
    state.builderExpanded = !state.builderExpanded;
    renderApp();
  });

  (document.getElementById('dashBoardSubject') as HTMLSelectElement | null)?.addEventListener('change', (e) => {
    state.boardSubId = (e.target as HTMLSelectElement).value;
    renderApp();
  });

  (document.getElementById('dashBoardYearSel') as HTMLSelectElement | null)?.addEventListener('change', (e) => {
    state.boardModelYear = (e.target as HTMLSelectElement).value;
    renderApp();
  });

  // Smart Quick Revision Studio Events (Web Dashboard)
  document.querySelectorAll<HTMLButtonElement>('[data-web-qr-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = (btn.dataset.webQrTab as 'flashcards' | 'rapid_sheet' | 'sprint' | 'mistakes') || 'flashcards';
      if (state.qrMode === 'sprint' && next !== 'sprint') stopQrSprintTimer();
      state.qrMode = next;
      renderApp();
    });
  });
  (document.getElementById('webQrSubSel') as HTMLSelectElement | null)?.addEventListener('change', async (e) => {
    state.qrSubjectId = (e.target as HTMLSelectElement).value;
    const loaded = await ensureSubjectLoaded(state.qrSubjectId);
    state.qrChapterId = loaded.chapters[0]?.id || 1;
    state.qrCardIdx = 0;
    state.qrCardFlipped = false;
    state.qrSprint = null;
    stopQrSprintTimer();
    renderApp();
  });
  (document.getElementById('webQrChSel') as HTMLSelectElement | null)?.addEventListener('change', (e) => {
    state.qrChapterId = Number((e.target as HTMLSelectElement).value || 1);
    state.qrCardIdx = 0;
    state.qrCardFlipped = false;
    renderApp();
  });
  document.getElementById('webQrFlipCard')?.addEventListener('click', (e) => {
    state.qrCardFlipped = !state.qrCardFlipped;
    (e.currentTarget as HTMLElement).classList.toggle('flipped', state.qrCardFlipped);
  });
  document.querySelectorAll<HTMLButtonElement>('[data-web-qr-rate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const status = btn.dataset.webQrRate === 'known' ? 'known' : 'revise';
      const cid = btn.dataset.webQrCard;
      if (cid) {
        const prev = state.quickRev.cardMastery[cid]?.count || 0;
        state.quickRev.cardMastery[cid] = { status, count: prev + 1, updatedAt: Date.now() };
        saveQuickRevState(state.quickRev);
      }
      state.qrCardFlipped = false;
      state.qrCardIdx++;
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-web-qr-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.webQrNav || 1);
      const sub = state.subjectCache.get(state.qrSubjectId);
      const ch = sub?.chapters.find((c) => c.id === state.qrChapterId) || sub?.chapters[0];
      const total = Math.max(1, buildWebChapterFlashcards(state.qrSubjectId, ch).length);
      state.qrCardIdx = (state.qrCardIdx + delta + total) % total;
      state.qrCardFlipped = false;
      renderApp();
    });
  });
  document.getElementById('btnWebStartQrSprint')?.addEventListener('click', () => {
    void startWebRapidFireSprint(state.qrSubjectId, state.qrChapterId);
  });
  document.getElementById('btnWebCancelQrSprint')?.addEventListener('click', () => {
    stopQrSprintTimer();
    state.qrSprint = null;
    renderApp();
  });
  document.getElementById('btnWebNextQrSprint')?.addEventListener('click', () => {
    if (!state.qrSprint) return;
    if (state.qrSprint.idx + 1 < state.qrSprint.mcqs.length) {
      state.qrSprint.idx++;
      renderApp();
    } else {
      finishWebRapidFireSprint();
    }
  });
  document.querySelectorAll<HTMLButtonElement>('[data-web-qr-sprint-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sp = state.qrSprint;
      if (!sp || sp.finished || sp.answers[sp.idx] !== undefined) return;
      const oi = Number(btn.dataset.webQrSprintOpt);
      sp.answers[sp.idx] = oi;
      const curM = sp.mcqs[sp.idx];
      if (oi !== curM.correctIndex) {
        recordQuickRevMistake(sp.subjectId, curM.chapterId || sp.chapterId, curM);
      } else {
        clearQuickRevMistake(`${sp.subjectId}_${curM.chapterId || 1}_${hashStr(curM.question.slice(0, 80))}`);
      }
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-web-qr-reveal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.webQrReveal || '';
      state.qrDrillRevealed[id] = !state.qrDrillRevealed[id];
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-web-qr-master]').forEach((btn) => {
    btn.addEventListener('click', () => {
      clearQuickRevMistake(btn.dataset.webQrMaster || '');
      renderApp();
    });
  });
  document.getElementById('btnWebClearAllMistakes')?.addEventListener('click', () => {
    state.quickRev.mistakes = [];
    saveQuickRevState(state.quickRev);
    renderApp();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-dash-act]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const act = btn.dataset.dashAct;
      const bSub = state.subjectsIndex.find((s) => s.id === state.builderSubjectId);
      if (act === 'toggle-medium') {
        state.settings.studyMedium = state.settings.studyMedium === 'en' ? 'hi' : 'en';
        saveSettings(state.settings);
        renderApp();
      } else if (act === 'open-share-apk') {
        state.shareApkStatusText = '';
        state.shareApkModalOpen = true;
        renderApp();
      } else if (act === 'ch-select-all') {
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
      } else if (act === 'apply-board-preset') {
        const bp = getBoardBlueprint(state.builderSubjectId);
        state.builderMcqCount = bp.mcqTotal;
        state.builderShortCount = bp.shortTotal;
        state.builderLongCount = bp.longTotal;
        state.builderDurationMin = bp.durationMin;
        state.builderSelectedChapters.clear();
        renderApp();
      } else if (act === 'start-custom-test') {
        const bp = getBoardBlueprint(state.builderSubjectId);
        const matchesOfficial =
          state.builderMcqCount >= bp.mcqTotal && state.builderSelectedChapters.size === 0;
        await startCustomTest(
          state.builderSubjectId,
          Array.from(state.builderSelectedChapters),
          state.builderMcqCount,
          state.builderShortCount,
          state.builderLongCount,
          state.builderDurationMin,
          matchesOfficial,
          undefined,
          state.builderDifficulty,
          state.builderPracticeMode,
        );
      } else if (act === 'export-custom-pdf') {
        const bp = getBoardBlueprint(state.builderSubjectId);
        const matchesOfficial =
          state.builderMcqCount >= bp.mcqTotal && state.builderSelectedChapters.size === 0;
        const session = await buildQuestionPoolSession(
          state.builderSubjectId,
          Array.from(state.builderSelectedChapters),
          state.builderMcqCount,
          state.builderShortCount,
          state.builderLongCount,
          state.builderDurationMin,
          matchesOfficial,
          state.builderDifficulty,
          state.builderPracticeMode,
        );
        printTestSessionAsA4Paper(session);
      } else if (act === 'launch-official-latest') {
        const paperId = btn.dataset.paperId || 'bseb-biology-2026';
        await ensureModelPapersLoaded();
        await startModelPaper(paperId);
      } else if (act === 'browse-official-sets') {
        state.activeCategory = 'models';
        state.filterSubject = state.boardSubId || 'all';
        state.activeTest = null;
        state.tab = 'tests';
        await ensureModelPapersLoaded();
        renderApp();
      } else if (act === 'launch-pyq-vvi') {
        const subId = btn.dataset.sub || state.boardSubId || 'biology';
        await startCustomTest(subId, [], 30, 8, 3, 45, false, undefined, 'vvi', 'instant');
      } else if (act === 'launch-pyq-unique') {
        const subId = btn.dataset.sub || state.boardSubId || 'biology';
        await startCustomTest(subId, [], 35, 6, 2, 45, false, undefined, 'ncert', 'instant');
      } else if (act === 'launch-expected-2027') {
        const subId = btn.dataset.sub || state.boardSubId || 'biology';
        await ensureModelPapersLoaded();
        await startModelPaper(`expected-2027-${subId}`);
      } else if (act === 'quick-2026') {
        await startModelPaper('bseb-biology-2026');
      } else if (act === 'resume-test' && state.analytics.resumableTest) {
        state.activeTest = state.analytics.resumableTest;
        state.cbtChoiceNotice = '';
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
    const title = `2011–2026 PYQ Test — ${subSummary?.nameHindi || state.pyqSubjectId}${chIds.length ? ` (Ch ${chIds.join(', ')})` : ' (Full Syllabus)'}`;
    const bp = getBoardBlueprint(state.pyqSubjectId);
    await startCustomTest(
      state.pyqSubjectId,
      chIds,
      chIds.length ? 30 : bp.mcqTotal,
      chIds.length ? 8 : bp.shortTotal,
      chIds.length ? 3 : bp.longTotal,
      chIds.length ? state.pyqTimerMin : bp.durationMin,
      chIds.length === 0,
      title,
      'board',
      state.launchPracticeMode,
    );
  });

  // Live CBT Events
  document.getElementById('btnDismissChoiceNotice')?.addEventListener('click', () => {
    state.cbtChoiceNotice = '';
    renderApp();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-cbt-sec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeSection = btn.dataset.cbtSec as 'A' | 'B' | 'C';
      state.cbtChoiceNotice = '';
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
    state.cbtChoiceNotice = '';
    renderApp();
  });
  document.getElementById('btnCbtBackArchive')?.addEventListener('click', () => {
    state.activeTest = null;
    state.cbtChoiceNotice = '';
    renderApp();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-mcq-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = state.activeTest;
      if (!t || t.submitted) return;
      const qi = Number(btn.dataset.mcqQ);
      const oi = Number(btn.dataset.mcqO);
      const alreadyPicked = t.mcqAnswers[qi];
      if (alreadyPicked === oi) {
        delete t.mcqAnswers[qi];
        state.cbtChoiceNotice = '';
      } else if (alreadyPicked === undefined && Object.keys(t.mcqAnswers).length >= t.mcqChoiceCap) {
        state.cbtChoiceNotice = `BSEB Choice Limit: You have already attempted ${t.mcqChoiceCap} of ${t.mcqs.length} MCQs. Tap any selected option again to unselect it first.`;
        renderApp();
        return;
      } else {
        t.mcqAnswers[qi] = oi;
        state.cbtChoiceNotice = '';
        if (t.practiceMode === 'instant') {
          const m = t.mcqs[qi];
          if (m) {
            if (oi !== m.correctIndex) {
              recordQuickRevMistake(t.subjectId, m.chapterId || 1, m);
            } else {
              clearQuickRevMistake(`${t.subjectId}_${m.chapterId || 1}_${hashStr(m.question.slice(0, 80))}`);
            }
          }
        }
      }
      state.analytics.resumableTest = t;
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
      const t = state.activeTest;
      if (!t || t.submitted) return;
      const idx = Number(btn.dataset.shortSc);
      const val = Number(btn.dataset.val);
      if (t.shortScores[idx] === val) {
        delete t.shortScores[idx];
        state.cbtChoiceNotice = '';
      } else if (t.shortScores[idx] === undefined && Object.keys(t.shortScores).length >= t.shortChoiceCap) {
        state.cbtChoiceNotice = `Section B Limit: You have already self-scored ${t.shortChoiceCap} of ${t.shortQuestions.length} Short Questions. Tap a selected score again to clear it first.`;
        renderApp();
        return;
      } else {
        t.shortScores[idx] = val;
        state.cbtChoiceNotice = '';
      }
      state.analytics.resumableTest = t;
      persistAnalytics();
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-long-sc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = state.activeTest;
      if (!t || t.submitted) return;
      const idx = Number(btn.dataset.longSc);
      const val = Number(btn.dataset.val);
      if (t.longScores[idx] === val) {
        delete t.longScores[idx];
        state.cbtChoiceNotice = '';
      } else if (t.longScores[idx] === undefined && Object.keys(t.longScores).length >= t.longChoiceCap) {
        state.cbtChoiceNotice = `Section C Limit: You have already self-scored ${t.longChoiceCap} of ${t.longQuestions.length} Long Questions. Tap a selected score again to clear it first.`;
        renderApp();
        return;
      } else {
        t.longScores[idx] = val;
        state.cbtChoiceNotice = '';
      }
      state.analytics.resumableTest = t;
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
    const validSub = state.subjectsIndex.some(
      (s) => s.id === state.activeSubjectId && isSubjectEnabled(s.id),
    )
      ? state.activeSubjectId
      : 'biology';
    state.activeSubjectId = validSub;
    state.builderSubjectId = validSub;
    state.qrSubjectId = validSub;
    state.boardSubId = validSub;
    state.pyqSubjectId = validSub;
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
