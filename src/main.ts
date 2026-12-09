import {
  renderD3ChapterCompletionChart,
  renderD3PerformanceTrendChart,
  type DashboardChartsOptions,
} from './charts/dashboardCharts';
import {
  BSEB_2027_TIMETABLE,
  type BsebOfficialNotice,
  type OfficialEbooksCatalog,
  computeExamCountdown,
  getRollingSevenDayStreak,
  autoGradeSubjectiveAnswer,
  type SubjectiveRubricResult,
} from './data/bseb2027Data';
import {
  noticeSyncManager,
  normalizeNoticeCategory,
  type NoticeCategoryFilter,
} from './data/noticeSyncManager';
import {
  evaluateBsebChoiceRule,
  scheduleSpacedCard,
  isSpacedCardDue,
  getNextReviewBadge,
  getLocalDateKey,
  extractChapterSvgDiagrams,
  buildMaskedDiagramQuiz,
  buildInteractiveDiagramSvg,
  getDiagramPartNote,
  buildLastHourSubjectDigest,
  buildLastHourA4PrintHtml,
  type SpacedCardRecord,
  type DiagramLabMode,
} from './data/examMasteryTools';
import {
  type NcertTopic,
  type TopicTaxonomyMap,
  getChapterNcertTopics,
  getFlatNcertSubTopics,
  matchExactNcertSubTopic,
  filterItemsByTopicScope,
  prioritizeItemsByTopicScope,
  getSelectedTopicBadges,
  countSelectedHierarchy,
  expandHierarchyDraftSelection,
  computeTreeSelectionStates,
  toggleHierarchyNodeSelection,
  compactHierarchySelectionForApply,
} from './data/topicTaxonomyTools';
import {
  CURATED_FORMULA_BANK,
  FORMULA_SUBJECT_TABS,
  splitFormulaExpression,
  type FormulaPocketEntry,
} from './data/formulaPocketSheet';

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
  layer?: 1 | 2 | 3 | 4;
  topicId?: string;
  topicCode?: string;
  subTopicId?: string;
  topicHi?: string;
  topicEn?: string;
  _source?: string;
  _difficulty?: string;
}

interface BankFlashcardItem {
  id: string;
  chapterId?: number;
  topicId?: string;
  topicCode?: string;
  subTopicId?: string;
  topicHi?: string;
  topicEn?: string;
  frontHi: string;
  frontEn?: string;
  backHi: string;
  backEn?: string;
  kind?: string;
}

interface BankTrueFalseItem {
  id: string;
  chapterId?: number;
  topicId?: string;
  topicHi?: string;
  topicEn?: string;
  statementHi: string;
  statementEn?: string;
  isTrue: boolean;
  explanationHi?: string;
  explanationEn?: string;
}

interface BankMatchPairItem {
  id: string;
  chapterId?: number;
  topicId?: string;
  leftHi: string;
  leftEn?: string;
  rightHi: string;
  rightEn?: string;
}

interface BankQuickRevPoint {
  id: string;
  chapterId?: number;
  topicCode?: string;
  topicHi?: string;
  topicEn?: string;
  pointHi: string;
  pointEn?: string;
}

interface PracticeExtraSubjectBank {
  mcqs?: McqItem[];
  shortQuestions?: SubjectiveItem[];
  longQuestions?: SubjectiveItem[];
  flashcards?: BankFlashcardItem[];
  bioDefinitions?: BankFlashcardItem[];
  quickRevisionPoints?: BankQuickRevPoint[];
  trueFalse?: BankTrueFalseItem[];
  matchPairs?: BankMatchPairItem[];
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
  kind?: 'mcq' | 'short' | 'long';
  question: string;
  questionEn?: string;
  options: string[];
  optionsEn?: string[];
  correctIndex: number;
  explanation?: string;
  explanationEn?: string;
  modelPoints?: string[];
  modelPointsEn?: string[];
  missedPoints?: string[];
  awardedScore?: number;
  maxMarks?: number;
  subTopicId?: string;
  subTopicCode?: string;
  subTopicLabel?: string;
  unitLabel?: string;
  year?: string;
  missedAt: number;
}

interface TopicMasteryStat {
  subjectId: string;
  chapterId: number;
  topic: string;
  subTopicId?: string;
  subTopicCode?: string;
  unitLabel?: string;
  correct: number;
  total: number;
  errors?: number;
  lastSource?: 'mcq' | 'short' | 'long' | 'rev';
  lastSeenMs: number;
}

interface QuickRevState {
  cardMastery: Record<string, SpacedCardRecord>;
  mistakes: QuickRevMistake[];
  sprintBestScore: number;
  sprintsCompleted: number;
  topicStats: Record<string, TopicMasteryStat>;
  dailyProgress?: {
    date: string;
    chaptersDone: string[];
    cardsReviewed: number;
    testsDone: number;
  };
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
  diagram?: { title?: string; titleEn?: string; caption?: string; svgMarkup?: string } | null;
  fullNotesHtml?: string;
  fullNotesHtmlEn?: string;
  ncertTopics?: NcertTopic[];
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
  mcqAttempted?: number;
  mcqIgnoredExtra?: number;
  shortEarned: number;
  shortMax: number;
  shortIgnoredExtra?: number;
  longEarned: number;
  longMax: number;
  longIgnoredExtra?: number;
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
  weakSubTopics?: Array<{
    subjectId: string;
    chapterId: number;
    unitLabel: string;
    subTopicCode: string;
    subTopicLabel: string;
    source: 'mcq' | 'short' | 'long';
    scoreText: string;
  }>;
  mistakesAddedCount?: number;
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
  includeSolvedExamples: boolean;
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

type ActiveTab = 'dashboard' | 'notes' | 'revision' | 'tests';
type ExportScope = 'single' | 'unit' | 'custom' | 'book';
type ThemeMode = 'amoled' | 'high-contrast' | 'light' | 'sepia' | 'navy' | 'forest' | 'system';
type PresetPref = 'pocket' | 'exam' | 'large';
type QrMode =
  | 'chapter_quiz'
  | 'flashcards'
  | 'due_today'
  | 'weak_topics'
  | 'diagram_quiz'
  | 'last_hour'
  | 'rapid_sheet'
  | 'sprint'
  | 'true_false'
  | 'fill_blank'
  | 'autoplay'
  | 'match'
  | 'mistakes';

interface ChapterQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  subTopicLabel: string;
  subTopicMeta?: SubTopicRouteMeta;
  year?: string;
  rawMcq: McqItem;
}

interface ChapterQuizSession {
  subjectId: string;
  chapterId: number;
  chapterTitle: string;
  isUrdu: boolean;
  questions: ChapterQuizQuestion[];
  idx: number;
  answers: Record<number, number>;
  startedAt: number;
  finishedAt: number | null;
  finished: boolean;
  reviewFilter: 'all' | 'missed';
}

interface ChapterQuizScoreRecord {
  bestScore: number;
  total: number;
  attempts: number;
  lastScore: number;
  lastPlayedAt: number;
}

interface ChapterFocusStat {
  totalMinutes: number;
  sessionsCount: number;
  lastFocusedAt: number;
}

interface FocusSessionLogEntry {
  id: string;
  subjectId: string;
  chapterId: number;
  chapterTitle: string;
  plannedMin: number;
  actualMin: number;
  completed: boolean;
  endedAt: number;
}

interface FocusTrackerStore {
  byChapter: Record<string, ChapterFocusStat>;
  history: FocusSessionLogEntry[];
}
type NotesViewMode = 'subjects' | 'units' | 'reader';

interface BottomSheetOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface BottomSheetState {
  mode: 'single' | 'hierarchy';
  target: string;
  title: string;
  searchable?: boolean;
  searchQuery: string;
  selectedValue: string;
  options: BottomSheetOption[];
  // For Subject -> Unit -> Multi-Chapter -> Multi-Topic -> Multi-Sub-Topic hierarchy picker
  subjectId?: string;
  lockedSubject?: boolean;
  returnToPdfBuilder?: boolean;
  selectedChapterIds?: number[];
  expandedUnitIds?: string[];
  selectedTopicIds?: string[];
  selectedSubTopicIds?: string[];
  expandedChapterIds?: number[];
  expandedTopicIds?: string[];
}

interface MatchPairItem {
  id: string;
  left: string;
  right: string;
}

interface MatchRoundState {
  key: string;
  leftItems: Array<{ id: string; text: string }>;
  rightItems: Array<{ id: string; text: string }>;
  selectedLeft: string | null;
  selectedRight?: string | null;
  matchedIds: string[];
  wrongPair: { left: string; right: string } | null;
  attempts: number;
}

let qrDelegatedClickBound = false;
let qrDiagWrongResetTimer: number | null = null;
let qrMatchWrongResetTimer: number | null = null;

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

interface AppVersionInfo {
  versionName: string;
  versionCode: number;
  otaBundleVersion: string;
  otaGeneratedAt: string;
  otaFileCount: number;
  otaLastSyncedMs: number;
  readyApkTag: string;
  isAndroidApp: boolean;
}

const ANALYTICS_KEY = 'bseb_notes_studio_analytics_v2';
const PREFS_KEY = 'bseb_notes_studio_settings_v1';
const BOOKMARKS_KEY = 'bseb_notes_studio_bookmarks_v1';
const COMPLETED_CHAPTERS_KEY = 'bseb_notes_studio_completed_chapters_v1';
const QUICK_REV_KEY = 'bseb_quick_revision_v1';
const ACTIVE_DATES_KEY = 'bseb_active_study_dates_v1';
const SEEN_NOTICES_KEY = 'bseb_seen_notices_v1';
const DL_EBOOKS_KEY = 'bseb_downloaded_ebooks_v1';
const SEEN_HISTORY_KEY = 'bseb_seen_history_v1';
const ONBOARDING_DONE_KEY = 'bseb_onboarding_done';
const GITHUB_LATEST_API = 'https://api.github.com/repos/tanveer97082/Bihar-board-notes-pro/releases/latest';
const GITHUB_RELEASES_WEB_URL = 'https://github.com/tanveer97082/Bihar-board-notes-pro/releases/latest';

// ==================== SMART ANTI-REPETITION HISTORY ENGINE ====================
type SeenHistoryMap = Record<string, number>;

function loadSeenHistory(): SeenHistoryMap {
  try {
    const raw = localStorage.getItem(SEEN_HISTORY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as SeenHistoryMap) : {};
  } catch {
    return {};
  }
}

function saveSeenHistory(map: SeenHistoryMap): void {
  try {
    const entries = Object.entries(map);
    const trimmed =
      entries.length > 1800
        ? Object.fromEntries(entries.sort((a, b) => b[1] - a[1]).slice(0, 1500))
        : map;
    localStorage.setItem(SEEN_HISTORY_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore storage errors
  }
}

function recordSeenItem(scopeKey: string, itemId: string): void {
  if (!itemId) return;
  const fullKey = `${scopeKey}::${itemId}`;
  state.seenHistory[fullKey] = Date.now();
  saveSeenHistory(state.seenHistory);
}

function recordSeenBatch(scopeKey: string, itemIds: string[]): void {
  if (!itemIds.length) return;
  const now = Date.now();
  itemIds.forEach((id, idx) => {
    if (id) state.seenHistory[`${scopeKey}::${id}`] = now + idx;
  });
  saveSeenHistory(state.seenHistory);
}

function getSeenTimestamp(scopeKey: string, itemId: string): number {
  return Number(state.seenHistory[`${scopeKey}::${itemId}`] || 0);
}

function sortByAntiRepetition<T>(
  items: T[],
  scopeKey: string,
  getId: (item: T) => string,
  shuffleSeed = 0,
): { ordered: T[]; unseenCount: number } {
  const unseen: T[] = [];
  const seen: Array<{ item: T; ts: number }> = [];
  items.forEach((item) => {
    const ts = getSeenTimestamp(scopeKey, getId(item));
    if (ts === 0) unseen.push(item);
    else seen.push({ item, ts });
  });
  const orderedUnseen = shuffleSeed > 0 ? seededShuffle(unseen, shuffleSeed) : unseen;
  // Oldest seen first so items never repeat back-to-back
  seen.sort((a, b) => a.ts - b.ts);
  return {
    ordered: [...orderedUnseen, ...seen.map((s) => s.item)],
    unseenCount: unseen.length,
  };
}

function resetSeenHistoryForScope(scopePrefix: string): void {
  Object.keys(state.seenHistory).forEach((k) => {
    if (k.startsWith(scopePrefix)) delete state.seenHistory[k];
  });
  saveSeenHistory(state.seenHistory);
}

function isOnboardingDone(): boolean {
  try {
    return localStorage.getItem(ONBOARDING_DONE_KEY) === '1';
  } catch {
    return true;
  }
}

function markOnboardingDone(): void {
  try {
    localStorage.setItem(ONBOARDING_DONE_KEY, '1');
  } catch {
    // ignore
  }
}

function classifyMcqLayer(m: McqItem): 1 | 2 | 3 | 4 {
  if (m.layer === 1 || m.layer === 2 || m.layer === 3 || m.layer === 4) return m.layer;
  const src = String(m._source || m.source || '').toLowerCase();
  const diff = String(m._difficulty || m.difficulty || '').toLowerCase();
  const qText = `${m.question || ''} ${m.questionEn || ''}`.toLowerCase();
  const yr = String(m.year || '');
  if (
    diff.includes('hard') ||
    diff.includes('hots') ||
    src.includes('hots') ||
    /assertion|अभिकथन|calculate|गणना|numerical|evaluate|ज्ञात करें|मान ज्ञात/.test(qText)
  ) {
    return 4;
  }
  if (
    diff === 'vvi' ||
    src === 'expected2027' ||
    src === 'pyq' ||
    (m.variants && m.variants.length > 0) ||
    yr.split(',').length >= 2 ||
    /202[1-7]/.test(yr)
  ) {
    return 3;
  }
  if (
    diff === 'easy' ||
    diff === 'foundation' ||
    /si\s*(unit|मात्रक)|मात्रक|इकाई|definition|परिभाषा|कहलाता है|is called|formula|सूत्र|खोज|discovered|father of/.test(qText)
  ) {
    return 1;
  }
  return 2;
}

function getTodayIsoLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadActiveStudyDates(): string[] {
  try {
    const raw = localStorage.getItem(ACTIVE_DATES_KEY);
    const arr = raw ? (JSON.parse(raw) as unknown) : [];
    const list = Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string') : [];
    const today = getTodayIsoLocal();
    if (!list.includes(today)) list.push(today);
    return list.slice(-45);
  } catch {
    return [getTodayIsoLocal()];
  }
}

function recordTodayStudyActivity(): void {
  const today = getTodayIsoLocal();
  if (!state.activeStudyDates.includes(today)) {
    state.activeStudyDates.push(today);
    state.activeStudyDates = state.activeStudyDates.slice(-45);
  }
  try {
    localStorage.setItem(ACTIVE_DATES_KEY, JSON.stringify(state.activeStudyDates));
  } catch {
    // ignore storage errors
  }
}

function loadSeenNoticeIds(): string[] {
  try {
    const raw = localStorage.getItem(SEEN_NOTICES_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveSeenNoticeIds(ids: string[]): void {
  try {
    localStorage.setItem(SEEN_NOTICES_KEY, JSON.stringify(ids.slice(-120)));
  } catch {
    // ignore
  }
}

function loadDownloadedEbooks(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(DL_EBOOKS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : {};
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function saveDownloadedEbooks(map: Record<string, boolean>): void {
  try {
    localStorage.setItem(DL_EBOOKS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function loadQuickRevState(): QuickRevState {
  const todayKey = getLocalDateKey();
  const defaults: QuickRevState = {
    cardMastery: {},
    mistakes: [],
    sprintBestScore: 0,
    sprintsCompleted: 0,
    topicStats: {},
    dailyProgress: { date: todayKey, chaptersDone: [], cardsReviewed: 0, testsDone: 0 },
  };
  try {
    const raw = localStorage.getItem(QUICK_REV_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<QuickRevState>;
    const dp = parsed.dailyProgress && parsed.dailyProgress.date === todayKey
      ? {
          date: todayKey,
          chaptersDone: Array.isArray(parsed.dailyProgress.chaptersDone) ? parsed.dailyProgress.chaptersDone : [],
          cardsReviewed: Number(parsed.dailyProgress.cardsReviewed || 0),
          testsDone: Number(parsed.dailyProgress.testsDone || 0),
        }
      : defaults.dailyProgress;
    return {
      cardMastery: parsed.cardMastery && typeof parsed.cardMastery === 'object' ? parsed.cardMastery : {},
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      sprintBestScore: Number(parsed.sprintBestScore || 0),
      sprintsCompleted: Number(parsed.sprintsCompleted || 0),
      topicStats: parsed.topicStats && typeof parsed.topicStats === 'object' ? parsed.topicStats : {},
      dailyProgress: dp,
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

const SAVED_QUESTIONS_KEY = 'bseb_saved_questions_v1';

interface SavedQuestionBookmark {
  key: string;
  kind: 'mcq' | 'short' | 'long';
  subjectId: string;
  subjectHindi: string;
  chapterId: number;
  chapterTitle: string;
  question: string;
  questionEn?: string;
  options?: string[];
  optionsEn?: string[];
  correctIndex?: number;
  explanation?: string;
  explanationEn?: string;
  answerPoints?: string[];
  answerPointsEn?: string[];
  year?: string;
  savedAt: number;
}

function loadSavedQuestions(): SavedQuestionBookmark[] {
  try {
    const bridge = (
      window as unknown as { AndroidBridge?: { getSavedQuestionsJson?: () => string } }
    ).AndroidBridge;
    const nativeRaw = bridge?.getSavedQuestionsJson?.();
    if (nativeRaw && nativeRaw.trim().startsWith('[')) {
      const parsed = JSON.parse(nativeRaw);
      if (Array.isArray(parsed)) {
        try {
          localStorage.setItem(SAVED_QUESTIONS_KEY, JSON.stringify(parsed.slice(0, 200)));
        } catch {
          // ignore localStorage mirror errors
        }
        return parsed as SavedQuestionBookmark[];
      }
    }
    const raw = localStorage.getItem(SAVED_QUESTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedQuestionBookmark[]) : [];
  } catch {
    return [];
  }
}

function saveSavedQuestions(list: SavedQuestionBookmark[]): void {
  const payload = JSON.stringify(list.slice(0, 200));
  try {
    localStorage.setItem(SAVED_QUESTIONS_KEY, payload);
  } catch {
    // ignore storage errors
  }
  try {
    const bridge = (
      window as unknown as { AndroidBridge?: { saveSavedQuestionsJson?: (json: string) => void } }
    ).AndroidBridge;
    bridge?.saveSavedQuestionsJson?.(payload);
  } catch {
    // ignore bridge errors on web preview
  }
}

function questionBookmarkKey(subjectId: string, kind: 'mcq' | 'short' | 'long', questionText: string): string {
  return `${subjectId}_${kind}_${hashStr((questionText || '').trim().slice(0, 90))}`;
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

function chapterCompletionKey(subjectId: string, chapterId: number): string {
  return `${subjectId}:${chapterId}`;
}

function loadCompletedChapters(): Record<string, number> {
  const result: Record<string, number> = {};
  const absorb = (raw: string | null | undefined) => {
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        parsed.forEach((k) => {
          if (typeof k === 'string' && k.includes(':')) result[k] = Date.now();
        });
      } else if (parsed && typeof parsed === 'object') {
        Object.entries(parsed as Record<string, unknown>).forEach(([k, v]) => {
          if (k.includes(':') && v) {
            result[k] = typeof v === 'number' ? v : Date.now();
          }
        });
      }
    } catch {
      // ignore malformed JSON
    }
  };
  try {
    const bridge = (
      window as unknown as { AndroidBridge?: { getCompletedChaptersJson?: () => string } }
    ).AndroidBridge;
    if (bridge?.getCompletedChaptersJson) {
      absorb(bridge.getCompletedChaptersJson());
      try {
        localStorage.setItem(COMPLETED_CHAPTERS_KEY, JSON.stringify(result));
      } catch {
        // ignore storage errors
      }
      return result;
    }
  } catch {
    // ignore bridge errors on web
  }
  try {
    absorb(localStorage.getItem(COMPLETED_CHAPTERS_KEY));
  } catch {
    // ignore storage errors
  }
  return result;
}

function saveCompletedChapters(map: Record<string, number>): void {
  const serialized = JSON.stringify(map);
  try {
    localStorage.setItem(COMPLETED_CHAPTERS_KEY, serialized);
  } catch {
    // ignore storage errors
  }
  try {
    const bridge = (
      window as unknown as { AndroidBridge?: { saveCompletedChaptersJson?: (json: string) => void } }
    ).AndroidBridge;
    bridge?.saveCompletedChaptersJson?.(serialized);
  } catch {
    // ignore bridge errors on web
  }
}

function isChapterCompleted(subjectId: string, chapterId: number): boolean {
  return Boolean(state.completedChapters[chapterCompletionKey(subjectId, chapterId)]);
}

function setChapterCompleted(subjectId: string, chapterId: number, done: boolean): boolean {
  const already = isChapterCompleted(subjectId, chapterId);
  if (already === done) return already;
  return toggleChapterCompleted(subjectId, chapterId);
}

function toggleChapterCompleted(subjectId: string, chapterId: number): boolean {
  const key = chapterCompletionKey(subjectId, chapterId);
  const next = { ...state.completedChapters };
  let completed = false;
  if (next[key]) {
    delete next[key];
    completed = false;
  } else {
    next[key] = Date.now();
    completed = true;
    const todayKey = getLocalDateKey();
    if (!state.quickRev.dailyProgress || state.quickRev.dailyProgress.date !== todayKey) {
      state.quickRev.dailyProgress = { date: todayKey, chaptersDone: [], cardsReviewed: 0, testsDone: 0 };
    }
    if (!state.quickRev.dailyProgress.chaptersDone.includes(key)) {
      state.quickRev.dailyProgress.chaptersDone.push(key);
    }
    saveQuickRevState(state.quickRev);
    recordTodayStudyActivity();
  }
  state.completedChapters = next;
  saveCompletedChapters(next);
  if (completed) {
    clearInProgressNote(subjectId, chapterId);
  }
  return completed;
}

function getDailyProgressToday(): { chaptersDone: string[]; cardsReviewed: number; testsDone: number } {
  const todayKey = getLocalDateKey();
  if (!state.quickRev.dailyProgress || state.quickRev.dailyProgress.date !== todayKey) {
    state.quickRev.dailyProgress = { date: todayKey, chaptersDone: [], cardsReviewed: 0, testsDone: 0 };
  }
  return state.quickRev.dailyProgress;
}

interface DueReviewItem {
  id: string;
  kind: 'card' | 'mistake';
  subjectId: string;
  chapterId: number;
  tag: string;
  front: string;
  back: string;
  topic?: string;
  intervalDays: number;
}

function buildDueTodayQueue(): DueReviewItem[] {
  const now = Date.now();
  const out: DueReviewItem[] = [];
  const seen = new Set<string>();

  // 1. Cards due for spaced repetition (status === 'revise' OR nextReviewAt <= now)
  Object.entries(state.quickRev.cardMastery || {}).forEach(([cid, entry]) => {
    if (!isSpacedCardDue(entry, now)) return;
    if (seen.has(cid)) return;
    seen.add(cid);
    if (entry.front && entry.back) {
      out.push({
        id: cid,
        kind: 'card',
        subjectId: entry.subjectId || state.qrSubjectId || 'biology',
        chapterId: entry.chapterId || 1,
        tag: entry.tag || `Spaced Recall (${entry.intervalDays || 1}d)`,
        front: entry.front,
        back: entry.back,
        topic: entry.topic,
        intervalDays: entry.intervalDays || 0,
      });
    }
  });

  // 2. Test mistakes automatically enter Due Today until mastered
  (state.quickRev.mistakes || []).forEach((mk) => {
    const id = `mk_${mk.id}`;
    if (seen.has(id)) return;
    seen.add(id);
    const useEnM = useEnglishFor(mk.subjectId);
    const opts = useEnM && mk.optionsEn?.length ? mk.optionsEn : mk.options;
    const qTxt = useEnM && mk.questionEn ? mk.questionEn : mk.question;
    const eTxt = useEnM && mk.explanationEn ? mk.explanationEn : mk.explanation || '';
    const ansText = opts[mk.correctIndex] || '';
    out.push({
      id: mk.id,
      kind: 'mistake',
      subjectId: mk.subjectId,
      chapterId: mk.chapterId || 1,
      tag: ui(`Missed in Test · Ch ${mk.chapterId || 1}`, `टेस्ट में गलत · Ch ${mk.chapterId || 1}`),
      front: qTxt,
      back: `✓ ${ansText}${eTxt ? ` — ${eTxt}` : ''}`,
      intervalDays: 0,
    });
  });

  return out;
}

function getSubjectCompletedChaptersCount(subjectId: string): number {
  const summary = state.subjectsIndex.find((s) => s.id === subjectId);
  if (!summary) return 0;
  return summary.chapterSummaries.filter((ch) => isChapterCompleted(subjectId, ch.id)).length;
}

function getOverallChapterCompletionProgress(): { completed: number; total: number; pct: number } {
  const subs = getVisibleSubjects();
  let total = 0;
  let completed = 0;
  subs.forEach((s) => {
    total += s.chapterSummaries.length;
    completed += s.chapterSummaries.filter((ch) => isChapterCompleted(s.id, ch.id)).length;
  });
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completed, total, pct };
}

const ALL_SUBJECT_IDS = ['biology', 'physics', 'chemistry', 'mathematics', 'english', 'hindi', 'urdu'] as const;
const DEFAULT_ENABLED_SUBJECTS = ['biology', 'physics', 'chemistry', 'mathematics', 'english', 'hindi'];

interface StoredSettings {
  themeMode: ThemeMode;
  accentColor: string;
  uiScale: number;
  enabledSubjects: string[];
  defaultSubjectId: string;
  defaultPrintPreset: PresetPref;
  studyMedium: StudyMedium;
  activeLanguageSubject: ActiveLanguageSubject;
  subjectiveEvaluator: 'rubric' | 'small_ai';
  floatingAiBubbleEnabled: boolean;
  ttsSpeechRate: number;
  useHandwrittenFont: boolean;
  pyqFilterMode: PyqFilterMode;
  studentName: string;
  studentAvatar: string;
  dailyTargetGoal: number;
  targetBoardScore: number;
  aiModelTier: 'lite' | 'standard';
  focusShieldEnabled: boolean;
  focusShieldBlockInstaReels: boolean;
  focusShieldBlockYtShorts: boolean;
  focusShieldAutoTimer: boolean;
}

interface CustomSnapFlashcard {
  id: string;
  subjectId: string;
  chapterId: number;
  front: string;
  back: string;
  isUrdu?: boolean;
  createdAt: number;
}

const CUSTOM_FLASHCARDS_KEY = 'bseb_custom_flashcards_v1';
const PRINT_PREFS_KEY = 'bseb_notes_studio_print_v1';

function containsUrduScript(text: string): boolean {
  return /[\u0600-\u06FF]/.test(String(text || ''));
}

function loadCustomSnapFlashcards(): CustomSnapFlashcard[] {
  try {
    const bridge = (window as unknown as { AndroidBridge?: { getCustomFlashcardsJson?: () => string } }).AndroidBridge;
    const raw =
      (bridge && typeof bridge.getCustomFlashcardsJson === 'function' ? bridge.getCustomFlashcardsJson() : '') ||
      localStorage.getItem(CUSTOM_FLASHCARDS_KEY) ||
      '[]';
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((x) => x && typeof x.front === 'string' && typeof x.back === 'string')
      .map((x) => ({
        id: String(x.id || `snap_${Date.now()}`),
        subjectId: String(x.subjectId || 'biology'),
        chapterId: Number(x.chapterId || 1),
        front: String(x.front).trim(),
        back: String(x.back).trim(),
        isUrdu: Boolean(x.isUrdu || containsUrduScript(`${x.front} ${x.back}`)),
        createdAt: Number(x.createdAt || Date.now()),
      }));
  } catch {
    return [];
  }
}

function saveCustomSnapFlashcards(cards: CustomSnapFlashcard[]): void {
  try {
    const json = JSON.stringify(cards);
    localStorage.setItem(CUSTOM_FLASHCARDS_KEY, json);
    const bridge = (window as unknown as { AndroidBridge?: { saveCustomFlashcardsJson?: (j: string) => void } }).AndroidBridge;
    if (bridge && typeof bridge.saveCustomFlashcardsJson === 'function') {
      bridge.saveCustomFlashcardsJson(json);
    }
  } catch {
    // ignore storage errors
  }
}

function sanitizeEnabledSubjects(raw: unknown, fallbackLang: ActiveLanguageSubject): string[] {
  if (!Array.isArray(raw)) {
    return ['biology', 'physics', 'chemistry', 'mathematics', 'english', fallbackLang];
  }
  const clean = Array.from(
    new Set(raw.map((x) => String(x || '')).filter((id) => (ALL_SUBJECT_IDS as readonly string[]).includes(id))),
  );
  return clean.length > 0 ? clean : ['biology', 'physics', 'chemistry', 'mathematics', 'english', fallbackLang];
}

function loadSettings(): StoredSettings {
  const defaults: StoredSettings = {
    themeMode: 'light',
    accentColor: '',
    uiScale: 1,
    enabledSubjects: [...DEFAULT_ENABLED_SUBJECTS],
    defaultSubjectId: 'biology',
    defaultPrintPreset: 'exam',
    studyMedium: 'hi',
    activeLanguageSubject: 'hindi',
    subjectiveEvaluator: 'rubric',
    floatingAiBubbleEnabled: false,
    ttsSpeechRate: 1.0,
    useHandwrittenFont: false,
    pyqFilterMode: 'all',
    studentName: 'Tanveer',
    studentAvatar: 'scholar',
    dailyTargetGoal: 25,
    targetBoardScore: 90,
    aiModelTier: 'lite',
    focusShieldEnabled: false,
    focusShieldBlockInstaReels: true,
    focusShieldBlockYtShorts: true,
    focusShieldAutoTimer: true,
  };
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<StoredSettings>;
    const lang: ActiveLanguageSubject = parsed.activeLanguageSubject === 'urdu' ? 'urdu' : 'hindi';
    const validModes: ThemeMode[] = ['amoled', 'high-contrast', 'light', 'sepia', 'navy', 'forest', 'system'];
    const mode = validModes.includes(parsed.themeMode as ThemeMode) ? (parsed.themeMode as ThemeMode) : 'light';
    const scaleNum = Number(parsed.uiScale);
    const uiScale = [0.9, 1, 1.12, 1.25].includes(scaleNum) ? scaleNum : 1;
    const accent = typeof parsed.accentColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.accentColor) ? parsed.accentColor : '';
    const evalMode: 'rubric' | 'small_ai' = parsed.subjectiveEvaluator === 'small_ai' ? 'small_ai' : 'rubric';
    const rawRate = Number(parsed.ttsSpeechRate);
    const ttsRate = [0.85, 1.0, 1.25].includes(rawRate) ? rawRate : 1.0;
    const savedName = typeof parsed.studentName === 'string' ? parsed.studentName.trim().slice(0, 48) : defaults.studentName;
    const savedAvatar = typeof parsed.studentAvatar === 'string' && parsed.studentAvatar.trim() ? parsed.studentAvatar.trim().slice(0, 24) : 'scholar';
    const rawGoal = Number(parsed.dailyTargetGoal);
    const dailyTargetGoal = Number.isFinite(rawGoal) && rawGoal >= 10 && rawGoal <= 100 ? Math.round(rawGoal) : 25;
    const rawTargetScore = Number(parsed.targetBoardScore);
    const targetBoardScore = [75, 85, 90, 95].includes(rawTargetScore) ? rawTargetScore : 90;
    const aiModelTier: 'lite' | 'standard' = parsed.aiModelTier === 'standard' ? 'standard' : 'lite';
    return {
      ...defaults,
      ...parsed,
      themeMode: mode,
      accentColor: accent,
      uiScale,
      activeLanguageSubject: lang,
      subjectiveEvaluator: evalMode,
      floatingAiBubbleEnabled: Boolean(parsed.floatingAiBubbleEnabled),
      ttsSpeechRate: ttsRate,
      studentName: savedName,
      studentAvatar: savedAvatar,
      dailyTargetGoal,
      targetBoardScore,
      aiModelTier,
      focusShieldEnabled: Boolean(parsed.focusShieldEnabled),
      focusShieldBlockInstaReels: parsed.focusShieldBlockInstaReels !== false,
      focusShieldBlockYtShorts: parsed.focusShieldBlockYtShorts !== false,
      focusShieldAutoTimer: parsed.focusShieldAutoTimer !== false,
      enabledSubjects: sanitizeEnabledSubjects(parsed.enabledSubjects, lang),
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

interface DailyTargetPlan {
  focusSubjectId: string; // 'auto' or subject id
  chaptersGoal: 1 | 2 | 3;
  cardsGoal: 10 | 20 | 30;
  questionsGoal: 15 | 25 | 40 | 60;
  practiceLayer: 0 | 1 | 2 | 3 | 4; // 0 = Balanced L1-L4 mix
  pacePreset: 'sprint' | 'standard' | 'topper';
}

const DAILY_TARGET_PLAN_KEY = 'bseb_daily_target_plan_v1';

function loadDailyTargetPlan(fallbackGoal = 25): DailyTargetPlan {
  const safeQ = ([15, 25, 40, 60].includes(fallbackGoal) ? fallbackGoal : 25) as 15 | 25 | 40 | 60;
  const defaults: DailyTargetPlan = {
    focusSubjectId: 'auto',
    chaptersGoal: 1,
    cardsGoal: 10,
    questionsGoal: safeQ,
    practiceLayer: 3,
    pacePreset: safeQ >= 40 ? 'topper' : safeQ <= 15 ? 'sprint' : 'standard',
  };
  try {
    const raw = localStorage.getItem(DAILY_TARGET_PLAN_KEY);
    if (!raw) return defaults;
    const p = JSON.parse(raw) as Partial<DailyTargetPlan>;
    const ch = ([1, 2, 3].includes(Number(p.chaptersGoal)) ? Number(p.chaptersGoal) : 1) as 1 | 2 | 3;
    const cd = ([10, 20, 30].includes(Number(p.cardsGoal)) ? Number(p.cardsGoal) : 10) as 10 | 20 | 30;
    const qs = ([15, 25, 40, 60].includes(Number(p.questionsGoal)) ? Number(p.questionsGoal) : safeQ) as 15 | 25 | 40 | 60;
    const ly = ([0, 1, 2, 3, 4].includes(Number(p.practiceLayer)) ? Number(p.practiceLayer) : 3) as 0 | 1 | 2 | 3 | 4;
    const pc = p.pacePreset === 'sprint' || p.pacePreset === 'topper' ? p.pacePreset : 'standard';
    return {
      focusSubjectId: 'auto',
      chaptersGoal: ch,
      cardsGoal: cd,
      questionsGoal: qs,
      practiceLayer: ly,
      pacePreset: pc,
    };
  } catch {
    return defaults;
  }
}

function saveDailyTargetPlan(plan: DailyTargetPlan): void {
  try {
    localStorage.setItem(DAILY_TARGET_PLAN_KEY, JSON.stringify({ ...plan, focusSubjectId: 'auto' }));
  } catch {
    // ignore storage errors
  }
}

interface InProgressNoteEntry {
  subjectId: string;
  chapterId: number;
  subjectName: string;
  chapterTitle: string;
  updatedAt: number;
}

interface InProgressRevisionEntry {
  subjectId: string;
  chapterId: number;
  mode: string;
  currentIdx: number;
  total: number;
  updatedAt: number;
}

const IN_PROGRESS_NOTES_KEY = 'bseb_in_progress_notes_v1';
const IN_PROGRESS_REV_KEY = 'bseb_in_progress_rev_v1';

function loadInProgressNotes(): InProgressNoteEntry[] {
  try {
    const raw = localStorage.getItem(IN_PROGRESS_NOTES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
}

function saveInProgressNotes(items: InProgressNoteEntry[]): void {
  try {
    localStorage.setItem(IN_PROGRESS_NOTES_KEY, JSON.stringify(items.slice(0, 5)));
  } catch {
    // ignore storage errors
  }
}

function recordInProgressNote(subjectId: string, chapterId: number, subjectName: string, chapterTitle: string): void {
  if (!subjectId || !chapterId || isChapterCompleted(subjectId, chapterId)) return;
  const filtered = state.inProgressNotes.filter((it) => !(it.subjectId === subjectId && it.chapterId === chapterId));
  const next: InProgressNoteEntry[] = [
    { subjectId, chapterId, subjectName, chapterTitle, updatedAt: Date.now() },
    ...filtered,
  ].slice(0, 4);
  state.inProgressNotes = next;
  saveInProgressNotes(next);
}

function clearInProgressNote(subjectId: string, chapterId: number): void {
  const next = state.inProgressNotes.filter((it) => !(it.subjectId === subjectId && it.chapterId === chapterId));
  if (next.length !== state.inProgressNotes.length) {
    state.inProgressNotes = next;
    saveInProgressNotes(next);
  }
}

function loadInProgressRevision(): InProgressRevisionEntry | null {
  try {
    const raw = localStorage.getItem(IN_PROGRESS_REV_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as InProgressRevisionEntry;
    return p && p.subjectId && p.total > 1 ? p : null;
  } catch {
    return null;
  }
}

function recordInProgressRevision(entry: InProgressRevisionEntry): void {
  state.inProgressRevision = entry;
  try {
    localStorage.setItem(IN_PROGRESS_REV_KEY, JSON.stringify(entry));
  } catch {
    // ignore
  }
}

function clearInProgressRevision(): void {
  if (!state.inProgressRevision) return;
  state.inProgressRevision = null;
  try {
    localStorage.removeItem(IN_PROGRESS_REV_KEY);
  } catch {
    // ignore
  }
}

function getAutoShuffledTargetSubject(subs: SubjectSummary[]): SubjectSummary | undefined {
  if (!subs.length) return undefined;
  const withUnread = subs.filter((s) => s.chapterSummaries.some((c) => !isChapterCompleted(s.id, c.id)));
  const pool = withUnread.length > 0 ? withUnread : subs;
  const todayStr = getLocalDateKey();
  let hash = 0;
  for (let i = 0; i < todayStr.length; i++) {
    hash = (hash * 31 + todayStr.charCodeAt(i)) >>> 0;
  }
  const dp = getDailyProgressToday();
  const shuffleIdx = (hash + dp.chaptersDone.length + dp.testsDone) % pool.length;
  return pool[shuffleIdx] || pool[0];
}

interface StudentAvatarOption {
  id: string;
  labelEn: string;
  labelHi: string;
  bgA: string;
  bgB: string;
  fg: string;
  glyph: string;
}

const STUDENT_AVATARS: StudentAvatarOption[] = [
  { id: 'scholar', labelEn: 'Scholar', labelHi: 'विद्वान', bgA: '#0F4C5C', bgB: '#14B8A6', fg: '#FFFFFF', glyph: '<path d="M12 6l12 6-12 6L0 12 12 6zm-7 9.2V20c0 1.8 3.1 3.5 7 3.5s7-1.7 7-3.5v-4.8l-7 3.5-7-3.5z" transform="translate(8 7) scale(0.92)"/>' },
  { id: 'bio', labelEn: 'Bio Med', labelHi: 'बायो मेड', bgA: '#065F46', bgB: '#10B981', fg: '#FFFFFF', glyph: '<path d="M7 4c4 3 6 5 10 8M17 4c-4 3-6 5-10 8M7 12c4 3 6 5 10 8M17 12c-4 3-6 5-10 8M8.5 7h7M8.5 15h7" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" fill="none" transform="translate(8 8)"/>' },
  { id: 'physics', labelEn: 'Physics', labelHi: 'भौतिकी', bgA: '#0C4A6E', bgB: '#38BDF8', fg: '#FFFFFF', glyph: '<g transform="translate(20 20)"><circle r="2.8" fill="currentColor"/><ellipse rx="11" ry="4.4" fill="none" stroke="currentColor" stroke-width="1.7" transform="rotate(30)"/><ellipse rx="11" ry="4.4" fill="none" stroke="currentColor" stroke-width="1.7" transform="rotate(-30)"/><ellipse rx="11" ry="4.4" fill="none" stroke="currentColor" stroke-width="1.7" transform="rotate(90)"/></g>' },
  { id: 'chem', labelEn: 'Chem Lab', labelHi: 'रसायन', bgA: '#4C1D95', bgB: '#8B5CF6', fg: '#FFFFFF', glyph: '<path d="M10 3h4v5l5.5 9.2A2.2 2.2 0 0 1 17.6 20.5H6.4a2.2 2.2 0 0 1-1.9-3.3L10 8V3zm-2 11.5h8" stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="none" transform="translate(8 8)"/>' },
  { id: 'math', labelEn: 'Math Ace', labelHi: 'गणितज्ञ', bgA: '#92400E', bgB: '#F59E0B', fg: '#FFFFFF', glyph: '<text x="20" y="26" text-anchor="middle" fill="currentColor" font-size="18" font-weight="900" font-family="Georgia,serif">π</text>' },
  { id: 'rocket', labelEn: 'Rank 1', labelHi: 'रैंक 1', bgA: '#9F1239', bgB: '#FB7185', fg: '#FFFFFF', glyph: '<path d="M12 2c4.2 2.4 6.5 6.8 6.5 11.2L15 16.5H9L5.5 13.2C5.5 8.8 7.8 4.4 12 2zm0 5.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM9 19l3 3 3-3H9z" fill="currentColor" transform="translate(8 8)"/>' },
  { id: 'book', labelEn: 'Reader', labelHi: 'अध्येता', bgA: '#1E3A8A', bgB: '#60A5FA', fg: '#FFFFFF', glyph: '<path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H11v16H5.5A2.5 2.5 0 0 0 3 21V5.5zm18 0A2.5 2.5 0 0 0 18.5 3H13v16h5.5a2.5 2.5 0 0 1 2.5 2V5.5z" fill="currentColor" transform="translate(8 8)"/>' },
  { id: 'owl', labelEn: 'Night Owl', labelHi: 'नाइट आउल', bgA: '#1F2937', bgB: '#FBBF24', fg: '#FFFFFF', glyph: '<path d="M16.5 13.5A7.5 7.5 0 0 1 8.5 3.5a7.5 7.5 0 1 0 11 9.5 6.2 6.2 0 0 1-3 .5z" fill="currentColor" transform="translate(9 8)"/>' },
];

function renderStudentAvatarSvg(avatarId: string, sizeClass = ''): string {
  const av = STUDENT_AVATARS.find((a) => a.id === avatarId) || STUDENT_AVATARS[0];
  return `
    <span class="avatar-badge ${sizeClass}" style="background:linear-gradient(135deg, ${av.bgA}, ${av.bgB});color:${av.fg};" aria-hidden="true">
      <svg viewBox="0 0 40 40">${av.glyph}</svg>
    </span>
  `;
}

function getSubjectAccentColor(subjectId: string): string {
  const map: Record<string, string> = {
    biology: '#10B981',
    physics: '#0EA5E9',
    chemistry: '#8B5CF6',
    mathematics: '#F59E0B',
    english: '#F43F5E',
    hindi: '#EA580C',
    urdu: '#14B8A6',
  };
  return map[subjectId] || 'var(--brand)';
}

function renderSubjectIndicatorBadgeHtml(subjectId: string, useEn = false): string {
  const id = (subjectId || '').toLowerCase();
  const labels: Record<string, { en: string; hi: string }> = {
    physics: { en: 'PHY', hi: 'भौतिकी' },
    chemistry: { en: 'CHEM', hi: 'रसायन' },
    biology: { en: 'BIO', hi: 'जीव' },
    mathematics: { en: 'MATH', hi: 'गणित' },
    english: { en: 'ENG', hi: 'ENG' },
    hindi: { en: 'HIN', hi: 'हिंदी' },
    urdu: { en: 'URD', hi: 'اردو' },
  };
  const info = labels[id] || { en: id.slice(0, 4).toUpperCase() || 'SUB', hi: id.slice(0, 4).toUpperCase() || 'विषय' };
  const text = id === 'urdu' ? info.hi : useEn ? info.en : info.hi;
  const safeKey = labels[id] ? id : 'default';
  return `<span class="sub-ind-badge sub-ind-${safeKey}" aria-label="${esc(info.en)}"><span class="sub-ind-swatch" aria-hidden="true"></span>${esc(text)}</span>`;
}

function getTimeOfDayGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return ui('Good Morning', 'सुप्रभात');
  if (h < 17) return ui('Good Afternoon', 'नमस्कार');
  return ui('Good Evening', 'शुभ संध्या');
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
    includeSolvedExamples: true,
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

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(15, 76, 92, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function pickContrastInkForHex(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#FFFFFF';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luma > 0.62 ? '#06131F' : '#FFFFFF';
}

function applyDocumentTheme(mode: ThemeMode, accentHex = '', uiScale = 1): void {
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const resolved = mode === 'system' ? (prefersDark ? 'amoled' : 'light') : mode;
  const root = document.documentElement;
  if (resolved === 'light') {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', resolved);
  }
  const isDarkTheme = resolved === 'amoled' || resolved === 'high-contrast' || resolved === 'navy' || resolved === 'forest';
  if (accentHex && /^#[0-9a-fA-F]{6}$/.test(accentHex)) {
    root.style.setProperty('--brand', accentHex);
    root.style.setProperty('--brand-dark', accentHex);
    root.style.setProperty('--brand-soft', hexToRgba(accentHex, isDarkTheme ? 0.22 : 0.12));
    root.style.setProperty('--brand-ink', pickContrastInkForHex(accentHex));
  } else {
    root.style.removeProperty('--brand');
    root.style.removeProperty('--brand-dark');
    root.style.removeProperty('--brand-soft');
    root.style.removeProperty('--brand-ink');
  }
  const safeScale = [0.9, 1, 1.12, 1.25].includes(uiScale) ? uiScale : 1;
  root.style.setProperty('--ui-scale', String(safeScale));
  root.style.fontSize = `${Math.round(16 * safeScale * 100) / 100}px`;
}

const initialSettings = loadSettings();
applyDocumentTheme(initialSettings.themeMode, initialSettings.accentColor, initialSettings.uiScale);

const state = {
  tab: 'dashboard' as ActiveTab,
  printModalOpen: false,
  inlinePrintBarOpen: false,
  settingsModalOpen: false,
  profileModalOpen: false,
  profileToastText: '',
  profileDraft: {
    studentName: initialSettings.studentName || 'Tanveer',
    studentAvatar: initialSettings.studentAvatar || 'scholar',
    targetBoardScore: initialSettings.targetBoardScore || 90,
    studyMedium: initialSettings.studyMedium as StudyMedium,
    enabledSubjects: [...initialSettings.enabledSubjects],
    dailyTargetGoal: initialSettings.dailyTargetGoal || 25,
  },
  settingsDropdownOpen: null as null | 'theme' | 'medium' | 'subjects' | 'evaluator' | 'target',
  settingsVersionTapCount: 0,
  settingsCrashLogUnlocked: false,
  settingsCrashLogOpen: false,
  settingsToastText: '',
  shareApkModalOpen: false,
  shareApkStatusText: '',
  chapterPickerOpen: false,
  chapterPickerSearch: '',
  chapterSearchOpen: false,
  chapterSearchQuery: '',
  chapterSearchMatchLabel: '',
  notesToolsDrawerOpen: false,
  notesTopicMode: true,
  notesActiveTopicIdx: 0,
  notesPassedTopicKeys: new Set<string>(),
  notesInteractiveQuizAnswers: {} as Record<string, number>,
  topicRecallGate: null as null | {
    subjectId: string;
    chapterId: number;
    topicIdx: number;
    totalTopics: number;
    topicTitle: string;
    isFinalTopic: boolean;
    questions: Array<{
      mcq: McqItem;
      level: 'easy' | 'moderate' | 'hard';
      levelLabel: string;
      timeLimitSec: number;
    }>;
    currentIndex: number;
    remainingSec: number;
    selectedOpt: number | null;
    timedOut: boolean;
    correctCount: number;
    missedCount: number;
    finished: boolean;
  },
  topicRecallTimerHandle: null as number | null,
  streakModalOpen: false,
  targetModalOpen: false,
  targetWizardOpen: false,
  targetPlan: loadDailyTargetPlan(initialSettings.dailyTargetGoal || 25),
  inProgressNotes: loadInProgressNotes(),
  inProgressRevision: loadInProgressRevision(),
  dashAnalyticsTab: 'mastery' as 'mastery' | 'topics' | 'trend' | 'focus',
  dashExpandedMasterySub: '' as string,
  onboardingOpen: !isOnboardingDone(),
  onboardingStep: 1 as 1 | 2 | 3 | 4 | 5,
  onboardingStepDir: 'next' as 'next' | 'prev',
  onboardingDraft: {
    studentName: initialSettings.studentName || 'Tanveer',
    studentAvatar: initialSettings.studentAvatar || 'scholar',
    studyMedium: initialSettings.studyMedium as StudyMedium,
    enabledSubjects: [...initialSettings.enabledSubjects],
    themeMode: initialSettings.themeMode as ThemeMode,
    dailyTargetGoal: initialSettings.dailyTargetGoal || 25,
    cardsGoal: 15,
    chaptersGoal: 1,
    aiModelTier: initialSettings.aiModelTier as 'lite' | 'standard',
  },
  seenHistory: loadSeenHistory(),
  bookmarks: loadBookmarks(),
  completedChapters: loadCompletedChapters(),
  settings: initialSettings,
  updateChecking: false,
  updateStatusText: '',
  otaChecking: false,
  otaProgress: 0,
  otaStatusText: '',
  backupStatusText: '',
  latestRelease: null as WebReleaseInfo | null,
  unifiedUpdateModalOpen: false,
  updateReadyBannerTag: '',
  updateReadyBannerUrl: '',
  appVersion: {
    versionName: '',
    versionCode: 0,
    otaBundleVersion: '',
    otaGeneratedAt: '',
    otaFileCount: 0,
    otaLastSyncedMs: 0,
    readyApkTag: '',
    isAndroidApp: false,
  } as AppVersionInfo,
  pdfStatusToast: '',
  floatingAiOpen: initialSettings.floatingAiBubbleEnabled,
  floatingAiMinimized: initialSettings.floatingAiBubbleEnabled,
  floatingAiInput: '',
  floatingAiOutput: '',
  floatingAiBusy: false,
  floatingAiStatus: '',
  floatingAiPos: null as null | { x: number; y: number },
  floatingAiSize: null as null | { w: number; h: number },
  floatingAiOpacityIdx: 0,
  navDrawerOpen: false,
  navDrawerBookmarksOpen: false,
  screenCrop: {
    active: false,
    x: 24,
    y: 120,
    w: 280,
    h: 180,
  },
  ttsPlaying: false,
  ttsActiveSource: '' as string,
  notesAudioBarOpen: false,
  customFlashcards: loadCustomSnapFlashcards(),
  snapFlashcardModalOpen: false,
  snapFlashcardSubjectId: initialSettings.defaultSubjectId || 'biology',
  snapFlashcardChapterId: 1,
  snapFlashcardFront: '',
  snapFlashcardBack: '',
  snapFlashcardStatus: '',
  formulaSheetModalOpen: false,
  formulaSheetSubjectId: ['physics', 'chemistry', 'biology', 'mathematics'].includes(initialSettings.defaultSubjectId)
    ? initialSettings.defaultSubjectId
    : 'physics',
  formulaSheetUnitId: 'all',
  formulaSheetHideRhs: false,
  formulaSheetRevealed: {} as Record<string, boolean>,
  chapterFlashcardsOpen: false,
  chapterFlashcardsIdx: 0,
  chapterFlashcardsFlipped: false,
  chapterFlashcardsFilter: 'all' as 'all' | 'revise' | 'known',
  chapterFlashcardsShuffleSeed: 0,
  chapterFlashcardsSessionRatings: {} as Record<string, 'known' | 'revise'>,
  chapterQuizModalOpen: false,
  chapterQuiz: null as ChapterQuizSession | null,
  chapterQuizScores: (() => {
    try {
      const raw = localStorage.getItem('bseb_ncert_chapter_quiz_scores_v1');
      if (!raw) return {} as Record<string, ChapterQuizScoreRecord>;
      const parsed = JSON.parse(raw) as Record<string, ChapterQuizScoreRecord>;
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {} as Record<string, ChapterQuizScoreRecord>;
    }
  })(),
  focusStore: (() => {
    try {
      const raw = localStorage.getItem('bseb_chapter_focus_sessions_v1');
      if (!raw) return { byChapter: {}, history: [] } as FocusTrackerStore;
      const parsed = JSON.parse(raw) as Partial<FocusTrackerStore>;
      return {
        byChapter: parsed?.byChapter && typeof parsed.byChapter === 'object' ? parsed.byChapter : {},
        history: Array.isArray(parsed?.history) ? parsed.history.slice(0, 50) : [],
      } as FocusTrackerStore;
    } catch {
      return { byChapter: {}, history: [] } as FocusTrackerStore;
    }
  })(),
  focusTimer: {
    notesOpen: false,
    logOpen: false,
    subjectId: initialSettings.defaultSubjectId || 'biology',
    chapterId: 1,
    chapterTitle: '',
    durationMin: 25,
    remainingSec: 25 * 60,
    elapsedSec: 0,
    running: false,
    handle: null as number | null,
  },
  aiModelState: 'RULE_BASED_ACTIVE' as 'RULE_BASED_ACTIVE' | 'DOWNLOADING' | 'PAUSED' | 'SMALL_MODEL_ACTIVE',
  aiModelStatusLabel: 'Not Downloaded',
  aiModelProgress: 0,
  aiModelDownloadedMb: 0,
  aiModelTotalMb: initialSettings.aiModelTier === 'standard' ? 350 : 180,
  aiModelTier: initialSettings.aiModelTier as 'lite' | 'standard',
  focusShieldAccessibilityActive: false,
  focusShieldBlockedCount: 0,
  countdownSubjectId: initialSettings.defaultSubjectId || 'biology',
  activeStudyDates: loadActiveStudyDates(),
  notices: noticeSyncManager.loadCachedNotices() as BsebOfficialNotice[],
  noticesDrawerOpen: false,
  noticesActiveTab: 'notices' as 'notices' | 'updates',
  noticesCategoryFilter: 'all' as NoticeCategoryFilter,
  noticesSeenIds: loadSeenNoticeIds(),
  noticesLoading: false,
  noticesLastSynced: '',
  noticesSyncSource: '' as string,
  notesTopMode: 'notes' as 'notes' | 'ebooks',
  ebooksCatalog: null as OfficialEbooksCatalog | null,
  ebookSelectedSubjectId: null as string | null,
  downloadedEbookIds: loadDownloadedEbooks(),
  downloadingEbookIds: new Set<string>(),
  omrDrawerOpen: false,
  omrFilter: 'all' as 'all' | 'marked' | 'unmarked' | 'extra',
  qrDiagramIdx: 0,
  qrDiagramMode: 'explore' as DiagramLabMode,
  qrDiagramRevealed: {} as Record<string, Record<number, boolean>>,
  qrDiagramActivePin: {} as Record<string, number>,
  qrDiagramMatchSelectedPin: {} as Record<string, number | null>,
  qrDiagramMatchMatched: {} as Record<string, Record<number, boolean>>,
  qrDiagramMatchWrong: {} as Record<string, { pin: number; labelNum: number } | null>,
  qrDiagramMatchMistakes: {} as Record<string, number>,
  qrDiagramQuizState: {} as Record<
    string,
    {
      order: number[];
      idx: number;
      results: Record<number, 'correct' | 'wrong'>;
      chosenOpt: number | null;
      score: number;
    }
  >,
  qrDueIdx: 0,
  qrDueFlipped: false,
  autoGradeFeedback: {} as Record<string, string>,
  autoGradeDetails: {} as Record<
    string,
    SubjectiveRubricResult & { engine: string; subTopicLabel?: string; weakTagged?: boolean }
  >,
  webOcrPreviews: {} as Record<string, string>,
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
  activeSelectedChapterIds: new Set<number>(),
  activeSelectedTopicIds: new Set<string>(),
  activeSelectedSubTopicIds: new Set<string>(),
  topicTaxonomy: {} as TopicTaxonomyMap,
  notesViewMode: 'subjects' as NotesViewMode,
  notesExpandedUnits: new Set<string>(),
  notesFullScreen: false,
  notesPrintFriendly: false,
  customDiagramImages: new Map<string, string>(),
  sheetPicker: null as BottomSheetState | null,
  pdfBuilderScope: 'book' as 'book' | 'units' | 'custom',
  pdfBuilderUnitIds: new Set<string>(),

  print: loadSavedPrintState(initialSettings),

  // Dedicated Quick Revision Studio (6 modes) & Compact Dashboard UI state
  dashTab: 'board' as 'board' | 'custom',
  dashTrendSubject: 'all',
  qrModalOpen: false,
  builderExpanded: false,
  boardSubId: initialSettings.defaultSubjectId,
  boardModelYear: '2027',
  quickRev: loadQuickRevState(),
  qrMode: 'flashcards' as QrMode,
  qrSubjectId: initialSettings.defaultSubjectId,
  qrChapterId: 1,
  qrSelectedChapters: new Set<number>(),
  qrSelectedTopicIds: new Set<string>(),
  qrSelectedSubTopicIds: new Set<string>(),
  qrSelectedTopic: '',
  qrCardIdx: 0,
  qrCardFlipped: false,
  qrBioDefsOnly: false,
  qrFcSearch: '',
  qrFcFilter: 'all' as 'all' | 'unseen' | 'revise' | 'known',
  qrFcShuffleSeed: 0,
  qrDrillRevealed: {} as Record<string, boolean>,
  qrSprint: null as RapidSprintSession | null,
  qrSprintHandle: null as number | null,
  qrTfIdx: 0,
  qrTfAnswers: {} as Record<string, boolean>,
  qrFbIdx: 0,
  qrFbAnswers: {} as Record<string, string>,
  qrAutoPlayIdx: 0,
  qrAutoPlayRunning: false,
  qrAutoPlayVoice: false,
  qrAutoPlaySpeedMs: 4000,
  qrAutoPlayHandle: null as number | null,
  qrMatch: null as MatchRoundState | null,

  // 4-Layer Multi-Layered Target Mode + Smart Test Builder
  targetLayerMode: 'progressive' as 'progressive' | 'blend',
  targetActiveLayer: 1 as 1 | 2 | 3 | 4,
  targetDailyGoal: [10, 20, 35, 50, 70].includes(initialSettings.dailyTargetGoal) ? initialSettings.dailyTargetGoal : 20,
  targetBlend: { l1: 25, l2: 30, l3: 30, l4: 15 },
  testHubScopeOpen: false,
  testBuilderPreset: '' as '' | 'weak' | 'unseen' | 'board_vvi' | 'blitz',
  testBuilderFormat: 'mcq' as 'mcq' | 'mcq_ar' | 'full_subj',
  testBuilderGrading: 'instant' as 'instant' | 'exam',
  testBuilderTimer: 'auto' as 'auto' | 'custom_15' | 'custom_30' | 'custom_60' | 'untimed',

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

  // Subject-First Progressive Test Hub (mirroring Notes hierarchy)
  testHubSubjectId: null as string | null,
  testHubPanel: 'practice' as 'practice' | 'series',
  testHubSubTab: 'setup2027' as 'setup2027' | 'models' | 'sentup' | 'ncert' | 'vvi' | 'saved',
  testHubExpandedUnits: new Set<string>(),
  testHubSelectedChapters: new Set<number>(),
  testHubSelectedTopicIds: new Set<string>(),
  testHubSelectedSubTopicIds: new Set<string>(),
  testHubPracticeMode: 'instant' as PracticeMode,
  activeCategory: 'all' as PracticeCategory,
  filterSubject: 'all',
  filterYear: 'all',
  launchPracticeMode: 'timed' as PracticeMode,
  pyqSubjectId: 'biology',
  pyqChapterMode: 'full' as 'full' | 'specific',
  pyqSelectedChapters: new Set<number>(),
  pyqTimerMin: 60,

  // Live CBT + Bilingual Display Mode + Offline Question Bookmarks
  activeTest: null as ActiveTestSession | null,
  activeSection: 'A' as 'A' | 'B' | 'C',
  cbtLangMode: 'both' as 'auto' | 'hi' | 'en' | 'both',
  cbtChoiceNotice: '',
  timerHandle: null as number | null,
  savedQuestions: loadSavedQuestions(),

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

const MATH_SUP_MAP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', 'n': 'ⁿ', 'i': 'ⁱ', 'T': 'ᵀ', '°': '°',
};
const MATH_SUB_MAP: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎',
  'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'j': 'ⱼ', 'k': 'ₖ', 'l': 'ₗ', 'm': 'ₘ',
  'n': 'ₙ', 'o': 'ₒ', 'p': 'ₚ', 'r': 'ᵣ', 's': 'ₛ', 't': 'ₜ', 'u': 'ᵤ', 'v': 'ᵥ', 'x': 'ₓ',
};
const MATH_CMD_MAP: ReadonlyArray<readonly [RegExp, string]> = [
  [/\\rightleftharpoons\b/g, '⇌'], [/\\Leftrightarrow\b|\\iff\b/g, '⇔'], [/\\leftrightarrow\b/g, '↔'],
  [/\\Rightarrow\b/g, '⇒'], [/\\Leftarrow\b/g, '⇐'], [/\\rightarrow\b|\\to\b/g, '→'], [/\\leftarrow\b/g, '←'],
  [/\\varepsilon\b|\\epsilon\b/g, 'ε'], [/\\alpha\b/g, 'α'], [/\\beta\b/g, 'β'], [/\\gamma\b/g, 'γ'],
  [/\\Delta\b/g, 'Δ'], [/\\delta\b/g, 'δ'], [/\\rho\b/g, 'ρ'], [/\\Sigma\b/g, 'Σ'], [/\\sigma\b/g, 'σ'],
  [/\\Omega\b/g, 'Ω'], [/\\omega\b/g, 'ω'], [/\\Theta\b/g, 'Θ'], [/\\theta\b/g, 'θ'], [/\\Phi\b/g, 'Φ'],
  [/\\phi\b|\\varphi\b/g, 'φ'], [/\\lambda\b/g, 'λ'], [/\\Lambda\b/g, 'Λ'], [/\\mu\b/g, 'μ'], [/\\nu\b/g, 'ν'],
  [/\\tau\b/g, 'τ'], [/\\eta\b/g, 'η'], [/\\pi\b/g, 'π'], [/\\chi\b/g, 'χ'], [/\\kappa\b/g, 'κ'],
  [/\\oint\b/g, '∮'], [/\\int\b/g, '∫'], [/\\sum\b/g, '∑'], [/\\infty\b/g, '∞'], [/\\times\b/g, '×'],
  [/\\cdot\b/g, '·'], [/\\pm\b/g, '±'], [/\\leq?\b/g, '≤'], [/\\geq?\b/g, '≥'], [/\\neq?\b/g, '≠'],
  [/\\approx\b/g, '≈'], [/\\propto\b/g, '∝'], [/\\circ\b/g, '°'], [/\\AA\b/g, 'Å'], [/\\cap\b/g, '∩'],
  [/\\cup\b/g, '∪'], [/\\in\b/g, '∈'], [/\\notin\b/g, '∉'], [/\\forall\b/g, '∀'], [/\\exists\b/g, '∃'],
  [/\\dots\b|\\ldots\b/g, '…'], [/\\uparrow\b/g, '↑'], [/\\downarrow\b/g, '↓'], [/\\gg\b/g, '≫'],
  [/\\(sin|cos|tan|cot|sec|csc|log|ln|lim|exp)\b/g, '$1'],
  [/\\(?:left|right)\b/g, ''], [/\\[,;: ]/g, ' '], [/\\!/g, ''],
];
const HAS_RAW_LATEX_RE = /\u20D7|\$[^$\n]{1,260}\$|\\(?:frac|dfrac|tfrac|vec|hat|bar|overline|sqrt|text|mathrm|mathbf|operatorname|mathbb|xrightarrow|varepsilon|epsilon|alpha|beta|gamma|Delta|delta|rho|sigma|omega|theta|phi|Phi|lambda|mu|nu|tau|pi|oint|int|sum|infty|times|cdot|pm|leq|le|geq|ge|neq|ne|approx|propto|Rightarrow|rightarrow|to|rightleftharpoons|circ|AA|sin|cos|tan|log|ln)\b|\*\*[^*\n]{1,220}\*\*|[A-Za-zΦΔεμλσρθωΩαβγτΛχ°]_(?:\{[^{}]{1,16}\}|1\/2|[A-Za-z0-9+-]{1,12}(?![A-Za-z0-9_]))|[A-Za-z0-9)\]]\^(?:\{[^{}]{1,14}\}|[-+]?[A-Za-z0-9]{1,8}(?![A-Za-z0-9]))/;
const COMBINING_VEC_TOKEN_RE = /(?:d[A-Za-z]|Δ[A-Za-z]|[A-Za-zΦΔεμλσρθωΩαβγτΛχ])\u20D7/g;

function convertLatexInline(expr: string, allowHtml: boolean): string {
  let s = expr
    .replace(/\\\u20D7tau/g, allowHtml ? '<span class="math-vec">τ</span>' : 'τ')
    .replace(/\\%/g, '%')
    .replace(/\\(?:text|mathrm|mathbf|operatorname)\{([^{}]*)\}/g, '$1')
    .replace(/\\mathbb\{([A-Z])\}/g, (_, c: string) => ({ R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ' }[c] || c))
    .replace(/\\xrightarrow\{([^{}]*)\}/g, (_, l: string) => (l.trim() ? ` —(${l.trim()})→ ` : ' → '))
    .replace(/\\vec\{([^{}]+)\}/g, (_, v: string) =>
      allowHtml ? `<span class="math-vec">${v.trim()}</span>` : v.trim(),
    )
    .replace(COMBINING_VEC_TOKEN_RE, (m: string) => {
      const base = m.slice(0, -1);
      return allowHtml ? `<span class="math-vec">${base}</span>` : base;
    })
    .replace(/\u20D7/g, '')
    .replace(/\\hat\{([^{}]+)\}/g, (_, v: string) => ({ i: 'î', j: 'ĵ', k: 'k̂', n: 'n̂', r: 'r̂' }[v.trim()] || `${v.trim()}\u0302`))
    .replace(/\\(?:bar|overline)\{([^{}]+)\}/g, (_, v: string) => `${v.trim()}\u0304`)
    .replace(/\\(?:d|t)?frac\{([^{}]+)\}\{([^{}]+)\}/g, (_, n: string, d: string) => {
      const nt = n.trim();
      const dt = d.trim();
      const k = `${nt}/${dt}`;
      if (k === '1/2') return '½';
      if (k === '1/4') return '¼';
      if (k === '3/4') return '¾';
      if (allowHtml) {
        return `<span class="math-frac"><span class="math-num">${nt}</span><span class="math-den">${dt}</span></span>`;
      }
      const ns = /[+\-\s]/.test(nt) ? `(${nt})` : nt;
      const ds = /[+\-\s/*·×]/.test(dt) ? `(${dt})` : dt;
      return `${ns}/${ds}`;
    })
    .replace(/\\sqrt\{([^{}]+)\}/g, (_, v: string) => (/^[a-zA-Z0-9πλμ]+$/.test(v.trim()) ? `√${v.trim()}` : `√(${v.trim()})`));
  for (const [re, sym] of MATH_CMD_MAP) s = s.replace(re, sym);
  s = s.replace(/\*\*([^*\n]{1,220}?)\*\*/g, allowHtml ? '<strong>$1</strong>' : '$1');
  s = s.replace(/([A-Za-z0-9)\]])\^(?:\{([^{}]{1,14})\}|([-+]?[A-Za-z0-9°]{1,8})(?![A-Za-z0-9]))/g, (_, base: string, grp?: string, ch?: string) => {
    const val = (grp ?? ch ?? '').trim();
    if (val === '°') return `${base}°`;
    const chars = [...val];
    if (!allowHtml && chars.every((c) => MATH_SUP_MAP[c])) {
      return `${base}${chars.map((c) => MATH_SUP_MAP[c]).join('')}`;
    }
    if (allowHtml) return `${base}<sup>${val}</sup>`;
    return `${base}${chars.every((c) => MATH_SUP_MAP[c]) ? chars.map((c) => MATH_SUP_MAP[c]).join('') : `^${val}`}`;
  });
  s = s.replace(/([A-Za-zΦΔεμλσρθωΩαβγτΛχ°])_(?:\{([^{}]{1,16})\}|(1\/2|[A-Za-z0-9+-]{1,12})(?![A-Za-z0-9_]))/g, (_, base: string, grp?: string, ch?: string) => {
    const val = (grp ?? ch ?? '').trim();
    if (val === '1/2') return allowHtml ? `${base}<sub>1/2</sub>` : `${base}₁/₂`;
    const chars = [...val];
    if (!allowHtml && chars.every((c) => MATH_SUB_MAP[c])) {
      return `${base}${chars.map((c) => MATH_SUB_MAP[c]).join('')}`;
    }
    if (allowHtml) return `${base}<sub>${val}</sub>`;
    return `${base}${chars.every((c) => MATH_SUB_MAP[c]) ? chars.map((c) => MATH_SUB_MAP[c]).join('') : `_${val}`}`;
  });
  if (allowHtml) {
    // Convert common raw ASCII formula fractions (e.g. Σq / ε₀, q₁q₂ / (4πε₀r²), F / q₀) into crisp stacked fractions
    s = s.replace(
      /(<span class="math-vec">[^<]+<\/span>|[ΣΔΦ]?[A-Za-zλσμqF][₀₁₂0-9]*)\s*\/\s*(\([0-9A-Za-zπε₀₁₂²³⁴rσλ\s·×]+\)|2?ε[₀0]|q[₀0]|4πε[₀0]r²)/g,
      (_, num: string, den: string) => {
        const cleanDen = den.startsWith('(') && den.endsWith(')') ? den.slice(1, -1) : den;
        return `<span class="math-frac"><span class="math-num">${num}</span><span class="math-den">${cleanDen}</span></span>`;
      },
    );
  }
  return s.replace(/\\([{}])/g, '$1').replace(/\s{2,}/g, ' ').trim();
}

function sanitizeMathText(raw: string, allowHtml = false): string {
  if (!raw) return raw;
  const needsPass = HAS_RAW_LATEX_RE.test(raw) || raw.includes('\u20D7');
  if (!needsPass) return raw;
  let out = raw
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, e: string) => convertLatexInline(e, allowHtml))
    .replace(/\$([^$\n]{1,260}?)\$/g, (_, e: string) => convertLatexInline(e, allowHtml));
  if (HAS_RAW_LATEX_RE.test(out) || out.includes('\u20D7')) {
    out = convertLatexInline(out, allowHtml);
  }
  return out.replace(/\u20D7/g, '');
}

function sanitizeMathHtml(html: string): string {
  if (!html) return html;
  let cleaned = html.replace(/<div class="diagram-(?:tools|controls)[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '');
  if (!HAS_RAW_LATEX_RE.test(cleaned) && !cleaned.includes('\u20D7')) return cleaned;
  const tagRe = /<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s+(?:[^"'<>]|"[^"]*"|'[^']*')*)?\s*\/?>/g;
  return cleaned
    .split(/(<svg\b[\s\S]*?<\/svg>)/gi)
    .map((part) => {
      const allowHtml = !/^<svg\b/i.test(part);
      let res = '';
      let last = 0;
      let subSupDepth = 0;
      tagRe.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = tagRe.exec(part)) !== null) {
        if (m.index > last) {
          const slice = part.slice(last, m.index);
          res +=
            subSupDepth > 0
              ? slice.replace(/\\%/g, '%').replace(/\u20D7/g, '')
              : sanitizeMathText(slice, allowHtml);
        }
        const tag = m[0];
        if (/^<(?:sub|sup)\b/i.test(tag)) subSupDepth++;
        else if (/^<\/(?:sub|sup)>/i.test(tag)) subSupDepth = Math.max(0, subSupDepth - 1);
        res += tag;
        last = tagRe.lastIndex;
      }
      if (last < part.length) {
        const tail = part.slice(last);
        res +=
          subSupDepth > 0
            ? tail.replace(/\\%/g, '%').replace(/\u20D7/g, '')
            : sanitizeMathText(tail, allowHtml);
      }
      return res;
    })
    .join('');
}

function esc(value: unknown): string {
  const clean = sanitizeMathText(String(value ?? ''), false);
  return clean
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escMath(value: unknown): string {
  const escaped = String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
  return sanitizeMathText(escaped, true);
}

/**
 * Validates dynamic URLs before rendering into href/src attributes,
 * rejecting javascript:, data:, vbscript:, and malformed schemes.
 */
function sanitizeHttpUrl(raw: unknown, fallback = 'https://biharboardonline.bihar.gov.in/'): string {
  const txt = String(raw ?? '').trim();
  if (!txt) return fallback;
  try {
    const parsed = new URL(txt, window.location.origin);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function safeStorageGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    const parsed = JSON.parse(raw) as T;
    return parsed == null ? fallback : parsed;
  } catch {
    return fallback;
  }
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

function formatSubjectDisplayName(s: SubjectSummary): string {
  if (s.id === 'urdu') return state.settings.studyMedium === 'en' ? 'Urdu' : 'उर्दू';
  return state.settings.studyMedium === 'en' ? s.nameEnglish : s.nameHindi;
}

function formatSubjectOptionLabel(s: SubjectSummary): string {
  if (s.id === 'urdu') {
    return state.settings.studyMedium === 'en' ? 'Urdu' : 'उर्दू';
  }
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
  const text = await res.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    const contentType = res.headers.get('content-type') || '';
    throw new Error(`Invalid JSON payload at ${url} (${contentType || 'unknown'})`);
  }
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
  void ensurePracticeExtraBankLoaded(subjectId);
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
  if (state.activeScope === 'custom' && state.activeSelectedChapterIds.size > 0) {
    const picked = sub.chapters.filter((ch) => state.activeSelectedChapterIds.has(ch.id));
    if (picked.length > 0) return picked;
  }
  if (state.activeScope === 'unit') {
    const unit = sub.units.find((u) => u.id === state.activeUnitId);
    if (unit) return sub.chapters.filter((ch) => unit.chapterIds.includes(ch.id));
    return sub.chapters;
  }
  const single = sub.chapters.filter((ch) => ch.id === state.activeChapterId);
  return single.length ? single : sub.chapters.slice(0, 1);
}

function readabilityLabel(fontPx: number): string {
  const f = fontPx.toFixed(1);
  if (fontPx <= 9.5) return `${f}px — Pocket Cheat-Sheet`;
  if (fontPx <= 11.5) return `${f}px — Ideal Exam Print`;
  if (fontPx <= 13.5) return `${f}px — Comfortable Standard`;
  return `${f}px — Large Print`;
}

function getActiveTabBarTitle(): string {
  return 'BSEB Topper Studio';
}

function getBrandMiniLogoSvg(): string {
  return `<svg width="24" height="24" viewBox="0 0 108 108" aria-hidden="true" style="flex-shrink:0;border-radius:6px;box-shadow:0 1px 3px rgba(0,0,0,0.22);"><rect width="108" height="108" rx="20" fill="#0B5D56"/><path d="M54,18 L79,28 L79,54 C79,71 67,83 54,90 C41,83 29,71 29,54 L29,28 Z" fill="#0F766E" stroke="#F8FAFC" stroke-width="3"/><path d="M54,48 C48,44 41,44 36,46 L36,68 C42,66 48,66 54,70 Z" fill="#FFFFFF"/><path d="M54,48 C60,44 67,44 72,46 L72,68 C66,66 60,66 54,70 Z" fill="#E6FFFA"/><path d="M54,23 L56.8,31 L65,31.2 L58.4,36 L60.8,43.8 L54,39.2 L47.2,43.8 L49.6,36 L43,31.2 L51.2,31 Z" fill="#F59E0B"/></svg>`;
}

// ==================== A4 NOTES RENDERER ====================

function buildInteractiveMcqQuizHtml(
  chapter: ChapterModel,
  mcqs: McqItem[],
  poolKey: 'pyq' | 'exp2027',
  isUrdu: boolean,
  useEn: boolean,
  labels: string[],
  qPrefix: string,
  defaultYearTag?: string,
): string {
  const prefix = `${state.activeSubjectId}_${chapter.id}_${poolKey}_`;
  let attemptedCount = 0;
  let correctCount = 0;
  mcqs.forEach((m, idx) => {
    const chosen = state.notesInteractiveQuizAnswers[`${prefix}${idx}`];
    if (typeof chosen === 'number') {
      attemptedCount++;
      if (chosen === m.correctIndex) correctCount++;
    }
  });

  const scoreLabel = isUrdu
    ? `اسکور: ${correctCount} / ${attemptedCount} · حل شدہ: ${attemptedCount}/${mcqs.length}`
    : useEn
      ? `Score: ${correctCount} / ${attemptedCount} · Attempted: ${attemptedCount}/${mcqs.length}`
      : `स्कोर: ${correctCount} / ${attemptedCount} · हल: ${attemptedCount}/${mcqs.length}`;
  const resetLabel = isUrdu ? '↺ دوبارہ شروع' : useEn ? '↺ Reset Quiz' : '↺ रीसेट क्विज़';
  const tapHint = isUrdu
    ? 'جواب دیکھنے کے لیے کسی آپشن پر ٹیپ کریں'
    : useEn
      ? 'Tap any option to check your answer'
      : 'उत्तर जांचने के लिए किसी भी विकल्प पर टैप करें';

  const cardsHtml = mcqs
    .map((m, idx) => {
      const cardKey = `${prefix}${idx}`;
      const selectedIdx = state.notesInteractiveQuizAnswers[cardKey];
      const isAnswered = typeof selectedIdx === 'number';
      const isRight = isAnswered && selectedIdx === m.correctIndex;
      const opts = resolveMcqOptions(m, useEn);
      const expl = resolveMcqExplanation(m, useEn);
      const yrTag = m.year ? `[${esc(m.year)}]` : defaultYearTag ? `[${esc(defaultYearTag)}]` : '';
      const altHtml =
        useEn
          ? ''
          : (m.variants || [])
              .map(
                (v) =>
                  `<div class="alt-q">${isUrdu ? '↳ یا: ' : '↳ या: '}${escMath(v.question)} ${
                    v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''
                  }</div>`,
              )
              .join('');

      const optsHtml = opts
        .map((opt, oi) => {
          let cls = isUrdu ? 'notes-quiz-opt urdu-text' : 'notes-quiz-opt';
          let badge = '';
          if (isAnswered) {
            if (oi === m.correctIndex) {
              cls += ' correct';
              badge = `<span class="notes-quiz-opt-status correct">✓ ${isUrdu ? 'درست' : useEn ? 'Correct' : 'सही'}</span>`;
            } else if (oi === selectedIdx) {
              cls += ' wrong';
              badge = `<span class="notes-quiz-opt-status wrong">✕ ${isUrdu ? 'غلط' : useEn ? 'Wrong' : 'गलत'}</span>`;
            } else {
              cls += ' dimmed';
            }
          }
          return `
            <button
              type="button"
              class="${cls}"
              ${isUrdu ? 'dir="rtl" lang="ur"' : ''}
              data-notes-quiz-opt="1"
              data-notes-quiz-key="${esc(cardKey)}"
              data-notes-quiz-pool="${poolKey}"
              data-notes-quiz-ch="${chapter.id}"
              data-notes-quiz-qidx="${idx}"
              data-notes-quiz-optidx="${oi}"
              ${isAnswered ? 'aria-disabled="true"' : ''}
            >
              <span class="notes-quiz-opt-letter">${labels[oi] || String.fromCharCode(65 + oi)}</span>
              <span class="notes-quiz-opt-text">${escMath(opt)}</span>
              ${badge}
            </button>
          `;
        })
        .join('');

      const ansLabel = labels[m.correctIndex] || (isUrdu ? 'الف' : 'A');
      const ansText = opts[m.correctIndex] || '';
      const explHtml = isAnswered
        ? `
          <div class="notes-quiz-expl ${isRight ? 'is-correct' : 'is-wrong'} ${isUrdu ? 'urdu-text' : ''}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''}>
            <div class="notes-quiz-expl-head">
              ${
                isRight
                  ? isUrdu
                    ? '✓ بالکل درست جواب!'
                    : useEn
                      ? '✓ Correct Answer!'
                      : '✓ बिल्कुल सही उत्तर!'
                  : isUrdu
                    ? `✕ غلط — درست جواب: (${ansLabel}) ${escMath(ansText)}`
                    : useEn
                      ? `✕ Incorrect — Correct Answer: (${ansLabel}) ${escMath(ansText)}`
                      : `✕ गलत — सही उत्तर: (${ansLabel}) ${escMath(ansText)}`
              }
            </div>
            ${expl ? `<div class="notes-quiz-expl-body">${escMath(expl)}</div>` : ''}
            ${
              !isRight
                ? `<div class="notes-quiz-mistake-note">📕 ${
                    isUrdu
                      ? 'کمزور عنوانات اور غلطی بک میں محفوظ کر دیا گیا'
                      : useEn
                        ? 'Logged automatically to Weak Topics & Mistake Book'
                        : 'कमज़ोर टॉपिक व मिस्टेक बुक में स्वतः दर्ज हो गया'
                  }</div>`
                : ''
            }
          </div>
        `
        : '';

      return `
        <div class="notes-quiz-card ${isUrdu ? 'urdu-text rtl-urdu' : ''} ${isAnswered ? (isRight ? 'answered-correct' : 'answered-wrong') : ''}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''}>
          <div class="notes-quiz-q">${qPrefix}${idx + 1}. ${escMath(resolveMcqQuestion(m, useEn))} ${
            yrTag ? `<span class="yr-tag">${yrTag}</span>` : ''
          }</div>
          ${altHtml}
          <div class="notes-quiz-opts">${optsHtml}</div>
          ${explHtml}
          <div class="print-only-ans">${isUrdu ? 'جواب:' : useEn ? 'Ans:' : 'उत्तर:'} (${ansLabel}) ${escMath(ansText)}${
            expl ? ` — ${escMath(expl)}` : ''
          }</div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="notes-quiz-shell ${isUrdu ? 'urdu-text rtl-urdu' : ''}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''}>
      <div class="notes-quiz-scorebar no-print">
        <div class="notes-quiz-score-meta">
          <span class="notes-quiz-score-val">⚡ ${scoreLabel}</span>
          <span class="notes-quiz-score-hint">${tapHint}</span>
        </div>
        <button type="button" class="notes-quiz-reset-btn" data-notes-quiz-reset="${esc(prefix)}">${resetLabel}</button>
      </div>
      ${cardsHtml}
    </div>
  `;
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

  const hasNotesTopicFilter =
    state.activeSelectedTopicIds.size > 0 || state.activeSelectedSubTopicIds.size > 0;
  const filterNotesPyq = <T,>(arr: T[], getText: (item: T) => string): T[] =>
    hasNotesTopicFilter
      ? filterItemsByTopicScope(
          arr,
          getText,
          () => chapter.id,
          state.topicTaxonomy,
          state.activeSubjectId,
          state.activeSelectedTopicIds,
          state.activeSelectedSubTopicIds,
          0,
        )
      : arr;

  const rawMcqs = filterNotesPyq(
    chapter.mcqs || [],
    (m) => `${m.question || ''} ${m.questionEn || ''} ${(m.options || []).join(' ')} ${m.explanation || ''} ${m.explanationEn || ''}`,
  );
  const mcqs = rawMcqs.filter((m) => matchesPyqFilter(mode, m.year, m.variants));
  const urCls = isUrdu ? ' urdu-text rtl-urdu' : '';
  const urAttr = isUrdu ? ' dir="rtl" lang="ur"' : '';
  if (p.includeObjectivePyqs && rawMcqs.length > 0) {
    parts.push(
      `<div class="pyq-section-title${urCls}"${urAttr}>${
        isUrdu
          ? `⚡ انٹرایکٹو معروضی کوئز (Interactive MCQs · BSEB 2011–2026${filterBadge})`
          : useEn
            ? `⚡ Interactive Objective Quiz · BSEB 2011–2026${filterBadge}`
            : `⚡ इंटरएक्टिव वस्तुनिष्ठ क्विज़ (Interactive MCQs · BSEB 2011–2026${filterBadge})`
      }</div>`,
    );
    if (mcqs.length === 0) {
      parts.push(`<div class="pyq-empty-notice${urCls}"${urAttr}>${emptyNoticeText('Objective MCQs', 'वस्तुनिष्ठ प्रश्न')}</div>`);
    } else {
      parts.push(
        buildInteractiveMcqQuizHtml(
          chapter,
          mcqs,
          'pyq',
          isUrdu,
          useEn,
          labels,
          isUrdu ? 'سوال ' : 'Q',
        ),
      );
    }
  }

  const rawShorts = filterNotesPyq(
    chapter.shortQuestions || [],
    (s) => `${s.question || ''} ${s.questionEn || ''} ${(s.answerPoints || []).join(' ')} ${(s.answerPointsEn || []).join(' ')}`,
  );
  const shorts = rawShorts.filter((s) => matchesPyqFilter(mode, s.year, s.variants));
  if (p.includeShortPyqs && rawShorts.length > 0) {
    parts.push(
      `<div class="pyq-section-title${urCls}"${urAttr}>${
        isUrdu
          ? `مختصر سوالات — ۲ نمبر (2-Mark Short PYQs · BSEB 2011–2026${filterBadge})`
          : useEn
            ? `2-Mark Short Answer PYQs · BSEB 2011–2026${filterBadge}`
            : `लघु उत्तरीय प्रश्न (2-Mark Short PYQs · BSEB 2011–2026${filterBadge})`
      }</div>`,
    );
    if (shorts.length === 0) {
      parts.push(`<div class="pyq-empty-notice${urCls}"${urAttr}>${emptyNoticeText('2-Mark Short PYQs', 'लघु उत्तरीय प्रश्न')}</div>`);
    } else {
      shorts.forEach((s, idx) => {
        const altHtml =
          useEn
            ? ''
            : (s.variants || [])
                .map(
                  (v) =>
                    `<div class="alt-q">${isUrdu ? '↳ یا: ' : '↳ या: '}${escMath(v.question)} ${
                      v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''
                    }</div>`,
                )
                .join('');
        parts.push(`
          <div class="subj-compact${urCls}"${urAttr}>
            <div class="subj-q">${isUrdu ? `مختصر ${idx + 1}. ` : `S${idx + 1}. `}${escMath(resolveSubjQuestion(s, useEn))} ${
              s.year ? `<span class="yr-tag">[${esc(s.year)}]</span>` : ''
            }</div>
            ${altHtml}
            <ul class="subj-ans">${resolveSubjPoints(s, useEn).map((pt) => `<li>${escMath(pt)}</li>`).join('')}</ul>
          </div>
        `);
      });
    }
  }

  const rawLongs = filterNotesPyq(
    chapter.longQuestions || [],
    (l) => `${l.question || ''} ${l.questionEn || ''} ${(l.answerPoints || []).join(' ')} ${(l.answerPointsEn || []).join(' ')}`,
  );
  const longs = rawLongs.filter((l) => matchesPyqFilter(mode, l.year, l.variants));
  if (p.includeLongPyqs && rawLongs.length > 0) {
    parts.push(
      `<div class="pyq-section-title${urCls}"${urAttr}>${
        isUrdu
          ? `طویل سوالات — ۵ نمبر (5-Mark Long PYQs · BSEB 2011–2026${filterBadge})`
          : useEn
            ? `5-Mark Long Answer PYQs · BSEB 2011–2026${filterBadge}`
            : `दीर्घ उत्तरीय प्रश्न (5-Mark Long PYQs · BSEB 2011–2026${filterBadge})`
      }</div>`,
    );
    if (longs.length === 0) {
      parts.push(`<div class="pyq-empty-notice${urCls}"${urAttr}>${emptyNoticeText('5-Mark Long PYQs', 'दीर्घ उत्तरीय प्रश्न')}</div>`);
    } else {
      longs.forEach((l, idx) => {
        const altHtml =
          useEn
            ? ''
            : (l.variants || [])
                .map(
                  (v) =>
                    `<div class="alt-q">${isUrdu ? '↳ یا: ' : '↳ या: '}${escMath(v.question)} ${
                      v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''
                    }</div>`,
                )
                .join('');
        parts.push(`
          <div class="subj-compact${urCls}"${urAttr}>
            <div class="subj-q">${isUrdu ? `طویل ${idx + 1}. ` : `L${idx + 1}. `}${escMath(resolveSubjQuestion(l, useEn))} ${
              l.year ? `<span class="yr-tag">[${esc(l.year)}]</span>` : ''
            }</div>
            ${altHtml}
            <ul class="subj-ans">${resolveSubjPoints(l, useEn).map((pt) => `<li>${escMath(pt)}</li>`).join('')}</ul>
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
  const hasTopicFilter =
    state.activeSelectedTopicIds.size > 0 || state.activeSelectedSubTopicIds.size > 0;
  const expMcqs = hasTopicFilter
    ? filterItemsByTopicScope(
        exp.mcqs || [],
        (m) => `${m.question || ''} ${m.questionEn || ''} ${(m.options || []).join(' ')} ${m.explanation || ''}`,
        () => chapter.id,
        state.topicTaxonomy,
        state.activeSubjectId,
        state.activeSelectedTopicIds,
        state.activeSelectedSubTopicIds,
        0,
      )
    : exp.mcqs || [];
  const expShorts = hasTopicFilter
    ? filterItemsByTopicScope(
        exp.shortQuestions || [],
        (s) => `${s.question || ''} ${s.questionEn || ''} ${(s.answerPoints || []).join(' ')}`,
        () => chapter.id,
        state.topicTaxonomy,
        state.activeSubjectId,
        state.activeSelectedTopicIds,
        state.activeSelectedSubTopicIds,
        0,
      )
    : exp.shortQuestions || [];
  const expLongs = hasTopicFilter
    ? filterItemsByTopicScope(
        exp.longQuestions || [],
        (l) => `${l.question || ''} ${l.questionEn || ''} ${(l.answerPoints || []).join(' ')}`,
        () => chapter.id,
        state.topicTaxonomy,
        state.activeSubjectId,
        state.activeSelectedTopicIds,
        state.activeSelectedSubTopicIds,
        0,
      )
    : exp.longQuestions || [];
  if (!expMcqs.length && !expShorts.length && !expLongs.length) return '';

  const labels = isUrdu ? ['الف', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
  const heading = isUrdu
    ? '🎯 2027 بورڈ متوقع / انتہائی اہم سوالات (Expected 2027)'
    : useEn
      ? exp.titleEn || '🎯 2027 Board Expected / High-Probability Questions'
      : exp.title || '🎯 2027 बोर्ड संभावित / अति महत्वपूर्ण प्रश्न (Expected 2027)';
  const urCls = isUrdu ? ' urdu-text rtl-urdu' : '';
  const urAttr = isUrdu ? ' dir="rtl" lang="ur"' : '';

  const chunks: string[] = [`<div class="expected-2027-box${urCls}" data-section="expected2027"${urAttr}><h3>${escMath(heading)}</h3>`];
  if (expMcqs.length > 0) {
    chunks.push(
      buildInteractiveMcqQuizHtml(
        chapter,
        expMcqs,
        'exp2027',
        isUrdu,
        useEn,
        labels,
        isUrdu ? 'متوقع ' : 'E',
        '2027 Expected',
      ),
    );
  }
  expShorts.forEach((s, i) => {
    chunks.push(`
      <div class="subj-compact${urCls}"${urAttr}>
        <div class="subj-q">${isUrdu ? `متوقع مختصر ${i + 1}. ` : `ES${i + 1}. `}${escMath(resolveSubjQuestion(s, useEn))} <span class="yr-tag">[2M · 2027 Expected]</span></div>
        <ul class="subj-ans">${resolveSubjPoints(s, useEn).map((pt) => `<li>${escMath(pt)}</li>`).join('')}</ul>
      </div>
    `);
  });
  expLongs.forEach((l, i) => {
    chunks.push(`
      <div class="subj-compact${urCls}"${urAttr}>
        <div class="subj-q">${isUrdu ? `متوقع طویل ${i + 1}. ` : `EL${i + 1}. `}${escMath(resolveSubjQuestion(l, useEn))} <span class="yr-tag">[5M · 2027 Expected]</span></div>
        <ul class="subj-ans">${resolveSubjPoints(l, useEn).map((pt) => `<li>${escMath(pt)}</li>`).join('')}</ul>
      </div>
    `);
  });
  chunks.push(`</div>`);
  return chunks.join('');
}

function buildStructuredNotesHtml(chapter: ChapterModel, isUrdu = false, useEn = false): string {
  const hasNotesTopicFilter =
    state.activeSelectedTopicIds.size > 0 || state.activeSelectedSubTopicIds.size > 0;
  const chBadges = hasNotesTopicFilter
    ? getSelectedTopicBadges(
        state.topicTaxonomy,
        state.activeSubjectId,
        state.activeSelectedTopicIds,
        state.activeSelectedSubTopicIds,
        useEn,
      ).filter((b) => b.chapterId === chapter.id)
    : [];
  const focusBoxHtml =
    chBadges.length > 0
      ? `<div class="notes-topic-focus-box${isUrdu ? ' urdu-text rtl-urdu' : ''}"${isUrdu ? ' dir="rtl" lang="ur"' : ''}><strong>🎯 ${
          isUrdu
            ? 'منتخب NCERT عنوانات / ذیلی عنوانات:'
            : useEn
              ? 'Focused NCERT Topics & Sub-Topics:'
              : 'चयनित NCERT टॉपिक व उप-टॉपिक:'
        }</strong> ${chBadges.map((b) => esc(b.label)).join(' · ')}</div>`
      : '';

  const htmlSource =
    useEn && chapter.fullNotesHtmlEn && chapter.fullNotesHtmlEn.trim().length > 0
      ? chapter.fullNotesHtmlEn
      : !useEn && chapter.fullNotesHtml && chapter.fullNotesHtml.trim().length > 0
        ? chapter.fullNotesHtml
        : '';

  if (htmlSource && chBadges.length === 0) {
    let svgIdx = 0;
    const withSvgs = sanitizeMathHtml(htmlSource).replace(/<svg[\s\S]*?<\/svg>/gi, (svgBlock) => {
      const slotId = `${state.activeSubjectId}-ch${chapter.id}-svg-${svgIdx++}`;
      const customImg = state.customDiagramImages.get(slotId);
      const visual = customImg
        ? `<img class="ncert-photo" src="${customImg}" alt="NCERT Diagram" />`
        : svgBlock;
      return `<div class="diagram-slot" data-section="diagrams" data-slot="${slotId}">${visual}</div>`;
    });
    // Ensure every <table> is wrapped in .table-scroll-wrap for clean horizontal scrolling on mobile
    let wrapped = withSvgs.replace(
      /(<div\b[^>]*class="[^"]*table-scroll-wrap[^"]*"[^>]*>[\s\S]*?<\/div>)|(<table\b[\s\S]*?<\/table>)/gi,
      (match, alreadyWrapped, rawTable) => {
        if (alreadyWrapped) return alreadyWrapped;
        return `<div class="table-scroll-wrap${isUrdu ? ' urdu-text rtl-urdu' : ''}" data-section="tables"${isUrdu ? ' dir="rtl" lang="ur"' : ''}>${rawTable}</div>`;
      },
    );
    if (isUrdu) {
      wrapped = wrapped.replace(
        /<section\b([^>]*)class="([^"]*ncert-subtopic[^"]*)"([^>]*)>/gi,
        (_m, pre, cls, post) =>
          `<section${pre}class="${cls} urdu-text rtl-urdu"${post} dir="rtl" lang="ur">`,
      );
      wrapped = wrapped.replace(
        /<div\b([^>]*)class="([^"]*(?:ncert-example-card|ncert-exercise-card|ncert-intext-box|vvi-box)[^"]*)"([^>]*)>/gi,
        (_m, pre, cls, post) =>
          `<div${pre}class="${cls} urdu-text rtl-urdu"${post} dir="rtl" lang="ur">`,
      );
    }
    return wrapped;
  }

  const out: string[] = [];
  if (focusBoxHtml) out.push(focusBoxHtml);
  const overview = useEn && chapter.overviewEn ? chapter.overviewEn : chapter.overview;
  const rawKeyGroups =
    useEn && chapter.keyPointGroupsEn && chapter.keyPointGroupsEn.length > 0
      ? chapter.keyPointGroupsEn
      : chapter.keyPointGroups || [];
  const keyGroups =
    chBadges.length > 0
      ? filterItemsByTopicScope(
          rawKeyGroups,
          (g) => `${g.heading} ${(g.points || []).join(' ')}`,
          () => chapter.id,
          state.topicTaxonomy,
          state.activeSubjectId,
          state.activeSelectedTopicIds,
          state.activeSelectedSubTopicIds,
          1,
        )
      : rawKeyGroups;
  const tbl = useEn && chapter.tableEn ? chapter.tableEn : chapter.table;
  const rawFacts =
    useEn && chapter.importantFactsEn && chapter.importantFactsEn.length > 0
      ? chapter.importantFactsEn
      : chapter.importantFacts || [];
  const facts =
    chBadges.length > 0
      ? filterItemsByTopicScope(
          rawFacts,
          (f) => String(f || ''),
          () => chapter.id,
          state.topicTaxonomy,
          state.activeSubjectId,
          state.activeSelectedTopicIds,
          state.activeSelectedSubTopicIds,
          2,
        )
      : rawFacts;

  const theoryChunks: string[] = [];
  if (overview) {
    theoryChunks.push(
      `<p><strong>${isUrdu ? 'سبق کا خلاصہ:' : useEn ? 'Chapter Overview:' : 'अध्याय सारांश:'}</strong> ${escMath(overview)}</p>`,
    );
  }
  keyGroups.forEach((grp) => {
    const grpHtml = `<h3>${escMath(grp.heading)}</h3><ul>${grp.points.map((pt) => `<li>${escMath(pt)}</li>`).join('')}</ul>`;
    theoryChunks.push(chBadges.length > 0 ? `<div class="topic-focused-section">${grpHtml}</div>` : grpHtml);
  });
  if (!useEn && chapter.definitions && chapter.definitions.length > 0) {
    const filteredDefs =
      chBadges.length > 0
        ? filterItemsByTopicScope(
            chapter.definitions,
            (d) => `${d.term} ${d.englishTerm} ${d.definition}`,
            () => chapter.id,
            state.topicTaxonomy,
            state.activeSubjectId,
            state.activeSelectedTopicIds,
            state.activeSelectedSubTopicIds,
            1,
          )
        : chapter.definitions;
    theoryChunks.push(`<h3>${isUrdu ? 'اہم اصطلاحات و تعریفات' : 'प्रमुख परिभाषाएँ एवं शब्दावली'}</h3><ul>`);
    filteredDefs.forEach((d) => {
      theoryChunks.push(`<li><strong>${escMath(d.term)} (${escMath(d.englishTerm)}):</strong> ${escMath(d.definition)}</li>`);
    });
    theoryChunks.push(`</ul>`);
  }
  if (theoryChunks.length > 0) {
    out.push(`<div data-section="theory"${isUrdu ? ' class="urdu-text rtl-urdu" dir="rtl" lang="ur"' : ''}>${theoryChunks.join('')}</div>`);
  }

  if (tbl && tbl.headers.length > 0) {
    out.push(
      `<div data-section="tables"${isUrdu ? ' class="urdu-text rtl-urdu" dir="rtl" lang="ur"' : ''}><h3>${escMath(tbl.title)}</h3><div class="table-scroll-wrap"><table><thead><tr>${tbl.headers
        .map((h) => `<th>${escMath(h)}</th>`)
        .join('')}</tr></thead><tbody>${tbl.rows
        .map((row) => `<tr>${row.map((cell) => `<td>${escMath(cell)}</td>`).join('')}</tr>`)
        .join('')}</tbody></table></div></div>`,
    );
  }

  if (facts.length > 0) {
    out.push(
      `<div class="vvi-box${isUrdu ? ' urdu-text rtl-urdu' : ''}" data-section="vvi"${isUrdu ? ' dir="rtl" lang="ur"' : ''}><h3>${
        isUrdu
          ? 'امتحان کے لیے اہم نکات (Board One-Liners)'
          : useEn
            ? 'VVI Exam Facts & High-Yield One-Liners'
            : 'परीक्षा-उपयोगी मुख्य तथ्य (Board One-Liners)'
      }</h3><ul>${facts.map((f) => `<li>${escMath(f)}</li>`).join('')}</ul></div>`,
    );
  }
  return out.join('');
}

function isSubjectEnabled(subjectId: string): boolean {
  const enabled = state.settings.enabledSubjects;
  if (Array.isArray(enabled) && enabled.length > 0) {
    return enabled.includes(subjectId);
  }
  if (subjectId === 'hindi') return state.settings.activeLanguageSubject === 'hindi';
  if (subjectId === 'urdu') return state.settings.activeLanguageSubject === 'urdu';
  return true;
}

function getVisibleSubjects(): SubjectSummary[] {
  return state.subjectsIndex.filter((s) => isSubjectEnabled(s.id));
}

interface ChapterTopicSection {
  index: number;
  title: string;
  html: string;
  plainText: string;
  chapterId?: number;
}


function extractChapterTopics(
  chapter: ChapterModel,
  isUrdu: boolean,
  useEn: boolean,
): ChapterTopicSection[] {
  const notesHtml = buildStructuredNotesHtml(chapter, isUrdu, useEn);
  const pyqHtml = buildChapterPyqFlowHtml(chapter, isUrdu, useEn);
  const exp2027Html = buildExpected2027Html(chapter, isUrdu, useEn);

  const fallbackTitle = isUrdu
    ? chapter.titleHindi
    : useEn
      ? chapter.titleEnglish || chapter.titleHindi
      : chapter.titleHindi;

  const topics: ChapterTopicSection[] = [];
  if (typeof document !== 'undefined') {
    const host = document.createElement('div');
    host.innerHTML = notesHtml;

    // 1. Primary path: official NCERT numbered sub-topic sections (<section class="ncert-subtopic">)
    const ncertSections = Array.from(host.querySelectorAll(':scope > section.ncert-subtopic, section.ncert-subtopic'));
    if (ncertSections.length > 0) {
      const seen = new Set<Element>();
      const orderedSections: Element[] = [];
      ncertSections.forEach((sec) => {
        if (!seen.has(sec)) {
          seen.add(sec);
          orderedSections.push(sec);
        }
      });

      // Collect any non-section trailing blocks (like standalone VVI box or tables outside sections)
      const trailingExtras: string[] = [];
      Array.from(host.children).forEach((child) => {
        if (!child.matches('section.ncert-subtopic') && !child.querySelector('section.ncert-subtopic')) {
          const outer = child.outerHTML.trim();
          if (outer) trailingExtras.push(outer);
        }
      });

      orderedSections.forEach((sec, idx) => {
        const headingEl = sec.querySelector('h2, h3');
        const title =
          (headingEl?.textContent || '').replace(/\s+/g, ' ').trim() ||
          `${ui('Topic', 'टॉपिक')} ${idx + 1}`;
        const plain = (sec.textContent || '').replace(/\s+/g, ' ').trim();
        topics.push({
          index: topics.length,
          title,
          html: sec.outerHTML,
          plainText: plain,
        });
      });

      if (trailingExtras.length > 0 && topics.length > 0) {
        // Attach trailing VVI / summary box to the last theory sub-topic (before Solved Examples / Exercise)
        let targetIdx = topics.length - 1;
        for (let i = topics.length - 1; i >= 0; i--) {
          if (!topics[i].html.includes('ncert-examples-sec') && !topics[i].html.includes('ncert-exercise-sec')) {
            targetIdx = i;
            break;
          }
        }
        topics[targetIdx].html += trailingExtras.join('');
      }
    } else {
      // 2. Fallback path: split cleanly on H2/H3 without collapsing sections into 3 buckets
      const flatNodes: ChildNode[] = [];
      Array.from(host.childNodes).forEach((node) => {
        if (
          node.nodeType === Node.ELEMENT_NODE &&
          (node as HTMLElement).tagName === 'DIV' &&
          (node as HTMLElement).getAttribute('data-section') === 'theory'
        ) {
          Array.from(node.childNodes).forEach((child) => flatNodes.push(child));
        } else {
          flatNodes.push(node);
        }
      });

      let preambleHtml = '';
      let curTitle = '';
      let curParts: string[] = [];

      const flushCurrent = () => {
        const html = curParts.join('').trim();
        if (!html) return;
        const tmp = document.createElement('div');
        tmp.innerHTML = html;
        const plain = (tmp.textContent || '').replace(/\s+/g, ' ').trim();
        topics.push({
          index: topics.length,
          title: curTitle || `${ui('Topic', 'टॉपिक')} ${topics.length + 1}`,
          html,
          plainText: plain,
        });
        curParts = [];
      };

      flatNodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const txt = (node.textContent || '').trim();
          if (!txt) return;
          if (!curTitle) preambleHtml += `<p>${escMath(txt)}</p>`;
          else curParts.push(txt);
          return;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        const el = node as HTMLElement;
        const outer = el.outerHTML;
        if (el.tagName === 'H2' || el.tagName === 'H3') {
          const headingText = (el.textContent || '').replace(/\s+/g, ' ').trim();
          if (curTitle && curParts.length > 0) {
            flushCurrent();
          } else if (!curTitle && preambleHtml) {
            curParts.push(preambleHtml);
            preambleHtml = '';
          }
          curTitle = headingText || fallbackTitle;
          curParts.push(outer);
        } else {
          if (!curTitle) preambleHtml += outer;
          else curParts.push(outer);
        }
      });

      if (curTitle || curParts.length > 0) {
        if (preambleHtml) curParts.unshift(preambleHtml);
        flushCurrent();
      } else if (preambleHtml) {
        const tmp = document.createElement('div');
        tmp.innerHTML = preambleHtml;
        topics.push({
          index: 0,
          title: fallbackTitle,
          html: preambleHtml,
          plainText: (tmp.textContent || '').replace(/\s+/g, ' ').trim(),
        });
      }
    }
  }

  if (topics.length === 0) {
    topics.push({
      index: 0,
      title: fallbackTitle,
      html: notesHtml,
      plainText: fallbackTitle,
    });
  }

  const pyqCombined = `${pyqHtml}${exp2027Html}`.trim();
  if (pyqCombined) {
    topics.push({
      index: topics.length,
      title: isUrdu
        ? '⚡ انٹرایکٹو MCQ کوئز اور بورڈ PYQs'
        : useEn
          ? '⚡ Interactive MCQ Quiz & Board PYQs'
          : '⚡ इंटरएक्टिव MCQ क्विज़ एवं बोर्ड PYQ',
      html: pyqCombined,
      plainText: `${fallbackTitle} interactive mcq quiz board pyq 2027 expected`,
    });
  }

  return topics.map((t, i) => ({ ...t, index: i }));
}

function getAdaptiveRecallSeconds(subjectId: string, level: 'easy' | 'moderate' | 'hard'): number {
  if (subjectId === 'physics' || subjectId === 'mathematics') {
    return level === 'easy' ? 20 : level === 'moderate' ? 30 : 45;
  }
  if (subjectId === 'chemistry') {
    return level === 'easy' ? 15 : level === 'moderate' ? 25 : 35;
  }
  return level === 'easy' ? 12 : level === 'moderate' ? 18 : 25;
}

function getRecallLevelDisplay(subjectId: string, level: 'easy' | 'moderate' | 'hard', useEn: boolean): string {
  if (subjectId === 'physics' || subjectId === 'mathematics') {
    if (level === 'easy') return useEn ? 'Easy · Formula' : 'सरल · सूत्र';
    if (level === 'moderate') return useEn ? 'Moderate · Conceptual' : 'मध्यम · अवधारणा';
    return useEn ? 'Hard · Numerical' : 'कठिन · आंकिक';
  }
  if (subjectId === 'chemistry') {
    if (level === 'easy') return useEn ? 'Easy · Fact' : 'सरल · तथ्य';
    if (level === 'moderate') return useEn ? 'Moderate · Mechanism' : 'मध्यम · क्रियाविधि';
    return useEn ? 'Hard · Numerical' : 'कठिन · आंकिक';
  }
  if (level === 'easy') return useEn ? 'Easy · Direct NCERT' : 'सरल · सीधा NCERT';
  if (level === 'moderate') return useEn ? 'Moderate · Statement' : 'मध्यम · कथन';
  return useEn ? 'Hard · Assertion-Reason' : 'कठिन · अभिकथन-कारण';
}

function classifyQuestionRecallLevel(
  mcq: McqItem,
  subjectId: string,
  slotIdx: number,
): 'easy' | 'moderate' | 'hard' {
  const txt = `${mcq.question || ''} ${mcq.questionEn || ''} ${(mcq.options || []).join(' ')}`.toLowerCase();
  if (
    /assertion|reason|अभिकथन|कारण|calculate|numerical|find the value|यदि .* तो|मान ज्ञात|10\^|10⁻|10⁹|μc|m\/s|mol\/l|ph =/.test(
      txt,
    )
  ) {
    return 'hard';
  }
  if (
    /si unit|si मात्रक|विमा|dimension|formula|सूत्र|definition|परिभाषा|father of|जनक|discovered|खोज/.test(txt)
  ) {
    return 'easy';
  }
  if (subjectId === 'physics' || subjectId === 'mathematics' || subjectId === 'chemistry') {
    return slotIdx === 0 ? 'easy' : slotIdx === 1 ? 'moderate' : 'hard';
  }
  return slotIdx === 0 ? 'easy' : slotIdx === 1 ? 'moderate' : 'hard';
}

function buildTopicRecallQuestions(
  sub: SubjectFull,
  ch: ChapterModel,
  topic: ChapterTopicSection,
  useEn: boolean,
): Array<{
  mcq: McqItem;
  level: 'easy' | 'moderate' | 'hard';
  levelLabel: string;
  timeLimitSec: number;
}> {
  const pool: McqItem[] = [...(ch.mcqs || []), ...(ch.expected2027?.mcqs || [])];
  const topicWords = `${topic.title} ${topic.plainText.slice(0, 500)}`
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3);
  const wordSet = new Set(topicWords);

  const scored = pool.map((m, i) => {
    const qStr = `${m.question || ''} ${m.questionEn || ''} ${(m.options || []).join(' ')} ${m.explanation || ''}`.toLowerCase();
    let score = 0;
    wordSet.forEach((w) => {
      if (qStr.includes(w)) score += w.length >= 5 ? 3 : 1;
    });
    // Slight rotational offset per topic so consecutive topics pull distinct questions
    const rotBonus = ((i + topic.index * 3) % Math.max(1, pool.length)) === 0 ? 1 : 0;
    return { m, score: score + rotBonus, idx: i };
  });

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);

  const chosen: McqItem[] = [];
  const seenQ = new Set<string>();
  for (const item of scored) {
    const key = (item.m.question || item.m.questionEn || '').slice(0, 60);
    if (seenQ.has(key)) continue;
    seenQ.add(key);
    chosen.push(item.m);
    if (chosen.length >= 3) break;
  }

  // Fallback synthesis from definitions / facts if chapter has fewer than 2 MCQs
  if (chosen.length < 2 && (ch.definitions?.length || ch.importantFacts?.length)) {
    const defs = ch.definitions || [];
    for (let i = 0; i < defs.length && chosen.length < 2; i++) {
      const d = defs[i];
      const distractors = defs
        .filter((_, j) => j !== i)
        .slice(0, 3)
        .map((x) => `${x.term} (${x.englishTerm})`);
      while (distractors.length < 3) distractors.push(`NCERT Concept ${distractors.length + 1}`);
      chosen.push({
        id: `recall-syn-${sub.id}-${ch.id}-${topic.index}-${i}`,
        year: 'NCERT Recall',
        question: `निम्न परिभाषा किस पद से संबंधित है: "${d.definition.slice(0, 110)}"?`,
        questionEn: `Which NCERT concept matches: "${d.definition.slice(0, 110)}"?`,
        options: [`${d.term} (${d.englishTerm})`, ...distractors],
        optionsEn: [`${d.englishTerm || d.term}`, ...distractors],
        correctIndex: 0,
        explanation: `${d.term}: ${d.definition}`,
        explanationEn: `${d.englishTerm || d.term}: ${d.definition}`,
      });
    }
  }

  return chosen.slice(0, 3).map((mcq, slotIdx) => {
    const level = classifyQuestionRecallLevel(mcq, sub.id, slotIdx);
    return {
      mcq,
      level,
      levelLabel: getRecallLevelDisplay(sub.id, level, useEn),
      timeLimitSec: getAdaptiveRecallSeconds(sub.id, level),
    };
  });
}

function stopTopicRecallTimer(): void {
  if (state.topicRecallTimerHandle !== null) {
    window.clearInterval(state.topicRecallTimerHandle);
    state.topicRecallTimerHandle = null;
  }
}

function logTopicRecallOutcome(
  subjectId: string,
  chapterId: number,
  topicTitle: string,
  mcq: McqItem,
  isCorrect: boolean,
): void {
  const subSummary = state.subjectsIndex.find((s) => s.id === subjectId);
  const chSummary = subSummary?.chapterSummaries.find((c) => c.id === chapterId);
  const key = `${subjectId}_${chapterId}`;
  const existing = state.analytics.chapterStats[key] || {
    subjectId,
    subjectHindi: subSummary?.nameHindi || subjectId,
    chapterId,
    chapterTitle: chSummary?.titleHindi || `Ch ${chapterId}`,
    correct: 0,
    total: 0,
  };
  existing.total += 1;
  if (isCorrect) existing.correct += 1;
  state.analytics.chapterStats[key] = existing;
  persistAnalytics();

  if (!isCorrect) {
    recordQuickRevMistake(subjectId, chapterId, mcq, {
      subTopicLabel: topicTitle,
    });
  }
}

function startTopicRecallCountdown(): void {
  stopTopicRecallTimer();
  state.topicRecallTimerHandle = window.setInterval(() => {
    const gate = state.topicRecallGate;
    if (!gate || gate.finished || gate.selectedOpt !== null || gate.timedOut) {
      stopTopicRecallTimer();
      return;
    }
    gate.remainingSec = Math.max(0, gate.remainingSec - 1);
    const curQ = gate.questions[gate.currentIndex];
    const totalSec = curQ?.timeLimitSec || 20;
    const pct = Math.max(0, Math.min(100, Math.round((gate.remainingSec / totalSec) * 100)));

    // Update circular ring & urgency bar smoothly in DOM without full re-render
    const secEl = document.getElementById('recallTimerSec');
    const ringEl = document.getElementById('recallTimerRingFg') as SVGCircleElement | null;
    const barEl = document.getElementById('recallTimerBarFill');
    const urgency = pct <= 20 ? 'danger' : pct <= 40 ? 'warn' : 'ok';
    if (secEl) secEl.textContent = `${gate.remainingSec}s`;
    if (ringEl) {
      const circ = 2 * Math.PI * 22;
      ringEl.style.strokeDashoffset = String(circ * (1 - gate.remainingSec / totalSec));
      ringEl.setAttribute('data-urgency', urgency);
    }
    if (barEl) {
      barEl.style.width = `${pct}%`;
      barEl.setAttribute('data-urgency', urgency);
    }

    if (gate.remainingSec <= 0) {
      stopTopicRecallTimer();
      gate.timedOut = true;
      gate.missedCount += 1;
      if (curQ) {
        logTopicRecallOutcome(gate.subjectId, gate.chapterId, gate.topicTitle, curQ.mcq, false);
      }
      renderApp();
    }
  }, 1000);
}

function openTopicRecallGate(
  sub: SubjectFull,
  ch: ChapterModel,
  topic: ChapterTopicSection,
  totalTopics: number,
): void {
  const useEn = useEnglishFor(sub.id);
  const questions = buildTopicRecallQuestions(sub, ch, topic, useEn);
  const isFinalTopic = topic.index >= totalTopics - 1;
  if (questions.length === 0) {
    // No recall items available -> advance smoothly
    state.notesPassedTopicKeys.add(`${sub.id}:${ch.id}:${topic.index}`);
    if (!isFinalTopic) {
      state.notesActiveTopicIdx = Math.min(totalTopics - 1, topic.index + 1);
    } else {
      setChapterCompleted(sub.id, ch.id, true);
    }
    renderApp();
    document.getElementById('mainViewport')?.scrollTo(0, 0);
    return;
  }

  state.topicRecallGate = {
    subjectId: sub.id,
    chapterId: ch.id,
    topicIdx: topic.index,
    totalTopics,
    topicTitle: topic.title,
    isFinalTopic,
    questions,
    currentIndex: 0,
    remainingSec: questions[0].timeLimitSec,
    selectedOpt: null,
    timedOut: false,
    correctCount: 0,
    missedCount: 0,
    finished: false,
  };
  renderApp();
  startTopicRecallCountdown();
}

function completeTopicRecallAndAdvance(): void {
  const gate = state.topicRecallGate;
  stopTopicRecallTimer();
  if (!gate) return;
  state.notesPassedTopicKeys.add(`${gate.subjectId}:${gate.chapterId}:${gate.topicIdx}`);
  if (gate.isFinalTopic) {
    setChapterCompleted(gate.subjectId, gate.chapterId, true);
  } else {
    state.notesActiveTopicIdx = Math.min(gate.totalTopics - 1, gate.topicIdx + 1);
  }
  state.topicRecallGate = null;
  renderApp();
  document.getElementById('mainViewport')?.scrollTo(0, 0);
}

function renderTopicRecallGateModalHtml(): string {
  const gate = state.topicRecallGate;
  if (!gate) return '';
  const isUrdu = gate.subjectId === 'urdu';
  const useEn = useEnglishFor(gate.subjectId);
  const subSummary = state.subjectsIndex.find((s) => s.id === gate.subjectId);
  const subLabel = subSummary ? formatSubjectDisplayName(subSummary) : gate.subjectId;
  const cur = gate.questions[gate.currentIndex];
  if (!cur) return '';

  const totalSec = cur.timeLimitSec;
  const pct = Math.max(0, Math.min(100, Math.round((gate.remainingSec / totalSec) * 100)));
  const urgency = pct <= 20 ? 'danger' : pct <= 40 ? 'warn' : 'ok';
  const circ = 2 * Math.PI * 22;
  const dashOffset = circ * (1 - gate.remainingSec / totalSec);

  const qText = resolveMcqQuestion(cur.mcq, useEn);
  const opts = resolveMcqOptions(cur.mcq, useEn);
  const expl = resolveMcqExplanation(cur.mcq, useEn);
  const labels = isUrdu ? ['الف', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
  const answered = gate.selectedOpt !== null || gate.timedOut;
  const isCorrect = gate.selectedOpt === cur.mcq.correctIndex && !gate.timedOut;
  const isLastQ = gate.currentIndex >= gate.questions.length - 1;

  return `
    <div class="recall-gate-backdrop no-print" id="topicRecallBackdrop" role="dialog" aria-modal="true" aria-label="${ui('Active Recall Check', 'एक्टिव-रिकॉल जाँच')}">
      <div class="recall-gate-modal ${isUrdu ? 'rtl-urdu' : ''}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''}>
        <div class="recall-gate-head">
          <div class="recall-gate-head-info">
            <div class="recall-gate-kicker">⚡ ${ui('Quick Active-Recall Check', 'त्वरित एक्टिव-रिकॉल जाँच')} · ${gate.currentIndex + 1}/${gate.questions.length}</div>
            <div class="recall-gate-topic">${escMath(gate.topicTitle)}</div>
            <div class="recall-gate-meta">
              <span class="recall-level-pill ${cur.level}">${esc(subLabel)} · ${esc(cur.levelLabel)} · ${totalSec}s</span>
            </div>
          </div>
          <div class="recall-ring-wrap" aria-label="${gate.remainingSec} seconds remaining">
            <svg viewBox="0 0 52 52" class="recall-ring-svg">
              <circle cx="26" cy="26" r="22" class="recall-ring-bg"></circle>
              <circle cx="26" cy="26" r="22" class="recall-ring-fg" id="recallTimerRingFg" data-urgency="${urgency}" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"></circle>
            </svg>
            <span class="recall-ring-sec" id="recallTimerSec">${gate.remainingSec}s</span>
          </div>
        </div>

        <div class="recall-bar-track">
          <div class="recall-bar-fill" id="recallTimerBarFill" data-urgency="${urgency}" style="width:${pct}%;"></div>
        </div>

        <div class="recall-q-text">${escMath(qText)}</div>

        <div class="recall-opts-list">
          ${opts
            .map((opt, oi) => {
              let cls = 'recall-opt-btn';
              if (answered) {
                if (oi === cur.mcq.correctIndex) cls += ' correct';
                else if (oi === gate.selectedOpt) cls += ' wrong';
              }
              return `
                <button type="button" class="${cls}" data-recall-opt="${oi}" ${answered ? 'disabled' : ''}>
                  <span class="recall-opt-tag">${labels[oi] || oi}</span>
                  <span class="recall-opt-txt">${escMath(opt)}</span>
                </button>
              `;
            })
            .join('')}
        </div>

        ${
          answered
            ? `<div class="recall-feedback ${isCorrect ? 'ok' : 'bad'}">
                <div class="recall-feedback-title">
                  ${
                    gate.timedOut
                      ? `⏱ ${ui("Time's up! Logged to Weak Topics & Mistake Book.", 'समय समाप्त! कमजोर टॉपिक और मिस्टेक बुक में दर्ज किया गया।')}`
                      : isCorrect
                        ? `✅ ${ui('Correct! Concept locked in.', 'सही उत्तर! कॉन्सेप्ट पक्का हो गया।')}`
                        : `✕ ${ui('Needs revision — Logged to Weak Topics & Mistake Book.', 'रिवीज़न आवश्यक — कमजोर टॉपिक और मिस्टेक बुक में दर्ज किया गया।')}`
                  }
                </div>
                ${expl ? `<div class="recall-feedback-expl">${escMath(expl)}</div>` : ''}
              </div>`
            : ''
        }

        <div class="recall-gate-foot">
          <button type="button" class="recall-skip-link" id="btnRecallSkipToTopic">
            ${gate.isFinalTopic ? ui('Skip & Finish →', 'छोड़ें और समाप्त करें →') : ui('Skip to Topic →', 'सीधे अगले टॉपिक पर जाएँ →')}
          </button>
          ${
            answered
              ? `<button type="button" class="btn btn-primary recall-next-btn" id="btnRecallNextStep">
                  ${
                    isLastQ
                      ? gate.isFinalTopic
                        ? ui('✓ Finish Chapter', '✓ अध्याय पूर्ण करें')
                        : `${ui('Unlock Next Topic', 'अगला टॉपिक खोलें')} →`
                      : `${ui('Next Question', 'अगला प्रश्न')} →`
                  }
                </button>`
              : `<button type="button" class="btn btn-sm" id="btnRecallCloseOnly">${ui('Back to Reading', 'पढ़ने लौटें')}</button>`
          }
        </div>
      </div>
    </div>
  `;
}

function buildNotesReaderBarHtml(
  sub: SubjectFull,
  topicMeta?: { currentIdx: number; total: number } | null,
): string {
  const isUrdu = sub.id === 'urdu';
  const useEn = useEnglishFor(sub.id);
  const activeCh = sub.chapters.find((c) => c.id === state.activeChapterId) || sub.chapters[0];
  const activeUnit = sub.units.find((u) => u.id === state.activeUnitId) || sub.units[0];

  let pickerLabel = '';
  if (activeCh) {
    const chShort = isUrdu
      ? activeCh.titleHindi
      : useEn
        ? activeCh.titleEnglish || activeCh.titleHindi
        : activeCh.titleHindi;
    const chPrefix = isUrdu
      ? `سبق ${activeCh.id}`
      : useEn
        ? `Ch ${activeCh.id}`
        : `अध्याय ${activeCh.id}`;
    pickerLabel =
      topicMeta && topicMeta.total > 1
        ? `${chPrefix} · ${ui('Topic', 'टॉपिक')} ${topicMeta.currentIdx + 1}/${topicMeta.total} · ${chShort}`
        : `${chPrefix}. ${chShort}`;
  } else if (state.activeScope === 'unit' && activeUnit) {
    pickerLabel = isUrdu
      ? `${activeUnit.roman}: ${activeUnit.titleHindi}`
      : useEn
        ? `Unit ${activeUnit.roman}: ${activeUnit.titleEnglish || activeUnit.titleHindi}`
        : `इकाई ${activeUnit.roman}: ${activeUnit.titleHindi}`;
  } else {
    pickerLabel = useEn ? sub.nameEnglish : sub.nameHindi;
  }
  const notesTopicBadges = getSelectedTopicBadges(
    state.topicTaxonomy,
    sub.id,
    state.activeSelectedTopicIds,
    state.activeSelectedSubTopicIds,
    useEn,
  );
  if (notesTopicBadges.length > 0) {
    pickerLabel += ` · 🎯 ${notesTopicBadges.length}`;
  }

  return `
    <section class="notes-control-strip notes-reader-minimal-bar no-print" dir="ltr" aria-label="Notes Reader Controls">
      <div class="reader-single-row" dir="ltr">
        <button type="button" class="reader-icon-btn" id="btnNotesBackToUnits" aria-label="${ui('Back to Units', 'इकाइयों पर वापस जाएं')}" title="${ui('Back to Units', 'इकाइयों पर वापस जाएं')}">‹</button>
        <button type="button" class="reader-topic-pill" id="btnOpenNotesHierarchyPicker" dir="ltr">
          <span class="picker-trigger-text ${isUrdu ? 'urdu-text' : ''}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''}>${esc(pickerLabel)}</span>
          <span class="picker-trigger-caret">▾</span>
        </button>
        <div class="reader-right-actions" dir="ltr">
          <button type="button" class="reader-fc-btn" id="btnOpenChapterFlashcards" aria-label="${ui('Swipeable Flashcards', 'फ्लैशकार्ड मोड')}" title="${ui('Quick Terminology Flashcards (Swipeable)', 'अध्याय शब्दावली स्वाइप फ्लैशकार्ड')}">🃏 <span class="reader-fc-label">${ui('Cards', 'कार्ड')}</span></button>
          <button type="button" class="reader-pdf-btn" id="btnQuickDownloadPdf" aria-label="${ui('Download PDF', 'PDF डाउनलोड करें')}" title="${ui('Save A4 PDF', 'A4 PDF सेव करें')}">📥 PDF</button>
        </div>
      </div>
      ${state.pdfStatusToast ? `<div style="margin-top:6px;padding:6px 10px;border-radius:8px;background:var(--brand-soft);color:var(--brand-dark);font-size:11.6px;font-weight:700;">${esc(state.pdfStatusToast)}</div>` : ''}
      ${
        notesTopicBadges.length > 0
          ? `<div class="active-scope-banner" style="margin-top:8px;margin-bottom:0;">
              <div style="min-width:0;flex:1;">
                <div style="font-size:11.2px;font-weight:800;color:var(--brand-dark);margin-bottom:4px;">🎯 ${ui('Active NCERT Topic / Sub-Topic Filter', 'सक्रिय NCERT टॉपिक / उप-टॉपिक फ़िल्टर')}</div>
                <div class="active-scope-pills">
                  ${notesTopicBadges.slice(0, 8).map((b) => `<span class="scope-chip-pill">${esc(b.label)}</span>`).join('')}
                  ${notesTopicBadges.length > 8 ? `<span class="scope-chip-pill">+${notesTopicBadges.length - 8}</span>` : ''}
                </div>
              </div>
              <button type="button" class="btn btn-sm" id="btnClearNotesTopicFilter">✕ ${ui('Clear', 'साफ़')}</button>
            </div>`
          : ''
      }
    </section>
  `;
}

function buildEbookId(subjectId: string, ch: number, medium: StudyMedium): string {
  const effMed = subjectId === 'hindi' || subjectId === 'urdu' ? 'hi' : subjectId === 'english' ? 'en' : medium;
  return `ncert_${subjectId}_ch${ch}_${effMed}`;
}

function isOfficialEbookAvailableOffline(ebookId: string): boolean {
  if (state.downloadedEbookIds[ebookId]) return true;
  try {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.isEbookDownloaded === 'function' && bridge.isEbookDownloaded(ebookId)) {
      state.downloadedEbookIds[ebookId] = true;
      return true;
    }
  } catch {
    // ignore bridge check error
  }
  return false;
}

let completionPopTimer: number | null = null;
let completionPopRemoveTimer: number | null = null;

function triggerCompletionPop(label: string): void {
  if (typeof document === 'undefined') return;
  if (completionPopTimer !== null) {
    window.clearTimeout(completionPopTimer);
    completionPopTimer = null;
  }
  if (completionPopRemoveTimer !== null) {
    window.clearTimeout(completionPopRemoveTimer);
    completionPopRemoveTimer = null;
  }
  document.querySelectorAll('.completion-pop-toast').forEach((el) => el.remove());

  const toast = document.createElement('div');
  toast.className = 'completion-pop-toast no-print';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.innerHTML = `
    <span class="completion-pop-icon" aria-hidden="true">
      <span class="completion-pop-ring"></span>
      <span class="completion-pop-circle">
        <svg class="completion-pop-svg" viewBox="0 0 24 24">
          <path class="completion-pop-path" d="M5 13l4.2 4.2L19 7.5"></path>
        </svg>
      </span>
    </span>
    <span>${esc(label)}</span>
  `;
  document.body.appendChild(toast);

  completionPopTimer = window.setTimeout(() => {
    toast.classList.add('exiting');
    completionPopRemoveTimer = window.setTimeout(() => {
      toast.remove();
    }, 240);
  }, 1050);
}

function getQuickThemeToggleMeta(): { icon: string; title: string } {
  const mode = state.settings.themeMode;
  if (mode === 'sepia') {
    return {
      icon: '📜',
      title: ui('Theme: Sepia Study (Tap for High-Contrast Dark)', 'थीम: सेपिया स्टडी (हाई-कंट्रास्ट डार्क के लिए टैप करें)'),
    };
  }
  if (mode === 'high-contrast') {
    return {
      icon: '⚡',
      title: ui('Theme: High-Contrast Dark (Tap for Pure White)', 'थीम: हाई-कंट्रास्ट डार्क (सफ़ेद थीम के लिए टैप करें)'),
    };
  }
  if (mode === 'amoled' || mode === 'navy' || mode === 'forest') {
    return {
      icon: '🌙',
      title: ui('Switch Study Theme (Light / Sepia / High-Contrast Dark)', 'स्टडी थीम बदलें (सफ़ेद / सेपिया / हाई-कंट्रास्ट डार्क)'),
    };
  }
  return {
    icon: '☀️',
    title: ui('Theme: Pure White (Tap for Sepia Study)', 'थीम: शुद्ध सफ़ेद (सेपिया स्टडी के लिए टैप करें)'),
  };
}

function cycleStudyReadingTheme(): void {
  const cur = state.settings.themeMode;
  const next: ThemeMode = cur === 'light' ? 'sepia' : cur === 'sepia' ? 'high-contrast' : 'light';
  state.settings.themeMode = next;
  saveSettings(state.settings);
  applyDocumentTheme(next, state.settings.accentColor, state.settings.uiScale);
  const bridge = getNativeBridge();
  if (bridge && typeof bridge.setThemeMode === 'function') {
    try {
      bridge.setThemeMode(next);
    } catch {
      // ignore bridge error
    }
  }
  const toastMsg =
    next === 'sepia'
      ? ui('📜 Sepia Study Theme active', '📜 सेपिया स्टडी थीम सक्रिय')
      : next === 'high-contrast'
        ? ui('⚡ High-Contrast Dark Mode active', '⚡ हाई-कंट्रास्ट डार्क मोड सक्रिय')
        : ui('☀️ Pure White Theme active', '☀️ शुद्ध सफ़ेद थीम सक्रिय');
  triggerCompletionPop(toastMsg);
  renderApp();
}

function getDisplayStudentName(): string {
  const clean = String(state.settings.studentName || '').trim();
  return clean || 'Tanveer';
}

function renderEbooksSubpageHtml(subjectId: string): string {
  const subs = getVisibleSubjects();
  const sub = subs.find((s) => s.id === subjectId) || state.subjectsIndex.find((s) => s.id === subjectId);
  const catalogSub = state.ebooksCatalog?.subjects?.[subjectId];
  const isEn = state.settings.studyMedium === 'en';
  const subjectTitle = sub ? formatSubjectDisplayName(sub) : subjectId;
  const chapters = catalogSub?.chapters || [];
  const rationalizedCount = chapters.filter((c) => c.bsebRationalized).length;
  const mediumText =
    subjectId === 'english'
      ? 'English Medium'
      : subjectId === 'hindi'
        ? 'हिंदी माध्यम'
        : subjectId === 'urdu'
          ? 'Urdu / BSEB'
          : isEn
            ? 'English Medium'
            : 'हिंदी माध्यम';

  return `
    <div class="portal-wrap notes-units-wrap">
      <div class="notes-subhdr-sticky notes-subhdr-clean">
        <button type="button" class="notes-subhdr-back" id="btnEbookSubpageBack" aria-label="${ui('Back to Subjects', 'विषयों पर वापस जाएँ')}" title="${ui('Back to Subjects', 'विषयों पर वापस जाएँ')}">‹</button>
        <div class="notes-subhdr-title-wrap">
          <h1 class="notes-subhdr-title">${esc(subjectTitle)}</h1>
        </div>
      </div>
      <div class="notes-units-subtitle">
        ${esc(mediumText)} · ${chapters.length} ${ui('Chapters', 'अध्याय')}${rationalizedCount > 0 ? ` · +${rationalizedCount} BSEB Archive` : ''}
      </div>
      ${
        chapters.length === 0
          ? `<div class="panel-card">${ui('Loading official NCERT / BSEB chapters...', 'आधिकारिक NCERT / BSEB अध्याय लोड हो रहे हैं...')}</div>`
          : `<div class="ebook-chapter-list">
              ${chapters
                .map((ch) => {
                  const useEnTitle = subjectId === 'english' || (isEn && subjectId !== 'hindi' && subjectId !== 'urdu');
                  const chTitle = useEnTitle ? ch.titleEn : ch.titleHi;
                  const pdfUrl = useEnTitle ? ch.urlEn || ch.urlHi : ch.urlHi || ch.urlEn;
                  const ebookId = buildEbookId(subjectId, ch.ch, state.settings.studyMedium);
                  const downloaded = isOfficialEbookAvailableOffline(ebookId);
                  const downloading = state.downloadingEbookIds.has(ebookId);
                  return `
                    <div class="ebook-chapter-row" data-sub-id="${esc(subjectId)}">
                      <div class="ebook-chapter-info">
                        <div class="ebook-chapter-name">${renderSubjectIndicatorBadgeHtml(subjectId, useEnTitle)} <span>${ui(`Ch ${ch.ch}`, `अध्याय ${ch.ch}`)}. ${esc(chTitle)}</span></div>
                        ${
                          ch.bsebRationalized
                            ? `<span class="ebook-rationalized-tag">${ui('BSEB Official Archive · NCERT Deleted Chapter', 'BSEB आधिकारिक अभिलेख · NCERT से हटाया अध्याय')}</span>`
                            : ''
                        }
                      </div>
                      ${
                        downloaded
                          ? `<button type="button" class="btn btn-sm btn-view-pdf" data-ebook-view="${esc(ebookId)}" data-ebook-url="${esc(pdfUrl)}">👁️ ${ui('Open PDF', 'PDF खोलें')}</button>`
                          : `<button type="button" class="btn btn-sm btn-primary" data-ebook-dl="${esc(ebookId)}" data-ebook-url="${esc(pdfUrl)}" data-ebook-title="${esc(chTitle)}" ${downloading ? 'disabled' : ''}>${downloading ? '⏳ ...' : `⬇️ ${ui('Download', 'डाउनलोड')}`}</button>`
                      }
                    </div>
                  `;
                })
                .join('')}
            </div>`
      }
    </div>
  `;
}

function renderNotesTabHtml(): string {
  const subs = getVisibleSubjects();

  // E-BOOKS CLEAN FULL-SCREEN SUB-PAGE (When a subject is picked in E-Books mode)
  if (state.notesTopMode === 'ebooks' && state.ebookSelectedSubjectId) {
    return renderEbooksSubpageHtml(state.ebookSelectedSubjectId);
  }

  // LEVEL 1: NOTES & E-BOOKS MODE TOGGLE + SUBJECT CARDS
  if (state.notesViewMode === 'subjects') {
    const modeSwitchHtml = `
      <div class="notes-mode-switch-row">
        <div class="notes-mode-switch" role="tablist">
          <button type="button" class="notes-mode-btn ${state.notesTopMode === 'notes' ? 'active' : ''}" data-notes-top-mode="notes">📝 ${ui('A4 Chapter Notes', 'A4 चैप्टर नोट्स')}</button>
          <button type="button" class="notes-mode-btn ${state.notesTopMode === 'ebooks' ? 'active' : ''}" data-notes-top-mode="ebooks">📚 ${ui('NCERT / BSEB E-Books', 'NCERT / BSEB ई-बुक')}</button>
        </div>
      </div>
    `;

    if (state.notesTopMode === 'ebooks') {
      const isEn = state.settings.studyMedium === 'en';
      return `
        <div class="portal-wrap">
          ${modeSwitchHtml}
          <div class="section-bar" style="margin-top:2px;">
            <h2>📚 ${ui('Official NCERT & BSEB E-Books', 'आधिकारिक NCERT व BSEB ई-बुक')}</h2>
            <span style="font-size:11.6px;color:var(--muted);">${isEn ? 'English Medium' : 'हिंदी माध्यम'}</span>
          </div>
          <div class="notes-subject-grid">
            ${subs
              .map((s) => {
                const catSub = state.ebooksCatalog?.subjects?.[s.id];
                const chList = catSub?.chapters || [];
                const rationalizedCount = chList.filter((c) => c.bsebRationalized).length;
                const displayTitle = formatSubjectDisplayName(s);
                const bookTitle = catSub ? (isEn ? catSub.bookTitleEn : catSub.bookTitleHi) : s.subtitleHindi;
                return `
                  <button type="button" class="notes-sub-card" data-ebook-pick-subject="${esc(s.id)}">
                    <div>
                      <div class="notes-sub-code">${esc(s.shortCode)} · ${ui('Official PDF', 'आधिकारिक PDF')}</div>
                      <div class="notes-sub-name">${esc(displayTitle)}</div>
                      <div style="font-size:11.2px;color:var(--muted);margin-top:2px;">${esc(bookTitle)}</div>
                    </div>
                    <div class="notes-sub-progress-wrap">
                      <div class="notes-sub-meta">
                        <span>${chList.length} ${ui('Chapters', 'अध्याय')}${rationalizedCount > 0 ? ` · +${rationalizedCount} BSEB` : ''}</span>
                        <span style="color:var(--brand);font-weight:800;">›</span>
                      </div>
                    </div>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    return `
      <div class="portal-wrap">
        ${modeSwitchHtml}
        <div class="section-bar" style="margin-top:2px;">
          <h2>${ui('Choose Subject', 'विषय चुनें')}</h2>
          <span style="font-size:11.6px;color:var(--muted);">${subs.length} ${ui('Subjects', 'विषय')}</span>
        </div>
        <div class="notes-subject-grid">
          ${subs
            .map((s) => {
              const title = formatSubjectDisplayName(s);
              const subTitle = s.id === 'urdu' ? 'Class 12 BSEB (100 Marks)' : useEnglishFor(s.id) ? s.nameHindi : s.nameEnglish;
              const doneCh = getSubjectCompletedChaptersCount(s.id);
              const totalCh = s.chapterSummaries.length;
              const donePct = totalCh > 0 ? Math.round((doneCh / totalCh) * 100) : 0;
              return `
                <button type="button" class="notes-sub-card" data-notes-pick-subject="${esc(s.id)}">
                  <div>
                    <div class="notes-sub-code">${esc(s.shortCode)} · ${esc(s.totalMarksLabel)}</div>
                    <div class="notes-sub-name">${esc(title)}</div>
                    <div style="font-size:11.2px;color:var(--muted);margin-top:2px;">${esc(subTitle)}</div>
                  </div>
                  <div class="notes-sub-progress-wrap">
                    <div class="notes-sub-meta">
                      <span>${s.units.length} ${ui('Units', 'इकाई')} · ${totalCh} ${ui('Chapters', 'अध्याय')}</span>
                      ${
                        doneCh > 0
                          ? `<span class="ch-complete-inline">✓ ${doneCh}/${totalCh} ${ui('Complete', 'पूर्ण')}</span>`
                          : `<span style="color:var(--brand);font-weight:800;">→</span>`
                      }
                    </div>
                    <div class="notes-sub-progress-track">
                      <div class="notes-sub-progress-fill" style="width:${donePct}%;"></div>
                    </div>
                  </div>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  // LEVEL 2: UNITS FIRST WITH COLLAPSED CHAPTERS INSIDE EACH UNIT
  if (state.notesViewMode === 'units') {
    const subSummary = subs.find((s) => s.id === state.activeSubjectId) || subs[0];
    if (!subSummary) {
      return `<div class="portal-wrap"><div class="panel-card">${ui('No subject available.', 'कोई विषय उपलब्ध नहीं है।')}</div></div>`;
    }
    const isUrdu = subSummary.id === 'urdu';
    const useEn = useEnglishFor(subSummary.id);
    const subTitle = isUrdu
      ? subSummary.nameHindi
      : useEn
        ? subSummary.nameEnglish
        : subSummary.nameHindi;

    return `
      <div class="portal-wrap notes-units-wrap">
        <div class="notes-subhdr-sticky notes-subhdr-with-pills">
          <button type="button" class="notes-subhdr-back" id="btnNotesBackToSubjects" aria-label="${ui('Back to Subjects', 'विषयों पर वापस जाएँ')}" title="${ui('Back to Subjects', 'विषयों पर वापस जाएँ')}">‹</button>
          <div class="notes-subhdr-title-wrap">
            <h1 class="notes-subhdr-title">${esc(subTitle)}</h1>
          </div>
          <div class="notes-subhdr-actions">
            <button type="button" class="notes-hdr-pill" id="btnOpenNotesHierarchyPicker" title="${ui('Select multiple chapters or NCERT topics to study', 'एकाधिक अध्याय या NCERT टॉपिक चुनें')}">
              <span aria-hidden="true">🎯</span>
              <span>${ui('Custom Study', 'कस्टम अध्ययन')}</span>
            </button>
            <button type="button" class="notes-hdr-pill primary" id="btnOpenNotesPdfBuilder" title="${ui('Build custom A4 PDF with selected sections', 'चुने हुए भागों के साथ कस्टम A4 PDF बनाएँ')}">
              <span aria-hidden="true">📄</span>
              <span>${ui('PDF Builder', 'PDF स्टूडियो')}</span>
            </button>
          </div>
        </div>

        <div class="notes-units-subtitle">
          ${ui('Tap any Unit to expand its chapters, or open a full Unit directly.', 'अध्याय देखने के लिए किसी भी इकाई पर टैप करें, या पूरी इकाई खोलें।')}
        </div>

        <div class="unit-accordion-list">
          ${subSummary.units
            .map((u) => {
              const expanded = state.notesExpandedUnits.has(u.id);
              const unitChapters = subSummary.chapterSummaries.filter((ch) => u.chapterIds.includes(ch.id));
              const unitDoneCount = unitChapters.filter((ch) => isChapterCompleted(subSummary.id, ch.id)).length;
              const unitTitle = isUrdu
                ? `${u.roman}: ${u.titleHindi}`
                : useEn
                  ? `Unit ${u.roman}: ${u.titleEnglish || u.titleHindi}`
                  : `इकाई ${u.roman}: ${u.titleHindi}`;
              return `
                <div class="unit-accordion ${expanded ? 'expanded' : ''} ${isUrdu ? 'rtl-urdu urdu-text' : ''}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''}>
                  <button type="button" class="unit-acc-head" data-toggle-notes-unit="${esc(u.id)}" aria-expanded="${expanded ? 'true' : 'false'}">
                    <div class="unit-acc-head-info">
                      <div class="unit-acc-title">${esc(unitTitle)}</div>
                      <div class="unit-acc-meta">${unitChapters.length} ${ui('Chapters', 'अध्याय')}${u.bsebWeightage ? ` · ${esc(u.bsebWeightage)}` : ''}${unitDoneCount > 0 ? ` · <span class="ch-complete-inline">✓ ${unitDoneCount}/${unitChapters.length} ${isUrdu ? 'مکمل' : ui('Complete', 'पूर्ण')}</span>` : ''}</div>
                    </div>
                    <span class="unit-acc-chevron" aria-hidden="true">${expanded ? '▴' : '▾'}</span>
                  </button>
                  ${
                    expanded
                      ? `<div class="unit-acc-body">
                          <div class="unit-full-row">
                            <button type="button" class="unit-full-pill" data-open-notes-unit="${esc(u.id)}">📖 ${ui('Full Unit', 'पूरी इकाई')}</button>
                          </div>
                          <div class="unit-ch-list">
                            ${unitChapters
                              .map((ch) => {
                                const chDone = isChapterCompleted(subSummary.id, ch.id);
                                const chLabel = isUrdu
                                  ? `سبق ${ch.id}. ${ch.titleHindi}`
                                  : useEn
                                    ? `Ch ${ch.id}. ${ch.titleEnglish || ch.titleHindi}`
                                    : `अध्याय ${ch.id}. ${ch.titleHindi}`;
                                const bestRec = state.chapterQuizScores[`${subSummary.id}:${ch.id}`];
                                const focusStat = getChapterFocusStat(subSummary.id, ch.id);
                                const marksPillText = ch.bsebMarksRange
                                  ? `${ch.bsebMarksRange} · NCERT`
                                  : 'NCERT';
                                const quizBtnLabel = bestRec
                                  ? `⚡ ${ui('10-Q Quiz', '10-Q क्विज़')} · ${bestRec.bestScore}/${bestRec.total}`
                                  : `⚡ ${ui('10-Q Quiz', '10-Q क्विज़')}`;
                                return `
                                  <div class="unit-ch-card ${chDone ? 'completed' : ''}" data-sub-id="${esc(subSummary.id)}">
                                    <button type="button" class="unit-ch-card-top" data-open-notes-chapter="${ch.id}" data-open-notes-chapter-unit="${esc(u.id)}">
                                      <span class="unit-ch-card-title">${chDone ? '<span class="ch-check-icon" aria-hidden="true">✓</span> ' : ''}${esc(chLabel)}</span>
                                      ${
                                        chDone || focusStat.totalMinutes > 0
                                          ? `<span class="unit-ch-card-status">
                                              ${focusStat.totalMinutes > 0 ? `<span class="focus-ch-inline-time">⏱ ${focusStat.totalMinutes}m</span>` : ''}
                                              ${chDone ? `<span class="ch-complete-badge">✓ ${isUrdu ? 'مکمل' : ui('Complete', 'पूर्ण')}</span>` : ''}
                                            </span>`
                                          : ''
                                      }
                                    </button>
                                    <div class="unit-ch-card-bottom">
                                      <div class="unit-ch-meta-group">
                                        ${renderSubjectIndicatorBadgeHtml(subSummary.id, useEn)}
                                        <span class="unit-ch-marks-meta">${esc(marksPillText)}</span>
                                      </div>
                                      <div class="unit-ch-card-actions">
                                        <button type="button" class="unit-ch-quiz-btn" data-start-chapter-quiz-sub="${esc(subSummary.id)}" data-start-chapter-quiz-ch="${ch.id}" title="${ui('Take 10-Question NCERT Chapter MCQ Quiz', '10-प्रश्न NCERT अध्याय MCQ क्विज़ दें')}">${esc(quizBtnLabel)}</button>
                                        <button type="button" class="unit-ch-read-btn" data-open-notes-chapter="${ch.id}" data-open-notes-chapter-unit="${esc(u.id)}">📖 ${ui('Read →', 'पढ़ें →')}</button>
                                      </div>
                                    </div>
                                  </div>
                                `;
                              })
                              .join('')}
                          </div>
                        </div>`
                      : ''
                  }
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  // LEVEL 3: DISTRACTION-FREE TOPIC-BY-TOPIC PROGRESSIVE READER (with Full Chapter Scroll Toggle)
  const sub = state.subjectCache.get(state.activeSubjectId);
  if (!sub) return `<div class="portal-wrap"><div class="panel-card">${ui('Loading subject notes...', 'अध्याय नोट्स लोड हो रहे हैं...')}</div></div>`;

  const isUrdu = sub.id === 'urdu';
  const useEn = useEnglishFor(sub.id);
  const scopeChapters = getSelectedChapters(sub);
  // Always load ONE chapter at a time in interactive reading to prevent 15-chapter / 189-topic DOM dumps
  const navChapters = scopeChapters.length > 1 ? scopeChapters : sub.chapters;
  const currentChapter =
    scopeChapters.find((c) => c.id === state.activeChapterId) || scopeChapters[0] || sub.chapters[0];
  if (currentChapter) {
    state.activeChapterId = currentChapter.id;
    state.activeUnitId = currentChapter.unitId;
  }
  const navIdx = currentChapter ? Math.max(0, navChapters.findIndex((c) => c.id === currentChapter.id)) : 0;
  const prevNavCh = navIdx > 0 ? navChapters[navIdx - 1] : null;
  const nextNavCh = navIdx >= 0 && navIdx < navChapters.length - 1 ? navChapters[navIdx + 1] : null;

  const p = state.print;
  const effCols = p.columnCount === 3 && p.orientation === 'landscape' ? 3 : p.columnCount >= 2 ? 2 : 1;
  const canProgressiveTopics =
    Boolean(currentChapter) && !state.notesPrintFriendly && !state.chapterSearchOpen;
  const singleTopics = canProgressiveTopics && currentChapter
    ? extractChapterTopics(currentChapter, isUrdu, useEn).map((t, idx) => ({
        ...t,
        index: idx,
        chapterId: currentChapter.id,
      }))
    : [];
  const topicModeActive = Boolean(canProgressiveTopics && state.notesTopicMode && singleTopics.length > 1);
  const safeTopicIdx = singleTopics.length > 0 ? Math.max(0, Math.min(state.notesActiveTopicIdx, singleTopics.length - 1)) : 0;
  if (state.notesActiveTopicIdx !== safeTopicIdx) state.notesActiveTopicIdx = safeTopicIdx;
  const activeTopicChapter = currentChapter || null;

  const chapterSwitcherHtml =
    navChapters.length > 1 && currentChapter && !state.notesPrintFriendly
      ? `<nav class="chapter-switcher-bar no-print" aria-label="${ui('Chapter Navigation', 'अध्याय नेविगेशन')}">
           <button type="button" class="chapter-switch-btn" ${prevNavCh ? `data-switch-reader-chapter="${prevNavCh.id}" data-switch-reader-unit="${esc(prevNavCh.unitId)}"` : 'disabled'}>
             ← ${ui('Previous Chapter', 'पिछला अध्याय')}
           </button>
           <span class="chapter-switch-meta">${isUrdu ? `سبق ${navIdx + 1} / ${navChapters.length}` : ui(`Ch ${navIdx + 1} / ${navChapters.length}`, `अध्याय ${navIdx + 1} / ${navChapters.length}`)}</span>
           <button type="button" class="chapter-switch-btn primary" ${nextNavCh ? `data-switch-reader-chapter="${nextNavCh.id}" data-switch-reader-unit="${esc(nextNavCh.unitId)}"` : 'disabled'}>
             ${ui('Next Chapter', 'अगला अध्याय')} →
           </button>
         </nav>`
      : '';

  const sheetClasses = [
    'a4-sheet',
    topicModeActive ? 'topic-progressive-sheet' : '',
    isUrdu ? 'rtl-urdu urdu-text' : '',
    !isUrdu && p.useHandwrittenFont ? 'handwritten-kalam' : '',
    p.orientation === 'landscape' ? 'orient-landscape' : 'orient-portrait',
    !topicModeActive && effCols === 3 ? 'cols-3' : !topicModeActive && effCols === 2 ? 'cols-2' : '',
    p.inkMode === 'eco' ? 'eco-color-mode' : p.inkMode === 'bw' ? 'bw-mode' : '',
    p.hideAnswers ? 'hide-answers' : '',
    !p.includeTheory ? 'hide-theory' : '',
    !p.includeDiagrams ? 'hide-diagrams' : '',
    !p.includeTables ? 'hide-tables' : '',
    !p.includeSolvedExamples ? 'hide-solved-examples' : '',
    !p.includeVvi ? 'hide-vvi' : '',
    !p.includeExpected2027 ? 'hide-expected2027' : '',
    !p.includePageHeader ? 'hide-page-header' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const effectiveLh = isUrdu ? Math.max(2.2, p.lineHeight) : p.lineHeight;
  const sheetStyle = `--notes-font:${isUrdu ? 17.5 : p.fontSizePx}px;--notes-lh:${effectiveLh};--notes-pad:${p.marginMm}mm;`;

  let sheetsHtml = '';
  if (topicModeActive && activeTopicChapter) {
    const singleCh = activeTopicChapter;
    const activeTopic = singleTopics[safeTopicIdx];
    const unitLbl = useEn && singleCh.unitLabelEn ? singleCh.unitLabelEn : singleCh.unitLabel || '';
    const headingText = isUrdu
      ? `سبق ${singleCh.id}: ${esc(singleCh.titleHindi)}`
      : useEn
        ? `Chapter ${singleCh.id}: ${esc(singleCh.titleEnglish || singleCh.titleHindi)}`
        : `अध्याय ${singleCh.id}: ${esc(singleCh.titleHindi)}`;
    const chDone = isChapterCompleted(sub.id, singleCh.id);
    const pctDone = Math.round(((safeTopicIdx + 1) / singleTopics.length) * 100);
    const isFinalTopic = safeTopicIdx >= singleTopics.length - 1;
    const isCurrentPassed = state.notesPassedTopicKeys.has(`${sub.id}:${singleCh.id}:${safeTopicIdx}`);

    sheetsHtml = `
      <div class="topic-stepper-card no-print" dir="ltr">
        <div class="topic-stepper-top">
          <div class="topic-stepper-label">
            <span class="topic-step-count">${ui('Topic', 'टॉपिक')} ${safeTopicIdx + 1} ${ui('of', 'में से')} ${singleTopics.length}</span>
            <span class="topic-step-pct">${pctDone}%</span>
          </div>
          <div class="topic-stepper-actions">
            <button type="button" class="topic-mode-toggle-btn" data-open-chapter-flashcards="1">
              🃏 ${ui('Flashcards', 'फ्लैशकार्ड')}
            </button>
            <button type="button" class="topic-mode-toggle-btn" id="btnToggleTopicReaderMode">
              📄 ${ui('Full Chapter Scroll', 'पूरा अध्याय स्क्रॉल')}
            </button>
          </div>
        </div>
        <div class="topic-progress-track">
          <div class="topic-progress-fill" style="width:${pctDone}%;"></div>
        </div>
        <div class="topic-pills-rail" role="tablist" aria-label="${ui('Chapter Topics', 'अध्याय के टॉपिक')}">
          ${singleTopics
            .map((t, idx) => {
              const passed = state.notesPassedTopicKeys.has(`${sub.id}:${singleCh.id}:${idx}`);
              const shortT = t.title.slice(0, 30);
              return `
                <button type="button" class="topic-pill-btn ${idx === safeTopicIdx ? 'active' : ''} ${passed ? 'passed' : ''}" data-select-topic-idx="${idx}" title="${esc(t.title)}">
                  <span>${passed ? '✓' : idx + 1}</span>
                  <span class="topic-pill-txt">${esc(shortT)}${t.title.length > 30 ? '…' : ''}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>

      <article class="${sheetClasses}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''} style="${sheetStyle}">
        ${
          safeTopicIdx === 0
            ? `<header class="ch-banner">
                <div class="ch-banner-top">
                  <span>${useEn ? esc(sub.nameEnglish) : `${esc(sub.nameHindi)} (${esc(sub.nameEnglish)})`} · ${esc(unitLbl)}</span>
                  <span>BSEB Class 12 · ${esc(singleCh.bsebMarksRange || sub.totalMarksLabel)}</span>
                </div>
                <div class="ch-banner-head-row">
                  <div style="min-width:0;flex:1;">
                    <h1>${headingText}</h1>
                  </div>
                  <button type="button" class="ch-banner-complete-btn no-print ${chDone ? 'completed' : ''}" data-toggle-ch-complete-sub="${esc(sub.id)}" data-toggle-ch-complete-ch="${singleCh.id}" aria-pressed="${chDone ? 'true' : 'false'}">
                    ${chDone ? (isUrdu ? '✓ مکمل' : ui('✓ Complete', '✓ पूर्ण')) : (isUrdu ? '○ مکمل کریں' : ui('○ Mark Complete', '○ पूर्ण करें'))}
                  </button>
                </div>
              </header>`
            : ''
        }
        <div class="notes-body-source topic-focused-body ${isUrdu ? 'urdu-text rtl-urdu' : ''}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''}>
          ${activeTopic.html}
        </div>
      </article>

      <div class="topic-bottom-nav no-print" dir="ltr">
        ${
          safeTopicIdx > 0
            ? `<button type="button" class="topic-nav-prev" id="btnPrevTopicStep">← ${ui('Previous', 'पिछला')}</button>`
            : `<span class="topic-nav-hint">⚡ ${ui('Timed Active-Recall unlocks next topic', 'अगले टॉपिक से पहले त्वरित रिकॉल जाँच')}</span>`
        }
        <button type="button" class="topic-nav-next" id="btnNextTopicRecallGate">
          ${
            isFinalTopic
              ? isCurrentPassed
                ? `✓ ${ui('Chapter Completed', 'अध्याय पूर्ण हुआ')}`
                : `⚡ ${ui('Recall Check & Complete', 'रिकॉल जाँच व पूर्ण करें')} →`
              : `${ui('Next Topic', 'अगला टॉपिक')} →`
          }
        </button>
      </div>
      ${chapterSwitcherHtml}
    `;
  } else {
    const topicToggleBanner =
      canProgressiveTopics && singleTopics.length > 1
        ? `<div class="topic-fullscroll-bar no-print" dir="ltr">
             <span>📄 ${ui('Full Chapter Scroll Mode', 'पूरा अध्याय स्क्रॉल मोड')} (${singleTopics.length} ${ui('Topics', 'टॉपिक')})</span>
             <div class="topic-stepper-actions">
               <button type="button" class="topic-mode-toggle-btn" data-open-chapter-flashcards="1">🃏 ${ui('Flashcards', 'फ्लैशकार्ड')}</button>
               <button type="button" class="topic-mode-toggle-btn active" id="btnToggleTopicReaderMode">📑 ${ui('Topic-by-Topic Mode', 'टॉपिक-दर-टॉपिक मोड')}</button>
             </div>
           </div>`
        : '';

    const chaptersToRender = state.notesPrintFriendly
      ? scopeChapters
      : currentChapter
        ? [currentChapter]
        : scopeChapters.slice(0, 1);

    sheetsHtml =
      topicToggleBanner +
      chaptersToRender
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
          const chDone = isChapterCompleted(sub.id, ch.id);
          return `
            <article class="${sheetClasses}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''} style="${sheetStyle}">
              <header class="ch-banner">
                <div class="ch-banner-top">
                  <span>${useEn ? esc(sub.nameEnglish) : `${esc(sub.nameHindi)} (${esc(sub.nameEnglish)})`} · ${esc(unitLbl)}</span>
                  <span>BSEB Class 12${useEn ? ' (English Medium)' : ''} · ${esc(ch.bsebMarksRange || sub.totalMarksLabel)}</span>
                </div>
                <div class="ch-banner-head-row">
                  <div style="min-width:0;flex:1;">
                    <h1>${headingText}</h1>
                    <div class="ch-banner-en">${esc(subHeading)}</div>
                  </div>
                  <button type="button" class="ch-banner-complete-btn no-print ${chDone ? 'completed' : ''}" data-toggle-ch-complete-sub="${esc(sub.id)}" data-toggle-ch-complete-ch="${ch.id}" aria-pressed="${chDone ? 'true' : 'false'}">
                    ${chDone ? (isUrdu ? '✓ مکمل' : ui('✓ Complete', '✓ पूर्ण')) : (isUrdu ? '○ مکمل کریں' : ui('○ Mark Complete', '○ पूर्ण करें'))}
                  </button>
                </div>
              </header>
              <div class="notes-body-source ${isUrdu ? 'urdu-text rtl-urdu' : ''}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''}>
                ${notesHtml}
                ${pyqHtml}
                ${exp2027Html}
              </div>
            </article>
          `;
        })
        .join('') +
      chapterSwitcherHtml;
  }

  const activeReadCh = sub.chapters.find((c) => c.id === state.activeChapterId) || sub.chapters[0];
  if (activeReadCh && !isChapterCompleted(sub.id, activeReadCh.id)) {
    const chLabel = useEnglishFor(sub.id)
      ? activeReadCh.titleEnglish || activeReadCh.titleHindi
      : activeReadCh.titleHindi;
    recordInProgressNote(sub.id, activeReadCh.id, formatSubjectDisplayName(sub), chLabel);
  }

  const controlStripHtml = buildNotesReaderBarHtml(
    sub,
    topicModeActive ? { currentIdx: safeTopicIdx, total: singleTopics.length } : null,
  );
  const printFriendlyBar = state.notesPrintFriendly
    ? `<div class="print-friendly-floatbar no-print" role="toolbar" aria-label="${ui('Print-Friendly Controls', 'प्रिंट-फ्रेंडली नियंत्रण')}">
         <span class="pf-bar-label">📄 ${ui('A4 Print-Friendly Layout', 'A4 प्रिंट-फ्रेंडली लेआउट')}</span>
         <div class="pf-bar-actions">
           <button type="button" class="pf-btn primary" id="btnPrintFriendlyNow">🖨️ ${ui('Print / Save A4', 'प्रिंट / A4 PDF')}</button>
           <button type="button" class="pf-btn" id="btnExitPrintFriendly">✕ ${ui('Exit', 'बाहर निकलें')}</button>
         </div>
       </div>`
    : '';
  const exitFullBtn = !state.notesPrintFriendly && state.notesFullScreen
    ? `<button type="button" class="fab-exit-fullscreen no-print" id="btnExitNotesFullScreen">✕ ${ui('Exit Full Screen', 'फुल स्क्रीन बंद करें')}</button>`
    : '';

  return `
    ${controlStripHtml}
    ${printFriendlyBar}
    <div class="notes-stage-wrap">
      <div class="fit-stage-frame">${sheetsHtml}</div>
    </div>
    ${exitFullBtn}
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

interface SubTopicRouteMeta {
  subTopicId?: string;
  subTopicCode?: string;
  subTopicLabel?: string;
  unitLabel?: string;
}

function resolveQuestionSubTopic(
  subjectId: string,
  chapterId: number,
  questionText: string,
  useEn: boolean,
): {
  subTopicId: string;
  subTopicCode: string;
  subTopicLabel: string;
  unitLabel: string;
  chapterTitle: string;
} {
  const cid = chapterId || 1;
  const subSummary = state.subjectsIndex.find((s) => s.id === subjectId);
  const chSummary = subSummary?.chapterSummaries.find((c) => c.id === cid);
  const fullSub = state.subjectCache.get(subjectId);
  const chObj = fullSub?.chapters.find((c) => c.id === cid);
  const unitLabel = chSummary?.unitLabel || chObj?.unitLabel || '';
  const chapterTitle =
    (useEn ? chSummary?.titleEnglish || chObj?.titleEnglish : chSummary?.titleHindi || chObj?.titleHindi) ||
    chSummary?.titleHindi ||
    `Chapter ${cid}`;
  const matched = matchExactNcertSubTopic(state.topicTaxonomy, subjectId, cid, questionText, useEn, chObj);
  if (matched) {
    return {
      subTopicId: matched.id,
      subTopicCode: matched.code,
      subTopicLabel: matched.label,
      unitLabel,
      chapterTitle,
    };
  }
  return {
    subTopicId: `${subjectId}_c${cid}_general`,
    subTopicCode: `${cid}.1`,
    subTopicLabel: `${cid}.1 ${chapterTitle}`,
    unitLabel,
    chapterTitle,
  };
}

function recordQuickRevMistake(
  subjectId: string,
  chapterId: number,
  m: McqItem,
  meta?: SubTopicRouteMeta,
): void {
  if (!m || !m.question) return;
  const cid = chapterId || m.chapterId || 1;
  const id = `${subjectId}_${cid}_${hashStr(m.question.slice(0, 80))}`;
  const resolved = meta?.subTopicLabel
    ? meta
    : resolveQuestionSubTopic(subjectId, cid, `${m.question} ${m.questionEn || ''}`, useEnglishFor(subjectId));
  state.quickRev.mistakes = state.quickRev.mistakes.filter((x) => x.id !== id);
  state.quickRev.mistakes.unshift({
    id,
    subjectId,
    chapterId: cid,
    kind: 'mcq',
    question: m.question,
    questionEn: m.questionEn,
    options: m.options || [],
    optionsEn: m.optionsEn,
    correctIndex: m.correctIndex,
    explanation: m.explanation,
    explanationEn: m.explanationEn,
    subTopicId: resolved.subTopicId,
    subTopicCode: resolved.subTopicCode,
    subTopicLabel: resolved.subTopicLabel,
    unitLabel: resolved.unitLabel,
    year: m.year,
    missedAt: Date.now(),
  });
  state.quickRev.mistakes = state.quickRev.mistakes.slice(0, 80);
  saveQuickRevState(state.quickRev);
}

function recordSubjectiveMistake(
  subjectId: string,
  chapterId: number,
  q: SubjectiveItem,
  kind: 'short' | 'long',
  graded: SubjectiveRubricResult,
  meta?: SubTopicRouteMeta,
): void {
  if (!q || !q.question) return;
  const cid = chapterId || q.chapterId || 1;
  const id = `subj_${kind}_${subjectId}_${cid}_${hashStr(q.question.slice(0, 80))}`;
  const resolved = meta?.subTopicLabel
    ? meta
    : resolveQuestionSubTopic(subjectId, cid, `${q.question} ${q.questionEn || ''}`, useEnglishFor(subjectId));
  state.quickRev.mistakes = state.quickRev.mistakes.filter((x) => x.id !== id);
  state.quickRev.mistakes.unshift({
    id,
    subjectId,
    chapterId: cid,
    kind,
    question: q.question,
    questionEn: q.questionEn,
    options: [],
    correctIndex: -1,
    modelPoints: q.answerPoints || (q.answer ? [q.answer] : []),
    modelPointsEn: q.answerPointsEn || (q.answerEn ? [q.answerEn] : undefined),
    missedPoints: graded.missedPoints.slice(0, 6),
    awardedScore: graded.score,
    maxMarks: graded.maxMarks,
    subTopicId: resolved.subTopicId,
    subTopicCode: resolved.subTopicCode,
    subTopicLabel: resolved.subTopicLabel,
    unitLabel: resolved.unitLabel,
    year: q.year,
    missedAt: Date.now(),
  });
  state.quickRev.mistakes = state.quickRev.mistakes.slice(0, 80);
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
  chapterId?: number;
  topic?: string;
  isBioDef?: boolean;
  subTopicCode?: string;
}

interface QrTrueFalseItem {
  id: string;
  chapterId: number;
  topic: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
}

interface QrFillBlankItem {
  id: string;
  chapterId: number;
  topic: string;
  prompt: string;
  answer: string;
  choices: string[];
  hint: string;
}

function getQrActiveChapters(fullSub?: SubjectFull): ChapterModel[] {
  if (!fullSub || !fullSub.chapters.length) return [];
  if (state.qrSelectedChapters.size > 0) {
    const list = fullSub.chapters.filter((c) => state.qrSelectedChapters.has(c.id));
    if (list.length > 0) return list;
  }
  const single = fullSub.chapters.find((c) => c.id === state.qrChapterId) || fullSub.chapters[0];
  return single ? [single] : [];
}

function getChapterTopicList(chapter: ChapterModel, useEn: boolean, subjectIdOverride?: string): string[] {
  const sid = subjectIdOverride || state.qrSubjectId;
  const flatSubs = getFlatNcertSubTopics(state.topicTaxonomy, sid, chapter.id, useEn, chapter);
  if (flatSubs.length > 0) {
    return flatSubs.map((st) => st.label);
  }
  const seen = new Set<string>();
  const out: string[] = [];
  const pushTopic = (raw?: string) => {
    const clean = sanitizeMathText(String(raw || ''), false)
      .replace(/^\d+[\.)]\s*/, '')
      .trim();
    if (!clean || clean.length < 3) return;
    const short = clean.length > 64 ? `${clean.slice(0, 61)}…` : clean;
    const key = short.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(short);
  };
  const ncertTopics = getChapterNcertTopics(state.topicTaxonomy, sid, chapter.id, chapter);
  if (ncertTopics.length > 0) {
    ncertTopics.forEach((t) => pushTopic(`${t.code} ${useEn ? t.titleEn : t.titleHi || t.titleEn}`));
    if (out.length > 0) return out;
  }
  const groups = useEn && chapter.keyPointGroupsEn?.length ? chapter.keyPointGroupsEn : chapter.keyPointGroups || [];
  groups.forEach((g) => pushTopic(g.heading));
  if (out.length === 0) {
    pushTopic(useEn ? chapter.titleEnglish || chapter.titleHindi : chapter.titleHindi);
  }
  return out;
}

function inferTopicForText(
  chapter: ChapterModel,
  text: string,
  useEn: boolean,
  fallbackIdx = 0,
  subjectIdOverride?: string,
): string {
  const sid = subjectIdOverride || state.qrSubjectId;
  const matched = matchExactNcertSubTopic(state.topicTaxonomy, sid, chapter.id, text, useEn, chapter);
  if (matched) return matched.label;
  const topics = getChapterTopicList(chapter, useEn, sid);
  if (!topics.length) return useEn ? chapter.titleEnglish || chapter.titleHindi : chapter.titleHindi;
  return topics[fallbackIdx % topics.length];
}

function topicStatKey(subjectId: string, chapterId: number, topic: string): string {
  return `${subjectId}::${chapterId}::${topic.toLowerCase().trim()}`;
}

function recordTopicAttempt(
  subjectId: string,
  chapterId: number,
  topic: string,
  isCorrect: boolean,
  meta?: SubTopicRouteMeta & { lastSource?: 'mcq' | 'short' | 'long' | 'rev' },
): void {
  const cleanTopic = (topic || '').trim();
  if (!cleanTopic) return;
  const key = topicStatKey(subjectId, chapterId, cleanTopic);
  const prev = state.quickRev.topicStats[key] || {
    subjectId,
    chapterId,
    topic: cleanTopic,
    subTopicId: meta?.subTopicId,
    subTopicCode: meta?.subTopicCode,
    unitLabel: meta?.unitLabel,
    correct: 0,
    total: 0,
    errors: 0,
    lastSource: meta?.lastSource || 'rev',
    lastSeenMs: 0,
  };
  prev.total += 1;
  if (isCorrect) {
    prev.correct += 1;
  } else {
    prev.errors = (typeof prev.errors === 'number' ? prev.errors : Math.max(0, prev.total - 1 - prev.correct)) + 1;
  }
  if (meta?.subTopicId) prev.subTopicId = meta.subTopicId;
  if (meta?.subTopicCode) prev.subTopicCode = meta.subTopicCode;
  if (meta?.unitLabel) prev.unitLabel = meta.unitLabel;
  if (meta?.lastSource) prev.lastSource = meta.lastSource;
  prev.lastSeenMs = Date.now();
  state.quickRev.topicStats[key] = prev;
  saveQuickRevState(state.quickRev);
}

function buildWebMultiChapterFlashcards(subjectId: string, chapters: ChapterModel[], topicFilter = ''): QrFlashcard[] {
  const isUrdu = subjectId === 'urdu';
  const useEn = useEnglishFor(subjectId);
  const cards: QrFlashcard[] = [];
  const seenFronts = new Set<string>();
  const multi = chapters.length > 1;
  const defLimit = multi ? 8 : 20;
  const factLimit = multi ? 6 : 12;
  const e27Limit = multi ? 4 : 6;
  const mcqLimit = multi ? 6 : 12;

  const pushCard = (c: QrFlashcard) => {
    const key = `${c.chapterId || 0}::${c.front.trim().toLowerCase().slice(0, 72)}`;
    if (!c.front.trim() || !c.back.trim() || seenFronts.has(key)) return;
    seenFronts.add(key);
    cards.push(c);
  };

  const chIdSet = new Set(chapters.map((c) => c.id));
  const extraBank = state.practiceExtraBank[subjectId];

  // Dedicated Biology NCERT Definitions & Terms Deck (100% curated + chapter definitions)
  if (subjectId === 'biology' && state.qrBioDefsOnly) {
    const bioDefs = extraBank?.bioDefinitions || [];
    bioDefs.forEach((bd) => {
      if (chIdSet.size > 0 && bd.chapterId && !chIdSet.has(bd.chapterId)) return;
      const front = useEn && bd.frontEn ? bd.frontEn : bd.frontHi;
      const back = useEn && bd.backEn ? bd.backEn : bd.backHi;
      const topic = (useEn ? bd.topicEn : bd.topicHi) || bd.topicHi || '';
      pushCard({
        id: bd.id,
        tag: `🧬 ${useEn ? 'Bio NCERT Term' : 'जीव विज्ञान NCERT परिभाषा'}${bd.chapterId ? ` · Ch ${bd.chapterId}` : ''}${bd.topicCode ? ` (${bd.topicCode})` : ''}`,
        front,
        back,
        chapterId: bd.chapterId,
        topic,
        isBioDef: true,
        subTopicCode: bd.topicCode,
      });
    });
    chapters.forEach((chapter) => {
      (chapter.definitions || []).forEach((d, i) => {
        if (!d || !d.term || !d.definition) return;
        const topic = inferTopicForText(chapter, `${d.term} ${d.definition}`, useEn, i);
        pushCard({
          id: `bio_def_c${chapter.id}_${i}`,
          tag: `🧬 Ch ${chapter.id} · ${topic}`,
          front: useEn && d.englishTerm ? `${d.englishTerm} (${d.term})` : d.englishTerm ? `${d.term} (${d.englishTerm})` : d.term,
          back: d.definition,
          chapterId: chapter.id,
          topic,
          isBioDef: true,
        });
      });
    });
  } else {
    state.customFlashcards
      .filter((cf) => cf.subjectId === subjectId && (chIdSet.size === 0 || chIdSet.has(cf.chapterId)))
      .forEach((cf) => {
        pushCard({
          id: cf.id,
          tag: `📷 ${useEn ? 'Personal Snap Card' : 'मेरा स्नैप कार्ड'} · Ch ${cf.chapterId}`,
          front: cf.front,
          back: cf.back,
          chapterId: cf.chapterId,
          topic: 'Personal Snap Note',
        });
      });

    // Include expanded PCBM topic-mapped flashcards from practice_bank/*.json
    if (extraBank && Array.isArray(extraBank.flashcards)) {
      extraBank.flashcards.forEach((bf) => {
        if (chIdSet.size > 0 && bf.chapterId && !chIdSet.has(bf.chapterId)) return;
        const front = useEn && bf.frontEn ? bf.frontEn : bf.frontHi;
        const back = useEn && bf.backEn ? bf.backEn : bf.backHi;
        const topic = (useEn ? bf.topicEn : bf.topicHi) || bf.topicHi || '';
        const isDef = bf.kind === 'definition' || bf.kind === 'bio_definition';
        pushCard({
          id: bf.id,
          tag: `${bf.chapterId ? `Ch ${bf.chapterId} · ` : ''}${isDef ? (useEn ? 'NCERT Definition' : 'NCERT परिभाषा') : useEn ? 'NCERT Concept' : 'NCERT अवधारणा'}${bf.topicCode ? ` (${bf.topicCode})` : ''}`,
          front,
          back,
          chapterId: bf.chapterId,
          topic,
          isBioDef: subjectId === 'biology' && isDef,
          subTopicCode: bf.topicCode,
        });
      });
    }

    chapters.forEach((chapter) => {
      const chPrefix = multi ? `Ch ${chapter.id} · ` : '';
      if (Array.isArray(chapter.definitions)) {
        chapter.definitions.slice(0, defLimit).forEach((d, i) => {
          if (!d || !d.term || !d.definition) return;
          const topic = inferTopicForText(chapter, `${d.term} ${d.definition}`, useEn, i);
          pushCard({
            id: `${subjectId}_c${chapter.id}_def_${i}`,
            tag: `${chPrefix}${isUrdu ? 'اصطلاح' : useEn ? 'Definition' : 'परिभाषा'} · ${topic}`,
            front: useEn && d.englishTerm ? `${d.englishTerm} (${d.term})` : d.englishTerm ? `${d.term} (${d.englishTerm})` : d.term,
            back: d.definition,
            chapterId: chapter.id,
            topic,
            isBioDef: subjectId === 'biology',
          });
        });
      }

      const facts =
        useEn && chapter.importantFactsEn && chapter.importantFactsEn.length
          ? chapter.importantFactsEn
          : chapter.importantFacts || [];
      facts.slice(0, factLimit).forEach((f, i) => {
        const text = String(f || '').trim();
        if (!text) return;
        const colon = text.indexOf(':');
        const dash = text.indexOf('—');
        const sep = colon > 2 && colon < 65 ? colon : dash > 2 && dash < 65 ? dash : -1;
        const topic = inferTopicForText(chapter, text, useEn, i);
        pushCard({
          id: `${subjectId}_c${chapter.id}_fact_${i}`,
          tag: `${chPrefix}${isUrdu ? 'اہم نکتہ' : useEn ? 'Formula / Fact' : 'सूत्र / तथ्य'} · ${topic}`,
          front:
            sep > 0
              ? text.slice(0, sep).trim()
              : useEn
                ? `Key Concept #${i + 1} — ${chapter.titleEnglish || chapter.titleHindi}`
                : `मुख्य तथ्य #${i + 1} — ${chapter.titleHindi}`,
          back: sep > 0 ? text.slice(sep + 1).trim() : text,
          chapterId: chapter.id,
          topic,
        });
      });

      if (chapter.expected2027 && Array.isArray(chapter.expected2027.mcqs)) {
        chapter.expected2027.mcqs.slice(0, e27Limit).forEach((m, i) => {
          const opts = resolveMcqOptions(m, useEn);
          const ans = opts[m.correctIndex] || '';
          const expl = resolveMcqExplanation(m, useEn);
          const q = resolveMcqQuestion(m, useEn);
          const topic = inferTopicForText(chapter, `${q} ${ans}`, useEn, i);
          pushCard({
            id: `${subjectId}_c${chapter.id}_e27_${i}`,
            tag: `${chPrefix}${isUrdu ? '🎯 2027 متوقع' : useEn ? '🎯 2027 Expected' : '🎯 2027 संभावित'} · ${topic}`,
            front: q,
            back: ans + (expl ? ` — ${expl}` : ''),
            chapterId: chapter.id,
            topic,
          });
        });
      }

      (chapter.mcqs || []).slice(0, mcqLimit).forEach((m, i) => {
        const opts = resolveMcqOptions(m, useEn);
        const ans = opts[m.correctIndex] || '';
        const expl = resolveMcqExplanation(m, useEn);
        const q = resolveMcqQuestion(m, useEn);
        const topic = inferTopicForText(chapter, `${q} ${ans}`, useEn, i);
        pushCard({
          id: `${subjectId}_c${chapter.id}_mcq_${i}`,
          tag: `${chPrefix}${m.year ? `[${m.year}] ` : ''}${topic}`,
          front: q,
          back: ans + (expl ? ` — ${expl}` : ''),
          chapterId: chapter.id,
          topic,
        });
      });
    });
  }

  let scopedCards = cards;
  if (state.qrSelectedTopicIds.size > 0 || state.qrSelectedSubTopicIds.size > 0) {
    scopedCards = filterItemsByTopicScope(
      cards,
      (c) => `${c.tag} ${c.front} ${c.back} ${c.topic || ''}`,
      (c) => c.chapterId,
      state.topicTaxonomy,
      subjectId,
      state.qrSelectedTopicIds,
      state.qrSelectedSubTopicIds,
      3,
    );
  }
  const topicFiltered = topicFilter
    ? scopedCards.filter((c) => (c.topic || '').toLowerCase() === topicFilter.toLowerCase())
    : scopedCards;
  let finalList = topicFiltered.length > 0 ? topicFiltered : scopedCards;

  // Search filter
  const q = state.qrFcSearch.trim().toLowerCase();
  if (q) {
    finalList = finalList.filter(
      (c) =>
        c.front.toLowerCase().includes(q) ||
        c.back.toLowerCase().includes(q) ||
        c.tag.toLowerCase().includes(q) ||
        (c.topic || '').toLowerCase().includes(q),
    );
  }

  // Mastery / Unseen filter
  const fcScopeKey = `fc_${subjectId}`;
  if (state.qrFcFilter === 'unseen') {
    finalList = finalList.filter((c) => getSeenTimestamp(fcScopeKey, c.id) === 0 && !state.quickRev.cardMastery[c.id]);
  } else if (state.qrFcFilter === 'revise') {
    finalList = finalList.filter((c) => state.quickRev.cardMastery[c.id]?.status === 'revise');
  } else if (state.qrFcFilter === 'known') {
    finalList = finalList.filter((c) => state.quickRev.cardMastery[c.id]?.status === 'known');
  }

  // Smart Anti-Repetition ordering (Revise-due & Unseen first, then oldest seen)
  const { ordered } = sortByAntiRepetition(finalList, fcScopeKey, (c) => c.id, state.qrFcShuffleSeed);
  const prio = (c: QrFlashcard) => {
    const st = state.quickRev.cardMastery[c.id];
    const seenTs = getSeenTimestamp(fcScopeKey, c.id);
    if (st?.status === 'revise') return 0;
    if (seenTs === 0 && !st) return 1;
    if (!st) return 2;
    return 3;
  };
  return ordered.sort((a, b) => prio(a) - prio(b));
}

function buildWebTrueFalseItems(subjectId: string, chapters: ChapterModel[], topicFilter = ''): QrTrueFalseItem[] {
  const useEn = useEnglishFor(subjectId);
  const items: QrTrueFalseItem[] = [];
  const chIdSet = new Set(chapters.map((c) => c.id));
  const extraBank = state.practiceExtraBank[subjectId];

  // Merge expanded PCBM True/False items from practice_bank
  if (extraBank && Array.isArray(extraBank.trueFalse)) {
    extraBank.trueFalse.forEach((tf) => {
      if (chIdSet.size > 0 && tf.chapterId && !chIdSet.has(tf.chapterId)) return;
      const statement = useEn && tf.statementEn ? tf.statementEn : tf.statementHi;
      const expl = (useEn && tf.explanationEn ? tf.explanationEn : tf.explanationHi) || '';
      const topic = (useEn && tf.topicEn ? tf.topicEn : tf.topicHi) || '';
      if (!statement) return;
      items.push({
        id: tf.id,
        chapterId: tf.chapterId || 1,
        topic,
        statement,
        isTrue: Boolean(tf.isTrue),
        explanation: expl,
      });
    });
  }

  chapters.forEach((ch) => {
    const pool = [...(ch.expected2027?.mcqs || []), ...(ch.mcqs || [])];
    pool.slice(0, chapters.length > 1 ? 6 : 12).forEach((m, idx) => {
      const q = sanitizeMathText(resolveMcqQuestion(m, useEn), false).replace(/[?？]\s*$/, '').trim();
      const opts = resolveMcqOptions(m, useEn).map((o) => sanitizeMathText(o, false).trim());
      const correctAns = opts[m.correctIndex] || '';
      if (!q || !correctAns) return;
      const wrongIdx = opts.findIndex((o, oi) => oi !== m.correctIndex && o && o.toLowerCase() !== correctAns.toLowerCase());
      const makeTrue = idx % 2 === 0 || wrongIdx < 0;
      const shownAns = makeTrue ? correctAns : opts[wrongIdx];
      const topic = inferTopicForText(ch, `${q} ${correctAns}`, useEn, idx);
      const expl = resolveMcqExplanation(m, useEn);
      items.push({
        id: `tf_${subjectId}_c${ch.id}_${idx}`,
        chapterId: ch.id,
        topic,
        statement: `${q} → ${shownAns}`,
        isTrue: makeTrue,
        explanation: makeTrue
          ? `${useEn ? 'TRUE' : 'सत्य'}: ${correctAns}${expl ? ` — ${expl}` : ''}`
          : `${useEn ? 'FALSE! Correct answer' : 'असत्य! सही उत्तर'}: ${correctAns}${expl ? ` — ${expl}` : ''}`,
      });
    });
  });

  const scopedTf =
    state.qrSelectedTopicIds.size > 0 || state.qrSelectedSubTopicIds.size > 0
      ? filterItemsByTopicScope(
          items,
          (it) => `${it.topic} ${it.statement} ${it.explanation}`,
          (it) => it.chapterId,
          state.topicTaxonomy,
          subjectId,
          state.qrSelectedTopicIds,
          state.qrSelectedSubTopicIds,
          3,
        )
      : items;
  const filtered = topicFilter
    ? scopedTf.filter((it) => it.topic.toLowerCase() === topicFilter.toLowerCase())
    : scopedTf;
  const finalTf = filtered.length > 0 ? filtered : scopedTf;
  return sortByAntiRepetition(finalTf, `tf_${subjectId}`, (it) => it.id).ordered;
}

function buildWebFillBlankItems(subjectId: string, chapters: ChapterModel[], topicFilter = ''): QrFillBlankItem[] {
  const useEn = useEnglishFor(subjectId);
  const items: QrFillBlankItem[] = [];
  const allDistractors: string[] = [];

  chapters.forEach((ch) => {
    (ch.mcqs || []).slice(0, 12).forEach((m) => {
      resolveMcqOptions(m, useEn).forEach((o) => {
        const clean = sanitizeMathText(o, false).trim();
        if (clean && clean.length >= 2 && clean.length <= 42) allDistractors.push(clean);
      });
    });
  });

  chapters.forEach((ch) => {
    const facts = useEn && ch.importantFactsEn?.length ? ch.importantFactsEn : ch.importantFacts || [];
    facts.slice(0, chapters.length > 1 ? 4 : 8).forEach((f, idx) => {
      const clean = sanitizeMathText(String(f || ''), false).trim();
      const sep = clean.indexOf('=') > 2 ? clean.indexOf('=') : clean.indexOf(':') > 2 ? clean.indexOf(':') : -1;
      if (sep <= 2 || sep >= clean.length - 3) return;
      const lhs = clean.slice(0, sep + 1).trim();
      const rhsRaw = clean.slice(sep + 1).trim();
      const rhs = rhsRaw.length > 44 ? rhsRaw.split(/[.,;]/)[0].trim() : rhsRaw;
      if (!rhs || rhs.length < 2) return;
      const topic = inferTopicForText(ch, clean, useEn, idx);
      const others = Array.from(new Set(allDistractors.filter((d) => d.toLowerCase() !== rhs.toLowerCase())));
      const picks = seededShuffle(others, hashStr(`${subjectId}_${ch.id}_${idx}`)).slice(0, 3);
      while (picks.length < 3) {
        picks.push(useEn ? `Option ${picks.length + 1}` : `विकल्प ${picks.length + 1}`);
      }
      const choices = seededShuffle([rhs, ...picks], hashStr(`${rhs}_${idx}`));
      items.push({
        id: `fb_${subjectId}_c${ch.id}_f${idx}`,
        chapterId: ch.id,
        topic,
        prompt: `${lhs} ________`,
        answer: rhs,
        choices,
        hint: clean,
      });
    });

    (ch.mcqs || []).slice(0, chapters.length > 1 ? 4 : 8).forEach((m, idx) => {
      const q = sanitizeMathText(resolveMcqQuestion(m, useEn), false).trim();
      const opts = resolveMcqOptions(m, useEn).map((o) => sanitizeMathText(o, false).trim());
      const ans = opts[m.correctIndex] || '';
      if (!q || !ans || opts.length < 2) return;
      const topic = inferTopicForText(ch, `${q} ${ans}`, useEn, idx);
      const choices = seededShuffle(Array.from(new Set(opts)), hashStr(`fbm_${ch.id}_${idx}`));
      items.push({
        id: `fb_${subjectId}_c${ch.id}_m${idx}`,
        chapterId: ch.id,
        topic,
        prompt: `${q.replace(/[?？]\s*$/, '')} = ________`,
        answer: ans,
        choices,
        hint: resolveMcqExplanation(m, useEn) || `${q} → ${ans}`,
      });
    });
  });

  const scopedFb =
    state.qrSelectedTopicIds.size > 0 || state.qrSelectedSubTopicIds.size > 0
      ? filterItemsByTopicScope(
          items,
          (it) => `${it.topic} ${it.prompt} ${it.answer} ${it.hint}`,
          (it) => it.chapterId,
          state.topicTaxonomy,
          subjectId,
          state.qrSelectedTopicIds,
          state.qrSelectedSubTopicIds,
          3,
        )
      : items;
  const filtered = topicFilter
    ? scopedFb.filter((it) => it.topic.toLowerCase() === topicFilter.toLowerCase())
    : scopedFb;
  return filtered.length > 0 ? filtered : scopedFb;
}

async function startWebRapidFireSprint(subjectId: string, chapterIds: number[]): Promise<void> {
  stopQrSprintTimer();
  const sub = await ensureSubjectLoaded(subjectId);
  const chosenChapters = chapterIds.length
    ? sub.chapters.filter((c) => chapterIds.includes(c.id))
    : [sub.chapters.find((c) => c.id === state.qrChapterId) || sub.chapters[0]].filter(Boolean);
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
  chosenChapters.forEach((ch) => {
    (ch.expected2027?.mcqs || []).forEach((m) => pushQ(m, ch.id, `Ch ${ch.id} · 2027`));
    (ch.mcqs || []).forEach((m) => pushQ(m, ch.id, `Ch ${ch.id} PYQ`));
  });
  sub.chapters.forEach((ch) => {
    if (pool.length >= 20) return;
    (ch.mcqs || []).slice(0, 4).forEach((m) => pushQ(m, ch.id, `Ch ${ch.id}`));
  });

  const prioritizedPool =
    state.qrSelectedTopicIds.size > 0 || state.qrSelectedSubTopicIds.size > 0
      ? (() => {
          const { matched, others } = prioritizeItemsByTopicScope(
            pool,
            (m) => `${m.question || ''} ${m.questionEn || ''} ${(m.options || []).join(' ')} ${m.explanation || ''}`,
            (m) => m.chapterId,
            state.topicTaxonomy,
            subjectId,
            state.qrSelectedTopicIds,
            state.qrSelectedSubTopicIds,
          );
          return [...seededShuffle(matched, Date.now()), ...seededShuffle(others, Date.now() + 17)];
        })()
      : seededShuffle(pool, Date.now());
  const chosen = prioritizedPool.slice(0, Math.min(10, prioritizedPool.length));
  state.qrSprint = {
    subjectId,
    chapterId: chosenChapters[0]?.id || state.qrChapterId,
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

function stopSpeechReadAloud(skipRender = false): void {
  state.ttsPlaying = false;
  state.ttsActiveSource = '';
  try {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.stopSpeaking === 'function') {
      bridge.stopSpeaking();
    }
  } catch {
    // ignore native TTS stop error
  }
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore WebView speech unavailability
  }
  if (!skipRender) renderApp();
}

function setTtsSpeechRate(rate: number): void {
  const cleanRate = [0.85, 1.0, 1.25].includes(rate) ? rate : 1.0;
  state.settings.ttsSpeechRate = cleanRate;
  saveSettings(state.settings);
  renderApp();
}

function speakTextOffline(rawText: string, langHint = '', sourceId = 'general'): void {
  const cleaned = sanitizeMathText(String(rawText || ''), false)
    .replace(/[\uD83C-\uDBFF\uDC00-\uDFFF]+/g, ' ')
    .replace(/[•▪▸★☆✓✕⚡📌🎯💡🪜🏠📐📷🔊🤖]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) {
    stopSpeechReadAloud();
    return;
  }

  const resolvedLang = langHint
    ? langHint
    : containsUrduScript(cleaned)
      ? 'ur-PK'
      : /[\u0900-\u097F]/.test(cleaned)
        ? 'hi-IN'
        : 'en-IN';
  const rate = state.settings.ttsSpeechRate || 1.0;

  state.ttsPlaying = true;
  state.ttsActiveSource = sourceId;
  renderApp();

  const bridge = getNativeBridge();
  if (bridge && typeof bridge.speakText === 'function') {
    try {
      bridge.speakText(cleaned, resolvedLang, rate);
      return;
    } catch {
      // fall through to Web SpeechSynthesis
    }
  }

  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      state.ttsPlaying = false;
      state.ttsActiveSource = '';
      renderApp();
      return;
    }
    window.speechSynthesis.cancel();
    const chunks: string[] = [];
    let cursor = 0;
    const maxChunk = 1200;
    while (cursor < cleaned.length) {
      let end = Math.min(cleaned.length, cursor + maxChunk);
      if (end < cleaned.length) {
        const lastPunct = Math.max(
          cleaned.lastIndexOf('।', end),
          cleaned.lastIndexOf('.', end),
          cleaned.lastIndexOf('?', end),
          cleaned.lastIndexOf('؟', end),
        );
        if (lastPunct > cursor + 240) end = lastPunct + 1;
      }
      const part = cleaned.slice(cursor, end).trim();
      if (part) chunks.push(part);
      cursor = end;
    }
    const voices = window.speechSynthesis.getVoices?.() || [];
    const prefPrefix = resolvedLang.slice(0, 2).toLowerCase();
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith(resolvedLang.toLowerCase())) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(prefPrefix)) ||
      (prefPrefix === 'ur' ? voices.find((v) => v.lang.toLowerCase().startsWith('hi')) : undefined);

    chunks.forEach((part, idx) => {
      const utter = new SpeechSynthesisUtterance(part);
      utter.lang = resolvedLang;
      utter.rate = rate;
      if (matchedVoice) utter.voice = matchedVoice;
      if (idx === chunks.length - 1) {
        utter.onend = () => {
          state.ttsPlaying = false;
          state.ttsActiveSource = '';
          renderApp();
        };
        utter.onerror = () => {
          state.ttsPlaying = false;
          state.ttsActiveSource = '';
          renderApp();
        };
      }
      window.speechSynthesis.speak(utter);
    });
  } catch {
    state.ttsPlaying = false;
    state.ttsActiveSource = '';
    renderApp();
  }
}

function buildActiveChapterNotesSpeechText(): string {
  const sub = state.subjectCache.get(state.activeSubjectId);
  if (!sub) return '';
  const ch = sub.chapters.find((c) => c.id === state.activeChapterId) || sub.chapters[0];
  if (!ch) return '';
  const useEn = useEnglishFor(sub.id);
  const parts: string[] = [];
  parts.push(useEn ? ch.titleEnglish || ch.titleHindi : ch.titleHindi);
  const overview = useEn && ch.overviewEn ? ch.overviewEn : ch.overview;
  if (overview) parts.push(overview);
  const groups = useEn && ch.keyPointGroupsEn?.length ? ch.keyPointGroupsEn : ch.keyPointGroups || [];
  groups.forEach((g) => {
    parts.push(`${g.heading}. ${(g.points || []).join('. ')}`);
  });
  const facts = useEn && ch.importantFactsEn?.length ? ch.importantFactsEn : ch.importantFacts || [];
  if (facts.length) {
    parts.push(facts.join('. '));
  }
  return parts.join('. ');
}

function speakAutoPlayItem(item?: { lead: string; detail: string }): void {
  if (!state.qrAutoPlayVoice || !item) return;
  const text = `${sanitizeMathText(item.lead, false)}. ${sanitizeMathText(item.detail, false)}`;
  const lang = state.qrSubjectId === 'urdu' ? 'ur-PK' : useEnglishFor(state.qrSubjectId) ? 'en-IN' : 'hi-IN';
  speakTextOffline(text, lang, 'autoplay');
}

function stopQrAutoPlay(): void {
  if (state.qrAutoPlayHandle !== null) {
    window.clearInterval(state.qrAutoPlayHandle);
    state.qrAutoPlayHandle = null;
  }
  state.qrAutoPlayRunning = false;
  stopSpeechReadAloud(true);
}

function buildWebOneLiners(subjectId: string, chapters: ChapterModel[]): Array<{ tag: string; lead: string; detail: string }> {
  const isUrdu = subjectId === 'urdu';
  const useEn = useEnglishFor(subjectId);
  const items: Array<{ tag: string; lead: string; detail: string }> = [];
  const multi = chapters.length > 1;

  chapters.forEach((chapter) => {
    const chTag = multi ? `Ch ${chapter.id} · ` : '';
    const facts =
      useEn && chapter.importantFactsEn?.length ? chapter.importantFactsEn : chapter.importantFacts || [];
    facts.slice(0, multi ? 5 : 10).forEach((f, idx) => {
      const txt = String(f || '').trim();
      if (!txt) return;
      items.push({
        tag: `${chTag}${isUrdu ? `اہم نکتہ #${idx + 1}` : useEn ? `Fact #${idx + 1}` : `तथ्य #${idx + 1}`}`,
        lead: txt,
        detail: useEn ? chapter.titleEnglish || chapter.titleHindi : chapter.titleHindi,
      });
    });

    if (!useEn && Array.isArray(chapter.definitions)) {
      chapter.definitions.slice(0, multi ? 3 : 8).forEach((d) => {
        if (!d?.term || !d?.definition) return;
        items.push({
          tag: `${chTag}${isUrdu ? 'اصطلاح' : 'परिभाषा'}`,
          lead: d.englishTerm ? `${d.term} (${d.englishTerm})` : d.term,
          detail: d.definition,
        });
      });
    }

    (chapter.expected2027?.mcqs || []).slice(0, multi ? 3 : 6).forEach((m) => {
      const opts = resolveMcqOptions(m, useEn);
      const ans = opts[m.correctIndex] || '';
      items.push({
        tag: `${chTag}${isUrdu ? '🎯 2027 متوقع' : useEn ? '🎯 2027 Expected' : '🎯 2027 संभावित'}`,
        lead: resolveMcqQuestion(m, useEn),
        detail: `✓ ${ans}`,
      });
    });

    (chapter.mcqs || []).slice(0, multi ? 4 : 10).forEach((m) => {
      const opts = resolveMcqOptions(m, useEn);
      const ans = opts[m.correctIndex] || '';
      items.push({
        tag: `${chTag}${m.year ? `PYQ [${m.year}]` : 'Board PYQ'}`,
        lead: resolveMcqQuestion(m, useEn),
        detail: `✓ ${ans}`,
      });
    });
  });

  if (state.qrSelectedTopicIds.size > 0 || state.qrSelectedSubTopicIds.size > 0) {
    return filterItemsByTopicScope(
      items,
      (it) => `${it.tag} ${it.lead} ${it.detail}`,
      () => undefined,
      state.topicTaxonomy,
      subjectId,
      state.qrSelectedTopicIds,
      state.qrSelectedSubTopicIds,
      4,
    );
  }
  return items;
}

function startQrAutoPlay(stream: Array<{ tag: string; lead: string; detail: string }>): void {
  stopQrAutoPlay();
  const totalItems = stream.length;
  if (totalItems <= 1) return;
  state.qrAutoPlayRunning = true;
  speakAutoPlayItem(stream[state.qrAutoPlayIdx % totalItems]);
  state.qrAutoPlayHandle = window.setInterval(() => {
    if (!state.qrAutoPlayRunning || state.tab !== 'revision' || state.qrMode !== 'autoplay') {
      stopQrAutoPlay();
      return;
    }
    state.qrAutoPlayIdx = (state.qrAutoPlayIdx + 1) % totalItems;
    speakAutoPlayItem(stream[state.qrAutoPlayIdx]);
    renderApp();
  }, state.qrAutoPlaySpeedMs);
}

function buildWebMatchPairs(subjectId: string, chapters: ChapterModel[]): MatchPairItem[] {
  const useEn = useEnglishFor(subjectId);
  const pairs: MatchPairItem[] = [];
  const seen = new Set<string>();
  const addPair = (id: string, left: string, right: string) => {
    const l = left.trim();
    const r = right.trim();
    if (!l || !r || l === r || seen.has(l.toLowerCase())) return;
    seen.add(l.toLowerCase());
    pairs.push({
      id,
      left: l.length > 72 ? `${l.slice(0, 69)}…` : l,
      right: r.length > 78 ? `${r.slice(0, 75)}…` : r,
    });
  };

  const chIdSet = new Set(chapters.map((c) => c.id));
  const extraBank = state.practiceExtraBank[subjectId];
  if (extraBank && Array.isArray(extraBank.matchPairs)) {
    extraBank.matchPairs.forEach((mp) => {
      if (chIdSet.size > 0 && mp.chapterId && !chIdSet.has(mp.chapterId)) return;
      addPair(mp.id, useEn && mp.leftEn ? mp.leftEn : mp.leftHi, useEn && mp.rightEn ? mp.rightEn : mp.rightHi);
    });
  }

  chapters.forEach((chapter) => {
    if (!useEn && Array.isArray(chapter.definitions)) {
      chapter.definitions.forEach((d, i) => {
        if (d?.term && d?.definition) addPair(`c${chapter.id}_def_${i}`, d.term, d.definition);
      });
    }
    const tbl = useEn && chapter.tableEn ? chapter.tableEn : chapter.table;
    if (tbl && Array.isArray(tbl.rows)) {
      tbl.rows.forEach((row, i) => {
        if (row.length >= 2) addPair(`c${chapter.id}_tbl_${i}`, String(row[0] || ''), String(row[1] || ''));
      });
    }
    const facts =
      useEn && chapter.importantFactsEn?.length ? chapter.importantFactsEn : chapter.importantFacts || [];
    facts.forEach((f, i) => {
      const txt = String(f || '');
      const sep = txt.indexOf(':') > 2 && txt.indexOf(':') < 55 ? txt.indexOf(':') : txt.indexOf('—');
      if (sep > 2 && sep < 55) {
        addPair(`c${chapter.id}_fact_${i}`, txt.slice(0, sep), txt.slice(sep + 1));
      }
    });
    (chapter.mcqs || []).slice(0, 8).forEach((m, i) => {
      const opts = resolveMcqOptions(m, useEn);
      const ans = opts[m.correctIndex] || '';
      if (ans) addPair(`c${chapter.id}_mcq_${i}`, resolveMcqQuestion(m, useEn), ans);
    });
  });

  if (state.qrSelectedTopicIds.size > 0 || state.qrSelectedSubTopicIds.size > 0) {
    return filterItemsByTopicScope(
      pairs,
      (p) => `${p.left} ${p.right}`,
      () => undefined,
      state.topicTaxonomy,
      subjectId,
      state.qrSelectedTopicIds,
      state.qrSelectedSubTopicIds,
      5,
    );
  }
  return pairs;
}

function ensureWebMatchRound(subjectId: string, chapters: ChapterModel[], forceNew = false): MatchRoundState | null {
  const scopeSig = `${chapters.map((c) => c.id).join(',')}_${Array.from(state.qrSelectedTopicIds).sort().join('.')}_${Array.from(state.qrSelectedSubTopicIds).sort().join('.')}`;
  const key = `${subjectId}_${scopeSig}_${state.settings.studyMedium}`;
  if (!forceNew && state.qrMatch && state.qrMatch.key === key) {
    return state.qrMatch;
  }
  const allPairs = buildWebMatchPairs(subjectId, chapters);
  if (allPairs.length < 2) {
    state.qrMatch = null;
    return null;
  }
  const seed = Date.now();
  const picked = seededShuffle(allPairs, seed).slice(0, Math.min(5, allPairs.length));
  const leftItems = picked.map((p) => ({ id: p.id, text: p.left }));
  const rightItems = seededShuffle(
    picked.map((p) => ({ id: p.id, text: p.right })),
    seed + 37,
  );
  state.qrMatch = {
    key,
    leftItems,
    rightItems,
    selectedLeft: null,
    selectedRight: null,
    matchedIds: [],
    wrongPair: null,
    attempts: 0,
  };
  return state.qrMatch;
}

function renderRevisionTabHtml(): string {
  const subs = getVisibleSubjects();
  if ((!state.qrSubjectId || !isSubjectEnabled(state.qrSubjectId)) && subs[0]) {
    state.qrSubjectId = subs[0].id;
    state.qrSelectedChapters.clear();
    state.qrSelectedTopic = '';
  }
  const qrSubSummary = subs.find((s) => s.id === state.qrSubjectId) || subs[0];
  const chSummaries = qrSubSummary?.chapterSummaries || [];
  if (chSummaries.length && !chSummaries.some((c) => c.id === state.qrChapterId)) {
    state.qrChapterId = chSummaries[0].id;
  }
  const isUrQr = state.qrSubjectId === 'urdu';
  const useEnQr = useEnglishFor(state.qrSubjectId);
  const fullSub = state.subjectCache.get(state.qrSubjectId);
  const activeChapters = getQrActiveChapters(fullSub);
  const activeCh = activeChapters[0];
  const cards = buildWebMultiChapterFlashcards(state.qrSubjectId, activeChapters, state.qrSelectedTopic);
  if (cards.length > 1 && state.qrCardIdx > 0 && state.qrCardIdx < cards.length - 1) {
    recordInProgressRevision({
      subjectId: state.qrSubjectId,
      chapterId: activeCh?.id || state.qrChapterId || 1,
      mode: state.qrMode,
      currentIdx: state.qrCardIdx,
      total: cards.length,
      updatedAt: Date.now(),
    });
  } else if (cards.length > 0 && state.qrCardIdx >= cards.length - 1 && state.inProgressRevision?.subjectId === state.qrSubjectId) {
    clearInProgressRevision();
  }
  if (state.qrCardIdx >= cards.length) state.qrCardIdx = 0;

  const knownCount = cards.filter((c) => state.quickRev.cardMastery[c.id]?.status === 'known').length;
  const reviseCount = cards.filter((c) => state.quickRev.cardMastery[c.id]?.status === 'revise').length;
  const mistakeCount = state.quickRev.mistakes.length;
  const dueQueue = buildDueTodayQueue();
  const dueTodayCount = dueQueue.length;

  // Build scope trigger label (Single Ch / Unit / Multi-Chapter / Full Syllabus)
  let scopeTriggerLabel = ui('Select Unit / Chapters', 'इकाई / अध्याय चुनें');
  if (state.qrSelectedChapters.size > 1) {
    if (chSummaries.length > 0 && state.qrSelectedChapters.size === chSummaries.length) {
      scopeTriggerLabel = ui(`Full Syllabus (${chSummaries.length} Ch)`, `पूर्ण पाठ्यक्रम (${chSummaries.length} अध्याय)`);
    } else {
      const matchedUnit = qrSubSummary?.units.find(
        (u) => u.chapterIds.length === state.qrSelectedChapters.size && u.chapterIds.every((id) => state.qrSelectedChapters.has(id)),
      );
      if (matchedUnit) {
        scopeTriggerLabel = isUrQr
          ? `${matchedUnit.roman}: ${matchedUnit.titleHindi}`
          : `${matchedUnit.roman}: ${useEnQr ? matchedUnit.titleEnglish || matchedUnit.titleHindi : matchedUnit.titleHindi}`;
      } else {
        scopeTriggerLabel = ui(
          `${state.qrSelectedChapters.size} Selected Chapters`,
          `${state.qrSelectedChapters.size} चयनित अध्याय`,
        );
      }
    }
  } else {
    const targetId = state.qrSelectedChapters.size === 1 ? Array.from(state.qrSelectedChapters)[0] : state.qrChapterId;
    const activeChSummary = chSummaries.find((c) => c.id === targetId) || chSummaries[0];
    if (activeChSummary) {
      scopeTriggerLabel = isUrQr
        ? `سبق ${activeChSummary.id}. ${activeChSummary.titleHindi}`
        : `Ch ${activeChSummary.id}. ${useEnQr ? activeChSummary.titleEnglish || activeChSummary.titleHindi : activeChSummary.titleHindi}`;
    }
  }

  const qrTopicBadges = getSelectedTopicBadges(
    state.topicTaxonomy,
    state.qrSubjectId,
    state.qrSelectedTopicIds,
    state.qrSelectedSubTopicIds,
    useEnQr,
  );
  if (qrTopicBadges.length > 0) {
    scopeTriggerLabel += ` · 🎯 ${qrTopicBadges.length}`;
  }

  // Compute Exact Official NCERT Sub-Topic Mastery rows across activeChapters
  const topicRows: Array<{
    chapterId: number;
    unitLabel: string;
    chapterLabel: string;
    topic: string;
    correct: number;
    total: number;
    errors: number;
    pct: number | null;
    status: 'weak' | 'unrevised' | 'strong';
  }> = [];
  activeChapters.forEach((ch) => {
    const chSum = chSummaries.find((c) => c.id === ch.id);
    const unitLbl = chSum?.unitLabel || ch.unitLabel || '';
    const chTitleShort = useEnQr ? ch.titleEnglish || ch.titleHindi : ch.titleHindi;
    const chTopics = getChapterTopicList(ch, useEnQr, state.qrSubjectId);
    chTopics.forEach((topic) => {
      if (qrTopicBadges.length > 0) {
        const chSelectedBadges = qrTopicBadges.filter((b) => b.chapterId === ch.id);
        if (
          chSelectedBadges.length > 0 &&
          !chSelectedBadges.some(
            (b) => topic.includes(b.code) || b.label.toLowerCase().includes(topic.toLowerCase().slice(0, 18)),
          )
        ) {
          return;
        }
      }
      const st = state.quickRev.topicStats[topicStatKey(state.qrSubjectId, ch.id, topic)];
      const total = st?.total || 0;
      const correct = st?.correct || 0;
      const errors = typeof st?.errors === 'number' ? st.errors : Math.max(0, total - correct);
      const pct = total > 0 ? Math.round((correct / total) * 100) : null;
      const status: 'weak' | 'unrevised' | 'strong' = pct === null ? 'unrevised' : pct < 70 ? 'weak' : 'strong';
      topicRows.push({
        chapterId: ch.id,
        unitLabel: unitLbl,
        chapterLabel: `${unitLbl ? `${unitLbl} → ` : ''}Ch ${ch.id}: ${chTitleShort.slice(0, 28)}`,
        topic,
        correct,
        total,
        errors,
        pct,
        status,
      });
    });
  });
  topicRows.sort((a, b) => {
    const rank = (s: 'weak' | 'unrevised' | 'strong') => (s === 'weak' ? 0 : s === 'unrevised' ? 1 : 2);
    if (rank(a.status) !== rank(b.status)) return rank(a.status) - rank(b.status);
    if (a.status === 'weak' && b.status === 'weak' && b.errors !== a.errors) return b.errors - a.errors;
    return (a.pct ?? 50) - (b.pct ?? 50);
  });
  const weakTopicCount = topicRows.filter((t) => t.status === 'weak').length;

  const activeMultiTopicBanner =
    qrTopicBadges.length > 0
      ? `<div class="active-scope-banner">
           <div style="min-width:0;flex:1;">
             <div style="font-size:11.2px;font-weight:800;color:var(--brand-dark);margin-bottom:4px;">🎯 ${ui('Active Topic / Sub-Topic Focus', 'सक्रिय टॉपिक / उप-टॉपिक फोकस')} (${qrTopicBadges.length})</div>
             <div class="active-scope-pills">
               ${qrTopicBadges.slice(0, 8).map((b) => `<span class="scope-chip-pill">${esc(b.label)}</span>`).join('')}
               ${qrTopicBadges.length > 8 ? `<span class="scope-chip-pill">+${qrTopicBadges.length - 8}</span>` : ''}
             </div>
           </div>
           <button type="button" class="btn btn-sm" id="btnClearQrMultiTopics">✕ ${ui('Clear', 'साफ़')}</button>
         </div>`
      : '';

  const activeTopicBanner = state.qrSelectedTopic
    ? `<div class="topic-filter-banner">
         <span>🎯 ${ui('Topic Filter:', 'टॉपिक फ़िल्टर:')} <strong>${esc(state.qrSelectedTopic)}</strong></span>
         <button type="button" class="btn btn-sm" id="btnClearQrTopic">✕ ${ui('All Topics', 'सभी टॉपिक')}</button>
       </div>`
    : '';

  let bodyHtml = '';
  if (!fullSub) {
    bodyHtml = `<div style="font-size:12.4px;color:var(--muted);padding:12px 0;">${ui('Loading chapter revision data...', 'अध्याय रिवीज़न डेटा लोड हो रहा है...')}</div>`;
  } else if (state.qrMode === 'chapter_quiz') {
    const activeQuizCh = activeChapters[0] || fullSub.chapters[0];
    if (
      activeQuizCh &&
      (!state.chapterQuiz ||
        state.chapterQuiz.subjectId !== state.qrSubjectId ||
        state.chapterQuiz.chapterId !== activeQuizCh.id)
    ) {
      state.chapterQuiz = buildChapter10QuestionQuiz(state.qrSubjectId, activeQuizCh);
    }
    bodyHtml = state.chapterQuiz
      ? `<div class="cq-inline-wrap">${renderChapterQuizBodyHtml(state.chapterQuiz, false)}</div>`
      : `<div style="font-size:12.4px;color:var(--muted);padding:12px 0;">${ui('Select a chapter to start the 10-question NCERT quiz.', '10-प्रश्न NCERT क्विज़ के लिए अध्याय चुनें।')}</div>`;
  } else if (state.qrMode === 'weak_topics') {
    const unrevCount = topicRows.filter((t) => t.status === 'unrevised').length;
    const strongCount = topicRows.filter((t) => t.status === 'strong').length;
    bodyHtml = `
      <div class="qr-stat-strip">
        <span>${ui('NCERT Sub-Topics', 'NCERT उप-टॉपिक')}: <strong>${topicRows.length}</strong> · ${ui('Weak', 'कमज़ोर')}: <strong style="color:var(--danger);">${weakTopicCount}</strong></span>
        <span>${ui('Unrevised', 'बाकी')}: <strong style="color:var(--warn);">${unrevCount}</strong> · ${ui('Strong', 'मज़बूत')}: <strong style="color:var(--ok);">${strongCount}</strong></span>
      </div>
      <div style="font-size:11.6px;color:var(--muted);margin-bottom:8px;">
        ${ui('Exact NCERT Class 12 sub-topics auto-update whenever you miss an MCQ, score <60% on a 2M/5M subjective answer, or revise flashcards.', 'जब भी कोई MCQ गलत हो या 2M/5M उत्तर में 60% से कम अंक मिलें, संबंधित NCERT उप-टॉपिक स्वतः कमज़ोर सूची में जुड़ जाता है।')}
      </div>
      <div class="weak-topic-list">
        ${topicRows
          .map((row) => {
            const errSuffix = row.errors > 0 ? ` · ${row.errors} ${ui('err', 'त्रुटि')}` : '';
            const stText =
              row.status === 'weak'
                ? `${ui('Weak', 'कमज़ोर')} · ${row.pct}% (${row.correct}/${row.total}${errSuffix})`
                : row.status === 'strong'
                  ? `${ui('Strong', 'मज़बूत')} · ${row.pct}% (${row.correct}/${row.total})`
                  : ui('Unrevised', 'अभी अभ्यास नहीं');
            const stColor = row.status === 'weak' ? 'var(--danger)' : row.status === 'strong' ? 'var(--ok)' : 'var(--warn)';
            return `
              <div class="weak-topic-row">
                <div style="min-width:0;flex:1;">
                  <div class="weak-topic-name">${esc(row.topic)}</div>
                  <div class="weak-topic-meta">
                    <span>${esc(row.chapterLabel)}</span> · <span style="color:${stColor};font-weight:800;">${esc(stText)}</span>
                  </div>
                </div>
                <div style="display:flex;gap:5px;flex-shrink:0;">
                  <button type="button" class="btn btn-sm" data-drill-topic="${esc(row.topic)}" data-drill-mode="flashcards">🃏 ${ui('Cards', 'कार्ड')}</button>
                  <button type="button" class="btn btn-primary btn-sm" data-drill-topic="${esc(row.topic)}" data-drill-mode="true_false">✓/✕ ${ui('Drill', 'अभ्यास')}</button>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  } else if (state.qrMode === 'flashcards') {
    const fcScopeKey = `fc_${state.qrSubjectId}`;
    const unseenFcCount = cards.filter((c) => getSeenTimestamp(fcScopeKey, c.id) === 0).length;
    const masteredPct = cards.length > 0 ? Math.round((knownCount / cards.length) * 100) : 0;
    const isBioSub = state.qrSubjectId === 'biology';

    const bioDeckBarHtml = isBioSub
      ? `
        <div class="bio-fc-deck-bar" role="tablist" aria-label="${ui('Biology Flashcard Deck', 'जीव विज्ञान फ्लैशकार्ड डेक')}">
          <button type="button" class="bio-fc-seg ${!state.qrBioDefsOnly ? 'active' : ''}" data-qr-deck-mode="all">🃏 ${ui('All Cards', 'सभी कार्ड')}</button>
          <button type="button" class="bio-fc-seg ${state.qrBioDefsOnly ? 'active' : ''}" data-qr-deck-mode="bio_defs">🧬 ${ui('Bio NCERT Terms', 'NCERT परिभाषाएँ')}</button>
        </div>
      `
      : '';

    const filterRowHtml = `
      <div class="bio-fc-filter-row">
        <input type="search" class="bio-fc-search" id="inputQrFcSearch" value="${esc(state.qrFcSearch)}" placeholder="${ui('Search term or definition…', 'परिभाषा या शब्द खोजें…')}" />
        <button type="button" class="btn btn-sm ${state.qrFcFilter === 'all' ? 'btn-primary' : ''}" data-qr-fc-filter="all">${ui('All', 'सभी')}</button>
        <button type="button" class="btn btn-sm ${state.qrFcFilter === 'unseen' ? 'btn-primary' : ''}" data-qr-fc-filter="unseen">${ui('New', 'नए')}</button>
        <button type="button" class="btn btn-sm ${state.qrFcFilter === 'revise' ? 'btn-primary' : ''}" data-qr-fc-filter="revise">${ui('Revise', 'दोहराएं')}</button>
        <button type="button" class="btn btn-sm ${state.qrFcFilter === 'known' ? 'btn-primary' : ''}" data-qr-fc-filter="known">${ui('Known', 'याद')}</button>
        <button type="button" class="btn btn-sm" id="btnQrFcShuffle" title="${ui('Shuffle Unseen Cards', 'कार्ड शफल करें')}">🔀</button>
      </div>
      <div class="anti-rep-bar">
        <span>🛡️ ${ui('Smart Anti-Repeat:', 'स्मार्ट एंटी-रिपीट:')} <strong>${unseenFcCount}/${cards.length}</strong> ${ui('fresh cards ahead', 'नए कार्ड बाकी')}</span>
        ${unseenFcCount < cards.length ? `<button type="button" class="btn btn-sm" id="btnQrResetSeen" style="padding:2px 8px;min-height:24px;font-size:10.5px;">↺ ${ui('Reset Cycle', 'रीसेट')}</button>` : ''}
      </div>
      <div class="bio-fc-progress-track" title="${masteredPct}% ${ui('Mastered', 'याद')}"><div class="bio-fc-progress-fill" style="width:${masteredPct}%;"></div></div>
    `;

    if (cards.length === 0) {
      bodyHtml = `
        ${bioDeckBarHtml}
        ${filterRowHtml}
        <div style="font-size:12.4px;color:var(--muted);padding:12px 0;">${ui('No flashcards match this filter. Try switching filter to All.', 'इस फ़िल्टर के लिए कोई कार्ड नहीं मिला। कृपया "सभी" चुनें।')}</div>
      `;
    } else {
      const card = cards[state.qrCardIdx] || cards[0];
      const st = state.quickRev.cardMastery[card.id];
      const statusLbl = getNextReviewBadge(st, state.settings.studyMedium === 'en');
      const isCustomSnap = card.id.startsWith('snap_');
      const isCardUrdu = isUrQr || containsUrduScript(`${card.front} ${card.back}`);
      bodyHtml = `
        ${activeTopicBanner}
        ${bioDeckBarHtml}
        ${filterRowHtml}
        <div class="qr-stat-strip">
          <span>${ui('Card', 'कार्ड')} <strong style="font-variant-numeric:tabular-nums;">${state.qrCardIdx + 1}/${cards.length}</strong> · <strong style="color:var(--brand);">${esc(statusLbl)}</strong></span>
          <span>${ui('Known', 'याद')}: <strong style="color:var(--ok);">${knownCount}</strong> · ${ui('Due', 'बाकी')}: <strong style="color:var(--warn);">${dueTodayCount}</strong></span>
        </div>
        <div class="fc-swipe-gesture-hint" aria-hidden="true">
          <span class="hint-left">← ${ui('Swipe Left: Revise', 'बाएँ स्वाइप: दोहराएं')}</span>
          <span>${ui('Tap: Flip', 'टैप: पलटें')}</span>
          <span class="hint-right">${ui('Swipe Right: Mastered', 'दाएँ स्वाइप: याद')} →</span>
        </div>
        <div class="fc-swipe-wrap">
          <div class="fc-swipe-card-shell" id="webQrSwipeShell" data-card-id="${esc(card.id)}" data-card-topic="${esc(card.topic || '')}" data-card-ch="${card.chapterId || state.qrChapterId}">
            <div class="fc-swipe-stamp stamp-right">✓ ${ui('Mastered', 'याद')}</div>
            <div class="fc-swipe-stamp stamp-left">↻ ${ui('Revise', 'दोहराएं')}</div>
            <div class="fc-scene ${isCardUrdu ? 'rtl-urdu urdu-text' : ''}" ${isCardUrdu ? 'dir="rtl" lang="ur"' : ''}>
              <div class="fc-card ${state.qrCardFlipped ? 'flipped' : ''}" id="webQrFlipCard" data-card-id="${esc(card.id)}">
                <div class="fc-face fc-front">
                  <div class="fc-tag">${esc(card.tag)}</div>
                  <div class="fc-body">${escMath(card.front)}</div>
                  <div class="fc-hint"><span>${isCardUrdu ? 'جواب دیکھنے کے لیے ٹیپ کریں یا سوائپ کریں' : ui('Tap to flip · Swipe left/right to rate', 'पलटने के लिए टैप · रेट करने हेतु स्वाइप करें')}</span><span>↻</span></div>
                </div>
                <div class="fc-face fc-back">
                  <div class="fc-tag">${isCardUrdu ? 'درست جواب / وضاحت' : card.isBioDef ? ui('🧬 NCERT Official Definition', '🧬 NCERT आधिकारिक परिभाषा') : ui('Answer / Board Key', 'उत्तर / बोर्ड कुंजी')}</div>
                  <div class="fc-body">${escMath(card.back)}</div>
                  <div class="fc-hint"><span>${isCardUrdu ? 'دائیں سوائپ: یاد · بائیں سوائپ: دوبارہ' : ui('Swipe right: Mastered · Swipe left: Revise', 'दाएँ: याद · बाएँ: दोहराएं')}</span><span>✓</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="fc-actions">
          <button type="button" class="btn btn-ok btn-sm" data-web-qr-rate="known" data-web-qr-card="${esc(card.id)}" data-web-qr-topic="${esc(card.topic || '')}" data-web-qr-ch="${card.chapterId || state.qrChapterId}">✓ ${ui('Know It', 'याद हो गया')}</button>
          <button type="button" class="btn btn-warn btn-sm" data-web-qr-rate="revise" data-web-qr-card="${esc(card.id)}" data-web-qr-topic="${esc(card.topic || '')}" data-web-qr-ch="${card.chapterId || state.qrChapterId}">↻ ${ui('Revise Again', 'फिर दोहराएं')}</button>
          <button type="button" class="btn btn-sm" data-web-qr-nav="-1" title="${ui('Previous Card (←)', 'पिछला कार्ड')}">◀</button>
          <button type="button" class="btn btn-sm" data-web-qr-nav="1" title="${ui('Next Card (→)', 'अगला कार्ड')}">▶</button>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-top:8px;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm" id="btnQrListenCard">${state.ttsPlaying && state.ttsActiveSource === 'flashcard' ? `⏹ ${ui('Stop', 'रोकें')}` : `🔊 ${ui('Listen / सुनें', 'सुनें')}`}</button>
            <button type="button" class="btn btn-sm" id="btnQrCycleTtsSpeed">⚡ ${state.settings.ttsSpeechRate === 1 ? '1.0x' : `${state.settings.ttsSpeechRate}x`}</button>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm" id="btnOpenSnapFlashcardQr">📷 ${ui('Snap-to-Flashcard', 'स्नैप कार्ड जोड़ें')}</button>
            ${isCustomSnap ? `<button type="button" class="btn btn-sm settings-danger-btn" data-delete-snap-card="${esc(card.id)}">🗑 ${ui('Delete', 'हटाएं')}</button>` : ''}
          </div>
        </div>
      `;
    }
  } else if (state.qrMode === 'due_today') {
    if (dueQueue.length === 0) {
      bodyHtml = `
        <div class="rapid-sheet-box" style="text-align:center;padding:18px 12px;">
          <div style="font-size:26px;margin-bottom:4px;">🎉</div>
          <div style="font-weight:800;font-size:14px;color:var(--ok);margin-bottom:4px;">${ui('All Spaced Repetition Reviews Done for Today!', 'आज के सभी स्पेस्ड-रिविज़न कार्ड पूर्ण!')}</div>
          <div style="font-size:12px;color:var(--muted);margin-bottom:10px;">
            ${ui('Cards marked "Revise Again" or questions missed in tests automatically appear here using 1-day → 3-day → 7-day intervals.', '"फिर दोहराएं" चिह्नित कार्ड या टेस्ट में गलत प्रश्न 1-दिन → 3-दिन → 7-दिन अंतराल से यहाँ स्वतः जुड़ते हैं।')}
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-web-qr-tab="flashcards">🃏 ${ui('Practice New Flashcards', 'नए फ्लैशकार्ड अभ्यास करें')}</button>
        </div>
      `;
    } else {
      if (state.qrDueIdx >= dueQueue.length) state.qrDueIdx = 0;
      const item = dueQueue[state.qrDueIdx] || dueQueue[0];
      const isUrDue = item.subjectId === 'urdu';
      const nextStepDays = item.intervalDays < 1 ? 1 : item.intervalDays < 3 ? 3 : 7;
      bodyHtml = `
        <div class="qr-stat-strip">
          <span>⏰ ${ui('Due Queue', 'आज देय')}: <strong>${state.qrDueIdx + 1}/${dueQueue.length}</strong> · ${esc(item.tag)}</span>
          <span style="color:var(--brand);font-weight:800;">${ui(`Next: +${nextStepDays}d`, `अगला: +${nextStepDays} दिन`)}</span>
        </div>
        <div class="fc-swipe-wrap">
          <div class="fc-swipe-card-shell" id="webQrDueSwipeShell">
            <div class="fc-swipe-stamp stamp-right">✓ ${ui('Known', 'याद')}</div>
            <div class="fc-swipe-stamp stamp-left">↻ ${ui('Revise', 'दोहराएं')}</div>
            <div class="fc-scene ${isUrDue ? 'rtl-urdu urdu-text' : ''}" ${isUrDue ? 'dir="rtl" lang="ur"' : ''}>
              <div class="fc-card ${state.qrDueFlipped ? 'flipped' : ''}" id="webQrDueFlipCard">
                <div class="fc-face fc-front">
                  <div class="fc-tag">⏰ ${esc(item.tag)}</div>
                  <div class="fc-body">${escMath(item.front)}</div>
                  <div class="fc-hint"><span>${ui('Tap to flip · Swipe to rate', 'पलटने के लिए टैप · रेट हेतु स्वाइप')}</span><span>↻</span></div>
                </div>
                <div class="fc-face fc-back">
                  <div class="fc-tag">${ui('Spaced Recall Key (1d · 3d · 7d)', 'स्पेस्ड रिकॉल उत्तर (1d · 3d · 7d)')}</div>
                  <div class="fc-body">${escMath(item.back)}</div>
                  <div class="fc-hint"><span>${ui(`Mark Known → scheduled in ${nextStepDays} day(s)`, `याद है → ${nextStepDays} दिन बाद पुनः दोहराव`)}</span><span>✓</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="fc-actions">
          <button type="button" class="btn btn-ok btn-sm" data-due-rate="known" data-due-kind="${esc(item.kind)}" data-due-id="${esc(item.id)}" data-due-sub="${esc(item.subjectId)}" data-due-ch="${item.chapterId}" data-due-topic="${esc(item.topic || '')}">✓ ${ui(`Known (+${nextStepDays}d)`, `याद है (+${nextStepDays}d)`)}</button>
          <button type="button" class="btn btn-warn btn-sm" data-due-rate="revise" data-due-kind="${esc(item.kind)}" data-due-id="${esc(item.id)}" data-due-sub="${esc(item.subjectId)}" data-due-ch="${item.chapterId}" data-due-topic="${esc(item.topic || '')}">↻ ${ui('Revise Again', 'फिर दोहराएं')}</button>
          <button type="button" class="btn btn-sm" data-due-nav="-1">◀</button>
          <button type="button" class="btn btn-sm" data-due-nav="1">▶</button>
        </div>
      `;
    }
  } else if (state.qrMode === 'diagram_quiz') {
    const scopedDiagChapters = activeChapters.length > 0 ? activeChapters : fullSub.chapters;
    const allDiagrams = extractChapterSvgDiagrams(state.qrSubjectId, scopedDiagChapters, useEnQr);
    const diagrams =
      allDiagrams.length > 0
        ? allDiagrams
        : extractChapterSvgDiagrams(state.qrSubjectId, fullSub.chapters, useEnQr);
    if (diagrams.length === 0) {
      bodyHtml = `
        <div class="rapid-sheet-box" style="text-align:center;padding:16px 12px;">
          <div style="font-size:22px;margin-bottom:4px;">🔬</div>
          <div style="font-weight:800;font-size:13.5px;color:var(--ink);margin-bottom:4px;">${ui('Interactive NCERT Diagrams Available in Science & Maths', 'इंटरैक्टिव NCERT आरेख विज्ञान व गणित में उपलब्ध हैं')}</div>
          <div style="font-size:12px;color:var(--muted);margin-bottom:10px;">${ui('Switch instantly to practice labeled board diagrams:', 'नामांकित बोर्ड आरेख अभ्यास के लिए तुरंत विषय चुनें:')}</div>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;">
            <button type="button" class="btn btn-primary btn-sm" data-diag-switch-sub="biology">🧬 ${ui('Biology', 'जीव विज्ञान')}</button>
            <button type="button" class="btn btn-sm" data-diag-switch-sub="physics">⚡ ${ui('Physics', 'भौतिकी')}</button>
            <button type="button" class="btn btn-sm" data-diag-switch-sub="chemistry">🧪 ${ui('Chemistry', 'रसायन विज्ञान')}</button>
            <button type="button" class="btn btn-sm" data-diag-switch-sub="mathematics">📐 ${ui('Mathematics', 'गणित')}</button>
          </div>
        </div>
      `;
    } else {
      if (state.qrDiagramIdx >= diagrams.length) state.qrDiagramIdx = 0;
      const diag = diagrams[state.qrDiagramIdx] || diagrams[0];
      const diagMode: DiagramLabMode = state.qrDiagramMode || 'explore';

      // Extract labels cleanly via initial probe
      const baseLabels = buildInteractiveDiagramSvg(diag.svgRaw, { mode: 'explore', diagId: diag.id }).labels;
      const totalParts = baseLabels.length;

      // Initialize per-diagram state cleanly on demand
      if (!state.qrDiagramActivePin[diag.id] && baseLabels.length > 0) {
        state.qrDiagramActivePin[diag.id] = baseLabels[0].num;
      }
      if (!state.qrDiagramMatchMatched[diag.id]) state.qrDiagramMatchMatched[diag.id] = {};
      const matchedMap = state.qrDiagramMatchMatched[diag.id];
      const unmatchedNums = baseLabels.filter((l) => !matchedMap[l.num]).map((l) => l.num);

      if (diagMode === 'match') {
        const curSel = state.qrDiagramMatchSelectedPin[diag.id];
        if (!curSel || matchedMap[curSel]) {
          state.qrDiagramMatchSelectedPin[diag.id] = unmatchedNums.length > 0 ? unmatchedNums[0] : null;
        }
      }

      // Initialize Quiz state deterministically for this diagram
      let qz = state.qrDiagramQuizState[diag.id];
      if (!qz || qz.order.length !== totalParts) {
        const seed = diag.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) + 17;
        qz = {
          order: seededShuffle(
            baseLabels.map((l) => l.num),
            seed,
          ),
          idx: 0,
          results: {},
          chosenOpt: null,
          score: 0,
        };
        state.qrDiagramQuizState[diag.id] = qz;
      }

      const activeQuizTargetPin =
        diagMode === 'quiz' && qz.idx < qz.order.length ? qz.order[qz.idx] : null;
      const wrongMatchInfo = state.qrDiagramMatchWrong[diag.id] || null;

      const rendered = buildInteractiveDiagramSvg(diag.svgRaw, {
        mode: diagMode,
        diagId: diag.id,
        activePin:
          diagMode === 'explore'
            ? state.qrDiagramActivePin[diag.id] || null
            : diagMode === 'match'
              ? state.qrDiagramMatchSelectedPin[diag.id] || null
              : null,
        matchedPins: matchedMap,
        wrongPin: diagMode === 'match' && wrongMatchInfo ? wrongMatchInfo.pin : null,
        quizTargetPin: activeQuizTargetPin,
        quizResults: qz.results,
      });

      const matchedCount = baseLabels.filter((l) => matchedMap[l.num]).length;
      const quizAnsweredCount = Object.keys(qz.results).length;
      const diagTitle = useEnQr && diag.titleEn ? diag.titleEn : diag.title;

      // Mode-specific interactive bottom panel
      let labPanelHtml = '';
      if (diagMode === 'explore') {
        const selPin = state.qrDiagramActivePin[diag.id] || (baseLabels[0]?.num ?? 1);
        const selLbl = baseLabels.find((l) => l.num === selPin) || baseLabels[0];
        const note = selLbl ? getDiagramPartNote(selLbl.text, state.qrSubjectId, useEnQr) : null;
        labPanelHtml = `
          ${
            note
              ? `<div class="diag-inspect-card" role="region" aria-live="polite">
                  <div class="diag-inspect-head">
                    <span class="diag-inspect-badge">${selPin}</span>
                    <strong>${esc(note.title)}</strong>
                    <span class="diag-inspect-tag">NCERT ${esc(diag.caption || `Ch ${diag.chapterId}`)}</span>
                  </div>
                  <p class="diag-inspect-fn">${esc(note.fn)}</p>
                  <div class="diag-inspect-tip">💡 ${esc(note.examTip)}</div>
                </div>`
              : ''
          }
          <div class="diag-part-pills" role="list">
            ${baseLabels
              .map(
                (lbl) => `
              <button type="button" class="diag-pin-chip ${lbl.num === selPin ? 'active-inspect' : ''}" data-diagram-pin="${lbl.num}" data-diag-id="${esc(diag.id)}">
                <span class="diag-pin-badge">${lbl.num}</span>
                <span>${esc(lbl.text)}</span>
              </button>`,
              )
              .join('')}
          </div>
        `;
      } else if (diagMode === 'match') {
        const allMatched = totalParts > 0 && matchedCount === totalParts;
        const mistakes = state.qrDiagramMatchMistakes[diag.id] || 0;
        const matchAcc = totalParts > 0 ? Math.max(0, Math.round((totalParts / Math.max(totalParts, totalParts + mistakes)) * 100)) : 100;
        const selectedPin = state.qrDiagramMatchSelectedPin[diag.id] || null;
        const shuffledLabels = seededShuffle(
          baseLabels,
          diag.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0) + 53,
        );

        labPanelHtml = allMatched
          ? `
            <div class="diag-complete-banner success">
              <div class="diag-complete-head">
                <div>
                  <div class="diag-complete-title">🎉 ${ui(`All ${totalParts}/${totalParts} Parts Matched!`, `सभी ${totalParts}/${totalParts} भाग सही मिले!`)}</div>
                  <div class="diag-complete-sub">${ui(`Accuracy: ${matchAcc}% · Zero mistakes mastery ready for 5M Board Diagram`, `सटीकता: ${matchAcc}% · 5M बोर्ड आरेख के लिए पूर्ण तैयार`)}</div>
                </div>
                <span class="diag-acc-pill">${matchAcc}%</span>
              </div>
              <div class="diag-complete-badges">
                ${baseLabels
                  .map((l) => `<span class="diag-matched-tag">✓ (${l.num}) ${esc(l.text)}</span>`)
                  .join('')}
              </div>
              <div class="diag-complete-actions">
                <button type="button" class="btn btn-sm" id="btnDiagReset" data-diag-id="${esc(diag.id)}">↻ ${ui('Retry', 'पुनः प्रयास')}</button>
                <button type="button" class="btn btn-primary btn-sm" id="btnDiagNext" data-diag-total="${diagrams.length}">${ui('Next Diagram →', 'अगला आरेख →')}</button>
              </div>
            </div>
          `
          : `
            <div class="diag-match-instruction">
              <span>${
                selectedPin
                  ? ui(
                      `Pin (${selectedPin}) selected — tap the matching NCERT label below:`,
                      `पिन (${selectedPin}) चयनित — नीचे इसका सही NCERT लेबल टैप करें:`,
                    )
                  : ui('Tap any numbered pin on the diagram, then tap its matching label.', 'आरेख पर किसी नंबर पिन पर टैप करें, फिर उसका सही लेबल चुनें।')
              }</span>
              <span class="diag-progress-pill">${matchedCount}/${totalParts} ✓</span>
            </div>
            <div class="diag-pin-slot-row">
              ${baseLabels
                .map((l) => {
                  const isM = !!matchedMap[l.num];
                  const isSel = selectedPin === l.num;
                  const isW = wrongMatchInfo?.pin === l.num;
                  return `<button type="button" class="diag-slot-btn ${isM ? 'is-matched' : ''} ${isSel ? 'is-selected' : ''} ${isW ? 'is-wrong-shake' : ''}" data-diagram-pin="${l.num}" data-diag-id="${esc(diag.id)}">${isM ? `✓ ${l.num}` : `Pin ${l.num}`}</button>`;
                })
                .join('')}
            </div>
            <div class="diagram-pins-grid">
              ${shuffledLabels
                .map((lbl) => {
                  const isM = !!matchedMap[lbl.num];
                  const isW = wrongMatchInfo?.labelNum === lbl.num;
                  return `<button type="button" class="diag-match-pill ${isM ? 'is-matched' : ''} ${isW ? 'is-wrong-shake' : ''}" data-diag-match-label="${lbl.num}" data-diag-id="${esc(diag.id)}">
                    <span class="diag-match-icon">${isM ? '✓' : isW ? '✕' : '•'}</span>
                    <span>${esc(lbl.text)}</span>
                  </button>`;
                })
                .join('')}
            </div>
          `;
      } else {
        // Diagram Quiz Mode
        const quizDone = totalParts > 0 && quizAnsweredCount >= totalParts;
        const quizPct = totalParts > 0 ? Math.round((qz.score / totalParts) * 100) : 0;

        if (quizDone) {
          const missedLabels = baseLabels.filter((l) => qz.results[l.num] === 'wrong');
          labPanelHtml = `
            <div class="diag-complete-banner ${quizPct >= 75 ? 'success' : 'review'}">
              <div class="diag-complete-head">
                <div>
                  <div class="diag-complete-title">🏆 ${ui(`Diagram Quiz Complete · Score ${qz.score}/${totalParts}`, `आरेख क्विज़ पूर्ण · स्कोर ${qz.score}/${totalParts}`)}</div>
                  <div class="diag-complete-sub">${
                    missedLabels.length > 0
                      ? ui(
                          `${missedLabels.length} missed part(s) logged to Weak Topics for smart revision.`,
                          `${missedLabels.length} छूटे भाग Weak Topics में सेव किए गए।`,
                        )
                      : ui('Perfect recall! You nailed every single NCERT label.', 'शानदार! आपने हर NCERT लेबल बिल्कुल सही पहचाना।')
                  }</div>
                </div>
                <span class="diag-acc-pill">${quizPct}%</span>
              </div>
              <div class="diag-complete-badges">
                ${baseLabels
                  .map((l) => {
                    const ok = qz.results[l.num] === 'correct';
                    return `<span class="${ok ? 'diag-matched-tag' : 'diag-missed-tag'}">${ok ? '✓' : '✕'} (${l.num}) ${esc(l.text)}</span>`;
                  })
                  .join('')}
              </div>
              <div class="diag-complete-actions">
                <button type="button" class="btn btn-sm" id="btnDiagReset" data-diag-id="${esc(diag.id)}">↻ ${ui('Retry Quiz', 'पुनः क्विज़')}</button>
                <button type="button" class="btn btn-primary btn-sm" id="btnDiagNext" data-diag-total="${diagrams.length}">${ui('Next Diagram →', 'अगला आरेख →')}</button>
              </div>
            </div>
          `;
        } else if (activeQuizTargetPin !== null) {
          const targetLbl = baseLabels.find((l) => l.num === activeQuizTargetPin) || baseLabels[0];
          const distractors = seededShuffle(
            baseLabels.filter((l) => l.num !== targetLbl.num),
            activeQuizTargetPin * 31 + diag.id.length * 13,
          ).slice(0, 3);
          const quizOpts = seededShuffle([targetLbl, ...distractors], activeQuizTargetPin * 17 + 9);
          const answeredState = qz.results[targetLbl.num] || null;
          const note = getDiagramPartNote(targetLbl.text, state.qrSubjectId, useEnQr);

          labPanelHtml = `
            <div class="diag-quiz-box">
              <div class="diag-quiz-prompt-row">
                <span class="diag-quiz-qnum">Q ${qz.idx + 1}/${totalParts}</span>
                <span class="diag-quiz-prompt">${ui('Identify the pulsing (?) structure highlighted on the diagram:', 'आरेख पर चमकती (?) संरचना को पहचानें:')}</span>
                <span class="diag-quiz-score">${ui('Score', 'स्कोर')}: <strong>${qz.score}/${quizAnsweredCount}</strong></span>
              </div>
              <div class="diag-quiz-opts">
                ${quizOpts
                  .map((opt) => {
                    let cls = '';
                    if (answeredState) {
                      if (opt.num === targetLbl.num) cls = 'is-correct';
                      else if (qz.chosenOpt === opt.num) cls = 'is-wrong';
                    }
                    return `<button type="button" class="diag-quiz-opt ${cls}" data-diag-quiz-opt="${opt.num}" data-diag-quiz-target="${targetLbl.num}" data-diag-id="${esc(diag.id)}" data-diag-ch="${diag.chapterId}" data-diag-target-text="${esc(targetLbl.text)}">
                      <span>${esc(opt.text)}</span>
                      ${answeredState && opt.num === targetLbl.num ? '<span class="diag-opt-mark">✓</span>' : ''}
                      ${answeredState && qz.chosenOpt === opt.num && opt.num !== targetLbl.num ? '<span class="diag-opt-mark">✕</span>' : ''}
                    </button>`;
                  })
                  .join('')}
              </div>
              ${
                answeredState
                  ? `<div class="diag-quiz-feedback ${answeredState === 'correct' ? 'is-correct' : 'is-wrong'}">
                      <div style="font-weight:800;margin-bottom:3px;">${
                        answeredState === 'correct'
                          ? `✓ ${ui('Correct!', 'बिल्कुल सही!')} — ${esc(targetLbl.text)}`
                          : `✕ ${ui('Correct Answer:', 'सही उत्तर:')} ${esc(targetLbl.text)} ${ui('(Added to Weak Topics)', '(Weak Topics में जोड़ा गया)')}`
                      }</div>
                      <div style="font-size:11.6px;line-height:1.45;">${esc(note.fn)}</div>
                      <div style="margin-top:8px;display:flex;justify-content:flex-end;">
                        <button type="button" class="btn btn-primary btn-sm" id="btnDiagQuizNext" data-diag-id="${esc(diag.id)}">${
                          qz.idx + 1 < totalParts ? ui('Next Part →', 'अगला भाग →') : ui('View Quiz Result →', 'परिणाम देखें →')
                        }</button>
                      </div>
                    </div>`
                  : ''
              }
            </div>
          `;
        }
      }

      bodyHtml = `
        <div class="qr-stat-strip">
          <span>🔬 <strong>${esc(diagTitle)}</strong></span>
          <span style="font-variant-numeric:tabular-nums;">${
            diagMode === 'explore'
              ? `${totalParts} ${ui('Parts', 'भाग')}`
              : diagMode === 'match'
                ? `${ui('Matched', 'मिले')}: <strong style="color:#10b981;">${matchedCount}/${totalParts}</strong>`
                : `${ui('Score', 'स्कोर')}: <strong style="color:#10b981;">${qz.score}/${totalParts}</strong>`
          }</span>
        </div>

        <div class="diagram-picker-strip">
          ${diagrams
            .slice(0, 14)
            .map(
              (d, di) =>
                `<button type="button" class="d3-filter-chip ${di === state.qrDiagramIdx ? 'active' : ''}" data-diag-select="${di}">${d.curated ? '⭐ ' : ''}${esc((useEnQr && d.titleEn ? d.titleEn : d.title).slice(0, 28))}</button>`,
            )
            .join('')}
        </div>

        <div class="diag-mode-bar" role="tablist" aria-label="${ui('Diagram Lab Modes', 'डायग्राम लैब मोड')}">
          <button type="button" class="diag-mode-btn ${diagMode === 'explore' ? 'active' : ''}" data-diag-mode="explore">🔍 ${ui('Explore Parts', 'भाग जानें')}</button>
          <button type="button" class="diag-mode-btn ${diagMode === 'match' ? 'active' : ''}" data-diag-mode="match">🧩 ${ui('Match Labels', 'लेबल मिलाएँ')}</button>
          <button type="button" class="diag-mode-btn ${diagMode === 'quiz' ? 'active' : ''}" data-diag-mode="quiz">🎯 ${ui('Diagram Quiz', 'आरेख क्विज़')}</button>
          <button type="button" class="diag-mode-reset" id="btnDiagResetTop" data-diag-id="${esc(diag.id)}" title="${ui('Reset Diagram', 'रीसेट')}">↻ ${ui('Reset', 'रीसेट')}</button>
        </div>

        <div class="diagram-quiz-stage" data-diag-id="${esc(diag.id)}" data-diag-mode="${diagMode}">
          ${rendered.maskedSvg}
        </div>

        ${labPanelHtml}
      `;
    }
  } else if (state.qrMode === 'last_hour') {
    const lhChapters = state.qrSelectedChapters.size > 0 ? activeChapters : fullSub.chapters;
    const digests = buildLastHourSubjectDigest(lhChapters, useEnQr);
    const subLabel = qrSubSummary ? formatSubjectDisplayName(qrSubSummary) : state.qrSubjectId;
    bodyHtml = `
      <div class="qr-stat-strip" style="align-items:center;">
        <div>
          <strong style="font-size:13.2px;color:var(--brand-dark);">⚡ ${esc(subLabel)} — ${ui('1-Page Exam-Morning Last-Hour Sheet', '1-पेज परीक्षा-सुबह लास्ट-आवर शीट')}</strong>
          <div style="font-size:11.2px;color:var(--muted);">${ui(`All ${digests.length} chapters condensed into 1 printable A4 pocket sheet for 10-minute final revision.`, `सभी ${digests.length} अध्यायों के सूत्र, नियम व प्रमुख बिंदु 1 प्रिंटेबल A4 पेज में।`)}</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btnPrintLastHourSheet">🖨️ ${ui('Print / Save 1-Page A4 PDF', '1-पेज A4 PDF प्रिंट / सेव')}</button>
      </div>
      <div class="last-hour-grid ${isUrQr ? 'rtl-urdu' : ''}" ${isUrQr ? 'dir="rtl" lang="ur"' : ''}>
        ${digests
          .map(
            (d) => `
          <div class="last-hour-card">
            <div class="last-hour-ch-title">Ch ${d.chapterId}. ${esc(d.title)}</div>
            <ul class="last-hour-list">
              ${d.items.map((it) => `<li>${escMath(it)}</li>`).join('')}
            </ul>
          </div>
        `,
          )
          .join('')}
      </div>
    `;
  } else if (state.qrMode === 'true_false') {
    const scopedTf = buildWebTrueFalseItems(state.qrSubjectId, activeChapters, state.qrSelectedTopic);
    const tfList =
      scopedTf.length > 0
        ? scopedTf
        : buildWebTrueFalseItems(state.qrSubjectId, fullSub.chapters, '');
    if (tfList.length === 0) {
      bodyHtml = `<div style="font-size:12.4px;color:var(--muted);">${ui('No True/False statements available for this scope.', 'इस दायरे के लिए सत्य/असत्य प्रश्न उपलब्ध नहीं हैं।')}</div>`;
    } else {
      if (state.qrTfIdx >= tfList.length) state.qrTfIdx = 0;
      const item = tfList[state.qrTfIdx];
      const userPick = state.qrTfAnswers[item.id];
      const answered = userPick !== undefined;
      const correctCount = tfList.filter((t) => state.qrTfAnswers[t.id] === t.isTrue).length;
      const doneCount = tfList.filter((t) => state.qrTfAnswers[t.id] !== undefined).length;
      const progPct = Math.round(((state.qrTfIdx + (answered ? 1 : 0)) / tfList.length) * 100);
      bodyHtml = `
        ${activeTopicBanner}
        <div class="qr-stat-strip">
          <span><strong>${state.qrTfIdx + 1}/${tfList.length}</strong> · Ch ${item.chapterId} · ${esc(item.topic)}</span>
          <span>${ui('Score', 'स्कोर')}: <strong style="color:var(--ok);">${correctCount}/${doneCount}</strong></span>
        </div>
        <div class="sprint-progress-track"><div class="sprint-progress-fill" style="width:${progPct}%;"></div></div>
        <div class="rapid-sheet-box ${isUrQr ? 'rtl-urdu' : ''}" ${isUrQr ? 'dir="rtl" lang="ur"' : ''}>
          <div style="font-size:11px;font-weight:800;color:var(--brand);text-transform:uppercase;margin-bottom:6px;">${ui('True or False Speed Check', 'सत्य या असत्य त्वरित जाँच')}</div>
          <div style="font-size:14.2px;font-weight:800;line-height:1.5;color:var(--ink);margin-bottom:12px;">${escMath(item.statement)}</div>
          <div class="tf-btn-row">
            <button type="button" class="tf-choice-btn ${answered && item.isTrue ? 'correct' : answered && userPick === true && !item.isTrue ? 'wrong' : ''}" data-tf-pick="true" data-tf-id="${esc(item.id)}" data-tf-ans="${item.isTrue ? 'true' : 'false'}" data-tf-topic="${esc(item.topic)}" data-tf-ch="${item.chapterId}" ${answered ? 'disabled' : ''}>✓ ${ui('TRUE', 'सत्य')}</button>
            <button type="button" class="tf-choice-btn ${answered && !item.isTrue ? 'correct' : answered && userPick === false && item.isTrue ? 'wrong' : ''}" data-tf-pick="false" data-tf-id="${esc(item.id)}" data-tf-ans="${item.isTrue ? 'true' : 'false'}" data-tf-topic="${esc(item.topic)}" data-tf-ch="${item.chapterId}" ${answered ? 'disabled' : ''}>✕ ${ui('FALSE', 'असत्य')}</button>
          </div>
          ${answered ? `<div class="explain-box" style="margin-top:10px;">${escMath(item.explanation)}</div>` : ''}
        </div>
        <div style="display:flex;justify-content:space-between;gap:8px;margin-top:10px;">
          <button type="button" class="btn btn-sm" data-tf-nav="-1">◀ ${ui('Prev', 'पिछला')}</button>
          <button type="button" class="btn btn-sm" id="btnResetTfDrill">↻ ${ui('Reset', 'रीसेट')}</button>
          <button type="button" class="btn btn-primary btn-sm" data-tf-nav="1">${ui('Next', 'अगला')} ▶</button>
        </div>
      `;
    }
  } else if (state.qrMode === 'fill_blank') {
    const scopedFb = buildWebFillBlankItems(state.qrSubjectId, activeChapters, state.qrSelectedTopic);
    const fbList =
      scopedFb.length > 0
        ? scopedFb
        : buildWebFillBlankItems(state.qrSubjectId, fullSub.chapters, '');
    if (fbList.length === 0) {
      bodyHtml = `<div style="font-size:12.4px;color:var(--muted);">${ui('No formula/key-term blanks available for this scope.', 'इस दायरे के लिए सूत्र/रिक्त-स्थान प्रश्न उपलब्ध नहीं हैं।')}</div>`;
    } else {
      if (state.qrFbIdx >= fbList.length) state.qrFbIdx = 0;
      const item = fbList[state.qrFbIdx];
      const userPick = state.qrFbAnswers[item.id];
      const answered = userPick !== undefined;
      const correctCount = fbList.filter((f) => state.qrFbAnswers[f.id] === f.answer).length;
      const doneCount = fbList.filter((f) => state.qrFbAnswers[f.id] !== undefined).length;
      const progPct = Math.round(((state.qrFbIdx + (answered ? 1 : 0)) / fbList.length) * 100);
      bodyHtml = `
        ${activeTopicBanner}
        <div class="qr-stat-strip">
          <span><strong>${state.qrFbIdx + 1}/${fbList.length}</strong> · Ch ${item.chapterId} · ${esc(item.topic)}</span>
          <span>${ui('Score', 'स्कोर')}: <strong style="color:var(--ok);">${correctCount}/${doneCount}</strong></span>
        </div>
        <div class="sprint-progress-track"><div class="sprint-progress-fill" style="width:${progPct}%;"></div></div>
        <div class="rapid-sheet-box ${isUrQr ? 'rtl-urdu' : ''}" ${isUrQr ? 'dir="rtl" lang="ur"' : ''}>
          <div style="font-size:11px;font-weight:800;color:var(--brand);text-transform:uppercase;margin-bottom:6px;">${ui('Complete Formula / Key Term', 'सूत्र / मुख्य पद पूरा करें')}</div>
          <div style="font-size:14.2px;font-weight:800;line-height:1.5;color:var(--ink);margin-bottom:12px;">${escMath(item.prompt)}</div>
          <div class="opt-grid">
            ${item.choices
              .map((chTxt) => {
                let cls = 'opt-choice';
                let mark = '';
                if (answered) {
                  if (chTxt === item.answer) {
                    cls += ' correct';
                    mark = ' ✓';
                  } else if (chTxt === userPick) {
                    cls += ' wrong';
                    mark = ' ✗';
                  }
                }
                return `<button type="button" class="${cls}" data-fb-pick="${esc(chTxt)}" data-fb-id="${esc(item.id)}" data-fb-ans="${esc(item.answer)}" data-fb-topic="${esc(item.topic)}" data-fb-ch="${item.chapterId}" ${answered ? 'disabled' : ''}><span>${escMath(chTxt)}${mark}</span></button>`;
              })
              .join('')}
          </div>
          ${answered ? `<div class="explain-box" style="margin-top:10px;"><strong>✓ ${escMath(item.answer)}</strong> — ${escMath(item.hint)}</div>` : ''}
        </div>
        <div style="display:flex;justify-content:space-between;gap:8px;margin-top:10px;">
          <button type="button" class="btn btn-sm" data-fb-nav="-1">◀ ${ui('Prev', 'पिछला')}</button>
          <button type="button" class="btn btn-sm" id="btnResetFbDrill">↻ ${ui('Reset', 'रीसेट')}</button>
          <button type="button" class="btn btn-primary btn-sm" data-fb-nav="1">${ui('Next', 'अगला')} ▶</button>
        </div>
      `;
    }
  } else if (state.qrMode === 'rapid_sheet') {
    const rapidChapters = activeChapters.length > 0 ? activeChapters : fullSub.chapters.slice(0, 2);
    bodyHtml = rapidChapters
      .map((chItem) => {
        const rawFacts =
          useEnQr && chItem.importantFactsEn?.length
            ? chItem.importantFactsEn
            : chItem.importantFacts || [];
        const rawKeyGroups =
          useEnQr && chItem.keyPointGroupsEn?.length
            ? chItem.keyPointGroupsEn
            : chItem.keyPointGroups || [];
        const facts =
          qrTopicBadges.length > 0
            ? filterItemsByTopicScope(
                rawFacts,
                (f) => String(f || ''),
                () => chItem.id,
                state.topicTaxonomy,
                state.qrSubjectId,
                state.qrSelectedTopicIds,
                state.qrSelectedSubTopicIds,
                2,
              )
            : rawFacts;
        const keyGroups =
          qrTopicBadges.length > 0
            ? filterItemsByTopicScope(
                rawKeyGroups,
                (g) => `${g.heading} ${(g.points || []).join(' ')}`,
                () => chItem.id,
                state.topicTaxonomy,
                state.qrSubjectId,
                state.qrSelectedTopicIds,
                state.qrSelectedSubTopicIds,
                1,
              )
            : rawKeyGroups;
        const tbl = useEnQr && chItem.tableEn ? chItem.tableEn : chItem.table;
        const expMcqs = chItem.expected2027?.mcqs || [];
        const expShorts = chItem.expected2027?.shortQuestions || [];
        const chLbl = useEnQr ? chItem.titleEnglish || chItem.titleHindi || '' : chItem.titleHindi || '';
        const factCap = activeChapters.length > 1 ? 5 : 7;
        return `
          <div class="rapid-sheet-box ${isUrQr ? 'rtl-urdu' : ''}" style="margin-bottom:10px;" ${isUrQr ? 'dir="rtl" lang="ur"' : ''}>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
              <strong>⚡ Ch ${chItem.id}: ${esc(chLbl)}</strong>
              <button type="button" class="btn btn-sm" data-open-notes-sub="${esc(state.qrSubjectId)}" data-open-notes-ch="${chItem.id}">📖 ${ui('Full A4 Notes', 'पूर्ण A4 नोट्स')}</button>
            </div>
            ${facts.length ? `<h4>${isUrQr ? 'اہم فارمولے اور VVI نکات' : ui('Key Formulas, Exceptions & VVI Facts', 'मुख्य सूत्र, अपवाद और VVI तथ्य')}</h4><ul>${facts.slice(0, factCap).map((f) => `<li>${escMath(f)}</li>`).join('')}</ul>` : ''}
            ${keyGroups.length ? `<h4>${isUrQr ? 'فوری نظرثانی خلاصہ' : ui('High-Yield Concept Summary', 'त्वरित अवधारणा सारांश')}</h4><ul>${keyGroups.slice(0, 4).map((g) => `<li><strong>${escMath(g.heading)}:</strong> ${escMath(g.points.slice(0, 2).join(' · '))}</li>`).join('')}</ul>` : ''}
            ${
              tbl && tbl.headers.length
                ? `<h4>${escMath(tbl.title || ui('Quick Comparison Table', 'त्वरित तुलना तालिका'))}</h4>
                   <div style="overflow-x:auto;">
                     <table class="rapid-sheet-table">
                       <thead><tr>${tbl.headers.map((h) => `<th>${escMath(h)}</th>`).join('')}</tr></thead>
                       <tbody>${tbl.rows.slice(0, 4).map((r) => `<tr>${r.map((c) => `<td>${escMath(c)}</td>`).join('')}</tr>`).join('')}</tbody>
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
                         return `<li><strong>${escMath(resolveMcqQuestion(m, useEnQr))}</strong> → ${escMath(opts[m.correctIndex] || '')}</li>`;
                       })
                       .join('')}
                     ${expShorts.slice(0, 2).map((s) => `<li><strong>2M:</strong> ${escMath(resolveSubjQuestion(s, useEnQr))}</li>`).join('')}
                   </ul>`
                : ''
            }
          </div>
        `;
      })
      .join('');
  } else if (state.qrMode === 'sprint') {
    if (!state.qrSprint) {
      bodyHtml = `
        <div class="rapid-sheet-box">
          <div style="font-weight:800;font-size:13.5px;color:var(--brand-dark);margin-bottom:4px;">🔥 ${ui('10-Question Timed Active Recall Sprint', '10-प्रश्न टाइम्ड एक्टिव रिकॉल स्प्रिंट')}</div>
          <div style="font-size:11.8px;color:var(--muted);margin-bottom:10px;">
            ${ui('5-minute timer · Pulls from your selected Unit/Chapters, Mistake Book & 2027 Expected PYQs.', '5 मिनट टाइमर · चयनित इकाई/अध्यायों, मिस्टेक बुक और 2027 संभावित PYQ से प्रश्न।')}
          </div>
          <div class="qr-stat-strip" style="padding-top:0;">
            <span>${ui('Sprints Done', 'पूर्ण स्प्रिंट')}: <strong>${state.quickRev.sprintsCompleted}</strong></span>
            <span>${ui('Best Accuracy', 'सर्वश्रेष्ठ सटीकता')}: <strong style="color:var(--ok);">${state.quickRev.sprintBestScore}%</strong></span>
          </div>
          <button type="button" class="btn btn-primary" style="width:100%;" id="btnWebStartQrSprint">⚡ ${ui('Start 10Q Sprint (5:00)', '10 प्रश्न स्प्रिंट शुरू करें (5:00)')}</button>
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
            ${ui('Missed questions were automatically logged to your Mistake Book & Weak Topics tracker.', 'गलत हुए प्रश्न स्वतः मिस्टेक बुक व कमज़ोर टॉपिक ट्रैकर में सहेज दिए गए हैं।')}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" id="btnWebStartQrSprint">↻ ${ui('New 10Q Sprint', 'नया 10Q स्प्रिंट')}</button>
            <button type="button" class="btn btn-sm" data-web-qr-tab="weak_topics">🎯 ${ui('Weak Topics', 'कमज़ोर टॉपिक')}</button>
            <button type="button" class="btn btn-sm" data-web-qr-tab="mistakes">📕 ${ui('Mistakes', 'मिस्टेक')} (${state.quickRev.mistakes.length})</button>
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
          <div style="font-weight:700;font-size:13.8px;margin-bottom:8px;">${escMath(resolveMcqQuestion(m, useEnSp))}</div>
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
                return `<button type="button" class="${cls}" data-web-qr-sprint-opt="${oi}" ${answered ? 'disabled' : ''}><strong>(${labels[oi] || oi})</strong><span>${escMath(opt)}${mark}</span></button>`;
              })
              .join('')}
          </div>
          ${
            answered
              ? `<div class="explain-box"><strong>${isUrSp ? 'درست جواب:' : ui('Correct:', 'सही उत्तर:')} (${labels[m.correctIndex] || 'A'}) ${escMath(opts[m.correctIndex] || '')}</strong>${resolveMcqExplanation(m, useEnSp) ? ` — ${escMath(resolveMcqExplanation(m, useEnSp))}` : ''}</div>`
              : ''
          }
        </div>
        <div style="display:flex;justify-content:space-between;gap:8px;margin-top:10px;">
          <button type="button" class="btn btn-sm" id="btnWebCancelQrSprint">${ui('End Sprint', 'समाप्त करें')}</button>
          ${answered ? `<button type="button" class="btn btn-primary btn-sm" id="btnWebNextQrSprint">${sp.idx + 1 < sp.mcqs.length ? ui('Next Question →', 'अगला प्रश्न →') : ui('View Result →', 'परिणाम देखें →')}</button>` : ''}
        </div>
      `;
    }
  } else if (state.qrMode === 'autoplay') {
    const scopedStream = buildWebOneLiners(state.qrSubjectId, activeChapters);
    const stream = scopedStream.length > 0 ? scopedStream : buildWebOneLiners(state.qrSubjectId, fullSub.chapters);
    if (stream.length === 0) {
      bodyHtml = `<div style="font-size:12.4px;color:var(--muted);">${ui('No one-liners available for this scope.', 'इस दायरे के लिए वन-लाइनर उपलब्ध नहीं हैं।')}</div>`;
    } else {
      if (state.qrAutoPlayIdx >= stream.length) state.qrAutoPlayIdx = 0;
      const item = stream[state.qrAutoPlayIdx];
      const pct = Math.round(((state.qrAutoPlayIdx + 1) / stream.length) * 100);
      const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
      bodyHtml = `
        <div class="qr-stat-strip">
          <span><strong>${state.qrAutoPlayIdx + 1} / ${stream.length}</strong> · ${esc(item.tag)}</span>
          <span style="font-size:11.2px;color:var(--brand);font-weight:800;">${state.qrAutoPlayRunning ? ui('▶ Playing', '▶ चालू') : ui('⏸ Paused', '⏸ रुका')}</span>
        </div>
        <div class="sprint-progress-track"><div class="sprint-progress-fill" style="width:${pct}%;"></div></div>
        <div class="autoplay-card ${isUrQr ? 'rtl-urdu' : ''}" ${isUrQr ? 'dir="rtl" lang="ur"' : ''}>
          <div class="autoplay-text">${escMath(item.lead)}</div>
          <div class="autoplay-sub">${escMath(item.detail)}</div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:10px;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm" data-autoplay-nav="-1">◀</button>
            <button type="button" class="btn btn-primary btn-sm" id="btnAutoPlayToggle">${state.qrAutoPlayRunning ? `⏸ ${ui('Pause', 'रोकें')}` : `▶ ${ui('Auto-Play', 'ऑटो-प्ले')}`}</button>
            <button type="button" class="btn btn-sm" data-autoplay-nav="1">▶</button>
            ${
              speechSupported
                ? `<button type="button" class="btn btn-sm ${state.qrAutoPlayVoice ? 'btn-primary' : ''}" id="btnAutoPlayVoice" title="${ui('Read Aloud Audio', 'बोलकर सुनाएं')}">${state.qrAutoPlayVoice ? `🔊 ${ui('Audio On', 'ऑडियो चालू')}` : `🔈 ${ui('Read Aloud', 'सुनें')}`}</button>`
                : ''
            }
          </div>
          <div class="seg-group" style="max-width:170px;">
            <button type="button" class="seg-btn ${state.qrAutoPlaySpeedMs === 2500 ? 'active' : ''}" data-autoplay-speed="2500">2.5s</button>
            <button type="button" class="seg-btn ${state.qrAutoPlaySpeedMs === 4000 ? 'active' : ''}" data-autoplay-speed="4000">4s</button>
            <button type="button" class="seg-btn ${state.qrAutoPlaySpeedMs === 6000 ? 'active' : ''}" data-autoplay-speed="6000">6s</button>
          </div>
        </div>
      `;
    }
  } else if (state.qrMode === 'match') {
    const round =
      ensureWebMatchRound(state.qrSubjectId, activeChapters, false) ||
      ensureWebMatchRound(state.qrSubjectId, fullSub.chapters, false);
    if (!round) {
      bodyHtml = `<div style="font-size:12.4px;color:var(--muted);">${ui('Not enough pairs in this scope for Match-the-Following.', 'इस दायरे में मिलान अभ्यास के लिए पर्याप्त जोड़े नहीं हैं।')}</div>`;
    } else {
      const doneAll = round.matchedIds.length >= round.leftItems.length;
      bodyHtml = `
        <div class="qr-stat-strip">
          <span>${ui('Matched', 'सही मिलान')}: <strong style="color:var(--ok);">${round.matchedIds.length}/${round.leftItems.length}</strong> · ${ui('Tries', 'प्रयास')}: <strong>${round.attempts}</strong></span>
          <button type="button" class="btn btn-sm" id="btnMatchShuffle">↻ ${ui('New Round', 'नया सेट')}</button>
        </div>
        ${
          doneAll
            ? `<div class="explain-box" style="margin-bottom:10px;border-color:var(--ok);background:var(--ok-soft);color:var(--ok);"><strong>🎉 ${ui('All pairs matched accurately!', 'सभी जोड़े सही मिलान हो गए!')}</strong></div>`
            : `<div style="font-size:11.5px;color:var(--muted);margin-bottom:8px;">${ui('Tap any term on the left, then tap its matching answer on the right (either side works first).', 'बाईं ओर एक विषय चुनें, फिर दाईं ओर उसका सही उत्तर टैप करें।')}</div>`
        }
        <div class="match-grid ${isUrQr ? 'rtl-urdu' : ''}" ${isUrQr ? 'dir="rtl" lang="ur"' : ''}>
          <div class="match-col">
            ${round.leftItems
              .map((li) => {
                const isMatched = round.matchedIds.includes(li.id);
                const isSel = round.selectedLeft === li.id;
                const isWrong = round.wrongPair?.left === li.id;
                const cls = `match-item ${isMatched ? 'matched' : isWrong ? 'wrong' : isSel ? 'selected' : ''}`;
                return `<button type="button" class="${cls}" data-match-left="${esc(li.id)}" ${isMatched ? 'disabled' : ''}>${isMatched ? '✓ ' : ''}${escMath(li.text)}</button>`;
              })
              .join('')}
          </div>
          <div class="match-col">
            ${round.rightItems
              .map((ri) => {
                const isMatched = round.matchedIds.includes(ri.id);
                const isSel = round.selectedRight === ri.id;
                const isWrong = round.wrongPair?.right === ri.id;
                const cls = `match-item ${isMatched ? 'matched' : isWrong ? 'wrong' : isSel ? 'selected' : ''}`;
                return `<button type="button" class="${cls}" data-match-right="${esc(ri.id)}" ${isMatched ? 'disabled' : ''}>${isMatched ? '✓ ' : ''}${escMath(ri.text)}</button>`;
              })
              .join('')}
          </div>
        </div>
      `;
    }
  } else {
    // MISTAKE BOOK
    const tbl = useEnQr && activeCh?.tableEn ? activeCh.tableEn : activeCh?.table;
    const drillRows =
      tbl && tbl.rows.length
        ? tbl.rows.slice(0, 4).map((r, ri) => ({
            id: `tbl_${state.qrSubjectId}_${activeCh?.id || 1}_${ri}`,
            prompt: `${tbl.headers[0] || ui('Topic', 'विषय')}: ${r[0] || ''}`,
            answer: tbl.headers
              .slice(1)
              .map((h, hi) => `${h}: ${r[hi + 1] || ''}`)
              .join(' | '),
          }))
        : ((useEnQr && activeCh?.importantFactsEn?.length ? activeCh.importantFactsEn : activeCh?.importantFacts) || [])
            .slice(0, 4)
            .map((f, fi) => ({
              id: `fact_${state.qrSubjectId}_${activeCh?.id || 1}_${fi}`,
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
            ? `<div style="font-size:11.8px;color:var(--muted);">${ui('No mistakes logged yet! Wrong MCQs or <60% 2M/5M subjective answers appear here automatically.', 'अभी कोई गलती दर्ज नहीं है! गलत MCQ या 60% से कम अंक वाले 2M/5M उत्तर यहाँ स्वतः जुड़ते हैं।')}</div>`
            : state.quickRev.mistakes
                .slice(0, 12)
                .map((mk) => {
                  const isUrM = mk.subjectId === 'urdu';
                  const useEnM = useEnglishFor(mk.subjectId);
                  const isSubj = mk.kind === 'short' || mk.kind === 'long';
                  const opts = useEnM && mk.optionsEn?.length ? mk.optionsEn : mk.options;
                  const qTxt = useEnM && mk.questionEn ? mk.questionEn : mk.question;
                  const eTxt = useEnM && mk.explanationEn ? mk.explanationEn : mk.explanation || '';
                  const pts = useEnM && mk.modelPointsEn?.length ? mk.modelPointsEn : mk.modelPoints || [];
                  const rev = !!state.qrDrillRevealed[mk.id];
                  const kindBadge = isSubj
                    ? `${mk.kind === 'long' ? '5M' : '2M'} ${ui('Subjective', 'सब्जेक्टिव')}${typeof mk.awardedScore === 'number' && mk.maxMarks ? ` · ${mk.awardedScore}/${mk.maxMarks}` : ''}`
                    : 'MCQ';
                  const topicTag = mk.subTopicLabel
                    ? `${mk.unitLabel ? `${mk.unitLabel} → ` : ''}Ch ${mk.chapterId} → ${mk.subTopicLabel}`
                    : `Ch ${mk.chapterId}`;
                  return `
                    <div class="drill-item ${isUrM ? 'rtl-urdu' : ''}" ${isUrM ? 'dir="rtl" lang="ur"' : ''}>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:4px;direction:ltr;">
                        <span class="scope-chip-pill" style="background:${isSubj ? 'rgba(220,38,38,.12)' : 'var(--brand-soft)'};color:${isSubj ? 'var(--danger)' : 'var(--brand-dark)'};">${esc(kindBadge)}</span>
                        <span style="font-size:10.8px;color:var(--muted);font-weight:700;">🎯 ${esc(topicTag)}</span>
                      </div>
                      <div style="font-weight:700;font-size:12.6px;">${escMath(qTxt)}</div>
                      ${
                        isSubj && mk.missedPoints && mk.missedPoints.length
                          ? `<div style="margin-top:5px;font-size:11.4px;color:var(--danger);"><strong>${ui('Missed NCERT Points:', 'छूटे हुए NCERT बिंदु:')}</strong> ${escMath(mk.missedPoints.slice(0, 2).join(' · '))}</div>`
                          : ''
                      }
                      ${
                        rev
                          ? isSubj
                            ? `<div class="drill-ans"><strong>✓ ${ui('Official NCERT Marking Key:', 'आधिकारिक NCERT मार्किंग बिंदु:')}</strong><ul style="margin:4px 0 0 16px;padding:0;">${pts.map((p) => `<li>${escMath(p)}</li>`).join('')}</ul></div>`
                            : `<div class="drill-ans"><strong>✓ ${escMath(opts[mk.correctIndex] || '')}</strong>${eTxt ? ` — ${escMath(eTxt)}` : ''}</div>`
                          : ''
                      }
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
                <div style="font-weight:700;font-size:12.4px;">${escMath(dr.prompt)}</div>
                ${rev ? `<div class="drill-ans">${escMath(dr.answer)}</div>` : ''}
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
    <div class="portal-wrap">
      <div class="subhdr-sticky">
        <div class="subhdr-title-wrap">
          <div class="subhdr-title">⚡ ${ui('Quick Revision Studio', 'क्विक रिवीज़न स्टूडियो')}</div>
          <div class="subhdr-sub">${activeChapters.length} ${ui('Ch Scope', 'अध्याय')} · ${topicRows.length} ${ui('Topics', 'टॉपिक')}</div>
        </div>
      </div>

      <div class="qr-controls-row" style="margin-bottom:8px;">
        <button type="button" class="picker-trigger" data-open-sheet="qrSubject">
          <span class="picker-trigger-text">${esc(qrSubSummary ? formatSubjectOptionLabel(qrSubSummary) : '')}</span>
          <span class="picker-trigger-caret">▾</span>
        </button>
        <button type="button" class="picker-trigger ${isUrQr ? 'rtl-urdu' : ''}" id="btnOpenQrHierarchyPicker" ${isUrQr ? 'dir="rtl" lang="ur"' : ''}>
          <span class="picker-trigger-text">${esc(scopeTriggerLabel)}</span>
          <span class="picker-trigger-caret">▾</span>
        </button>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:9px;">
        <button type="button" class="btn btn-primary btn-sm" id="btnOpenFormulaSheetQr">📐 ${ui('All-Formula Pocket Sheet', 'ऑल-फ़ॉर्मूला पॉकेट शीट')}</button>
        <button type="button" class="btn btn-sm" id="btnOpenSnapFlashcardQrTop">📷 ${ui('Snap-to-Flashcard', 'स्नैप-टू-फ्लैशकार्ड')} (${state.customFlashcards.filter((c) => c.subjectId === state.qrSubjectId).length})</button>
      </div>
      ${renderChapterFocusBarHtml(
        state.qrSubjectId,
        activeChapters[0]?.id || state.qrChapterId || 1,
        activeChapters[0]
          ? isUrQr
            ? `سبق ${activeChapters[0].id}: ${activeChapters[0].titleHindi}`
            : useEnQr
              ? `Ch ${activeChapters[0].id}: ${activeChapters[0].titleEnglish || activeChapters[0].titleHindi}`
              : `अध्याय ${activeChapters[0].id}: ${activeChapters[0].titleHindi}`
          : `Ch ${state.qrChapterId || 1}`,
      )}
      ${activeMultiTopicBanner}

      <div class="rev-mode-strip" role="tablist">
        <button type="button" class="rev-mode-btn ${state.qrMode === 'chapter_quiz' ? 'active' : ''}" data-web-qr-tab="chapter_quiz"><span>✓</span><span>${ui('10-Q Chapter Quiz', '10-Q अध्याय क्विज़')}</span></button>
        <button type="button" class="rev-mode-btn ${state.qrMode === 'due_today' ? 'active' : ''} ${dueTodayCount > 0 ? 'due-pulse' : ''}" data-web-qr-tab="due_today"><span>⏰</span><span>${ui('Due Today', 'आज देय')}${dueTodayCount ? ` (${dueTodayCount})` : ''}</span></button>
        <button type="button" class="rev-mode-btn ${state.qrMode === 'flashcards' ? 'active' : ''}" data-web-qr-tab="flashcards"><span>🃏</span><span>${ui('Flashcards', 'फ्लैशकार्ड')}</span></button>
        <button type="button" class="rev-mode-btn ${state.qrMode === 'diagram_quiz' ? 'active' : ''}" data-web-qr-tab="diagram_quiz"><span>🔬</span><span>${ui('Diagram Quiz', 'आरेख क्विज़')}</span></button>
        <button type="button" class="rev-mode-btn ${state.qrMode === 'last_hour' ? 'active' : ''}" data-web-qr-tab="last_hour"><span>⚡</span><span>${ui('Last-Hour Sheet', '1-पेज शीट')}</span></button>
        <button type="button" class="rev-mode-btn ${state.qrMode === 'weak_topics' ? 'active' : ''}" data-web-qr-tab="weak_topics"><span>🎯</span><span>${ui('Weak Topics', 'कमज़ोर टॉपिक')}${weakTopicCount ? ` (${weakTopicCount})` : ''}</span></button>
        <button type="button" class="rev-mode-btn ${state.qrMode === 'rapid_sheet' ? 'active' : ''}" data-web-qr-tab="rapid_sheet"><span>📄</span><span>${ui('5-Min Sheet', '5-मिनट शीट')}</span></button>
        <button type="button" class="rev-mode-btn ${state.qrMode === 'sprint' ? 'active' : ''}" data-web-qr-tab="sprint"><span>🔥</span><span>${ui('10-Q Sprint', '10-Q स्प्रिंट')}</span></button>
        <button type="button" class="rev-mode-btn ${state.qrMode === 'true_false' ? 'active' : ''}" data-web-qr-tab="true_false"><span>✓/✕</span><span>${ui('True/False', 'सत्य/असत्य')}</span></button>
        <button type="button" class="rev-mode-btn ${state.qrMode === 'fill_blank' ? 'active' : ''}" data-web-qr-tab="fill_blank"><span>✎</span><span>${ui('Fill Blanks', 'रिक्त स्थान')}</span></button>
        <button type="button" class="rev-mode-btn ${state.qrMode === 'autoplay' ? 'active' : ''}" data-web-qr-tab="autoplay"><span>▶</span><span>${ui('Auto / Audio', 'ऑटो / ऑडियो')}</span></button>
        <button type="button" class="rev-mode-btn ${state.qrMode === 'match' ? 'active' : ''}" data-web-qr-tab="match"><span>🔗</span><span>${ui('Match Pairs', 'मिलान करें')}</span></button>
        <button type="button" class="rev-mode-btn ${state.qrMode === 'mistakes' ? 'active' : ''}" data-web-qr-tab="mistakes"><span>📕</span><span>${ui('Mistakes', 'मिस्टेक')} (${mistakeCount})</span></button>
      </div>

      <div class="panel-card">
        ${bodyHtml}
      </div>
    </div>
  `;
}

function getTodayTargetStatus(): {
  step1Done: boolean;
  step2Done: boolean;
  step3Done: boolean;
  stepsDoneCount: number;
  chaptersDone: number;
  cardsReviewed: number;
  testsDone: number;
  plan: DailyTargetPlan;
} {
  const dp = getDailyProgressToday();
  const plan = state.targetPlan;
  const step1Done = dp.chaptersDone.length >= plan.chaptersGoal;
  const step2Done = dp.cardsReviewed >= plan.cardsGoal;
  const step3Done = dp.testsDone >= 1;
  const stepsDoneCount = (step1Done ? 1 : 0) + (step2Done ? 1 : 0) + (step3Done ? 1 : 0);
  return {
    step1Done,
    step2Done,
    step3Done,
    stepsDoneCount,
    chaptersDone: dp.chaptersDone.length,
    cardsReviewed: dp.cardsReviewed,
    testsDone: dp.testsDone,
    plan,
  };
}

function getTargetLayerLabel(layer: 0 | 1 | 2 | 3 | 4): string {
  if (layer === 1) return ui('L1 Easy Foundation', 'L1 आसान नींव');
  if (layer === 2) return ui('L2 Moderate Concept', 'L2 मध्यम अवधारणा');
  if (layer === 3) return ui('L3 Board VVI / PYQ', 'L3 बोर्ड VVI / PYQ');
  if (layer === 4) return ui('L4 Hard / HOTS', 'L4 कठिन / HOTS');
  return ui('Balanced Mix (L1–L4)', 'संतुलित मिश्रण (L1–L4)');
}

function renderTargetSetupWizardControlsHtml(subs: SubjectSummary[]): string {
  const plan = state.targetPlan;
  const autoSub = getAutoShuffledTargetSubject(subs);
  const presets: Array<{ id: 'sprint' | 'standard' | 'topper'; title: string; meta: string }> = [
    { id: 'sprint', title: ui('⚡ 30m Sprint', '⚡ 30 मि. स्प्रिंट'), meta: ui('1 Ch · 10 Cards · 15 Qs', '1 Ch · 10 कार्ड · 15 Q') },
    { id: 'standard', title: ui('🎯 60m Standard', '🎯 60 मि. मानक'), meta: ui('1 Ch · 20 Cards · 25 Qs', '1 Ch · 20 कार्ड · 25 Q') },
    { id: 'topper', title: ui('🏆 90m Topper', '🏆 90 मि. टॉपर'), meta: ui('2 Ch · 30 Cards · 40 Qs', '2 Ch · 30 कार्ड · 40 Q') },
  ];
  const layers: Array<{ id: 0 | 1 | 2 | 3 | 4; label: string }> = [
    { id: 0, label: ui('Mix L1–L4', 'मिश्रण L1–L4') },
    { id: 1, label: ui('L1 Easy', 'L1 आसान') },
    { id: 2, label: ui('L2 Moderate', 'L2 मध्यम') },
    { id: 3, label: ui('L3 Board VVI', 'L3 बोर्ड VVI') },
    { id: 4, label: ui('L4 Hard', 'L4 कठिन') },
  ];
  return `
    <div class="target-wizard-panel" aria-label="${ui('Target Setup Wizard', 'लक्ष्य सेटअप विज़ार्ड')}" style="margin-bottom:0;">
      <div class="target-wizard-step-label">1. ${ui('Quick Pace Preset', 'त्वरित अभ्यास गति चुनें')}</div>
      <div class="target-wizard-chips">
        ${presets
          .map(
            (pr) => `
            <button type="button" class="target-wizard-chip ${plan.pacePreset === pr.id ? 'active' : ''}" data-tw-preset="${pr.id}">
              ${esc(pr.title)} · <span style="opacity:0.82;font-weight:600;">${esc(pr.meta)}</span>
            </button>
          `,
          )
          .join('')}
      </div>

      <div class="target-wizard-step-label">2. ${ui('Subject Mode', 'विषय मोड')}</div>
      <div style="padding:8px 10px;border-radius:9px;border:1px solid var(--brand);background:var(--brand-soft);font-size:11.4px;font-weight:800;color:var(--ink);margin-bottom:10px;">
        🔀 ${ui('Auto-Shuffle Mode Active', 'ऑटो-शफ़ल मोड सक्रिय')} ·
        <span style="font-weight:700;color:var(--brand);">${esc(autoSub ? formatSubjectDisplayName(autoSub) : ui('All Subjects', 'सभी विषय'))}</span>
        <div style="font-size:10.4px;font-weight:600;color:var(--muted);margin-top:2px;">
          ${ui('Subjects rotate automatically across your active Class 12 syllabus.', 'आपके सक्रिय कक्षा 12 के विषय अपने-आप शफ़ल होकर बदलते रहते हैं।')}
        </div>
      </div>

      <div class="target-wizard-step-label">3. ${ui('Fine-Tune Daily Goals & Difficulty Layer', 'दैनिक लक्ष्य और स्तर अनुकूलित करें')}</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-bottom:8px;">
        <div>
          <div style="font-size:10.6px;font-weight:700;color:var(--muted);margin-bottom:4px;">${ui('Chapters / Day', 'अध्याय / दिन')}</div>
          <div class="target-wizard-chips" style="margin-bottom:0;">
            ${([1, 2, 3] as const)
              .map((n) => `<button type="button" class="target-wizard-chip ${plan.chaptersGoal === n ? 'active' : ''}" data-tw-ch="${n}">${n} Ch</button>`)
              .join('')}
          </div>
        </div>
        <div>
          <div style="font-size:10.6px;font-weight:700;color:var(--muted);margin-bottom:4px;">${ui('Revision Cards', 'रिवीज़न कार्ड')}</div>
          <div class="target-wizard-chips" style="margin-bottom:0;">
            ${([10, 20, 30] as const)
              .map((n) => `<button type="button" class="target-wizard-chip ${plan.cardsGoal === n ? 'active' : ''}" data-tw-cards="${n}">${n}</button>`)
              .join('')}
          </div>
        </div>
        <div>
          <div style="font-size:10.6px;font-weight:700;color:var(--muted);margin-bottom:4px;">${ui('Practice Questions', 'अभ्यास प्रश्न')}</div>
          <div class="target-wizard-chips" style="margin-bottom:0;">
            ${([15, 25, 40, 60] as const)
              .map((n) => `<button type="button" class="target-wizard-chip ${plan.questionsGoal === n ? 'active' : ''}" data-tw-qs="${n}">${n} Q</button>`)
              .join('')}
          </div>
        </div>
      </div>

      <div style="font-size:10.6px;font-weight:700;color:var(--muted);margin-bottom:4px;">${ui('Practice Layer (Step 3)', 'अभ्यास स्तर (चरण 3)')}</div>
      <div class="target-wizard-chips" style="margin-bottom:10px;">
        ${layers
          .map((l) => `<button type="button" class="target-wizard-chip ${plan.practiceLayer === l.id ? 'active' : ''}" data-tw-layer="${l.id}">${esc(l.label)}</button>`)
          .join('')}
      </div>

      <div style="display:flex;align-items:center;justify-content:flex-end;gap:8px;padding-top:8px;border-top:1px solid var(--border-subtle, var(--border));">
        <button type="button" class="btn btn-primary btn-sm" id="btnSaveTargetWizard">✓ ${ui('Save Target Settings', 'लक्ष्य सेटिंग सहेजें')}</button>
      </div>
    </div>
  `;
}

function renderDashboardTabHtml(): string {
  const subs = getVisibleSubjects();
  if ((!state.qrSubjectId || !isSubjectEnabled(state.qrSubjectId)) && subs[0]) {
    state.qrSubjectId = subs[0].id;
  }
  const enabledSlots = BSEB_2027_TIMETABLE.filter((slot) => isSubjectEnabled(slot.subjectId));
  const countdownSlots = enabledSlots.length > 0 ? enabledSlots : BSEB_2027_TIMETABLE;
  if (!countdownSlots.some((slot) => slot.subjectId === state.countdownSubjectId)) {
    state.countdownSubjectId = countdownSlots[0].subjectId;
  }
  const activeSlot = countdownSlots.find((slot) => slot.subjectId === state.countdownSubjectId) || countdownSlots[0];
  const cd = computeExamCountdown(activeSlot.examIso);
  const kpi = computeDashboardStats();
  const resumable = state.analytics.resumableTest;
  const chProg = getOverallChapterCompletionProgress();
  const isEn = state.settings.studyMedium === 'en';
  const sevenDays = getRollingSevenDayStreak(state.activeStudyDates, isEn);
  const targetStatus = getTodayTargetStatus();
  const syllabusPct = chProg.total > 0 ? Math.round((chProg.completed / chProg.total) * 100) : 0;
  const ringR = 36;
  const ringCirc = 2 * Math.PI * ringR;
  const ringOffset = ringCirc * (1 - syllabusPct / 100);

  let html = `<div class="portal-wrap dash-ambient-canvas">`;

  // 1. Clean Greeting Header Bar (Avatar + Greeting; live streak pill lives in top-right header)
  html += `
    <div class="dash-greeting-card" aria-label="${ui('Student Greeting', 'छात्र अभिवादन')}">
      <div class="dash-user-lockup">
        ${renderStudentAvatarSvg(state.settings.studentAvatar || 'scholar')}
        <div style="min-width:0;">
          <div class="dash-greeting-title">${esc(getTimeOfDayGreeting())}, ${esc(getDisplayStudentName())}</div>
          <div class="dash-greeting-sub">${ui('BSEB Class 12 Board 2027 · Stay consistent for 90%+', 'BSEB कक्षा 12 बोर्ड 2027 · 90%+ लक्ष्य के लिए रोज़ अभ्यास करें')}</div>
        </div>
      </div>
    </div>
  `;

  // 2. Live Subject-Wise BSEB Class 12 Board Exam 2027 Countdown Card (Directly below Greetings)
  html += `
    <section class="countdown-card" aria-label="${ui('BSEB 2027 Board Exam Countdown', 'BSEB 2027 बोर्ड परीक्षा उल्टी गिनती')}">
      <div class="countdown-head">
        <div class="countdown-title">⏳ ${ui('BSEB Class 12 Exam 2027 Countdown', 'BSEB कक्षा 12 परीक्षा 2027 काउंटडाउन')}</div>
        <div class="countdown-date-meta">${esc(isEn ? activeSlot.dateLabelEn : activeSlot.dateLabelHi)} · ${esc(isEn ? activeSlot.shiftEn : activeSlot.shiftHi)}</div>
      </div>
      <div class="countdown-digits" id="bsebCountdownDigits">
        <div class="countdown-unit">
          <div class="countdown-num" id="cdDays">${String(cd.days).padStart(2, '0')}</div>
          <div class="countdown-lbl">${ui('DAYS', 'दिन')}</div>
        </div>
        <div class="countdown-unit">
          <div class="countdown-num" id="cdHours">${String(cd.hours).padStart(2, '0')}</div>
          <div class="countdown-lbl">${ui('HOURS', 'घंटे')}</div>
        </div>
        <div class="countdown-unit">
          <div class="countdown-num" id="cdMins">${String(cd.mins).padStart(2, '0')}</div>
          <div class="countdown-lbl">${ui('MINS', 'मिनट')}</div>
        </div>
      </div>
      <div class="countdown-sub-strip" role="tablist" aria-label="${ui('Exam Subject Timetable', 'परीक्षा विषय समय-सारणी')}">
        ${countdownSlots
          .map((slot) => {
            const lbl = isEn ? slot.labelEn : slot.labelHi;
            return `<button type="button" class="countdown-sub-btn ${slot.subjectId === activeSlot.subjectId ? 'active' : ''}" data-cd-sub="${esc(slot.subjectId)}">${esc(lbl)}</button>`;
          })
          .join('')}
      </div>
    </section>
  `;

  // 3. Glassmorphic Board Readiness Ring + 4 Tabular KPIs Overview
  html += `
    <div class="dash-hero-overview" aria-label="${ui('Board Readiness Overview', 'बोर्ड तैयारी सारांश')}">
      <div class="dash-readiness-ring-box">
        <svg class="dash-ring-svg" viewBox="0 0 88 88" role="img" aria-label="${syllabusPct}% ${ui('syllabus completed', 'पाठ्यक्रम पूर्ण')}">
          <circle cx="44" cy="44" r="${ringR}" fill="none" stroke="var(--border)" stroke-width="7"></circle>
          <circle cx="44" cy="44" r="${ringR}" fill="none" stroke="var(--brand)" stroke-width="7" stroke-linecap="round"
            stroke-dasharray="${ringCirc.toFixed(1)}" stroke-dashoffset="${ringOffset.toFixed(1)}"
            transform="rotate(-90 44 44)"></circle>
          <text x="44" y="42" text-anchor="middle" fill="var(--ink)" font-size="16" font-weight="900">${syllabusPct}%</text>
          <text x="44" y="55" text-anchor="middle" fill="var(--muted)" font-size="8.5" font-weight="700">${ui('SYLLABUS', 'सिलेबस')}</text>
        </svg>
        <div class="dash-ring-meta">
          <div class="dash-ring-title">${ui('Board Readiness', 'बोर्ड तैयारी')}</div>
          <div class="dash-ring-sub">${chProg.completed}/${chProg.total} ${ui('chapters done', 'अध्याय पूर्ण')}</div>
        </div>
      </div>
      <div class="dash-kpi-grid-4">
        <div class="dash-kpi-cell">
          <div class="dash-kpi-val brand">${kpi.totalTests > 0 ? `${kpi.avgAccuracy}%` : '0%'}</div>
          <div class="dash-kpi-lbl">${ui('Avg Accuracy', 'औसत सटीकता')}</div>
        </div>
        <div class="dash-kpi-cell">
          <div class="dash-kpi-val">${kpi.totalTests}</div>
          <div class="dash-kpi-lbl">${ui('Tests Taken', 'पूर्ण टेस्ट')}</div>
        </div>
        <div class="dash-kpi-cell">
          <div class="dash-kpi-val">${kpi.masteredQ}</div>
          <div class="dash-kpi-lbl">${ui('Questions Solved', 'हल प्रश्न')}</div>
        </div>
        <button type="button" class="dash-kpi-cell interactive" id="btnKpiOpenTargetModal">
          <div class="dash-kpi-val ${targetStatus.stepsDoneCount === 3 ? 'ok' : 'brand'}">${targetStatus.stepsDoneCount}/3</div>
          <div class="dash-kpi-lbl">🎯 ${ui("Today's Target", 'आज का लक्ष्य')}</div>
        </button>
      </div>
    </div>
  `;

  // 3. Section 2: Enhanced Visual 4-Method Interactive Dashboard Analytics Hub (Crisp Inline SVG Visuals)
  const topicEntries = Object.values(state.quickRev.topicStats || {}).filter(
    (t) => isSubjectEnabled(t.subjectId) && t.total > 0,
  );
  const scoredTopics = topicEntries.map((t) => ({
    ...t,
    pct: Math.round((t.correct / Math.max(1, t.total)) * 100),
  }));
  const weakestTopics = [...scoredTopics]
    .filter((t) => t.pct < 75)
    .sort((a, b) => a.pct - b.pct || b.total - a.total)
    .slice(0, 6);
  const strongestTopics = [...scoredTopics]
    .filter((t) => t.pct >= 75)
    .sort((a, b) => b.pct - a.pct || b.total - a.total)
    .slice(0, 6);

  const focusByDay: Array<{ dateIso: string; label: string; mins: number; active: boolean; isToday: boolean }> = sevenDays.map((d) => {
    const mins = (state.focusStore.history || [])
      .filter((entry) => {
        if (!entry.endedAt) return false;
        const iso = new Date(entry.endedAt).toISOString().slice(0, 10);
        return iso === d.iso;
      })
      .reduce((acc, entry) => acc + Math.max(0, Number(entry.actualMin) || 0), 0);
    return { dateIso: d.iso, label: d.dayShort, mins, active: d.active, isToday: d.isToday };
  });
  const totalFocusMinsWeek = focusByDay.reduce((a, b) => a + b.mins, 0);
  const activeDaysWeek = focusByDay.filter((d) => d.active || d.mins > 0).length;
  const maxFocusMinDay = Math.max(30, ...focusByDay.map((d) => d.mins));

  let analyticsBodyHtml = '';
  if (state.dashAnalyticsTab === 'mastery') {
    analyticsBodyHtml = `
      <div class="dash-mastery-unified-card">
        <div class="dash-mastery-unified-head">
          <span class="dash-svg-chart-title">${ui('Subject Progress & Units', 'विषयवार अध्याय प्रगति')}</span>
          <span class="dash-svg-chart-meta">${chProg.completed}/${chProg.total} ${ui('Chapters', 'अध्याय')} · ${syllabusPct}%</span>
        </div>
        <div class="dash-mastery-unified-hint">${ui('Tap any subject to expand its NCERT unit progress', 'इकाईवार प्रगति देखने के लिए किसी भी विषय पर टैप करें')}</div>
        <div>
          ${subs
            .map((s) => {
              const done = getSubjectCompletedChaptersCount(s.id);
              const total = s.chapterSummaries.length;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              const subTestStat = state.analytics.subjectStats[s.id];
              const isExp = state.dashExpandedMasterySub === s.id;
              const barCls = pct >= 75 ? 'high' : pct >= 40 ? 'mid' : 'low';
              return `
                <div class="mastery-subject-row ${isExp ? 'expanded' : ''}" data-toggle-mastery-sub="${esc(s.id)}" role="button" tabindex="0" aria-expanded="${isExp ? 'true' : 'false'}">
                  <div class="mastery-sub-top">
                    <span>${esc(formatSubjectDisplayName(s))} ${isExp ? '▴' : '▾'}</span>
                    <span style="font-variant-numeric:tabular-nums;color:var(--brand);">${done}/${total} · ${pct}%${subTestStat ? ` · Avg ${subTestStat.avgPct}%` : ''}</span>
                  </div>
                  <div class="bar-track" style="margin:0;"><div class="bar-fill ${barCls}" style="width:${pct}%;"></div></div>
                  ${
                    isExp
                      ? `<div class="mastery-unit-list">
                          ${s.units
                            .map((u) => {
                              const uDone = u.chapterIds.filter((cid) => isChapterCompleted(s.id, cid)).length;
                              const uPct = u.chapterIds.length > 0 ? Math.round((uDone / u.chapterIds.length) * 100) : 0;
                              const uLbl = useEnglishFor(s.id) && u.titleEnglish ? u.titleEnglish : u.titleHindi;
                              return `
                                <div class="mastery-unit-item">
                                  <span><strong>${esc(u.roman)}:</strong> ${esc(uLbl)}</span>
                                  <span style="font-variant-numeric:tabular-nums;font-weight:800;color:${uPct >= 75 ? 'var(--ok)' : 'var(--muted)'};">${uDone}/${u.chapterIds.length} (${uPct}%)</span>
                                </div>
                              `;
                            })
                            .join('')}
                        </div>`
                      : ''
                  }
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  } else if (state.dashAnalyticsTab === 'topics') {
    analyticsBodyHtml = `
      <div class="weak-strong-grid">
        <div class="topic-rank-col">
          <div class="topic-rank-head weak">⚠ ${ui('Weakest NCERT Topics', 'कमजोर NCERT विषय')} (${weakestTopics.length})</div>
          ${
            weakestTopics.length === 0
              ? `<div style="font-size:11.6px;color:var(--muted);padding:10px 0;">${ui('No weak topics yet. Attempt a chapter quiz or flashcards to map weak NCERT concepts.', 'अभी कोई कमजोर विषय नहीं। क्विज़ या फ्लैशकार्ड अभ्यास से कमजोर विषय यहाँ दिखेंगे।')}</div>`
              : weakestTopics
                  .map(
                    (t) => `
                  <div class="topic-rank-item">
                    <div style="min-width:0;flex:1;">
                      <div style="font-weight:700;font-size:12px;color:var(--ink);">${esc(t.topic)}</div>
                      <div style="font-size:10.5px;color:var(--muted);">${esc(t.subjectId.toUpperCase())} · Ch ${t.chapterId} · ${t.correct}/${t.total}</div>
                      <div class="topic-meter-track"><div class="topic-meter-fill ${t.pct < 50 ? 'weak' : 'mid'}" style="width:${Math.max(8, t.pct)}%;"></div></div>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                      <span style="font-weight:900;color:var(--danger);font-variant-numeric:tabular-nums;">${t.pct}%</span>
                      <button type="button" class="btn btn-sm" data-weak-practice-sub="${esc(t.subjectId)}" data-weak-practice-ch="${t.chapterId}" style="min-height:28px;padding:3px 7px;font-size:10.6px;">${ui('Fix', 'अभ्यास')}</button>
                    </div>
                  </div>
                `,
                  )
                  .join('')
          }
        </div>
        <div class="topic-rank-col">
          <div class="topic-rank-head strong">🏆 ${ui('Strongest NCERT Topics', 'सबसे मज़बूत NCERT विषय')} (${strongestTopics.length})</div>
          ${
            strongestTopics.length === 0
              ? `<div style="font-size:11.6px;color:var(--muted);padding:10px 0;">${ui('Score 75%+ on any NCERT topic to build your mastery list.', '75%+ स्कोर करते ही आपके मज़बूत NCERT विषय यहाँ जुड़ेंगे।')}</div>`
              : strongestTopics
                  .map(
                    (t) => `
                  <div class="topic-rank-item">
                    <div style="min-width:0;flex:1;">
                      <div style="font-weight:700;font-size:12px;color:var(--ink);">${esc(t.topic)}</div>
                      <div style="font-size:10.5px;color:var(--muted);">${esc(t.subjectId.toUpperCase())} · Ch ${t.chapterId} · ${t.correct}/${t.total}</div>
                      <div class="topic-meter-track"><div class="topic-meter-fill strong" style="width:${t.pct}%;"></div></div>
                    </div>
                    <span style="font-weight:900;color:var(--ok);font-variant-numeric:tabular-nums;flex-shrink:0;">${t.pct}%</span>
                  </div>
                `,
                  )
                  .join('')
          }
        </div>
      </div>
    `;
  } else if (state.dashAnalyticsTab === 'trend') {
    const enabledHist = state.analytics.history.filter((h) => isSubjectEnabled(h.subjectId));
    const histSubs = Array.from(new Set(enabledHist.map((h) => h.subjectId)));
    const filteredHist = (
      state.dashTrendSubject === 'all'
        ? enabledHist
        : enabledHist.filter((h) => h.subjectId === state.dashTrendSubject)
    )
      .slice(0, 10)
      .reverse();

    let trendVisualHtml = '';
    if (filteredHist.length === 0) {
      trendVisualHtml = `
        <div class="dash-svg-chart-wrap" style="text-align:center;padding:22px 14px;">
          <div style="font-size:13.2px;font-weight:800;color:var(--ink);margin-bottom:4px;">${ui('No test attempts recorded yet', 'अभी तक कोई टेस्ट दर्ज नहीं है')}</div>
          <div style="font-size:11.6px;color:var(--muted);margin-bottom:10px;">${ui('Complete your first practice set to plot your board score curve against the 75% distinction line.', '75% बोर्ड विशिष्टता लक्ष्य के विरुद्ध अपना स्कोर ग्राफ़ देखने के लिए पहला अभ्यास सेट पूरा करें।')}</div>
          <button type="button" class="btn btn-primary btn-sm" id="btnTrendStartFirstTest">🎯 ${ui('Start First Target Set', 'पहला प्रैक्टिस सेट शुरू करें')}</button>
        </div>
      `;
    } else {
      const W = 520;
      const H = 175;
      const padL = 34;
      const padR = 18;
      const padT = 18;
      const padB = 28;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const pts = filteredHist.map((h, i) => {
        const x = filteredHist.length === 1 ? padL + plotW / 2 : padL + (i / (filteredHist.length - 1)) * plotW;
        const pct = Math.max(0, Math.min(100, Number(h.percentage) || 0));
        const y = padT + plotH * (1 - pct / 100);
        return { x, y, pct, label: `#${i + 1}`, date: h.date || '' };
      });
      const y75 = padT + plotH * (1 - 0.75);
      const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
      const areaPath =
        pts.length > 1
          ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
          : '';
      const latestPct = pts[pts.length - 1].pct;
      trendVisualHtml = `
        <div class="dash-svg-chart-wrap">
          <div class="dash-svg-chart-head">
            <span class="dash-svg-chart-title">${ui('Score Trajectory', 'स्कोर प्रगति ग्राफ़')} (${filteredHist.length} ${ui('tests', 'टेस्ट')})</span>
            <span class="dash-svg-chart-meta">${ui('Latest:', 'नवीनतम:')} <strong style="color:var(--brand);">${latestPct}%</strong> · ${ui('Target 75%', 'लक्ष्य 75%')}</span>
          </div>
          <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${ui('Score Trend Line Chart', 'स्कोर ट्रेंड चार्ट')}">
            <defs>
              <linearGradient id="trendGradWeb" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--brand)" stop-opacity="0.28"></stop>
                <stop offset="100%" stop-color="var(--brand)" stop-opacity="0.02"></stop>
              </linearGradient>
            </defs>
            ${[0, 50, 100]
              .map((v) => {
                const gy = padT + plotH * (1 - v / 100);
                return `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W - padR}" y2="${gy.toFixed(1)}" stroke="var(--border)" stroke-width="1"></line>
                        <text x="${padL - 6}" y="${(gy + 3).toFixed(1)}" text-anchor="end" fill="var(--muted)" font-size="9.5" font-weight="700">${v}%</text>`;
              })
              .join('')}
            <line x1="${padL}" y1="${y75.toFixed(1)}" x2="${W - padR}" y2="${y75.toFixed(1)}" stroke="var(--ok)" stroke-width="1.2" stroke-dasharray="4 4"></line>
            <text x="${W - padR}" y="${(y75 - 4).toFixed(1)}" text-anchor="end" fill="var(--ok)" font-size="9.5" font-weight="800">75% ${ui('Distinction', 'लक्ष्य')}</text>
            ${areaPath ? `<path d="${areaPath}" fill="url(#trendGradWeb)"></path>` : ''}
            ${pts.length > 1 ? `<path d="${linePath}" fill="none" stroke="var(--brand)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></path>` : ''}
            ${pts
              .map(
                (p) => `
                <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="var(--bg-card)" stroke="var(--brand)" stroke-width="2.5"></circle>
                <text x="${p.x.toFixed(1)}" y="${(p.y - 9).toFixed(1)}" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="800">${p.pct}%</text>
                <text x="${p.x.toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="var(--muted)" font-size="9.5" font-weight="700">${esc(p.label)}</text>
              `,
              )
              .join('')}
          </svg>
        </div>
      `;
    }

    analyticsBodyHtml = `
      ${
        histSubs.length > 1
          ? `<div class="d3-trend-filters" role="group" aria-label="Filter test trend by subject" style="margin-bottom:8px;">
              <button type="button" class="d3-filter-chip ${state.dashTrendSubject === 'all' ? 'active' : ''}" data-dash-trend-sub="all">${ui('All', 'सभी')}</button>
              ${histSubs
                .map((sid) => {
                  const sObj = subs.find((x) => x.id === sid);
                  const lbl = sObj ? formatSubjectDisplayName(sObj) : sid;
                  return `<button type="button" class="d3-filter-chip ${state.dashTrendSubject === sid ? 'active' : ''}" data-dash-trend-sub="${esc(sid)}">${esc(lbl)}</button>`;
                })
                .join('')}
            </div>`
          : ''
      }
      ${trendVisualHtml}
    `;
  } else {
    const W = 520;
    const H = 160;
    const padL = 26;
    const padR = 16;
    const padT = 22;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const colW = plotW / 7;
    const goalY = padT + plotH * (1 - Math.min(1, 30 / maxFocusMinDay));
    const barsSvg = focusByDay
      .map((d, idx) => {
        const cx = padL + idx * colW + colW / 2;
        const barW = Math.min(34, colW * 0.52);
        const hPx = d.mins > 0 ? Math.max(12, Math.round((d.mins / maxFocusMinDay) * plotH)) : d.active ? 10 : 4;
        const y = padT + plotH - hPx;
        const fill = d.isToday ? 'var(--brand)' : d.mins > 0 ? 'var(--ok)' : 'var(--border)';
        const valText = d.mins > 0 ? `${d.mins}m` : d.active ? '✓' : '0';
        return `
          <rect x="${(cx - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${hPx}" rx="5" fill="${fill}" opacity="${d.mins > 0 || d.active ? 1 : 0.45}"></rect>
          <text x="${cx.toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="800">${valText}</text>
          <text x="${cx.toFixed(1)}" y="${H - 7}" text-anchor="middle" fill="${d.isToday ? 'var(--brand)' : 'var(--muted)'}" font-size="10.5" font-weight="${d.isToday ? 900 : 700}">${esc(d.label)}</text>
        `;
      })
      .join('');

    analyticsBodyHtml = `
      <div class="dash-svg-chart-wrap" style="margin-bottom:0;">
        <div class="dash-svg-chart-head">
          <span class="dash-svg-chart-title">⏱ ${ui('7-Day Focus Minutes & Consistency', '7-दिवसीय फ़ोकस समय और निरंतरता')}</span>
          <span class="dash-svg-chart-meta">${totalFocusMinsWeek} ${ui('min/wk', 'मिनट/सप्ताह')} · ${activeDaysWeek}/7 ${ui('days active', 'दिन सक्रिय')}</span>
        </div>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${ui('7-Day Focus Bar Chart', '7-दिन फ़ोकस चार्ट')}">
          <line x1="${padL}" y1="${goalY.toFixed(1)}" x2="${W - padR}" y2="${goalY.toFixed(1)}" stroke="var(--brand)" stroke-width="1" stroke-dasharray="4 4" opacity="0.55"></line>
          <text x="${W - padR}" y="${(goalY - 4).toFixed(1)}" text-anchor="end" fill="var(--brand)" font-size="9" font-weight="700">30m ${ui('goal', 'लक्ष्य')}</text>
          ${barsSvg}
        </svg>
      </div>
    `;
  }

  html += `
    <section class="dash-analytics-card" aria-label="${ui('4-Method Study Analytics', '4-आयामी अध्ययन विश्लेषण')}">
      <div class="dash-analytics-tabs" role="tablist">
        <button type="button" class="dash-analytics-tab ${state.dashAnalyticsTab === 'mastery' ? 'active' : ''}" data-dash-analytics-tab="mastery">📊 ${ui('Subject Mastery', 'विषय दक्षता')}</button>
        <button type="button" class="dash-analytics-tab ${state.dashAnalyticsTab === 'topics' ? 'active' : ''}" data-dash-analytics-tab="topics">🎯 ${ui('Weak vs Strong', 'कमजोर / मज़बूत')}</button>
        <button type="button" class="dash-analytics-tab ${state.dashAnalyticsTab === 'trend' ? 'active' : ''}" data-dash-analytics-tab="trend">📈 ${ui('Score Trend', 'स्कोर ट्रेंड')}</button>
        <button type="button" class="dash-analytics-tab ${state.dashAnalyticsTab === 'focus' ? 'active' : ''}" data-dash-analytics-tab="focus">⏱ ${ui('Focus Time', 'फ़ोकस समय')}</button>
      </div>
      ${analyticsBodyHtml}
    </section>
  `;

  // 4. Continue Where You Left Off — ONLY unfinished / midway reading, revision & practice items
  const activeMidwayNotes = state.inProgressNotes.filter(
    (it) => isSubjectEnabled(it.subjectId) && !isChapterCompleted(it.subjectId, it.chapterId),
  );
  const activeMidwayRev =
    state.inProgressRevision && isSubjectEnabled(state.inProgressRevision.subjectId)
      ? state.inProgressRevision
      : null;
  const hasPausedTest = Boolean(resumable && !resumable.submitted);
  const continueItemsHtml: string[] = [];

  if (hasPausedTest && resumable) {
    const savedAns =
      Object.keys(resumable.mcqAnswers).length +
      Object.keys(resumable.shortScores).length +
      Object.keys(resumable.longScores).length;
    const minsLeft = Math.max(1, Math.ceil(resumable.remainingSec / 60));
    continueItemsHtml.push(`
      <div class="continue-study-item">
        <div style="min-width:0;flex:1;">
          <div class="continue-study-badge">🎯 ${ui('Unfinished Practice Test', 'अधूरा प्रैक्टिस टेस्ट')}</div>
          <div style="font-weight:800;font-size:13px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(resumable.title)}</div>
          <div style="font-size:11px;color:var(--muted);margin-top:2px;">${esc(resumable.subjectHindi)} · ${savedAns} ${ui('answered', 'हल')} · ${minsLeft} ${ui('min left', 'मिनट शेष')}</div>
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0;">
          <button type="button" class="btn btn-primary btn-sm" data-dash-act="resume-test">▶ ${ui('Resume', 'जारी रखें')}</button>
          <button type="button" class="btn btn-sm" data-dash-act="discard-resume" aria-label="${ui('Dismiss', 'हटाएँ')}">✕</button>
        </div>
      </div>
    `);
  }

  activeMidwayNotes.slice(0, 3).forEach((it) => {
    const isUrNote = it.subjectId === 'urdu';
    continueItemsHtml.push(`
      <div class="continue-study-item" data-sub-id="${esc(it.subjectId)}">
        <div ${isUrNote ? 'class="rtl-urdu" dir="rtl" lang="ur" style="min-width:0;flex:1;"' : 'style="min-width:0;flex:1;"'}>
          <div class="continue-study-badge">${renderSubjectIndicatorBadgeHtml(it.subjectId, useEnglishFor(it.subjectId))} <span>${ui('Reading in Progress', 'अधूरा अध्याय पठन')}</span></div>
          <div style="font-weight:800;font-size:12.8px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${isUrNote ? `${esc(it.subjectName)} · سبق ${it.chapterId}: ${esc(it.chapterTitle)}` : `${esc(it.subjectName)} · Ch ${it.chapterId}: ${esc(it.chapterTitle)}`}</div>
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0;">
          <button type="button" class="btn btn-primary btn-sm" data-open-notes-sub="${esc(it.subjectId)}" data-open-notes-ch="${it.chapterId}">▶ ${ui('Continue', 'जारी रखें')}</button>
          <button type="button" class="btn btn-sm" data-dismiss-note-sub="${esc(it.subjectId)}" data-dismiss-note-ch="${it.chapterId}" aria-label="${ui('Dismiss', 'हटाएँ')}">✕</button>
        </div>
      </div>
    `);
  });

  if (activeMidwayRev) {
    const revSub = subs.find((s) => s.id === activeMidwayRev.subjectId);
    const revSubLbl = revSub ? formatSubjectDisplayName(revSub) : activeMidwayRev.subjectId;
    continueItemsHtml.push(`
      <div class="continue-study-item" data-sub-id="${esc(activeMidwayRev.subjectId)}">
        <div style="min-width:0;flex:1;">
          <div class="continue-study-badge">${renderSubjectIndicatorBadgeHtml(activeMidwayRev.subjectId, useEnglishFor(activeMidwayRev.subjectId))} <span>${ui('Unfinished Revision', 'अधूरा रिवीज़न')}</span></div>
          <div style="font-weight:800;font-size:12.8px;color:var(--ink);">${esc(revSubLbl)} · Ch ${activeMidwayRev.chapterId}</div>
          <div style="font-size:11px;color:var(--muted);margin-top:2px;">${ui('Card', 'कार्ड')} ${activeMidwayRev.currentIdx + 1} / ${activeMidwayRev.total}</div>
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0;">
          <button type="button" class="btn btn-primary btn-sm" id="btnResumeMidwayRev">▶ ${ui('Resume', 'जारी रखें')}</button>
          <button type="button" class="btn btn-sm" id="btnDismissMidwayRev" aria-label="${ui('Dismiss', 'हटाएँ')}">✕</button>
        </div>
      </div>
    `);
  }

  html += `
    <section class="continue-study-card" aria-label="${ui('Continue Where You Left Off', 'अधूरी पढ़ाई जारी रखें')}">
      <div class="continue-study-head">
        <span class="continue-study-title">⏳ ${ui('Continue Where You Left Off', 'अधूरी पढ़ाई व अभ्यास जारी रखें')}</span>
        ${continueItemsHtml.length > 0 ? `<span style="font-size:11px;font-weight:800;color:var(--brand);font-variant-numeric:tabular-nums;">${continueItemsHtml.length} ${ui('pending', 'शेष')}</span>` : ''}
      </div>
      ${
        continueItemsHtml.length > 0
          ? `<div class="continue-study-list">${continueItemsHtml.join('')}</div>`
          : `<div class="continue-study-empty">✨ ${ui('No paused reading or unfinished practice right now. Any chapter or test you leave midway will appear here automatically.', 'अभी कोई अधूरा अध्याय या अभ्यास नहीं है। जो भी पढ़ना या प्रैक्टिस आप बीच में छोड़ेंगे, वह अपने-आप यहाँ दिखाई देगा।')}</div>`
      }
    </section>
  `;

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
  if (!active || active.submitted || active.practiceMode === 'instant' || active.durationMinutes <= 0) return;
  state.timerHandle = window.setInterval(() => {
    const t = state.activeTest;
    if (!t || t.submitted || t.practiceMode === 'instant' || t.durationMinutes <= 0) {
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
  selectedTopicIds: string[] = [],
  selectedSubTopicIds: string[] = [],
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

  // Top up from official subject model papers if full-syllabus pool needs exact BSEB 70/100 paper length
  if (
    chapterIds.length === 0 &&
    (allMcqs.length < mcqLimit || allShorts.length < shortLimit || allLongs.length < longLimit)
  ) {
    try {
      await ensureModelPapersLoaded();
      const bank = state.modelPaperBanks.get(subjectId);
      const papers =
        bank ||
        (await fetchJson<ModelPaper[]>(`./notes_data/model_papers/${subjectId}.json`).then((arr) => {
          state.modelPaperBanks.set(subjectId, arr);
          return arr;
        }));
      for (const mp of papers || []) {
        (mp.mcqs || []).forEach((m) => pushMcq(m, m.chapterId, m.chapterTitle, 'board', 'board'));
        (mp.shortQuestions || []).forEach((s) => pushShort(s, s.chapterId, s.chapterTitle));
        (mp.longQuestions || []).forEach((l) => pushLong(l, l.chapterId, l.chapterTitle));
      }
    } catch {
      // keep existing pool
    }
  }

  const mcqScopeKey = `mcq_${subjectId}`;
  const pickUnseenFirst = (arr: McqItem[], limit: number, salt: number): McqItem[] => {
    if (limit <= 0 || arr.length === 0) return [];
    const { ordered } = sortByAntiRepetition(
      arr,
      mcqScopeKey,
      (m) => m.id || (m.question || '').slice(0, 64),
      (seedVal ?? Date.now()) + salt,
    );
    return ordered.slice(0, Math.min(limit, ordered.length));
  };

  const pick = <T,>(arr: T[], limit: number, salt: number): T[] => {
    if (limit <= 0 || arr.length === 0) return [];
    const list = seededShuffle(arr, (seedVal ?? Date.now()) + salt);
    return list.slice(0, Math.min(limit, list.length));
  };

  const hasTopicScope = selectedTopicIds.length > 0 || selectedSubTopicIds.length > 0;

  let mcqs: McqItem[];
  if (hasTopicScope) {
    const { matched, others } = prioritizeItemsByTopicScope(
      allMcqs,
      (m) => `${m.question || ''} ${m.questionEn || ''} ${(m.options || []).join(' ')} ${m.explanation || ''}`,
      (m) => m.chapterId,
      state.topicTaxonomy,
      subjectId,
      selectedTopicIds,
      selectedSubTopicIds,
    );
    const primaryPicked = pickUnseenFirst(matched, mcqLimit, 11);
    mcqs =
      officialPattern && primaryPicked.length < mcqLimit
        ? [...primaryPicked, ...pickUnseenFirst(others, mcqLimit - primaryPicked.length, 23)]
        : primaryPicked.length > 0
          ? primaryPicked
          : pickUnseenFirst(allMcqs, mcqLimit, 17);
  } else if (difficultyFilter === 'ncert' || difficultyFilter === 'vvi') {
    const primary = allMcqs.filter((m) => m._difficulty === difficultyFilter || m._source === difficultyFilter || m._source === 'expected2027');
    const secondary = allMcqs.filter((m) => !(m._difficulty === difficultyFilter || m._source === difficultyFilter || m._source === 'expected2027'));
    mcqs = [
      ...pickUnseenFirst(primary, mcqLimit, 11),
      ...pickUnseenFirst(secondary, Math.max(0, mcqLimit - primary.length), 23),
    ].slice(0, Math.min(mcqLimit, allMcqs.length));
  } else {
    mcqs = pickUnseenFirst(allMcqs, mcqLimit, 17);
  }
  recordSeenBatch(
    mcqScopeKey,
    mcqs.map((m) => m.id || (m.question || '').slice(0, 64)),
  );

  let shorts: SubjectiveItem[];
  let longs: SubjectiveItem[];
  if (hasTopicScope) {
    const shortSplit = prioritizeItemsByTopicScope(
      allShorts,
      (s) => `${s.question || ''} ${s.questionEn || ''} ${(s.answerPoints || []).join(' ')}`,
      (s) => s.chapterId,
      state.topicTaxonomy,
      subjectId,
      selectedTopicIds,
      selectedSubTopicIds,
    );
    const shortPrimary = pick(shortSplit.matched, shortLimit, 31);
    shorts =
      officialPattern && shortPrimary.length < shortLimit
        ? [...shortPrimary, ...pick(shortSplit.others, shortLimit - shortPrimary.length, 37)]
        : shortPrimary.length > 0
          ? shortPrimary
          : pick(allShorts, shortLimit, 31);

    const longSplit = prioritizeItemsByTopicScope(
      allLongs,
      (l) => `${l.question || ''} ${l.questionEn || ''} ${(l.answerPoints || []).join(' ')}`,
      (l) => l.chapterId,
      state.topicTaxonomy,
      subjectId,
      selectedTopicIds,
      selectedSubTopicIds,
    );
    const longPrimary = pick(longSplit.matched, longLimit, 47);
    longs =
      officialPattern && longPrimary.length < longLimit
        ? [...longPrimary, ...pick(longSplit.others, longLimit - longPrimary.length, 53)]
        : longPrimary.length > 0
          ? longPrimary
          : pick(allLongs, longLimit, 47);
  } else {
    shorts = pick(allShorts, shortLimit, 31);
    longs = pick(allLongs, longLimit, 47);
  }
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
  state.autoGradeFeedback = {};
  state.autoGradeDetails = {};
  state.webOcrPreviews = {};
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
  selectedTopicIds: string[] = [],
  selectedSubTopicIds: string[] = [],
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
    undefined,
    selectedTopicIds,
    selectedSubTopicIds,
  );
  launchSession(session);
}

function getPracticeSetsCatalog(): PracticeCatalogItem[] {
  if (state.practiceSetsCatalogCache) return state.practiceSetsCatalogCache;
  const subs = getVisibleSubjects();
  const catalog: PracticeCatalogItem[] = [];

  // 1. Official BSEB Model Sets (2018-2027) — filtered by active language subject
  state.modelPapers
    .filter((p) => isSubjectEnabled(p.subjectId))
    .forEach((p) => {
      catalog.push({
        id: p.id,
        category: 'models',
        categoryLabel: p.year === 2027 ? '2027 Official Board Setup' : 'Official BSEB Model Set',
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

  const sentupYears = [2027, 2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018];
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
      categoryLabel: '2027 High-Probability Board Set',
      subjectId: sub.id,
      subjectHindi: sub.nameHindi,
      year: 2027,
      title: isUr
        ? `بہار بورڈ 2027 متوقع گیس ماڈل پیپر — ${sub.nameHindi}`
        : `BSEB 2027 High-Probability Expected Set — ${sub.nameHindi} (${sub.nameEnglish})`,
      patternLabel: isUr
        ? `مکمل ${marks} نمبر (۳ گھنٹے ۱۵ منٹ): ${bp.mcqTotal} معروضی (${bp.mcqCap} حل) · ${bp.shortTotal} مختصر (${bp.shortCap} حل) · ${bp.longTotal} طویل (${bp.longCap} حل)`
        : `Exact ${marks} Marks · 3h 15m (195m): ${bp.mcqTotal} MCQs (Attempt ${bp.mcqCap}) · ${bp.shortTotal} Short (${bp.shortCap}) · ${bp.longTotal} Long (${bp.longCap})`,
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

    // 2. BSEB Sent-Up Exam & Compartment Papers (2018-2027) — Exact 70/100M full-length blueprint
    sentupYears.forEach((yr, idx) => {
      const isComp = yr !== 2027 && idx % 2 === 1;
      const kindLabel = yr === 2027 ? '2027 Sent-Up Setup Paper' : isComp ? 'Compartment Paper' : 'Sent-Up Exam Paper';
      const title = isUr
        ? `بہار بورڈ ${isComp ? 'کمپارٹمنٹل' : 'سینٹ اپ'} امتحان ${yr} — ${sub.nameHindi}`
        : `BSEB ${kindLabel} ${yr} — ${sub.nameHindi} (${sub.nameEnglish})`;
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

function getEffectiveCbtLang(subjectId: string): 'hi' | 'en' | 'both' {
  if (subjectId === 'urdu' || subjectId === 'hindi') return 'hi';
  if (subjectId === 'english') return 'en';
  if (state.cbtLangMode === 'auto') return useEnglishFor(subjectId) ? 'en' : 'hi';
  return state.cbtLangMode;
}

function isQuestionSaved(subjectId: string, kind: 'mcq' | 'short' | 'long', questionText: string): boolean {
  const key = questionBookmarkKey(subjectId, kind, questionText);
  return state.savedQuestions.some((q) => q.key === key);
}

function toggleSavedQuestion(item: SavedQuestionBookmark): void {
  const exists = state.savedQuestions.some((q) => q.key === item.key);
  if (exists) {
    state.savedQuestions = state.savedQuestions.filter((q) => q.key !== item.key);
  } else {
    state.savedQuestions.unshift(item);
  }
  saveSavedQuestions(state.savedQuestions);
}

function printTestSessionAsA4Paper(session: ActiveTestSession): void {
  const host = document.getElementById('printPaperHost');
  if (!host) return;
  const isUrdu = session.subjectId === 'urdu';
  const langMode = getEffectiveCbtLang(session.subjectId);
  const useEn = langMode === 'en';
  const showBoth = langMode === 'both';
  const enPrimary = useEnglishFor(session.subjectId);
  const labels = isUrdu ? ['الف', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
  const totalMarks = session.mcqChoiceCap + session.shortChoiceCap * 2 + session.longChoiceCap * 5;
  const durationLabel = session.durationMinutes === 195 ? '3 Hours 15 Minutes (195 Min)' : `${session.durationMinutes} Min`;

  const mcqHtml = session.mcqs
    .map((m, i) => {
      const qHi = m.question;
      const qEn = m.questionEn && m.questionEn !== qHi ? m.questionEn : '';
      const qMain = showBoth ? (enPrimary && qEn ? qEn : qHi) : resolveMcqQuestion(m, useEn);
      const qAlt = showBoth ? (enPrimary && qEn ? qHi : qEn) : '';
      const optsHi = m.options || [];
      const optsEn = m.optionsEn && m.optionsEn.length === 4 ? m.optionsEn : null;
      const optsMain = showBoth ? (enPrimary && optsEn ? optsEn : optsHi) : resolveMcqOptions(m, useEn);
      const optsAlt = showBoth ? (enPrimary && optsEn ? optsHi : optsEn) : null;
      return `
      <div style="padding:4px 0;border-bottom:0.5px dotted #CBD5E1;break-inside:avoid;">
        <div style="font-weight:700;">${isUrdu ? `سوال ${i + 1}. ` : `Q${i + 1}. `}${escMath(qMain)} ${
          m.year ? `<span style="font-size:0.84em;color:#475569;direction:ltr;unicode-bidi:embed;">[${esc(m.year)}]</span>` : ''
        }</div>
        ${qAlt && qAlt !== qMain ? `<div style="font-size:0.92em;color:#334155;margin-top:1px;">${escMath(qAlt)}</div>` : ''}
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 8px;margin-top:3px;font-weight:600;">
          ${optsMain
            .map(
              (o, oi) =>
                `<div><strong>(${labels[oi] || oi})</strong> ${escMath(o)}${optsAlt && optsAlt[oi] && optsAlt[oi] !== o ? ` <span style="color:#475569;font-weight:400;">/ ${escMath(optsAlt[oi])}</span>` : ''}</div>`,
            )
            .join('')}
        </div>
      </div>`;
    })
    .join('');

  const shortHtml = session.shortQuestions
    .map((s, i) => {
      const qHi = s.question;
      const qEn = s.questionEn && s.questionEn !== qHi ? s.questionEn : '';
      const qMain = showBoth ? (enPrimary && qEn ? qEn : qHi) : resolveSubjQuestion(s, useEn);
      const qAlt = showBoth ? (enPrimary && qEn ? qHi : qEn) : '';
      return `<div style="padding:5px 0;border-bottom:0.5px dotted #CBD5E1;break-inside:avoid;">
        <div style="font-weight:700;">${isUrdu ? `مختصر ${i + 1}. ` : `S${i + 1}. `}${escMath(qMain)} <span style="font-size:0.86em;color:#475569;">[2 Marks]</span></div>
        ${qAlt && qAlt !== qMain ? `<div style="font-size:0.92em;color:#334155;margin-top:1px;">${escMath(qAlt)}</div>` : ''}
      </div>`;
    })
    .join('');

  const longHtml = session.longQuestions
    .map((l, i) => {
      const qHi = l.question;
      const qEn = l.questionEn && l.questionEn !== qHi ? l.questionEn : '';
      const qMain = showBoth ? (enPrimary && qEn ? qEn : qHi) : resolveSubjQuestion(l, useEn);
      const qAlt = showBoth ? (enPrimary && qEn ? qHi : qEn) : '';
      return `<div style="padding:5px 0;border-bottom:0.5px dotted #CBD5E1;break-inside:avoid;">
        <div style="font-weight:700;">${isUrdu ? `طویل ${i + 1}. ` : `L${i + 1}. `}${esc(qMain)} <span style="font-size:0.86em;color:#475569;">[5 Marks]</span></div>
        ${qAlt && qAlt !== qMain ? `<div style="font-size:0.92em;color:#334155;margin-top:1px;">${esc(qAlt)}</div>` : ''}
      </div>`;
    })
    .join('');

  const ansKeyHtml = session.mcqs
    .map(
      (m, i) =>
        `<div style="border:0.5px solid #CBD5E1;padding:2px 4px;text-align:center;font-size:10px;"><strong>${i + 1}</strong>: ${labels[m.correctIndex] || labels[0]}</div>`,
    )
    .join('');

  const shortKeyHtml = session.shortQuestions
    .map((s, i) => {
      const pts = resolveSubjPoints(s, showBoth ? enPrimary : useEn);
      return `<div style="padding:3px 0;border-bottom:0.5px dotted #CBD5E1;break-inside:avoid;font-size:10.5px;"><strong>S${i + 1}.</strong> ${pts.map((p) => esc(p)).join(' • ')}</div>`;
    })
    .join('');

  const longKeyHtml = session.longQuestions
    .map((l, i) => {
      const pts = resolveSubjPoints(l, showBoth ? enPrimary : useEn);
      return `<div style="padding:3px 0;border-bottom:0.5px dotted #CBD5E1;break-inside:avoid;font-size:10.5px;"><strong>L${i + 1}.</strong> ${pts.map((p) => esc(p)).join(' • ')}</div>`;
    })
    .join('');

  host.innerHTML = `
    <div class="${isUrdu ? 'rtl-urdu' : ''}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''} style="background:#FFFFFF;color:#0F172A;font-size:${isUrdu ? '14px' : '11.2px'};line-height:${isUrdu ? '1.95' : '1.42'};">
      <div style="border:1.5px solid #0F172A;padding:8px 12px;text-align:center;margin-bottom:10px;">
        <div style="font-size:12.5px;font-weight:800;letter-spacing:0.4px;">BIHAR SCHOOL EXAMINATION BOARD (BSEB), PATNA — INTERMEDIATE CLASS 12</div>
        <div style="font-size:14.5px;font-weight:800;margin-top:3px;">${esc(session.title)}</div>
        <div style="display:flex;justify-content:space-between;font-size:10.8px;font-weight:700;border-top:1px solid #94A3B8;margin-top:6px;padding-top:5px;">
          <span>Subject: ${esc(session.subjectHindi)}</span>
          <span>Full Marks: ${totalMarks}</span>
          <span>Time: ${durationLabel}</span>
        </div>
        <div style="font-size:10px;color:#334155;margin-top:4px;border-top:0.5px dashed #CBD5E1;padding-top:4px;">
          ${
            isUrdu
              ? `ہدایات: حصہ الف میں ${session.mcqs.length} میں سے ${session.mcqChoiceCap} معروضی، حصہ ب میں ${session.shortQuestions.length} میں سے ${session.shortChoiceCap} مختصر اور حصہ ج میں ${session.longQuestions.length} میں سے ${session.longChoiceCap} طویل سوالات حل کریں۔`
              : `Instructions: Attempt any ${session.mcqChoiceCap} of ${session.mcqs.length} MCQs (1M each)${session.shortQuestions.length ? `, any ${session.shortChoiceCap} of ${session.shortQuestions.length} Short Qs (2M each)` : ''}${session.longQuestions.length ? `, and any ${session.longChoiceCap} of ${session.longQuestions.length} Long Qs (5M each)` : ''}.`
          }
        </div>
      </div>
      ${
        session.mcqs.length
          ? `<div style="font-weight:800;font-size:12px;background:#F1F5F9;border:1px solid #CBD5E1;padding:4px 8px;margin:8px 0 6px;">${
              isUrdu
                ? `حصہ الف — معروضی سوالات (کل ${session.mcqs.length} میں سے ${session.mcqChoiceCap} حل کریں)`
                : `Section A — Objective MCQs (Attempt any ${session.mcqChoiceCap} out of ${session.mcqs.length} · 1 Mark each)`
            }</div><div style="column-count:${isUrdu ? '1' : '2'};column-gap:6mm;">${mcqHtml}</div>`
          : ''
      }
      ${
        session.shortQuestions.length
          ? `<div style="font-weight:800;font-size:12px;background:#F1F5F9;border:1px solid #CBD5E1;padding:4px 8px;margin:10px 0 6px;break-after:avoid;">${
              isUrdu
                ? `حصہ ب — مختصر سوالات (۲ نمبر — ${session.shortChoiceCap} حل کریں)`
                : `Section B — Short Answer Questions (Attempt any ${session.shortChoiceCap} out of ${session.shortQuestions.length} · 2 Marks each)`
            }</div>${shortHtml}`
          : ''
      }
      ${
        session.longQuestions.length
          ? `<div style="font-weight:800;font-size:12px;background:#F1F5F9;border:1px solid #CBD5E1;padding:4px 8px;margin:10px 0 6px;break-after:avoid;">${
              isUrdu
                ? `حصہ ج — طویل سوالات (۵ نمبر — ${session.longChoiceCap} حل کریں)`
                : `Section C — Long Answer Questions (Attempt any ${session.longChoiceCap} out of ${session.longQuestions.length} · 5 Marks each)`
            }</div>${longHtml}`
          : ''
      }
      <div style="page-break-before:always;break-before:page;padding-top:4px;">
        <div style="border:1.5px solid #0F172A;padding:6px 10px;text-align:center;font-weight:800;font-size:12.5px;margin-bottom:8px;">
          ${isUrdu ? 'آفیشل جوابی کلید اور ماڈل نکات (Answer Key &amp; Marking Scheme)' : 'OFFICIAL ANSWER KEY &amp; MODEL MARKING SCHEME'} — ${esc(session.title)}
        </div>
        ${
          session.mcqs.length
            ? `<div style="font-weight:800;font-size:11.5px;margin-bottom:5px;">${isUrdu ? 'حصہ الف — OMR جوابی کلید:' : 'Section A — Objective OMR Answer Key:'}</div>
               <div style="display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:3px;direction:ltr;margin-bottom:10px;">${ansKeyHtml}</div>`
            : ''
        }
        ${session.shortQuestions.length ? `<div style="font-weight:800;font-size:11.5px;margin:8px 0 4px;">${isUrdu ? 'حصہ ب — مختصر ماڈل نکات:' : 'Section B — 2-Mark Key Points:'}</div>${shortKeyHtml}` : ''}
        ${session.longQuestions.length ? `<div style="font-weight:800;font-size:11.5px;margin:8px 0 4px;">${isUrdu ? 'حصہ ج — طویل ماڈل نکات:' : 'Section C — 5-Mark Step-Wise Points:'}</div>${longKeyHtml}` : ''}
      </div>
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

function evaluateSingleSubjectiveQuestion(
  t: ActiveTestSession,
  kind: 'short' | 'long',
  idx: number,
  useEnSubj: boolean,
  autoRouteWeak: boolean,
  respectManualScore = false,
): {
  graded: SubjectiveRubricResult;
  subTopic: ReturnType<typeof resolveQuestionSubTopic>;
  weakTagged: boolean;
} | null {
  const q = kind === 'short' ? t.shortQuestions[idx] : t.longQuestions[idx];
  if (!q) return null;
  const maxMarks = kind === 'short' ? 2 : 5;
  const cbId = `${kind}_${idx}`;
  const draft = ((kind === 'short' ? t.shortDrafts[idx] : t.longDrafts[idx]) || '').trim();
  const pts = resolveSubjPoints(q, useEnSubj);
  const qText = resolveSubjQuestion(q, useEnSubj);
  const graded = autoGradeSubjectiveAnswer(draft, pts, maxMarks, qText);
  const cid = q.chapterId || 1;
  const subTopic = resolveQuestionSubTopic(t.subjectId, cid, `${q.question} ${q.questionEn || ''}`, useEnSubj);

  const smallAiReady =
    state.settings.subjectiveEvaluator === 'small_ai' && state.aiModelState === 'SMALL_MODEL_ACTIVE';
  const engineLabel = smallAiReady ? 'Small On-Device AI' : 'On-Device NCERT Rubric';

  const scoresMap = kind === 'short' ? t.shortScores : t.longScores;
  const revealedMap = kind === 'short' ? t.shortRevealed : t.longRevealed;
  const cap = kind === 'short' ? t.shortChoiceCap : t.longChoiceCap;
  const shouldAssignScore =
    !respectManualScore || scoresMap[idx] === undefined;
  if (shouldAssignScore && draft.length > 0) {
    if (t.submitted || scoresMap[idx] !== undefined || Object.keys(scoresMap).length < cap) {
      scoresMap[idx] = graded.score;
    }
  }
  revealedMap[idx] = true;

  const effectiveScore = typeof scoresMap[idx] === 'number' ? scoresMap[idx] : graded.score;
  const effectivePct = Math.round((effectiveScore / maxMarks) * 100);
  const weakTagged = draft.length > 0 && effectivePct < 60;

  state.autoGradeDetails[cbId] = {
    ...graded,
    score: effectiveScore,
    percentage: effectivePct,
    engine: engineLabel,
    subTopicLabel: subTopic.subTopicLabel,
    weakTagged,
  };
  state.autoGradeFeedback[cbId] = `[${engineLabel}] ${effectiveScore}/${maxMarks} (${effectivePct}%) · ${graded.feedback}`;

  if (autoRouteWeak && draft.length > 0) {
    const subjMistakeId = `subj_${kind}_${t.subjectId}_${cid}_${hashStr(q.question.slice(0, 80))}`;
    if (effectivePct < 60) {
      recordTopicAttempt(t.subjectId, cid, subTopic.subTopicLabel, false, {
        ...subTopic,
        lastSource: kind,
      });
      recordSubjectiveMistake(t.subjectId, cid, q, kind, { ...graded, score: effectiveScore, percentage: effectivePct }, subTopic);
    } else {
      recordTopicAttempt(t.subjectId, cid, subTopic.subTopicLabel, true, {
        ...subTopic,
        lastSource: kind,
      });
      clearQuickRevMistake(subjMistakeId);
    }
  }

  // Trigger optional native Small On-Device AI refinement when downloaded & enabled
  if (smallAiReady && draft.length > 0) {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.evaluateSubjectiveAnswer === 'function') {
      try {
        bridge.evaluateSubjectiveAnswer(cbId, qText, draft, JSON.stringify(pts), maxMarks);
      } catch {
        // Keep fast offline NCERT rubric score
      }
    }
  }

  return { graded: { ...graded, score: effectiveScore, percentage: effectivePct }, subTopic, weakTagged };
}

function renderAutoGradeCardHtml(cbId: string): string {
  const det = state.autoGradeDetails[cbId];
  if (!det) {
    const fb = state.autoGradeFeedback[cbId];
    return fb ? `<div class="auto-grade-feedback" style="direction:ltr;">✨ ${esc(fb)}</div>` : '';
  }
  const pct = det.percentage;
  const scoreTone = pct >= 80 ? 'var(--ok)' : pct >= 60 ? 'var(--brand-dark)' : 'var(--danger)';
  const dims = det.breakdown;
  return `
    <div class="rubric-eval-card" style="direction:ltr;">
      <div class="rubric-eval-head">
        <span style="font-weight:900;color:${scoreTone};">✨ ${ui('Auto-Graded', 'स्वतः अंक')}: ${det.score}/${det.maxMarks} (${pct}%)</span>
        <span class="rubric-engine-tag">${esc(det.engine)}</span>
        ${det.weakTagged ? `<span class="rubric-weak-tag">⚠ ${ui('Weak Topic (<60%) · Added to Mistake Book', 'कमज़ोर टॉपिक (<60%) · मिस्टेक बुक में जुड़ा')}</span>` : ''}
      </div>
      <div class="rubric-eval-sub">${esc(det.feedback)}${det.subTopicLabel ? ` · 🎯 ${esc(det.subTopicLabel)}` : ''}</div>
      <div class="rubric-dim-row">
        <span class="rubric-dim-chip ${dims.concepts ? 'hit' : ''}">${dims.concepts ? '✓' : '○'} ${ui('Key Concepts', 'मुख्य अवधारणा')}</span>
        <span class="rubric-dim-chip ${dims.definitions ? 'hit' : ''}">${dims.definitions ? '✓' : '○'} ${ui('Definitions', 'परिभाषा')}</span>
        <span class="rubric-dim-chip ${dims.equationsUnits ? 'hit' : ''}">${dims.equationsUnits ? '✓' : '○'} ${ui('Equations/Units', 'सूत्र/मात्रक')}</span>
        <span class="rubric-dim-chip ${dims.diagramsExamples ? 'hit' : ''}">${dims.diagramsExamples ? '✓' : '○'} ${ui('Diagrams/Examples', 'आरेख/उदाहरण')}</span>
      </div>
      ${
        det.missedPoints.length > 0
          ? `<div class="rubric-missed-box">
               <div class="rubric-missed-title">✗ ${ui('Missed NCERT Marking Points:', 'छूटे हुए NCERT अंकन बिंदु:')}</div>
               <ul>${det.missedPoints.slice(0, 4).map((mp) => `<li>${escMath(mp)}</li>`).join('')}</ul>
             </div>`
          : `<div style="font-size:11.4px;font-weight:700;color:var(--ok);margin-top:4px;">✓ ${ui('All key NCERT marking points covered!', 'सभी प्रमुख NCERT अंकन बिंदु शामिल हैं!')}</div>`
      }
    </div>
  `;
}

function triggerWebImageOcrFallback(cbId: string): void {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.setAttribute('capture', 'environment');
  input.style.display = 'none';
  document.body.appendChild(input);

  const cleanup = () => {
    try {
      input.remove();
    } catch {
      // ignore
    }
  };

  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    cleanup();
    if (!file) return;

    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });

    if (dataUrl) {
      state.webOcrPreviews[cbId] = dataUrl;
    }

    let extracted = '';
    try {
      const winAny = window as unknown as {
        TextDetector?: new () => { detect: (img: ImageBitmap) => Promise<Array<{ rawValue?: string }>> };
      };
      if (typeof winAny.TextDetector === 'function' && typeof createImageBitmap === 'function') {
        const bitmap = await createImageBitmap(file);
        const detector = new winAny.TextDetector();
        const blocks = await detector.detect(bitmap);
        extracted = blocks
          .map((b) => String(b.rawValue || '').trim())
          .filter(Boolean)
          .join('\n')
          .trim();
        bitmap.close?.();
      }
    } catch {
      extracted = '';
    }

    const t = state.activeTest;
    if (t && (cbId.startsWith('short_') || cbId.startsWith('long_'))) {
      const kind: 'short' | 'long' = cbId.startsWith('short_') ? 'short' : 'long';
      const idx = Number(cbId.slice(kind === 'short' ? 6 : 5));
      const useEnSubj = getEffectiveCbtLang(t.subjectId) === 'en';
      if (extracted) {
        if (kind === 'short') {
          t.shortDrafts[idx] = t.shortDrafts[idx] ? `${t.shortDrafts[idx]}\n${extracted}` : extracted;
        } else {
          t.longDrafts[idx] = t.longDrafts[idx] ? `${t.longDrafts[idx]}\n${extracted}` : extracted;
        }
        evaluateSingleSubjectiveQuestion(t, kind, idx, useEnSubj, false, false);
        state.analytics.resumableTest = t;
        persistAnalytics();
      } else {
        state.autoGradeFeedback[cbId] = ui(
          'Handwritten photo attached! Browser preview lacks ML Kit OCR — transcribe key lines into the box above and tap Auto-Grade (Android APK runs full Hindi+English ML Kit OCR automatically).',
          'हस्तलिखित उत्तर फ़ोटो संलग्न हो गई! ब्राउज़र में ML Kit OCR उपलब्ध नहीं है — ऊपर मुख्य बिंदु लिखकर स्वतः मूल्यांकन दबाएँ (Android ऐप में हिंदी+English ML Kit OCR स्वतः चलता है)।',
        );
      }
      renderApp();
    }
  });

  input.click();
}

function submitActiveTest(): void {
  const t = state.activeTest;
  if (!t || t.submitted) return;
  stopCbtTimer();
  t.submitted = true;

  const useEnSubj = getEffectiveCbtLang(t.subjectId) === 'en';
  const mcqEval = evaluateBsebChoiceRule(t.mcqAnswers, t.mcqChoiceCap);
  let mcqCorrect = 0;
  let mistakesAddedCount = 0;
  const chDelta: Record<
    string,
    { subjectId: string; subjectHindi: string; chapterId: number; chapterTitle: string; correct: number; total: number }
  > = {};
  const weakSubTopics: NonNullable<TestResultSummary['weakSubTopics']> = [];
  const seenWeakKeys = new Set<string>();

  const pushWeakSubTopic = (
    cid: number,
    subTopic: ReturnType<typeof resolveQuestionSubTopic>,
    source: 'mcq' | 'short' | 'long',
    scoreText: string,
  ) => {
    const wk = `${cid}::${subTopic.subTopicCode}::${source}`;
    if (seenWeakKeys.has(wk)) return;
    seenWeakKeys.add(wk);
    weakSubTopics.push({
      subjectId: t.subjectId,
      chapterId: cid,
      unitLabel: subTopic.unitLabel,
      subTopicCode: subTopic.subTopicCode,
      subTopicLabel: subTopic.subTopicLabel,
      source,
      scoreText,
    });
  };

  t.mcqs.forEach((m, idx) => {
    const picked = t.mcqAnswers[idx];
    if (picked !== undefined) {
      const ok = picked === m.correctIndex;
      const isCountedByOmr = mcqEval.countedSet.has(idx);
      if (isCountedByOmr && ok) mcqCorrect++;
      const cid = m.chapterId || 1;
      const subTopic = resolveQuestionSubTopic(
        t.subjectId,
        cid,
        `${m.question} ${m.questionEn || ''}`,
        useEnSubj,
      );
      recordTopicAttempt(t.subjectId, cid, subTopic.subTopicLabel, ok, {
        ...subTopic,
        lastSource: 'mcq',
      });
      if (!ok) {
        recordQuickRevMistake(t.subjectId, cid, m, subTopic);
        mistakesAddedCount++;
        pushWeakSubTopic(cid, subTopic, 'mcq', '0/1 MCQ');
      } else {
        clearQuickRevMistake(`${t.subjectId}_${cid}_${hashStr(m.question.slice(0, 80))}`);
      }
      const key = `${t.subjectId}_${cid}`;
      if (!chDelta[key]) {
        chDelta[key] = {
          subjectId: t.subjectId,
          subjectHindi: t.subjectHindi,
          chapterId: cid,
          chapterTitle: m.chapterTitle || subTopic.chapterTitle || `Chapter ${cid}`,
          correct: 0,
          total: 0,
        };
      }
      chDelta[key].total += 1;
      if (ok) chDelta[key].correct += 1;
    }
  });

  // Automatically evaluate all written/scanned 2-Mark subjective answers (zero manual self-marking required!)
  t.shortQuestions.forEach((s, idx) => {
    const draft = (t.shortDrafts[idx] || '').trim();
    if (draft.length > 0) {
      const res = evaluateSingleSubjectiveQuestion(t, 'short', idx, useEnSubj, true, false);
      if (res) {
        const cid = s.chapterId || 1;
        const key = `${t.subjectId}_${cid}`;
        if (!chDelta[key]) {
          chDelta[key] = {
            subjectId: t.subjectId,
            subjectHindi: t.subjectHindi,
            chapterId: cid,
            chapterTitle: s.chapterTitle || res.subTopic.chapterTitle || `Chapter ${cid}`,
            correct: 0,
            total: 0,
          };
        }
        chDelta[key].total += 1;
        if (res.graded.percentage >= 60) {
          chDelta[key].correct += 1;
        } else {
          mistakesAddedCount++;
          pushWeakSubTopic(cid, res.subTopic, 'short', `${res.graded.score}/2 (${res.graded.percentage}%)`);
        }
      }
    }
  });
  const shortEval = evaluateBsebChoiceRule(t.shortScores, t.shortChoiceCap);
  let shortEarned = 0;
  shortEval.countedSet.forEach((idx) => {
    shortEarned += Number(t.shortScores[idx] || 0);
  });

  // Automatically evaluate all written/scanned 5-Mark subjective answers (zero manual self-marking required!)
  t.longQuestions.forEach((l, idx) => {
    const draft = (t.longDrafts[idx] || '').trim();
    if (draft.length > 0) {
      const res = evaluateSingleSubjectiveQuestion(t, 'long', idx, useEnSubj, true, false);
      if (res) {
        const cid = l.chapterId || 1;
        const key = `${t.subjectId}_${cid}`;
        if (!chDelta[key]) {
          chDelta[key] = {
            subjectId: t.subjectId,
            subjectHindi: t.subjectHindi,
            chapterId: cid,
            chapterTitle: l.chapterTitle || res.subTopic.chapterTitle || `Chapter ${cid}`,
            correct: 0,
            total: 0,
          };
        }
        chDelta[key].total += 1;
        if (res.graded.percentage >= 60) {
          chDelta[key].correct += 1;
        } else {
          mistakesAddedCount++;
          pushWeakSubTopic(cid, res.subTopic, 'long', `${res.graded.score}/5 (${res.graded.percentage}%)`);
        }
      }
    }
  });
  const longEval = evaluateBsebChoiceRule(t.longScores, t.longChoiceCap);
  let longEarned = 0;
  longEval.countedSet.forEach((idx) => {
    longEarned += Number(t.longScores[idx] || 0);
  });

  recordTodayStudyActivity();
  const todayKey = getLocalDateKey();
  if (!state.quickRev.dailyProgress || state.quickRev.dailyProgress.date !== todayKey) {
    state.quickRev.dailyProgress = { date: todayKey, chaptersDone: [], cardsReviewed: 0, testsDone: 0 };
  }
  state.quickRev.dailyProgress.testsDone += 1;
  saveQuickRevState(state.quickRev);

  const mcqMax = Math.min(t.mcqChoiceCap, t.mcqs.length);
  const shortMax = Math.min(t.shortChoiceCap, t.shortQuestions.length) * 2;
  const longMax = Math.min(t.longChoiceCap, t.longQuestions.length) * 5;
  const totalEarned = mcqCorrect + shortEarned + longEarned;
  const totalMax = Math.max(1, mcqMax + shortMax + longMax);
  const pct = Math.round((totalEarned / totalMax) * 100);

  t.resultSummary = {
    mcqEarned: mcqCorrect,
    mcqMax,
    mcqAttempted: mcqEval.attemptedCount,
    mcqIgnoredExtra: mcqEval.excessCount,
    shortEarned,
    shortMax,
    shortIgnoredExtra: shortEval.excessCount,
    longEarned,
    longMax,
    longIgnoredExtra: longEval.excessCount,
    totalEarned,
    totalMax,
    percentage: pct,
    chapterBreakdown: Object.values(chDelta),
    weakSubTopics,
    mistakesAddedCount,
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
    questionsAttempted: mcqEval.countedCount + shortEval.countedCount + longEval.countedCount,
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
  triggerCompletionPop(ui(`Auto-Graded · ${pct}%`, `स्वतः मूल्यांकन पूर्ण · ${pct}%`));
  renderApp();
}

function getSubjectChapterProgress(sub: SubjectSummary): {
  completedCount: number;
  totalChapters: number;
  pct: number;
  avgAccuracy: number;
  byChapter: Record<number, { correct: number; total: number; pct: number }>;
} {
  const totalChapters = Math.max(1, sub.chapterSummaries.length);
  const byChapter: Record<number, { correct: number; total: number; pct: number }> = {};
  let sumCorrect = 0;
  let sumTotal = 0;

  Object.values(state.analytics.chapterStats || {}).forEach((st) => {
    if (st.subjectId === sub.id && st.total > 0) {
      const chPct = Math.round((st.correct / Math.max(1, st.total)) * 100);
      byChapter[st.chapterId] = { correct: st.correct, total: st.total, pct: chPct };
      sumCorrect += st.correct;
      sumTotal += st.total;
    }
  });

  const completedCount = sub.chapterSummaries.filter((c) => Boolean(byChapter[c.id])).length;
  const pct = Math.min(100, Math.round((completedCount / totalChapters) * 100));
  const avgAccuracy = sumTotal > 0 ? Math.round((sumCorrect / sumTotal) * 100) : 0;
  return { completedCount, totalChapters, pct, avgAccuracy, byChapter };
}

function renderTestsTabHtml(): string {
  if (state.activeTest) return renderLiveCbtHtml(state.activeTest);

  const subs = getVisibleSubjects();
  const catalog = getPracticeSetsCatalog();

  // LEVEL 1: SUBJECT-FIRST LANDING (Mirroring Notes Hierarchy — Zero top dropdowns!)
  if (!state.testHubSubjectId || !isSubjectEnabled(state.testHubSubjectId)) {
    const savedTotal = state.savedQuestions.filter((q) => isSubjectEnabled(q.subjectId)).length;
    return `
      <div class="portal-wrap">
        <div class="subhdr-sticky">
          <div class="subhdr-title-wrap">
            <div class="subhdr-title">📝 ${ui('Live Test & 2027 Exam Sets', 'लाइव टेस्ट व 2027 परीक्षा सेट')}</div>
            <div class="subhdr-sub">${ui('Select a Subject to start', 'शुरू करने के लिए विषय चुनें')}</div>
          </div>
        </div>

        <div class="test-sub-grid">
          ${subs
            .map((sub) => {
              const isUr = sub.id === 'urdu';
              const bp = getBoardBlueprint(sub.id);
              const subSetsCount = catalog.filter((c) => c.subjectId === sub.id).length;
              const subSavedCount = state.savedQuestions.filter((q) => q.subjectId === sub.id).length;
              const prog = getSubjectChapterProgress(sub);
              const displayTitle = isUr
                ? formatSubjectDisplayName(sub)
                : `${sub.nameHindi} (${sub.nameEnglish})`;
              return `
                <button type="button" class="test-sub-card" data-open-test-sub="${esc(sub.id)}">
                  <div class="test-sub-title">${esc(displayTitle)}</div>
                  <div class="test-sub-blueprint">${bp.totalMarks} ${ui('Marks', 'अंक')} · 3h 15m · ${bp.mcqTotal}→${bp.mcqCap} MCQ · ${bp.shortTotal}→${bp.shortCap} (2M) · ${bp.longTotal}→${bp.longCap} (5M)</div>
                  <div class="test-sub-meta">
                    ${sub.units.length} ${ui('Units', 'इकाइयाँ')} · ${sub.chapterSummaries.length} ${ui('Chapters', 'अध्याय')} · ${subSetsCount} ${ui('Offline Sets', 'ऑफ़लाइन सेट')}${subSavedCount ? ` · ★ ${subSavedCount} ${ui('Saved', 'सहेजे')}` : ''}
                  </div>
                  <div class="sub-progress-wrap" aria-label="${prog.completedCount} of ${prog.totalChapters} chapters tested">
                    <div class="sub-progress-head">
                      <span>${ui('Chapter Progress', 'अध्याय प्रगति')}: ${prog.completedCount} / ${prog.totalChapters} ${ui('Tested', 'पूर्ण')}${prog.avgAccuracy > 0 ? ` · ${prog.avgAccuracy}% ${ui('Acc', 'सटीकता')}` : ''}</span>
                      <span class="sub-progress-pct">${prog.pct}%</span>
                    </div>
                    <div class="sub-progress-track">
                      <div class="sub-progress-fill ${prog.pct >= 100 ? 'complete' : ''}" style="width:${prog.pct}%;"></div>
                    </div>
                  </div>
                </button>
              `;
            })
            .join('')}
        </div>

        ${
          savedTotal > 0
            ? `
          <div class="panel-card" style="margin-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div>
              <div style="font-size:13.6px;font-weight:800;color:var(--ink);">★ ${ui('Saved Questions for Revision', 'रिवीज़न के लिए सहेजे गए प्रश्न')} (${savedTotal})</div>
              <div style="font-size:11.8px;color:var(--muted);">${ui('Offline bookmarked MCQs, 2M & 5M questions from your tests', 'आपके टेस्ट से ऑफ़लाइन सहेजे गए MCQ, 2M व 5M प्रश्न')}</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btnPracticeAllSaved">▶ ${ui('Practice Saved Questions', 'सहेजे प्रश्नों का टेस्ट दें')}</button>
          </div>
        `
            : ''
        }
      </div>
    `;
  }

  // LEVEL 2: PROGRESSIVE SUBJECT TEST HUB (Subject → Unit → Multi-Chapter → Mode)
  const sub = subs.find((s) => s.id === state.testHubSubjectId) || subs[0];
  const isUr = sub.id === 'urdu';
  const useEn = useEnglishFor(sub.id);
  const bp = getBoardBlueprint(sub.id);
  const prog = getSubjectChapterProgress(sub);
  const subCatalog = catalog.filter((c) => c.subjectId === sub.id);
  const subSaved = state.savedQuestions.filter((q) => q.subjectId === sub.id);
  const selectedChCount = state.testHubSelectedChapters.size;
  const testTopicBadges = getSelectedTopicBadges(
    state.topicTaxonomy,
    sub.id,
    state.testHubSelectedTopicIds,
    state.testHubSelectedSubTopicIds,
    useEn,
  );
  const testHierarchyCounts = countSelectedHierarchy(
    sub.units,
    state.testHubSelectedChapters,
    state.testHubSelectedTopicIds,
    state.testHubSelectedSubTopicIds,
  );
  const scopeLabel =
    selectedChCount === 0 && testTopicBadges.length === 0
      ? ui(`Full Syllabus (${sub.chapterSummaries.length} Chapters)`, `पूर्ण पाठ्यक्रम (${sub.chapterSummaries.length} अध्याय)`)
      : [
          selectedChCount > 0 ? ui(`${selectedChCount} Ch`, `${selectedChCount} अध्याय`) : '',
          testHierarchyCounts.topicsCount > 0 ? ui(`${testHierarchyCounts.topicsCount} Topics`, `${testHierarchyCounts.topicsCount} टॉपिक`) : '',
          testHierarchyCounts.subTopicsCount > 0 ? ui(`${testHierarchyCounts.subTopicsCount} Sub-Topics`, `${testHierarchyCounts.subTopicsCount} उप-टॉपिक`) : '',
        ]
          .filter(Boolean)
          .join(' · ');

  const subTabs: Array<{ id: typeof state.testHubSubTab; label: string }> = [
    { id: 'setup2027', label: ui('2027 Board Setup', '2027 बोर्ड सेटअप') },
    { id: 'models', label: ui('Official Models (2018–2027)', 'मॉडल पेपर (2018–2027)') },
    { id: 'sentup', label: ui('Sent-Up Papers', 'सेंट-अप पेपर') },
    { id: 'ncert', label: ui('NCERT Master', 'NCERT मास्टर') },
    { id: 'vvi', label: ui('VVI & Rapid', 'VVI व रैपिड') },
    { id: 'saved', label: `★ ${ui('Saved', 'सहेजे')} (${subSaved.length})` },
  ];

  let listHtml = '';
  if (state.testHubSubTab === 'saved') {
    if (subSaved.length === 0) {
      listHtml = `
        <div class="panel-card" style="text-align:center;color:var(--muted);font-size:12.6px;">
          ${ui('No questions bookmarked in this subject yet. Tap "Save" on any question during a test to collect it here offline.', 'इस विषय में अभी कोई प्रश्न सहेजा नहीं गया है। किसी भी टेस्ट के दौरान "Save" टैप करें।')}
        </div>
      `;
    } else {
      listHtml = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
          <span style="font-size:12px;color:var(--muted);font-weight:700;">${subSaved.length} ${ui('Bookmarked Questions Offline', 'ऑफ़लाइन सहेजे प्रश्न')}</span>
          <button type="button" class="btn btn-primary btn-sm" id="btnPracticeSubSaved">▶ ${ui('Start Revision Quiz from Saved', 'सहेजे प्रश्नों का अभ्यास शुरू करें')}</button>
        </div>
        ${subSaved
          .map((sq) => {
            const qText = useEn && sq.questionEn ? sq.questionEn : sq.question;
            const kindLbl = sq.kind === 'mcq' ? 'MCQ (1M)' : sq.kind === 'short' ? 'Short (2M)' : 'Long (5M)';
            return `
              <div class="q-card ${isUr ? 'rtl-urdu' : ''}" ${isUr ? 'dir="rtl" lang="ur"' : ''}>
                <div class="q-card-top">
                  <div>
                    <div style="font-size:11.2px;color:var(--brand-dark);font-weight:800;">${kindLbl} · Ch ${sq.chapterId}${sq.year ? ` · ${esc(sq.year)}` : ''}</div>
                    <div style="font-weight:700;font-size:13.2px;margin-top:3px;">${esc(qText)}</div>
                  </div>
                  <button type="button" class="btn btn-sm" data-remove-saved-q="${esc(sq.key)}">✕</button>
                </div>
                ${
                  sq.kind === 'mcq' && sq.options && sq.correctIndex !== undefined
                    ? `<div class="explain-box" style="margin-top:7px;"><strong>${ui('Answer:', 'उत्तर:')}</strong> ${esc((useEn && sq.optionsEn?.[sq.correctIndex]) || sq.options[sq.correctIndex] || '')}${(useEn ? sq.explanationEn : sq.explanation) ? ` — ${esc(useEn ? sq.explanationEn : sq.explanation)}` : ''}</div>`
                    : (sq.answerPoints || []).length
                      ? `<div class="explain-box" style="margin-top:7px;">${((useEn && sq.answerPointsEn?.length ? sq.answerPointsEn : sq.answerPoints) || []).map((pt) => `<div>• ${esc(pt)}</div>`).join('')}</div>`
                      : ''
                }
              </div>
            `;
          })
          .join('')}
      `;
    }
  } else {
    const filteredSets = subCatalog.filter((item) => {
      if (state.testHubSubTab === 'setup2027') return item.year === 2027;
      return item.category === state.testHubSubTab;
    });
    const bestScoreForTitle = (titleStr: string): number | null => {
      const needle = titleStr.toLowerCase().slice(0, 28);
      const matches = (state.analytics.history || []).filter(
        (h) => h.subjectId === sub.id && (h.title || '').toLowerCase().includes(needle),
      );
      if (!matches.length) return null;
      return Math.max(...matches.map((m) => Number(m.percentage || 0)));
    };
    listHtml = `
      <div class="paper-grid">
        ${filteredSets
          .map((p) => {
            const bestPct = bestScoreForTitle(p.title);
            return `
              <div class="paper-card ${isUr ? 'rtl-urdu' : ''}" ${isUr ? 'dir="rtl" lang="ur"' : ''}>
                <div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                    <div class="paper-year" style="font-size:11.2px;font-weight:800;color:var(--brand);">${esc(p.categoryLabel)} · ${p.year} · ${p.totalMarks}M · ${p.durationMinutes === 195 ? '3h 15m' : `${p.durationMinutes}m`}</div>
                    ${bestPct !== null ? `<span class="best-score-badge">🏆 ${ui('Best', 'सर्वश्रेष्ठ')} ${bestPct}%</span>` : ''}
                  </div>
                  <div class="paper-card-title" style="margin-top:4px;">${esc(p.title)}</div>
                  <div class="paper-card-pattern" style="margin-top:4px;">${esc(p.patternLabel)}</div>
                  ${p.predictedTopics.length ? `<div style="font-size:11.4px;color:var(--muted);margin-top:6px;"><strong>${isUr ? 'اہم عنوانات:' : ui('Focus:', 'मुख्य विषय:')}</strong> ${esc(p.predictedTopics.join(' · '))}</div>` : ''}
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-top:8px;">
                  <span style="font-size:11.2px;color:var(--muted);font-variant-numeric:tabular-nums;">${p.mcqCount} MCQs${p.shortCount ? ` · ${p.shortCount} (2M)` : ''}${p.longCount ? ` · ${p.longCount} (5M)` : ''}</span>
                  <div style="display:flex;gap:6px;direction:ltr;">
                    <button type="button" class="btn btn-sm" data-print-catalog="${esc(p.id)}">📄 ${ui('Print A4', 'प्रिंट A4')}</button>
                    <button type="button" class="btn btn-primary btn-sm" data-start-catalog="${esc(p.id)}">${isUr ? '▶ شروع کریں' : `▶ ${ui('Start Test', 'टेस्ट शुरू करें')}`}</button>
                  </div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  // Compute live available + unseen MCQ counts for the exact selected Unit/Chapter/Topic/Sub-Topic scope
  const loadedSubFull = state.subjectCache.get(sub.id);
  const loadedExtra = state.practiceExtraBank[sub.id];
  let liveAvailCount = 0;
  let liveUnseenCount = 0;
  const scopeChSet = state.testHubSelectedChapters;
  const hasHubTopicScope =
    state.testHubSelectedTopicIds.size > 0 || state.testHubSelectedSubTopicIds.size > 0;
  const seenKey = `mcq_${sub.id}`;
  if (loadedSubFull || loadedExtra) {
    const uniqKeys = new Set<string>();
    const scopedPool: McqItem[] = [];
    const pushCandidate = (m: McqItem, fallbackCid?: number) => {
      const k = (m.question || '').trim().toLowerCase().slice(0, 80);
      if (!k || uniqKeys.has(k)) return;
      uniqKeys.add(k);
      scopedPool.push(m.chapterId ? m : { ...m, chapterId: fallbackCid });
    };
    (loadedExtra?.mcqs || []).forEach((m) => {
      if (scopeChSet.size === 0 || (m.chapterId && scopeChSet.has(m.chapterId))) pushCandidate(m, m.chapterId);
    });
    (loadedSubFull?.chapters || []).forEach((ch) => {
      if (scopeChSet.size === 0 || scopeChSet.has(ch.id)) {
        (ch.mcqs || []).forEach((m) => pushCandidate(m, ch.id));
        (ch.expected2027?.mcqs || []).forEach((m) => pushCandidate(m, ch.id));
      }
    });
    const effectivePool = hasHubTopicScope
      ? prioritizeItemsByTopicScope(
          scopedPool,
          (m) => `${m.question || ''} ${m.questionEn || ''} ${(m.options || []).join(' ')} ${m.explanation || ''}`,
          (m) => m.chapterId,
          state.topicTaxonomy,
          sub.id,
          state.testHubSelectedTopicIds,
          state.testHubSelectedSubTopicIds,
        ).matched
      : scopedPool;
    liveAvailCount = effectivePool.length;
    liveUnseenCount = effectivePool.filter((m) => {
      const idKey = m.id || (m.question || '').slice(0, 64);
      return getSeenTimestamp(seenKey, idKey) === 0;
    }).length;
  } else {
    liveAvailCount = (scopeChSet.size > 0 ? scopeChSet.size : sub.chapterSummaries.length) * 18;
    liveUnseenCount = liveAvailCount;
  }

  const hubTreeStates = computeTreeSelectionStates(
    state.topicTaxonomy,
    sub.id,
    sub.units,
    state.testHubSelectedChapters,
    state.testHubSelectedTopicIds,
    state.testHubSelectedSubTopicIds,
  );

  const subBoardHistory = (state.analytics.history || []).filter((h) => h.subjectId === sub.id);
  const subBestPct = subBoardHistory.length > 0 ? Math.max(...subBoardHistory.map((h) => Number(h.percentage || 0))) : null;
  const resumableForSub =
    state.analytics.resumableTest &&
    !state.analytics.resumableTest.submitted &&
    state.analytics.resumableTest.subjectId === sub.id
      ? state.analytics.resumableTest
      : null;

  const isFullScope = selectedChCount === 0 && testTopicBadges.length === 0;
  const activePreset = state.testBuilderPreset || '';

  return `
    <div class="portal-wrap">
      <!-- Clean Single-Row Subject Header -->
      <div class="test-hub-compact-hdr">
        <button type="button" class="th-back-btn" id="btnTestBackSubjects" aria-label="${ui('Back to Subjects', 'विषयों पर वापस')}">‹</button>
        <div class="th-title-wrap">
          <div class="th-title-main">${esc(isUr ? 'اردو (Urdu)' : `${useEn ? sub.nameEnglish : sub.nameHindi}`)}</div>
          <span class="th-mastery-pill" title="${ui('Chapters tested & accuracy', 'पूर्ण अध्याय व सटीकता')}">${prog.completedCount}/${prog.totalChapters}${prog.avgAccuracy > 0 ? ` · ${prog.avgAccuracy}%` : ''}</span>
        </div>
        <button type="button" class="th-print-btn" id="btnTestHubPrintScope" title="${ui('Print Selected A4 Paper', 'A4 पेपर प्रिंट करें')}" aria-label="${ui('Print Paper', 'पेपर प्रिंट')}">🖨</button>
      </div>

      ${
        resumableForSub
          ? `<div class="th-resume-banner">
              <div style="min-width:0;flex:1;">
                <div style="font-size:12px;font-weight:800;color:var(--brand-dark);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">⏸ ${esc(resumableForSub.title)}</div>
                <div style="font-size:11px;color:var(--muted);">${Object.keys(resumableForSub.mcqAnswers || {}).length}/${resumableForSub.mcqs.length} ${ui('answered', 'हल')}${resumableForSub.durationMinutes > 0 ? ` · ⏱ ${Math.max(1, Math.ceil(resumableForSub.remainingSec / 60))}m ${ui('left', 'शेष')}` : ''}</div>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="btnHubResumeTest">▶ ${ui('Resume', 'जारी रखें')}</button>
            </div>`
          : ''
      }

      <div class="test-panel-seg" role="tablist" aria-label="${ui('Test Sections', 'टेस्ट अनुभाग')}">
        <button type="button" class="test-panel-seg-btn ${state.testHubPanel === 'practice' ? 'active' : ''}" data-test-hub-panel="practice">
          🎯 ${ui('Smart Practice & Exam', 'स्मार्ट अभ्यास व परीक्षा')}
        </button>
        <button type="button" class="test-panel-seg-btn ${state.testHubPanel === 'series' ? 'active' : ''}" data-test-hub-panel="series">
          📚 ${ui('Test Series & Papers', 'टेस्ट सीरीज़ व पेपर')} (${subCatalog.length})
        </button>
      </div>

      ${
        state.testHubPanel === 'practice'
          ? `
      <!-- Compact Collapsible Scope Picker -->
      <div class="test-scope-card">
        <div class="test-scope-toggle-bar">
          <button type="button" class="scope-seg-pill ${isFullScope && !state.testHubScopeOpen ? 'active' : ''}" id="btnHubSelectAllCh">
            🌐 ${ui(`Full Syllabus (${sub.chapterSummaries.length} Ch)`, `पूर्ण पाठ्यक्रम (${sub.chapterSummaries.length} Ch)`)}
          </button>
          <button type="button" class="scope-seg-pill ${!isFullScope || state.testHubScopeOpen ? 'active' : ''}" id="btnToggleTestScope">
            🎯 ${isFullScope ? ui('Pick Units / Chapters / Sub-Topics', 'इकाई / अध्याय / उप-टॉपिक चुनें') : esc(scopeLabel)} ${state.testHubScopeOpen ? '▴' : '▾'}
          </button>
        </div>

        ${
          testTopicBadges.length > 0
            ? `<div class="active-scope-banner" style="margin-top:8px;">
                 <div style="min-width:0;flex:1;">
                   <div class="active-scope-pills">
                     ${testTopicBadges.slice(0, 6).map((b) => `<span class="scope-chip-pill">${esc(b.label)}</span>`).join('')}
                     ${testTopicBadges.length > 6 ? `<span class="scope-chip-pill">+${testTopicBadges.length - 6}</span>` : ''}
                   </div>
                 </div>
                 <button type="button" class="btn btn-sm" id="btnClearTestsMultiTopics">✕</button>
               </div>`
            : ''
        }

        ${
          state.testHubScopeOpen
            ? `<div class="test-scope-drawer">
                <div class="test-scope-drawer-bar">
                  <span style="font-size:11.2px;font-weight:700;color:var(--muted);">📊 ${liveAvailCount} ${ui('Qs available in scope', 'प्रश्न उपलब्ध')}</span>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-sm" id="btnOpenTestsHierarchyPicker">🔬 ${ui('Sub-Topics', 'उप-टॉपिक')}</button>
                    <button type="button" class="btn btn-sm" id="btnHubSelectEveryCh">${ui('Select All', 'सभी चुनें')}</button>
                    ${!isFullScope ? `<button type="button" class="btn btn-sm" id="btnHubClearCh">${ui('Clear', 'साफ')}</button>` : ''}
                  </div>
                </div>
                <div class="test-scope-scroll ${isUr ? 'rtl-urdu urdu-text' : ''}" ${isUr ? 'dir="rtl" lang="ur"' : ''}>
                  ${sub.units
                    .map((unit) => {
                      const unitChapters = sub.chapterSummaries.filter((c) => unit.chapterIds.includes(c.id));
                      const expanded = state.testHubExpandedUnits.has(unit.id);
                      const uState = hubTreeStates.units.get(unit.id);
                      const selectedInUnit = unitChapters.filter((c) => {
                        const cs = hubTreeStates.chapters.get(c.id);
                        return Boolean(cs?.checked || cs?.indeterminate || state.testHubSelectedChapters.has(c.id));
                      }).length;
                      const allInUnitSelected = Boolean(uState?.checked);
                      const unitIndet = Boolean(uState?.indeterminate);
                      const unitTitle = isUr
                        ? `${unit.roman} — ${unit.titleHindi}`
                        : `${unit.roman} · ${useEn && unit.titleEnglish ? unit.titleEnglish : unit.titleHindi}`;
                      return `
                        <div class="unit-accordion compact">
                          <div class="unit-check-row">
                            <input type="checkbox" class="hub-unit-check" data-hub-unit="${esc(unit.id)}" ${allInUnitSelected ? 'checked' : ''} ${unitIndet ? 'data-indeterminate="true"' : ''} aria-label="${esc(unitTitle)}" />
                            <button type="button" class="unit-expand-btn" data-toggle-hub-unit="${esc(unit.id)}">
                              <div style="min-width:0;flex:1;">
                                <div style="font-size:12.6px;font-weight:800;color:var(--ink);line-height:1.4;word-break:break-word;">${esc(unitTitle)}</div>
                                <div style="font-size:10.8px;color:var(--muted);margin-top:2px;">${unitChapters.length} Ch · ${esc(unit.bsebWeightage)}${selectedInUnit > 0 ? ` · ${selectedInUnit} ${ui('selected', 'चयनित')}` : ''}</div>
                              </div>
                              <span style="font-size:11px;color:var(--muted);font-weight:800;flex-shrink:0;margin-top:2px;">${expanded ? '▲' : '▼'}</span>
                            </button>
                          </div>
                          ${
                            expanded
                              ? `<div class="unit-acc-body">
                                  ${unitChapters
                                    .map((ch) => {
                                      const chSt = hubTreeStates.chapters.get(ch.id);
                                      const checked = Boolean(chSt?.checked);
                                      const chIndet = Boolean(chSt?.indeterminate);
                                      const chProg = prog.byChapter[ch.id];
                                      const chName = isUr
                                        ? `سبق ${ch.id}: ${ch.titleHindi}`
                                        : `Ch ${ch.id}: ${useEn && ch.titleEnglish ? ch.titleEnglish : ch.titleHindi}`;
                                      return `
                                        <label class="ch-check-item" data-sub-id="${esc(sub.id)}">
                                          <span class="ch-check-main">
                                            <input type="checkbox" class="hub-ch-check" value="${ch.id}" ${checked ? 'checked' : ''} ${chIndet ? 'data-indeterminate="true"' : ''} />
                                            <span style="min-width:0;flex:1;word-break:break-word;"><strong>${esc(chName)}</strong>${chIndet && chSt ? ` <small style="color:var(--brand);font-weight:700;">(${chSt.selectedCount}/${chSt.totalCount})</small>` : ''}</span>
                                          </span>
                                          ${chProg ? `<span class="ch-done-tag ${chProg.pct >= 75 ? 'strong' : chProg.pct >= 50 ? 'practice' : 'weak'}">✓ ${chProg.pct}%</span>` : ''}
                                        </label>
                                      `;
                                    })
                                    .join('')}
                                </div>`
                              : ''
                          }
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              </div>`
            : ''
        }
      </div>

      <!-- Next-Level Smart Test Builder Card -->
      <section class="smart-builder-card" aria-label="${ui('Smart Test Builder', 'स्मार्ट टेस्ट बिल्डर')}">
        <div class="sb-section-label">${ui('1-Tap Smart Presets', '1-टैप स्मार्ट प्रीसेट')}</div>
        <div class="sb-preset-rail">
          <button type="button" class="sb-preset-pill ${activePreset === 'weak' ? 'active' : ''}" data-sb-preset="weak">⚡ ${ui('Weak Topics Fix', 'कमज़ोर टॉपिक सुधार')}</button>
          <button type="button" class="sb-preset-pill ${activePreset === 'unseen' ? 'active' : ''}" data-sb-preset="unseen">🆕 ${ui('Unseen Only', 'केवल नए प्रश्न')}</button>
          <button type="button" class="sb-preset-pill ${activePreset === 'board_vvi' ? 'active' : ''}" data-sb-preset="board_vvi">🔥 ${ui('2011–2026 Board VVI', '2011–2026 बोर्ड VVI')}</button>
          <button type="button" class="sb-preset-pill ${activePreset === 'blitz' ? 'active' : ''}" data-sb-preset="blitz">⏱ ${ui('15-Min Blitz', '15-मिनट ब्लिट्ज़')}</button>
        </div>

        <div class="sb-section-label" style="margin-top:10px;">${ui('Difficulty Layer', 'कठिनाई स्तर')}</div>
        <div class="sb-layer-pills">
          <button type="button" class="sb-pill ${state.targetLayerMode === 'progressive' && state.targetActiveLayer === 1 ? 'active' : ''}" data-sb-layer="1">L1 ${ui('Easy', 'आसान')}</button>
          <button type="button" class="sb-pill ${state.targetLayerMode === 'progressive' && state.targetActiveLayer === 2 ? 'active' : ''}" data-sb-layer="2">L2 ${ui('NCERT', 'NCERT')}</button>
          <button type="button" class="sb-pill ${state.targetLayerMode === 'progressive' && state.targetActiveLayer === 3 ? 'active' : ''}" data-sb-layer="3">L3 ${ui('Board VVI', 'बोर्ड VVI')}</button>
          <button type="button" class="sb-pill ${state.targetLayerMode === 'progressive' && state.targetActiveLayer === 4 ? 'active' : ''}" data-sb-layer="4">L4 ${ui('Hard/HOTS', 'कठिन/HOTS')}</button>
          <button type="button" class="sb-pill ${state.targetLayerMode === 'blend' ? 'active' : ''}" data-sb-layer="blend">⚖️ ${ui('Smart Blend', 'स्मार्ट ब्लेंड')}</button>
        </div>

        ${
          state.targetLayerMode === 'blend'
            ? `<div class="target-blend-panel" style="margin-top:8px;">
                <div class="target-slider-row"><label>L1 ${ui('Easy', 'आसान')}</label><input type="range" min="0" max="100" step="5" value="${state.targetBlend.l1}" data-blend-layer="l1" /><span>${state.targetBlend.l1}%</span></div>
                <div class="target-slider-row"><label>L2 ${ui('NCERT', 'NCERT')}</label><input type="range" min="0" max="100" step="5" value="${state.targetBlend.l2}" data-blend-layer="l2" /><span>${state.targetBlend.l2}%</span></div>
                <div class="target-slider-row"><label>L3 ${ui('Board VVI', 'बोर्ड VVI')}</label><input type="range" min="0" max="100" step="5" value="${state.targetBlend.l3}" data-blend-layer="l3" /><span>${state.targetBlend.l3}%</span></div>
                <div class="target-slider-row"><label>L4 ${ui('Hard/HOTS', 'कठिन')}</label><input type="range" min="0" max="100" step="5" value="${state.targetBlend.l4}" data-blend-layer="l4" /><span>${state.targetBlend.l4}%</span></div>
              </div>`
            : ''
        }

        <div class="sb-config-grid">
          <div class="sb-config-block">
            <div class="sb-config-lbl">${ui('Question Format', 'प्रश्न प्रारूप')}</div>
            <div class="sb-chip-row">
              <button type="button" class="sb-mini-chip ${state.testBuilderFormat === 'mcq' ? 'active' : ''}" data-sb-format="mcq">${ui('MCQs Only', 'केवल MCQ')}</button>
              <button type="button" class="sb-mini-chip ${state.testBuilderFormat === 'mcq_ar' ? 'active' : ''}" data-sb-format="mcq_ar">${ui('MCQs + A-R', 'MCQ + A-R')}</button>
              <button type="button" class="sb-mini-chip ${state.testBuilderFormat === 'full_subj' ? 'active' : ''}" data-sb-format="full_subj">${ui('Full + 2M/5M', 'पूर्ण + 2M/5M')}</button>
            </div>
          </div>

          <div class="sb-config-block">
            <div class="sb-config-lbl">${ui('Grading Mode', 'मूल्यांकन मोड')}</div>
            <div class="sb-chip-row">
              <button type="button" class="sb-mini-chip ${state.testBuilderGrading === 'instant' ? 'active' : ''}" data-sb-grading="instant">⚡ ${ui('Instant Feedback', 'तुरंत उत्तर')}</button>
              <button type="button" class="sb-mini-chip ${state.testBuilderGrading === 'exam' ? 'active' : ''}" data-sb-grading="exam">📋 ${ui('Exam Simulation', 'परीक्षा सिमुलेशन')}</button>
            </div>
          </div>

          <div class="sb-config-block">
            <div class="sb-config-lbl">${ui('Question Count', 'प्रश्नों की संख्या')}</div>
            <div class="sb-chip-row">
              ${[10, 20, 35, 50, 70]
                .map(
                  (cnt) =>
                    `<button type="button" class="sb-mini-chip ${state.targetDailyGoal === cnt ? 'active' : ''}" data-target-goal="${cnt}">${cnt} Q</button>`,
                )
                .join('')}
            </div>
          </div>

          <div class="sb-config-block">
            <div class="sb-config-lbl">${ui('Timer', 'समय सीमा')}</div>
            <div class="sb-chip-row">
              <button type="button" class="sb-mini-chip ${state.testBuilderTimer === 'auto' ? 'active' : ''}" data-sb-timer="auto">${ui('Auto Pace', 'ऑटो')}</button>
              <button type="button" class="sb-mini-chip ${state.testBuilderTimer === 'custom_15' ? 'active' : ''}" data-sb-timer="custom_15">15m</button>
              <button type="button" class="sb-mini-chip ${state.testBuilderTimer === 'custom_30' ? 'active' : ''}" data-sb-timer="custom_30">30m</button>
              <button type="button" class="sb-mini-chip ${state.testBuilderTimer === 'custom_60' ? 'active' : ''}" data-sb-timer="custom_60">60m</button>
              <button type="button" class="sb-mini-chip ${state.testBuilderTimer === 'untimed' ? 'active' : ''}" data-sb-timer="untimed">∞ ${ui('Untimed', 'असीमित')}</button>
            </div>
          </div>
        </div>

        <div class="sb-launch-footer">
          <span class="sb-unseen-badge">✨ ${liveUnseenCount} ${ui('unseen questions ready', 'नए प्रश्न तैयार')}</span>
          <button type="button" class="btn btn-primary sb-start-cta" id="btnLaunchLayeredTarget">🚀 ${ui('Start Custom Test', 'कस्टम टेस्ट शुरू करें')}</button>
        </div>
      </section>

      <!-- Clean Live Board Exam & Official Series Quick Cards -->
      <div class="test-mode-grid test-mode-grid-2" style="margin-top:10px;">
        <button type="button" class="test-mode-card primary-mode" id="btnHubLaunchBoard">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;">
            <span class="test-mode-title">🎯 ${ui(`Live ${bp.totalMarks}M Board Exam`, `लाइव ${bp.totalMarks}M बोर्ड परीक्षा`)}</span>
            ${subBestPct !== null ? `<span class="best-score-badge">🏆 ${subBestPct}%</span>` : ''}
          </div>
          <span class="test-mode-sub">3h 15m · ${bp.mcqTotal}→${bp.mcqCap} MCQ · ${bp.shortTotal}→${bp.shortCap} (2M) · ${bp.longTotal}→${bp.longCap} (5M)</span>
        </button>
        <button type="button" class="test-mode-card" data-test-hub-panel="series">
          <span class="test-mode-title">📚 ${ui('2018–2027 Official Papers', '2018–2027 मॉडल व बोर्ड पेपर')}</span>
          <span class="test-mode-sub">${subCatalog.length} ${ui('BSEB Setup, Model & Sent-Up Sets', 'सेटअप, मॉडल व सेंट-अप सेट्स')} →</span>
        </button>
      </div>
      `
          : `
      <div class="cat-strip" role="tablist" style="margin-top:2px;">
        ${subTabs
          .map(
            (st) =>
              `<button type="button" class="cat-chip ${state.testHubSubTab === st.id ? 'active' : ''}" data-hub-subtab="${st.id}">${esc(st.label)}</button>`,
          )
          .join('')}
      </div>

      ${listHtml}
      `
      }
    </div>
  `;
}

function renderLiveCbtHtml(t: ActiveTestSession): string {
  const isUrdu = t.subjectId === 'urdu';
  const isInstant = t.practiceMode === 'instant';
  const mcqAnsCount = Object.keys(t.mcqAnswers).length;
  const shortScCount = Object.keys(t.shortScores).length;
  const longScCount = Object.keys(t.longScores).length;
  const labels = isUrdu ? ['الف', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
  const langMode = getEffectiveCbtLang(t.subjectId);
  const useEnCbt = langMode === 'en';
  const showBoth = langMode === 'both';
  const enPrimary = useEnglishFor(t.subjectId);
  const supportsBilingual = !isUrdu && t.subjectId !== 'hindi' && t.subjectId !== 'english';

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
                  : ui('Submitted & Graded', 'सबमिट व मूल्यांकन पूर्ण')
                : isInstant
                  ? isUrdu
                    ? 'فوری جواب پریکٹس موڈ'
                    : ui('Instant Feedback Practice', 'तुरंत उत्तर अभ्यास मोड')
                  : isUrdu
                    ? 'لائیو CBT امتحان'
                    : ui('BSEB Timed Board Exam', 'BSEB टाइम्ड बोर्ड परीक्षा')
            }</div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;direction:ltr;">
            ${
              supportsBilingual
                ? `<div class="cbt-lang-toggle" role="group" aria-label="Question Language">
                    <button type="button" class="cbt-lang-btn ${langMode === 'hi' ? 'active' : ''}" data-cbt-lang="hi">HI</button>
                    <button type="button" class="cbt-lang-btn ${langMode === 'en' ? 'active' : ''}" data-cbt-lang="en">EN</button>
                    <button type="button" class="cbt-lang-btn ${langMode === 'both' ? 'active' : ''}" data-cbt-lang="both">HI+EN</button>
                  </div>`
                : ''
            }
            ${!t.submitted && !isInstant ? `<span id="webLiveTimer" class="timer-pill ${t.remainingSec <= 300 ? 'low' : ''}">⏱ ${formatTimer(t.remainingSec)}</span>` : ''}
            ${t.mcqs.length ? `<button type="button" class="btn btn-sm ${state.omrDrawerOpen ? 'btn-primary' : ''}" id="btnToggleOmrDrawer">📋 OMR (${mcqAnsCount}/${t.mcqChoiceCap})</button>` : ''}
            <button type="button" class="btn btn-sm" id="btnCbtPrintPaper">📄 ${ui('A4 PDF + Key', 'A4 पेपर + कुंजी')}</button>
            ${!t.submitted ? `<button type="button" class="btn btn-sm" id="btnCbtSaveExit">${ui('Save & Exit', 'सहेजें व बाहर')}</button>` : `<button type="button" class="btn btn-sm" id="btnCbtBackArchive">← ${ui('Back to Subject', 'विषय पर लौटें')}</button>`}
            ${!t.submitted ? `<button type="button" class="btn btn-ok btn-sm" id="btnCbtSubmit">✓ ${ui('Submit', 'सबमिट करें')}</button>` : ''}
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
          ${t.mcqs.length ? `<button type="button" class="btn btn-sm ${state.activeSection === 'A' ? 'btn-primary' : ''}" data-cbt-sec="A">${isUrdu ? `حصہ الف: معروضی (${mcqAnsCount}/${t.mcqChoiceCap} · کل ${t.mcqs.length})` : `Sec A: ${mcqAnsCount}/${t.mcqChoiceCap} (of ${t.mcqs.length})`}</button>` : ''}
          ${t.shortQuestions.length ? `<button type="button" class="btn btn-sm ${state.activeSection === 'B' ? 'btn-primary' : ''}" data-cbt-sec="B">${isUrdu ? `حصہ ب: مختصر ۲ نمبر (${shortScCount}/${t.shortChoiceCap} · کل ${t.shortQuestions.length})` : `Sec B (2M): ${shortScCount}/${t.shortChoiceCap} (of ${t.shortQuestions.length})`}</button>` : ''}
          ${t.longQuestions.length ? `<button type="button" class="btn btn-sm ${state.activeSection === 'C' ? 'btn-primary' : ''}" data-cbt-sec="C">${isUrdu ? `حصہ ج: طویل ۵ نمبر (${longScCount}/${t.longChoiceCap} · کل ${t.longQuestions.length})` : `Sec C (5M): ${longScCount}/${t.longChoiceCap} (of ${t.longQuestions.length})`}</button>` : ''}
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
    const sortedChapters = [...r.chapterBreakdown].sort(
      (a, b) => a.correct / Math.max(1, a.total) - b.correct / Math.max(1, b.total),
    );
    const weakChapters = sortedChapters.filter((cb) => cb.correct / Math.max(1, cb.total) < 0.75);
    html += `
      <div class="panel-card" style="border-color:var(--ok);background:var(--ok-soft);">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <h2 style="margin:0;font-size:15.5px;color:var(--ok);">${ui('Exam Result & Weak-Topic Diagnosis', 'परीक्षा परिणाम व कमजोर विषय निदान')} — ${r.percentage}%</h2>
          <strong style="font-size:18px;color:var(--ok);font-variant-numeric:tabular-nums;">${r.totalEarned} / ${r.totalMax} ${ui('Marks', 'अंक')}</strong>
        </div>
        <div class="kpi-grid" style="margin-bottom:10px;">
          <div class="kpi-card"><div class="kpi-label">Sec A (MCQ)</div><div class="kpi-val">${r.mcqEarned}/${r.mcqMax}</div></div>
          <div class="kpi-card"><div class="kpi-label">Sec B (2M)</div><div class="kpi-val">${r.shortEarned}/${r.shortMax}</div></div>
          <div class="kpi-card"><div class="kpi-label">Sec C (5M)</div><div class="kpi-val">${r.longEarned}/${r.longMax}</div></div>
          <div class="kpi-card"><div class="kpi-label">${ui('Accuracy', 'सटीकता')}</div><div class="kpi-val">${r.percentage}%</div></div>
        </div>
        ${
          (r.mcqIgnoredExtra || 0) > 0 || (r.shortIgnoredExtra || 0) > 0 || (r.longIgnoredExtra || 0) > 0
            ? `<div class="bseb-excess-alert" style="margin-bottom:10px;">
                 <strong>📋 ${ui('BSEB 50% OMR Scanner Evaluation Applied:', 'BSEB 50% OMR स्कैनर नियम लागू:')}</strong>
                 ${(r.mcqIgnoredExtra || 0) > 0 ? `<span>Sec A: ${ui(`Only first ${t.mcqChoiceCap} attempted MCQs evaluated · ${r.mcqIgnoredExtra} extra ignored`, `केवल प्रथम ${t.mcqChoiceCap} MCQ जाँचे गए · ${r.mcqIgnoredExtra} अतिरिक्त अमान्य`)}</span>` : ''}
                 ${(r.shortIgnoredExtra || 0) > 0 ? `<span> · Sec B: ${r.shortIgnoredExtra} ${ui('extra ignored', 'अतिरिक्त अमान्य')}</span>` : ''}
                 ${(r.longIgnoredExtra || 0) > 0 ? `<span> · Sec C: ${r.longIgnoredExtra} ${ui('extra ignored', 'अतिरिक्त अमान्य')}</span>` : ''}
               </div>`
            : ''
        }
        ${
          r.weakSubTopics && r.weakSubTopics.length > 0
            ? `<div style="margin:10px 0;padding:10px 12px;border-radius:12px;border:1px solid rgba(220,38,38,.28);background:rgba(220,38,38,.06);">
                 <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                   <strong style="font-size:12.6px;color:var(--danger);">🎯 ${ui('Auto-Tagged Weak NCERT Sub-Topics & Mistake Book', 'स्वतः चिह्नित कमज़ोर NCERT उप-टॉपिक व मिस्टेक बुक')} (${r.weakSubTopics.length})</strong>
                   <div style="display:flex;gap:6px;">
                     <button type="button" class="btn btn-sm" id="btnResultOpenWeakTopics" data-sub="${esc(t.subjectId)}">🎯 ${ui('Weak Topics', 'कमज़ोर टॉपिक')}</button>
                     <button type="button" class="btn btn-sm" id="btnResultOpenMistakeBook" data-sub="${esc(t.subjectId)}">📕 ${ui('Mistake Book', 'मिस्टेक बुक')}</button>
                   </div>
                 </div>
                 <div style="display:flex;flex-wrap:wrap;gap:6px;">
                   ${r.weakSubTopics
                     .slice(0, 10)
                     .map(
                       (wt) =>
                         `<span class="scope-chip-pill" style="background:#fff;border-color:rgba(220,38,38,.3);color:var(--ink);"><strong>${wt.source === 'mcq' ? 'MCQ' : wt.source === 'short' ? '2M' : '5M'}</strong> · Ch ${wt.chapterId}: ${esc(wt.subTopicLabel)} <span style="color:var(--danger);">(${esc(wt.scoreText)})</span></span>`,
                     )
                     .join('')}
                 </div>
               </div>`
            : ''
        }
        ${
          sortedChapters.length
            ? `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:4px;">
            <strong style="font-size:12.8px;color:var(--ink);">${ui('Instant Weak-Topic Diagnosis', 'त्वरित कमजोर टॉपिक विश्लेषण')} (${weakChapters.length} ${ui('Priority Chapter(s)', 'प्राथमिक अध्याय')})</strong>
            ${
              weakChapters.length > 0
                ? `<button type="button" class="btn btn-primary btn-sm" id="btnRetryWeakTopics">🎯 ${ui('Retry Weak Topics Quiz', 'कमजोर टॉपिक पुनः अभ्यास')}</button>`
                : ''
            }
          </div>
          <div class="diag-list">
            ${sortedChapters
              .map((cb) => {
                const pct = Math.round((cb.correct / Math.max(1, cb.total)) * 100);
                const missed = Math.max(0, cb.total - cb.correct);
                const tier = pct < 50 ? 'critical' : pct < 75 ? 'needs-practice' : 'strong';
                const tierLabel =
                  tier === 'critical'
                    ? ui('Critical Weak', 'अति कमजोर')
                    : tier === 'needs-practice'
                      ? ui('Needs Practice', 'अभ्यास आवश्यक')
                      : ui('Strong', 'मज़बूत');
                return `
                  <div class="diag-row">
                    <div class="diag-row-head">
                      <span style="font-size:12.6px;font-weight:800;color:var(--ink);">${isUrdu ? `سبق ${cb.chapterId}` : `Ch ${cb.chapterId}`}: ${esc(cb.chapterTitle)}</span>
                      <span class="diag-status ${tier}">${tierLabel} · ${pct}% (${cb.correct}/${cb.total}${missed ? ` · ${missed} ${ui('missed', 'गलत')}` : ''})</span>
                    </div>
                    <div class="bar-track" style="margin:2px 0;"><div class="bar-fill ${tier === 'critical' ? 'low' : tier === 'needs-practice' ? 'mid' : 'high'}" style="width:${pct}%;"></div></div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                      <button type="button" class="btn btn-sm" data-open-notes-sub="${esc(cb.subjectId)}" data-open-notes-ch="${cb.chapterId}">📖 ${ui('Revise Notes', 'नोट्स पढ़ें')}</button>
                      <button type="button" class="btn btn-sm" data-open-rev-sub="${esc(cb.subjectId)}" data-open-rev-ch="${cb.chapterId}">⚡ ${ui('5-Min Revision', '5-मिनट रिवीज़न')}</button>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        `
            : ''
        }
      </div>
    `;
  }

  const mcqEval = evaluateBsebChoiceRule(t.mcqAnswers, t.mcqChoiceCap);
  const shortEval = evaluateBsebChoiceRule(t.shortScores, t.shortChoiceCap);
  const longEval = evaluateBsebChoiceRule(t.longScores, t.longChoiceCap);

  html += `<div class="${isUrdu ? 'rtl-urdu' : ''}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''}>`;
  if (state.activeSection === 'A') {
    const mcqExcessBanner =
      mcqEval.excessCount > 0
        ? `<div class="bseb-excess-alert" role="alert">
             <strong>⚠️ ${ui('BSEB OMR Scanner 50% Rule Alert:', 'BSEB OMR स्कैनर 50% नियम चेतावनी:')}</strong>
             <span>${ui(
               `You attempted ${mcqEval.attemptedCount}/${t.mcqChoiceCap}. Only your FIRST ${t.mcqChoiceCap} attempted answers will be evaluated; ${mcqEval.excessCount} extra answer(s) will be IGNORED! Tap any extra marked option or open OMR Sheet to unselect.`,
               `आपने ${mcqEval.attemptedCount}/${t.mcqChoiceCap} प्रश्न हल किए हैं। आधिकारिक BSEB OMR स्कैनर केवल आपके प्रथम ${t.mcqChoiceCap} उत्तर ही जाँचेगा; ${mcqEval.excessCount} अतिरिक्त उत्तर अमान्य होंगे! हटाने के लिए विकल्प पर दोबारा टैप करें।`,
             )}</span>
           </div>`
        : '';
    html += isUrdu
      ? `<div class="panel-card rule-banner" style="padding:9px 11px;font-size:13.5px;"><strong>حصہ الف — معروضی سوالات (BSEB 50% OMR Rule):</strong> حل شدہ: <strong>${mcqAnsCount} / ${t.mcqChoiceCap}</strong> (کل ${t.mcqs.length})۔ صرف پہلے <strong>${t.mcqChoiceCap}</strong> حل شدہ جوابات جانچے جائیں گے۔</div>${mcqExcessBanner}`
      : `<div class="panel-card" style="padding:9px 11px;font-size:12px;"><strong>Section A — Objective MCQs (BSEB 50% Choice Rule):</strong> <strong>Attempted: ${mcqAnsCount} / ${t.mcqChoiceCap} (Total ${t.mcqs.length})</strong> · ${useEnCbt ? `Official OMR Scanner evaluates ONLY your first ${t.mcqChoiceCap} attempted answers. Tap a selected choice again to unselect.` : `आधिकारिक BSEB OMR स्कैनर केवल प्रथम ${t.mcqChoiceCap} हल किए गए उत्तर ही जाँचता है। हटाने के लिए चयनित विकल्प पर दोबारा टैप करें।`}</div>${mcqExcessBanner}`;
    t.mcqs.forEach((m, idx) => {
      const picked = t.mcqAnswers[idx];
      const isExtraIgnored = mcqEval.ignoredSet.has(idx);
      const attemptRank = mcqEval.rankByIndex[idx];
      const revealAns = t.submitted || (isInstant && picked !== undefined);
      const qHi = m.question;
      const qEn = m.questionEn && m.questionEn !== qHi ? m.questionEn : '';
      const qMain = showBoth ? (enPrimary && qEn ? qEn : qHi) : resolveMcqQuestion(m, useEnCbt);
      const qAlt = showBoth ? (enPrimary && qEn ? qHi : qEn) : '';
      const optsHi = m.options || [];
      const optsEn = m.optionsEn && m.optionsEn.length === 4 ? m.optionsEn : null;
      const optsMain = showBoth ? (enPrimary && optsEn ? optsEn : optsHi) : resolveMcqOptions(m, useEnCbt);
      const optsAlt = showBoth ? (enPrimary && optsEn ? optsHi : optsEn) : null;
      const explHi = m.explanation || '';
      const explEn = m.explanationEn && m.explanationEn !== explHi ? m.explanationEn : '';
      const explMain = showBoth ? (enPrimary && explEn ? explEn : explHi) : resolveMcqExplanation(m, useEnCbt);
      const explAlt = showBoth ? (enPrimary && explEn ? explHi : explEn) : '';
      const saved = isQuestionSaved(t.subjectId, 'mcq', m.question);
      const omrRankTag = isExtraIgnored
        ? `<span class="omr-tag-extra">⚠️ ${ui(`Extra #${attemptRank} · Ignored (> ${t.mcqChoiceCap})`, `अतिरिक्त #${attemptRank} · अमान्य (> ${t.mcqChoiceCap})`)}</span>`
        : attemptRank && mcqEval.attemptedCount >= t.mcqChoiceCap
          ? `<span class="omr-tag-counted">✓ #${attemptRank}/${t.mcqChoiceCap}</span>`
          : '';
      html += `
        <div class="q-card ${isExtraIgnored ? 'q-card-extra' : ''}" id="cbt-mcq-${idx}">
          <div class="q-card-top">
            <div style="flex:1;min-width:0;">
              <div class="q-head-web" style="font-weight:700;font-size:13.6px;">${isUrdu ? `سوال ${idx + 1}. ` : `Q${idx + 1}. `}${escMath(qMain)} ${m.year ? `<span class="yr-tag">[${esc(m.year)}]</span>` : ''} ${omrRankTag}</div>
              ${qAlt && qAlt !== qMain ? `<div class="q-bilingual-sub">${escMath(qAlt)}</div>` : ''}
            </div>
            <button type="button" class="btn-save-q ${saved ? 'saved' : ''}" data-save-cbt-q="mcq" data-q-idx="${idx}">${saved ? '★ Saved' : '🔖 Save'}</button>
          </div>
          ${useEnCbt ? '' : (m.variants || []).map((v) => `<div class="q-alt">${isUrdu ? '↳ یا: ' : '↳ या: '}${escMath(v.question)} ${v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''}</div>`).join('')}
          <div class="opt-grid">
            ${optsMain
              .map((opt, oi) => {
                let cls = 'opt-choice';
                if (revealAns) {
                  if (oi === m.correctIndex) cls += ' correct';
                  else if (picked === oi) cls += ' wrong';
                } else if (picked === oi) {
                  cls += isExtraIgnored ? ' selected extra-sel' : ' selected';
                }
                const altOpt = optsAlt && optsAlt[oi] && optsAlt[oi] !== opt ? optsAlt[oi] : '';
                return `<button type="button" class="${cls}" data-mcq-q="${idx}" data-mcq-o="${oi}" ${t.submitted ? 'disabled' : ''}><strong>(${labels[oi] || oi})</strong><span>${escMath(opt)}${altOpt ? `<span class="opt-bilingual-sub">${escMath(altOpt)}</span>` : ''}</span></button>`;
              })
              .join('')}
          </div>
          ${
            revealAns
              ? `<div class="explain-box"><strong>${isUrdu ? 'درست جواب:' : useEnCbt || (showBoth && enPrimary) ? 'Correct Answer:' : 'सही उत्तर:'} (${labels[m.correctIndex] || (isUrdu ? 'الف' : 'A')}) ${escMath(optsMain[m.correctIndex] || '')}</strong>${explMain ? ` — ${escMath(explMain)}` : ''}${explAlt && explAlt !== explMain ? `<div class="q-bilingual-sub" style="margin-top:4px;">${escMath(explAlt)}</div>` : ''}</div>`
              : ''
          }
        </div>
      `;
    });
  } else if (state.activeSection === 'B') {
    const shortExcessBanner =
      shortEval.excessCount > 0
        ? `<div class="bseb-excess-alert" role="alert"><strong>⚠️ ${ui('Section B 50% Rule:', 'खंड B 50% नियम:')}</strong> <span>${ui(`You scored ${shortEval.attemptedCount}/${t.shortChoiceCap}. Only the FIRST ${t.shortChoiceCap} scored short answers count; ${shortEval.excessCount} extra ignored.`, `आपने ${shortEval.attemptedCount}/${t.shortChoiceCap} उत्तर अंकित किए हैं। केवल प्रथम ${t.shortChoiceCap} की गणना होगी; ${shortEval.excessCount} अतिरिक्त अमान्य।`)}</span></div>`
        : '';
    html += isUrdu
      ? `<div class="panel-card rule-banner" style="padding:9px 11px;font-size:13.5px;"><strong>حصہ ب — مختصر سوالات (۲ نمبر):</strong> خود تشخیصی مکمل: <strong>${shortScCount} / ${t.shortChoiceCap}</strong> (کل ${t.shortQuestions.length})۔</div>${shortExcessBanner}`
      : `<div class="panel-card" style="padding:9px 11px;font-size:12px;"><strong>Section B — 2-Mark Short Subjective (BSEB 50% Rule):</strong> <strong>Attempted: ${shortScCount} / ${t.shortChoiceCap} (Total ${t.shortQuestions.length})</strong> · ${useEnCbt ? `Only first ${t.shortChoiceCap} scored answers count toward total.` : `केवल प्रथम ${t.shortChoiceCap} लघु उत्तरों के अंक जोड़े जाएंगे।`}</div>${shortExcessBanner}`;
    t.shortQuestions.forEach((s, idx) => {
      const rev = !!t.shortRevealed[idx] || t.submitted;
      const sc = t.shortScores[idx];
      const isExtraShort = shortEval.ignoredSet.has(idx);
      const qHi = s.question;
      const qEn = s.questionEn && s.questionEn !== qHi ? s.questionEn : '';
      const qMain = showBoth ? (enPrimary && qEn ? qEn : qHi) : resolveSubjQuestion(s, useEnCbt);
      const qAlt = showBoth ? (enPrimary && qEn ? qHi : qEn) : '';
      const ptsHi = s.answerPoints || [];
      const ptsEn = s.answerPointsEn?.length ? s.answerPointsEn : null;
      const ptsMain = showBoth ? (enPrimary && ptsEn ? ptsEn : ptsHi) : resolveSubjPoints(s, useEnCbt);
      const ptsAlt = showBoth ? (enPrimary && ptsEn ? ptsHi : ptsEn) : null;
      const saved = isQuestionSaved(t.subjectId, 'short', s.question);
      const subTopicInfo = resolveQuestionSubTopic(t.subjectId, s.chapterId || 1, `${s.question} ${s.questionEn || ''}`, useEnCbt);
      const photoThumb = state.webOcrPreviews[`short_${idx}`];
      html += `
        <div class="q-card ${isExtraShort ? 'q-card-extra' : ''}">
          <div class="q-card-top">
            <div style="flex:1;min-width:0;">
              <div class="q-head-web" style="font-weight:700;font-size:13.6px;">${isUrdu ? `مختصر ${idx + 1}. ` : `S${idx + 1}. `}${escMath(qMain)} <span class="yr-tag">[2 Marks${s.year ? ` · ${esc(s.year)}` : ''}]</span> ${isExtraShort ? `<span class="omr-tag-extra">⚠️ ${ui('Extra · Ignored', 'अतिरिक्त · अमान्य')}</span>` : ''}</div>
              ${qAlt && qAlt !== qMain ? `<div class="q-bilingual-sub">${escMath(qAlt)}</div>` : ''}
              <div style="font-size:10.8px;color:var(--muted);margin-top:3px;direction:ltr;">🎯 ${esc(subTopicInfo.unitLabel ? `${subTopicInfo.unitLabel} → ` : '')}Ch ${s.chapterId || 1} → ${esc(subTopicInfo.subTopicLabel)}</div>
            </div>
            <button type="button" class="btn-save-q ${saved ? 'saved' : ''}" data-save-cbt-q="short" data-q-idx="${idx}">${saved ? '★ Saved' : '🔖 Save'}</button>
          </div>
          ${useEnCbt ? '' : (s.variants || []).map((v) => `<div class="q-alt">${isUrdu ? '↳ یا: ' : '↳ या: '}${escMath(v.question)} ${v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''}</div>`).join('')}
          <div class="field" style="margin-top:8px;"><textarea rows="2" class="${isUrdu || containsUrduScript(t.shortDrafts[idx] || '') ? 'rtl-urdu' : ''}" dir="${isUrdu || containsUrduScript(t.shortDrafts[idx] || '') ? 'rtl' : 'ltr'}" ${isUrdu || containsUrduScript(t.shortDrafts[idx] || '') ? 'lang="ur"' : ''} placeholder="${isUrdu ? 'اپنا مختصر جواب یا اہم نکات یہاں لکھیں...' : useEnCbt || (showBoth && enPrimary) ? 'Write or scan your handwritten answer — auto-graded on submit...' : 'अपना उत्तर लिखें या फ़ोटो स्कैन करें — सबमिट पर स्वतः अंक मिलेंगे...'}" data-short-draft="${idx}">${esc(t.shortDrafts[idx] || '')}</textarea></div>
          ${
            photoThumb
              ? `<div class="ocr-photo-preview-row" style="direction:ltr;"><img src="${esc(photoThumb)}" alt="Scanned handwritten answer" class="ocr-photo-thumb" /><button type="button" class="btn btn-sm" data-clear-ocr-preview="short_${idx}">✕ ${ui('Remove Photo', 'फ़ोटो हटाएं')}</button></div>`
              : ''
          }
          <div class="subj-ocr-row" style="direction:ltr;">
            <button type="button" class="btn btn-sm" data-ocr-subj="short_${idx}">📷 ${ui('Photo / Scan Answer', 'फ़ोटो / उत्तर स्कैन')}</button>
            <button type="button" class="btn btn-sm btn-primary" data-autograde-short="${idx}">✨ ${ui('Check & Auto-Grade (2M)', 'स्वतः जाँचें (2M)')}</button>
            <button type="button" class="btn btn-sm" data-rev-short="${idx}">${rev ? (isUrdu ? 'ماڈل جواب چھپائیں' : 'Hide Model Answer') : (isUrdu ? '👁️ ماڈل جواب اور روبرک' : '👁️ NCERT Key')}</button>
          </div>
          ${renderAutoGradeCardHtml(`short_${idx}`)}
          ${
            rev
              ? `<div class="rubric-box">
                  <div style="font-weight:800;font-size:12px;color:var(--brand-dark);">${isUrdu ? 'آفیشل ماڈل جواب (۲ نمبر بورڈ کلید):' : 'Official 2-Mark NCERT Marking Points:'}</div>
                  <ul class="rubric-points" style="margin:4px 0 8px;font-size:12.4px;">${ptsMain.map((pt) => `<li>${escMath(pt)}</li>`).join('')}</ul>
                  ${ptsAlt && ptsAlt.length && ptsAlt !== ptsMain ? `<ul class="rubric-points" style="margin:4px 0 8px;font-size:12px;color:var(--muted);">${ptsAlt.map((pt) => `<li>${escMath(pt)}</li>`).join('')}</ul>` : ''}
                  <details style="margin-top:6px;direction:ltr;">
                    <summary style="font-size:11.2px;font-weight:700;color:var(--muted);cursor:pointer;">${ui('Optional manual score override (auto-scored on submit)', 'वैकल्पिक मैनुअल अंक बदलें (सबमिट पर स्वतः अंक मिलते हैं)')}${typeof sc === 'number' ? ` · Current: ${sc}/2` : ''}</summary>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px;">
                      ${[0, 1, 2]
                        .map(
                          (val) =>
                            `<button type="button" class="score-btn ${sc === val ? 'picked' : ''}" data-short-sc="${idx}" data-val="${val}">${val} ${val === 0 ? '(Skip)' : val === 1 ? 'Mark' : 'Marks'}</button>`,
                        )
                        .join('')}
                    </div>
                  </details>
                </div>`
              : ''
          }
        </div>
      `;
    });
  } else {
    const longExcessBanner =
      longEval.excessCount > 0
        ? `<div class="bseb-excess-alert" role="alert"><strong>⚠️ ${ui('Section C 50% Rule:', 'खंड C 50% नियम:')}</strong> <span>${ui(`You scored ${longEval.attemptedCount}/${t.longChoiceCap}. Only the FIRST ${t.longChoiceCap} scored long answers count; ${longEval.excessCount} extra ignored.`, `आपने ${longEval.attemptedCount}/${t.longChoiceCap} उत्तर अंकित किए हैं। केवल प्रथम ${t.longChoiceCap} की गणना होगी; ${longEval.excessCount} अतिरिक्त अमान्य।`)}</span></div>`
        : '';
    html += isUrdu
      ? `<div class="panel-card rule-banner" style="padding:9px 11px;font-size:13.5px;"><strong>حصہ ج — طویل سوالات (۵ نمبر):</strong> خود تشخیصی مکمل: <strong>${longScCount} / ${t.longChoiceCap}</strong> (کل ${t.longQuestions.length})۔</div>${longExcessBanner}`
      : `<div class="panel-card" style="padding:9px 11px;font-size:12px;"><strong>Section C — 5-Mark Long Subjective (Auto-Graded):</strong> <strong>Scored: ${longScCount} / ${t.longChoiceCap} (Total ${t.longQuestions.length})</strong> · ${useEnCbt ? `Write or scan handwritten answers — automatically graded against NCERT step-wise marking points on submit.` : `उत्तर लिखें या फ़ोटो स्कैन करें — सबमिट करते ही NCERT चरणबद्ध बिंदुओं पर स्वतः अंक मिलेंगे।`}</div>${longExcessBanner}`;
    t.longQuestions.forEach((l, idx) => {
      const rev = !!t.longRevealed[idx] || t.submitted;
      const sc = t.longScores[idx];
      const isExtraLong = longEval.ignoredSet.has(idx);
      const qHi = l.question;
      const qEn = l.questionEn && l.questionEn !== qHi ? l.questionEn : '';
      const qMain = showBoth ? (enPrimary && qEn ? qEn : qHi) : resolveSubjQuestion(l, useEnCbt);
      const qAlt = showBoth ? (enPrimary && qEn ? qHi : qEn) : '';
      const ptsHi = l.answerPoints || [];
      const ptsEn = l.answerPointsEn?.length ? l.answerPointsEn : null;
      const ptsMain = showBoth ? (enPrimary && ptsEn ? ptsEn : ptsHi) : resolveSubjPoints(l, useEnCbt);
      const ptsAlt = showBoth ? (enPrimary && ptsEn ? ptsHi : ptsEn) : null;
      const saved = isQuestionSaved(t.subjectId, 'long', l.question);
      const subTopicInfo = resolveQuestionSubTopic(t.subjectId, l.chapterId || 1, `${l.question} ${l.questionEn || ''}`, useEnCbt);
      const photoThumb = state.webOcrPreviews[`long_${idx}`];
      html += `
        <div class="q-card ${isExtraLong ? 'q-card-extra' : ''}">
          <div class="q-card-top">
            <div style="flex:1;min-width:0;">
              <div class="q-head-web" style="font-weight:700;font-size:13.6px;">${isUrdu ? `طویل ${idx + 1}. ` : `L${idx + 1}. `}${escMath(qMain)} <span class="yr-tag">[5 Marks${l.year ? ` · ${esc(l.year)}` : ''}]</span> ${isExtraLong ? `<span class="omr-tag-extra">⚠️ ${ui('Extra · Ignored', 'अतिरिक्त · अमान्य')}</span>` : ''}</div>
              ${qAlt && qAlt !== qMain ? `<div class="q-bilingual-sub">${escMath(qAlt)}</div>` : ''}
              <div style="font-size:10.8px;color:var(--muted);margin-top:3px;direction:ltr;">🎯 ${esc(subTopicInfo.unitLabel ? `${subTopicInfo.unitLabel} → ` : '')}Ch ${l.chapterId || 1} → ${esc(subTopicInfo.subTopicLabel)}</div>
            </div>
            <button type="button" class="btn-save-q ${saved ? 'saved' : ''}" data-save-cbt-q="long" data-q-idx="${idx}">${saved ? '★ Saved' : '🔖 Save'}</button>
          </div>
          ${useEnCbt ? '' : (l.variants || []).map((v) => `<div class="q-alt">${isUrdu ? '↳ یا: ' : '↳ या: '}${escMath(v.question)} ${v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''}</div>`).join('')}
          <div class="field" style="margin-top:8px;"><textarea rows="3" class="${isUrdu || containsUrduScript(t.longDrafts[idx] || '') ? 'rtl-urdu' : ''}" dir="${isUrdu || containsUrduScript(t.longDrafts[idx] || '') ? 'rtl' : 'ltr'}" ${isUrdu || containsUrduScript(t.longDrafts[idx] || '') ? 'lang="ur"' : ''} placeholder="${isUrdu ? 'طویل جواب کے اہم نکات / خلاصہ / اشعار یہاں نوٹ کریں...' : useEnCbt || (showBoth && enPrimary) ? 'Write or scan key steps, derivations, formulas, or diagram points...' : 'दीर्घ उत्तर के मुख्य चरण / सूत्र / चित्र लिखें या फ़ोटो स्कैन करें...'}" data-long-draft="${idx}">${esc(t.longDrafts[idx] || '')}</textarea></div>
          ${
            photoThumb
              ? `<div class="ocr-photo-preview-row" style="direction:ltr;"><img src="${esc(photoThumb)}" alt="Scanned handwritten answer" class="ocr-photo-thumb" /><button type="button" class="btn btn-sm" data-clear-ocr-preview="long_${idx}">✕ ${ui('Remove Photo', 'फ़ोटो हटाएं')}</button></div>`
              : ''
          }
          <div class="subj-ocr-row" style="direction:ltr;">
            <button type="button" class="btn btn-sm" data-ocr-subj="long_${idx}">📷 ${ui('Photo / Scan Answer', 'फ़ोटो / उत्तर स्कैन')}</button>
            <button type="button" class="btn btn-sm btn-primary" data-autograde-long="${idx}">✨ ${ui('Check & Auto-Grade (5M)', 'स्वतः जाँचें (5M)')}</button>
            <button type="button" class="btn btn-sm" data-rev-long="${idx}">${rev ? (isUrdu ? 'ماڈل جواب چھپائیں' : 'Hide Model Answer') : (isUrdu ? '👁️ ماڈل جواب اور روبرک' : '👁️ NCERT Key')}</button>
          </div>
          ${renderAutoGradeCardHtml(`long_${idx}`)}
          ${
            rev
              ? `<div class="rubric-box">
                  <div style="font-weight:800;font-size:12px;color:var(--brand-dark);">${isUrdu ? 'آفیشل ماڈل جواب (۵ نمبر مرحلہ وار کلید):' : 'Official 5-Mark NCERT Step-Wise Marking Key:'}</div>
                  <ul class="rubric-points" style="margin:4px 0 8px;font-size:12.4px;">${ptsMain.map((pt) => `<li>${escMath(pt)}</li>`).join('')}</ul>
                  ${ptsAlt && ptsAlt.length && ptsAlt !== ptsMain ? `<ul class="rubric-points" style="margin:4px 0 8px;font-size:12px;color:var(--muted);">${ptsAlt.map((pt) => `<li>${escMath(pt)}</li>`).join('')}</ul>` : ''}
                  <details style="margin-top:6px;direction:ltr;">
                    <summary style="font-size:11.2px;font-weight:700;color:var(--muted);cursor:pointer;">${ui('Optional manual score override (auto-scored on submit)', 'वैकल्पिक मैनुअल अंक बदलें (सबमिट पर स्वतः अंक मिलते हैं)')}${typeof sc === 'number' ? ` · Current: ${sc}/5` : ''}</summary>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px;">
                      ${[0, 1, 2, 3, 4, 5]
                        .map(
                          (val) =>
                            `<button type="button" class="score-btn ${sc === val ? 'picked' : ''}" data-long-sc="${idx}" data-val="${val}">${val} ${val === 1 ? 'Mark' : 'Marks'}</button>`,
                        )
                        .join('')}
                    </div>
                  </details>
                </div>`
              : ''
          }
        </div>
      `;
    });
  }

  html += `</div>`;
  if (state.omrDrawerOpen && t.mcqs.length > 0) {
    html += renderOmrDrawerHtml(t, labels);
  }
  html += `</div>`;
  return html;
}

function renderOmrDrawerHtml(t: ActiveTestSession, labels: string[]): string {
  const mcqEval = evaluateBsebChoiceRule(t.mcqAnswers, t.mcqChoiceCap);
  const unmarkedCount = Math.max(0, t.mcqs.length - mcqEval.attemptedCount);
  const filteredIndices = t.mcqs
    .map((_, qi) => qi)
    .filter((qi) => {
      const hasAns = t.mcqAnswers[qi] !== undefined;
      if (state.omrFilter === 'marked') return hasAns;
      if (state.omrFilter === 'unmarked') return !hasAns;
      if (state.omrFilter === 'extra') return mcqEval.ignoredSet.has(qi);
      return true;
    });

  return `
    <div class="omr-drawer-backdrop no-print" id="omrDrawerBackdrop">
      <div class="omr-drawer-card" role="dialog" aria-label="OMR Bubble Sheet">
        <div class="notice-drawer-head">
          <div>
            <div style="font-size:14px;font-weight:900;">📋 ${ui('Official BSEB OMR Sheet View', 'आधिकारिक BSEB OMR बबल शीट')}</div>
            <div style="font-size:11px;color:var(--muted);">${ui('Tap Q# to jump · Tap filled bubble to erase', 'प्रश्न पर जाने के लिए Q# दबाएं · मिटाने के लिए बबल दोबारा दबाएं')}</div>
          </div>
          <button type="button" class="modal-close" id="btnCloseOmrDrawer">✕</button>
        </div>
        <div class="omr-summary-bar">
          <div class="omr-stat"><strong>${mcqEval.attemptedCount}</strong><span>${ui('Marked', 'भरे')}</span></div>
          <div class="omr-stat ok"><strong>${mcqEval.countedCount}/${t.mcqChoiceCap}</strong><span>${ui('Counted', 'मान्य')}</span></div>
          <div class="omr-stat ${mcqEval.excessCount > 0 ? 'warn' : ''}"><strong>${mcqEval.excessCount}</strong><span>${ui('Ignored', 'अतिरिक्त')}</span></div>
          <div class="omr-stat"><strong>${unmarkedCount}</strong><span>${ui('Blank', 'खाली')}</span></div>
        </div>
        ${
          mcqEval.excessCount > 0
            ? `<div class="bseb-excess-alert" style="margin:6px 0 8px;font-size:11.2px;">⚠️ ${ui(`BSEB OMR Scanner evaluates ONLY first ${t.mcqChoiceCap} filled rows — ${mcqEval.excessCount} extra marked row(s) below are IGNORED.`, `BSEB OMR स्कैनर केवल प्रथम ${t.mcqChoiceCap} भरे उत्तर जाँचेगा — नीचे ${mcqEval.excessCount} अतिरिक्त उत्तर अमान्य हैं।`)}</div>`
            : ''
        }
        <div class="omr-filter-row">
          <button type="button" class="d3-filter-chip ${state.omrFilter === 'all' ? 'active' : ''}" data-omr-filter="all">${ui('All', 'सभी')} (${t.mcqs.length})</button>
          <button type="button" class="d3-filter-chip ${state.omrFilter === 'marked' ? 'active' : ''}" data-omr-filter="marked">${ui('Marked', 'भरे')} (${mcqEval.attemptedCount})</button>
          <button type="button" class="d3-filter-chip ${state.omrFilter === 'unmarked' ? 'active' : ''}" data-omr-filter="unmarked">${ui('Blank', 'खाली')} (${unmarkedCount})</button>
          ${mcqEval.excessCount > 0 ? `<button type="button" class="d3-filter-chip ${state.omrFilter === 'extra' ? 'active' : ''}" data-omr-filter="extra">⚠️ ${ui('Extra', 'अतिरिक्त')} (${mcqEval.excessCount})</button>` : ''}
        </div>
        <div class="omr-grid">
          ${filteredIndices
            .map((qi) => {
              const m = t.mcqs[qi];
              const picked = t.mcqAnswers[qi];
              const isExtra = mcqEval.ignoredSet.has(qi);
              const rank = mcqEval.rankByIndex[qi];
              return `
                <div class="omr-row ${isExtra ? 'omr-row-extra' : ''}">
                  <button type="button" class="omr-qnum-btn" data-omr-jump="${qi}" title="${ui('Jump to question', 'प्रश्न पर जाएं')}">Q${qi + 1}</button>
                  <span class="omr-bubbles">
                    ${[0, 1, 2, 3]
                      .map((oi) => {
                        let cls = 'omr-bubble';
                        if (t.submitted) {
                          if (oi === m.correctIndex) cls += ' correct';
                          else if (picked === oi) cls += ' wrong';
                        } else if (picked === oi) {
                          cls += isExtra ? ' picked extra' : ' picked';
                        }
                        return `<button type="button" class="${cls}" data-mcq-q="${qi}" data-mcq-o="${oi}" ${t.submitted ? 'disabled' : ''}>${labels[oi] || String.fromCharCode(65 + oi)}</button>`;
                      })
                      .join('')}
                  </span>
                  <span class="omr-row-status ${isExtra ? 'extra' : rank ? 'counted' : ''}">${isExtra ? '!' : rank ? `#${rank}` : ''}</span>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    </div>
  `;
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
          <div class="modal-title">📤 ${ui('Share BSEB Topper Studio (APK)', 'BSEB Topper Studio शेयर करें (APK)')}</div>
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
            <a href="${esc(sanitizeHttpUrl(apkUrl, GITHUB_RELEASES_WEB_URL))}" target="_blank" rel="noopener noreferrer" class="btn btn-ok" style="text-decoration:none;">⬇ ${ui('Download Latest Android APK', 'नवीनतम Android APK डाउनलोड करें')}</a>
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
  const themeChoices: Array<{ id: ThemeMode; label: string; dot: string; bg: string }> = [
    { id: 'high-contrast', label: ui('High-Contrast Dark', 'हाई-कंट्रास्ट डार्क'), dot: '#FACC15', bg: '#000000' },
    { id: 'sepia', label: ui('Sepia Study', 'सेपिया स्टडी पेपर'), dot: '#9A3412', bg: '#F5EFE2' },
    { id: 'amoled', label: ui('AMOLED Pitch Black', 'AMOLED पिच ब्लैक'), dot: '#14B8A6', bg: '#000000' },
    { id: 'light', label: ui('Crisp Pure White', 'शुद्ध सफेद (White)'), dot: '#0F4C5C', bg: '#FFFFFF' },
    { id: 'navy', label: ui('Midnight Navy', 'मिडनाइट नेवी'), dot: '#38BDF8', bg: '#0B132B' },
    { id: 'forest', label: ui('Forest Slate', 'फॉरेस्ट स्लेट'), dot: '#34D399', bg: '#0D1F1C' },
    { id: 'system', label: ui('System Auto', 'सिस्टम ऑटो'), dot: '#64748B', bg: '#E2E8F0' },
  ];
  const activeThemeMeta = themeChoices.find((t) => t.id === s.themeMode) || themeChoices[1];
  const accentPresets = [
    { hex: '', label: ui('Default', 'डिफ़ॉल्ट'), swatch: activeThemeMeta.dot },
    { hex: '#0F4C5C', label: 'Teal', swatch: '#0F4C5C' },
    { hex: '#2563EB', label: 'Blue', swatch: '#2563EB' },
    { hex: '#059669', label: 'Emerald', swatch: '#059669' },
    { hex: '#7C3AED', label: 'Violet', swatch: '#7C3AED' },
    { hex: '#D97706', label: 'Amber', swatch: '#D97706' },
    { hex: '#E11D48', label: 'Rose', swatch: '#E11D48' },
  ];
  const scaleOptions = [
    { val: 0.9, label: '90%' },
    { val: 1, label: '100%' },
    { val: 1.12, label: '112%' },
    { val: 1.25, label: '125%' },
  ];
  const otaStatusLabel = state.otaChecking
    ? ui('Syncing...', 'सिंक हो रहा...')
    : rel
      ? ui('New APK Available', 'नया APK उपलब्ध')
      : state.appVersion.otaLastSyncedMs > 0
        ? ui('Synced', 'सिंक है')
        : ui('Offline Ready', 'ऑफ़लाइन तैयार');
  const appVerStr = state.appVersion.versionName
    ? `App APK: v${state.appVersion.versionName.replace(/^[vV]/, '')}${state.appVersion.versionCode ? ` (Build ${state.appVersion.versionCode})` : ''}`
    : formatVersionMetaLine();
  const bundleStr = state.appVersion.otaBundleVersion
    ? `OTA Bundle: ${state.appVersion.otaBundleVersion}${state.appVersion.otaFileCount ? ` · ${state.appVersion.otaFileCount} files` : ''}`
    : ui('OTA Bundle: Offline Bundled', 'OTA बंडल: ऑफ़लाइन बंडल्ड');

  const mediumLabel = s.studyMedium === 'en' ? 'English Medium' : 'हिंदी माध्यम (Hindi Medium)';
  const enabledNames = state.subjectsIndex
    .filter((sub) => s.enabledSubjects.includes(sub.id))
    .map((sub) => formatSubjectDisplayName(sub));
  const subjectsSummary =
    enabledNames.length <= 3
      ? enabledNames.join(', ')
      : `${enabledNames.length} ${ui('Subjects Active', 'सक्रिय विषय')} (${enabledNames.slice(0, 2).join(', ')}…)`;

  const selectedTier = state.aiModelTier || s.aiModelTier || 'lite';
  const tierSizeMb = selectedTier === 'standard' ? 350 : 180;
  const tierShortLabel = selectedTier === 'standard' ? ui('Standard (~350 MB)', 'स्टैंडर्ड (~350 MB)') : ui('Ultra-Fast Lite (~180 MB)', 'अल्ट्रा-फ़ास्ट लाइट (~180 MB)');
  const shieldActiveNow = s.focusShieldEnabled || (s.focusShieldAutoTimer && state.focusTimer.running);

  return `
    <div class="modal-backdrop ${state.settingsModalOpen ? 'open' : ''}" id="settingsModalBackdrop">
      <div class="settings-modal settings-compact" role="dialog" aria-label="${ui('Settings', 'सेटिंग्स')}">
        <div class="modal-head" style="margin-bottom:8px;">
          <div class="modal-title">⚙ ${ui('Settings', 'सेटिंग्स')}</div>
          <button type="button" class="modal-close" id="btnCloseSettingsModal">✕</button>
        </div>

        ${state.settingsToastText ? `<div class="settings-toast">${esc(state.settingsToastText)}</div>` : ''}

        <!-- 0. Quick Shortcuts: Dedicated Student Profile + Onboarding Wizard -->
        <div class="settings-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
              ${renderStudentAvatarSvg(s.studentAvatar || 'scholar', 'sm')}
              <div style="min-width:0;">
                <div style="font-size:13.2px;font-weight:900;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(getDisplayStudentName())}</div>
                <div style="font-size:11.2px;color:var(--muted);">${ui('Target', 'लक्ष्य')} ${s.targetBoardScore || 90}%+ · ${state.targetPlan.questionsGoal} Q/day</div>
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary btn-sm" id="btnSettingsOpenProfile">👤 ${ui('Edit Profile', 'प्रोफ़ाइल बदलें')}</button>
              <button type="button" class="btn btn-sm" id="btnRelaunchOnboardingWizard">✨ ${ui('Setup Wizard', 'सेटअप विज़ार्ड')}</button>
            </div>
          </div>
        </div>

        <!-- 0B. Daily Target Setup Wizard -->
        <div class="settings-card">
          <div class="settings-card-head">
            <h3>🎯 ${ui('Daily Target Setup Wizard', 'दैनिक लक्ष्य सेटअप विज़ार्ड')}</h3>
          </div>
          <button type="button" class="settings-dd-trigger" data-toggle-settings-dd="target">
            <span class="settings-dd-left">
              <span><strong>${ui('Plan:', 'योजना:')}</strong> ${state.targetPlan.chaptersGoal} Ch · ${state.targetPlan.cardsGoal} ${ui('Cards', 'कार्ड')} · ${state.targetPlan.questionsGoal} Qs · 🔀 ${ui('Auto-Shuffle', 'ऑटो-शफ़ल')}</span>
            </span>
            <span class="settings-dd-caret">${state.settingsDropdownOpen === 'target' ? '▴' : '▾'}</span>
          </button>
          ${
            state.settingsDropdownOpen === 'target'
              ? `<div class="settings-dd-panel" style="padding:8px;">
                  ${renderTargetSetupWizardControlsHtml(getVisibleSubjects())}
                </div>`
              : ''
          }
        </div>

        <!-- 1. Appearance, Multi-Theme & Global Text Scale -->
        <div class="settings-card">
          <div class="settings-card-head">
            <h3>${ui('Appearance & Theme', 'थीम और दिखावट')}</h3>
          </div>

          <button type="button" class="settings-dd-trigger" data-toggle-settings-dd="theme">
            <span class="settings-dd-left">
              <span class="theme-dot-swatch" style="background:${activeThemeMeta.bg};border-color:${s.accentColor || activeThemeMeta.dot};"></span>
              <span><strong>${ui('Theme:', 'थीम:')}</strong> ${esc(activeThemeMeta.label)}</span>
            </span>
            <span class="settings-dd-caret">${state.settingsDropdownOpen === 'theme' ? '▴' : '▾'}</span>
          </button>

          ${
            state.settingsDropdownOpen === 'theme'
              ? `<div class="settings-dd-panel">
                  <div class="theme-palette-grid">
                    ${themeChoices
                      .map(
                        (tc) => `
                          <button type="button" class="theme-opt-btn ${s.themeMode === tc.id ? 'active' : ''}" data-theme-pill="${tc.id}">
                            <span class="theme-dot-swatch" style="background:${tc.bg};border-color:${tc.dot};"></span>
                            <span>${esc(tc.label)}</span>
                          </button>
                        `,
                      )
                      .join('')}
                  </div>
                  <div class="accent-picker-row">
                    <span class="settings-field-label" style="margin:0;">${ui('Accent Color', 'एक्सेंट रंग')}</span>
                    <div class="accent-swatches">
                      ${accentPresets
                        .map(
                          (ap) => `
                            <button type="button" class="accent-swatch-btn ${s.accentColor === ap.hex ? 'active' : ''}" data-accent-pick="${ap.hex}" title="${esc(ap.label)}" style="background:${ap.swatch};">${ap.hex === '' ? '↺' : ''}</button>
                          `,
                        )
                        .join('')}
                      <label class="accent-custom-label" title="${ui('Custom Color Picker', 'कस्टम रंग चुनें')}">
                        <input type="color" id="inputCustomAccent" value="${esc(s.accentColor || activeThemeMeta.dot)}" />
                        <span>🎨</span>
                      </label>
                    </div>
                  </div>
                </div>`
              : ''
          }

          <div class="settings-scale-row">
            <span class="settings-field-label" style="margin:0;">${ui('Text Size & Scale', 'टेक्स्ट साइज व स्केल')}</span>
            <div class="scale-seg-4" role="radiogroup" aria-label="${ui('UI Scale', 'UI स्केल')}">
              ${scaleOptions
                .map(
                  (opt) =>
                    `<button type="button" class="scale-seg-btn ${s.uiScale === opt.val ? 'active' : ''}" data-ui-scale="${opt.val}">${opt.label}</button>`,
                )
                .join('')}
            </div>
          </div>
        </div>

        <!-- 2. Active Subjects & Study Medium -->
        <div class="settings-card">
          <div class="settings-card-head">
            <h3>${ui('Active Subjects & Study Medium', 'सक्रिय विषय एवं अध्ययन माध्यम')}</h3>
          </div>

          <button type="button" class="settings-dd-trigger" data-toggle-settings-dd="medium">
            <span class="settings-dd-left">
              <span><strong>${ui('Medium:', 'माध्यम:')}</strong> ${esc(mediumLabel)}</span>
            </span>
            <span class="settings-dd-caret">${state.settingsDropdownOpen === 'medium' ? '▴' : '▾'}</span>
          </button>
          ${
            state.settingsDropdownOpen === 'medium'
              ? `<div class="settings-dd-panel">
                  <button type="button" class="dd-choice-row ${s.studyMedium === 'hi' ? 'active' : ''}" data-def-medium="hi">
                    <span>हिंदी माध्यम (Hindi Medium)</span>
                    <span>${s.studyMedium === 'hi' ? '✓' : ''}</span>
                  </button>
                  <button type="button" class="dd-choice-row ${s.studyMedium === 'en' ? 'active' : ''}" data-def-medium="en">
                    <span>English Medium</span>
                    <span>${s.studyMedium === 'en' ? '✓' : ''}</span>
                  </button>
                </div>`
              : ''
          }

          <button type="button" class="settings-dd-trigger" style="margin-top:6px;" data-toggle-settings-dd="subjects">
            <span class="settings-dd-left">
              <span><strong>${ui('Subjects:', 'विषय:')}</strong> ${esc(subjectsSummary)}</span>
            </span>
            <span class="settings-dd-caret">${state.settingsDropdownOpen === 'subjects' ? '▴' : '▾'}</span>
          </button>
          ${
            state.settingsDropdownOpen === 'subjects'
              ? `<div class="settings-dd-panel">
                  ${state.subjectsIndex
                    .map((sub) => {
                      const checked = s.enabledSubjects.includes(sub.id);
                      const lbl = sub.id === 'urdu' ? (s.studyMedium === 'en' ? 'Urdu' : 'उर्दू') : `${sub.nameHindi} (${sub.nameEnglish})`;
                      return `
                        <label class="dd-check-row">
                          <input type="checkbox" class="settings-sub-check" value="${esc(sub.id)}" ${checked ? 'checked' : ''} />
                          <span>${esc(lbl)}</span>
                        </label>
                      `;
                    })
                    .join('')}
                </div>`
              : ''
          }

          <button type="button" class="settings-dd-trigger" style="margin-top:6px;" data-toggle-settings-dd="evaluator">
            <span class="settings-dd-left">
              <span><strong>${ui('2M/5M Evaluator:', '2M/5M मूल्यांकन:')}</strong> ${esc(
                s.subjectiveEvaluator === 'small_ai'
                  ? ui(
                      state.aiModelState === 'SMALL_MODEL_ACTIVE'
                        ? `On-Device AI (${tierShortLabel})`
                        : 'On-Device AI (Fallback: Rubric)',
                      state.aiModelState === 'SMALL_MODEL_ACTIVE'
                        ? `ऑन-डिवाइस AI (${tierShortLabel})`
                        : 'ऑन-डिवाइस AI (फ़ॉलबैक: रुब्रिक)',
                    )
                  : ui('NCERT Rubric (0 MB)', 'NCERT रुब्रिक (0 MB)'),
              )}</span>
            </span>
            <span class="settings-dd-caret">${state.settingsDropdownOpen === 'evaluator' ? '▴' : '▾'}</span>
          </button>
          ${
            state.settingsDropdownOpen === 'evaluator'
              ? `<div class="settings-dd-panel">
                  <button type="button" class="dd-choice-row ${s.subjectiveEvaluator !== 'small_ai' ? 'active' : ''}" data-def-evaluator="rubric">
                    <span style="text-align:left;">
                      ${ui('NCERT Rubric (0 MB)', 'NCERT रुब्रिक (0 MB)')}
                      <span class="settings-eval-meta">${ui('Instant offline keyword & concept marking for 2M/5M', '2M/5M के लिए तुरंत ऑफ़लाइन NCERT कुंजी मूल्यांकन')}</span>
                    </span>
                    <span>${s.subjectiveEvaluator !== 'small_ai' ? '✓' : ''}</span>
                  </button>
                  <button type="button" class="dd-choice-row ${s.subjectiveEvaluator === 'small_ai' ? 'active' : ''}" data-def-evaluator="small_ai">
                    <span style="text-align:left;">
                      ${ui('On-Device AI Model (~180–350 MB)', 'ऑन-डिवाइस AI मॉडल (~180–350 MB)')}
                      <span class="settings-eval-meta">${
                        state.aiModelState === 'SMALL_MODEL_ACTIVE'
                          ? ui('Active · Deep semantic feedback + rubric scoring', 'सक्रिय · गहरा AI मूल्यांकन + रुब्रिक अंकन')
                          : ui('Download Lite or Standard model below (auto-falls back to Rubric)', 'नीचे लाइट या स्टैंडर्ड मॉडल डाउनलोड करें (तब तक रुब्रिक सक्रिय)')
                      }</span>
                    </span>
                    <span>${s.subjectiveEvaluator === 'small_ai' ? '✓' : ''}</span>
                  </button>
                </div>`
              : ''
          }
        </div>

        <!-- 2B. Compact Offline AI Tutor & Model Tier Downloader -->
        <div class="settings-card">
          <div class="settings-card-head">
            <h3>🧠 ${ui('Offline AI Tutor & Model Tier', 'ऑफ़लाइन AI ट्यूटर व मॉडल चयन')}</h3>
            <span class="ai-model-status-pill ${state.aiModelState === 'SMALL_MODEL_ACTIVE' ? 'active' : ''}">${esc(state.aiModelStatusLabel)}</span>
          </div>
          <label class="settings-toggle-row" for="switchSettingsFloatingAi">
            <div class="settings-toggle-text">
              <span class="settings-toggle-title">🤖 ${ui('Enable Floating AI Tutor Bubble', 'फ़्लोटिंग AI ट्यूटर बबल सक्रिय करें')}</span>
              <span class="settings-toggle-sub">${ui('Turn ON for draggable AI + OCR bubble over Notes, Revision & Tests; OFF to hide.', 'ऑन करने पर ड्रैगेबल AI + OCR बबल दिखता है; ऑफ़ करने पर साफ़-सुथरा बंद हो जाता है।')}</span>
            </div>
            <span class="toggle-switch">
              <input type="checkbox" id="switchSettingsFloatingAi" ${state.settings.floatingAiBubbleEnabled ? 'checked' : ''} />
              <span class="toggle-slider"></span>
            </span>
          </label>

          <div class="ai-tier-grid" role="radiogroup" aria-label="${ui('Select Offline AI Model Tier', 'ऑफ़लाइन AI मॉडल चुनें')}">
            <button type="button" class="ai-tier-card ${selectedTier === 'lite' ? 'active' : ''}" data-ai-tier="lite" ${state.aiModelState === 'DOWNLOADING' ? 'disabled' : ''}>
              <div class="ai-tier-head">
                <span class="ai-tier-title">⚡ ${ui('Ultra-Fast Lite', 'अल्ट्रा-फ़ास्ट लाइट')}</span>
                <span class="ai-tier-rec">${ui('Recommended', 'अनुशंसित')}</span>
              </div>
              <div class="ai-tier-meta">~180 MB · Q4 Quantized · ${ui('Instant explanations', 'तुरंत आसान व्याख्या')}</div>
            </button>
            <button type="button" class="ai-tier-card ${selectedTier === 'standard' ? 'active' : ''}" data-ai-tier="standard" ${state.aiModelState === 'DOWNLOADING' ? 'disabled' : ''}>
              <div class="ai-tier-head">
                <span class="ai-tier-title">🧠 ${ui('Standard AI', 'स्टैंडर्ड AI')}</span>
              </div>
              <div class="ai-tier-meta">~350 MB · Q8 Precision · ${ui('Deeper derivations', 'गहन उत्तर व व्युत्पत्ति')}</div>
            </button>
          </div>

          ${
            state.aiModelState === 'DOWNLOADING' || state.aiModelState === 'PAUSED'
              ? `<div class="ai-model-progress-track">
                   <div class="ai-model-progress-fill" style="width:${Math.min(100, Math.max(4, state.aiModelProgress))}%;"></div>
                 </div>
                 <div style="font-size:11.2px;font-weight:700;color:var(--brand);margin-bottom:8px;">
                   ${state.aiModelState === 'PAUSED' ? ui('Paused', 'रुका हुआ') : ui('Downloading', 'डाउनलोड हो रहा है')} · ${state.aiModelProgress}% (${state.aiModelDownloadedMb} / ${state.aiModelTotalMb || tierSizeMb} MB)
                 </div>`
              : ''
          }
          <div class="settings-grid-2">
            ${
              state.aiModelState === 'DOWNLOADING'
                ? `<button type="button" class="btn btn-sm" id="btnAiModelPause">⏸ ${ui('Pause', 'रोकें')}</button>
                   <button type="button" class="btn btn-sm settings-danger-btn" id="btnAiModelRemove">🗑 ${ui('Cancel / Remove', 'रद्द करें')}</button>`
                : state.aiModelState === 'PAUSED'
                  ? `<button type="button" class="btn btn-primary btn-sm" id="btnAiModelDownload">▶ ${ui(`Resume (~${tierSizeMb} MB)`, `जारी रखें (~${tierSizeMb} MB)`)}</button>
                     <button type="button" class="btn btn-sm settings-danger-btn" id="btnAiModelRemove">🗑 ${ui('Remove', 'हटाएं')}</button>`
                  : state.aiModelState === 'SMALL_MODEL_ACTIVE'
                    ? `<button type="button" class="btn btn-ok btn-sm" id="btnSettingsLaunchFloatingAi">🤖 ${ui('Open AI Tutor', 'AI ट्यूटर खोलें')}</button>
                       <button type="button" class="btn btn-sm settings-danger-btn" id="btnAiModelRemove">🗑 ${ui(`Remove (~${state.aiModelTotalMb || tierSizeMb} MB)`, 'मॉडल हटाएं')}</button>`
                    : `<button type="button" class="btn btn-primary btn-sm" style="grid-column:1/-1;" id="btnAiModelDownload">⬇️ ${ui(`Download ${tierShortLabel}`, `${tierShortLabel} डाउनलोड करें`)}</button>`
            }
            ${
              state.aiModelState !== 'SMALL_MODEL_ACTIVE'
                ? `<button type="button" class="btn btn-sm" style="grid-column:1/-1;" id="btnSettingsLaunchFloatingAi">🤖 ${ui('Launch Floating AI Explainer + OCR', 'फ़्लोटिंग AI एक्सप्लेनर + OCR खोलें')}</button>`
                : ''
            }
          </div>
        </div>

        <!-- 2C. Focus Shield (Block Instagram Reels & YouTube Shorts + Android Quick Tile & Countdown Widget) -->
        <div class="settings-card focus-shield-card">
          <div class="settings-card-head">
            <h3>🛡️ ${ui('Focus Shield (Block Insta Reels & YT Shorts)', 'फ़ोकस शील्ड (इंस्टा रील्स व YT शॉर्ट्स ब्लॉकर)')}</h3>
            <span class="ai-model-status-pill ${shieldActiveNow ? 'active' : ''}">
              ${shieldActiveNow ? ui('Active', 'सक्रिय') : ui('Off', 'बंद')}
            </span>
          </div>

          <label class="settings-toggle-row" for="switchFocusShieldMaster">
            <div class="settings-toggle-text">
              <span class="settings-toggle-title">${ui('Master Focus Shield', 'मास्टर फ़ोकस शील्ड')}</span>
              <span class="settings-toggle-sub">${ui('Instantly blocks short-form distraction feeds while keeping your study apps smooth.', 'शॉर्ट वीडियो भटकाव रोकता है जबकि पढ़ाई के वीडियो व नोट्स सामान्य चलते हैं।')}</span>
            </div>
            <span class="toggle-switch">
              <input type="checkbox" id="switchFocusShieldMaster" ${s.focusShieldEnabled ? 'checked' : ''} />
              <span class="toggle-slider"></span>
            </span>
          </label>

          <label class="settings-toggle-row" for="switchFocusShieldInsta">
            <div class="settings-toggle-text">
              <span class="settings-toggle-title">📵 ${ui('Block Instagram Reels', 'Instagram Reels ब्लॉक करें')}</span>
              <span class="settings-toggle-sub">${ui('Auto-exits Reels feed when scrolling is detected.', 'रील्स फ़ीड खुलते ही तुरंत बाहर निकालता है।')}</span>
            </div>
            <span class="toggle-switch">
              <input type="checkbox" id="switchFocusShieldInsta" ${s.focusShieldBlockInstaReels ? 'checked' : ''} />
              <span class="toggle-slider"></span>
            </span>
          </label>

          <label class="settings-toggle-row" for="switchFocusShieldYt">
            <div class="settings-toggle-text">
              <span class="settings-toggle-title">▶️ ${ui('Block YouTube Shorts Only', 'केवल YouTube Shorts ब्लॉक करें')}</span>
              <span class="settings-toggle-sub">${ui('Strictly blocks Shorts shelf/player — regular YouTube study lectures remain 100% accessible.', 'केवल Shorts रोकता है — सामान्य YouTube पढ़ाई के वीडियो 100% चलते रहेंगे।')}</span>
            </div>
            <span class="toggle-switch">
              <input type="checkbox" id="switchFocusShieldYt" ${s.focusShieldBlockYtShorts ? 'checked' : ''} />
              <span class="toggle-slider"></span>
            </span>
          </label>

          <label class="settings-toggle-row" for="switchFocusShieldAutoTimer">
            <div class="settings-toggle-text">
              <span class="settings-toggle-title">⏱ ${ui('Auto-Enable During Focus Timer', 'फ़ोकस टाइमर के दौरान स्वतः चालू')}</span>
              <span class="settings-toggle-sub">${ui('Turns on Focus Shield automatically whenever a chapter Focus Session runs.', 'अध्याय फ़ोकस टाइमर चलते ही शील्ड अपने आप सक्रिय हो जाएगी।')}</span>
            </div>
            <span class="toggle-switch">
              <input type="checkbox" id="switchFocusShieldAutoTimer" ${s.focusShieldAutoTimer ? 'checked' : ''} />
              <span class="toggle-slider"></span>
            </span>
          </label>

          <div class="focus-shield-guide">
            <div class="focus-shield-guide-line">
              <span>${
                state.focusShieldAccessibilityActive
                  ? `✅ ${ui('Android Accessibility Service Connected', 'Android एक्सेसिबिलिटी सेवा सक्रिय है')}`
                  : `🔐 ${ui('Android Accessibility permission needed for system-wide blocking', 'सिस्टम-वाइड ब्लॉकिंग के लिए Android एक्सेसिबिलिटी अनुमति ज़रूरी है')}`
              }</span>
              ${state.focusShieldBlockedCount > 0 ? `<span class="tabular-nums">· ${state.focusShieldBlockedCount} ${ui('blocked', 'रोके गए')}</span>` : ''}
            </div>
            <div class="focus-shield-tile-tip">
              🎛️ ${ui(
                'Quick Control Panel Tile: Pull down your Android notification shade → Edit Tiles → drag “BSEB Focus Shield” for 1-tap toggle anytime.',
                'क्विक कंट्रोल पैनल टाइल: Android नोटिफ़िकेशन पैनल नीचे खींचें → Edit Tiles → “BSEB Focus Shield” जोड़ें और 1-टैप में चालू/बंद करें।',
              )}
            </div>
          </div>

          <div class="settings-grid-2" style="margin-top:8px;">
            <button type="button" class="btn btn-primary btn-sm" id="btnSettingsEnableFocusShieldPerm">🔐 ${ui('Enable Accessibility', 'एक्सेसिबिलिटी सेटअप')}</button>
            <button type="button" class="btn btn-sm" id="btnSettingsPinWidget">📌 ${ui('Add Home Widget', 'होम स्क्रीन विजेट जोड़ें')}</button>
          </div>
        </div>

        <!-- 3. Backup, Restore & Storage -->
        <div class="settings-card">
          <div class="settings-card-head">
            <h3>💾 ${ui('Backup, Restore & Storage', 'बैकअप, रिस्टोर व स्टोरेज')}</h3>
          </div>
          <input type="file" id="hiddenWebRestoreInput" accept=".json,application/json" style="display:none;" />
          <div class="settings-grid-2">
            <button type="button" class="btn btn-primary btn-sm" id="btnWebExportBackup">💾 ${ui('Export JSON', 'बैकअप लें')}</button>
            <button type="button" class="btn btn-sm" id="btnWebRestoreBackup">📂 ${ui('Restore Backup', 'रिस्टोर करें')}</button>
            <button type="button" class="btn btn-sm" id="btnWebClearCache">🧹 ${ui('Clear Cache', 'कैश साफ़ करें')}</button>
            <button type="button" class="btn btn-sm settings-danger-btn" id="btnSettingsResetAnalytics">🗑 ${ui('Reset Progress', 'प्रगति रीसेट')}</button>
          </div>
          ${state.backupStatusText ? `<div style="margin-top:6px;font-size:11.4px;font-weight:700;color:var(--ok);">${esc(state.backupStatusText)}</div>` : ''}
        </div>

        <!-- 4. Modernized App Share, Live OTA Sync & Update Center -->
        <div class="settings-card">
          <div class="settings-card-head">
            <h3>📦 ${ui('App Share & Live Updates', 'ऐप शेयर एवं लाइव अपडेट')}</h3>
            <span class="settings-inline-status">${esc(otaStatusLabel)}</span>
          </div>

          <button type="button" class="settings-version-box settings-version-tap" id="btnSettingsVersionTap" title="${ui('App Version Info', 'ऐप वर्ज़न जानकारी')}">
            <div class="settings-version-main">${esc(appVerStr)}</div>
            <div class="settings-version-sub">${esc(bundleStr)}</div>
          </button>

          <div class="settings-share-grid">
            <button type="button" class="btn btn-ok btn-sm" style="grid-column:1/-1;" id="btnSettingsShareApk">📤 ${ui('Share App (APK)', 'ऐप शेयर करें (APK)')}</button>
            <button type="button" class="btn btn-sm" id="btnWebOtaCheck" ${state.otaChecking ? 'disabled' : ''} style="color:var(--brand);border-color:var(--brand);">
              ${state.otaChecking ? `⏳ ${ui('Syncing...', 'सिंक...')}` : `⚡ ${ui('Live OTA Sync', 'लाइव OTA सिंक')}`}
            </button>
            <button type="button" class="btn btn-primary btn-sm" id="btnOpenUnifiedUpdatePopup">
              📦 ${ui('Update Center', 'अपडेट सेंटर')}
            </button>
          </div>

          ${
            state.otaChecking || state.otaProgress > 0
              ? `<div class="ota-progress-track"><div class="ota-progress-fill" style="width:${Math.min(100, Math.max(8, state.otaProgress))}%;"></div></div>`
              : ''
          }
          ${state.otaStatusText ? `<div style="margin-top:6px;font-size:11.4px;font-weight:700;color:var(--brand);">${esc(state.otaStatusText)}</div>` : ''}
          ${state.updateStatusText ? `<div style="margin-top:4px;font-size:11.4px;color:var(--muted);">${esc(state.updateStatusText)}</div>` : ''}

          ${
            rel
              ? `<div class="settings-version-box" style="margin-top:8px;">
                  <div style="font-weight:800;font-size:12.4px;">${esc(rel.releaseName)} (${esc(rel.tagName)})${rel.publishedAt ? ` · ${esc(rel.publishedAt)}` : ''}</div>
                  <div style="font-size:11.2px;color:var(--brand);font-weight:700;">APK: ${esc(rel.apkName)} (${formatFileBytes(rel.apkSizeBytes)})</div>
                  <button type="button" class="btn btn-ok btn-sm" id="btnDownloadApkBgSettings" style="width:100%;margin-top:6px;">
                    ⬇ ${ui('Prepare Update (.apk)', 'अपडेट डाउनलोड करें (.apk)')}
                  </button>
                </div>`
              : ''
          }

          ${
            state.settingsCrashLogUnlocked
              ? `<div style="margin-top:8px;border-top:1px dashed var(--border);padding-top:8px;">
                  <button type="button" class="btn btn-sm" id="btnToggleWebCrashLog" style="width:100%;">🛠 ${ui('View Crash Diagnostics Log', 'क्रैश डायग्नोस्टिक्स लॉग देखें')}</button>
                  ${
                    state.settingsCrashLogOpen
                      ? `<pre class="crash-log-pre">${esc(
                          `Runtime: ${navigator.userAgent}\nTheme: ${s.themeMode} (Accent: ${s.accentColor || 'default'}, Scale: ${Math.round(s.uiScale * 100)}%)\nEnabled Subjects: ${s.enabledSubjects.join(', ')}\nCompleted Chapters: ${Object.keys(state.completedChapters).length}\nTest History: ${(state.analytics.history || []).length}\nErrors Logged: 0`,
                        )}</pre>`
                      : ''
                  }
                </div>`
              : ''
          }
        </div>
      </div>
    </div>
  `;
}

function openStudentProfileModal(): void {
  const bridge = getNativeBridge();
  if (bridge && typeof bridge.openStudentProfile === 'function') {
    try {
      bridge.openStudentProfile();
      return;
    } catch {
      // fall through to web profile modal
    }
  }
  state.profileDraft = {
    studentName: state.settings.studentName || 'Tanveer',
    studentAvatar: state.settings.studentAvatar || 'scholar',
    targetBoardScore: state.settings.targetBoardScore || 90,
    studyMedium: state.settings.studyMedium,
    enabledSubjects: [...state.settings.enabledSubjects],
    dailyTargetGoal: state.settings.dailyTargetGoal || 25,
  };
  state.profileToastText = '';
  state.navDrawerOpen = false;
  state.settingsModalOpen = false;
  state.profileModalOpen = true;
  renderApp();
}

function renderStudentProfileModalHtml(): string {
  if (!state.profileModalOpen) return '';
  const d = state.profileDraft;
  const isEn = state.settings.studyMedium === 'en';
  const kpi = computeDashboardStats();
  const chProg = getOverallChapterCompletionProgress();
  const streak = Math.max(1, kpi.streak || 1);
  const testsTaken = (state.analytics.history || []).length;
  const avgAccuracy = Math.round(kpi.avgAccuracy || 0);
  const totalFocusMins = Object.values(state.focusStore.byChapter || {}).reduce((acc, v) => acc + (v.totalMinutes || 0), 0);

  const badges: Array<{ icon: string; title: string; sub: string; unlocked: boolean }> = [
    {
      icon: '🔥',
      title: ui(`${streak}-Day Streak`, `${streak}-दिन स्ट्रीक`),
      sub: streak >= 7 ? ui('Consistency Star', 'निरंतरता सितारा') : ui('Keep studying daily', 'रोज़ अभ्यास जारी रखें'),
      unlocked: streak >= 1,
    },
    {
      icon: '📖',
      title: ui(`${chProg.completed} Chapters`, `${chProg.completed} अध्याय पूर्ण`),
      sub: `${chProg.pct}% ${ui('Syllabus', 'पाठ्यक्रम')}`,
      unlocked: chProg.completed >= 1,
    },
    {
      icon: '📝',
      title: ui(`${testsTaken} Tests`, `${testsTaken} टेस्ट दिए`),
      sub: avgAccuracy > 0 ? `${avgAccuracy}% ${ui('Avg', 'औसत')}` : ui('Start 1st mock', 'पहला मॉक दें'),
      unlocked: testsTaken >= 1,
    },
    {
      icon: '🎯',
      title: ui(`${d.targetBoardScore}%+ Goal`, `${d.targetBoardScore}%+ लक्ष्य`),
      sub: totalFocusMins > 0 ? `${totalFocusMins}m ${ui('focused', 'फ़ोकस')}` : ui('BSEB 2027 Topper', 'BSEB 2027 टॉपर'),
      unlocked: true,
    },
  ];

  const scoreChoices = [
    { val: 75, label: '75%+', tag: ui('First Div.', 'प्रथम श्रेणी') },
    { val: 85, label: '85%+', tag: ui('Distinction', 'डिस्टिंक्शन') },
    { val: 90, label: '90%+', tag: ui('State Topper', 'स्टेट टॉपर') },
    { val: 95, label: '95%+', tag: ui('Rank 1 Aim', 'रैंक 1 लक्ष्य') },
  ];
  const goalChoices = [15, 25, 40, 60];

  const subjectChoices = [
    { id: 'biology', label: ui('🧬 Biology', '🧬 जीव विज्ञान') },
    { id: 'physics', label: ui('⚡ Physics', '⚡ भौतिकी') },
    { id: 'chemistry', label: ui('🧪 Chemistry', '🧪 रसायन') },
    { id: 'mathematics', label: ui('📐 Maths', '📐 गणित') },
    { id: 'english', label: ui('📘 English', '📘 अंग्रेज़ी') },
    { id: 'hindi', label: ui('📙 Hindi', '📙 हिंदी') },
    { id: 'urdu', label: ui('📗 Urdu', '📗 उर्दू') },
  ];

  return `
    <div class="modal-backdrop open no-print" id="studentProfileBackdrop">
      <div class="settings-modal profile-modal" role="dialog" aria-modal="true" aria-label="${ui('Student Profile', 'विद्यार्थी प्रोफ़ाइल')}">
        <div class="modal-head" style="margin-bottom:8px;">
          <div class="modal-title">👤 ${ui('Student Profile', 'विद्यार्थी प्रोफ़ाइल')}</div>
          <button type="button" class="modal-close" id="btnCloseStudentProfile" aria-label="${ui('Close', 'बंद करें')}">✕</button>
        </div>

        ${state.profileToastText ? `<div class="settings-toast">${esc(state.profileToastText)}</div>` : ''}

        <!-- Profile Hero + Lifetime Streak Summary -->
        <div class="profile-hero-card">
          <div class="profile-hero-top">
            ${renderStudentAvatarSvg(d.studentAvatar || 'scholar')}
            <div style="min-width:0;flex:1;">
              <div class="profile-hero-name">${esc(d.studentName.trim() || 'Tanveer')}</div>
              <div class="profile-hero-meta">
                BSEB Class 12 (2027) · ${d.studyMedium === 'en' ? 'English Medium' : 'हिंदी माध्यम'} · 🎯 ${d.targetBoardScore}%+
              </div>
              <div class="profile-hero-stats tabular-nums">
                <span>🔥 ${streak}d ${ui('Streak', 'स्ट्रीक')}</span>
                <span>·</span>
                <span>📖 ${chProg.completed}/${chProg.total} Ch</span>
                <span>·</span>
                <span>📝 ${testsTaken} ${ui('Tests', 'टेस्ट')}</span>
              </div>
            </div>
          </div>

          <div class="profile-badges-grid">
            ${badges
              .map(
                (b) => `
                  <div class="profile-badge-tile ${b.unlocked ? 'unlocked' : 'locked'}">
                    <span class="profile-badge-ico">${b.icon}</span>
                    <div class="profile-badge-title">${esc(b.title)}</div>
                    <div class="profile-badge-sub">${esc(b.sub)}</div>
                  </div>
                `,
              )
              .join('')}
          </div>
        </div>

        <!-- Edit Name & Avatar -->
        <div class="settings-card">
          <div class="settings-card-head">
            <h3>✏️ ${ui('Name & Study Avatar', 'नाम व स्टडी अवतार')}</h3>
          </div>
          <input
            type="text"
            id="inputProfileStudentName"
            maxlength="48"
            value="${esc(d.studentName)}"
            placeholder="${ui('Enter your name (e.g., Tanveer)', 'अपना नाम लिखें (जैसे: Tanveer)')}"
            style="width:100%;min-height:42px;padding:8px 12px;border-radius:10px;border:1.5px solid var(--border);background:var(--bg);color:var(--ink);font:inherit;font-size:14px;font-weight:700;margin-bottom:10px;"
          />
          <div class="avatar-picker-grid" role="radiogroup" aria-label="${ui('Choose Avatar', 'अवतार चुनें')}">
            ${STUDENT_AVATARS.map((av) => {
              const on = (d.studentAvatar || 'scholar') === av.id;
              return `
                <button type="button" class="avatar-picker-btn ${on ? 'active' : ''}" data-profile-avatar="${av.id}" aria-pressed="${on ? 'true' : 'false'}">
                  ${renderStudentAvatarSvg(av.id, 'sm')}
                  <span class="avatar-picker-label">${esc(isEn ? av.labelEn : av.labelHi)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Target Board Score & Study Medium -->
        <div class="settings-card">
          <div class="settings-card-head">
            <h3>🏆 ${ui('Target Board Score (BSEB 2027)', 'बोर्ड परीक्षा लक्ष्य (BSEB 2027)')}</h3>
          </div>
          <div class="profile-score-grid">
            ${scoreChoices
              .map(
                (sc) => `
                  <button type="button" class="profile-choice-btn ${d.targetBoardScore === sc.val ? 'active' : ''}" data-profile-score="${sc.val}">
                    <span class="profile-choice-main tabular-nums">${sc.label}</span>
                    <span class="profile-choice-sub">${esc(sc.tag)}</span>
                  </button>
                `,
              )
              .join('')}
          </div>

          <div class="settings-card-head" style="margin-top:12px;">
            <h3>🌐 ${ui('Study Medium', 'अध्ययन माध्यम')}</h3>
          </div>
          <div class="settings-grid-2">
            <button type="button" class="profile-choice-btn ${d.studyMedium === 'hi' ? 'active' : ''}" data-profile-medium="hi">
              <span class="profile-choice-main">हिंदी माध्यम</span>
              <span class="profile-choice-sub">BSEB Hindi</span>
            </button>
            <button type="button" class="profile-choice-btn ${d.studyMedium === 'en' ? 'active' : ''}" data-profile-medium="en">
              <span class="profile-choice-main">English Medium</span>
              <span class="profile-choice-sub">NCERT English</span>
            </button>
          </div>
        </div>

        <!-- Active Subjects & Daily Goal -->
        <div class="settings-card">
          <div class="settings-card-head">
            <h3>📚 ${ui('Active Subjects', 'सक्रिय विषय')}</h3>
            <span class="settings-inline-status">${d.enabledSubjects.length} ${ui('selected', 'चयनित')}</span>
          </div>
          <div class="profile-subject-grid">
            ${subjectChoices
              .map((sc) => {
                const active = d.enabledSubjects.includes(sc.id);
                return `<button type="button" class="profile-sub-chip ${active ? 'active' : ''}" data-profile-sub="${sc.id}">${active ? '✓ ' : ''}${esc(sc.label)}</button>`;
              })
              .join('')}
          </div>

          <div class="settings-card-head" style="margin-top:12px;">
            <h3>🎯 ${ui('Daily Study Goal', 'दैनिक अभ्यास लक्ष्य')}</h3>
          </div>
          <div class="scale-seg-4" role="radiogroup" aria-label="${ui('Daily Questions Goal', 'दैनिक प्रश्न लक्ष्य')}">
            ${goalChoices
              .map(
                (g) =>
                  `<button type="button" class="scale-seg-btn ${d.dailyTargetGoal === g ? 'active' : ''}" data-profile-goal="${g}">${g} Qs</button>`,
              )
              .join('')}
          </div>
        </div>

        <!-- Home Screen Countdown Widget & Save Actions -->
        <div class="settings-card">
          <div class="settings-grid-2">
            <button type="button" class="btn btn-sm" id="btnProfilePinWidget">📌 ${ui('Add Countdown Widget', 'काउंटडाउन विजेट जोड़ें')}</button>
            <button type="button" class="btn btn-sm" id="btnProfileOpenSettings">⚙ ${ui('App Settings', 'ऐप सेटिंग्स')}</button>
          </div>
          <button type="button" class="btn btn-primary" id="btnSaveStudentProfile" style="width:100%;margin-top:8px;min-height:44px;font-weight:800;">
            ✓ ${ui('Save Student Profile', 'विद्यार्थी प्रोफ़ाइल सहेजें')}
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderPrintStudioModalHtml(): string {
  const p = state.print;
  const isLand = p.orientation === 'landscape';
  const subs = getVisibleSubjects();
  const subSummary = subs.find((s) => s.id === state.activeSubjectId) || subs[0];
  const isUrdu = subSummary?.id === 'urdu';
  const useEn = subSummary ? useEnglishFor(subSummary.id) : false;
  const subLabel = subSummary
    ? isUrdu
      ? subSummary.nameHindi
      : useEn
        ? subSummary.nameEnglish
        : subSummary.nameHindi
    : ui('Subject', 'विषय');

  const scopeMode = state.pdfBuilderScope || 'book';
  const checkedUnits = state.pdfBuilderUnitIds;
  const totalBookCh = subSummary?.chapterSummaries.length || 0;
  const boardVviChecked = Boolean(p.includeVvi || p.includeShortPyqs || p.includeLongPyqs);
  const mcqsChecked = Boolean(p.includeObjectivePyqs);
  const includeAnswerKeyAtEnd = !p.hideAnswers;
  const activeUnitIdsForSub = new Set((subSummary?.units || []).map((u) => u.id));
  const validCheckedUnitsCount = Array.from(checkedUnits).filter((id) => activeUnitIdsForSub.has(id)).length;
  const selectedSectionsCount = [
    p.includeTheory,
    p.includeTables,
    p.includeDiagrams,
    p.includeSolvedExamples,
    boardVviChecked,
    mcqsChecked,
  ].filter(Boolean).length;
  const exportDisabled = selectedSectionsCount === 0 || (scopeMode === 'units' && validCheckedUnitsCount === 0);

  // Calculate custom chapter/topic summary
  const customChCount =
    state.activeSelectedChapterIds.size > 0
      ? state.activeSelectedChapterIds.size
      : state.activeScope === 'single'
        ? 1
        : totalBookCh;
  const customTopicCount = state.activeSelectedTopicIds.size;

  const unitsChecklistHtml =
    scopeMode === 'units' && subSummary
      ? `<div class="pdf-unit-checklist">
           ${subSummary.units
             .map((u) => {
               const checked = checkedUnits.has(u.id);
               const uTitle = isUrdu
                 ? `${u.roman}: ${u.titleHindi}`
                 : useEn
                   ? `Unit ${u.roman}: ${u.titleEnglish || u.titleHindi}`
                   : `इकाई ${u.roman}: ${u.titleHindi}`;
               return `
                 <label class="pdf-unit-item ${checked ? 'checked' : ''}">
                   <input type="checkbox" data-pdf-unit-check="${esc(u.id)}" ${checked ? 'checked' : ''} />
                   <span class="pdf-unit-item-title">${esc(uTitle)}</span>
                   <span class="pdf-unit-item-meta">${u.chapterIds.length} ${ui('Ch', 'अध्याय')}</span>
                 </label>
               `;
             })
             .join('')}
         </div>`
      : '';

  const customPickerRowHtml =
    scopeMode === 'custom'
      ? `<div class="pdf-custom-scope-card">
           <div class="pdf-custom-scope-info">
             <strong>${customChCount} ${ui('Chapters', 'अध्याय')}${customTopicCount > 0 ? ` · ${customTopicCount} ${ui('Topics', 'टॉपिक')}` : ''}</strong>
             <span>${ui('Strictly locked to', 'केवल चयनित विषय:')} ${esc(subLabel)}</span>
           </div>
           <button type="button" class="btn btn-sm" id="btnPdfPickCustomTopics">✏️ ${ui('Select Chapters / Topics', 'अध्याय / टॉपिक चुनें')}</button>
         </div>`
      : '';

  return `
    <div class="modal-backdrop ${state.printModalOpen ? 'open' : ''}" id="printModalBackdrop">
      <div class="print-modal pdf-builder-drawer" role="dialog" aria-label="${ui('Custom A4 PDF Builder', 'कस्टम A4 PDF स्टूडियो')}">
        <div class="pdf-builder-header">
          <div class="pdf-builder-title-wrap">
            <div class="modal-title">📄 ${ui('Custom A4 PDF Builder', 'कस्टम A4 PDF स्टूडियो')}</div>
            <div class="pdf-builder-sub-row">
              ${subSummary ? renderSubjectIndicatorBadgeHtml(subSummary.id, useEn) : ''}
              <span>${esc(subLabel)} · ${totalBookCh} ${ui('Chapters', 'अध्याय')}</span>
            </div>
          </div>
          <button type="button" class="modal-close" id="btnClosePrintModal" aria-label="${ui('Close', 'बंद करें')}">✕</button>
        </div>

        <div class="pdf-builder-scroll">
          <div class="studio-group">
            <div class="studio-lbl"><span>1. ${ui('Content Scope', 'सामग्री का दायरा')}</span></div>
            <div class="pdf-scope-pills">
              <button type="button" class="opt-chip-btn ${scopeMode === 'book' ? 'active' : ''}" data-pdf-scope="book">📚 ${ui('Full Subject Book', 'पूरी पुस्तक')}</button>
              <button type="button" class="opt-chip-btn ${scopeMode === 'units' ? 'active' : ''}" data-pdf-scope="units">📑 ${ui('Specific Unit(s)', 'चुनी इकाई')}</button>
              <button type="button" class="opt-chip-btn ${scopeMode === 'custom' ? 'active' : ''}" data-pdf-scope="custom">🎯 ${ui('Selected Chapters / Topics', 'चुने अध्याय / टॉपिक')}</button>
            </div>
            ${unitsChecklistHtml}
            ${customPickerRowHtml}
          </div>

          <div class="studio-group">
            <div class="studio-lbl">
              <span>2. ${ui('Required Sections Checklist', 'PDF में शामिल करने वाले भाग')}</span>
              <span class="pdf-sec-count-badge">${selectedSectionsCount}/6</span>
            </div>
            <div class="pdf-section-checklist">
              <label class="pdf-check-card ${p.includeTheory ? 'checked' : ''}">
                <input type="checkbox" id="chkPdfTheory" ${p.includeTheory ? 'checked' : ''} />
                <span class="pdf-check-text">${ui('NCERT Core Theory & Definitions', 'NCERT मुख्य थ्योरी व परिभाषाएँ')}</span>
              </label>
              <label class="pdf-check-card ${p.includeTables ? 'checked' : ''}">
                <input type="checkbox" id="chkPdfTables" ${p.includeTables ? 'checked' : ''} />
                <span class="pdf-check-text">${ui('Key Formulas, Laws & Summary Tables', 'प्रमुख सूत्र, नियम व सारांश तालिकाएँ')}</span>
              </label>
              <label class="pdf-check-card ${p.includeDiagrams ? 'checked' : ''}">
                <input type="checkbox" id="chkPdfDiagrams" ${p.includeDiagrams ? 'checked' : ''} />
                <span class="pdf-check-text">${ui('Labeled SVG Diagrams', 'नामांकित SVG चित्र (Diagrams)')}</span>
              </label>
              <label class="pdf-check-card ${p.includeSolvedExamples ? 'checked' : ''}">
                <input type="checkbox" id="chkPdfSolvedExamples" ${p.includeSolvedExamples ? 'checked' : ''} />
                <span class="pdf-check-text">${ui('NCERT Solved Examples & In-Text Questions', 'NCERT हल उदाहरण व पाठ्यनिहित प्रश्न')}</span>
              </label>
              <label class="pdf-check-card ${boardVviChecked ? 'checked' : ''}">
                <input type="checkbox" id="chkPdfBoardVvi" ${boardVviChecked ? 'checked' : ''} />
                <span class="pdf-check-text">${ui('Board VVI Short (2M) & Long (5M) Answers', 'बोर्ड VVI लघु (2M) व दीर्घ (5M) उत्तर')}</span>
              </label>
              <label class="pdf-check-card ${mcqsChecked ? 'checked' : ''}">
                <input type="checkbox" id="chkPdfMcqs" ${mcqsChecked ? 'checked' : ''} />
                <span class="pdf-check-text">${ui('Chapter MCQs & PYQs', 'अध्याय वस्तुनिष्ठ (MCQs) व PYQs')}</span>
              </label>
              ${
                mcqsChecked
                  ? `<label class="pdf-check-subcard ${includeAnswerKeyAtEnd ? 'checked' : ''}">
                       <input type="checkbox" id="chkPdfAnswerKeyEnd" ${includeAnswerKeyAtEnd ? 'checked' : ''} />
                       <span>${ui('Include Answer Key at End', 'अंत में उत्तर कुंजी (Answer Key) शामिल करें')}</span>
                     </label>`
                  : ''
              }
            </div>
            ${
              selectedSectionsCount === 0
                ? `<div class="pdf-validation-hint">${ui('Select at least 1 section above to build your A4 PDF.', 'A4 PDF बनाने के लिए ऊपर से कम से कम 1 भाग चुनें।')}</div>`
                : ''
            }
          </div>

          <div class="studio-group" style="margin-bottom:0;">
            <div class="studio-lbl"><span>3. ${ui('Print Layout', 'प्रिंट लेआउट')}</span></div>
            <div class="pdf-layout-grid">
              <div class="btn-row btn-row-2">
                <button type="button" class="opt-chip-btn ${!isLand ? 'active' : ''}" data-orient="portrait">📄 ${ui('Portrait', 'पोर्ट्रेट')}</button>
                <button type="button" class="opt-chip-btn ${isLand ? 'active' : ''}" data-orient="landscape">🖼️ ${ui('Landscape', 'लैंडस्केप')}</button>
              </div>
              <div class="btn-row btn-row-2">
                <button type="button" class="opt-chip-btn ${p.columnCount === 1 ? 'active' : ''}" data-cols="1">${ui('1 Column', '1 कॉलम')}</button>
                <button type="button" class="opt-chip-btn ${p.columnCount >= 2 ? 'active' : ''}" data-cols="2">${ui('2 Columns', '2 कॉलम')}</button>
              </div>
              <div class="btn-row btn-row-2">
                <button type="button" class="opt-chip-btn ${p.inkMode !== 'bw' ? 'active' : ''}" data-ink="full">🎨 ${ui('Full Color', 'पूर्ण रंग')}</button>
                <button type="button" class="opt-chip-btn ${p.inkMode === 'bw' ? 'active' : ''}" data-ink="bw">🖨️ ${ui('Ink-Saver B&W', 'इंक-सेवर B&W')}</button>
              </div>
            </div>
          </div>
        </div>

        <div class="pdf-builder-footer">
          <button type="button" class="btn btn-primary" id="btnModalExportPdf" ${exportDisabled ? 'disabled' : ''}>📥 ${ui('Generate & Download A4 PDF', 'A4 PDF बनाएँ व डाउनलोड करें')}</button>
          <button type="button" class="btn btn-ok" id="btnModalSharePdf" ${exportDisabled ? 'disabled' : ''}>📤 ${ui('Share PDF', 'PDF शेयर करें')}</button>
        </div>
      </div>
    </div>
  `;
}

// ==================== THEME-AWARE CUSTOM BOTTOM-SHEET PICKER ====================
function openBottomSheet(target: string): void {
  const subs = getVisibleSubjects();
  const subjectOptions = (): BottomSheetOption[] =>
    subs.map((s) => ({
      value: s.id,
      label: formatSubjectOptionLabel(s),
      sublabel: `${s.units.length} ${ui('Units', 'इकाई')} · ${s.chapterSummaries.length} ${ui('Chapters', 'अध्याय')}`,
    }));

  if (target === 'dashBoardSubject') {
    state.sheetPicker = {
      mode: 'single',
      target,
      title: ui('Select Subject', 'विषय चुनें'),
      searchable: false,
      searchQuery: '',
      selectedValue: state.boardSubId,
      options: subjectOptions(),
    };
  } else if (target === 'dashBoardYear') {
    state.sheetPicker = {
      mode: 'single',
      target,
      title: ui('Official BSEB Year', 'आधिकारिक BSEB वर्ष'),
      searchable: false,
      searchQuery: '',
      selectedValue: state.boardModelYear,
      options: [2027, 2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018].map((y) => ({
        value: String(y),
        label: ui(`BSEB ${y} Model Set`, `BSEB ${y} मॉडल सेट`),
      })),
    };
  } else if (target === 'dashBuilderSubject') {
    state.sheetPicker = {
      mode: 'single',
      target,
      title: ui('Custom Test Subject', 'कस्टम टेस्ट विषय'),
      searchable: false,
      searchQuery: '',
      selectedValue: state.builderSubjectId,
      options: subjectOptions(),
    };
  } else if (target === 'qrSubject') {
    state.sheetPicker = {
      mode: 'single',
      target,
      title: ui('Revision Subject', 'रिवीज़न विषय'),
      searchable: false,
      searchQuery: '',
      selectedValue: state.qrSubjectId,
      options: subjectOptions(),
    };
  } else if (target === 'qrChapter') {
    const sub = subs.find((s) => s.id === state.qrSubjectId) || subs[0];
    const isUr = state.qrSubjectId === 'urdu';
    const useEn = useEnglishFor(state.qrSubjectId);
    state.sheetPicker = {
      mode: 'single',
      target,
      title: ui('Select Revision Chapter', 'रिवीज़न अध्याय चुनें'),
      searchable: true,
      searchQuery: '',
      selectedValue: String(state.qrChapterId),
      options: (sub?.chapterSummaries || []).map((c) => ({
        value: String(c.id),
        label: isUr
          ? `سبق ${c.id}. ${c.titleHindi}`
          : `Ch ${c.id}. ${useEn ? c.titleEnglish || c.titleHindi : c.titleHindi}`,
        sublabel: c.unitLabel || c.bsebMarksRange || '',
      })),
    };
  } else if (target === 'filterModelSub') {
    state.sheetPicker = {
      mode: 'single',
      target,
      title: ui('Filter by Subject', 'विषय फ़िल्टर'),
      searchable: false,
      searchQuery: '',
      selectedValue: state.filterSubject,
      options: [
        { value: 'all', label: ui('All Active Subjects', 'सभी सक्रिय विषय') },
        ...subjectOptions(),
      ],
    };
  } else if (target === 'filterModelYear') {
    state.sheetPicker = {
      mode: 'single',
      target,
      title: ui('Filter by Year', 'वर्ष फ़िल्टर'),
      searchable: false,
      searchQuery: '',
      selectedValue: state.filterYear,
      options: [
        { value: 'all', label: ui('All Years (2018–2027)', 'सभी वर्ष (2018–2027)') },
        ...[2027, 2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018].map((y) => ({
          value: String(y),
          label: `${y} ${ui('Exam Set', 'परीक्षा सेट')}`,
        })),
      ],
    };
  } else if (target === 'filterLaunchMode') {
    state.sheetPicker = {
      mode: 'single',
      target,
      title: ui('Practice Launch Mode', 'अभ्यास मोड चुनें'),
      searchable: false,
      searchQuery: '',
      selectedValue: state.launchPracticeMode,
      options: [
        {
          value: 'timed',
          label: `⏱ ${ui('Timed Exam Mode', 'टाइम्ड परीक्षा मोड')}`,
          sublabel: ui('Real BSEB countdown timer & final grading', 'वास्तविक बोर्ड टाइमर और अंतिम स्कोर'),
        },
        {
          value: 'instant',
          label: `⚡ ${ui('Instant Answer Practice', 'तुरंत उत्तर अभ्यास')}`,
          sublabel: ui('See correct answer & explanation right after each tap', 'हर उत्तर के तुरंत बाद सही कुंजी देखें'),
        },
      ],
    };
  } else if (target === 'pyqSubject') {
    state.sheetPicker = {
      mode: 'single',
      target,
      title: ui('PYQ Test Subject', 'PYQ टेस्ट विषय'),
      searchable: false,
      searchQuery: '',
      selectedValue: state.pyqSubjectId,
      options: subjectOptions(),
    };
  } else if (target === 'pyqMode') {
    state.sheetPicker = {
      mode: 'single',
      target,
      title: ui('PYQ Syllabus Scope', 'PYQ पाठ्यक्रम दायरा'),
      searchable: false,
      searchQuery: '',
      selectedValue: state.pyqChapterMode,
      options: [
        { value: 'full', label: ui('Full Syllabus 2011–2026 PYQ Test', 'पूर्ण पाठ्यक्रम 2011–2026 PYQ टेस्ट') },
        { value: 'specific', label: ui('Chapter-Wise Selected PYQ Test', 'अध्याय-वार चयनित PYQ टेस्ट') },
      ],
    };
  } else if (target === 'pyqTimer') {
    state.sheetPicker = {
      mode: 'single',
      target,
      title: ui('CBT Timer Duration', 'CBT टाइमर अवधि'),
      searchable: false,
      searchQuery: '',
      selectedValue: String(state.pyqTimerMin),
      options: [
        { value: '30', label: ui('30 Minutes (Quick PYQ Sprint)', '30 मिनट (त्वरित PYQ स्प्रिंट)') },
        { value: '60', label: ui('60 Minutes (Chapter Mastery)', '60 मिनट (अध्याय मास्टरी)') },
        { value: '120', label: ui('120 Minutes (Half-Syllabus Mock)', '120 मिनट (अर्ध-पाठ्यक्रम मॉक)') },
        { value: '195', label: ui('195 Minutes (Full 3h 15m Exam)', '195 मिनट (पूर्ण 3 घंटे 15 मिनट परीक्षा)') },
      ],
    };
  }
  renderApp();
}

function openNotesHierarchySheet(opts?: { lockedSubject?: boolean; returnToPdfBuilder?: boolean }): void {
  const subs = getVisibleSubjects();
  const subSummary = subs.find((s) => s.id === state.activeSubjectId) || subs[0];
  if (!subSummary) return;

  const isLocked = opts?.lockedSubject !== false;
  const returnToPdf = Boolean(opts?.returnToPdfBuilder);
  const isUrdu = subSummary.id === 'urdu';
  const useEn = useEnglishFor(subSummary.id);
  const subTitle = isUrdu
    ? subSummary.nameHindi
    : useEn
      ? subSummary.nameEnglish
      : subSummary.nameHindi;

  const validChIds = new Set(subSummary.chapterSummaries.map((c) => c.id));
  const matchesSubjectId = (id: string) =>
    id.startsWith(`${subSummary.id}-`) || id.startsWith(`${subSummary.id}:`);
  const scopedTopics = Array.from(state.activeSelectedTopicIds).filter(matchesSubjectId);
  const scopedSubTopics = Array.from(state.activeSelectedSubTopicIds).filter(matchesSubjectId);

  let initialIds: number[] = [];
  if (state.activeScope === 'custom' && state.activeSelectedChapterIds.size > 0) {
    initialIds = Array.from(state.activeSelectedChapterIds).filter((id) => validChIds.has(id));
  } else if (state.activeScope === 'book' && state.notesViewMode === 'reader') {
    initialIds = subSummary.chapterSummaries.map((c) => c.id);
  } else if (state.activeScope === 'unit') {
    const unit = subSummary.units.find((u) => u.id === state.activeUnitId);
    initialIds = unit ? [...unit.chapterIds] : [];
  } else if (state.notesViewMode === 'reader' && validChIds.has(state.activeChapterId)) {
    initialIds = [state.activeChapterId];
  }

  const expandedDraft = expandHierarchyDraftSelection(
    state.topicTaxonomy,
    subSummary.id,
    initialIds,
    scopedTopics,
    scopedSubTopics,
  );

  const initialExpandedUnits = new Set<string>();
  for (const u of subSummary.units) {
    if (u.chapterIds.some((cid) => expandedDraft.selectedChapterIds.includes(cid))) {
      initialExpandedUnits.add(u.id);
    }
  }
  if (initialExpandedUnits.size === 0 && subSummary.units[0]) {
    initialExpandedUnits.add(subSummary.units[0].id);
  }

  state.sheetPicker = {
    mode: 'hierarchy',
    target: 'notesHierarchy',
    title: isLocked
      ? returnToPdf
        ? `${subTitle} — ${ui('Select Chapters / Topics for PDF', 'PDF हेतु अध्याय / टॉपिक चुनें')}`
        : `${subTitle} — ${ui('Custom Study', 'कस्टम अध्ययन')}`
      : ui('Select Subject, Units, Chapters, Topics & Sub-Topics', 'विषय, इकाई, अध्याय, टॉपिक व उप-टॉपिक चुनें'),
    searchable: true,
    searchQuery: '',
    selectedValue: '',
    options: [],
    subjectId: subSummary.id,
    lockedSubject: isLocked,
    returnToPdfBuilder: returnToPdf,
    selectedChapterIds: expandedDraft.selectedChapterIds,
    selectedTopicIds: expandedDraft.selectedTopicIds,
    selectedSubTopicIds: expandedDraft.selectedSubTopicIds,
    expandedUnitIds: Array.from(initialExpandedUnits),
    expandedChapterIds: expandedDraft.selectedChapterIds.slice(0, 1),
    expandedTopicIds: [],
  };
  renderApp();
  if (!state.subjectCache.has(subSummary.id)) {
    void ensureSubjectLoaded(subSummary.id).then(() => {
      if (state.sheetPicker && state.sheetPicker.subjectId === subSummary.id) {
        rerenderPreservingScroll('.bs-list');
      }
    });
  }
}

function openQrHierarchySheet(): void {
  const subs = getVisibleSubjects();
  const subSummary = subs.find((s) => s.id === state.qrSubjectId) || subs[0];
  if (!subSummary) return;
  const initialIds =
    state.qrSelectedChapters.size > 0
      ? Array.from(state.qrSelectedChapters)
      : [state.qrChapterId || subSummary.chapterSummaries[0]?.id || 1];
  const expandedDraft = expandHierarchyDraftSelection(
    state.topicTaxonomy,
    subSummary.id,
    initialIds,
    state.qrSelectedTopicIds,
    state.qrSelectedSubTopicIds,
  );
  const expUnits = new Set<string>();
  subSummary.units.forEach((u) => {
    if (u.chapterIds.some((cid) => expandedDraft.selectedChapterIds.includes(cid))) expUnits.add(u.id);
  });
  if (expUnits.size === 0 && subSummary.units[0]) expUnits.add(subSummary.units[0].id);

  state.sheetPicker = {
    mode: 'hierarchy',
    target: 'qrHierarchy',
    title: ui('Select Revision Units, Chapters, Topics & Sub-Topics', 'रिवीज़न इकाई, अध्याय, टॉपिक व उप-टॉपिक चुनें'),
    searchable: true,
    searchQuery: '',
    selectedValue: '',
    options: [],
    subjectId: subSummary.id,
    selectedChapterIds: expandedDraft.selectedChapterIds,
    selectedTopicIds: expandedDraft.selectedTopicIds,
    selectedSubTopicIds: expandedDraft.selectedSubTopicIds,
    expandedUnitIds: Array.from(expUnits),
    expandedChapterIds: expandedDraft.selectedChapterIds.slice(0, 1),
    expandedTopicIds: [],
  };
  renderApp();
}

function openTestsHierarchySheet(): void {
  const subs = getVisibleSubjects();
  const subSummary = subs.find((s) => s.id === (state.testHubSubjectId || state.activeSubjectId)) || subs[0];
  if (!subSummary) return;
  const initialIds =
    state.testHubSelectedChapters.size > 0
      ? Array.from(state.testHubSelectedChapters)
      : [];
  const expandedDraft = expandHierarchyDraftSelection(
    state.topicTaxonomy,
    subSummary.id,
    initialIds,
    state.testHubSelectedTopicIds,
    state.testHubSelectedSubTopicIds,
  );
  const expUnits = new Set<string>(state.testHubExpandedUnits);
  subSummary.units.forEach((u) => {
    if (u.chapterIds.some((cid) => expandedDraft.selectedChapterIds.includes(cid))) expUnits.add(u.id);
  });
  if (expUnits.size === 0 && subSummary.units[0]) expUnits.add(subSummary.units[0].id);

  state.sheetPicker = {
    mode: 'hierarchy',
    target: 'testsHierarchy',
    title: ui('Select Test Units, Chapters, Topics & Sub-Topics', 'टेस्ट इकाई, अध्याय, टॉपिक व उप-टॉपिक चुनें'),
    searchable: true,
    searchQuery: '',
    selectedValue: '',
    options: [],
    subjectId: subSummary.id,
    selectedChapterIds: expandedDraft.selectedChapterIds,
    selectedTopicIds: expandedDraft.selectedTopicIds,
    selectedSubTopicIds: expandedDraft.selectedSubTopicIds,
    expandedUnitIds: Array.from(expUnits),
    expandedChapterIds: expandedDraft.selectedChapterIds.slice(0, 1),
    expandedTopicIds: [],
  };
  renderApp();
}

async function applyBottomSheetSingleChoice(target: string, val: string): Promise<void> {
  state.sheetPicker = null;
  if (target === 'dashBoardSubject') {
    state.boardSubId = val;
  } else if (target === 'dashBoardYear') {
    state.boardModelYear = val;
  } else if (target === 'dashBuilderSubject') {
    state.builderSubjectId = val;
    state.builderSelectedChapters.clear();
    state.builderChapterSearch = '';
  } else if (target === 'qrSubject') {
    stopQrAutoPlay();
    stopQrSprintTimer();
    state.qrSubjectId = val;
    const loaded = await ensureSubjectLoaded(val);
    state.qrChapterId = loaded.chapters[0]?.id || 1;
    state.qrSelectedChapters = new Set([state.qrChapterId]);
    state.qrSelectedTopicIds.clear();
    state.qrSelectedSubTopicIds.clear();
    state.qrSelectedTopic = '';
    state.qrCardIdx = 0;
    state.qrCardFlipped = false;
    state.qrTfIdx = 0;
    state.qrFbIdx = 0;
    state.qrAutoPlayIdx = 0;
    state.qrSprint = null;
    state.qrMatch = null;
  } else if (target === 'qrChapter') {
    stopQrAutoPlay();
    state.qrChapterId = Number(val || 1);
    state.qrSelectedChapters = new Set([state.qrChapterId]);
    state.qrSelectedTopicIds.clear();
    state.qrSelectedSubTopicIds.clear();
    state.qrSelectedTopic = '';
    state.qrCardIdx = 0;
    state.qrCardFlipped = false;
    state.qrTfIdx = 0;
    state.qrFbIdx = 0;
    state.qrAutoPlayIdx = 0;
    state.qrMatch = null;
  } else if (target === 'filterModelSub') {
    state.filterSubject = val;
  } else if (target === 'filterModelYear') {
    state.filterYear = val;
  } else if (target === 'filterLaunchMode') {
    state.launchPracticeMode = (val as PracticeMode) || 'timed';
  } else if (target === 'pyqSubject') {
    state.pyqSubjectId = val;
    state.pyqSelectedChapters.clear();
  } else if (target === 'pyqMode') {
    state.pyqChapterMode = val === 'specific' ? 'specific' : 'full';
  } else if (target === 'pyqTimer') {
    state.pyqTimerMin = Number(val || 60);
  }
  renderApp();
}

function renderBottomSheetPickerHtml(): string {
  const sp = state.sheetPicker;
  if (!sp) return '';

  const q = sp.searchQuery.trim().toLowerCase();

  if (sp.mode === 'single') {
    const filtered = sp.options.filter(
      (opt) =>
        !q ||
        opt.label.toLowerCase().includes(q) ||
        (opt.sublabel || '').toLowerCase().includes(q),
    );
    return `
      <div class="bs-backdrop" id="bsBackdrop">
        <div class="bs-sheet" role="dialog" aria-label="${esc(sp.title)}">
          <div class="bs-handle"></div>
          <div class="bs-header">
            <div class="bs-title">${esc(sp.title)}</div>
            <button type="button" class="modal-close" id="btnCloseBs">✕</button>
          </div>
          ${
            sp.searchable
              ? `<div class="bs-search-wrap">
                   <input type="text" class="bs-search-input" id="bsSearchInput" placeholder="${ui('Search...', 'खोजें...')}" value="${esc(sp.searchQuery)}" />
                 </div>`
              : ''
          }
          <div class="bs-list">
            ${
              filtered.length === 0
                ? `<div style="padding:18px;text-align:center;color:var(--muted);font-size:12.5px;">${ui('No matching options.', 'कोई विकल्प नहीं मिला।')}</div>`
                : filtered
                    .map((opt) => {
                      const sel = opt.value === sp.selectedValue;
                      return `
                        <button type="button" class="bs-option ${sel ? 'selected' : ''}" data-bs-option="${esc(opt.value)}">
                          <span style="min-width:0;flex:1;">
                            <span>${esc(opt.label)}</span>
                            ${opt.sublabel ? `<span class="bs-option-sub">${esc(opt.sublabel)}</span>` : ''}
                          </span>
                          <span style="flex-shrink:0;color:var(--brand);font-weight:800;">${sel ? '✓' : ''}</span>
                        </button>
                      `;
                    })
                    .join('')
            }
          </div>
        </div>
      </div>
    `;
  }

  // 4-LEVEL HIERARCHICAL SUBJECT -> MULTI-UNIT -> MULTI-CHAPTER -> MULTI-TOPIC -> MULTI-SUB-TOPIC PICKER
  const subs = getVisibleSubjects();
  const activeSubId = sp.subjectId || state.activeSubjectId;
  const subSummary = subs.find((s) => s.id === activeSubId) || subs[0];
  const loadedSub = state.subjectCache.get(activeSubId);
  const selectedSet = new Set<number>(sp.selectedChapterIds || []);
  const selectedTopicSet = new Set<string>(sp.selectedTopicIds || []);
  const selectedSubTopicSet = new Set<string>(sp.selectedSubTopicIds || []);
  const expandedUnitSet = new Set<string>(sp.expandedUnitIds || []);
  const expandedChSet = new Set<number>(sp.expandedChapterIds || []);
  const expandedTopicSet = new Set<string>(sp.expandedTopicIds || []);
  const isUr = subSummary?.id === 'urdu';
  const useEn = subSummary ? useEnglishFor(subSummary.id) : false;

  const counts = countSelectedHierarchy(
    subSummary?.units || [],
    selectedSet,
    selectedTopicSet,
    selectedSubTopicSet,
  );
  const treeStates = computeTreeSelectionStates(
    state.topicTaxonomy,
    activeSubId,
    subSummary?.units || [],
    selectedSet,
    selectedTopicSet,
    selectedSubTopicSet,
  );

  const unitsHtml = (subSummary?.units || [])
    .map((u) => {
      const unitChs = (subSummary?.chapterSummaries || []).filter((ch) => u.chapterIds.includes(ch.id));
      const matchedChs = q
        ? unitChs.filter((ch) => {
            const chFull = loadedSub?.chapters.find((c) => c.id === ch.id);
            const chTopics = getChapterNcertTopics(state.topicTaxonomy, activeSubId, ch.id, chFull);
            const topicMatches = chTopics.some(
              (t) =>
                t.code.toLowerCase().includes(q) ||
                t.titleEn.toLowerCase().includes(q) ||
                t.titleHi.toLowerCase().includes(q) ||
                (t.subTopics || []).some(
                  (st) =>
                    st.code.toLowerCase().includes(q) ||
                    st.titleEn.toLowerCase().includes(q) ||
                    st.titleHi.toLowerCase().includes(q),
                ),
            );
            return (
              topicMatches ||
              ch.titleHindi.toLowerCase().includes(q) ||
              ch.titleEnglish.toLowerCase().includes(q) ||
              String(ch.id).includes(q) ||
              u.titleHindi.toLowerCase().includes(q) ||
              u.titleEnglish.toLowerCase().includes(q)
            );
          })
        : unitChs;
      if (q && matchedChs.length === 0) return '';

      const uState = treeStates.units.get(u.id);
      const allChecked = Boolean(uState?.checked);
      const unitIndet = Boolean(uState?.indeterminate);
      const activeChInUnit = unitChs.filter((c) => {
        const cs = treeStates.chapters.get(c.id);
        return Boolean(cs?.checked || cs?.indeterminate || selectedSet.has(c.id));
      }).length;
      const someChecked = activeChInUnit > 0;
      const isExpanded = q ? true : expandedUnitSet.has(u.id);
      const unitLbl = isUr
        ? `${u.roman}: ${u.titleHindi}`
        : useEn
          ? `Unit ${u.roman}: ${u.titleEnglish || u.titleHindi}`
          : `इकाई ${u.roman}: ${u.titleHindi}`;

      return `
        <div class="bs-unit-group ${isUr ? 'rtl-urdu urdu-text' : ''}" ${isUr ? 'dir="rtl" lang="ur"' : ''}>
          <div class="bs-unit-head">
            <input type="checkbox" data-bs-unit-check="${esc(u.id)}" ${allChecked ? 'checked' : ''} ${unitIndet ? 'data-indeterminate="true"' : ''} style="width:17px;height:17px;accent-color:var(--brand);flex-shrink:0;" />
            <button type="button" class="bs-unit-toggle" data-bs-toggle-unit="${esc(u.id)}">
              <span style="flex:1;min-width:0;">${esc(unitLbl)}</span>
              <span style="font-size:11px;color:${someChecked ? 'var(--brand)' : 'var(--muted)'};flex-shrink:0;">
                ${activeChInUnit}/${unitChs.length} ${isExpanded ? '▴' : '▾'}
              </span>
            </button>
          </div>
          ${
            isExpanded
              ? `<div class="bs-ch-list">
                  ${matchedChs
                    .map((ch) => {
                      const chFull = loadedSub?.chapters.find((c) => c.id === ch.id);
                      const chTopics = getChapterNcertTopics(state.topicTaxonomy, activeSubId, ch.id, chFull);
                      const chExpanded = q ? chTopics.length > 0 : expandedChSet.has(ch.id);
                      const chSt = treeStates.chapters.get(ch.id);
                      const chChecked = Boolean(chSt?.checked);
                      const chIndet = Boolean(chSt?.indeterminate);
                      const pickedTopicsInCh = chTopics.filter((t) => {
                        const ts = treeStates.topics.get(t.id);
                        return Boolean(ts?.checked || ts?.indeterminate);
                      }).length;
                      const chLbl = isUr
                        ? `سبق ${ch.id}. ${ch.titleHindi}`
                        : useEn
                          ? `Ch ${ch.id}. ${ch.titleEnglish || ch.titleHindi}`
                          : `अध्याय ${ch.id}. ${ch.titleHindi}`;

                      const topicsHtml =
                        chExpanded && chTopics.length > 0
                          ? `<div class="bs-topic-list">
                              ${chTopics
                                .map((t) => {
                                  const subsList = t.subTopics || [];
                                  const tExpanded = q ? subsList.length > 0 : expandedTopicSet.has(t.id);
                                  const tSt = treeStates.topics.get(t.id);
                                  const tChecked = Boolean(tSt?.checked);
                                  const tIndet = Boolean(tSt?.indeterminate);
                                  const pickedSubsCount = tSt?.selectedCount || 0;
                                  const tTitle = useEn ? t.titleEn : t.titleHi || t.titleEn;
                                  return `
                                    <div class="bs-topic-wrap">
                                      <div class="bs-topic-head">
                                        <input type="checkbox" data-bs-topic-check="${esc(t.id)}" data-bs-topic-ch="${ch.id}" ${tChecked ? 'checked' : ''} ${tIndet ? 'data-indeterminate="true"' : ''} style="width:15px;height:15px;accent-color:var(--brand);flex-shrink:0;" />
                                        <button type="button" class="bs-topic-toggle" data-bs-toggle-topic="${esc(t.id)}">
                                          <span class="bs-topic-code">${esc(t.code)}</span>
                                          <span style="flex:1;min-width:0;">${esc(tTitle)}</span>
                                          ${
                                            subsList.length > 0
                                              ? `<span style="font-size:10.5px;color:${pickedSubsCount > 0 ? 'var(--brand)' : 'var(--muted)'};flex-shrink:0;">${pickedSubsCount > 0 ? `${pickedSubsCount}/${subsList.length}` : subsList.length} ${tExpanded ? '▴' : '▾'}</span>`
                                              : ''
                                          }
                                        </button>
                                      </div>
                                      ${
                                        tExpanded && subsList.length > 0
                                          ? `<div class="bs-subtopic-list">
                                              ${subsList
                                                .map((st) => {
                                                  const stTitle = useEn ? st.titleEn : st.titleHi || st.titleEn;
                                                  const stChecked = selectedSubTopicSet.has(st.id) || tChecked;
                                                  return `
                                                    <label class="bs-subtopic-row">
                                                      <input type="checkbox" data-bs-subtopic-check="${esc(st.id)}" data-bs-subtopic-topic="${esc(t.id)}" data-bs-subtopic-ch="${ch.id}" ${stChecked ? 'checked' : ''} />
                                                      <span class="bs-topic-code">${esc(st.code)}</span>
                                                      <span style="flex:1;min-width:0;">${esc(stTitle)}</span>
                                                    </label>
                                                  `;
                                                })
                                                .join('')}
                                            </div>`
                                          : ''
                                      }
                                    </div>
                                  `;
                                })
                                .join('')}
                            </div>`
                          : '';

                      return `
                        <div class="bs-ch-wrap" data-sub-id="${esc(activeSubId)}">
                          <div class="bs-ch-head">
                            <label class="bs-ch-row" style="flex:1;min-width:0;">
                              <input type="checkbox" data-bs-ch-check="${ch.id}" ${chChecked ? 'checked' : ''} ${chIndet ? 'data-indeterminate="true"' : ''} />
                              ${renderSubjectIndicatorBadgeHtml(activeSubId, useEn)}
                              <span style="flex:1;min-width:0;">${esc(chLbl)}</span>
                            </label>
                            ${
                              chTopics.length > 0
                                ? `<button type="button" class="bs-ch-expand-btn" data-bs-toggle-ch="${ch.id}">${pickedTopicsInCh > 0 ? `🎯 ${pickedTopicsInCh}/${chTopics.length}` : `${ui('Topics', 'टॉपिक')} (${chTopics.length})`} ${chExpanded ? '▴' : '▾'}</button>`
                                : ''
                            }
                          </div>
                          ${topicsHtml}
                        </div>
                      `;
                    })
                    .join('')}
                </div>`
              : ''
          }
        </div>
      `;
    })
    .filter(Boolean)
    .join('');

  const applyDisabled = sp.target === 'testsHierarchy' ? false : selectedSet.size === 0;
  // Compute effective selected NCERT topic count (specific topics if picked for a chapter, else all NCERT topics in that selected chapter)
  let effectiveTopicsCount = 0;
  for (const chId of selectedSet) {
    const chFull = loadedSub?.chapters.find((c) => c.id === chId);
    const chTopics = getChapterNcertTopics(state.topicTaxonomy, activeSubId, chId, chFull);
    const pickedInCh = chTopics.filter((t) => selectedTopicSet.has(t.id)).length;
    effectiveTopicsCount += pickedInCh > 0 ? pickedInCh : Math.max(1, chTopics.length);
  }

  const applySummary =
    counts.subTopicsCount > 0
      ? `${counts.chaptersCount} Ch · ${counts.topicsCount}T · ${counts.subTopicsCount}S`
      : counts.topicsCount > 0
        ? `${counts.chaptersCount} Ch · ${counts.topicsCount} Topics`
        : counts.chaptersCount > 0
          ? `${counts.chaptersCount} Ch`
          : ui('Full Syllabus', 'पूर्ण पाठ्यक्रम');

  const isLockedCustomStudy = Boolean(sp.lockedSubject);
  const lockedSubName = subSummary
    ? isUr
      ? subSummary.nameHindi
      : useEn
        ? subSummary.nameEnglish
        : subSummary.nameHindi
    : '';
  const applyBtnLabel =
    sp.target === 'notesHierarchy' && isLockedCustomStudy
      ? sp.returnToPdfBuilder
        ? `✓ ${ui('Use in PDF Builder', 'PDF स्टूडियो में लागू करें')} (${counts.chaptersCount} ${ui('Ch', 'अध्याय')})`
        : `📖 ${ui('Start Focused Reading', 'फोकस्ड रीडिंग शुरू करें')}`
      : `✓ ${ui('Apply', 'लागू करें')} (${esc(applySummary)})`;

  return `
    <div class="bs-backdrop" id="bsBackdrop">
      <div class="bs-sheet" role="dialog" aria-label="${esc(sp.title)}">
        <div class="bs-handle"></div>
        <div class="bs-header">
          <div class="bs-title">${esc(sp.title)}</div>
          <button type="button" class="modal-close" id="btnCloseBs">✕</button>
        </div>
        ${
          isLockedCustomStudy
            ? `<div class="bs-locked-sub-bar" data-sub-id="${esc(activeSubId)}">
                 <div class="bs-locked-sub-left">
                   ${renderSubjectIndicatorBadgeHtml(activeSubId, useEn)}
                   <span class="bs-locked-sub-name">${esc(lockedSubName)}</span>
                 </div>
                 <span class="bs-live-topics-pill">${effectiveTopicsCount} ${ui('Topics Selected', 'टॉपिक चुने गए')}</span>
               </div>`
            : `<div class="bs-sub-strip">
                 ${subs
                   .map(
                     (s) =>
                       `<button type="button" class="bs-sub-chip ${s.id === activeSubId ? 'active' : ''}" data-bs-sub="${esc(s.id)}">${esc(s.id === 'urdu' ? s.nameHindi : useEnglishFor(s.id) ? s.nameEnglish : s.nameHindi)}</button>`,
                   )
                   .join('')}
               </div>`
        }
        <div class="bs-search-wrap">
          <input type="text" class="bs-search-input" id="bsSearchInput" placeholder="${ui('Search units, chapters, NCERT topics or sub-topics...', 'इकाई, अध्याय, NCERT टॉपिक या उप-टॉपिक खोजें...')}" value="${esc(sp.searchQuery)}" />
        </div>
        <div class="bs-scope-summary">
          <span class="scope-count-badge">${counts.unitsCount} ${ui('Units', 'इकाई')}</span>
          <span class="scope-count-badge">${counts.chaptersCount} ${ui('Ch', 'अध्याय')}</span>
          <span class="scope-count-badge">${effectiveTopicsCount} ${ui('Topics', 'टॉपिक')}</span>
          ${counts.subTopicsCount > 0 ? `<span class="scope-count-badge">${counts.subTopicsCount} ${ui('Sub-Topics', 'उप-टॉपिक')}</span>` : ''}
        </div>
        <div class="bs-list">
          ${unitsHtml || `<div style="padding:18px;text-align:center;color:var(--muted);font-size:12.5px;">${ui('No matching chapters or topics.', 'कोई अध्याय या टॉपिक नहीं मिला।')}</div>`}
        </div>
        <div class="bs-footer">
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-sm" id="btnBsHierarchyAll">${ui('Select All', 'सभी चुनें')}</button>
            <button type="button" class="btn btn-sm" id="btnBsHierarchyClear">${ui('Clear', 'साफ')}</button>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btnBsHierarchyApply" ${applyDisabled ? 'disabled' : ''}>
            ${applyBtnLabel}
          </button>
        </div>
      </div>
    </div>
  `;
}

function formatVersionMetaLine(): string {
  const v = state.appVersion;
  const parts: string[] = [];
  if (v.versionName) {
    const cleanVer = v.versionName.replace(/^v/i, '');
    parts.push(v.versionCode > 0 ? `v${cleanVer} (Build ${v.versionCode})` : `v${cleanVer}`);
  }
  if (v.otaBundleVersion) {
    const cleanOta = v.otaBundleVersion.replace(/^v/i, '');
    parts.push(`OTA v${cleanOta}`);
  }
  if (v.otaFileCount > 0) {
    parts.push(`${v.otaFileCount} ${ui('offline files', 'ऑफ़लाइन फ़ाइलें')}`);
  }
  if (v.otaGeneratedAt) {
    parts.push(v.otaGeneratedAt.slice(0, 10));
  }
  if (parts.length === 0) {
    return ui('Offline Bundle Ready', 'ऑफ़लाइन बंडल तैयार');
  }
  return parts.join(' · ');
}

function renderUnifiedUpdateModalHtml(): string {
  const rel = state.latestRelease;
  return `
    <div class="modal-backdrop ${state.unifiedUpdateModalOpen ? 'open' : ''}" id="unifiedUpdateModalBackdrop">
      <div class="settings-modal" role="dialog" aria-label="${ui('BSEB Topper Studio Update Center', 'BSEB Topper Studio अपडेट सेंटर')}">
        <div class="modal-head">
          <div class="modal-title">📦 ${ui('App Update Center (APK)', 'ऐप अपडेट सेंटर (APK)')}</div>
          <button type="button" class="modal-close" id="btnHideUnifiedUpdateModal" title="${ui('Hide', 'छिपाएँ')}">✕</button>
        </div>

        <div style="font-size:11.6px;font-weight:700;color:var(--brand-dark);font-variant-numeric:tabular-nums;margin-bottom:10px;line-height:1.45;">
          ${esc(formatVersionMetaLine())}
        </div>

        <div class="settings-card">
          <h3 style="margin:0 0 5px;">⚡ ${ui('1. Live OTA Sync (Notes & UI)', '1. लाइव OTA सिंक (नोट्स और UI)')}</h3>
          <div style="font-size:12px;color:var(--muted);line-height:1.45;">
            ${esc(state.otaStatusText || ui('Updates chapter notes, 2027 question sets, and UI silently without reinstalling the APK.', 'बिना APK रीइंस्टॉल किए नोट्स, 2027 प्रश्न सेट और UI को तुरंत अपडेट करता है।'))}
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btnPopupSyncOta" style="width:100%;margin-top:8px;" ${state.otaChecking ? 'disabled' : ''}>
            ${state.otaChecking ? `⏳ ${ui('Syncing OTA...', 'OTA सिंक हो रहा...')}` : `⚡ ${ui('Apply Live OTA Sync', 'लाइव OTA सिंक लागू करें')}`}
          </button>
        </div>

        <div class="settings-card" style="margin-bottom:0;">
          <h3 style="margin:0 0 5px;">📲 ${ui('2. App APK Update (GitHub Releases)', '2. ऐप APK अपडेट (GitHub रिलीज़)')}</h3>
          ${
            rel
              ? `<div style="font-size:12.4px;font-weight:800;color:var(--ink);">${esc(rel.releaseName)} (${esc(rel.tagName)}) · ${formatFileBytes(rel.apkSizeBytes)}</div>
                 <div style="font-size:11.6px;color:var(--muted);margin-top:4px;white-space:pre-wrap;line-height:1.45;">${esc(rel.releaseNotes.slice(0, 260))}</div>
                 <div style="display:flex;gap:8px;margin-top:10px;">
                   <button type="button" class="btn btn-ok btn-sm" style="flex:1;" id="btnPopupDownloadApkBg">⬇ ${ui('Download in Background', 'बैकग्राउंड में डाउनलोड करें')}</button>
                   <button type="button" class="btn btn-sm" id="btnPopupHideBtn">${ui('Hide', 'छिपाएँ')}</button>
                 </div>`
              : `<div style="font-size:12px;color:var(--muted);line-height:1.45;">${esc(state.updateStatusText || ui('Check GitHub Releases for the latest signed BSEB Topper Studio APK.', 'नवीनतम BSEB Topper Studio APK के लिए GitHub रिलीज़ जांचें।'))}</div>
                 <div style="display:flex;gap:8px;margin-top:10px;">
                   <button type="button" class="btn btn-primary btn-sm" style="flex:1;" id="btnPopupCheckRelease" ${state.updateChecking ? 'disabled' : ''}>${state.updateChecking ? ui('Checking...', 'जांच हो रही...') : `🔄 ${ui('Scan GitHub Releases', 'GitHub रिलीज़ जांचें')}`}</button>
                   <button type="button" class="btn btn-sm" id="btnPopupHideBtn">${ui('Hide', 'छिपाएँ')}</button>
                 </div>`
          }
        </div>
      </div>
    </div>
  `;
}

// ==================== FLOATING AI EXPLAINER + OCR ("AASAN BHASHA TUTOR") ====================
interface NativeAndroidBridge {
  getAppVersionInfo?: () => string;
  setThemeMode?: (mode: string) => string;
  cycleStudyTheme?: () => string;
  toggleFloatingAiTutor?: (action?: string) => string;
  isFloatingAiBubbleEnabled?: () => boolean;
  setFloatingAiBubbleEnabled?: (enabled: boolean) => void;
  speakText?: (text: string, langCode: string, rate: number) => void;
  stopSpeaking?: () => void;
  isSpeaking?: () => boolean;
  getCustomFlashcardsJson?: () => string;
  saveCustomFlashcardsJson?: (json: string) => void;
  downloadOfflineAiModel?: (action?: string, tierId?: string) => string;
  getOfflineAiModelStatus?: () => string;
  getAiModelTier?: () => string;
  setAiModelTier?: (tierId: string) => string;
  explainInAasanBhasha?: (text: string, medium: string, requestId: string) => string;
  captureAndRecognizeAnswer?: (callbackId?: string) => void;
  captureScreenAreaOcr?: (leftRatio: number, topRatio: number, widthRatio: number, heightRatio: number) => void;
  getStudentName?: () => string;
  setStudentName?: (name: string) => void;
  openStudentProfile?: () => void;
  getTargetBoardScore?: () => number;
  setTargetBoardScore?: (score: number) => void;
  pinExamCountdownWidget?: () => string;
  syncWidgetTargetProgress?: (doneCount: number) => void;
  getFocusShieldConfigJson?: () => string;
  setFocusShieldConfig?: (enabled: boolean, blockInsta: boolean, blockYt: boolean, autoTimer: boolean) => string;
  openFocusShieldAccessibilitySettings?: () => void;
  setFocusTimerActive?: (active: boolean) => void;
  getOtaReleaseInfoJson?: () => string;
  evaluateSubjectiveAnswer?: (
    callbackId: string,
    questionText: string,
    studentAnswer: string,
    modelPointsJson: string,
    maxMarks: number,
  ) => void;
  downloadOfficialEbook?: (ebookId: string, url: string, title?: string) => string;
  isEbookDownloaded?: (ebookId: string) => boolean;
  openDownloadedEbook?: (ebookId: string) => boolean;
  fetchOfficialBsebNotices?: () => string;
  applyOtaUpdate?: () => string;
  saveSilentPdf?: (html?: string, fileName?: string) => void;
  sharePdfFile?: (fileName?: string) => void;
}

function getNativeBridge(): NativeAndroidBridge | undefined {
  return (window as unknown as { AndroidBridge?: NativeAndroidBridge }).AndroidBridge;
}

let webAiModelSimTimer: number | null = null;
let lastSyncedWidgetTargetCount = -1;

function stopWebAiModelSimTimer(): void {
  if (webAiModelSimTimer !== null) {
    window.clearInterval(webAiModelSimTimer);
    webAiModelSimTimer = null;
  }
}

function applyAiModelStatusPayload(raw: unknown): void {
  try {
    const data = (typeof raw === 'string' ? JSON.parse(raw) : raw) as {
      state?: string;
      statusLabel?: string;
      progress?: number | string;
      downloadedMb?: number | string;
      totalMb?: number | string;
      modelTier?: string;
      approxMb?: number | string;
    };
    if (!data || typeof data !== 'object') return;
    const st = data.state;
    if (st === 'RULE_BASED_ACTIVE' || st === 'DOWNLOADING' || st === 'PAUSED' || st === 'SMALL_MODEL_ACTIVE') {
      state.aiModelState = st;
    }
    if (data.statusLabel) state.aiModelStatusLabel = String(data.statusLabel);
    const prog = Number(data.progress);
    if (Number.isFinite(prog)) state.aiModelProgress = Math.max(0, Math.min(100, Math.round(prog)));
    const dlMb = Number(data.downloadedMb);
    if (Number.isFinite(dlMb)) state.aiModelDownloadedMb = Math.max(0, Math.round(dlMb));
    const totMb = Number(data.totalMb || data.approxMb);
    if (Number.isFinite(totMb) && totMb > 0) state.aiModelTotalMb = Math.round(totMb);
    if (data.modelTier === 'lite' || data.modelTier === 'standard') {
      state.aiModelTier = data.modelTier;
      state.settings.aiModelTier = data.modelTier;
    }
  } catch {
    // ignore malformed bridge payloads
  }
}

function controlOfflineAiModelDownload(action: 'start' | 'pause' | 'remove', tierOverride?: 'lite' | 'standard'): void {
  const tier: 'lite' | 'standard' = tierOverride || state.aiModelTier || state.settings.aiModelTier || 'lite';
  state.aiModelTier = tier;
  state.settings.aiModelTier = tier;
  state.onboardingDraft.aiModelTier = tier;
  saveSettings(state.settings);

  const bridge = getNativeBridge();
  if (bridge && typeof bridge.downloadOfflineAiModel === 'function') {
    try {
      const res = bridge.downloadOfflineAiModel(action, tier);
      if (res) applyAiModelStatusPayload(res);
    } catch {
      state.settingsToastText = ui('Could not update Android model download.', 'मॉडल डाउनलोड अपडेट नहीं हो सका।');
    }
    renderApp();
    return;
  }

  // Interactive Web Preview Downloader (supports Start, Pause, Resume, Remove with live progress)
  const targetMb = tier === 'standard' ? 350 : 180;
  state.aiModelTotalMb = targetMb;

  if (action === 'pause') {
    stopWebAiModelSimTimer();
    state.aiModelState = 'PAUSED';
    state.aiModelStatusLabel = ui(`Paused (${state.aiModelProgress}%)`, `रुका हुआ (${state.aiModelProgress}%)`);
    renderApp();
    return;
  }

  if (action === 'remove') {
    stopWebAiModelSimTimer();
    state.aiModelState = 'RULE_BASED_ACTIVE';
    state.aiModelStatusLabel = ui('Not Downloaded', 'डाउनलोड नहीं');
    state.aiModelProgress = 0;
    state.aiModelDownloadedMb = 0;
    state.settingsToastText = ui(
      'AI model removed. Instant offline NCERT simplifier remains active.',
      'AI मॉडल हटा दिया गया। ऑफ़लाइन NCERT सिम्प्लिफ़ायर सक्रिय है।',
    );
    renderApp();
    return;
  }

  // action === 'start' (or resume)
  stopWebAiModelSimTimer();
  state.aiModelState = 'DOWNLOADING';
  if (state.aiModelProgress >= 100) {
    state.aiModelProgress = 0;
    state.aiModelDownloadedMb = 0;
  }
  state.aiModelStatusLabel = ui(
    `Downloading ${tier === 'standard' ? 'Standard' : 'Lite'} (${state.aiModelProgress}%)`,
    `डाउनलोड (${state.aiModelProgress}%)`,
  );
  renderApp();

  webAiModelSimTimer = window.setInterval(() => {
    if (state.aiModelState !== 'DOWNLOADING') {
      stopWebAiModelSimTimer();
      return;
    }
    const stepMb = tier === 'standard' ? 22 : 18;
    state.aiModelDownloadedMb = Math.min(targetMb, state.aiModelDownloadedMb + stepMb);
    state.aiModelProgress = Math.min(100, Math.round((state.aiModelDownloadedMb / targetMb) * 100));
    if (state.aiModelProgress >= 100) {
      stopWebAiModelSimTimer();
      state.aiModelState = 'SMALL_MODEL_ACTIVE';
      state.aiModelStatusLabel = tier === 'standard' ? ui('Standard Ready (350 MB)', 'स्टैंडर्ड तैयार (350 MB)') : ui('Lite Ready (180 MB)', 'लाइट तैयार (180 MB)');
      triggerCompletionPop(
        tier === 'standard'
          ? ui('✓ Standard Offline AI Model Ready!', '✓ स्टैंडर्ड ऑफ़लाइन AI मॉडल तैयार!')
          : ui('⚡ Ultra-Fast Lite AI Model Ready!', '⚡ अल्ट्रा-फ़ास्ट लाइट AI मॉडल तैयार!'),
      );
    } else {
      state.aiModelStatusLabel = ui(
        `Downloading (${state.aiModelProgress}%)`,
        `डाउनलोड (${state.aiModelProgress}%)`,
      );
    }
    renderApp();
  }, 260);
}

function syncFocusShieldConfigWithNative(push: boolean): void {
  const bridge = getNativeBridge();
  if (!bridge) return;
  try {
    const raw = push && typeof bridge.setFocusShieldConfig === 'function'
      ? bridge.setFocusShieldConfig(
          state.settings.focusShieldEnabled,
          state.settings.focusShieldBlockInstaReels,
          state.settings.focusShieldBlockYtShorts,
          state.settings.focusShieldAutoTimer,
        )
      : typeof bridge.getFocusShieldConfigJson === 'function'
        ? bridge.getFocusShieldConfigJson()
        : '';
    if (!raw) return;
    const parsed = JSON.parse(raw) as {
      enabled?: boolean;
      blockInstaReels?: boolean;
      blockYtShorts?: boolean;
      autoTimer?: boolean;
      accessibilityActive?: boolean;
      blockedCount?: number;
    };
    if (!push && typeof parsed.enabled === 'boolean') {
      state.settings.focusShieldEnabled = parsed.enabled;
      if (typeof parsed.blockInstaReels === 'boolean') state.settings.focusShieldBlockInstaReels = parsed.blockInstaReels;
      if (typeof parsed.blockYtShorts === 'boolean') state.settings.focusShieldBlockYtShorts = parsed.blockYtShorts;
      if (typeof parsed.autoTimer === 'boolean') state.settings.focusShieldAutoTimer = parsed.autoTimer;
    }
    if (typeof parsed.accessibilityActive === 'boolean') {
      state.focusShieldAccessibilityActive = parsed.accessibilityActive;
    }
    if (typeof parsed.blockedCount === 'number') {
      state.focusShieldBlockedCount = parsed.blockedCount;
    }
  } catch {
    // ignore bridge sync errors on web
  }
}

function triggerPinCountdownWidget(targetToast: 'profile' | 'settings'): void {
  const bridge = getNativeBridge();
  let msg = '';
  if (bridge && typeof bridge.pinExamCountdownWidget === 'function') {
    try {
      const res = bridge.pinExamCountdownWidget();
      if (res === 'pin_requested') {
        msg = ui(
          '📌 Home Screen Widget prompt opened! Tap "Add" to pin your BSEB 2027 Countdown Widget.',
          '📌 होम स्क्रीन विजेट प्रॉम्प्ट खुल गया है! BSEB 2027 काउंटडाउन विजेट जोड़ने के लिए "Add" दबाएँ।',
        );
      } else {
        msg = ui(
          'Long-press your Android Home Screen → Widgets → choose "BSEB 2027 Countdown".',
          'अपने Android होम स्क्रीन पर लॉन्ग-प्रेस करें → Widgets → "BSEB 2027 Countdown" चुनें।',
        );
      }
    } catch {
      msg = ui(
        'Long-press your Android Home Screen → Widgets → choose "BSEB 2027 Countdown".',
        'अपने Android होम स्क्रीन पर लॉन्ग-प्रेस करें → Widgets → "BSEB 2027 Countdown" चुनें।',
      );
    }
  } else {
    msg = ui(
      'On Android APK: Tap here or long-press Home Screen → Widgets → "BSEB 2027 Countdown" (shows live exam countdown + Today\'s X/3 Target).',
      'Android APK में: यहाँ टैप करें या होम स्क्रीन पर लॉन्ग-प्रेस → Widgets → "BSEB 2027 Countdown" जोड़ें।',
    );
  }
  if (targetToast === 'profile') state.profileToastText = msg;
  else state.settingsToastText = msg;
  renderApp();
}

function explainConceptOfflineAasanBhasha(rawText: string, medium: StudyMedium): string {
  const clean = rawText.replace(/\s+/g, ' ').trim();
  const q = clean.toLowerCase();
  const isEn = medium === 'en';
  if (!clean) {
    return isEn
      ? 'Type or scan any formula, derivation, or question first, then tap "Explain Simply".'
      : 'कृपया पहले कोई सूत्र, व्युत्पत्ति या प्रश्न लिखें या 📷 Scan / OCR करें, फिर "आसान भाषा में समझाओ" दबाएँ।';
  }

  const topics: Array<{ keys: string[]; hi: string; en: string }> = [
    {
      keys: ['coulomb', 'कूलॉम', 'कूलंब', 'q1', 'q2', '1/4πε', '1/4pi'],
      hi: '💡 आसान मतलब: दो आवेश (q₁ और q₂) एक-दूसरे को खींचते या धकेलते हैं।\n\n🪜 स्टेप-बाय-स्टेप:\n1. बल (F) दोनों आवेशों के गुणनफल के समानुपाती होता है (F ∝ q₁q₂)।\n2. दूरी (r) बढ़ने पर बल तेजी से घटता है (F ∝ 1/r²)।\n3. सूत्र: F = (1 / 4πε₀) · (q₁q₂ / r²), जहाँ 1/4πε₀ = 9 × 10⁹ N·m²/C²।\n\n🏠 रोज़मर्रा का उदाहरण: जैसे दो चुंबक पास लाने पर ज़ोर से खिंचते हैं और दूर करने पर असर कम हो जाता है।\n\n🎯 BSEB टिप: सदिश रूप और ε₀ का मात्रक (C² N⁻¹ m⁻²) ज़रूर लिखें।',
      en: '💡 Simple Meaning: Two electric charges (q₁ and q₂) attract or repel each other.\n\n🪜 Step-by-Step:\n1. Force grows with charge product (F ∝ q₁q₂).\n2. Force drops rapidly with square of distance (F ∝ 1/r²).\n3. Formula: F = (1 / 4πε₀) · (q₁q₂ / r²), where 1/4πε₀ = 9 × 10⁹ N·m²/C².\n\n🏠 Real-Life Example: Just like two magnets pull strongly when close and weakly when far apart.\n\n🎯 BSEB Tip: Always write the SI unit of ε₀ (C² N⁻¹ m⁻²) for full marks.',
    },
    {
      keys: ['gauss', 'गॉस', 'flux', 'फ्लक्स', 'φ', 'q/ε'],
      hi: '💡 आसान मतलब: किसी बंद सतह से बाहर निकलने वाली कुल विद्युत क्षेत्र रेखाएँ (फ्लक्स Φ) अंदर बंद कुल आवेश पर निर्भर करती हैं।\n\n🪜 स्टेप-बाय-स्टेप:\n1. सूत्र: Φ = ∮ E·dA = q_inside / ε₀।\n2. सतह छोटी हो या बड़ी — अगर अंदर आवेश वही है तो फ्लक्स बराबर रहेगा।\n3. बाहर रखे आवेश का कुल फ्लक्स में योगदान शून्य (0) होता है।\n\n🏠 रोज़मर्रा का उदाहरण: एक जालीदार बॉक्स के अंदर बल्ब जला दें — बॉक्स छोटा हो या बड़ा, बाहर निकलने वाली कुल रोशनी बराबर होगी।\n\n🎯 BSEB टिप: अनंत लंबे तार या गोलीय खोल के लिए गॉस प्रमेय का अनुप्रयोग 5 अंकों में अक्सर आता है।',
      en: '💡 Simple Meaning: Total electric field lines (flux Φ) leaving any closed surface depends only on the charge trapped inside.\n\n🪜 Step-by-Step:\n1. Formula: Φ = ∮ E·dA = q_inside / ε₀.\n2. Surface shape or size does not change total flux.\n3. Charges outside contribute zero net flux.\n\n🏠 Real-Life Example: A bulb inside a net box emits the exact same total light whether the box is small or huge.\n\n🎯 BSEB Tip: Practice deriving E for a charged sphere or infinite wire (frequent 5-mark question).',
    },
    {
      keys: ['ohm', 'ओम', 'kirchhoff', 'किरचॉफ', 'v=ir', 'resistance', 'प्रतिरोध', 'wheatstone'],
      hi: '💡 आसान मतलब: वोल्टेज (V) करंट (I) को धक्का देता है और प्रतिरोध (R) उसे रोकता है।\n\n🪜 स्टेप-बाय-स्टेप:\n1. ओम का नियम: V = I × R (स्थिर ताप पर)।\n2. किरचॉफ प्रथम नियम (KCL): संधि पर आने वाली धारा = जाने वाली धारा (आवेश संरक्षण)।\n3. किरचॉफ द्वितीय नियम (KVL): बंद लूप में सभी विभवांतरों का योग शून्य (ऊर्जा संरक्षण)।\n\n🏠 रोज़मर्रा का उदाहरण: पानी के पाइप में प्रेशर = वोल्टेज (V), पानी का बहाव = धारा (I), और संकरा पाइप = प्रतिरोध (R)।\n\n🎯 BSEB टिप: KCL = आवेश संरक्षण और KVL = ऊर्जा संरक्षण — यह हर साल MCQ में पूछा जाता है।',
      en: '💡 Simple Meaning: Voltage (V) pushes current (I), while Resistance (R) opposes the flow.\n\n🪜 Step-by-Step:\n1. Ohm\'s Law: V = I × R (at constant temperature).\n2. Kirchhoff Current Law (KCL): Current in = Current out (charge conservation).\n3. Kirchhoff Voltage Law (KVL): Sum of voltage drops in a closed loop = 0 (energy conservation).\n\n🏠 Real-Life Example: Water pressure = Voltage, water flow = Current, narrow pipe = Resistance.\n\n🎯 BSEB Tip: Remember KCL → Charge conservation, KVL → Energy conservation (classic 1-mark MCQ).',
    },
    {
      keys: ['raoult', 'राउल्ट', 'osmotic', 'परासरण', 'colligative', 'अणुसंख्यक', 'molarity', 'मोलरता', 'molality'],
      hi: '💡 आसान मतलब: विलयन के अणुसंख्यक गुण (Colligative Properties) विलेय की प्रकृति पर नहीं, बल्कि केवल कणों की संख्या पर निर्भर करते हैं।\n\n🪜 स्टेप-बाय-स्टेप:\n1. राउल्ट का नियम: P_A = P°_A · x_A (वाष्प दाब मोल अंश के समानुपाती)।\n2. 4 मुख्य गुण: वाष्प दाब में अवनमन, क्वथनांक उन्नयन (ΔT_b = K_b·m), हिमांक अवनमन (ΔT_f = K_f·m), परासरण दाब (π = CRT)।\n3. असंगत द्रव्यमान के लिए वांट हॉफ गुणांक (i) से गुणा करें।\n\n🏠 रोज़मर्रा का उदाहरण: बर्फीली सड़कों पर नमक छिड़कने से बर्फ का हिमांक घट जाता है और बर्फ पिघल जाती है।\n\n🎯 BSEB टिप: आदर्श बनाम अनादर्श विलयन का 2-बिंदु अंतर ज़रूर याद रखें।',
      en: '💡 Simple Meaning: Colligative properties depend only on the number of solute particles, not on what chemical they are.\n\n🪜 Step-by-Step:\n1. Raoult\'s Law: P_A = P°_A · x_A.\n2. Four key properties: Relative lowering of vapour pressure, ΔT_b = K_b·m, ΔT_f = K_f·m, and Osmotic pressure π = CRT.\n3. Multiply by van\'t Hoff factor (i) for electrolytes.\n\n🏠 Real-Life Example: Sprinkling salt on icy roads lowers freezing point so ice melts.\n\n🎯 BSEB Tip: Memorize molarity (depends on temp) vs molality (independent of temp).',
    },
    {
      keys: ['nernst', 'नर्नस्ट', 'kohlrausch', 'कोलरॉश', 'faraday', 'फैराडे', 'electrochem', 'विद्युत रसायन', 'emf'],
      hi: '💡 आसान मतलब: नर्नस्ट समीकरण बताता है कि सांद्रता बदलने पर सेल का वोल्टेज (E_cell) कैसे बदलता है।\n\n🪜 स्टेप-बाय-स्टेप:\n1. 298 K पर सूत्र: E_cell = E°_cell − (0.0591 / n) log([उत्पाद]/[अभिकारक])।\n2. n = स्थानांतरित इलेक्ट्रॉनों की संख्या।\n3. फैराडे प्रथम नियम: W = Z·I·t (जमा द्रव्यमान धारा और समय के समानुपाती)।\n\n🏠 रोज़मर्रा का उदाहरण: जैसे मोबाइल बैटरी खर्च होने पर अंदर रसायन की सांद्रता घटती है और वोल्टेज धीरे-धीरे कम होने लगता है।\n\n🎯 BSEB टिप: 1 फैराडे = 96500 C और log 10 = 1 लिखकर सीधे अंक पाएँ।',
      en: '💡 Simple Meaning: Nernst equation calculates cell voltage (E_cell) at any ion concentration.\n\n🪜 Step-by-Step:\n1. At 298 K: E_cell = E°_cell − (0.0591 / n) log([Products]/[Reactants]).\n2. n = number of electrons transferred.\n3. Faraday\'s 1st Law: W = Z·I·t (mass deposited ∝ charge passed).\n\n🏠 Real-Life Example: As a battery discharges, chemical concentration drops and voltage gradually falls.\n\n🎯 BSEB Tip: Always state 1 F = 96,500 C in electrochemical numericals.',
    },
    {
      keys: ['dna', 'rna', 'replication', 'प्रतिकृति', 'transcription', 'अनुलेखन', 'translation', 'अनुवादन', 'codon', 'pcr', 'mendel', 'मेंडल'],
      hi: '💡 आसान मतलब: DNA शरीर की मास्टर रेसिपी बुक है — पहले DNA से mRNA (अनुलेखन) बनता है, फिर mRNA से प्रोटीन (अनुवादन) बनता है।\n\n🪜 स्टेप-बाय-स्टेप:\n1. DNA → DNA (प्रतिकृति / Replication — अर्ध-संरक्षी, DNA पॉलिमरेज़ 5′→3′)।\n2. DNA → mRNA (अनुलेखन / Transcription)।\n3. mRNA → प्रोटीन (अनुवादन / Translation, राइबोसोम पर; प्रारंभ कोडॉन AUG = मेथिओनिन)।\n\n🏠 रोज़मर्रा का उदाहरण: किताब (DNA) से एक पेज की फोटोकॉपी (mRNA) निकाली और उसे पढ़कर खाना (प्रोटीन) बनाया।\n\n🎯 BSEB टिप: DNA में थायमिन (T) और RNA में यूरेसिल (U) होता है — सबसे ज़्यादा पूछा जाने वाला सवाल!',
      en: '💡 Simple Meaning: DNA is the master recipe book — copied into mRNA (Transcription) and read to build Proteins (Translation).\n\n🪜 Step-by-Step:\n1. DNA → DNA (Semiconservative Replication via DNA polymerase 5′→3′).\n2. DNA → mRNA (Transcription).\n3. mRNA → Protein (Translation on ribosomes; start codon AUG).\n\n🏠 Real-Life Example: Photocopying one recipe page (mRNA) from a library book (DNA) to cook a dish (Protein).\n\n🎯 BSEB Tip: Remember A=T, G≡C in DNA, whereas RNA uses Uracil (U) instead of Thymine (T).',
    },
    {
      keys: ['derivative', 'अवकलन', 'differentiation', 'integration', 'समाकलन', '∫', 'dy/dx', 'matrix', 'आव्यूह', 'determinant', 'सारणिक', 'vector', 'probability', 'प्रायिकता'],
      hi: '💡 आसान मतलब: अवकलन (dy/dx) तुरंत बदलाव की दर (ढाल/गति) बताता है, जबकि समाकलन (∫) छोटे-छोटे हिस्सों को जोड़कर कुल क्षेत्रफल निकालता है।\n\n🪜 स्टेप-बाय-स्टेप:\n1. घात नियम (अवकलन): d/dx (xⁿ) = n·xⁿ⁻¹।\n2. घात नियम (समाकलन): ∫ xⁿ dx = xⁿ⁺¹/(n+1) + C (n ≠ −1)।\n3. आव्यूह में |A| ≠ 0 होने पर ही प्रतिलोम A⁻¹ = adj(A)/|A| निकलता है।\n\n🏠 रोज़मर्रा का उदाहरण: बाइक का स्पीडोमीटर = अवकलन (उस पल की गति), और कुल तय दूरी (ओडोमीटर) = समाकलन।\n\n🎯 BSEB टिप: अनिश्चित समाकलन में "+ C" लिखना कभी न भूलें — इससे पूरा 1 अंक बचता है!',
      en: '💡 Simple Meaning: Differentiation (dy/dx) finds instant rate of change (slope), while Integration (∫) adds tiny pieces to get total area.\n\n🪜 Step-by-Step:\n1. Power rule (Derivative): d/dx (xⁿ) = n·xⁿ⁻¹.\n2. Power rule (Integral): ∫ xⁿ dx = xⁿ⁺¹/(n+1) + C (n ≠ −1).\n3. Inverse Matrix exists only if |A| ≠ 0: A⁻¹ = adj(A)/|A|.\n\n🏠 Real-Life Example: A bike speedometer shows derivative (instant speed), while the odometer shows integral (total distance).\n\n🎯 BSEB Tip: Never forget "+ C" in indefinite integrals!',
    },
    {
      keys: ['sn1', 'sn2', 'aldol', 'एल्डोल', 'cannizzaro', 'कैनिजारो', 'reimer', 'kolbe', 'hoffmann', 'गैब्रियल', 'organic', 'कार्बनिक'],
      hi: '💡 आसान मतलब: ऑर्गेनिक अभिक्रियाओं को रटने की बजाय "कहाँ से बॉन्ड टूटा और कौन-सा समूह जुड़ा" बस यह ट्रिक याद रखें।\n\n🪜 स्टेप-बाय-स्टेप:\n1. SN1 (2 चरण, कार्बधनायन मध्यवर्ती, 3° > 2° > 1°) बनाम SN2 (1 चरण, उल्टा विन्यास, 1° > 2° > 3°)।\n2. एल्डोल संघनन: α-H वाले एल्डिहाइड/कीटोन + तनु NaOH।\n3. कैनिजारो अभिक्रिया: बिना α-H वाले एल्डिहाइड (HCHO, C₆H₅CHO) + सांद्र NaOH → एल्कोहॉल + अम्ल लवण।\n\n🏠 रोज़मर्रा का उदाहरण: SN1 = पहले सीट खाली हुई फिर नया व्यक्ति बैठा; SN2 = एक तरफ से धक्का देकर तुरंत जगह बदली।\n\n🎯 BSEB टिप: अभिक्रिया के तीर के ऊपर अभिकर्मक (तनु/सांद्र NaOH, ताप) ज़रूर लिखें।',
      en: '💡 Simple Meaning: Instead of memorizing reactions blindly, track which bond breaks and which reagent attacks.\n\n🪜 Step-by-Step:\n1. SN1 (2 steps, carbocation, 3° > 2° > 1°) vs SN2 (1 step, inversion, 1° > 2° > 3°).\n2. Aldol condensation requires α-hydrogen + dilute NaOH.\n3. Cannizzaro reaction needs NO α-hydrogen (e.g. HCHO, benzaldehyde) + conc. NaOH → alcohol + salt.\n\n🏠 Real-Life Example: SN1 is waiting for a chair to empty first; SN2 is a backside swap in one step.\n\n🎯 BSEB Tip: Always write reagent conditions (dil./conc. NaOH, heat) above the reaction arrow.',
    },
  ];

  for (const item of topics) {
    if (item.keys.some((k) => q.includes(k))) {
      return isEn ? item.en : item.hi;
    }
  }

  const hasFormula = /[=∝∫∑√±^²³λΩμπεΔΦ]|\/|\*/.test(clean);
  const shortPreview = clean.length > 140 ? `${clean.slice(0, 140)}…` : clean;
  if (containsUrduScript(clean)) {
    return (
      `💡 آسان اردو میں مطلب:\n"${shortPreview}"\n\n` +
      `🪜 مرحلہ وار سمجھیں:\n` +
      `1. سب سے پہلے سوال کے اصل موضوع، مصنف/شاعر یا مرکزی خیال کی شناخت کریں۔\n` +
      `2. اہم اصطلاحات اور مثالوں کو سادہ 2 تا 3 جملوں میں جوڑیں۔\n` +
      `3. BSEB امتحان میں صاف خوشخط اور نکات (Points) میں جواب لکھیں۔\n\n` +
      `🎯 بورڈ ٹپ: اہم الفاظ کو خط کشیدہ (Underline) کریں تاکہ پورے نمبر ملیں۔`
    );
  }
  if (isEn) {
    return (
      `💡 Simple Meaning:\n"${shortPreview}"\n\n` +
      `🪜 Step-by-Step Logic:\n` +
      `1. Identify what is given and what is being asked${hasFormula ? ' (list each symbol in the formula with its SI unit)' : ''}.\n` +
      `2. Connect the key NCERT principle or rule behind this term.\n` +
      `3. Substitute values step by step and box your final answer clearly.\n\n` +
      `🏠 Everyday Analogy:\nBreak this concept into "Cause → Process → Result", just like following a 3-step recipe so you never have to cram.\n\n` +
      `🎯 BSEB Exam Tip:\nWrite the definition in 2 crisp lines, underline keywords, and add a neat formula or labelled sketch.`
    );
  }
  return (
    `💡 आसान भाषा में मतलब:\n"${shortPreview}"\n\n` +
    `🪜 स्टेप-बाय-स्टेप समझें:\n` +
    `1. सबसे पहले पहचानें कि प्रश्न/विषय में क्या दिया है और क्या निकालना है${hasFormula ? ' (सूत्र के हर प्रतीक का नाम व SI मात्रक अलग लिखें)' : ''}।\n` +
    `2. इसके पीछे का मुख्य NCERT नियम या सिद्धांत 1–2 पंक्तियों में जोड़ें।\n` +
    `3. हर चरण साफ़-साफ़ लिखकर अंतिम उत्तर को बॉक्स में बंद करें।\n\n` +
    `🏠 रोज़मर्रा का उदाहरण:\nकिसी भी कठिन टॉपिक को "कारण → प्रक्रिया → परिणाम" इन 3 हिस्सों में बाँट लें — रटने की ज़रूरत नहीं पड़ेगी।\n\n` +
    `🎯 BSEB बोर्ड टिप:\nमुख्य शब्दों को अंडरलाइन करें और जहाँ संभव हो वहाँ सूत्र या छोटा नामांकित चित्र ज़रूर बनाएँ।`
  );
}

function captureVisibleScreenTextForTutor(): string {
  const sel = window.getSelection?.()?.toString().trim();
  if (sel && sel.length >= 3) return sel.slice(0, 420);

  const viewport = document.getElementById('mainViewport');
  if (!viewport) return '';
  const prioritySelectors = [
    '.q-card-title',
    '.fc-front',
    '.fc-back',
    '.ch-banner h1',
    '.ch-banner h2',
    '.formula-box',
    '.notes-body-source h2',
    '.notes-body-source h3',
    '.notes-body-source p',
  ];
  const snippets: string[] = [];
  for (const selector of prioritySelectors) {
    const el = viewport.querySelector(selector);
    const txt = el?.textContent?.replace(/\s+/g, ' ').trim() || '';
    if (txt.length >= 6) {
      snippets.push(txt);
      if (snippets.join(' — ').length > 260) break;
    }
  }
  if (snippets.length > 0) return snippets.join(' — ').slice(0, 420);
  const fallback = viewport.textContent?.replace(/\s+/g, ' ').trim() || '';
  return fallback.slice(0, 260);
}

let aiCallbacksRegistered = false;
function registerNativeAiCallbacks(): void {
  if (aiCallbacksRegistered) return;
  aiCallbacksRegistered = true;
  const win = window as unknown as {
    onOfflineAiModelStatus?: (payload: string) => void;
    onNativeOcrResult?: (callbackId: string, recognizedText: string) => void;
    onNativeSubjectiveEvalResult?: (callbackId: string, payloadJson: string) => void;
    onAasanBhashaResult?: (requestId: string, answer: string) => void;
    onOfficialEbookStatus?: (ebookId: string, status: string, detail?: string) => void;
    onNativeOtaResult?: (payload: string) => void;
    onNativeTtsState?: (speaking: boolean, status?: string) => void;
  };
  const prevOcr = win.onNativeOcrResult;
  win.onOfflineAiModelStatus = (payload: string) => {
    applyAiModelStatusPayload(payload);
    renderApp();
  };
  win.onNativeTtsState = (speaking: boolean) => {
    state.ttsPlaying = Boolean(speaking);
    if (!speaking) state.ttsActiveSource = '';
    renderApp();
  };
  win.onNativeOtaResult = (payload: string) => {
    try {
      const data = (typeof payload === 'string' ? JSON.parse(payload) : payload) as {
        status?: string;
        message?: string;
        bundleVersion?: string;
        updatedFileCount?: number;
      };
      if (data?.bundleVersion) state.appVersion.otaBundleVersion = data.bundleVersion;
      state.otaStatusText = data?.message || ui('✓ Live OTA check completed.', '✓ लाइव OTA जांच पूर्ण।');
      state.otaProgress = 100;
    } catch {
      state.otaStatusText = ui('✓ Live OTA check completed.', '✓ लाइव OTA जांच पूर्ण।');
    }
    state.otaChecking = false;
    renderApp();
  };
  win.onOfficialEbookStatus = (ebookId: string, status: string) => {
    if (!ebookId) return;
    if (status === 'downloaded' || status === 'ready') {
      state.downloadingEbookIds.delete(ebookId);
      state.downloadedEbookIds[ebookId] = true;
      saveDownloadedEbooks(state.downloadedEbookIds);
      renderApp();
    } else if (status === 'error' || status === 'cancelled') {
      state.downloadingEbookIds.delete(ebookId);
      renderApp();
    }
  };
  win.onNativeOcrResult = (callbackId: string, recognizedText: string) => {
    const cleaned = String(recognizedText || '').trim();
    if (callbackId === 'snap_flashcard') {
      state.snapFlashcardModalOpen = true;
      if (cleaned) {
        const lines = cleaned.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        if (!state.snapFlashcardFront.trim() && lines.length >= 2) {
          state.snapFlashcardFront = lines[0].slice(0, 140);
          state.snapFlashcardBack = lines.slice(1).join('\n');
        } else {
          state.snapFlashcardBack = state.snapFlashcardBack.trim()
            ? `${state.snapFlashcardBack.trim()}\n${cleaned}`
            : cleaned;
        }
        state.snapFlashcardStatus = containsUrduScript(cleaned)
          ? ui('✓ Urdu (RTL) OCR scanned! Edit & save flashcard.', '✓ उर्दू (RTL) OCR स्कैन पूरा! संपादित कर सहेजें।')
          : ui('✓ Photo OCR scanned! Edit & save flashcard.', '✓ फ़ोटो OCR स्कैन पूरा! संपादित कर सहेजें।');
      } else {
        state.snapFlashcardStatus = ui('No text detected — try clearer lighting.', 'टेक्स्ट नहीं मिला — कृपया स्पष्ट फ़ोटो लें।');
      }
      renderApp();
      return;
    }
    if (callbackId && (callbackId.startsWith('short_') || callbackId.startsWith('long_')) && state.activeTest) {
      const t = state.activeTest;
      const useEnSubj = getEffectiveCbtLang(t.subjectId) === 'en';
      if (callbackId.startsWith('short_')) {
        const idx = Number(callbackId.slice('short_'.length));
        if (Number.isFinite(idx) && t.shortQuestions[idx]) {
          t.shortDrafts[idx] = cleaned ? (t.shortDrafts[idx] ? `${t.shortDrafts[idx]}\n${cleaned}` : cleaned) : t.shortDrafts[idx] || '';
          evaluateSingleSubjectiveQuestion(t, 'short', idx, useEnSubj, false, false);
          state.analytics.resumableTest = t;
          persistAnalytics();
          renderApp();
          return;
        }
      } else if (callbackId.startsWith('long_')) {
        const idx = Number(callbackId.slice('long_'.length));
        if (Number.isFinite(idx) && t.longQuestions[idx]) {
          t.longDrafts[idx] = cleaned ? (t.longDrafts[idx] ? `${t.longDrafts[idx]}\n${cleaned}` : cleaned) : t.longDrafts[idx] || '';
          evaluateSingleSubjectiveQuestion(t, 'long', idx, useEnSubj, false, false);
          state.analytics.resumableTest = t;
          persistAnalytics();
          renderApp();
          return;
        }
      }
    }
    if (callbackId === 'screen_crop_tutor' || callbackId === 'floating_tutor' || !callbackId) {
      state.screenCrop.active = false;
      state.floatingAiOpen = true;
      state.floatingAiMinimized = false;
      if (cleaned) {
        state.floatingAiInput = cleaned;
        state.floatingAiStatus = containsUrduScript(cleaned)
          ? ui('✓ Urdu (RTL) OCR text scanned!', '✓ उर्दू (RTL) OCR टेक्स्ट स्कैन हो गया!')
          : ui('✓ Text scanned via ML Kit OCR (Hindi + English + Urdu)', '✓ OCR से टेक्स्ट स्कैन हो गया (हिंदी + English + Urdu)');
        if (callbackId === 'screen_crop_tutor') {
          triggerFloatingAiExplainCurrentQuery();
          return;
        }
      } else {
        state.floatingAiStatus = ui('No text detected — try clearer lighting.', 'टेक्स्ट नहीं मिला — कृपया स्पष्ट फ़ोटो लें।');
      }
      renderApp();
      return;
    }
    if (typeof prevOcr === 'function') prevOcr(callbackId, recognizedText);
  };
  win.onNativeSubjectiveEvalResult = (callbackId: string, payloadJson: string) => {
    const t = state.activeTest;
    if (!t || !callbackId) return;
    try {
      const parsed = (typeof payloadJson === 'string' ? JSON.parse(payloadJson) : payloadJson) as {
        score?: number;
        feedback?: string;
        missedPoints?: string[];
        engine?: string;
      };
      const isShort = callbackId.startsWith('short_');
      const isLong = callbackId.startsWith('long_');
      if (!isShort && !isLong) return;
      const idx = Number(callbackId.slice(isShort ? 6 : 5));
      const maxMarks = isShort ? 2 : 5;
      const prevDet = state.autoGradeDetails[callbackId];
      const sc = Math.max(0, Math.min(maxMarks, Math.round(Number(parsed?.score ?? prevDet?.score ?? 0))));
      const pct = Math.round((sc / maxMarks) * 100);
      if (isShort) t.shortScores[idx] = sc;
      else t.longScores[idx] = sc;
      if (prevDet) {
        state.autoGradeDetails[callbackId] = {
          ...prevDet,
          score: sc,
          percentage: pct,
          feedback: parsed?.feedback ? String(parsed.feedback) : prevDet.feedback,
          missedPoints: Array.isArray(parsed?.missedPoints) ? parsed.missedPoints.map(String) : prevDet.missedPoints,
          engine: parsed?.engine === 'small_ai' ? 'Small On-Device AI' : prevDet.engine,
          weakTagged: pct < 60,
        };
      }
      state.autoGradeFeedback[callbackId] = `[Small On-Device AI] ${sc}/${maxMarks} (${pct}%) · ${parsed?.feedback || ''}`;
      state.analytics.resumableTest = t;
      persistAnalytics();
      renderApp();
    } catch {
      // ignore malformed payload
    }
  };
  win.onAasanBhashaResult = (_requestId: string, answer: string) => {
    state.floatingAiBusy = false;
    state.floatingAiOutput = String(answer || '').trim();
    state.floatingAiStatus =
      state.aiModelState === 'SMALL_MODEL_ACTIVE'
        ? ui('Small On-Device AI Model Active', 'ऑन-डिवाइस छोटा AI मॉडल सक्रिय')
        : ui('Instant Offline NCERT Simplifier', 'तुरंत ऑफ़लाइन NCERT सिम्प्लिफ़ायर');
    renderApp();
  };
}

async function loadOfficialNotices(forceSync = false): Promise<void> {
  state.noticesLoading = true;
  if (forceSync) renderApp();
  const bridge = getNativeBridge();
  const nativeFetcher =
    bridge && typeof bridge.fetchOfficialBsebNotices === 'function'
      ? () => bridge.fetchOfficialBsebNotices!()
      : undefined;

  const res = await noticeSyncManager.syncNotices({
    forceRemote: forceSync,
    nativeFetcher,
  });

  state.notices = res.notices;
  state.noticesSyncSource = res.source;
  state.noticesLastSynced = res.syncedAtIso;
  state.noticesLoading = false;
  if (forceSync || state.noticesDrawerOpen || state.tab === 'dashboard') {
    renderApp();
  }
}

async function loadOfficialEbooksCatalog(): Promise<void> {
  try {
    state.ebooksCatalog = await fetchJson<OfficialEbooksCatalog>('./notes_data/official_ebooks.json');
  } catch {
    state.ebooksCatalog = null;
  }
}

function getUnreadNoticesCount(): number {
  const seen = new Set(state.noticesSeenIds);
  return state.notices.filter((n) => !seen.has(n.id)).length;
}

function renderNoticeDrawerHtml(): string {
  if (!state.noticesDrawerOpen) return '';
  const isEn = state.settings.studyMedium === 'en';
  const seenSet = new Set(state.noticesSeenIds);
  const unreadTotal = state.notices.filter((n) => !seenSet.has(n.id)).length;
  const activeTab = state.noticesActiveTab || 'notices';

  const categories: Array<{ key: NoticeCategoryFilter; labelEn: string; labelHi: string }> = [
    { key: 'all', labelEn: 'All Notices', labelHi: 'सभी सूचनाएँ' },
    { key: 'exam_form', labelEn: 'Exam Form & Registration', labelHi: 'परीक्षा फॉर्म व पंजीयन' },
    { key: 'admit_card', labelEn: 'Dummy Admit Card / Admit Card', labelHi: 'डमी / मुख्य एडमिट कार्ड' },
    { key: 'sentup_practical', labelEn: 'Sent-Up & Practical', labelHi: 'सेंट-अप व प्रैक्टिकल' },
    { key: 'model_datesheet', labelEn: 'Model Paper & Date Sheet', labelHi: 'मॉडल पेपर व डेट शीट' },
  ];

  const countForCat = (key: NoticeCategoryFilter): number =>
    key === 'all'
      ? state.notices.length
      : state.notices.filter((n) => normalizeNoticeCategory(n) === key).length;

  const visibleNotices =
    state.noticesCategoryFilter === 'all'
      ? state.notices
      : state.notices.filter((n) => normalizeNoticeCategory(n) === state.noticesCategoryFilter);

  const syncedLabel = state.noticesLastSynced
    ? state.noticesLastSynced.slice(0, 10)
    : '2026-12-09';

  const appVerDisplay = state.appVersion.versionName
    ? `v${state.appVersion.versionName.replace(/^[vV]/, '')}${state.appVersion.versionCode ? ` (Build ${state.appVersion.versionCode})` : ''}`
    : 'v2027.3';
  const otaVerDisplay = state.appVersion.otaBundleVersion || '2027.03-offline';
  const otaFilesCount = state.appVersion.otaFileCount || 42;

  const releaseHighlights: Array<{ icon: string; titleEn: string; titleHi: string; descEn: string; descHi: string; tag: string }> = [
    {
      icon: '👤',
      titleEn: 'Dedicated Student Profile Section',
      titleHi: 'समर्पित विद्यार्थी प्रोफ़ाइल सेक्शन',
      descEn: 'Separated from Settings — customize your Name, Avatar, Target Board Score (90%+), Active Subjects, Daily Goal & Lifetime Study Badges.',
      descHi: 'सेटिंग्स से अलग स्वच्छ प्रोफ़ाइल — अपना नाम, अवतार, बोर्ड लक्ष्य (90%+), सक्रिय विषय, दैनिक लक्ष्य और स्टडी बैज देखें व संपादित करें।',
      tag: 'NEW',
    },
    {
      icon: '⚡',
      titleEn: 'Ultra-Fast Lite AI Model (~180 MB) in Setup Wizard',
      titleHi: 'सेटअप विज़ार्ड में अल्ट्रा-फ़ास्ट लाइट AI मॉडल (~180 MB)',
      descEn: 'Download the recommended ~180 MB quantized fast-inference AI tutor (or ~350 MB Standard) right during setup with Pause/Resume or Skip for Now.',
      descHi: 'पहली बार सेटअप में ही अनुशंसित ~180 MB लाइट AI ट्यूटर (या ~350 MB स्टैंडर्ड) डाउनलोड करें — पॉज़/रिज़्यूम और Skip विकल्प के साथ।',
      tag: 'AI',
    },
    {
      icon: '📌',
      titleEn: 'Android Home Screen Exam Countdown Widget',
      titleHi: 'Android होम स्क्रीन परीक्षा काउंटडाउन विजेट',
      descEn: 'Pin live BSEB Class 12 Exam 2027 Countdown (Days · Hours · Mins), next exam date & Today\'s 3-Step Target (X/3) straight to your home screen.',
      descHi: 'अपने फ़ोन के होम स्क्रीन पर लाइव BSEB 2027 काउंटडाउन (दिन · घंटे · मिनट), अगली परीक्षा तिथि और आज का 3-चरणीय लक्ष्य (X/3) पिन करें।',
      tag: 'WIDGET',
    },
    {
      icon: '🛡️',
      titleEn: 'Focus Shield (Insta Reels & YT Shorts Blocker + Quick Tile)',
      titleHi: 'फ़ोकस शील्ड (इंस्टा रील्स व YT शॉर्ट्स ब्लॉकर + क्विक टाइल)',
      descEn: 'Block distracting Instagram Reels and YouTube Shorts while keeping regular YouTube study lectures accessible, with a 1-tap Android Quick Settings Tile.',
      descHi: 'इंस्टाग्राम रील्स और यूट्यूब शॉर्ट्स ब्लॉक करें जबकि सामान्य यूट्यूब पढ़ाई वीडियो चलते रहें — फ़ोन के क्विक पैनल से 1-टैप नियंत्रण।',
      tag: 'FOCUS',
    },
    {
      icon: '🔬',
      titleEn: 'Interactive NCERT Diagram Lab & Clean Math Engine',
      titleHi: 'इंटरैक्टिव NCERT डायग्राम लैब व स्वच्छ गणित समीकरण',
      descEn: 'Explore parts, Match Labels with emerald/rose instant feedback, Diagram Quiz mode, and textbook-grade vector & subscript rendering.',
      descHi: 'डायग्राम भाग पहचानें, रंग-कोडित लेबल मैचिंग, डायग्राम क्विज़ और साफ़ NCERT पुस्तक-स्तरीय सूत्र।',
      tag: 'CORE',
    },
  ];

  return `
    <div class="notice-drawer-backdrop no-print" id="noticeDrawerBackdrop">
      <div class="notice-drawer-card" role="dialog" aria-modal="true" aria-label="${ui('Notifications & Updates', 'सूचनाएँ एवं अपडेट')}">
        <div class="notice-drawer-head">
          <div style="min-width:0;flex:1;">
            <div class="notice-drawer-title">🔔 ${ui('Notifications & Updates', 'सूचनाएँ एवं सिस्टम अपडेट')}</div>
            <div class="notice-drawer-sub">${ui(
              `BSEB Class 12 (2027 Batch) · App ${appVerDisplay} · Synced ${syncedLabel}`,
              `BSEB कक्षा 12 (2027 बैच) · ऐप ${appVerDisplay} · सिंक ${syncedLabel}`,
            )}</div>
          </div>
          <div class="notice-head-actions">
            ${
              activeTab === 'notices' && unreadTotal > 0
                ? `<button type="button" class="btn btn-sm" id="btnMarkAllNoticesRead">✓ ${ui('Mark Read', 'पढ़ा मानें')}</button>`
                : ''
            }
            ${
              activeTab === 'notices'
                ? `<button type="button" class="btn btn-sm" id="btnRefreshNotices" title="${ui('Sync Official BSEB Circulars', 'आधिकारिक BSEB सूचना सिंक करें')}" ${state.noticesLoading ? 'disabled' : ''}>${state.noticesLoading ? '⏳' : '🔄'}</button>`
                : ''
            }
            <button type="button" class="modal-close" id="btnCloseNoticeDrawer" aria-label="${ui('Close', 'बंद करें')}">✕</button>
          </div>
        </div>

        <!-- 2-Tab Segmented Switcher: BSEB Board Notices | System & Feature Updates -->
        <div class="notice-top-tabs" role="tablist" aria-label="${ui('Notification Sections', 'सूचना अनुभाग')}">
          <button type="button" role="tab" aria-selected="${activeTab === 'notices'}" class="notice-top-tab ${activeTab === 'notices' ? 'active' : ''}" data-notice-tab="notices">
            📋 ${ui('BSEB Board Notices', 'BSEB बोर्ड सूचनाएँ')}${unreadTotal > 0 ? ` (${unreadTotal})` : ''}
          </button>
          <button type="button" role="tab" aria-selected="${activeTab === 'updates'}" class="notice-top-tab ${activeTab === 'updates' ? 'active' : ''}" data-notice-tab="updates">
            🚀 ${ui('System & Feature Updates', 'सिस्टम व नए फ़ीचर्स')}
          </button>
        </div>

        ${
          activeTab === 'notices'
            ? `
              <div class="notice-filter-bar" role="tablist" aria-label="${ui('Filter official notices by category', 'श्रेणी के अनुसार सूचनाएँ फ़िल्टर करें')}">
                ${categories
                  .map((c) => {
                    const cnt = countForCat(c.key);
                    const active = state.noticesCategoryFilter === c.key;
                    return `<button type="button" role="tab" aria-selected="${active}" class="notice-filter-btn ${active ? 'active' : ''}" data-notice-cat="${c.key}">${esc(isEn ? c.labelEn : c.labelHi)} (${cnt})</button>`;
                  })
                  .join('')}
              </div>
              <div class="notice-drawer-body">
                ${
                  visibleNotices.length === 0
                    ? `<div class="notice-empty-state">${ui(
                        'No official BSEB 2027 circulars in this category yet. Tap 🔄 to refresh.',
                        'इस श्रेणी में अभी कोई आधिकारिक BSEB 2027 परिपत्र नहीं है। ताज़ा करने के लिए 🔄 दबाएँ।',
                      )}</div>`
                    : visibleNotices
                        .map((n) => {
                          const isUnread = !seenSet.has(n.id);
                          const targetUrl = n.pdfUrl || n.url || 'https://biharboardonline.bihar.gov.in/';
                          const sourceHost = n.officialSource || 'biharboardonline.bihar.gov.in';
                          return `
                            <article class="notice-item ${isUnread ? 'unread' : ''}" data-notice-read="${esc(n.id)}">
                              <div class="notice-meta">
                                <span>${esc(n.circularNo)} · ${esc(n.category)}${isUnread ? ` · ${ui('NEW', 'नया')}` : ''}</span>
                                <span class="tabular-nums">${esc(n.issuedDate)}</span>
                              </div>
                              <div class="notice-title">${esc(isEn ? n.titleEn : n.titleHi)}</div>
                              <div class="notice-summary">${esc(isEn ? n.summaryEn : n.summaryHi)}</div>
                              <div class="notice-actions-row">
                                <span class="notice-source-text">${esc(sourceHost)}</span>
                                <a href="${esc(sanitizeHttpUrl(targetUrl, 'https://biharboardonline.bihar.gov.in/'))}" target="_blank" rel="noopener noreferrer" class="btn btn-sm notice-open-link" data-notice-open-id="${esc(n.id)}">🔗 ${ui('Official Portal / PDF', 'आधिकारिक पोर्टल / PDF')}</a>
                              </div>
                            </article>
                          `;
                        })
                        .join('')
                }
              </div>
            `
            : `
              <div class="notice-drawer-body">
                <div class="updates-version-hero">
                  <div class="updates-ver-top">
                    <div>
                      <div class="updates-ver-label">${ui('Installed Version & OTA Bundle', 'इंस्टॉल वर्ज़न व OTA बंडल')}</div>
                      <div class="updates-ver-val tabular-nums">${esc(appVerDisplay)} · OTA ${esc(otaVerDisplay)}</div>
                      <div class="updates-ver-meta">${otaFilesCount} ${ui('verified offline study assets synced', 'सत्यापित ऑफ़लाइन अध्ययन फ़ाइलें तैयार')}</div>
                    </div>
                  </div>
                  ${
                    state.otaChecking || state.otaProgress > 0
                      ? `<div class="ota-progress-track" style="margin-top:10px;"><div class="ota-progress-fill" style="width:${Math.min(100, Math.max(8, state.otaProgress))}%;"></div></div>`
                      : ''
                  }
                  ${
                    state.otaStatusText
                      ? `<div class="updates-ota-status">${esc(state.otaStatusText)}</div>`
                      : ''
                  }
                  <button type="button" class="btn btn-primary" id="btnNoticesCheckOta" style="width:100%;margin-top:10px;min-height:42px;font-weight:800;" ${state.otaChecking ? 'disabled' : ''}>
                    ${state.otaChecking ? `⏳ ${ui('Checking & Applying OTA Update...', 'OTA अपडेट जांचा व लागू किया जा रहा...')}` : `🔄 ${ui('Check & Apply OTA Update', 'OTA अपडेट जांचें और लागू करें')}`}
                  </button>
                </div>

                <div class="updates-section-title">${ui("What's New in This Release", 'इस अपडेट में क्या नया है')}</div>
                <div class="updates-release-list">
                  ${releaseHighlights
                    .map(
                      (item) => `
                        <article class="update-release-card">
                          <div class="update-release-head">
                            <span class="update-release-title">${item.icon} ${esc(isEn ? item.titleEn : item.titleHi)}</span>
                            <span class="update-release-tag">${esc(item.tag)}</span>
                          </div>
                          <p class="update-release-desc">${esc(isEn ? item.descEn : item.descHi)}</p>
                        </article>
                      `,
                    )
                    .join('')}
                </div>
              </div>
            `
        }
      </div>
    </div>
  `;
}

function triggerFloatingAiExplainCurrentQuery(): void {
  const query = state.floatingAiInput.trim();
  if (!query) {
    state.floatingAiStatus = ui(
      'Enter or scan a formula, derivation, or question first.',
      'पहले कोई सूत्र, व्युत्पत्ति या प्रश्न लिखें या स्कैन करें।',
    );
    renderApp();
    return;
  }
  const bridge = getNativeBridge();
  if (bridge && typeof bridge.explainInAasanBhasha === 'function') {
    state.floatingAiBusy = true;
    state.floatingAiStatus =
      state.aiModelState === 'SMALL_MODEL_ACTIVE'
        ? ui('Thinking with Small On-Device AI Model...', 'ऑन-डिवाइस छोटे AI मॉडल से उत्तर तैयार हो रहा है...')
        : ui('Simplifying in Aasan Bhasha...', 'आसान भाषा में सरल उत्तर तैयार हो रहा है...');
    renderApp();
    try {
      const reqId = `req_${Date.now()}`;
      const syncReply = bridge.explainInAasanBhasha(query, state.settings.studyMedium, reqId);
      if (syncReply && syncReply !== 'PENDING') {
        state.floatingAiBusy = false;
        state.floatingAiOutput = syncReply;
        renderApp();
      }
      return;
    } catch {
      state.floatingAiBusy = false;
    }
  }
  state.floatingAiBusy = false;
  state.floatingAiOutput = explainConceptOfflineAasanBhasha(query, state.settings.studyMedium);
  state.floatingAiStatus = ui(
    '✓ Explained in Aasan Bhasha (Instant Offline Tutor)',
    '✓ आसान भाषा में समझाया गया (ऑफ़लाइन ट्यूटर)',
  );
  renderApp();
}

function extractTextInsideScreenRect(crop: { x: number; y: number; w: number; h: number }): string {
  const left = crop.x;
  const top = crop.y;
  const right = crop.x + crop.w;
  const bottom = crop.y + crop.h;

  const rectIntersects = (r: DOMRect): boolean => {
    if (r.width <= 0 || r.height <= 0) return false;
    const overlapW = Math.min(right, r.right) - Math.max(left, r.left);
    const overlapH = Math.min(bottom, r.bottom) - Math.max(top, r.top);
    if (overlapW <= 0 || overlapH <= 0) return false;
    const minArea = Math.max(1, Math.min(r.width * r.height, crop.w * crop.h));
    return overlapW * overlapH >= minArea * 0.25 || (overlapW >= 6 && overlapH >= 6);
  };

  interface Fragment {
    text: string;
    top: number;
    left: number;
  }
  const fragments: Fragment[] = [];
  const rootEl = document.getElementById('mainViewport') || document.body;
  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
  const range = document.createRange();

  let node: Node | null = walker.nextNode();
  while (node) {
    const raw = node.textContent || '';
    if (raw.trim()) {
      const parent = node.parentElement;
      if (
        parent &&
        !parent.closest('.screen-crop-overlay, .floating-ai-panel, .floating-ai-bubble, .nav-drawer-backdrop, script, style, noscript')
      ) {
        const style = window.getComputedStyle(parent);
        if (style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity || '1') > 0) {
          range.selectNodeContents(node);
          const fullRect = range.getBoundingClientRect();
          if (rectIntersects(fullRect)) {
            const fullyInside =
              fullRect.left >= left - 4 &&
              fullRect.right <= right + 4 &&
              fullRect.top >= top - 4 &&
              fullRect.bottom <= bottom + 4;
            if (fullyInside) {
              fragments.push({ text: raw.replace(/\s+/g, ' ').trim(), top: fullRect.top, left: fullRect.left });
            } else {
              // Extract strictly the words inside the crop rectangle
              const tokenRegex = /\S+/g;
              let m: RegExpExecArray | null = tokenRegex.exec(raw);
              const matchedWords: string[] = [];
              let firstTop = fullRect.top;
              let firstLeft = fullRect.left;
              while (m) {
                range.setStart(node, m.index);
                range.setEnd(node, m.index + m[0].length);
                const wRect = range.getBoundingClientRect();
                if (rectIntersects(wRect)) {
                  if (matchedWords.length === 0) {
                    firstTop = wRect.top;
                    firstLeft = wRect.left;
                  }
                  matchedWords.push(m[0]);
                }
                m = tokenRegex.exec(raw);
              }
              if (matchedWords.length > 0) {
                fragments.push({ text: matchedWords.join(' '), top: firstTop, left: firstLeft });
              }
            }
          }
        }
      }
    }
    node = walker.nextNode();
  }

  // Also check form textareas/inputs or labeled diagrams strictly inside the selection
  rootEl.querySelectorAll<HTMLTextAreaElement | HTMLInputElement>('textarea, input[type="text"]').forEach((field) => {
    if (field.closest('.floating-ai-panel, .screen-crop-overlay')) return;
    const val = field.value.trim();
    if (!val) return;
    const r = field.getBoundingClientRect();
    if (rectIntersects(r)) {
      fragments.push({ text: val, top: r.top, left: r.left });
    }
  });

  if (fragments.length === 0) return '';

  const isUrduSample = containsUrduScript(fragments.map((f) => f.text).join(' '));
  fragments.sort((a, b) => {
    if (Math.abs(a.top - b.top) > 10) return a.top - b.top;
    return isUrduSample ? b.left - a.left : a.left - b.left;
  });

  const lines: string[] = [];
  let curLine: string[] = [];
  let lastTop = fragments[0].top;
  for (const frag of fragments) {
    if (Math.abs(frag.top - lastTop) > 12) {
      if (curLine.length) lines.push(curLine.join(' '));
      curLine = [frag.text];
      lastTop = frag.top;
    } else {
      curLine.push(frag.text);
    }
  }
  if (curLine.length) lines.push(curLine.join(' '));
  return lines.join('\n').trim().slice(0, 1400);
}

function startScreenAreaCropSelection(): void {
  const vw = window.innerWidth || 360;
  const vh = window.innerHeight || 640;
  const w = Math.round(Math.min(Math.max(vw * 0.78, 220), vw - 32));
  const h = Math.round(Math.min(Math.max(vh * 0.28, 130), vh - 160));
  const x = Math.round((vw - w) / 2);
  const y = Math.round(Math.max(72, (vh - h) / 2 - 24));
  state.screenCrop = { active: true, x, y, w, h };
  state.navDrawerOpen = false;
  renderApp();
}

function renderScreenCropOverlayHtml(): string {
  if (!state.screenCrop.active) return '';
  const { x, y, w, h } = state.screenCrop;
  const vw = window.innerWidth || 360;
  const vh = window.innerHeight || 640;
  const rightX = Math.min(vw, x + w);
  const bottomY = Math.min(vh, y + h);

  return `
    <div class="screen-crop-overlay no-print" id="screenCropOverlay" role="dialog" aria-modal="true" aria-label="${ui('Select Screen Area for AI Tutor', 'AI ट्यूटर के लिए स्क्रीन क्षेत्र चुनें')}">
      <div class="screen-crop-shade" data-crop-shade="top" style="left:0;top:0;width:100vw;height:${Math.max(0, y)}px;"></div>
      <div class="screen-crop-shade" data-crop-shade="bottom" style="left:0;top:${bottomY}px;width:100vw;height:${Math.max(0, vh - bottomY)}px;"></div>
      <div class="screen-crop-shade" data-crop-shade="left" style="left:0;top:${y}px;width:${Math.max(0, x)}px;height:${Math.max(0, h)}px;"></div>
      <div class="screen-crop-shade" data-crop-shade="right" style="left:${rightX}px;top:${y}px;width:${Math.max(0, vw - rightX)}px;height:${Math.max(0, h)}px;"></div>

      <div class="screen-crop-hint" id="screenCropHint">
        ✂️ ${ui('Drag box or handles to frame text', 'टेक्स्ट चुनने के लिए बॉक्स या कोने खींचें')} · <span id="screenCropDims">${Math.round(w)} × ${Math.round(h)} px</span>
      </div>

      <div class="screen-crop-box" id="screenCropBox" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;">
        <div class="screen-crop-grid-h1"></div>
        <div class="screen-crop-grid-h2"></div>
        <div class="screen-crop-grid-v1"></div>
        <div class="screen-crop-grid-v2"></div>
        <div class="screen-crop-handle" data-handle="nw" aria-label="Resize top-left"></div>
        <div class="screen-crop-handle" data-handle="ne" aria-label="Resize top-right"></div>
        <div class="screen-crop-handle" data-handle="sw" aria-label="Resize bottom-left"></div>
        <div class="screen-crop-handle" data-handle="se" aria-label="Resize bottom-right"></div>
        <div class="screen-crop-handle" data-handle="n" aria-label="Resize top"></div>
        <div class="screen-crop-handle" data-handle="s" aria-label="Resize bottom"></div>
        <div class="screen-crop-handle" data-handle="w" aria-label="Resize left"></div>
        <div class="screen-crop-handle" data-handle="e" aria-label="Resize right"></div>
      </div>

      <div class="screen-crop-toolbar">
        <button type="button" class="btn btn-sm" id="btnScreenCropCancel">${ui('Cancel', 'रद्द करें')}</button>
        <button type="button" class="btn btn-primary btn-sm" id="btnScreenCropConfirm">✓ ${ui('Ask AI About Selection', 'चयनित भाग AI से पूछें')}</button>
      </div>
    </div>
  `;
}

function renderNavDrawerHtml(): string {
  const studentDisplay = getDisplayStudentName();
  const unreadNotices = getUnreadNoticesCount();
  const visibleBookmarks = state.bookmarks.filter((bm) => isSubjectEnabled(bm.subjectId));
  const themeMeta = getQuickThemeToggleMeta();
  const mediumText = state.settings.studyMedium === 'en' ? `Target ${state.settings.targetBoardScore || 90}%+ · English Medium` : `लक्ष्य ${state.settings.targetBoardScore || 90}%+ · हिंदी माध्यम`;

  return `
    <div class="nav-drawer-backdrop ${state.navDrawerOpen ? 'open' : ''} no-print" id="navDrawerBackdrop" aria-hidden="${state.navDrawerOpen ? 'false' : 'true'}">
      <aside class="nav-drawer-panel" role="dialog" aria-label="${ui('Navigation Menu', 'नेविगेशन मेन्यू')}">
        <div class="nav-drawer-head">
          <button type="button" class="nav-drawer-profile nav-drawer-profile-btn" id="btnNavDrawerProfileCard" aria-label="${ui('Open Student Profile', 'विद्यार्थी प्रोफ़ाइल खोलें')}">
            ${renderStudentAvatarSvg(state.settings.studentAvatar || 'scholar', 'sm')}
            <div style="min-width:0;flex:1;text-align:left;">
              <div class="nav-drawer-name">${esc(studentDisplay)}</div>
              <div class="nav-drawer-meta">${esc(mediumText)}</div>
            </div>
            <span class="nav-drawer-profile-edit">›</span>
          </button>
          <button type="button" class="btn btn-sm" id="btnCloseNavDrawer" aria-label="${ui('Close Menu', 'मेन्यू बंद करें')}">✕</button>
        </div>

        <div class="nav-drawer-body">
          <div class="nav-drawer-section-label">${ui('Account & Study Tools', 'खाता एवं अध्ययन उपकरण')}</div>

          <button type="button" class="nav-drawer-item" id="btnNavDrawerProfile">
            <span class="nav-drawer-item-left">
              <span class="nav-drawer-ico">👤</span>
              <span>${ui('Student Profile', 'प्रोफ़ाइल')}</span>
            </span>
            <span class="nav-drawer-item-meta">${state.settings.targetBoardScore || 90}%+ →</span>
          </button>

          <button type="button" class="nav-drawer-item" id="btnNavDrawerNotices">
            <span class="nav-drawer-item-left">
              <span class="nav-drawer-ico">🔔</span>
              <span>${ui('Notices & Feature Updates', 'सूचनाएँ व सिस्टम अपडेट')}</span>
            </span>
            <span class="nav-drawer-item-meta ${unreadNotices > 0 ? 'alert' : ''}">
              ${unreadNotices > 0 ? `${unreadNotices} ${ui('new', 'नई')}` : ui('Updates', 'अपडेट')}
            </span>
          </button>

          <div class="nav-drawer-row-toggle">
            <button type="button" id="btnNavDrawerOpenTutor" style="display:flex;align-items:center;gap:10px;background:none;border:none;color:inherit;font:inherit;font-size:13.4px;font-weight:700;cursor:pointer;padding:0;text-align:left;flex:1;min-width:0;">
              <span class="nav-drawer-ico">🤖</span>
              <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${ui('Floating AI Tutor', 'फ़्लोटिंग AI ट्यूटर')}</span>
            </button>
            <label class="toggle-switch" title="${ui('Enable Floating AI Tutor Bubble', 'फ़्लोटिंग AI ट्यूटर चालू/बंद करें')}">
              <input type="checkbox" id="switchNavDrawerFloatingAi" ${state.settings.floatingAiBubbleEnabled || state.floatingAiOpen ? 'checked' : ''} />
              <span class="toggle-slider"></span>
            </label>
          </div>

          <button type="button" class="nav-drawer-item" id="btnNavDrawerFormulaSheet">
            <span class="nav-drawer-item-left">
              <span class="nav-drawer-ico">📐</span>
              <span>${ui('All-Formula Pocket Sheet', 'ऑल-फ़ॉर्मूला पॉकेट शीट')}</span>
            </span>
            <span class="nav-drawer-item-meta">1-Page</span>
          </button>

          <button type="button" class="nav-drawer-item" id="btnNavDrawerToggleBookmarks" aria-expanded="${state.navDrawerBookmarksOpen ? 'true' : 'false'}">
            <span class="nav-drawer-item-left">
              <span class="nav-drawer-ico">★</span>
              <span>${ui('Saved Bookmarks', 'सहेजे गए बुकमार्क')}</span>
            </span>
            <span class="nav-drawer-item-meta">${visibleBookmarks.length} ${state.navDrawerBookmarksOpen ? '▴' : '▾'}</span>
          </button>

          ${
            state.navDrawerBookmarksOpen
              ? `<div class="nav-drawer-bookmarks">
                  ${
                    visibleBookmarks.length === 0
                      ? `<div style="padding:8px;font-size:11.8px;color:var(--muted);">${ui('No bookmarked chapters yet. Tap ☆ Bookmark inside any NCERT chapter to save it here.', 'अभी कोई बुकमार्क नहीं है। किसी भी NCERT अध्याय में ☆ बुकमार्क दबाकर यहाँ सहेजें।')}</div>`
                      : visibleBookmarks
                          .map(
                            (bm) => `
                              <button type="button" class="nav-drawer-bm-btn" data-nav-bm-sub="${esc(bm.subjectId)}" data-nav-bm-ch="${bm.chapterId}">
                                <span style="font-weight:700;">Ch ${bm.chapterId}. ${esc(bm.chapterTitle)}</span>
                                <span class="nav-drawer-bm-sub">${esc(bm.subjectHindi)}</span>
                              </button>
                            `,
                          )
                          .join('')
                  }
                </div>`
              : ''
          }

          <div class="nav-drawer-section-label">${ui('Preferences', 'प्राथमिकताएँ')}</div>

          <button type="button" class="nav-drawer-item" id="btnNavDrawerThemeCycle">
            <span class="nav-drawer-item-left">
              <span class="nav-drawer-ico">${themeMeta.icon}</span>
              <span>${ui('Reading Theme', 'रीडिंग थीम')}</span>
            </span>
            <span class="nav-drawer-item-meta">${esc(state.settings.themeMode)}</span>
          </button>

          <button type="button" class="nav-drawer-item" id="btnNavDrawerSettings">
            <span class="nav-drawer-item-left">
              <span class="nav-drawer-ico">⚙</span>
              <span>${ui('Settings', 'सेटिंग्स')}</span>
            </span>
            <span class="nav-drawer-item-meta">→</span>
          </button>
        </div>

        <div class="nav-drawer-footer">
          <span>${ui('BSEB Class 12 Offline Studio', 'BSEB कक्षा 12 ऑफ़लाइन स्टूडियो')}</span>
          <span>${esc(state.appVersion.versionName ? `v${state.appVersion.versionName.replace(/^[vV]/, '')}` : '2027')}</span>
        </div>
      </aside>
    </div>
  `;
}

function renderFloatingAiTutorHtml(): string {
  if (!state.floatingAiOpen || state.screenCrop.active) return '';
  const opacitySteps = [1, 0.88, 0.75];
  const curOpacity = opacitySteps[state.floatingAiOpacityIdx % opacitySteps.length] ?? 1;
  const posStyle = state.floatingAiPos
    ? `left:${Math.round(state.floatingAiPos.x)}px;top:${Math.round(state.floatingAiPos.y)}px;right:auto;bottom:auto;`
    : '';
  const sizeStyle = state.floatingAiSize
    ? `width:${Math.round(state.floatingAiSize.w)}px;height:${Math.round(state.floatingAiSize.h)}px;max-height:84vh;`
    : '';
  if (state.floatingAiMinimized) {
    return `
      <button type="button" class="floating-ai-bubble no-print" id="floatingAiBubble" style="${posStyle}" aria-label="${ui('Open Floating AI Explainer', 'फ़्लोटिंग AI ट्यूटर खोलें')}" title="${ui('Aasan Bhasha Tutor (Drag or Tap)', 'आसान भाषा ट्यूटर (खींचें या टैप करें)')}">
        🤖
      </button>
    `;
  }
  const engineBadge =
    state.aiModelState === 'SMALL_MODEL_ACTIVE'
      ? ui('Ready · Offline Active', 'तैयार · ऑफ़लाइन सक्रिय')
      : ui('Instant Offline NCERT Simplifier', 'तुरंत ऑफ़लाइन NCERT सिम्प्लिफ़ायर');
  const isInputUrdu = containsUrduScript(state.floatingAiInput);
  const isOutUrdu = containsUrduScript(state.floatingAiOutput);
  const isReadingTutor = state.ttsPlaying && state.ttsActiveSource === 'floating_ai';
  const speedLbl = state.settings.ttsSpeechRate === 1 ? '1.0x' : `${state.settings.ttsSpeechRate}x`;

  return `
    <section class="floating-ai-panel no-print" id="floatingAiPanel" style="${posStyle}${sizeStyle}opacity:${curOpacity};" role="dialog" aria-label="${ui('Floating AI Explainer', 'फ़्लोटिंग AI एक्सप्लेनर')}">
      <div class="floating-ai-head" id="floatingAiDragHead">
        <div class="floating-ai-title-wrap">
          <div class="floating-ai-title">🤖 ${ui('Aasan Bhasha AI Tutor', 'आसान भाषा AI ट्यूटर')}</div>
          <div class="floating-ai-sub">${esc(engineBadge)}</div>
        </div>
        <div class="floating-ai-head-btns">
          <button type="button" class="floating-ai-head-btn" id="btnFloatingAiOpacity" title="${ui(`Window Opacity (${Math.round(curOpacity * 100)}%)`, `पारदर्शिता (${Math.round(curOpacity * 100)}%)`)}">◐</button>
          <button type="button" class="floating-ai-head-btn" id="btnFloatingAiMin" title="${ui('Minimize to bubble', 'बबल में छोटा करें')}">—</button>
          <button type="button" class="floating-ai-head-btn" id="btnFloatingAiClose" title="${ui('Close', 'बंद करें')}">✕</button>
        </div>
      </div>
      <div class="floating-ai-body" style="flex:1 1 auto;min-height:0;">
        <input type="file" id="floatingAiWebOcrInput" accept="image/*" capture="environment" style="display:none;" />
        <button type="button" class="btn btn-primary btn-sm floating-ai-select-area-btn" id="btnFloatingAiSelectArea">
          ✂️ ${ui('Select Screen Area', 'स्क्रीन क्षेत्र चुनें (Crop & Ask)')}
        </button>
        <textarea class="floating-ai-input ${isInputUrdu ? 'rtl-urdu' : ''}" id="floatingAiInput" ${isInputUrdu ? 'dir="rtl" lang="ur"' : ''} placeholder="${ui(
          'Crop any area with ✂️ Select Screen Area, scan via 📷 OCR, or type a question...',
          '✂️ स्क्रीन क्षेत्र चुनें, 📷 OCR Scan करें या कोई सूत्र/प्रश्न लिखें...',
        )}">${esc(state.floatingAiInput)}</textarea>
        <div class="floating-ai-actions">
          <div class="floating-ai-capture-row">
            <button type="button" class="btn btn-sm" id="btnFloatingAiOcr">📷 ${ui('OCR (HI/EN/UR)', 'OCR स्कैन')}</button>
            <button type="button" class="btn btn-sm" id="btnFloatingAiGrab">📋 ${ui('Grab Text', 'टेक्स्ट लें')}</button>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btnFloatingAiExplain" ${state.floatingAiBusy ? 'disabled' : ''}>
            ${state.floatingAiBusy ? `⏳ ${ui('Explaining...', 'समझा रहा है...')}` : `💡 ${ui('Aasan Bhasha Mein Samjhao', 'आसान भाषा में समझाओ')}`}
          </button>
          <div class="floating-ai-capture-row">
            <button type="button" class="btn btn-sm" id="btnFloatingAiListen">${isReadingTutor ? `⏹ ${ui('Stop Audio', 'रोकें')}` : `🔊 ${ui('Listen / सुनें', 'सुनें')}`}</button>
            <button type="button" class="btn btn-sm" id="btnFloatingAiSpeed">⚡ ${speedLbl}</button>
          </div>
        </div>
        ${state.floatingAiStatus ? `<div class="floating-ai-status">${esc(state.floatingAiStatus)}</div>` : ''}
        ${
          state.floatingAiOutput
            ? `<div class="floating-ai-output ${isOutUrdu ? 'rtl-urdu' : ''}" ${isOutUrdu ? 'dir="rtl" lang="ur"' : ''}>${esc(state.floatingAiOutput)}</div>`
            : `<div class="floating-ai-output" style="color:var(--muted);">${esc(
                ui(
                  'Tip: Tap ✂️ Select Screen Area to crop any formula, diagram label, or question right on screen and get an instant Aasan Bhasha explanation.',
                  'टिप: स्क्रीन पर किसी भी सूत्र या प्रश्न को चुनने के लिए ✂️ स्क्रीन क्षेत्र चुनें दबाएँ और तुरंत आसान भाषा में समझें।',
                ),
              )}</div>`
        }
      </div>
      <div class="floating-ai-footer">
        <span>${ui('Drag header · ↘ resize', 'हेडर से मूव · ↘ आकार')} (${Math.round(curOpacity * 100)}%)</span>
        <span class="floating-ai-resize-handle" id="floatingAiResizeHandle" title="${ui('Drag to resize', 'आकार बदलने के लिए खींचें')}">↘</span>
      </div>
    </section>
  `;
}

function renderSnapFlashcardModalHtml(): string {
  if (!state.snapFlashcardModalOpen) return '';
  const visibleSubs = getVisibleSubjects();
  const activeSub = visibleSubs.find((s) => s.id === state.snapFlashcardSubjectId) || visibleSubs[0];
  const chList = activeSub?.chapterSummaries || [];
  const isUrduFront = containsUrduScript(state.snapFlashcardFront) || state.snapFlashcardSubjectId === 'urdu';
  const isUrduBack = containsUrduScript(state.snapFlashcardBack) || state.snapFlashcardSubjectId === 'urdu';
  const savedForSub = state.customFlashcards.filter((c) => c.subjectId === (activeSub?.id || state.snapFlashcardSubjectId));

  return `
    <div class="modal-backdrop no-print" id="snapFlashcardBackdrop">
      <div class="modal-panel" style="max-width:540px;">
        <div class="modal-head">
          <div style="font-weight:800;font-size:14.2px;">📷 ${ui('Snap-to-Flashcard (Personal Note Scanner)', 'स्नैप-टू-फ्लैशकार्ड (पर्सनल नोट स्कैनर)')}</div>
          <button type="button" class="btn btn-sm" id="btnCloseSnapFlashcard">✕</button>
        </div>
        <div class="modal-body" style="padding:12px 14px;display:flex;flex-direction:column;gap:9px;">
          <input type="file" id="snapFlashcardWebOcrInput" accept="image/*" capture="environment" style="display:none;" />
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <select id="snapFcSubjectSelect" class="form-select" style="padding:7px 8px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-card);color:var(--text-primary);font-size:12px;font-weight:700;">
              ${visibleSubs.map((s) => `<option value="${esc(s.id)}" ${s.id === (activeSub?.id || '') ? 'selected' : ''}>${esc(formatSubjectOptionLabel(s))}</option>`).join('')}
            </select>
            <select id="snapFcChapterSelect" class="form-select" style="padding:7px 8px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-card);color:var(--text-primary);font-size:12px;font-weight:700;">
              ${chList.map((c) => `<option value="${c.id}" ${c.id === state.snapFlashcardChapterId ? 'selected' : ''}>Ch ${c.id}. ${esc((state.settings.studyMedium === 'en' ? c.titleEnglish || c.titleHindi : c.titleHindi).slice(0, 34))}</option>`).join('')}
            </select>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btnSnapFcScanOcr">📷 ${ui('Scan Class Note Photo (Hindi · English · Urdu OCR)', 'नोट की फ़ोटो स्कैन करें (हिंदी · English · उर्दू OCR)')}</button>
          ${state.snapFlashcardStatus ? `<div style="font-size:11.4px;font-weight:700;color:var(--brand);">${esc(state.snapFlashcardStatus)}</div>` : ''}
          <div>
            <label style="font-size:11.4px;font-weight:800;color:var(--muted);display:block;margin-bottom:3px;">${ui('Front (Question / Formula Heading)', 'सामने (प्रश्न / सूत्र शीर्षक)')}</label>
            <textarea id="snapFcFrontInput" class="snap-fc-textarea ${isUrduFront ? 'rtl-urdu' : ''}" ${isUrduFront ? 'dir="rtl" lang="ur"' : ''} style="min-height:54px;" placeholder="${ui('e.g., State Gauss Theorem / Ohm Law...', 'जैसे: गॉस प्रमेय का सूत्र और मात्रक...')}">${esc(state.snapFlashcardFront)}</textarea>
          </div>
          <div>
            <label style="font-size:11.4px;font-weight:800;color:var(--muted);display:block;margin-bottom:3px;">${ui('Back (OCR Scanned Answer / Key Note)', 'पीछे (OCR स्कैन किया उत्तर / नोट)')}</label>
            <textarea id="snapFcBackInput" class="snap-fc-textarea ${isUrduBack ? 'rtl-urdu' : ''}" ${isUrduBack ? 'dir="rtl" lang="ur"' : ''} placeholder="${ui('Scanned OCR text appears here — edit freely before saving...', 'OCR से स्कैन किया टेक्स्ट यहाँ आएगा — सहेजने से पहले संपादित कर सकते हैं...')}">${esc(state.snapFlashcardBack)}</textarea>
          </div>
          <div style="display:flex;gap:8px;justify-content:flex-end;">
            <button type="button" class="btn btn-sm" id="btnCancelSnapFlashcard">${ui('Close', 'बंद करें')}</button>
            <button type="button" class="btn btn-ok btn-sm" id="btnSaveSnapFlashcard">💾 ${ui('Save Personal Flashcard', 'पर्सनल फ्लैशकार्ड सहेजें')}</button>
          </div>
          ${
            savedForSub.length > 0
              ? `<div style="border-top:1px solid var(--border-subtle);padding-top:8px;">
                  <div style="font-size:11.4px;font-weight:800;color:var(--brand-dark);margin-bottom:5px;">📚 ${ui(`My Snap Flashcards (${savedForSub.length})`, `मेरे स्नैप फ्लैशकार्ड (${savedForSub.length})`)}</div>
                  <div style="max-height:140px;overflow-y:auto;display:flex;flex-direction:column;gap:5px;">
                    ${savedForSub
                      .slice(0, 12)
                      .map(
                        (c) => `
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-elevated);">
                          <div style="min-width:0;flex:1;" ${c.isUrdu ? 'dir="rtl" lang="ur"' : ''}>
                            <div style="font-size:11.6px;font-weight:800;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Ch ${c.chapterId} · ${esc(c.front)}</div>
                            <div style="font-size:10.8px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.back)}</div>
                          </div>
                          <button type="button" class="btn btn-sm settings-danger-btn" data-delete-snap-card="${esc(c.id)}">🗑</button>
                        </div>`,
                      )
                      .join('')}
                  </div>
                </div>`
              : ''
          }
        </div>
      </div>
    </div>
  `;
}

interface FormulaPocketSection {
  chapterId: number;
  title: string;
  unitId: string;
  unitLabel: string;
  formulas: string[];
  diagramCaption?: string;
}

function buildFormulaPocketSections(subject: SubjectFull, unitIdFilter: string, useEn: boolean): FormulaPocketSection[] {
  const formulaPattern = /[=∝∫∑√±^²³λΩμπεΔΦ×÷]|SI|मात्रक|unit|constant|नियतांक|सूत्र|formula|law|नियम|equation|समीकरण|reaction|अभिक्रिया|→|⇌|pH|mol|Hz|N·m|J\/|V\/|C²|m\/s|kg/i;
  const chapters = unitIdFilter && unitIdFilter !== 'all'
    ? subject.chapters.filter((c) => c.unitId === unitIdFilter)
    : subject.chapters;

  return chapters.map((ch) => {
    const facts = useEn && ch.importantFactsEn?.length ? ch.importantFactsEn : ch.importantFacts || [];
    const keyGroups = useEn && ch.keyPointGroupsEn?.length ? ch.keyPointGroupsEn : ch.keyPointGroups || [];
    const pool: string[] = [];
    facts.forEach((f) => {
      const s = String(f || '').trim();
      if (s) pool.push(s);
    });
    keyGroups.forEach((g) => {
      (g.points || []).forEach((pt) => {
        const s = String(pt || '').trim();
        if (s && formulaPattern.test(s)) pool.push(`${g.heading}: ${s}`);
      });
    });
    if (!useEn && Array.isArray(ch.definitions)) {
      ch.definitions.slice(0, 4).forEach((d) => {
        if (d?.term && d?.definition && formulaPattern.test(`${d.term} ${d.definition}`)) {
          pool.push(`${d.term}: ${d.definition}`);
        }
      });
    }
    const prioritized = [
      ...pool.filter((x) => formulaPattern.test(x)),
      ...pool.filter((x) => !formulaPattern.test(x)),
    ];
    const unique: string[] = [];
    const seen = new Set<string>();
    for (const item of prioritized) {
      const k = item.toLowerCase().slice(0, 48);
      if (!seen.has(k)) {
        seen.add(k);
        unique.push(item);
      }
      if (unique.length >= 6) break;
    }
    return {
      chapterId: ch.id,
      title: useEn ? ch.titleEnglish || ch.titleHindi : ch.titleHindi,
      unitId: ch.unitId,
      unitLabel: useEn && ch.unitLabelEn ? ch.unitLabelEn : ch.unitLabel,
      formulas: unique,
      diagramCaption: ch.diagram?.title ? (useEn && ch.diagram.titleEn ? ch.diagram.titleEn : ch.diagram.title) : undefined,
    };
  }).filter((s) => s.formulas.length > 0 || Boolean(s.diagramCaption));
}

function buildFormulaPocketA4PrintHtml(
  subjectTitle: string,
  unitLabel: string,
  curatedEntries: FormulaPocketEntry[],
  sections: FormulaPocketSection[],
  isUrdu: boolean,
  useEn: boolean,
): string {
  const curatedCardsHtml = curatedEntries
    .map(
      (item) => `
      <div class="fp-card">
        <div class="fp-head"><span>${esc(useEn ? item.nameEn : item.nameHi)}</span><span class="fp-tag">${esc(item.chapterTag)}</span></div>
        <div class="fp-eq"><strong>${item.lhsHtml}</strong> <span class="fp-op">${esc(item.op)}</span> <span>${item.rhsHtml}</span></div>
        <div class="fp-si"><strong>SI / Key:</strong> ${escMath(item.siUnit)}</div>
        <div class="fp-tip"><strong>VVI Tip:</strong> ${escMath(useEn ? item.vviTipEn : item.vviTipHi)}</div>
      </div>`,
    )
    .join('');

  const chapterCardsHtml = sections
    .slice(0, curatedEntries.length ? 8 : 16)
    .map(
      (s) => `
      <div class="fp-card">
        <div class="fp-head"><span>Ch ${s.chapterId}. ${esc(s.title)}</span></div>
        <ul>${s.formulas.slice(0, curatedEntries.length ? 4 : 6).map((f) => `<li>${escMath(f)}</li>`).join('')}</ul>
        ${s.diagramCaption ? `<div class="fp-diag">🔬 Diagram: ${esc(s.diagramCaption)}</div>` : ''}
      </div>`,
    )
    .join('');

  return `<!DOCTYPE html><html lang="${isUrdu ? 'ur' : useEn ? 'en' : 'hi'}"><head><meta charset="utf-8" />
    <title>${esc(subjectTitle)} — 1-Page Exam-Day Formula Pocket Sheet</title>
    <style>
      @page { size: A4 portrait; margin: 6.5mm; }
      * { box-sizing: border-box; }
      body { margin: 0; padding: 5mm; background: #FFFFFF !important; color: #0F172A !important; font-family: ${isUrdu ? "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif" : "'Noto Sans Devanagari', 'Segoe UI', Arial, sans-serif"}; font-size: ${isUrdu ? '12.5pt' : '8.6pt'}; line-height: ${isUrdu ? '2.05' : '1.3'}; }
      .fp-banner { border-bottom: 2px solid #0F4C5C; padding-bottom: 4px; margin-bottom: 6px; display: flex; justify-content: space-between; align-items: baseline; direction: ltr; }
      .fp-banner h1 { margin: 0; font-size: 12pt; color: #0F4C5C; }
      .fp-banner span { font-size: 8pt; color: #334155; font-weight: 700; }
      .fp-grid { column-count: ${isUrdu ? '1' : '2'}; column-gap: 7px; ${isUrdu ? 'direction: rtl; text-align: right;' : ''} }
      .fp-card { break-inside: avoid; border: 1px solid #CBD5E1; border-radius: 5px; padding: ${isUrdu ? '10px 12px' : '5px 7px'}; margin-bottom: 6px; background: #FFFFFF; }
      .fp-head { display: flex; justify-content: space-between; align-items: baseline; gap: 4px; font-weight: 800; font-size: ${isUrdu ? '12.5pt' : '8.9pt'}; color: #0F4C5C; border-bottom: 1px solid #E2E8F0; padding-bottom: 2px; margin-bottom: 3px; }
      .fp-tag { font-size: 7.4pt; color: #475569; background: #F1F5F9; padding: 1px 4px; border-radius: 4px; }
      .fp-eq { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 4px; padding: 3px 5px; margin-bottom: 3px; font-size: 9pt; line-height: 1.4; }
      .fp-op { color: #0F4C5C; font-weight: 900; }
      .fp-si { font-size: 7.9pt; color: #334155; margin-bottom: 2px; }
      .fp-tip { font-size: 7.9pt; color: #92400E; background: #FFFBEB; border-left: 2.5px solid #F59E0B; padding: 2px 5px; border-radius: 3px; }
      .math-vec { display: inline-flex; flex-direction: column; align-items: center; justify-content: flex-end; font-style: italic; font-weight: 700; padding: 0 0.08em; line-height: 1; vertical-align: baseline; }
      .math-vec::before { content: "→"; display: block; font-style: normal; font-size: 0.62em; line-height: 0.55; margin-bottom: 0.05em; }
      .math-frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 0.14em; line-height: 1.06; font-size: 0.86em; }
      .math-frac .math-num { border-bottom: 1px solid currentColor; padding: 0 0.18em 0.05em; }
      .math-frac .math-den { padding: 0.05em 0.18em 0; }
      ul { margin: ${isUrdu ? '0 16px 0 0' : '0 0 0 13px'}; padding: 0; }
      li { margin-bottom: 2px; }
      .fp-diag { margin-top: 3px; font-size: 7.9pt; font-weight: 700; color: #0369A1; }
    </style></head><body>
      <div class="fp-banner">
        <h1>📐 ${esc(subjectTitle)} — 1-Page Exam-Day Formula Pocket Sheet</h1>
        <span>${esc(unitLabel)} · BSEB Class 12 (2027)</span>
      </div>
      <div class="fp-grid"${isUrdu ? ' dir="rtl" lang="ur"' : ''}>${curatedCardsHtml}${chapterCardsHtml}</div>
    </body></html>`;
}

interface ChapterTermFlashcard {
  id: string;
  term: string;
  definition: string;
  tag: string;
  isUrdu: boolean;
}

function extractChapterTerminologyCards(
  subjectId: string,
  chapter: ChapterModel,
  useEn: boolean,
): ChapterTermFlashcard[] {
  const isUrdu = subjectId === 'urdu';
  const cards: ChapterTermFlashcard[] = [];
  const seen = new Set<string>();

  const pushCard = (rawTerm: string, rawDef: string, tag: string) => {
    const term = rawTerm.replace(/\s+/g, ' ').replace(/^[\d.\s•\-–—]+/, '').replace(/[:：\-–—]+$/, '').trim();
    const def = rawDef.replace(/\s+/g, ' ').trim();
    if (!term || !def || term.length < 2 || def.length < 4) return;
    if (term.length > 130) return;
    const key = term.toLowerCase().slice(0, 56);
    if (seen.has(key)) return;
    seen.add(key);
    cards.push({
      id: `chfc_${subjectId}_${chapter.id}_${cards.length + 1}`,
      term,
      definition: def.length > 360 ? `${def.slice(0, 357)}…` : def,
      tag,
      isUrdu: isUrdu || containsUrduScript(`${term} ${def}`),
    });
  };

  // 1. Official chapter definitions
  if (Array.isArray(chapter.definitions)) {
    chapter.definitions.forEach((d) => {
      const lbl = d.englishTerm && d.englishTerm !== d.term ? `${d.term} (${d.englishTerm})` : d.term;
      pushCard(lbl, d.definition, isUrdu ? 'اصطلاح و تعریف' : useEn ? 'NCERT Definition' : 'NCERT परिभाषा');
    });
  }

  // 2. Parse bold-colon terminology, formulas & concise table rows directly from chapter notes HTML
  const htmlSrc =
    useEn && chapter.fullNotesHtmlEn && chapter.fullNotesHtmlEn.trim()
      ? chapter.fullNotesHtmlEn
      : chapter.fullNotesHtml || '';
  if (htmlSrc && typeof document !== 'undefined') {
    const host = document.createElement('div');
    host.innerHTML = htmlSrc;

    // Extract <li><b>Term:</b> Definition</li> and <p><strong>Term:</strong> Definition</p>
    host.querySelectorAll('li, p').forEach((node) => {
      if (cards.length >= 26) return;
      if (node.closest('.ncert-examples-sec, .ncert-exercise-sec')) return;
      const bold = node.querySelector('b, strong');
      if (!bold) return;
      const boldTxt = (bold.textContent || '').replace(/\s+/g, ' ').trim();
      const fullTxt = (node.textContent || '').replace(/\s+/g, ' ').trim();
      if (!boldTxt || fullTxt.length <= boldTxt.length + 6) return;
      const idx = fullTxt.indexOf(boldTxt);
      if (idx > 6) return;
      const rest = fullTxt
        .slice(idx + boldTxt.length)
        .replace(/^[\s:：\-–—=→]+/, '')
        .trim();
      if (rest.length >= 8) {
        const isFormula = /[=∑∫λμΩαβγ°√^]|SI|unit|मात्रक|सूत्र/i.test(`${boldTxt} ${rest}`);
        pushCard(
          boldTxt,
          rest,
          isUrdu
            ? 'اہم اصطلاح'
            : isFormula
              ? useEn
                ? 'Formula / Law'
                : 'सूत्र / नियम'
              : useEn
                ? 'Key Term'
                : 'मुख्य शब्दावली',
        );
      }
    });

    // Extract concise 2-3 column comparison/formula table rows
    host.querySelectorAll('table tbody tr').forEach((tr) => {
      if (cards.length >= 28) return;
      const cells = Array.from(tr.querySelectorAll('td')).map((td) => (td.textContent || '').replace(/\s+/g, ' ').trim());
      if (cells.length >= 2 && cells[0] && cells[1] && cells[0].length <= 85) {
        const defVal = cells.slice(1).filter(Boolean).join(' · ');
        pushCard(cells[0], defVal, isUrdu ? 'جدول نکتہ' : useEn ? 'Quick Table Fact' : 'सारणी तथ्य');
      }
    });
  }

  // 3. KeyPointGroups & ImportantFacts fallback
  const groups =
    useEn && chapter.keyPointGroupsEn?.length ? chapter.keyPointGroupsEn : chapter.keyPointGroups || [];
  groups.forEach((g) => {
    (g.points || []).forEach((pt) => {
      if (cards.length >= 28) return;
      const split = pt.match(/^([^:：\-–—]{3,85})[:：\-–—]\s*(.{8,})$/);
      if (split) {
        pushCard(split[1], split[2], g.heading.slice(0, 32));
      }
    });
  });

  const facts =
    useEn && chapter.importantFactsEn?.length ? chapter.importantFactsEn : chapter.importantFacts || [];
  facts.forEach((f, idx) => {
    if (cards.length >= 30) return;
    const split = f.match(/^([^:：\-–—]{3,85})[:：\-–—]\s*(.{8,})$/);
    if (split) {
      pushCard(split[1], split[2], isUrdu ? 'بورڈ VVI نکتہ' : useEn ? 'VVI Exam Fact' : 'बोर्ड VVI तथ्य');
    } else if (cards.length < 10) {
      pushCard(
        isUrdu ? `اہم نکتہ #${idx + 1}` : useEn ? `Key Concept #${idx + 1}` : `मुख्य तथ्य #${idx + 1}`,
        f,
        isUrdu ? 'بورڈ VVI' : 'VVI Recall',
      );
    }
  });

  // 4. Deterministic shuffle if user pressed Shuffle
  if (state.chapterFlashcardsShuffleSeed > 0 && cards.length > 1) {
    let seed = state.chapterFlashcardsShuffleSeed;
    for (let i = cards.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      const tmp = cards[i];
      cards[i] = cards[j];
      cards[j] = tmp;
    }
  }

  return cards.slice(0, 28);
}

function getFilteredChapterFlashcards(): {
  sub: SubjectFull | undefined;
  chapter: ChapterModel | undefined;
  allCards: ChapterTermFlashcard[];
  filteredCards: ChapterTermFlashcard[];
  knownCount: number;
  reviseCount: number;
} {
  const sub = state.subjectCache.get(state.activeSubjectId);
  const chapter = sub?.chapters.find((c) => c.id === state.activeChapterId) || sub?.chapters[0];
  if (!sub || !chapter) {
    return { sub, chapter, allCards: [], filteredCards: [], knownCount: 0, reviseCount: 0 };
  }
  const useEn = useEnglishFor(sub.id);
  const allCards = extractChapterTerminologyCards(sub.id, chapter, useEn);
  let knownCount = 0;
  let reviseCount = 0;
  allCards.forEach((c) => {
    const r = state.chapterFlashcardsSessionRatings[c.id] || state.quickRev.cardMastery[c.id]?.status;
    if (r === 'known') knownCount++;
    else if (r === 'revise') reviseCount++;
  });
  const filteredCards = allCards.filter((c) => {
    if (state.chapterFlashcardsFilter === 'all') return true;
    const r = state.chapterFlashcardsSessionRatings[c.id] || state.quickRev.cardMastery[c.id]?.status;
    if (state.chapterFlashcardsFilter === 'known') return r === 'known';
    return r !== 'known';
  });
  return { sub, chapter, allCards, filteredCards, knownCount, reviseCount };
}

function renderChapterFlashcardsModalHtml(): string {
  if (!state.chapterFlashcardsOpen) return '';
  const { sub, chapter, allCards, filteredCards, knownCount, reviseCount } = getFilteredChapterFlashcards();
  if (!sub || !chapter) return '';
  const isUrdu = sub.id === 'urdu';
  const useEn = useEnglishFor(sub.id);
  const chTitle = isUrdu
    ? chapter.titleHindi
    : useEn
      ? chapter.titleEnglish || chapter.titleHindi
      : chapter.titleHindi;
  const total = filteredCards.length;
  const isComplete = total > 0 && state.chapterFlashcardsIdx >= total;
  const activeCard = !isComplete && total > 0 ? filteredCards[state.chapterFlashcardsIdx] : null;
  const pct = allCards.length > 0 ? Math.round((knownCount / allCards.length) * 100) : 0;

  return `
    <div class="modal-backdrop no-print" id="chapterFlashcardsBackdrop" dir="ltr">
      <div class="modal-panel ch-fc-modal-panel" role="dialog" aria-modal="true" aria-label="${ui('Chapter Terminology Flashcards', 'अध्याय शब्दावली फ्लैशकार्ड')}">
        <div class="modal-head fc-modal-head" dir="ltr">
          <div style="min-width:0;flex:1;">
            <div style="font-weight:900;font-size:14.2px;">🃏 ${ui('Swipeable Terminology Flashcards', 'स्वाइप शब्दावली फ्लैशकार्ड')}</div>
            <div style="font-size:11.6px;color:var(--muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" ${isUrdu ? 'class="urdu-text" dir="rtl" lang="ur"' : ''}>
              ${isUrdu ? `سبق ${chapter.id}: ${esc(chTitle)}` : `Ch ${chapter.id}: ${esc(chTitle)}`}
            </div>
          </div>
          <button type="button" class="btn btn-sm" id="btnCloseChapterFlashcards" aria-label="${ui('Close', 'बंद करें')}">✕</button>
        </div>

        <div class="ch-fc-modal-body">
          <div class="ch-fc-deck-meta">
            <span>${activeCard ? `${ui('Card', 'कार्ड')} <strong>${state.chapterFlashcardsIdx + 1} / ${total}</strong>` : `${allCards.length} ${ui('Terms', 'शब्दावली')}`}</span>
            <span>
              <strong style="color:var(--ok);">✓ ${knownCount}</strong> ·
              <strong style="color:var(--warn);">↻ ${reviseCount}</strong> ·
              <strong>${pct}%</strong>
            </span>
          </div>

          <div class="ch-fc-progress-track" aria-hidden="true">
            <div class="ch-fc-progress-fill" style="width:${pct}%;"></div>
          </div>

          <div class="ch-fc-filter-bar">
            <button type="button" class="ch-fc-filter-btn ${state.chapterFlashcardsFilter === 'all' ? 'active' : ''}" data-ch-fc-filter="all">${ui('All', 'सभी')} (${allCards.length})</button>
            <button type="button" class="ch-fc-filter-btn ${state.chapterFlashcardsFilter === 'revise' ? 'active' : ''}" data-ch-fc-filter="revise">${ui('To Revise', 'दोहराएं')} (${allCards.length - knownCount})</button>
            <button type="button" class="ch-fc-filter-btn ${state.chapterFlashcardsFilter === 'known' ? 'active' : ''}" data-ch-fc-filter="known">${ui('Mastered', 'याद')} (${knownCount})</button>
            <button type="button" class="ch-fc-filter-btn" id="btnChFcShuffle" style="margin-left:auto;">🔀 ${ui('Shuffle', 'शफल')}</button>
          </div>

          ${
            allCards.length === 0
              ? `<div class="ch-fc-done-box">
                   <div style="font-size:28px;margin-bottom:6px;">📘</div>
                   <div style="font-weight:800;font-size:14px;">${ui('No terminology cards found for this chapter yet.', 'इस अध्याय के लिए शब्दावली कार्ड उपलब्ध नहीं हैं।')}</div>
                 </div>`
              : total === 0
                ? `<div class="ch-fc-done-box">
                     <div style="font-size:28px;margin-bottom:6px;">✨</div>
                     <div style="font-weight:800;font-size:14.5px;margin-bottom:6px;">${ui('No cards in this filter!', 'इस फ़िल्टर में कोई कार्ड नहीं है!')}</div>
                     <button type="button" class="btn btn-primary btn-sm" data-ch-fc-filter="all">${ui('Show All Chapter Terms', 'सभी शब्दावली दिखाएं')}</button>
                   </div>`
                : isComplete
                  ? `<div class="ch-fc-done-box">
                       <div style="font-size:34px;margin-bottom:6px;">🎉</div>
                       <div style="font-weight:900;font-size:16px;color:var(--ok);margin-bottom:6px;">${ui('Chapter Terminology Round Complete!', 'अध्याय शब्दावली रिवीज़न पूर्ण!')}</div>
                       <div style="font-size:12.6px;color:var(--muted);margin-bottom:14px;">
                         ${ui('Mastered', 'याद')}: <strong>${knownCount}/${allCards.length}</strong> (${pct}%) · ${ui('Revise Again', 'फिर दोहराएं')}: <strong>${reviseCount}</strong>
                       </div>
                       <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
                         ${allCards.length - knownCount > 0 ? `<button type="button" class="btn btn-primary btn-sm" id="btnChFcPracticeMissed">↻ ${ui('Practice Unmastered', 'बाकी दोहराएं')} (${allCards.length - knownCount})</button>` : ''}
                         <button type="button" class="btn btn-sm" id="btnChFcRestartAll">↺ ${ui('Review All Again', 'सभी फिर से देखें')}</button>
                       </div>
                     </div>`
                  : activeCard
                    ? `
                      <div class="fc-swipe-gesture-hint" aria-hidden="true">
                        <span class="hint-left">← ${ui('Swipe Left: Revise', 'बाएँ स्वाइप: दोहराएं')}</span>
                        <span>${ui('Tap Card: Flip', 'टैप: पलटें')}</span>
                        <span class="hint-right">${ui('Swipe Right: Mastered', 'दाएँ स्वाइप: याद')} →</span>
                      </div>
                      <div class="ch-fc-stage">
                        <div class="fc-swipe-wrap">
                          <div class="fc-swipe-card-shell" id="chFcSwipeShell" data-ch-fc-id="${esc(activeCard.id)}">
                            <div class="fc-swipe-stamp stamp-right">✓ ${ui('Mastered', 'याद')}</div>
                            <div class="fc-swipe-stamp stamp-left">↻ ${ui('Revise', 'दोहराएं')}</div>
                            <div class="fc-scene ${activeCard.isUrdu ? 'rtl-urdu urdu-text' : ''}" ${activeCard.isUrdu ? 'dir="rtl" lang="ur"' : ''}>
                              <div class="fc-card ${state.chapterFlashcardsFlipped ? 'flipped' : ''}" id="chFcFlipCard">
                                <div class="fc-face fc-front">
                                  <div class="fc-tag">${esc(activeCard.tag)}</div>
                                  <div class="fc-body">${escMath(activeCard.term)}</div>
                                  <div class="fc-hint"><span>${activeCard.isUrdu ? 'تعریف دیکھنے کے لیے ٹیپ کریں' : ui('Tap to reveal definition / formula', 'परिभाषा / सूत्र देखने के लिए टैप करें')}</span><span>↻</span></div>
                                </div>
                                <div class="fc-face fc-back">
                                  <div class="fc-tag">${activeCard.isUrdu ? 'تعریف / اہم وضاحت' : ui('NCERT Definition / Key', 'NCERT परिभाषा / मुख्य उत्तर')}</div>
                                  <div class="fc-body">${escMath(activeCard.definition)}</div>
                                  <div class="fc-hint"><span>${activeCard.isUrdu ? 'دائیں سوائپ: یاد · بائیں سوائپ: دوبارہ' : ui('Swipe right if known · left to revise', 'याद हो तो दाएँ · दोहराने हेतु बाएँ स्वाइप')}</span><span>✓</span></div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div class="ch-fc-controls fc-modal-controls" dir="ltr">
                        <button type="button" class="ch-fc-action-btn revise" id="btnChFcMarkRevise">↻ ${ui('Revise', 'दोहराएं')}</button>
                        <button type="button" class="ch-fc-action-btn flip" id="btnChFcFlip">🔄 ${ui('Flip', 'पलटें')}</button>
                        <button type="button" class="ch-fc-action-btn known" id="btnChFcMarkKnown">✓ ${ui('Mastered', 'याद है')}</button>
                      </div>
                    `
                    : ''
          }
        </div>
      </div>
    </div>
  `;
}

function getActiveFormulaSheetData(): {
  subjectId: string;
  useEn: boolean;
  isUrdu: boolean;
  units: Array<{ id: string; label: string }>;
  curated: FormulaPocketEntry[];
  chapterSections: FormulaPocketSection[];
} {
  const visibleSubs = getVisibleSubjects();
  const activeSubId = state.formulaSheetSubjectId || 'physics';
  const fullSub = state.subjectCache.get(activeSubId);
  const isUrdu = activeSubId === 'urdu';
  const useEn = useEnglishFor(activeSubId);
  const curatedAll = CURATED_FORMULA_BANK[activeSubId] || [];

  const unitMap = new Map<string, string>();
  if (curatedAll.length) {
    curatedAll.forEach((item) => {
      if (!unitMap.has(item.unitId)) {
        unitMap.set(item.unitId, useEn ? item.unitLabelEn : item.unitLabelHi);
      }
    });
  } else {
    const summary = visibleSubs.find((s) => s.id === activeSubId);
    (fullSub?.chapters || []).forEach((ch) => {
      if (!unitMap.has(ch.unitId)) unitMap.set(ch.unitId, useEn && ch.unitLabelEn ? ch.unitLabelEn : ch.unitLabel);
    });
    if (unitMap.size === 0 && summary) {
      summary.units.forEach((u) => {
        unitMap.set(u.id, useEn ? u.titleEnglish : u.titleHindi);
      });
    }
  }

  const unitFilter = state.formulaSheetUnitId === 'all' || unitMap.has(state.formulaSheetUnitId)
    ? state.formulaSheetUnitId
    : 'all';

  const curated = unitFilter === 'all'
    ? curatedAll
    : curatedAll.filter((item) => item.unitId === unitFilter);

  const chapterSections = fullSub
    ? buildFormulaPocketSections(
        fullSub,
        curatedAll.length ? 'all' : unitFilter,
        useEn,
      )
    : [];

  return {
    subjectId: activeSubId,
    useEn,
    isUrdu,
    units: Array.from(unitMap.entries()).map(([id, label]) => ({ id, label })),
    curated,
    chapterSections,
  };
}

function renderFormulaPocketSheetModalHtml(): string {
  if (!state.formulaSheetModalOpen) return '';
  const { subjectId, useEn, isUrdu, units, curated, chapterSections } = getActiveFormulaSheetData();
  const isReadingFormulas = state.ttsPlaying && state.ttsActiveSource === 'formula_sheet';
  const hideRhs = state.formulaSheetHideRhs;

  const totalRecallable =
    curated.length +
    chapterSections.slice(0, curated.length ? 6 : 16).reduce((acc, s) => acc + s.formulas.length, 0);
  const revealedCount = Object.values(state.formulaSheetRevealed).filter(Boolean).length;

  const renderRecallableRow = (key: string, lhsHtml: string, op: string, rhsHtml: string) => {
    const isRevealed = !hideRhs || Boolean(state.formulaSheetRevealed[key]);
    if (!hideRhs) {
      return `
        <div class="fp-formula-row">
          <span class="fp-lhs">${lhsHtml}</span>
          <span class="fp-op">${esc(op)}</span>
          <span class="fp-rhs">${rhsHtml}</span>
        </div>`;
    }
    return `
      <button type="button" class="fp-formula-row recall-clickable ${isRevealed ? 'recall-revealed' : ''}" data-fp-reveal-id="${esc(key)}" aria-pressed="${isRevealed ? 'true' : 'false'}">
        <span class="fp-lhs">${lhsHtml}</span>
        <span class="fp-op">${esc(op)}</span>
        ${
          isRevealed
            ? `<span class="fp-rhs">${rhsHtml}</span>`
            : `<span class="fp-rhs-hidden-wrap"><span class="fp-rhs">${rhsHtml}</span><span class="fp-rhs-tap-hint">👁 ${ui('Tap to Reveal', 'देखने हेतु टैप')}</span></span>`
        }
      </button>`;
  };

  return `
    <div class="modal-backdrop no-print" id="formulaSheetBackdrop">
      <div class="modal-panel formula-pocket-modal-panel" role="dialog" aria-modal="true" aria-label="${ui('All-Formula Pocket Sheet', 'ऑल-फ़ॉर्मूला पॉकेट शीट')}">
        <div class="modal-head">
          <div>
            <div style="font-weight:900;font-size:14.4px;">📐 ${ui('All-Formula Pocket Sheet', 'ऑल-फ़ॉर्मूला पॉकेट शीट')}</div>
            <div style="font-size:11.2px;color:var(--text-secondary);margin-top:2px;">${ui('1-Page Exam-Day Cheat Sheet · Formulas, SI Units, Constants & Board VVI Tips', '1-पेज परीक्षा-दिन चीट शीट · सूत्र, SI मात्रक, नियतांक व बोर्ड VVI टिप्स')}</div>
          </div>
          <button type="button" class="btn btn-sm" id="btnCloseFormulaSheet" aria-label="${ui('Close', 'बंद करें')}">✕</button>
        </div>

        <div class="modal-body" style="padding:12px 14px;overflow-y:auto;flex:1;">
          <div class="fp-subject-pills" role="tablist" aria-label="${ui('Formula Sheet Subjects', 'फ़ॉर्मूला शीट विषय')}">
            ${FORMULA_SUBJECT_TABS.map(
              (tab) => `
              <button type="button" role="tab" aria-selected="${subjectId === tab.id ? 'true' : 'false'}" class="fp-subject-pill ${subjectId === tab.id ? 'active' : ''}" data-fp-sub="${tab.id}">
                <span>${tab.icon}</span>
                <span>${useEn ? tab.labelEn : tab.labelHi}</span>
              </button>`,
            ).join('')}
          </div>

          <div class="fp-toolbar-row">
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;flex:1;min-width:170px;">
              <select id="formulaSheetUnitSelect" style="flex:1;min-width:155px;padding:6px 8px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-card);color:var(--text-primary);font-size:12px;font-weight:700;">
                <option value="all" ${state.formulaSheetUnitId === 'all' ? 'selected' : ''}>${ui('All Units (Complete Sheet)', 'सभी इकाइयाँ (पूर्ण शीट)')}</option>
                ${units
                  .map((u) => `<option value="${esc(u.id)}" ${state.formulaSheetUnitId === u.id ? 'selected' : ''}>${esc(u.label)}</option>`)
                  .join('')}
              </select>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <button type="button" class="btn btn-sm fp-recall-btn ${hideRhs ? 'active' : ''}" id="btnToggleFormulaHideRhs">
                ${hideRhs ? `👁 ${ui('Show All RHS', 'सभी सूत्र दिखाएँ')}` : `👁 ${ui('Hide RHS to Test Memory', 'याददाश्त टेस्ट (RHS छिपाएँ)')}`}
              </button>
              <button type="button" class="btn btn-sm" id="btnListenFormulaSheet">${isReadingFormulas ? `⏹ ${ui('Stop', 'रोकें')}` : `🔊 ${ui('Listen', 'सुनें')}`}</button>
              <button type="button" class="btn btn-primary btn-sm" id="btnPrintFormulaPocketSheet">📥 ${ui('Save 1-Page A4 PDF', '1-पेज A4 PDF सेव')}</button>
            </div>
          </div>

          ${
            hideRhs
              ? `<div class="fp-recall-banner">
                   <span>🧠 ${ui(`Memory Test Active · Tap any blurred formula to reveal (${revealedCount}/${totalRecallable} revealed)`, `मेमोरी टेस्ट चालू · किसी भी छिपे सूत्र पर टैप करें (${revealedCount}/${totalRecallable} जाँचे)`)}</span>
                   <div style="display:flex;gap:6px;">
                     <button type="button" class="btn btn-sm" id="btnFormulaHideAll">↺ ${ui('Hide All', 'सब छिपाएँ')}</button>
                     <button type="button" class="btn btn-sm" id="btnFormulaRevealAll">✓ ${ui('Reveal All', 'सब दिखाएँ')}</button>
                   </div>
                 </div>`
              : ''
          }

          ${
            curated.length > 0
              ? `<div class="formula-pocket-grid">
                  ${curated
                    .map(
                      (entry) => `
                    <article class="formula-pocket-card">
                      <div class="formula-pocket-head">
                        <span>${esc(useEn ? entry.nameEn : entry.nameHi)}</span>
                        <span class="fp-ch-badge">${esc(entry.chapterTag)}</span>
                      </div>
                      ${renderRecallableRow(entry.id, entry.lhsHtml, entry.op, entry.rhsHtml)}
                      <div class="fp-si-meta"><strong>${ui('SI Unit & Constants:', 'SI मात्रक व नियतांक:')}</strong> ${escMath(entry.siUnit)}</div>
                      <div class="fp-vvi-tip"><strong>⚡ ${ui('Board VVI Tip:', 'बोर्ड VVI टिप:')}</strong> ${escMath(useEn ? entry.vviTipEn : entry.vviTipHi)}</div>
                    </article>`,
                    )
                    .join('')}
                </div>`
              : ''
          }

          ${
            chapterSections.length > 0 && (state.formulaSheetUnitId === 'all' || curated.length === 0)
              ? `
                ${curated.length > 0 ? `<div class="fp-section-divider"><span>📚 ${ui('NCERT Chapter Quick-Facts & Key Laws', 'NCERT अध्याय मुख्य सूत्र व नियम')}</span><span>${chapterSections.length} ${ui('Chapters', 'अध्याय')}</span></div>` : ''}
                <div class="formula-pocket-grid ${isUrdu ? 'rtl-urdu' : ''}" ${isUrdu ? 'dir="rtl" lang="ur"' : ''}>
                  ${chapterSections
                    .slice(0, curated.length ? 6 : 16)
                    .map(
                      (s) => `
                    <article class="formula-pocket-card">
                      <div class="formula-pocket-head">
                        <span>Ch ${s.chapterId}. ${esc(s.title)}</span>
                        <span class="fp-ch-badge">NCERT</span>
                      </div>
                      <ul class="formula-pocket-list">
                        ${s.formulas
                          .slice(0, curated.length ? 3 : 6)
                          .map((f, idx) => {
                            const sp = splitFormulaExpression(f);
                            return `<li>${renderRecallableRow(`ch-${subjectId}-${s.chapterId}-${idx}`, escMath(sp.lhs), sp.op, escMath(sp.rhs))}</li>`;
                          })
                          .join('')}
                      </ul>
                      ${s.diagramCaption ? `<div style="margin-top:3px;font-size:11px;font-weight:700;color:var(--brand);">🔬 ${ui('Key Diagram:', 'मुख्य आरेख:')} ${esc(s.diagramCaption)}</div>` : ''}
                    </article>`,
                    )
                    .join('')}
                </div>`
              : curated.length === 0
                ? `<div style="padding:20px;text-align:center;color:var(--text-secondary);font-size:12.5px;">⏳ ${ui('Loading subject formulas...', 'विषय के सूत्र लोड हो रहे हैं...')}</div>`
                : ''
          }
        </div>
      </div>
    </div>
  `;
}

// ==================== CHAPTER COUNTDOWN TIMER & FOCUS SESSION TRACKER ====================
function persistFocusTrackerStore(): void {
  try {
    localStorage.setItem('bseb_chapter_focus_sessions_v1', JSON.stringify(state.focusStore));
  } catch {
    // ignore storage quota errors
  }
}

function getChapterFocusStat(subjectId: string, chapterId: number): ChapterFocusStat {
  return (
    state.focusStore.byChapter[`${subjectId}:${chapterId}`] || {
      totalMinutes: 0,
      sessionsCount: 0,
      lastFocusedAt: 0,
    }
  );
}

function getTodayFocusMinutesTotal(): number {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const cutoff = startOfDay.getTime();
  return state.focusStore.history
    .filter((h) => h.endedAt >= cutoff)
    .reduce((sum, h) => sum + (Number(h.actualMin) || 0), 0);
}

function formatFocusClock(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function playFocusCompleteChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t0 = ctx.currentTime + i * 0.14;
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.exponentialRampToValueAtTime(0.12, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.3);
    });
  } catch {
    // ignore blocked autoplay audio
  }
}

function updateFocusTimerDomLive(): void {
  const ft = state.focusTimer;
  const clockStr = formatFocusClock(ft.remainingSec);
  const totalSec = Math.max(1, ft.durationMin * 60);
  const ratio = Math.min(1, Math.max(0, (totalSec - ft.remainingSec) / totalSec));
  document.querySelectorAll<HTMLElement>('[data-focus-clock-el]').forEach((el) => {
    el.textContent = clockStr;
    el.classList.toggle('low', ft.remainingSec > 0 && ft.remainingSec <= 60);
    el.classList.toggle('running', ft.running);
  });
  document.querySelectorAll<HTMLElement>('[data-focus-progress-el]').forEach((el) => {
    el.style.transform = `scaleX(${Math.max(0.02, ratio)})`;
  });
  const navBtn = document.getElementById('btnToggleNotesFocusTimer');
  if (navBtn && ft.running) {
    navBtn.textContent = `⏱ ${clockStr}`;
  }
}

function stopFocusTimerInterval(): void {
  if (state.focusTimer.handle !== null) {
    window.clearInterval(state.focusTimer.handle);
    state.focusTimer.handle = null;
  }
  state.focusTimer.running = false;
  try {
    getNativeBridge()?.setFocusTimerActive?.(false);
  } catch {
    // ignore bridge error
  }
}

function logChapterFocusSession(autoCompleted: boolean): void {
  const ft = state.focusTimer;
  stopFocusTimerInterval();
  const actualMin = autoCompleted
    ? ft.durationMin
    : Math.max(1, Math.round(ft.elapsedSec / 60));
  if (!autoCompleted && ft.elapsedSec < 30) {
    triggerCompletionPop(ui('Focus for at least 30s before logging a session.', 'सेशन लॉग करने के लिए कम से कम 30 सेकंड फ़ोकस करें।'));
    return;
  }
  const key = `${ft.subjectId}:${ft.chapterId}`;
  const prev = getChapterFocusStat(ft.subjectId, ft.chapterId);
  state.focusStore.byChapter[key] = {
    totalMinutes: prev.totalMinutes + actualMin,
    sessionsCount: prev.sessionsCount + 1,
    lastFocusedAt: Date.now(),
  };
  state.focusStore.history.unshift({
    id: `foc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    subjectId: ft.subjectId,
    chapterId: ft.chapterId,
    chapterTitle: ft.chapterTitle || `Ch ${ft.chapterId}`,
    plannedMin: ft.durationMin,
    actualMin,
    completed: autoCompleted,
    endedAt: Date.now(),
  });
  state.focusStore.history = state.focusStore.history.slice(0, 50);
  persistFocusTrackerStore();
  recordTodayStudyActivity();
  ft.remainingSec = ft.durationMin * 60;
  ft.elapsedSec = 0;
  if (autoCompleted) playFocusCompleteChime();
  triggerCompletionPop(
    ui(`Focus Session Logged: +${actualMin}m on Ch ${ft.chapterId}`, `फ़ोकस सेशन लॉग हुआ: अध्याय ${ft.chapterId} में +${actualMin} मिनट`),
  );
  renderApp();
}

function startFocusCountdown(subjectId: string, chapterId: number, chapterTitle: string): void {
  const ft = state.focusTimer;
  if (!ft.running) {
    if (ft.elapsedSec === 0 || ft.subjectId !== subjectId || ft.chapterId !== chapterId) {
      ft.subjectId = subjectId;
      ft.chapterId = chapterId;
      ft.chapterTitle = chapterTitle;
      if (ft.remainingSec <= 0 || ft.remainingSec > ft.durationMin * 60) {
        ft.remainingSec = ft.durationMin * 60;
      }
    }
    ft.running = true;
    try {
      getNativeBridge()?.setFocusTimerActive?.(true);
    } catch {
      // ignore bridge error
    }
    ft.handle = window.setInterval(() => {
      if (!state.focusTimer.running) {
        stopFocusTimerInterval();
        return;
      }
      state.focusTimer.remainingSec = Math.max(0, state.focusTimer.remainingSec - 1);
      state.focusTimer.elapsedSec += 1;
      updateFocusTimerDomLive();
      if (state.focusTimer.remainingSec <= 0) {
        logChapterFocusSession(true);
      }
    }, 1000);
    renderApp();
  }
}

function renderChapterFocusBarHtml(subjectId: string, chapterId: number, chapterTitle: string): string {
  const ft = state.focusTimer;
  if (!ft.running && ft.elapsedSec === 0) {
    ft.subjectId = subjectId;
    ft.chapterId = chapterId;
    ft.chapterTitle = chapterTitle;
  }
  const activeSub = ft.running || ft.elapsedSec > 0 ? ft.subjectId : subjectId;
  const activeCh = ft.running || ft.elapsedSec > 0 ? ft.chapterId : chapterId;
  const activeTitle = ft.running || ft.elapsedSec > 0 ? ft.chapterTitle || chapterTitle : chapterTitle;
  const stat = getChapterFocusStat(activeSub, activeCh);
  const todayMin = getTodayFocusMinutesTotal();
  const totalSec = Math.max(1, ft.durationMin * 60);
  const progressRatio = Math.min(1, Math.max(0.02, (totalSec - ft.remainingSec) / totalSec));
  const chapterLogs = state.focusStore.history.filter(
    (h) => h.subjectId === activeSub && h.chapterId === activeCh,
  );
  const recentLogs = chapterLogs.length ? chapterLogs.slice(0, 8) : state.focusStore.history.slice(0, 8);
  const presets = [15, 25, 45, 60];

  return `
    <section class="focus-session-bar ${ft.running ? 'is-running' : ''}" aria-label="${ui('Chapter Focus Countdown Timer', 'अध्याय फ़ोकस टाइमर')}" data-focus-sub="${esc(activeSub)}" data-focus-ch="${activeCh}" data-focus-title="${esc(activeTitle)}">
      <div class="focus-top-row">
        <div class="focus-left-meta">
          <div class="focus-title">${ui('Chapter Focus Session', 'अध्याय फ़ोकस सेशन')} · ${esc(activeTitle)}</div>
          <div class="focus-sub-meta">
            <span>${ui('Chapter Total', 'अध्याय कुल')}: <strong>${stat.totalMinutes}m</strong> (${stat.sessionsCount} ${ui('sessions', 'सेशन')})</span>
            <span aria-hidden="true">·</span>
            <span>${ui('Today', 'आज')}: <strong>${todayMin}m</strong></span>
            ${ft.running ? `<span aria-hidden="true">·</span><span style="color:var(--brand-dark);font-weight:700;">${ui('Active', 'सक्रिय')}</span>` : ''}
          </div>
        </div>
        <div class="focus-clock-group">
          <div class="focus-clock-readout ${ft.running ? 'running' : ''} ${ft.remainingSec > 0 && ft.remainingSec <= 60 ? 'low' : ''}" data-focus-clock-el>${formatFocusClock(ft.remainingSec)}</div>
          <button type="button" class="btn ${ft.running ? 'btn-warn' : 'btn-primary'} btn-sm" id="btnFocusStartPause">
            ${ft.running ? `⏸ ${ui('Pause', 'रोकें')}` : ft.elapsedSec > 0 ? `▶ ${ui('Resume', 'जारी रखें')}` : `▶ ${ui('Start Focus', 'फ़ोकस शुरू करें')}`}
          </button>
        </div>
      </div>

      <div class="focus-progress-track">
        <div class="focus-progress-fill" data-focus-progress-el style="transform:scaleX(${progressRatio});"></div>
      </div>

      <div class="focus-controls-row">
        <div class="focus-preset-group" role="group" aria-label="${ui('Session Duration', 'सेशन अवधि')}">
          ${presets
            .map(
              (m) =>
                `<button type="button" class="focus-preset-btn ${ft.durationMin === m ? 'active' : ''}" data-focus-preset="${m}">${m}m</button>`,
            )
            .join('')}
        </div>
        <div class="focus-action-btns">
          ${ft.elapsedSec >= 30 ? `<button type="button" class="btn btn-ok btn-sm" id="btnFocusLogNow">✓ ${ui('Complete & Log', 'लॉग करें')}</button>` : ''}
          <button type="button" class="btn btn-sm" id="btnFocusReset" title="${ui('Reset Countdown', 'टाइमर रीसेट करें')}">↺ ${ui('Reset', 'रीसेट')}</button>
          <button type="button" class="btn btn-sm" id="btnFocusToggleLog">${ft.logOpen ? '▴' : '▾'} ${ui('Session Log', 'सेशन लॉग')} (${state.focusStore.history.length})</button>
        </div>
      </div>

      ${
        ft.logOpen
          ? `<div class="focus-log-panel">
              <div class="focus-log-head">
                <span>${chapterLogs.length ? ui('Logged Sessions for This Chapter', 'इस अध्याय के फ़ोकस सेशन') : ui('Recent Chapter Focus Sessions', 'हाल के अध्याय फ़ोकस सेशन')}</span>
                ${state.focusStore.history.length > 0 ? `<button type="button" class="btn btn-sm" id="btnFocusClearLog">${ui('Clear Log', 'साफ़ करें')}</button>` : ''}
              </div>
              ${
                recentLogs.length === 0
                  ? `<div style="font-size:11.6px;color:var(--muted);">${ui('Start a countdown above to log your first focused NCERT revision session.', 'अपना पहला NCERT फ़ोकस सेशन लॉग करने के लिए ऊपर टाइमर शुरू करें।')}</div>`
                  : `<div class="focus-log-list">
                      ${recentLogs
                        .map((entry) => {
                          const dt = new Date(entry.endedAt);
                          const timeLbl = dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                          const dateLbl = dt.toLocaleDateString([], { month: 'short', day: 'numeric' });
                          return `<div class="focus-log-row">
                            <span style="min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(entry.chapterTitle)} · ${esc(dateLbl)}, ${esc(timeLbl)}</span>
                            <span style="font-weight:800;color:${entry.completed ? 'var(--ok)' : 'var(--brand-dark)'};white-space:nowrap;">${entry.completed ? '✓' : '·'} ${entry.actualMin}m / ${entry.plannedMin}m</span>
                          </div>`;
                        })
                        .join('')}
                    </div>`
              }
            </div>`
          : ''
      }
    </section>
  `;
}

// ==================== MASTER RENDER & EVENT BINDING ====================
function saveChapterQuizScoreRecord(subjectId: string, chapterId: number, score: number, total: number): void {
  const key = `${subjectId}:${chapterId}`;
  const prev = state.chapterQuizScores[key];
  state.chapterQuizScores[key] = {
    bestScore: prev ? Math.max(prev.bestScore, score) : score,
    total,
    attempts: (prev?.attempts || 0) + 1,
    lastScore: score,
    lastPlayedAt: Date.now(),
  };
  try {
    localStorage.setItem('bseb_ncert_chapter_quiz_scores_v1', JSON.stringify(state.chapterQuizScores));
  } catch {
    // ignore storage quota errors
  }
}

function shuffleArrayInPlace<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function buildChapter10QuestionQuiz(subjectId: string, chapter: ChapterModel): ChapterQuizSession {
  const isUrdu = subjectId === 'urdu';
  const useEn = useEnglishFor(subjectId);
  const chapterTitle = isUrdu
    ? `سبق ${chapter.id}: ${chapter.titleHindi}`
    : useEn
      ? `Chapter ${chapter.id}: ${chapter.titleEnglish || chapter.titleHindi}`
      : `अध्याय ${chapter.id}: ${chapter.titleHindi}`;

  const rawPool: McqItem[] = [];
  const seenQuestions = new Set<string>();
  const addMcq = (m: McqItem) => {
    const qText = resolveMcqQuestion(m, useEn).trim();
    const opts = resolveMcqOptions(m, useEn).map((o) => String(o || '').trim()).filter(Boolean);
    if (!qText || opts.length < 2) return;
    const key = qText.toLowerCase().slice(0, 96);
    if (seenQuestions.has(key)) return;
    seenQuestions.add(key);
    rawPool.push(m);
  };

  (chapter.mcqs || []).forEach(addMcq);
  (chapter.expected2027?.mcqs || []).forEach(addMcq);

  // If a short NCERT chapter has fewer than 10 direct MCQs, derive clean concept MCQs from its own facts/tables
  if (rawPool.length < 10) {
    const factPairs: Array<{ prompt: string; answer: string; detail: string }> = [];
    const tbl = useEn && chapter.tableEn ? chapter.tableEn : chapter.table;
    if (tbl && Array.isArray(tbl.rows)) {
      tbl.rows.forEach((row) => {
        if (Array.isArray(row) && row.length >= 2) {
          const left = String(row[0] || '').trim();
          const right = String(row[1] || '').trim();
          if (left.length >= 2 && right.length >= 2 && left !== right) {
            factPairs.push({
              prompt: useEn
                ? `In ${chapter.titleEnglish || chapter.titleHindi}, what corresponds to "${left}"?`
                : isUrdu
                  ? `اس سبق میں "${left}" کا درست تعلق کس سے ہے؟`
                  : `इस अध्याय में "${left}" का सही संबंध किससे है?`,
              answer: right,
              detail: `${left}: ${row.slice(1).join(' · ')}`,
            });
          }
        }
      });
    }
    const facts =
      useEn && Array.isArray(chapter.importantFactsEn) && chapter.importantFactsEn.length
        ? chapter.importantFactsEn
        : chapter.importantFacts || [];
    facts.forEach((f) => {
      const clean = String(f || '').replace(/\s+/g, ' ').trim();
      const sepIdx = clean.indexOf(':') > 2 && clean.indexOf(':') < 65 ? clean.indexOf(':') : clean.indexOf('=') > 1 && clean.indexOf('=') < 45 ? clean.indexOf('=') : -1;
      if (sepIdx > 0) {
        const left = clean.slice(0, sepIdx).trim();
        const right = clean.slice(sepIdx + 1).trim();
        if (left.length >= 3 && right.length >= 2) {
          factPairs.push({
            prompt: useEn
              ? `Which NCERT statement accurately completes "${left}"?`
              : isUrdu
                ? `"${left}" کے لیے درست NCERT بیان کون سا ہے؟`
                : `"${left}" के लिए सही NCERT मान/तथ्य कौन सा है?`,
            answer: right,
            detail: clean,
          });
        }
      }
    });
    const groups =
      useEn && Array.isArray(chapter.keyPointGroupsEn) && chapter.keyPointGroupsEn.length
        ? chapter.keyPointGroupsEn
        : chapter.keyPointGroups || [];
    groups.forEach((g) => {
      const pts = (g.points || []).map((p) => String(p || '').trim()).filter((p) => p.length >= 8);
      if (g.heading && pts[0]) {
        factPairs.push({
          prompt: useEn
            ? `Which key point accurately describes "${g.heading}"?`
            : isUrdu
              ? `"${g.heading}" کی درست وضاحت کون سی ہے؟`
              : `"${g.heading}" का सही NCERT मुख्य बिंदु कौन सा है?`,
          answer: pts[0],
          detail: `${g.heading}: ${pts[0]}`,
        });
      }
    });

    const answerPool = Array.from(new Set(factPairs.map((p) => p.answer).filter((a) => a.length >= 2)));
    for (const pair of factPairs) {
      if (rawPool.length >= 10) break;
      const distractors = shuffleArrayInPlace(
        answerPool.filter((a) => a.toLowerCase() !== pair.answer.toLowerCase()),
      ).slice(0, 3);
      if (distractors.length < 3) continue;
      const synthOpts = shuffleArrayInPlace([pair.answer, ...distractors]);
      const ci = synthOpts.indexOf(pair.answer);
      addMcq({
        id: `synth_${chapter.id}_${rawPool.length}`,
        year: '',
        question: pair.prompt,
        questionEn: pair.prompt,
        options: synthOpts,
        optionsEn: synthOpts,
        correctIndex: ci >= 0 ? ci : 0,
        explanation: pair.detail,
        explanationEn: pair.detail,
        chapterId: chapter.id,
      });
    }
  }

  const picked = shuffleArrayInPlace(rawPool.slice()).slice(0, 10);
  const questions: ChapterQuizQuestion[] = picked.map((m, idx) => {
    const qText = resolveMcqQuestion(m, useEn).trim();
    const origOpts = resolveMcqOptions(m, useEn).map((o) => String(o || '').trim());
    const safeCorrectIdx = Math.max(0, Math.min(origOpts.length - 1, Number(m.correctIndex) || 0));
    const indexed = origOpts.map((text, origIdx) => ({ text, isCorrect: origIdx === safeCorrectIdx }));
    shuffleArrayInPlace(indexed);
    const newCorrectIdx = Math.max(0, indexed.findIndex((x) => x.isCorrect));
    const subMeta = resolveQuestionSubTopic(subjectId, chapter.id, `${m.question} ${m.questionEn || ''}`, useEn);
    const expText =
      resolveMcqExplanation(m, useEn) ||
      (useEn
        ? `Correct NCERT option: ${indexed[newCorrectIdx]?.text || ''}.`
        : isUrdu
          ? `درست جواب: ${indexed[newCorrectIdx]?.text || ''}`
          : `सही NCERT उत्तर: ${indexed[newCorrectIdx]?.text || ''}।`);
    return {
      id: `cq_${subjectId}_${chapter.id}_${idx}_${hashStr(qText.slice(0, 60))}`,
      question: qText,
      options: indexed.map((x) => x.text),
      correctIndex: newCorrectIdx,
      explanation: expText,
      subTopicLabel: subMeta.subTopicLabel,
      subTopicMeta: subMeta,
      year: m.year,
      rawMcq: m,
    };
  });

  return {
    subjectId,
    chapterId: chapter.id,
    chapterTitle,
    isUrdu,
    questions,
    idx: 0,
    answers: {},
    startedAt: Date.now(),
    finishedAt: null,
    finished: false,
    reviewFilter: 'all',
  };
}

function evaluateChapterQuizPick(session: ChapterQuizSession, qIdx: number, optIdx: number): void {
  const q = session.questions[qIdx];
  if (!q || session.answers[qIdx] !== undefined || session.finished) return;
  session.answers[qIdx] = optIdx;
  const isCorrect = optIdx === q.correctIndex;
  recordTopicAttempt(session.subjectId, session.chapterId, q.subTopicLabel, isCorrect, {
    ...q.subTopicMeta,
    lastSource: 'mcq',
  });
  const mistakeId = `${session.subjectId}_${session.chapterId}_${hashStr(String(q.rawMcq.question || q.question).slice(0, 80))}`;
  if (isCorrect) {
    clearQuickRevMistake(mistakeId);
  } else {
    recordQuickRevMistake(session.subjectId, session.chapterId, q.rawMcq, q.subTopicMeta);
  }
  const answeredCount = Object.keys(session.answers).length;
  if (answeredCount >= session.questions.length) {
    finalizeChapterQuizSession(session);
  }
}

function finalizeChapterQuizSession(session: ChapterQuizSession): void {
  if (session.finished) return;
  session.finished = true;
  session.finishedAt = Date.now();
  const total = Math.max(1, session.questions.length);
  let score = 0;
  session.questions.forEach((q, i) => {
    if (session.answers[i] === q.correctIndex) score += 1;
  });
  saveChapterQuizScoreRecord(session.subjectId, session.chapterId, score, total);
  recordTodayStudyActivity();
  const pct = Math.round((score / total) * 100);
  triggerCompletionPop(
    ui(`Chapter Quiz Evaluated: ${score}/${total} (${pct}%)`, `अध्याय क्विज़ मूल्यांकन: ${score}/${total} (${pct}%)`),
  );
}

function renderChapterQuizBodyHtml(session: ChapterQuizSession, isModal: boolean): string {
  const total = session.questions.length;
  if (total === 0) {
    return `<div style="padding:16px 0;font-size:13px;color:var(--muted);">${ui('No MCQs available for this chapter yet.', 'इस अध्याय के लिए अभी MCQ उपलब्ध नहीं हैं।')}</div>`;
  }

  const answeredIndices = Object.keys(session.answers).map(Number);
  const answeredCount = answeredIndices.length;
  let correctSoFar = 0;
  answeredIndices.forEach((i) => {
    if (session.questions[i] && session.answers[i] === session.questions[i].correctIndex) correctSoFar += 1;
  });
  const liveAccPct = answeredCount > 0 ? Math.round((correctSoFar / answeredCount) * 100) : 0;
  const bestRec = state.chapterQuizScores[`${session.subjectId}:${session.chapterId}`];
  const fullSub = state.subjectCache.get(session.subjectId);
  const subSummary = state.subjectsIndex.find((s) => s.id === session.subjectId);
  const chapterList = fullSub?.chapters || subSummary?.chapterSummaries || [];
  const nextChItem = chapterList.find((c) => c.id > session.chapterId);
  const optLetters = ['A', 'B', 'C', 'D'];

  const headerHtml = `
    <div class="cq-header">
      <div style="min-width:0;flex:1;" ${session.isUrdu ? 'dir="rtl" lang="ur"' : ''}>
        <h3 class="cq-title">${esc(session.chapterTitle)}</h3>
        <div class="cq-meta-line" style="direction:ltr;">
          <span>${ui('NCERT 10-Question MCQ Quiz', 'NCERT 10-प्रश्न MCQ क्विज़')}</span>
          <span aria-hidden="true">·</span>
          <span>${ui('Score', 'स्कोर')}: <strong>${correctSoFar}/${answeredCount || total}</strong>${answeredCount > 0 ? ` (${liveAccPct}%)` : ''}</span>
          ${bestRec ? `<span aria-hidden="true">·</span><span>${ui('Best', 'सर्वश्रेष्ठ')}: <strong>${bestRec.bestScore}/${bestRec.total}</strong></span>` : ''}
        </div>
      </div>
      <div style="display:flex;gap:6px;align-items:center;flex-shrink:0;">
        <button type="button" class="btn btn-sm" id="btnCqRetake" title="${ui('Restart with newly shuffled questions', 'नए क्रम में फिर शुरू करें')}">↻ ${ui('New Shuffle', 'पुनः प्रयास')}</button>
        ${isModal ? `<button type="button" class="btn btn-sm" id="btnCloseChapterQuizModal" aria-label="${ui('Close Quiz', 'क्विज़ बंद करें')}">✕ ${ui('Close', 'बंद करें')}</button>` : ''}
      </div>
    </div>
  `;

  if (session.finished) {
    const finalPct = Math.round((correctSoFar / total) * 100);
    const wrongCount = total - correctSoFar;
    const elapsedSec = Math.max(1, Math.round(((session.finishedAt || Date.now()) - session.startedAt) / 1000));
    const mins = Math.floor(elapsedSec / 60);
    const secs = elapsedSec % 60;
    const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
    const masteryLabel =
      finalPct >= 90
        ? ui('Board Ready', 'बोर्ड तैयार')
        : finalPct >= 70
          ? ui('Proficient', 'अच्छा प्रदर्शन')
          : finalPct >= 50
            ? ui('Developing', 'अभ्यास जारी रखें')
            : ui('Needs Revision', 'पुनरावृत्ति आवश्यक');

    const subTopicMap = new Map<string, { label: string; ok: number; total: number }>();
    session.questions.forEach((q, i) => {
      const k = q.subTopicLabel || 'NCERT Core';
      const prev = subTopicMap.get(k) || { label: k, ok: 0, total: 0 };
      prev.total += 1;
      if (session.answers[i] === q.correctIndex) prev.ok += 1;
      subTopicMap.set(k, prev);
    });
    const subTopicRows = Array.from(subTopicMap.values()).sort((a, b) => a.ok / a.total - b.ok / b.total);
    const reviewItems = session.questions
      .map((q, i) => ({ q, i, picked: session.answers[i], ok: session.answers[i] === q.correctIndex }))
      .filter((row) => (session.reviewFilter === 'missed' ? !row.ok : true));

    return `
      ${headerHtml}
      <div class="cq-summary-metrics">
        <div class="cq-metric-cell">
          <div class="cq-metric-label">${ui('Instant Score', 'त्वरित स्कोर')}</div>
          <div class="cq-metric-val" style="color:${finalPct >= 70 ? 'var(--ok)' : finalPct >= 50 ? 'var(--warn)' : 'var(--danger)'};">${correctSoFar} / ${total}</div>
        </div>
        <div class="cq-metric-cell">
          <div class="cq-metric-label">${ui('Accuracy', 'सटीकता')}</div>
          <div class="cq-metric-val">${finalPct}%</div>
        </div>
        <div class="cq-metric-cell">
          <div class="cq-metric-label">${ui('Standing', 'मूल्यांकन')}</div>
          <div class="cq-metric-val" style="font-size:15.5px;padding-top:3px;">${esc(masteryLabel)}</div>
        </div>
        <div class="cq-metric-cell">
          <div class="cq-metric-label">${ui('Time Taken', 'समय')}</div>
          <div class="cq-metric-val">${esc(timeStr)}</div>
        </div>
      </div>

      ${
        subTopicRows.length > 0
          ? `<div style="margin-bottom:14px;">
              <div style="font-size:12.4px;font-weight:800;color:var(--text-primary);margin-bottom:6px;">${ui('NCERT Sub-Topic Breakdown', 'NCERT उप-टॉपिक विश्लेषण')}</div>
              <div style="display:flex;flex-direction:column;gap:5px;">
                ${subTopicRows
                  .map((r) => {
                    const p = Math.round((r.ok / r.total) * 100);
                    return `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:7px 10px;border:1px solid var(--border-subtle);border-radius:8px;background:var(--bg-elevated);font-size:12px;">
                      <span style="min-width:0;flex:1;">${esc(r.label)}</span>
                      <span style="font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap;color:${p >= 70 ? 'var(--ok)' : 'var(--danger)'};">${p >= 70 ? '✓' : '✕'} ${r.ok}/${r.total} (${p}%)</span>
                    </div>`;
                  })
                  .join('')}
              </div>
            </div>`
          : ''
      }

      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <div style="font-size:12.6px;font-weight:800;">${ui('Question-by-Question Answer Key', 'प्रश्न-वार उत्तर कुंजी')}</div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn btn-sm ${session.reviewFilter === 'all' ? 'btn-primary' : ''}" data-cq-review-filter="all">${ui(`All (${total})`, `सभी (${total})`)}</button>
          <button type="button" class="btn btn-sm ${session.reviewFilter === 'missed' ? 'btn-primary' : ''}" data-cq-review-filter="missed">${ui(`Missed (${wrongCount})`, `गलत (${wrongCount})`)}</button>
        </div>
      </div>

      <div class="cq-review-list ${session.isUrdu ? 'rtl-urdu' : ''}" ${session.isUrdu ? 'dir="rtl" lang="ur"' : ''}>
        ${
          reviewItems.length === 0
            ? `<div style="font-size:12.6px;color:var(--ok);font-weight:700;padding:10px 0;">✓ ${ui('Perfect score! Zero missed questions in this chapter.', 'शानदार! इस अध्याय में कोई भी प्रश्न गलत नहीं हुआ।')}</div>`
            : reviewItems
                .map(({ q, i, picked, ok }) => {
                  const pickedTxt = typeof picked === 'number' && q.options[picked] ? `${optLetters[picked]}. ${q.options[picked]}` : ui('Skipped', 'छोड़ा गया');
                  const corrTxt = `${optLetters[q.correctIndex] || 'A'}. ${q.options[q.correctIndex] || ''}`;
                  return `
                    <div class="cq-review-item">
                      <div class="cq-review-head" style="direction:ltr;">
                        <span style="color:var(--text-secondary,var(--muted));">Q${i + 1} · ${esc(q.subTopicLabel)}</span>
                        <span style="color:${ok ? 'var(--ok)' : 'var(--danger)'};">${ok ? `✓ ${ui('Correct', 'सही')}` : `✕ ${ui('Incorrect', 'गलत')}`}</span>
                      </div>
                      <div class="cq-review-q">${escMath(q.question)}</div>
                      <div class="cq-review-ans">
                        ${!ok ? `<div style="color:var(--danger);margin-bottom:2px;"><strong>${ui('Your Answer:', 'आपका उत्तर:')}</strong> ${escMath(pickedTxt)}</div>` : ''}
                        <div style="color:var(--ok);margin-bottom:3px;"><strong>${ui('Correct NCERT Key:', 'सही NCERT उत्तर:')}</strong> ${escMath(corrTxt)}</div>
                        <div>${escMath(q.explanation)}</div>
                      </div>
                    </div>
                  `;
                })
                .join('')
        }
      </div>

      <div class="cq-footer-nav">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="btnCqRetakeBottom">↻ ${ui('Retake Quiz (New Shuffle)', 'फिर से क्विज़ दें')}</button>
          ${
            nextChItem
              ? `<button type="button" class="btn btn-sm" id="btnCqNextChapter" data-cq-next-sub="${esc(session.subjectId)}" data-cq-next-ch="${nextChItem.id}">${ui(`Next: Ch ${nextChItem.id} Quiz →`, `अगला: अध्याय ${nextChItem.id} क्विज़ →`)}</button>`
              : ''
          }
        </div>
        ${isModal ? `<button type="button" class="btn btn-sm" id="btnCloseChapterQuizBottom">${ui('Back to Chapter', 'अध्याय पर लौटें')}</button>` : ''}
      </div>
    `;
  }

  const curIdx = Math.max(0, Math.min(total - 1, session.idx));
  const curQ = session.questions[curIdx];
  const picked = session.answers[curIdx];
  const isAnswered = picked !== undefined;
  const isRight = isAnswered && picked === curQ.correctIndex;
  const progressRatio = Math.max(0.05, answeredCount / total);
  const isSpeakingExp = state.ttsPlaying && state.ttsActiveSource === 'chapter_quiz';

  return `
    ${headerHtml}
    <div class="cq-progress-track" role="progressbar" aria-valuenow="${answeredCount}" aria-valuemin="0" aria-valuemax="${total}">
      <div class="cq-progress-fill" style="transform:scaleX(${progressRatio});"></div>
    </div>

    <div class="cq-num-strip" aria-label="${ui('Quiz Questions', 'क्विज़ प्रश्न')}">
      ${session.questions
        .map((q, i) => {
          const ans = session.answers[i];
          const cls =
            i === curIdx
              ? ans === undefined
                ? 'current'
                : ans === q.correctIndex
                  ? 'correct current'
                  : 'wrong current'
              : ans === undefined
                ? ''
                : ans === q.correctIndex
                  ? 'correct'
                  : 'wrong';
          const mark = ans === undefined ? '' : ans === q.correctIndex ? '✓' : '✕';
          return `<button type="button" class="cq-num-btn ${cls}" data-cq-jump="${i}" aria-label="Question ${i + 1}">${i + 1}${mark ? `<span>${mark}</span>` : ''}</button>`;
        })
        .join('')}
    </div>

    <div class="cq-question-stage ${session.isUrdu ? 'rtl-urdu' : ''}" ${session.isUrdu ? 'dir="rtl" lang="ur"' : ''}>
      <div class="cq-q-kicker" style="direction:ltr;">
        <span>${ui(`Question ${curIdx + 1} of ${total}`, `प्रश्न ${curIdx + 1} / ${total}`)} · ${esc(curQ.subTopicLabel)}${curQ.year ? ` · BSEB ${esc(curQ.year)}` : ''}</span>
        <button type="button" class="btn btn-sm" id="btnCqListenQ">${isSpeakingExp ? `⏹ ${ui('Stop', 'रोकें')}` : `🔊 ${ui('Listen', 'सुनें')}`}</button>
      </div>
      <div class="cq-q-text">${escMath(curQ.question)}</div>
      <div class="cq-options-list">
        ${curQ.options
          .map((opt, oi) => {
            let optCls = '';
            let stateBadge = '';
            if (isAnswered) {
              if (oi === curQ.correctIndex) {
                optCls = 'is-correct';
                stateBadge = `<span class="cq-opt-state ok">✓ ${ui('Correct', 'सही')}</span>`;
              } else if (oi === picked) {
                optCls = 'is-wrong';
                stateBadge = `<span class="cq-opt-state err">✕ ${ui('Your pick', 'गलत')}</span>`;
              }
            }
            return `
              <button type="button" class="cq-opt-btn ${optCls}" data-cq-pick="${oi}" ${isAnswered ? 'disabled' : ''}>
                <span class="cq-opt-left">
                  <span class="cq-opt-key">${optLetters[oi] || oi + 1}</span>
                  <span>${escMath(opt)}</span>
                </span>
                ${stateBadge}
              </button>
            `;
          })
          .join('')}
      </div>

      ${
        isAnswered
          ? `<div class="cq-feedback-box ${isRight ? 'ok' : 'err'}" role="status" aria-live="polite">
              <div class="cq-feedback-head" style="color:${isRight ? 'var(--ok)' : 'var(--danger)'};">
                <span>${isRight ? `✓ ${ui('Correct Answer!', 'बिल्कुल सही उत्तर!')}` : `✕ ${ui(`Incorrect · Correct Option: ${optLetters[curQ.correctIndex] || 'A'}`, `गलत · सही विकल्प: ${optLetters[curQ.correctIndex] || 'A'}`)}`}</span>
                <span style="font-size:11.6px;color:var(--text-secondary,var(--muted));font-variant-numeric:tabular-nums;">${ui('Running Score', 'वर्तमान स्कोर')}: ${correctSoFar}/${answeredCount} (${liveAccPct}%)</span>
              </div>
              <div class="cq-feedback-body">${escMath(curQ.explanation)}</div>
            </div>`
          : ''
      }
    </div>

    <div class="cq-footer-nav">
      <button type="button" class="btn btn-sm" id="btnCqPrev" ${curIdx === 0 ? 'disabled' : ''}>◀ ${ui('Previous', 'पिछला')}</button>
      <span style="font-size:12px;color:var(--text-secondary,var(--muted));font-variant-numeric:tabular-nums;">${answeredCount}/${total} ${ui('answered', 'हल किए')}</span>
      <div style="display:flex;gap:8px;">
        ${
          curIdx < total - 1
            ? `<button type="button" class="btn btn-primary btn-sm" id="btnCqNext">${ui('Next Question', 'अगला प्रश्न')} ▶</button>`
            : `<button type="button" class="btn btn-primary btn-sm" id="btnCqFinish">${ui('Evaluate Score', 'स्कोर मूल्यांकन')} ✓</button>`
        }
        ${
          answeredCount > 0 && curIdx < total - 1
            ? `<button type="button" class="btn btn-sm" id="btnCqFinishEarly">${ui('Finish & Score', 'समाप्त करें')}</button>`
            : ''
        }
      </div>
    </div>
  `;
}

function renderChapterQuizModalHtml(): string {
  if (!state.chapterQuizModalOpen || !state.chapterQuiz) return '';
  return `
    <div class="cq-backdrop no-print" id="chapterQuizBackdrop" role="dialog" aria-modal="true" aria-label="${ui('NCERT Chapter 10-Question MCQ Quiz', 'NCERT अध्याय 10-प्रश्न MCQ क्विज़')}">
      <div class="cq-shell">
        ${renderChapterQuizBodyHtml(state.chapterQuiz, true)}
      </div>
    </div>
  `;
}

function renderStreakBreakdownModalHtml(): string {
  if (!state.streakModalOpen) return '';
  const kpi = computeDashboardStats();
  const isEn = state.settings.studyMedium === 'en';
  const sevenDays = getRollingSevenDayStreak(state.activeStudyDates, isEn);
  const dp = getDailyProgressToday();
  const dailyGoal = state.settings.dailyTargetGoal || 25;
  const solvedToday = dp.cardsReviewed + dp.testsDone * 10;
  const pctGoal = Math.min(100, Math.round((solvedToday / Math.max(1, dailyGoal)) * 100));

  return `
    <div class="modal-backdrop open" id="streakModalBackdrop">
      <div class="settings-modal settings-compact" role="dialog" aria-modal="true" aria-label="${ui('Study Streak & Daily Goal Breakdown', 'अध्ययन स्ट्रीक और दैनिक लक्ष्य विवरण')}">
        <div class="modal-head" style="margin-bottom:10px;">
          <div class="modal-title">🔥 ${Math.max(1, kpi.streak)} ${ui('Day Study Streak', 'दिन लगातार अध्ययन')}</div>
          <button type="button" class="modal-close" id="btnCloseStreakModal">✕</button>
        </div>
        <div class="streak-7-grid" style="margin-bottom:12px;">
          ${sevenDays
            .map(
              (d) => `
              <div class="streak-day-cell ${d.active ? 'active' : ''} ${d.isToday ? 'today' : ''}">
                <span class="streak-day-name">${esc(d.dayShort)}</span>
                <span class="streak-day-dot">${d.active ? '🔥' : '○'}</span>
                <span class="streak-day-num">${d.dateNum}</span>
              </div>
            `,
            )
            .join('')}
        </div>
        <div class="settings-card" style="margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.4px;font-weight:800;margin-bottom:6px;">
            <span>🎯 ${ui('Daily Target Progress', 'दैनिक लक्ष्य प्रगति')}</span>
            <span style="color:var(--brand);font-variant-numeric:tabular-nums;">${solvedToday} / ${dailyGoal} (${pctGoal}%)</span>
          </div>
          <div class="bar-track" style="margin:0 0 8px;"><div class="bar-fill ${pctGoal >= 100 ? 'high' : 'mid'}" style="width:${pctGoal}%;"></div></div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center;font-size:11.2px;">
            <div style="padding:7px 4px;border-radius:8px;background:var(--bg);border:1px solid var(--border);">
              <div style="font-weight:900;font-size:15px;color:var(--brand);font-variant-numeric:tabular-nums;">${dp.chaptersDone.length}</div>
              <div style="color:var(--muted);">${ui('Chapters', 'अध्याय')}</div>
            </div>
            <div style="padding:7px 4px;border-radius:8px;background:var(--bg);border:1px solid var(--border);">
              <div style="font-weight:900;font-size:15px;color:var(--ok);font-variant-numeric:tabular-nums;">${dp.cardsReviewed}</div>
              <div style="color:var(--muted);">${ui('Flashcards', 'फ्लैशकार्ड')}</div>
            </div>
            <div style="padding:7px 4px;border-radius:8px;background:var(--bg);border:1px solid var(--border);">
              <div style="font-weight:900;font-size:15px;color:var(--warn);font-variant-numeric:tabular-nums;">${dp.testsDone}</div>
              <div style="color:var(--muted);">${ui('Tests', 'टेस्ट')}</div>
            </div>
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="btn btn-primary btn-sm" id="btnStreakJumpTarget">🚀 ${ui('Practice Daily Target', 'दैनिक लक्ष्य अभ्यास करें')}</button>
        </div>
      </div>
    </div>
  `;
}

function renderTargetSetupModalHtml(): string {
  if (!state.targetModalOpen) return '';
  const subs = getVisibleSubjects();
  const status = getTodayTargetStatus();
  const plan = status.plan;
  const targetSubObj = getAutoShuffledTargetSubject(subs) || subs[0];
  const nextUnreadCh =
    targetSubObj?.chapterSummaries.find((c) => !isChapterCompleted(targetSubObj.id, c.id)) ||
    targetSubObj?.chapterSummaries[0];
  const dueTodayCnt = buildDueTodayQueue().length;
  const step1Pct = Math.min(100, Math.round((status.chaptersDone / plan.chaptersGoal) * 100));
  const step2Pct = Math.min(100, Math.round((status.cardsReviewed / plan.cardsGoal) * 100));
  const step3Pct = status.step3Done ? 100 : 0;

  return `
    <div class="modal-backdrop open" id="targetModalBackdrop">
      <div class="settings-modal settings-compact" role="dialog" aria-modal="true" aria-label="${ui("Today's 3-Step Target", 'आज का 3-चरणीय लक्ष्य')}" style="max-width:500px;">
        <div class="modal-head" style="margin-bottom:10px;">
          <div class="modal-title">🎯 ${ui("Today's 3-Step Target", 'आज का 3-चरणीय लक्ष्य')} (${status.stepsDoneCount}/3)</div>
          <button type="button" class="modal-close" id="btnCloseTargetModal">✕</button>
        </div>
        <div style="font-size:11.4px;color:var(--muted);margin-bottom:10px;">
          🔀 ${ui('Auto-Shuffle Focus:', 'ऑटो-शफ़ल विषय:')} <strong style="color:var(--brand);">${esc(targetSubObj ? formatSubjectDisplayName(targetSubObj) : 'Biology')}</strong>
        </div>
        <div class="target-steps-timeline" style="margin-bottom:12px;">
          <div class="target-step-card ${status.step1Done ? 'done' : ''}">
            <span class="target-step-badge">${status.step1Done ? '✓' : '1'}</span>
            <div class="target-step-body">
              <div class="target-step-title">
                <span>${ui(`Read ${plan.chaptersGoal} Unread Chapter${plan.chaptersGoal > 1 ? 's' : ''}`, `${plan.chaptersGoal} अपठित अध्याय पढ़ें`)}</span>
                <span style="font-size:11px;color:var(--brand);font-variant-numeric:tabular-nums;">${status.chaptersDone}/${plan.chaptersGoal}</span>
              </div>
              <div class="target-step-sub">${esc(nextUnreadCh ? `${targetSubObj ? formatSubjectDisplayName(targetSubObj) : ''} · Ch ${nextUnreadCh.id}: ${useEnglishFor(targetSubObj?.id || 'biology') ? nextUnreadCh.titleEnglish : nextUnreadCh.titleHindi}` : ui('All chapters completed!', 'सभी अध्याय पूर्ण!'))}</div>
              <div class="target-step-mini-bar"><div class="target-step-mini-fill" style="width:${step1Pct}%;"></div></div>
            </div>
            <button type="button" class="btn btn-sm" id="btnDailyStep1" data-dt-sub="${esc(targetSubObj?.id || 'biology')}" data-dt-ch="${nextUnreadCh?.id || 1}">📖 ${status.step1Done ? ui('Review', 'देखें') : ui('Open', 'खोलें')}</button>
          </div>

          <div class="target-step-card ${status.step2Done ? 'done' : ''}">
            <span class="target-step-badge">${status.step2Done ? '✓' : '2'}</span>
            <div class="target-step-body">
              <div class="target-step-title">
                <span>${ui(`Revise ${plan.cardsGoal} Weak / Due Cards`, `${plan.cardsGoal} कमजोर / देय कार्ड दोहराएँ`)}</span>
                <span style="font-size:11px;color:var(--brand);font-variant-numeric:tabular-nums;">${status.cardsReviewed}/${plan.cardsGoal}</span>
              </div>
              <div class="target-step-sub">${dueTodayCnt > 0 ? `⏰ ${dueTodayCnt} ${ui('cards due today', 'कार्ड आज देय')}` : ui('Active recall flashcards & NCERT definitions', 'एक्टिव रिकॉल फ्लैशकार्ड व NCERT परिभाषाएँ')}</div>
              <div class="target-step-mini-bar"><div class="target-step-mini-fill" style="width:${step2Pct}%;"></div></div>
            </div>
            <button type="button" class="btn btn-sm ${dueTodayCnt > 0 && !status.step2Done ? 'btn-primary' : ''}" id="btnDailyStep2" data-dt-sub="${esc(targetSubObj?.id || 'biology')}" data-dt-due="${dueTodayCnt}">⚡ ${dueTodayCnt > 0 ? ui('Due', 'देय') : ui('Start', 'शुरू')}</button>
          </div>

          <div class="target-step-card ${status.step3Done ? 'done' : ''}">
            <span class="target-step-badge">${status.step3Done ? '✓' : '3'}</span>
            <div class="target-step-body">
              <div class="target-step-title">
                <span>${ui(`${plan.questionsGoal}-Q Target Practice`, `${plan.questionsGoal}-प्रश्न टारगेट अभ्यास`)}</span>
                <span style="font-size:11px;color:var(--brand);font-variant-numeric:tabular-nums;">${status.step3Done ? ui('Done', 'पूर्ण') : esc(getTargetLayerLabel(plan.practiceLayer))}</span>
              </div>
              <div class="target-step-sub">${status.step3Done ? ui(`${status.testsDone} test completed today · launch another anytime`, `आज ${status.testsDone} टेस्ट पूर्ण · एक और शुरू करें`) : ui('Anti-repetition NCERT & PYQ drill tuned to your layer', 'आपके स्तर के अनुसार बिना दोहराव NCERT व PYQ अभ्यास')}</div>
              <div class="target-step-mini-bar"><div class="target-step-mini-fill" style="width:${step3Pct}%;"></div></div>
            </div>
            <button type="button" class="btn btn-sm btn-primary" id="btnDailyStep3" data-dt-sub="${esc(targetSubObj?.id || 'biology')}">🎯 ${status.step3Done ? ui('More', 'और दें') : ui('Launch', 'शुरू करें')}</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderOnboardingWizardModalHtml(): string {
  if (!state.onboardingOpen) return '';
  const step = state.onboardingStep;
  const draft = state.onboardingDraft;
  const isEn = draft.studyMedium === 'en';
  const t = (en: string, hi: string) => (isEn ? en : hi);
  const totalSteps = 5;
  const progressPct = Math.round((step / totalSteps) * 100);
  const stageDirCls = state.onboardingStepDir === 'prev' ? 'dir-prev' : 'dir-next';

  const subjectOptions = [
    { id: 'biology', label: t('🧬 Biology', '🧬 जीव विज्ञान'), sub: '70M · NCERT 1–16' },
    { id: 'mathematics', label: t('📐 Mathematics', '📐 गणित'), sub: '100M · NCERT 1–13' },
    { id: 'physics', label: t('⚡ Physics', '⚡ भौतिकी'), sub: '70M · NCERT 1–15' },
    { id: 'chemistry', label: t('🧪 Chemistry', '🧪 रसायन विज्ञान'), sub: '70M · NCERT 1–16' },
    { id: 'english', label: t('📘 English', '📘 अंग्रेज़ी'), sub: '100M · Rainbow + Story' },
    { id: 'hindi', label: t('📙 Hindi', '📙 हिंदी'), sub: '100M · दिगंत भाग-2' },
    { id: 'urdu', label: t('📗 Urdu (اردو)', '📗 उर्दू (اردو)'), sub: '100M · کہکشاں-2' },
  ];

  const themeOptions: Array<{ id: ThemeMode; label: string; dot: string; bg: string }> = [
    { id: 'amoled', label: t('AMOLED Black', 'AMOLED ब्लैक'), dot: '#14B8A6', bg: '#000000' },
    { id: 'light', label: t('Pure White', 'शुद्ध सफेद'), dot: '#0F4C5C', bg: '#FFFFFF' },
    { id: 'sepia', label: t('Sepia Paper', 'सेपिया पेपर'), dot: '#9A3412', bg: '#F5EFE2' },
    { id: 'navy', label: t('Midnight Navy', 'मिडनाइट नेवी'), dot: '#38BDF8', bg: '#0B132B' },
    { id: 'forest', label: t('Forest Slate', 'फॉरेस्ट स्लेट'), dot: '#34D399', bg: '#0D1F1C' },
  ];

  const qGoal = Math.max(10, Math.min(60, draft.dailyTargetGoal || 25));
  const cGoal = Math.max(10, Math.min(40, draft.cardsGoal || 15));
  const chGoal = Math.max(1, Math.min(3, draft.chaptersGoal || 1));
  const estMins = Math.round(qGoal * 1.1 + cGoal * 0.5 + chGoal * 15);
  const tierLabel =
    qGoal >= 50
      ? t('🏆 Rank-1 Sprint', '🏆 रैंक-1 स्प्रिंट')
      : qGoal >= 35
        ? t('🔥 Topper 90%+', '🔥 टॉपर 90%+')
        : qGoal >= 20
          ? t('🎯 Board 85%+', '🎯 बोर्ड 85%+')
          : t('⚡ Steady Starter', '⚡ संतुलित शुरुआत');

  const aiTier = draft.aiModelTier || state.aiModelTier || 'lite';
  const aiTargetMb = aiTier === 'standard' ? 350 : 180;

  let stepContent = '';
  if (step === 1) {
    stepContent = `
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
        ${renderStudentAvatarSvg(draft.studentAvatar || 'scholar')}
        <div style="min-width:0;">
          <div class="onboarding-title" style="margin-bottom:2px;">${t('Welcome! Personalize your profile', 'स्वागत है! अपनी प्रोफ़ाइल बनाएँ')}</div>
          <div class="onboarding-sub" style="margin-bottom:0;">${t('Pick your study avatar and enter your name.', 'अपना स्टडी अवतार चुनें और अपना नाम लिखें।')}</div>
        </div>
      </div>
      <label style="display:block;font-size:11.6px;font-weight:800;color:var(--muted);margin-bottom:5px;">${t('Student Name', 'विद्यार्थी का नाम')}</label>
      <input
        type="text"
        id="inputOnboardingName"
        maxlength="48"
        value="${esc(draft.studentName)}"
        placeholder="${t('e.g., Tanveer', 'जैसे: Tanveer')}"
        style="width:100%;min-height:42px;padding:9px 12px;border-radius:10px;border:1.5px solid var(--brand);background:var(--bg);color:var(--ink);font:inherit;font-size:14.5px;font-weight:700;margin-bottom:12px;"
      />
      <div style="font-size:11.6px;font-weight:800;color:var(--muted);">${t('Choose Your Avatar', 'अपना अवतार चुनें')}</div>
      <div class="avatar-picker-grid" role="radiogroup" aria-label="${t('Select Student Avatar', 'अवतार चुनें')}">
        ${STUDENT_AVATARS.map((av) => {
          const on = (draft.studentAvatar || 'scholar') === av.id;
          return `
            <button type="button" class="avatar-picker-btn ${on ? 'active' : ''}" data-ob-avatar="${av.id}" aria-pressed="${on ? 'true' : 'false'}">
              ${renderStudentAvatarSvg(av.id, 'sm')}
              <span class="avatar-picker-label">${esc(isEn ? av.labelEn : av.labelHi)}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  } else if (step === 2) {
    stepContent = `
      <div class="onboarding-title">🌐 ${t('Choose Your Study Medium', 'अपना अध्ययन माध्यम चुनें')}</div>
      <div class="onboarding-sub">${t('Switch medium anytime in Profile or Settings without losing progress.', 'आप प्रोफ़ाइल या सेटिंग्स से कभी भी माध्यम बदल सकते हैं।')}</div>
      <div class="onboarding-choice-grid">
        <button type="button" class="onboarding-choice-btn ${draft.studyMedium === 'hi' ? 'active' : ''}" data-ob-medium="hi">
          <div style="font-size:15px;font-weight:900;">हिंदी माध्यम</div>
          <div style="font-size:11px;color:var(--muted);margin-top:3px;">BSEB हिंदी नोट्स, PYQ व व्याख्या</div>
        </button>
        <button type="button" class="onboarding-choice-btn ${draft.studyMedium === 'en' ? 'active' : ''}" data-ob-medium="en">
          <div style="font-size:15px;font-weight:900;">English Medium</div>
          <div style="font-size:11px;color:var(--muted);margin-top:3px;">NCERT English Notes, PYQs & Explanations</div>
        </button>
      </div>
    `;
  } else if (step === 3) {
    stepContent = `
      <div class="onboarding-title">📚 ${t('Select Your Class 12 Subjects', 'अपने कक्षा 12 के विषय चुनें')}</div>
      <div class="onboarding-sub">${t('Pick PCB, PCM, or PCBM + Hindi/Urdu & English.', 'PCB, PCM या PCBM और भाषा विषय चुनें।')}</div>
      <div class="onboarding-choice-grid">
        ${subjectOptions
          .map((so) => {
            const on = draft.enabledSubjects.includes(so.id);
            return `
              <button type="button" class="onboarding-choice-btn ${on ? 'active' : ''}" data-ob-sub="${so.id}">
                <div style="font-weight:800;font-size:13px;">${on ? '✓ ' : ''}${esc(so.label)}</div>
                <div style="font-size:10.6px;color:var(--muted);margin-top:2px;">${esc(so.sub)}</div>
              </button>
            `;
          })
          .join('')}
      </div>
    `;
  } else if (step === 4) {
    stepContent = `
      <div class="onboarding-title">🎨 ${t('Theme & Target Intensity', 'थीम और दैनिक अभ्यास तीव्रता')}</div>
      <div class="onboarding-sub">${t('Choose your study theme and drag sliders to set daily targets.', 'स्टडी थीम चुनें और स्लाइडर से दैनिक अभ्यास लक्ष्य तय करें।')}</div>
      <div style="font-size:11.4px;font-weight:800;color:var(--muted);margin-bottom:5px;">${t('Study Theme', 'स्टडी थीम')}</div>
      <div class="onboarding-theme-grid" style="margin-bottom:12px;">
        ${themeOptions
          .map(
            (th) => `
            <button type="button" class="onboarding-choice-btn ${draft.themeMode === th.id ? 'active' : ''}" data-ob-theme="${th.id}" style="display:flex;flex-direction:row;align-items:center;gap:7px;padding:8px 10px;">
              <span class="theme-dot-swatch" style="background:${th.bg};border-color:${th.dot};flex-shrink:0;"></span>
              <span style="font-size:11.6px;font-weight:800;">${esc(th.label)}</span>
            </button>
          `,
          )
          .join('')}
      </div>

      <div class="ob-slider-card">
        <div class="ob-tier-banner" id="obTierBanner">
          <span id="obTierLabel">${esc(tierLabel)}</span>
          <span id="obEstTime">⏱ ~${estMins} ${t('min / day', 'मिनट / दिन')}</span>
        </div>

        <div class="ob-slider-group">
          <div class="ob-slider-head">
            <span>🎯 ${t('Daily Practice Questions', 'दैनिक अभ्यास प्रश्न')}</span>
            <span class="ob-slider-val" id="obValQuestions">${qGoal} Qs</span>
          </div>
          <input type="range" class="ob-range-input" id="sliderObQuestions" min="10" max="60" step="5" value="${qGoal}" />
        </div>

        <div class="ob-slider-group">
          <div class="ob-slider-head">
            <span>🃏 ${t('Daily Revision Flashcards', 'दैनिक रिवीज़न कार्ड')}</span>
            <span class="ob-slider-val" id="obValCards">${cGoal} ${t('cards', 'कार्ड')}</span>
          </div>
          <input type="range" class="ob-range-input" id="sliderObCards" min="10" max="40" step="5" value="${cGoal}" />
        </div>

        <div class="ob-slider-group">
          <div class="ob-slider-head">
            <span>📖 ${t('Unread Chapters / Day', 'नए अध्याय / दिन')}</span>
            <span class="ob-slider-val" id="obValChapters">${chGoal} Ch</span>
          </div>
          <input type="range" class="ob-range-input" id="sliderObChapters" min="1" max="3" step="1" value="${chGoal}" />
        </div>
      </div>
    `;
  } else {
    stepContent = `
      <div class="onboarding-title">⚡ ${t('Fast On-Device AI Tutor (Optional)', 'ऑफ़लाइन AI ट्यूटर डाउनलोड करें (वैकल्पिक)')}</div>
      <div class="onboarding-sub">${t(
        'Get instant offline NCERT explanations even without internet. You can also skip and download later in Settings.',
        'बिना इंटरनेट के तुरंत NCERT आसान व्याख्या पाएँ। आप अभी Skip करके बाद में सेटिंग्स से भी डाउनलोड कर सकते हैं।',
      )}</div>

      <div class="ai-tier-grid" role="radiogroup" aria-label="${t('Choose On-Device AI Model', 'ऑफ़लाइन AI मॉडल चुनें')}">
        <button type="button" class="ai-tier-card ${aiTier === 'lite' ? 'active' : ''}" data-ob-ai-tier="lite" ${state.aiModelState === 'DOWNLOADING' ? 'disabled' : ''}>
          <div class="ai-tier-head">
            <span class="ai-tier-title">⚡ ${t('Ultra-Fast Lite AI', 'अल्ट्रा-फ़ास्ट लाइट AI')}</span>
            <span class="ai-tier-rec">${t('Recommended', 'अनुशंसित')}</span>
          </div>
          <div class="ai-tier-meta">~180 MB · ${t('Quantized fast-inference model for instant explanations', 'त्वरित व्याख्या के लिए हल्का क्वांटाइज़्ड मॉडल')}</div>
        </button>
        <button type="button" class="ai-tier-card ${aiTier === 'standard' ? 'active' : ''}" data-ob-ai-tier="standard" ${state.aiModelState === 'DOWNLOADING' ? 'disabled' : ''}>
          <div class="ai-tier-head">
            <span class="ai-tier-title">🧠 ${t('Standard AI Model', 'स्टैंडर्ड AI मॉडल')}</span>
          </div>
          <div class="ai-tier-meta">~350 MB · ${t('Higher precision for long 5-mark answers & derivations', 'लंबे 5-अंक उत्तरों व व्युत्पत्तियों के लिए उच्च सटीकता')}</div>
        </button>
      </div>

      <div class="ob-ai-download-box">
        <div class="ob-ai-dl-head">
          <span style="font-size:12px;font-weight:800;color:var(--ink);">${aiTier === 'standard' ? t('Standard AI (~350 MB)', 'स्टैंडर्ड AI (~350 MB)') : t('Ultra-Fast Lite AI (~180 MB)', 'अल्ट्रा-फ़ास्ट लाइट AI (~180 MB)')}</span>
          <span class="ai-model-status-pill ${state.aiModelState === 'SMALL_MODEL_ACTIVE' ? 'active' : ''}">${esc(state.aiModelStatusLabel)}</span>
        </div>

        ${
          state.aiModelState === 'DOWNLOADING' || state.aiModelState === 'PAUSED' || state.aiModelState === 'SMALL_MODEL_ACTIVE'
            ? `<div class="ai-model-progress-track" style="margin-top:8px;">
                 <div class="ai-model-progress-fill" style="width:${state.aiModelState === 'SMALL_MODEL_ACTIVE' ? 100 : Math.min(100, Math.max(4, state.aiModelProgress))}%;"></div>
               </div>
               <div style="font-size:11.2px;font-weight:700;color:var(--brand);margin-bottom:8px;" class="tabular-nums">
                 ${
                   state.aiModelState === 'SMALL_MODEL_ACTIVE'
                     ? t(`✓ Ready offline (${state.aiModelTotalMb || aiTargetMb} MB)`, `✓ ऑफ़लाइन तैयार (${state.aiModelTotalMb || aiTargetMb} MB)`)
                     : `${state.aiModelState === 'PAUSED' ? t('Paused', 'रुका हुआ') : t('Downloading', 'डाउनलोड हो रहा है')} · ${state.aiModelProgress}% (${state.aiModelDownloadedMb} / ${state.aiModelTotalMb || aiTargetMb} MB)`
                 }
               </div>`
            : ''
        }

        <div class="settings-grid-2" style="margin-top:8px;">
          ${
            state.aiModelState === 'DOWNLOADING'
              ? `<button type="button" class="btn btn-sm" id="btnObAiPause">⏸ ${t('Pause', 'रोकें')}</button>
                 <button type="button" class="btn btn-sm settings-danger-btn" id="btnObAiRemove">✕ ${t('Cancel', 'रद्द करें')}</button>`
              : state.aiModelState === 'PAUSED'
                ? `<button type="button" class="btn btn-primary btn-sm" id="btnObAiStart">▶ ${t('Resume Download', 'जारी रखें')}</button>
                   <button type="button" class="btn btn-sm settings-danger-btn" id="btnObAiRemove">🗑 ${t('Remove', 'हटाएं')}</button>`
                : state.aiModelState === 'SMALL_MODEL_ACTIVE'
                  ? `<button type="button" class="btn btn-ok btn-sm" style="grid-column:1/-1;" disabled>✓ ${t('Offline AI Model Installed', 'ऑफ़लाइन AI मॉडल इंस्टॉल हो गया')}</button>`
                  : `<button type="button" class="btn btn-primary btn-sm" style="grid-column:1/-1;min-height:42px;" id="btnObAiStart">⬇️ ${t(`Download ${aiTier === 'standard' ? 'Standard (~350 MB)' : 'Ultra-Fast Lite (~180 MB)'}`, `${aiTier === 'standard' ? 'स्टैंडर्ड (~350 MB)' : 'अल्ट्रा-फ़ास्ट लाइट (~180 MB)'} डाउनलोड करें`)}</button>`
          }
        </div>
      </div>
    `;
  }

  return `
    <div class="onboarding-backdrop no-print" id="onboardingWizardBackdrop" role="dialog" aria-modal="true" aria-label="${t('Quick Personalization Setup', 'त्वरित पर्सनलाइजेशन सेटअप')}">
      <div class="onboarding-modal">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
          <span style="font-size:11.4px;font-weight:900;color:var(--brand);letter-spacing:0.03em;">${t(`Step ${step} of ${totalSteps}`, `चरण ${step} / ${totalSteps}`)} · ${progressPct}%</span>
          <button type="button" class="btn btn-sm" id="btnOnboardingSkip" style="padding:3px 9px;min-height:28px;font-size:11px;">${t('Skip', 'छोड़ें')}</button>
        </div>
        <div class="onboarding-progress-track">
          <div class="onboarding-progress-fill" style="width:${progressPct}%;"></div>
        </div>
        <div class="onboarding-step-stage ${stageDirCls}">
          ${stepContent}
        </div>
        <div class="onboarding-footer">
          ${step > 1 ? `<button type="button" class="btn btn-sm" id="btnOnboardingPrev">← ${t('Back', 'पीछे')}</button>` : '<span></span>'}
          <div style="display:flex;gap:8px;align-items:center;">
            ${
              step === totalSteps && state.aiModelState !== 'SMALL_MODEL_ACTIVE'
                ? `<button type="button" class="btn btn-sm" id="btnOnboardingAiSkipFinish">${t('Skip for Now', 'अभी छोड़ें')}</button>`
                : ''
            }
            ${
              step < totalSteps
                ? `<button type="button" class="btn btn-primary btn-sm" id="btnOnboardingNext">${t('Continue →', 'आगे बढ़ें →')}</button>`
                : `<button type="button" class="btn btn-primary btn-sm" id="btnOnboardingFinish">✓ ${t('Start Studying', 'पढ़ाई शुरू करें')}</button>`
            }
          </div>
        </div>
      </div>
    </div>
  `;
}

async function launchLayeredTargetPractice(
  subjectId: string,
  chapterIds: number[],
  topicIds: string[] = [],
  subTopicIds: string[] = [],
): Promise<void> {
  const [sub, extraBank] = await Promise.all([
    ensureSubjectLoaded(subjectId),
    ensurePracticeExtraBankLoaded(subjectId),
  ]);
  const chMap: Record<number, string> = {};
  sub.chapters.forEach((c) => {
    chMap[c.id] = c.titleHindi;
  });
  const poolChapters =
    chapterIds.length > 0 ? sub.chapters.filter((ch) => chapterIds.includes(ch.id)) : sub.chapters;

  const allMcqs: McqItem[] = [];
  const seen = new Set<string>();
  const addMcq = (m: McqItem, cid?: number, srcTag?: string, diffTag?: string) => {
    const key = (m.question || '').trim().toLowerCase().slice(0, 80);
    if (!key || seen.has(key)) return;
    seen.add(key);
    const resolvedCid = cid || m.chapterId || 1;
    allMcqs.push({
      ...m,
      chapterId: resolvedCid,
      chapterTitle: chMap[resolvedCid] || `Ch ${resolvedCid}`,
      _source: srcTag || m.source || 'board',
      _difficulty: diffTag || m.difficulty || 'board',
      layer: classifyMcqLayer(m),
    });
  };

  (extraBank.mcqs || []).forEach((m) => {
    if (chapterIds.length === 0 || (m.chapterId && chapterIds.includes(m.chapterId))) {
      addMcq(m, m.chapterId, m.source, m.difficulty);
    }
  });
  poolChapters.forEach((ch) => {
    (ch.mcqs || []).forEach((m) => addMcq(m, ch.id, 'pyq', m.difficulty || 'board'));
    (ch.expected2027?.mcqs || []).forEach((m) => addMcq(m, ch.id, 'expected2027', 'vvi'));
  });

  let scopedPool = allMcqs;
  if (topicIds.length > 0 || subTopicIds.length > 0) {
    const { matched } = prioritizeItemsByTopicScope(
      allMcqs,
      (m) => `${m.question || ''} ${m.questionEn || ''} ${(m.options || []).join(' ')} ${m.explanation || ''}`,
      (m) => m.chapterId,
      state.topicTaxonomy,
      subjectId,
      topicIds,
      subTopicIds,
    );
    if (matched.length > 0) scopedPool = matched;
  }

  const goal = Math.max(10, Math.min(70, state.targetDailyGoal || 20));
  const mcqScopeKey = `mcq_${subjectId}`;
  const preset = state.testBuilderPreset || '';

  // Apply 1-Tap Smart Preset prioritization / filtering
  let workingPool = scopedPool;
  let presetLabel = '';
  if (preset === 'weak') {
    const weakChIds = new Set<number>();
    Object.values(state.quickRev.topicStats || {}).forEach((st) => {
      if (st.subjectId === subjectId && ((st.errors || 0) > 0 || (st.total > 0 && st.correct / st.total < 0.7))) {
        weakChIds.add(st.chapterId);
      }
    });
    Object.values(state.analytics.chapterStats || {}).forEach((cs) => {
      if (cs.subjectId === subjectId && cs.total > 0 && cs.correct / cs.total < 0.75) {
        weakChIds.add(cs.chapterId);
      }
    });
    if (weakChIds.size > 0) {
      const weakMatched = scopedPool.filter((m) => m.chapterId && weakChIds.has(m.chapterId));
      if (weakMatched.length >= Math.min(8, goal)) workingPool = weakMatched;
    }
    presetLabel = ui('Weak Topics Fix', 'कमज़ोर टॉपिक सुधार');
  } else if (preset === 'unseen') {
    const unseenOnly = scopedPool.filter((m) => getSeenTimestamp(mcqScopeKey, m.id || (m.question || '').slice(0, 64)) === 0);
    if (unseenOnly.length > 0) workingPool = unseenOnly;
    presetLabel = ui('Unseen Only', 'केवल नए प्रश्न');
  } else if (preset === 'board_vvi') {
    const vviOnly = scopedPool.filter((m) => classifyMcqLayer(m) === 3 || m._source === 'pyq' || m._source === 'expected2027' || Boolean(m.year));
    if (vviOnly.length >= Math.min(10, goal)) workingPool = vviOnly;
    presetLabel = ui('2011–2026 Board VVI', '2011–2026 बोर्ड VVI');
  } else if (preset === 'blitz') {
    const numFactRe = /\d|unit|si|formula|law|value|ratio|नियम|मात्रक|मान|सूत्र|अभिक्रिया/i;
    const blitzOnly = scopedPool.filter((m) => numFactRe.test(`${m.question || ''} ${m.questionEn || ''}`));
    if (blitzOnly.length >= Math.min(10, goal)) workingPool = blitzOnly;
    presetLabel = ui('15-Min Blitz', '15-मिनट ब्लिट्ज़');
  }

  // Format filter boost for Assertion-Reason
  if (state.testBuilderFormat === 'mcq_ar') {
    const arRe = /assertion|reason|statement|कथन|कारण|अभिकथन|सत्य|असत्य|correct|incorrect/i;
    const arFirst = workingPool.filter((m) => arRe.test(`${m.question || ''} ${m.questionEn || ''}`));
    const arRest = workingPool.filter((m) => !arRe.test(`${m.question || ''} ${m.questionEn || ''}`));
    workingPool = [...arFirst, ...arRest];
  }

  const byLayer: Record<1 | 2 | 3 | 4, McqItem[]> = { 1: [], 2: [], 3: [], 4: [] };
  workingPool.forEach((m) => {
    const l = classifyMcqLayer(m);
    byLayer[l].push(m);
  });

  const pickLayer = (layerNum: 1 | 2 | 3 | 4, count: number): McqItem[] => {
    if (count <= 0) return [];
    const { ordered } = sortByAntiRepetition(
      byLayer[layerNum],
      mcqScopeKey,
      (m) => m.id || (m.question || '').slice(0, 64),
      Date.now() + layerNum * 97,
    );
    return ordered.slice(0, count);
  };

  let picked: McqItem[] = [];
  let titleSuffix = '';
  if (presetLabel) {
    const { ordered } = sortByAntiRepetition(
      workingPool,
      mcqScopeKey,
      (m) => m.id || (m.question || '').slice(0, 64),
      Date.now() + 131,
    );
    picked = ordered.slice(0, goal);
    if (picked.length < goal) {
      const pickedIds = new Set(picked.map((m) => m.id || m.question));
      const { ordered: fill } = sortByAntiRepetition(
        scopedPool.filter((m) => !pickedIds.has(m.id || m.question)),
        mcqScopeKey,
        (m) => m.id || (m.question || '').slice(0, 64),
        Date.now() + 277,
      );
      picked = [...picked, ...fill.slice(0, goal - picked.length)];
    }
    titleSuffix = presetLabel;
  } else if (state.targetLayerMode === 'progressive') {
    const activeL = state.targetActiveLayer;
    const layerNames: Record<1 | 2 | 3 | 4, string> = {
      1: ui('L1 Easy Foundation', 'L1 आसान नींव'),
      2: ui('L2 NCERT Concept', 'L2 NCERT अवधारणा'),
      3: ui('L3 Board VVI / PYQ', 'L3 बोर्ड VVI / PYQ'),
      4: ui('L4 Hard / HOTS', 'L4 कठिन / HOTS'),
    };
    titleSuffix = layerNames[activeL];
    picked = pickLayer(activeL, goal);
    if (picked.length < goal) {
      const pickedIds = new Set(picked.map((m) => m.id || m.question));
      const { ordered: fallback } = sortByAntiRepetition(
        scopedPool.filter((m) => !pickedIds.has(m.id || m.question)),
        mcqScopeKey,
        (m) => m.id || (m.question || '').slice(0, 64),
        Date.now() + 313,
      );
      picked = [...picked, ...fallback.slice(0, goal - picked.length)];
    }
  } else {
    const b = state.targetBlend;
    const sum = Math.max(1, b.l1 + b.l2 + b.l3 + b.l4);
    const c1 = Math.round((goal * b.l1) / sum);
    const c2 = Math.round((goal * b.l2) / sum);
    const c3 = Math.round((goal * b.l3) / sum);
    const c4 = Math.max(0, goal - c1 - c2 - c3);
    titleSuffix = ui(`Smart Blend (${b.l1}/${b.l2}/${b.l3}/${b.l4})`, `स्मार्ट ब्लेंड (${b.l1}/${b.l2}/${b.l3}/${b.l4})`);
    picked = [...pickLayer(1, c1), ...pickLayer(2, c2), ...pickLayer(3, c3), ...pickLayer(4, c4)];
    if (picked.length < goal) {
      const pickedIds = new Set(picked.map((m) => m.id || m.question));
      const { ordered: rest } = sortByAntiRepetition(
        scopedPool.filter((m) => !pickedIds.has(m.id || m.question)),
        mcqScopeKey,
        (m) => m.id || (m.question || '').slice(0, 64),
        Date.now() + 419,
      );
      picked = [...picked, ...rest.slice(0, goal - picked.length)];
    }
  }

  // Optional 2M & 5M Subjective questions when Full Subjective + Objective format is chosen
  let shortPicked: SubjectiveItem[] = [];
  let longPicked: SubjectiveItem[] = [];
  if (state.testBuilderFormat === 'full_subj') {
    const allShorts: SubjectiveItem[] = [];
    const allLongs: SubjectiveItem[] = [];
    poolChapters.forEach((ch) => {
      (ch.shortQuestions || []).forEach((q) => allShorts.push({ ...q, chapterId: ch.id, chapterTitle: ch.titleHindi }));
      (ch.expected2027?.shortQuestions || []).forEach((q) => allShorts.push({ ...q, chapterId: ch.id, chapterTitle: ch.titleHindi }));
      (ch.longQuestions || []).forEach((q) => allLongs.push({ ...q, chapterId: ch.id, chapterTitle: ch.titleHindi }));
      (ch.expected2027?.longQuestions || []).forEach((q) => allLongs.push({ ...q, chapterId: ch.id, chapterTitle: ch.titleHindi }));
    });
    shortPicked = seededShuffle(allShorts, Date.now() + 55).slice(0, Math.min(8, allShorts.length));
    longPicked = seededShuffle(allLongs, Date.now() + 89).slice(0, Math.min(3, allLongs.length));
  }

  recordSeenBatch(
    mcqScopeKey,
    picked.map((m) => m.id || (m.question || '').slice(0, 64)),
  );

  // Resolve timer duration
  let durationMin = Math.max(10, Math.round(picked.length * 1.1) + shortPicked.length * 3 + longPicked.length * 7);
  if (state.testBuilderTimer === 'custom_15' || preset === 'blitz') durationMin = 15;
  else if (state.testBuilderTimer === 'custom_30') durationMin = 30;
  else if (state.testBuilderTimer === 'custom_60') durationMin = 60;
  else if (state.testBuilderTimer === 'untimed') durationMin = 0;

  const pMode: PracticeMode = state.testBuilderGrading === 'exam' ? 'timed' : 'instant';

  const session: ActiveTestSession = {
    id: `target-${Date.now()}`,
    subjectId,
    subjectHindi: sub.nameHindi,
    title: `🎯 ${titleSuffix} · ${sub.nameHindi} (${picked.length} Q${shortPicked.length ? ` + ${shortPicked.length}S/${longPicked.length}L` : ''})`,
    durationMinutes: durationMin,
    remainingSec: durationMin * 60,
    practiceMode: pMode,
    mcqChoiceCap: picked.length,
    shortChoiceCap: shortPicked.length,
    longChoiceCap: longPicked.length,
    mcqs: picked,
    shortQuestions: shortPicked,
    longQuestions: longPicked,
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

  state.activeTest = session;
  state.activeSection = 'A';
  state.cbtChoiceNotice = '';
  state.analytics.resumableTest = session;
  persistAnalytics();
  recordTodayStudyActivity();
  renderApp();
  if (pMode === 'timed' && durationMin > 0) startCbtTimer();
}

function rerenderPreservingScroll(selector: string): void {
  const prevScrollTop = document.querySelector<HTMLElement>(selector)?.scrollTop ?? 0;
  renderApp();
  const nextEl = document.querySelector<HTMLElement>(selector);
  if (nextEl && prevScrollTop > 0) {
    nextEl.scrollTop = prevScrollTop;
  }
}

function renderApp(): void {
  const root = document.getElementById('app');
  if (!root) return;

  const viewportHtml =
    state.tab === 'dashboard'
      ? renderDashboardTabHtml()
      : state.tab === 'notes'
        ? renderNotesTabHtml()
        : state.tab === 'revision'
          ? renderRevisionTabHtml()
          : renderTestsTabHtml();

  const fullScreenCls = state.tab === 'notes' && state.notesViewMode === 'reader' && state.notesFullScreen ? ' notes-fullscreen' : '';
  const printFriendlyCls = state.tab === 'notes' && state.notesViewMode === 'reader' && state.notesPrintFriendly ? ' notes-print-friendly' : '';
  const unreadNotices = getUnreadNoticesCount();

  const dashKpiForHeader = computeDashboardStats();
  const streakCountHeader = Math.max(1, dashKpiForHeader.streak || 1);
  const targetHeaderStatus = getTodayTargetStatus();
  if (targetHeaderStatus.stepsDoneCount !== lastSyncedWidgetTargetCount) {
    lastSyncedWidgetTargetCount = targetHeaderStatus.stepsDoneCount;
    try {
      getNativeBridge()?.syncWidgetTargetProgress?.(targetHeaderStatus.stepsDoneCount);
    } catch {
      // ignore bridge sync errors
    }
  }

  // Top Header Rule: Shown ONLY on main Dashboard — ☰ Navigation Drawer + Student's Name (opens Profile) + Top-Right Target & 🔥 Streak Badge
  const topBarHtml =
    state.tab === 'dashboard'
      ? `
      <header class="top-bar no-print">
        <div class="top-bar-left" style="display:flex;align-items:center;gap:9px;min-width:0;flex:1;">
          <button type="button" class="topbar-menu-btn" id="btnOpenNavDrawer" aria-label="${ui('Open Navigation Menu', 'नेविगेशन मेन्यू खोलें')}" title="${ui('Menu, Notices, AI Tutor & Settings', 'मेन्यू, सूचनाएँ, AI ट्यूटर और सेटिंग्स')}">
            ☰${unreadNotices > 0 ? `<span class="topbar-badge">${unreadNotices > 9 ? '9+' : unreadNotices}</span>` : ''}
          </button>
          <button type="button" class="top-bar-user-trigger" id="btnTopBarUserName" aria-label="${ui('Open Student Profile', 'विद्यार्थी प्रोफ़ाइल खोलें')}">
            ${renderStudentAvatarSvg(state.settings.studentAvatar || 'scholar', 'sm')}
            <span class="top-bar-user-name">${esc(getDisplayStudentName())}</span>
          </button>
        </div>
        <div class="topbar-right-actions">
          <button type="button" class="topbar-target-btn ${targetHeaderStatus.stepsDoneCount === 3 ? 'complete' : ''}" id="btnTopBarTarget" aria-label="${ui("Today's Target & Setup Wizard", 'आज का लक्ष्य व सेटअप विज़ार्ड')}" title="${ui("Tap to view or setup Today's 3-Step Target", 'आज का 3-चरणीय लक्ष्य देखने या सेटअप करने के लिए टैप करें')}">
            <span>🎯</span><span>${targetHeaderStatus.stepsDoneCount === 3 ? '✓' : `${targetHeaderStatus.stepsDoneCount}/3`}</span>
          </button>
          <button type="button" class="topbar-streak-btn" id="btnTopBarStreak" aria-label="${ui('Study Streak & Daily Goal Breakdown', 'अध्ययन स्ट्रीक और दैनिक लक्ष्य विवरण')}" title="${ui('Tap for Streak & Daily Goal Breakdown', 'स्ट्रीक व दैनिक लक्ष्य देखने के लिए टैप करें')}">
            <span>🔥</span><span>${streakCountHeader}d</span>
          </button>
        </div>
      </header>
      `
      : '';

  root.innerHTML = `
    <div class="app-shell${fullScreenCls}${printFriendlyCls}">
      ${topBarHtml}

      ${
        state.updateReadyBannerTag
          ? `<div class="update-ready-banner no-print" id="updateReadyBanner">
               <span>📦 ${ui(`Install Update Ready (${state.updateReadyBannerTag})`, `इंस्टॉल अपडेट तैयार (${state.updateReadyBannerTag})`)}</span>
               <a href="${esc(sanitizeHttpUrl(state.updateReadyBannerUrl, GITHUB_RELEASES_WEB_URL))}" download class="btn btn-sm" style="background:#ffffff;color:#0f4c5c;border:none;font-weight:800;text-decoration:none;padding:4px 12px;">${ui('Install', 'इंस्टॉल')}</a>
             </div>`
          : ''
      }

      <main class="main-viewport" id="mainViewport">
        ${viewportHtml}
      </main>

      <nav class="bottom-nav no-print" aria-label="Primary Tabs">
        <button type="button" class="bottom-tab ${state.tab === 'dashboard' ? 'active' : ''}" data-tab="dashboard">
          <span class="tab-ico">📊</span>
          <span>${ui('Dashboard', 'डैशबोर्ड')}</span>
        </button>
        <button type="button" class="bottom-tab ${state.tab === 'notes' ? 'active' : ''}" data-tab="notes">
          <span class="tab-ico">📖</span>
          <span>${ui('Notes & E-Books', 'नोट्स व ई-बुक')}</span>
        </button>
        <button type="button" class="bottom-tab ${state.tab === 'revision' ? 'active' : ''}" data-tab="revision">
          <span class="tab-ico">⚡</span>
          <span>${ui('Revision', 'क्विक रिवीज़न')}</span>
        </button>
        <button type="button" class="bottom-tab ${state.tab === 'tests' ? 'active' : ''}" data-tab="tests">
          <span class="tab-ico">📝</span>
          <span>${ui('Tests', 'टेस्ट व सेट्स')}</span>
        </button>
      </nav>

      ${renderNavDrawerHtml()}
      ${renderPrintStudioModalHtml()}
      ${renderSettingsModalHtml()}
      ${renderStudentProfileModalHtml()}
      ${renderShareApkModalHtml()}
      ${renderUnifiedUpdateModalHtml()}
      ${renderBottomSheetPickerHtml()}
      ${renderNoticeDrawerHtml()}
      ${renderSnapFlashcardModalHtml()}
      ${renderFormulaPocketSheetModalHtml()}
      ${renderChapterFlashcardsModalHtml()}
      ${renderChapterQuizModalHtml()}
      ${renderTopicRecallGateModalHtml()}
      ${renderStreakBreakdownModalHtml()}
      ${renderTargetSetupModalHtml()}
      ${renderOnboardingWizardModalHtml()}
      ${renderFloatingAiTutorHtml()}
      ${renderScreenCropOverlayHtml()}
      <input type="file" id="hiddenDiagramPicker" accept="image/*" style="display:none;" />
    </div>
    <div class="print-paper-only" id="printPaperHost"></div>
  `;

  document.querySelectorAll<HTMLInputElement>('input[type="checkbox"][data-indeterminate="true"]').forEach((cb) => {
    cb.indeterminate = true;
  });
  bindEvents();
  if (state.tab === 'dashboard') {
    mountDashboardD3Charts();
  }
  if (state.tab === 'notes' && state.chapterSearchOpen && state.chapterSearchQuery.trim()) {
    applyWebChapterSearch(state.chapterSearchQuery, 0);
  }
}

let dashChartsResizeBound = false;

function mountDashboardD3Charts(): void {
  const chHost = document.getElementById('d3ChapterChartHost');
  const trendHost = document.getElementById('d3TrendChartHost');
  if (!chHost && !trendHost) return;

  const subs = getVisibleSubjects();
  const curThemeAttr = document.documentElement.getAttribute('data-theme') || '';
  const isDark = ['amoled', 'high-contrast', 'navy', 'forest'].includes(curThemeAttr);
  const isEnglishUi = state.settings.studyMedium === 'en';
  const chProg = getOverallChapterCompletionProgress();

  const subjectData = subs.map((s) => {
    const completed = getSubjectCompletedChaptersCount(s.id);
    const total = s.chapterSummaries.length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    const label = formatSubjectDisplayName(s);
    return {
      subjectId: s.id,
      label,
      completed,
      total,
      pct,
      isRtl: false,
    };
  });

  const enabledHistory = state.analytics.history
    .filter((h) => isSubjectEnabled(h.subjectId))
    .map((h) => {
      const sObj = subs.find((x) => x.id === h.subjectId);
      const subjectLabel = sObj ? formatSubjectDisplayName(sObj) : h.subjectHindi || h.subjectId;
      return {
        id: h.id,
        title: h.title,
        subjectId: h.subjectId,
        subjectLabel,
        percentage: Math.max(0, Math.min(100, Math.round(h.percentage || 0))),
        mcqEarned: h.mcqEarned || 0,
        mcqMax: h.mcqMax || 0,
        subjEarned: h.subjEarned || 0,
        subjMax: h.subjMax || 0,
        date: h.date || '',
      };
    });

  const activeFilter =
    state.dashTrendSubject === 'all' ||
    enabledHistory.some((h) => h.subjectId === state.dashTrendSubject)
      ? state.dashTrendSubject
      : 'all';

  const chartOpts: DashboardChartsOptions = {
    isDark,
    isEnglishUi,
    overallCompleted: chProg.completed,
    overallTotal: chProg.total,
    overallPct: chProg.pct,
    subjects: subjectData,
    history: enabledHistory,
    selectedTrendSubject: activeFilter,
    onSelectSubject: (subjectId: string) => {
      state.activeSubjectId = subjectId;
      state.activeScope = 'single';
      state.notesViewMode = 'units';
      state.notesFullScreen = false;
      state.tab = 'notes';
      void ensureSubjectLoaded(subjectId).then(() => {
        renderApp();
      });
    },
    onStartFirstTest: () => {
      state.tab = 'tests';
      state.testHubSubjectId = null;
      renderApp();
    },
  };

  if (chHost) renderD3ChapterCompletionChart(chHost, chartOpts);
  if (trendHost) renderD3PerformanceTrendChart(trendHost, chartOpts);

  if (!dashChartsResizeBound) {
    dashChartsResizeBound = true;
    let timer: number | null = null;
    window.addEventListener('resize', () => {
      if (state.tab !== 'dashboard') return;
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (state.tab === 'dashboard') mountDashboardD3Charts();
      }, 160);
    });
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

function triggerDirectNotesPdfDownload(): void {
  const bridge = getNativeBridge() as (NativeAndroidBridge & { downloadA4PdfFromWeb?: () => void }) | undefined;
  if (bridge && typeof bridge.downloadA4PdfFromWeb === 'function') {
    bridge.downloadA4PdfFromWeb();
    return;
  }
  if (bridge && typeof bridge.saveSilentPdf === 'function') {
    bridge.saveSilentPdf();
    return;
  }
  state.pdfStatusToast = ui(
    'Preparing Pure-White A4 PDF… Select “Save as PDF” in your browser dialog (on Android APK this saves silently to Downloads/BSEB_Topper_Studio/).',
    'शुद्ध सफेद A4 PDF तैयार हो रहा है… ब्राउज़र में “Save as PDF” चुनें (Android APK में यह सीधे Downloads/BSEB_Topper_Studio/ में सेव होता है)।',
  );
  triggerPrintExport();
}

async function triggerShareNotesPdf(): Promise<void> {
  const bridge = getNativeBridge() as (NativeAndroidBridge & { shareA4PdfFromWeb?: () => void }) | undefined;
  if (bridge && typeof bridge.shareA4PdfFromWeb === 'function') {
    bridge.shareA4PdfFromWeb();
    return;
  }
  if (bridge && typeof bridge.sharePdfFile === 'function') {
    bridge.sharePdfFile();
    return;
  }
  const sub = state.subjectCache.get(state.activeSubjectId);
  const ch = sub?.chapters.find((c) => c.id === state.activeChapterId) || sub?.chapters[0];
  const title = ch ? `${sub?.nameEnglish || 'BSEB'} Ch ${ch.id} — ${ch.titleEnglish || ch.titleHindi}` : 'BSEB Topper Studio A4 Notes';
  if (navigator.share) {
    try {
      await navigator.share({
        title: `${title} — BSEB Topper Studio`,
        text: `Study ${title} on BSEB Topper Studio (Class 12 NCERT Notes, PYQs & 2027 Expected Questions).`,
        url: window.location.href,
      });
      state.pdfStatusToast = ui('✓ Share sheet opened!', '✓ शेयर शीट खुल गई!');
      renderApp();
      return;
    } catch {
      // user cancelled
    }
  }
  state.pdfStatusToast = ui(
    'Opening Pure-White A4 PDF sheet so you can save and share the PDF.',
    'नोट्स PDF सेव व शेयर करने के लिए शुद्ध सफेद A4 PDF खुल रहा है।',
  );
  triggerPrintExport();
}

function triggerPrintExport(): void {
  const doPrint = () => {
    state.print.realPhysicalScale = false;
    state.notesFullScreen = false;
    renderApp();
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        window.print();
      });
    });
  };

  if (state.tab !== 'notes' || state.notesViewMode !== 'reader') {
    state.tab = 'notes';
    state.notesViewMode = 'reader';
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
  // Personalized ☰ Navigation Drawer & Quick Actions
  const openNavDrawer = () => {
    state.navDrawerOpen = true;
    renderApp();
  };
  const closeNavDrawer = () => {
    if (!state.navDrawerOpen) return;
    state.navDrawerOpen = false;
    renderApp();
  };
  document.getElementById('btnOpenNavDrawer')?.addEventListener('click', openNavDrawer);
  document.getElementById('btnTopBarUserName')?.addEventListener('click', openStudentProfileModal);
  document.getElementById('btnNavDrawerProfileCard')?.addEventListener('click', openStudentProfileModal);
  document.getElementById('btnNavDrawerProfile')?.addEventListener('click', openStudentProfileModal);
  document.getElementById('btnSettingsOpenProfile')?.addEventListener('click', openStudentProfileModal);
  document.querySelectorAll<HTMLButtonElement>('[data-quick-open-drawer]').forEach((btn) => {
    btn.addEventListener('click', openNavDrawer);
  });
  document.getElementById('btnCloseNavDrawer')?.addEventListener('click', closeNavDrawer);
  document.getElementById('navDrawerBackdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeNavDrawer();
  });
  document.getElementById('btnNavDrawerNotices')?.addEventListener('click', () => {
    state.navDrawerOpen = false;
    state.noticesDrawerOpen = true;
    renderApp();
    void loadOfficialNotices(false);
  });
  document.getElementById('btnNavDrawerOpenTutor')?.addEventListener('click', () => {
    state.navDrawerOpen = false;
    state.settings.floatingAiBubbleEnabled = true;
    saveSettings(state.settings);
    openOrToggleFloatingAi(true);
  });
  document.getElementById('switchNavDrawerFloatingAi')?.addEventListener('change', (ev) => {
    const checked = Boolean((ev.currentTarget as HTMLInputElement).checked);
    state.settings.floatingAiBubbleEnabled = checked;
    saveSettings(state.settings);
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.setFloatingAiBubbleEnabled === 'function') {
      try {
        bridge.setFloatingAiBubbleEnabled(checked);
      } catch {
        // fallback to in-app floating widget
      }
    }
    if (checked) {
      state.floatingAiOpen = true;
      state.floatingAiMinimized = false;
      state.navDrawerOpen = false;
      triggerCompletionPop(ui('Floating AI Tutor ON', 'फ़्लोटिंग AI ट्यूटर चालू'));
    } else {
      state.floatingAiOpen = false;
      state.floatingAiMinimized = false;
      stopSpeechReadAloud(true);
      triggerCompletionPop(ui('Floating AI Tutor OFF', 'फ़्लोटिंग AI ट्यूटर बंद'));
    }
    renderApp();
  });
  document.getElementById('btnNavDrawerFormulaSheet')?.addEventListener('click', () => {
    state.navDrawerOpen = false;
    const candidate = state.tab === 'revision' ? state.qrSubjectId : state.activeSubjectId;
    const targetSub = ['physics', 'chemistry', 'biology', 'mathematics'].includes(candidate) ? candidate : 'physics';
    void openFormulaPocketSheet(targetSub, 'all');
  });
  document.getElementById('btnNavDrawerToggleBookmarks')?.addEventListener('click', () => {
    state.navDrawerBookmarksOpen = !state.navDrawerBookmarksOpen;
    renderApp();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-nav-bm-sub]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const subId = btn.dataset.navBmSub || 'biology';
      const chId = Number(btn.dataset.navBmCh || 1);
      state.navDrawerOpen = false;
      state.tab = 'notes';
      state.notesTopMode = 'notes';
      state.activeSubjectId = subId;
      state.activeScope = 'single';
      state.activeChapterId = chId;
      state.activeSelectedChapterIds = new Set([chId]);
      const loaded = await ensureSubjectLoaded(subId);
      const foundCh = loaded.chapters.find((c) => c.id === chId);
      if (foundCh) state.activeUnitId = foundCh.unitId;
      state.notesViewMode = 'reader';
      renderApp();
      document.getElementById('mainViewport')?.scrollTo(0, 0);
    });
  });
  document.getElementById('btnNavDrawerThemeCycle')?.addEventListener('click', () => {
    cycleStudyReadingTheme();
  });
  document.getElementById('btnNavDrawerSettings')?.addEventListener('click', () => {
    state.navDrawerOpen = false;
    syncFocusShieldConfigWithNative(false);
    state.settingsModalOpen = true;
    renderApp();
  });

  // Dedicated Student Profile Modal events
  const closeStudentProfile = () => {
    state.profileModalOpen = false;
    renderApp();
  };
  document.getElementById('btnCloseStudentProfile')?.addEventListener('click', closeStudentProfile);
  document.getElementById('studentProfileBackdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeStudentProfile();
  });
  const profNameInput = document.getElementById('inputProfileStudentName') as HTMLInputElement | null;
  if (profNameInput) {
    profNameInput.addEventListener('input', () => {
      state.profileDraft.studentName = profNameInput.value.slice(0, 48);
    });
  }
  document.querySelectorAll<HTMLButtonElement>('[data-profile-avatar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.profileDraft.studentAvatar = btn.dataset.profileAvatar || 'scholar';
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-profile-score]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sc = Number(btn.dataset.profileScore || 90);
      if ([75, 85, 90, 95].includes(sc)) {
        state.profileDraft.targetBoardScore = sc;
        renderApp();
      }
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-profile-medium]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.profileDraft.studyMedium = btn.dataset.profileMedium === 'en' ? 'en' : 'hi';
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-profile-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.profileSub || '';
      if (!sid) return;
      const cur = new Set(state.profileDraft.enabledSubjects);
      if (cur.has(sid)) {
        if (cur.size > 1) cur.delete(sid);
      } else {
        cur.add(sid);
      }
      state.profileDraft.enabledSubjects = Array.from(cur);
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-profile-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = Number(btn.dataset.profileGoal || 25);
      if ([15, 25, 40, 60].includes(g)) {
        state.profileDraft.dailyTargetGoal = g;
        renderApp();
      }
    });
  });
  document.getElementById('btnProfilePinWidget')?.addEventListener('click', () => {
    triggerPinCountdownWidget('profile');
  });
  document.getElementById('btnProfileOpenSettings')?.addEventListener('click', () => {
    state.profileModalOpen = false;
    syncFocusShieldConfigWithNative(false);
    state.settingsModalOpen = true;
    renderApp();
  });
  document.getElementById('btnSaveStudentProfile')?.addEventListener('click', () => {
    const d = state.profileDraft;
    const cleanName = d.studentName.trim().slice(0, 48) || 'Tanveer';
    const langSub: ActiveLanguageSubject = d.enabledSubjects.includes('urdu') && !d.enabledSubjects.includes('hindi') ? 'urdu' : 'hindi';
    const enabled = sanitizeEnabledSubjects(d.enabledSubjects, langSub);
    state.settings.studentName = cleanName;
    state.settings.studentAvatar = d.studentAvatar || 'scholar';
    state.settings.targetBoardScore = d.targetBoardScore || 90;
    state.settings.studyMedium = d.studyMedium;
    state.settings.activeLanguageSubject = langSub;
    state.settings.enabledSubjects = enabled;
    state.settings.dailyTargetGoal = d.dailyTargetGoal || 25;
    state.targetDailyGoal = state.settings.dailyTargetGoal;
    const snappedQ = ([15, 25, 40, 60].includes(state.settings.dailyTargetGoal) ? state.settings.dailyTargetGoal : 25) as 15 | 25 | 40 | 60;
    state.targetPlan = {
      ...state.targetPlan,
      questionsGoal: snappedQ,
      pacePreset: snappedQ >= 40 ? 'topper' : snappedQ <= 15 ? 'sprint' : 'standard',
    };
    saveDailyTargetPlan(state.targetPlan);
    if (!enabled.includes(state.activeSubjectId)) {
      state.activeSubjectId = enabled[0] || 'biology';
      state.qrSubjectId = state.activeSubjectId;
      state.boardSubId = state.activeSubjectId;
    }
    saveSettings(state.settings);
    const bridge = getNativeBridge();
    try {
      bridge?.setStudentName?.(cleanName);
      bridge?.setTargetBoardScore?.(state.settings.targetBoardScore);
    } catch {
      // ignore bridge error
    }
    state.profileModalOpen = false;
    triggerCompletionPop(ui(`✓ Profile saved — Aiming ${state.settings.targetBoardScore}%+!`, `✓ प्रोफ़ाइल सहेजी गई — लक्ष्य ${state.settings.targetBoardScore}%+!`));
    renderApp();
  });

  document.getElementById('btnOpenSettings')?.addEventListener('click', () => {
    state.settingsModalOpen = true;
    renderApp();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-quick-cycle-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      cycleStudyReadingTheme();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-quick-open-settings]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settingsModalOpen = true;
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-quick-open-notices]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.noticesDrawerOpen = true;
      renderApp();
      void loadOfficialNotices(false);
    });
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
          title: 'BSEB Topper Studio — Class 12 Offline APK',
          text: 'Download BSEB Topper Studio (Bihar Board Class 12 Notes, 2011–2026 PYQs, 2027 Expected Questions & CBT Tests APK):',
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
  document.querySelectorAll<HTMLButtonElement>('[data-toggle-settings-dd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.toggleSettingsDd as 'theme' | 'medium' | 'subjects' | 'evaluator' | 'target';
      state.settingsDropdownOpen = state.settingsDropdownOpen === target ? null : target;
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-def-evaluator]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextEval = btn.dataset.defEvaluator === 'small_ai' ? 'small_ai' : 'rubric';
      state.settings.subjectiveEvaluator = nextEval;
      state.settingsDropdownOpen = null;
      saveSettings(state.settings);
      if (nextEval === 'small_ai' && state.aiModelState !== 'SMALL_MODEL_ACTIVE') {
        state.settingsToastText = ui(
          'Small AI Evaluator selected. Download the ~350 MB model below (NCERT Rubric used until ready).',
          'स्मॉल AI मूल्यांकन चुना गया। नीचे ~350 MB मॉडल डाउनलोड करें (तब तक NCERT रुब्रिक सक्रिय रहेगा)।',
        );
      } else {
        state.settingsToastText =
          nextEval === 'small_ai'
            ? ui('2M/5M Evaluator set to Small On-Device AI Model.', '2M/5M मूल्यांकन: स्मॉल ऑन-डिवाइस AI मॉडल सक्रिय।')
            : ui('2M/5M Evaluator set to NCERT Rubric (0 MB).', '2M/5M मूल्यांकन: NCERT रुब्रिक (0 MB) सक्रिय।');
      }
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-theme-pill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextMode = (btn.dataset.themePill as ThemeMode) || 'light';
      state.settings.themeMode = nextMode;
      saveSettings(state.settings);
      applyDocumentTheme(nextMode, state.settings.accentColor, state.settings.uiScale);
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-accent-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settings.accentColor = btn.dataset.accentPick || '';
      saveSettings(state.settings);
      applyDocumentTheme(state.settings.themeMode, state.settings.accentColor, state.settings.uiScale);
      renderApp();
    });
  });
  document.getElementById('inputCustomAccent')?.addEventListener('input', (e) => {
    const val = (e.currentTarget as HTMLInputElement).value;
    if (/^#[0-9a-fA-F]{6}$/.test(val)) {
      state.settings.accentColor = val;
      saveSettings(state.settings);
      applyDocumentTheme(state.settings.themeMode, val, state.settings.uiScale);
    }
  });
  document.getElementById('inputCustomAccent')?.addEventListener('change', () => {
    renderApp();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-ui-scale]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextScale = Number(btn.dataset.uiScale || 1);
      state.settings.uiScale = [0.9, 1, 1.12, 1.25].includes(nextScale) ? nextScale : 1;
      saveSettings(state.settings);
      applyDocumentTheme(state.settings.themeMode, state.settings.accentColor, state.settings.uiScale);
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-def-medium]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settings.studyMedium = btn.dataset.defMedium === 'en' ? 'en' : 'hi';
      state.settingsDropdownOpen = null;
      saveSettings(state.settings);
      state.qrMatch = null;
      renderApp();
    });
  });
  document.querySelectorAll<HTMLInputElement>('.settings-sub-check').forEach((cb) => {
    cb.addEventListener('change', async () => {
      const subId = cb.value;
      const current = new Set(state.settings.enabledSubjects);
      if (cb.checked) {
        current.add(subId);
      } else {
        if (current.size <= 1) {
          cb.checked = true;
          state.settingsToastText = ui('Keep at least 1 subject active.', 'कम से कम 1 विषय सक्रिय रखें।');
          renderApp();
          return;
        }
        current.delete(subId);
      }
      state.settings.enabledSubjects = Array.from(current);
      if (current.has('urdu') && !current.has('hindi')) {
        state.settings.activeLanguageSubject = 'urdu';
      } else if (current.has('hindi') && !current.has('urdu')) {
        state.settings.activeLanguageSubject = 'hindi';
      }
      const fallbackSub = state.settings.enabledSubjects[0] || 'biology';
      if (!current.has(state.settings.defaultSubjectId)) state.settings.defaultSubjectId = fallbackSub;
      if (!current.has(state.builderSubjectId)) {
        state.builderSubjectId = fallbackSub;
        state.builderSelectedChapters.clear();
      }
      if (!current.has(state.qrSubjectId)) {
        state.qrSubjectId = fallbackSub;
        state.qrChapterId = 1;
        state.qrSelectedChapters.clear();
        state.qrMatch = null;
      }
      if (!current.has(state.boardSubId)) state.boardSubId = fallbackSub;
      if (!current.has(state.pyqSubjectId)) state.pyqSubjectId = fallbackSub;
      if (!current.has(state.activeSubjectId)) {
        state.activeSubjectId = fallbackSub;
        const loaded = await ensureSubjectLoaded(fallbackSub);
        state.activeChapterId = loaded.chapters[0]?.id || 1;
        state.activeUnitId = loaded.units[0]?.id || '';
      }
      state.practiceSetsCatalogCache = null;
      state.settingsToastText = '';
      saveSettings(state.settings);
      renderApp();
    });
  });
  document.getElementById('btnSettingsVersionTap')?.addEventListener('click', () => {
    if (state.settingsCrashLogUnlocked) return;
    state.settingsVersionTapCount += 1;
    const rem = 7 - state.settingsVersionTapCount;
    if (rem <= 0) {
      state.settingsCrashLogUnlocked = true;
      state.settingsToastText = ui('Crash Diagnostics Log unlocked!', 'क्रैश डायग्नोस्टिक्स लॉग अनलॉक हो गया!');
    } else if (rem <= 4) {
      state.settingsToastText = ui(
        `Tap ${rem} more time${rem > 1 ? 's' : ''} to unlock Crash Log`,
        `क्रैश लॉग अनलॉक करने के लिए ${rem} बार और टैप करें`,
      );
    }
    renderApp();
  });
  document.getElementById('btnToggleWebCrashLog')?.addEventListener('click', () => {
    state.settingsCrashLogOpen = !state.settingsCrashLogOpen;
    renderApp();
  });

  // Floating AI Explainer + Offline AI Model Controls
  const openOrToggleFloatingAi = (forceOpen = false): void => {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.toggleFloatingAiTutor === 'function') {
      try {
        bridge.toggleFloatingAiTutor(forceOpen ? 'open' : 'toggle');
      } catch {
        // fallback to in-app floating card below
      }
    }
    if (forceOpen) {
      state.floatingAiOpen = true;
      state.floatingAiMinimized = false;
    } else if (!state.floatingAiOpen) {
      state.floatingAiOpen = true;
      state.floatingAiMinimized = false;
    } else if (state.floatingAiMinimized) {
      state.floatingAiMinimized = false;
    } else {
      state.floatingAiOpen = false;
    }
    renderApp();
  };

  document.getElementById('btnOpenNoticeDrawer')?.addEventListener('click', () => {
    state.noticesDrawerOpen = true;
    renderApp();
    void loadOfficialNotices(true);
  });

  document.getElementById('btnCloseNoticeDrawer')?.addEventListener('click', () => {
    state.noticesDrawerOpen = false;
    renderApp();
  });

  document.getElementById('noticeDrawerBackdrop')?.addEventListener('click', (ev) => {
    if (ev.target === ev.currentTarget) {
      state.noticesDrawerOpen = false;
      renderApp();
    }
  });

  document.querySelectorAll<HTMLButtonElement>('[data-notice-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.noticeTab === 'updates' ? 'updates' : 'notices';
      state.noticesActiveTab = t;
      renderApp();
    });
  });

  document.getElementById('btnRefreshNotices')?.addEventListener('click', () => {
    void loadOfficialNotices(true);
  });

  document.getElementById('btnMarkAllNoticesRead')?.addEventListener('click', () => {
    const allIds = Array.from(new Set([...state.noticesSeenIds, ...state.notices.map((n) => n.id)]));
    state.noticesSeenIds = allIds;
    saveSeenNoticeIds(allIds);
    renderApp();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-notice-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.noticeCat as NoticeCategoryFilter | undefined;
      if (cat) {
        state.noticesCategoryFilter = cat;
        renderApp();
      }
    });
  });

  document.querySelectorAll<HTMLElement>('[data-notice-read]').forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.dataset.noticeRead;
      if (id && !state.noticesSeenIds.includes(id)) {
        state.noticesSeenIds = [...state.noticesSeenIds, id];
        saveSeenNoticeIds(state.noticesSeenIds);
        renderApp();
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-cd-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.cdSub;
      if (sid) {
        state.countdownSubjectId = sid;
        renderApp();
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-notes-top-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.notesTopMode === 'ebooks' ? 'ebooks' : 'notes';
      state.notesTopMode = m;
      state.ebookSelectedSubjectId = null;
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-ebook-pick-subject]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.ebookPickSubject;
      if (sid) {
        state.ebookSelectedSubjectId = sid;
        renderApp();
      }
    });
  });

  document.getElementById('btnEbookSubpageBack')?.addEventListener('click', () => {
    state.ebookSelectedSubjectId = null;
    renderApp();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-ebook-dl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ebookId = btn.dataset.ebookDl || '';
      const url = btn.dataset.ebookUrl || '';
      const title = btn.dataset.ebookTitle || ebookId;
      if (!ebookId || !url) return;
      const bridge = getNativeBridge();
      if (bridge && typeof bridge.downloadOfficialEbook === 'function') {
        state.downloadingEbookIds.add(ebookId);
        renderApp();
        try {
          const res = bridge.downloadOfficialEbook(ebookId, url, title);
          if (res === 'already_downloaded' || res === 'downloaded') {
            state.downloadingEbookIds.delete(ebookId);
            state.downloadedEbookIds[ebookId] = true;
            saveDownloadedEbooks(state.downloadedEbookIds);
            renderApp();
          }
        } catch {
          state.downloadingEbookIds.delete(ebookId);
          renderApp();
        }
        return;
      }
      // Web browser fallback: trigger direct PDF download and flip immediately to View PDF
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.download = `${ebookId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      state.downloadedEbookIds[ebookId] = true;
      saveDownloadedEbooks(state.downloadedEbookIds);
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-ebook-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ebookId = btn.dataset.ebookView || '';
      const url = btn.dataset.ebookUrl || '';
      const bridge = getNativeBridge();
      if (bridge && typeof bridge.openDownloadedEbook === 'function') {
        try {
          if (bridge.openDownloadedEbook(ebookId)) return;
        } catch {
          // fallback to link
        }
      }
      if (url) {
        const a = document.createElement('a');
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    });
  });

  document.getElementById('btnToggleFloatingAi')?.addEventListener('click', () => {
    openOrToggleFloatingAi(false);
  });

  document.getElementById('switchSettingsFloatingAi')?.addEventListener('change', (ev) => {
    const checked = Boolean((ev.currentTarget as HTMLInputElement).checked);
    state.settings.floatingAiBubbleEnabled = checked;
    saveSettings(state.settings);
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.setFloatingAiBubbleEnabled === 'function') {
      try {
        bridge.setFloatingAiBubbleEnabled(checked);
      } catch {
        // fallback to in-app floating widget
      }
    }
    if (checked) {
      state.floatingAiOpen = true;
      state.floatingAiMinimized = true;
      triggerCompletionPop(ui('Floating AI Bubble ON', 'फ़्लोटिंग AI बबल चालू'));
    } else {
      state.floatingAiOpen = false;
      state.floatingAiMinimized = false;
      stopSpeechReadAloud(true);
      triggerCompletionPop(ui('Floating AI Bubble OFF', 'फ़्लोटिंग AI बबल बंद'));
    }
    renderApp();
  });

  document.getElementById('btnSettingsLaunchFloatingAi')?.addEventListener('click', () => {
    state.settingsModalOpen = false;
    state.settings.floatingAiBubbleEnabled = true;
    saveSettings(state.settings);
    openOrToggleFloatingAi(true);
  });

  document.querySelectorAll<HTMLButtonElement>('[data-ai-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tier: 'lite' | 'standard' = btn.dataset.aiTier === 'standard' ? 'standard' : 'lite';
      state.aiModelTier = tier;
      state.settings.aiModelTier = tier;
      state.aiModelTotalMb = tier === 'standard' ? 350 : 180;
      saveSettings(state.settings);
      try {
        const res = getNativeBridge()?.setAiModelTier?.(tier);
        if (res) applyAiModelStatusPayload(res);
      } catch {
        // ignore bridge error
      }
      renderApp();
    });
  });

  document.getElementById('btnAiModelDownload')?.addEventListener('click', () => {
    controlOfflineAiModelDownload('start');
  });

  document.getElementById('btnAiModelPause')?.addEventListener('click', () => {
    controlOfflineAiModelDownload('pause');
  });

  document.getElementById('btnAiModelRemove')?.addEventListener('click', () => {
    controlOfflineAiModelDownload('remove');
  });

  // Focus Shield Settings (Block Insta Reels & YT Shorts + Home Widget)
  const applyFocusShieldToggle = () => {
    saveSettings(state.settings);
    syncFocusShieldConfigWithNative(true);
    renderApp();
  };
  document.getElementById('switchFocusShieldMaster')?.addEventListener('change', (ev) => {
    state.settings.focusShieldEnabled = Boolean((ev.currentTarget as HTMLInputElement).checked);
    state.settingsToastText = state.settings.focusShieldEnabled
      ? ui('🛡️ Focus Shield enabled for Instagram Reels & YouTube Shorts.', '🛡️ फ़ोकस शील्ड सक्रिय हो गया है।')
      : ui('Focus Shield paused.', 'फ़ोकस शील्ड बंद किया गया।');
    applyFocusShieldToggle();
  });
  document.getElementById('switchFocusShieldInsta')?.addEventListener('change', (ev) => {
    state.settings.focusShieldBlockInstaReels = Boolean((ev.currentTarget as HTMLInputElement).checked);
    applyFocusShieldToggle();
  });
  document.getElementById('switchFocusShieldYt')?.addEventListener('change', (ev) => {
    state.settings.focusShieldBlockYtShorts = Boolean((ev.currentTarget as HTMLInputElement).checked);
    applyFocusShieldToggle();
  });
  document.getElementById('switchFocusShieldAutoTimer')?.addEventListener('change', (ev) => {
    state.settings.focusShieldAutoTimer = Boolean((ev.currentTarget as HTMLInputElement).checked);
    applyFocusShieldToggle();
  });
  document.getElementById('btnSettingsEnableFocusShieldPerm')?.addEventListener('click', () => {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.openFocusShieldAccessibilitySettings === 'function') {
      try {
        bridge.openFocusShieldAccessibilitySettings();
        return;
      } catch {
        // fallback toast below
      }
    }
    state.settingsToastText = ui(
      'On Android APK: Opens Settings → Accessibility → Installed Apps → "BSEB Focus Shield" (blocks Insta Reels & YT Shorts only; regular YouTube stays open).',
      'Android APK में: सेटिंग्स → Accessibility → "BSEB Focus Shield" चालू करें (केवल रील्स व शॉर्ट्स ब्लॉक होंगे, सामान्य YouTube चलता रहेगा)।',
    );
    renderApp();
  });
  document.getElementById('btnSettingsPinWidget')?.addEventListener('click', () => {
    triggerPinCountdownWidget('settings');
  });

  document.getElementById('btnFloatingAiOpacity')?.addEventListener('click', () => {
    state.floatingAiOpacityIdx = (state.floatingAiOpacityIdx + 1) % 3;
    renderApp();
  });
  document.getElementById('btnFloatingAiMin')?.addEventListener('click', () => {
    state.floatingAiMinimized = true;
    renderApp();
  });
  document.getElementById('btnFloatingAiClose')?.addEventListener('click', () => {
    state.floatingAiOpen = false;
    state.floatingAiMinimized = false;
    state.settings.floatingAiBubbleEnabled = false;
    saveSettings(state.settings);
    stopSpeechReadAloud(true);
    renderApp();
  });
  document.getElementById('btnFloatingAiListen')?.addEventListener('click', () => {
    if (state.ttsPlaying && state.ttsActiveSource === 'floating_ai') {
      stopSpeechReadAloud();
      return;
    }
    const textToRead = (state.floatingAiOutput || state.floatingAiInput || '').trim();
    if (textToRead) {
      speakTextOffline(textToRead, '', 'floating_ai');
    }
  });
  document.getElementById('btnFloatingAiSpeed')?.addEventListener('click', () => {
    const rates = [0.85, 1.0, 1.25];
    const idx = rates.findIndex((r) => Math.abs(r - state.settings.ttsSpeechRate) < 0.05);
    const next = rates[(idx + 1) % rates.length];
    setTtsSpeechRate(next);
    if (state.ttsPlaying && state.ttsActiveSource === 'floating_ai') {
      const txt = (state.floatingAiOutput || state.floatingAiInput || '').trim();
      if (txt) speakTextOffline(txt, '', 'floating_ai');
    }
  });
  const floatingAiInputEl = document.getElementById('floatingAiInput') as HTMLTextAreaElement | null;
  if (floatingAiInputEl) {
    floatingAiInputEl.addEventListener('input', () => {
      state.floatingAiInput = floatingAiInputEl.value;
    });
  }
  const floatingAiFileInput = document.getElementById('floatingAiWebOcrInput') as HTMLInputElement | null;
  if (floatingAiFileInput) {
    floatingAiFileInput.addEventListener('change', async () => {
      const file = floatingAiFileInput.files?.[0];
      if (!file) return;
      state.floatingAiStatus = ui('Scanning image with OCR...', 'इमेज से टेक्स्ट स्कैन हो रहा है...');
      renderApp();
      let extracted = '';
      try {
        const winAny = window as unknown as {
          TextDetector?: new () => { detect: (src: ImageBitmap) => Promise<Array<{ rawValue?: string }>> };
        };
        if (typeof winAny.TextDetector === 'function' && typeof createImageBitmap === 'function') {
          const bmp = await createImageBitmap(file);
          const detector = new winAny.TextDetector();
          const blocks = await detector.detect(bmp);
          extracted = blocks.map((b) => String(b.rawValue || '').trim()).filter(Boolean).join('\n').trim();
        }
      } catch {
        // fallback below
      }
      if (extracted) {
        state.floatingAiInput = extracted;
        state.floatingAiStatus = ui('✓ Text recognized from photo! Tap Explain.', '✓ फ़ोटो से टेक्स्ट स्कैन हो गया! अब समझाओ दबाएँ।');
      } else {
        state.floatingAiStatus = ui(
          `📷 Photo loaded (${file.name}). Full ML Kit Hindi+English OCR runs on Android APK — or type/paste text above.`,
          `📷 फ़ोटो लोड हुई (${file.name})। पूर्ण ML Kit हिंदी+English OCR Android APK में चलता है — या ऊपर टेक्स्ट लिखें/पेस्ट करें।`,
        );
      }
      renderApp();
    });
  }
  document.getElementById('btnFloatingAiOcr')?.addEventListener('click', () => {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.captureAndRecognizeAnswer === 'function') {
      state.floatingAiStatus = ui(
        'Opening ML Kit OCR Scanner (Hindi + English)...',
        'ML Kit OCR स्कैनर खुल रहा है (हिंदी + English)...',
      );
      renderApp();
      try {
        bridge.captureAndRecognizeAnswer('floating_tutor');
        return;
      } catch {
        // fallback to Web photo OCR picker
      }
    }
    if (floatingAiFileInput) {
      floatingAiFileInput.value = '';
      floatingAiFileInput.click();
      return;
    }
    const captured = captureVisibleScreenTextForTutor();
    if (captured) {
      state.floatingAiInput = captured;
      state.floatingAiStatus = ui('✓ Captured text from active screen', '✓ वर्तमान स्क्रीन से टेक्स्ट कैप्चर हो गया');
    }
    renderApp();
  });
  document.getElementById('btnFloatingAiGrab')?.addEventListener('click', () => {
    const captured = captureVisibleScreenTextForTutor();
    if (captured) {
      state.floatingAiInput = captured;
      state.floatingAiStatus = ui(
        '✓ Captured selected/screen text! Tap Explain Simply.',
        '✓ चयनित/स्क्रीन टेक्स्ट कैप्चर हो गया! अब समझाओ दबाएँ।',
      );
    } else {
      state.floatingAiStatus = ui(
        'Highlight any paragraph or question on screen, then tap ✂️ Grab Text.',
        'स्क्रीन पर कोई भी पैराग्राफ़ या प्रश्न चुनें, फिर ✂️ टेक्स्ट लें दबाएँ।',
      );
    }
    renderApp();
  });
  document.getElementById('btnFloatingAiSelectArea')?.addEventListener('click', () => {
    startScreenAreaCropSelection();
  });
  document.getElementById('btnFloatingAiExplain')?.addEventListener('click', () => {
    triggerFloatingAiExplainCurrentQuery();
  });

  // Interactive Screen-Area Crop Box Overlay: smooth 60fps drag & 8-handle resize
  if (state.screenCrop.active) {
    const cropBox = document.getElementById('screenCropBox') as HTMLElement | null;
    const cropDims = document.getElementById('screenCropDims') as HTMLElement | null;
    const shadeTop = document.querySelector<HTMLElement>('[data-crop-shade="top"]');
    const shadeBottom = document.querySelector<HTMLElement>('[data-crop-shade="bottom"]');
    const shadeLeft = document.querySelector<HTMLElement>('[data-crop-shade="left"]');
    const shadeRight = document.querySelector<HTMLElement>('[data-crop-shade="right"]');

    const syncCropDom = () => {
      const { x, y, w, h } = state.screenCrop;
      const vw = window.innerWidth || 360;
      const vh = window.innerHeight || 640;
      if (cropBox) {
        cropBox.style.left = `${x}px`;
        cropBox.style.top = `${y}px`;
        cropBox.style.width = `${w}px`;
        cropBox.style.height = `${h}px`;
      }
      if (shadeTop) shadeTop.style.height = `${Math.max(0, y)}px`;
      if (shadeBottom) {
        shadeBottom.style.top = `${Math.min(vh, y + h)}px`;
        shadeBottom.style.height = `${Math.max(0, vh - (y + h))}px`;
      }
      if (shadeLeft) {
        shadeLeft.style.top = `${y}px`;
        shadeLeft.style.width = `${Math.max(0, x)}px`;
        shadeLeft.style.height = `${Math.max(0, h)}px`;
      }
      if (shadeRight) {
        shadeRight.style.left = `${Math.min(vw, x + w)}px`;
        shadeRight.style.top = `${y}px`;
        shadeRight.style.width = `${Math.max(0, vw - (x + w))}px`;
        shadeRight.style.height = `${Math.max(0, h)}px`;
      }
      if (cropDims) {
        cropDims.textContent = `${Math.round(w)} × ${Math.round(h)} px`;
      }
    };

    if (cropBox) {
      let mode: '' | 'move' | string = '';
      let startX = 0;
      let startY = 0;
      let orig = { x: 0, y: 0, w: 0, h: 0 };

      cropBox.addEventListener('pointerdown', (ev) => {
        const handleEl = (ev.target as HTMLElement | null)?.closest<HTMLElement>('[data-handle]');
        mode = handleEl?.dataset.handle || 'move';
        startX = ev.clientX;
        startY = ev.clientY;
        orig = { ...state.screenCrop };
        try {
          cropBox.setPointerCapture(ev.pointerId);
        } catch {
          // ignore
        }
        ev.preventDefault();
      });

      cropBox.addEventListener('pointermove', (ev) => {
        if (!mode) return;
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        const vw = window.innerWidth || 360;
        const vh = window.innerHeight || 640;
        const minW = 72;
        const minH = 44;
        const pad = 8;

        let { x, y, w, h } = orig;
        if (mode === 'move') {
          x = Math.max(pad, Math.min(vw - w - pad, orig.x + dx));
          y = Math.max(pad, Math.min(vh - h - pad, orig.y + dy));
        } else {
          if (mode.includes('e')) {
            w = Math.max(minW, Math.min(vw - orig.x - pad, orig.w + dx));
          }
          if (mode.includes('s')) {
            h = Math.max(minH, Math.min(vh - orig.y - pad, orig.h + dy));
          }
          if (mode.includes('w')) {
            const maxX = orig.x + orig.w - minW;
            x = Math.max(pad, Math.min(maxX, orig.x + dx));
            w = orig.x + orig.w - x;
          }
          if (mode.includes('n')) {
            const maxY = orig.y + orig.h - minH;
            y = Math.max(pad, Math.min(maxY, orig.y + dy));
            h = orig.y + orig.h - y;
          }
        }
        state.screenCrop.x = Math.round(x);
        state.screenCrop.y = Math.round(y);
        state.screenCrop.w = Math.round(w);
        state.screenCrop.h = Math.round(h);
        syncCropDom();
      });

      const endCropDrag = () => {
        mode = '';
      };
      cropBox.addEventListener('pointerup', endCropDrag);
      cropBox.addEventListener('pointercancel', endCropDrag);
    }

    document.getElementById('btnScreenCropCancel')?.addEventListener('click', () => {
      state.screenCrop.active = false;
      state.floatingAiOpen = true;
      state.floatingAiMinimized = false;
      renderApp();
    });

    document.getElementById('btnScreenCropConfirm')?.addEventListener('click', () => {
      const rect = {
        x: state.screenCrop.x,
        y: state.screenCrop.y,
        w: state.screenCrop.w,
        h: state.screenCrop.h,
      };
      const vw = Math.max(1, window.innerWidth || 360);
      const vh = Math.max(1, window.innerHeight || 640);
      const extracted = extractTextInsideScreenRect(rect);

      state.screenCrop.active = false;
      state.floatingAiOpen = true;
      state.floatingAiMinimized = false;

      if (extracted) {
        state.floatingAiInput = extracted;
        state.floatingAiStatus = ui(
          '✓ Cropped area extracted — explaining in Aasan Bhasha...',
          '✓ चयनित क्षेत्र निकाला गया — आसान भाषा में समझाया जा रहा है...',
        );
        triggerFloatingAiExplainCurrentQuery();
        return;
      }

      // If no DOM text was inside (e.g., diagram / PDF canvas), invoke Android native crop OCR when available
      const bridge = getNativeBridge();
      if (bridge && typeof bridge.captureScreenAreaOcr === 'function') {
        state.floatingAiStatus = ui(
          '🔍 Running ML Kit / Urdu OCR on selected screen area...',
          '🔍 चयनित स्क्रीन भाग पर ML Kit / उर्दू OCR चल रहा है...',
        );
        renderApp();
        try {
          bridge.captureScreenAreaOcr(rect.x / vw, rect.y / vh, rect.w / vw, rect.h / vh);
          return;
        } catch {
          // fallback message below
        }
      }

      state.floatingAiStatus = ui(
        'No selectable text found inside that region. Frame a text paragraph or use 📷 OCR Scan.',
        'इस क्षेत्र में टेक्स्ट नहीं मिला। कृपया किसी पैराग्राफ़ को फ्रेम करें या 📷 OCR Scan उपयोग करें।',
      );
      renderApp();
    });
  }

  // Smooth pointer drag & resize for Floating AI bubble and expanded card
  const attachFloatingDrag = (handleEl: HTMLElement | null, boxEl: HTMLElement | null, isBubble: boolean): void => {
    if (!handleEl || !boxEl) return;
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let origX = 0;
    let origY = 0;
    handleEl.addEventListener('pointerdown', (ev) => {
      if ((ev.target as HTMLElement | null)?.closest('button') && !isBubble) return;
      dragging = true;
      moved = false;
      const rect = boxEl.getBoundingClientRect();
      startX = ev.clientX;
      startY = ev.clientY;
      origX = rect.left;
      origY = rect.top;
      try {
        handleEl.setPointerCapture(ev.pointerId);
      } catch {
        // ignore pointer capture failure
      }
    });
    handleEl.addEventListener('pointermove', (ev) => {
      if (!dragging) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
      if (!moved) return;
      const maxX = Math.max(8, window.innerWidth - boxEl.offsetWidth - 8);
      const maxY = Math.max(8, window.innerHeight - boxEl.offsetHeight - 8);
      const nx = Math.min(maxX, Math.max(8, origX + dx));
      const ny = Math.min(maxY, Math.max(8, origY + dy));
      boxEl.style.left = `${Math.round(nx)}px`;
      boxEl.style.top = `${Math.round(ny)}px`;
      boxEl.style.right = 'auto';
      boxEl.style.bottom = 'auto';
      state.floatingAiPos = { x: nx, y: ny };
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      if (isBubble && !moved) {
        state.floatingAiMinimized = false;
        renderApp();
      }
    };
    handleEl.addEventListener('pointerup', endDrag);
    handleEl.addEventListener('pointercancel', endDrag);
  };
  const attachFloatingResize = (handleEl: HTMLElement | null, boxEl: HTMLElement | null): void => {
    if (!handleEl || !boxEl) return;
    let resizing = false;
    let startX = 0;
    let startY = 0;
    let origW = 0;
    let origH = 0;
    handleEl.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
      resizing = true;
      const rect = boxEl.getBoundingClientRect();
      startX = ev.clientX;
      startY = ev.clientY;
      origW = rect.width;
      origH = rect.height;
      try {
        handleEl.setPointerCapture(ev.pointerId);
      } catch {
        // ignore
      }
    });
    handleEl.addEventListener('pointermove', (ev) => {
      if (!resizing) return;
      const maxW = Math.min(540, Math.max(260, window.innerWidth - 16));
      const maxH = Math.min(640, Math.max(290, Math.round(window.innerHeight * 0.84)));
      const nw = Math.min(maxW, Math.max(260, origW + (ev.clientX - startX)));
      const nh = Math.min(maxH, Math.max(290, origH + (ev.clientY - startY)));
      boxEl.style.width = `${Math.round(nw)}px`;
      boxEl.style.height = `${Math.round(nh)}px`;
      boxEl.style.maxHeight = '84vh';
      state.floatingAiSize = { w: nw, h: nh };
    });
    const endResize = () => {
      resizing = false;
    };
    handleEl.addEventListener('pointerup', endResize);
    handleEl.addEventListener('pointercancel', endResize);
  };
  const bubbleEl = document.getElementById('floatingAiBubble');
  const panelEl = document.getElementById('floatingAiPanel');
  const dragHeadEl = document.getElementById('floatingAiDragHead');
  const resizeHandleEl = document.getElementById('floatingAiResizeHandle');
  if (bubbleEl) attachFloatingDrag(bubbleEl, bubbleEl, true);
  if (dragHeadEl && panelEl) attachFloatingDrag(dragHeadEl, panelEl, false);
  if (resizeHandleEl && panelEl) attachFloatingResize(resizeHandleEl, panelEl);
  const triggerLiveOtaSync = async (): Promise<void> => {
    if (state.otaChecking) return;
    state.otaChecking = true;
    state.otaProgress = 25;
    state.otaStatusText = ui('Checking live OTA bundle manifest...', 'लाइव OTA बंडल जांचा जा रहा है...');
    renderApp();
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.applyOtaUpdate === 'function') {
      try {
        bridge.applyOtaUpdate();
        return;
      } catch {
        // fallback to web manifest fetch below
      }
    }
    try {
      const resp = await fetch(`./ota_manifest.json?ts=${Date.now()}`, { cache: 'no-store' });
      state.otaProgress = 70;
      if (!resp.ok) {
        state.otaStatusText = ui(`OTA check returned HTTP ${resp.status}.`, `OTA जांच में HTTP ${resp.status} त्रुटि।`);
      } else {
        const manifest = (await resp.json()) as { bundleVersion?: string; version?: string; fileCount?: number; generatedAt?: string };
        state.otaProgress = 100;
        const ver = manifest.bundleVersion || manifest.version || 'latest';
        const cnt = manifest.fileCount || 0;
        state.appVersion.otaBundleVersion = ver;
        if (cnt > 0) state.appVersion.otaFileCount = cnt;
        if (manifest.generatedAt) state.appVersion.otaGeneratedAt = manifest.generatedAt;
        state.otaStatusText = ui(
          `✓ Live OTA synced (Bundle ${ver} · ${cnt} offline files ready).`,
          `✓ लाइव OTA सिंक पूर्ण (बंडल ${ver} · ${cnt} ऑफ़लाइन फ़ाइलें तैयार)।`,
        );
      }
    } catch {
      state.otaProgress = 0;
      state.otaStatusText = ui('Offline mode active — bundled study data is up to date.', 'ऑफ़लाइन मोड सक्रिय — स्थानीय अध्ययन डेटा तैयार है।');
    } finally {
      state.otaChecking = false;
      renderApp();
    }
  };

  const triggerGitHubReleaseCheck = async (): Promise<void> => {
    if (state.updateChecking) return;
    state.updateChecking = true;
    state.latestRelease = null;
    state.updateStatusText = ui(
      'Checking github.com/tanveer97082/Bihar-board-notes-pro...',
      'GitHub रिलीज़ जांचा जा रहा है...',
    );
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
            releaseNotes: (data.body || 'Latest BSEB Topper Studio release.').trim(),
            publishedAt: (data.published_at || '').slice(0, 10),
            apkName: apkAsset.name || 'BSEB_Topper_Studio_Update.apk',
            apkDownloadUrl: apkAsset.browser_download_url,
            apkSizeBytes: apkAsset.size || 0,
            htmlUrl: data.html_url || '',
          };
          state.updateStatusText = `Release ${tag} found on GitHub Releases.`;
          state.settingsModalOpen = false;
          state.unifiedUpdateModalOpen = true;
        }
      }
    } catch (err) {
      state.updateStatusText = `Unable to reach GitHub API: ${String(err)}`;
    } finally {
      state.updateChecking = false;
      renderApp();
    }
  };

  document.getElementById('btnWebOtaCheck')?.addEventListener('click', () => {
    void triggerLiveOtaSync();
  });
  document.getElementById('btnNoticesCheckOta')?.addEventListener('click', () => {
    void triggerLiveOtaSync();
  });
  document.getElementById('btnWebExportBackup')?.addEventListener('click', () => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        app: 'BSEB Topper Studio',
        settings: state.settings,
        analytics: state.analytics,
        bookmarks: state.bookmarks,
        completedChapters: state.completedChapters,
        quickRev: state.quickRev,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'BSEB_Notes_Backup.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      state.backupStatusText = ui('Progress backup exported (BSEB_Notes_Backup.json).', 'प्रगति बैकअप एक्सपोर्ट हो गया (BSEB_Notes_Backup.json)।');
    } catch {
      state.backupStatusText = ui('Could not export backup.', 'बैकअप एक्सपोर्ट नहीं हो सका।');
    }
    renderApp();
  });
  document.getElementById('btnWebRestoreBackup')?.addEventListener('click', () => {
    (document.getElementById('hiddenWebRestoreInput') as HTMLInputElement | null)?.click();
  });
  document.getElementById('hiddenWebRestoreInput')?.addEventListener('change', (ev) => {
    const file = (ev.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed.settings && typeof parsed.settings === 'object') {
          state.settings = { ...state.settings, ...parsed.settings };
          saveSettings(state.settings);
          applyDocumentTheme(state.settings.themeMode);
        }
        if (parsed.analytics && typeof parsed.analytics === 'object') {
          state.analytics = { ...defaultAnalytics(), ...parsed.analytics };
          persistAnalytics();
        }
        if (Array.isArray(parsed.bookmarks)) {
          state.bookmarks = parsed.bookmarks;
          saveBookmarks(state.bookmarks);
        }
        if (parsed.completedChapters && typeof parsed.completedChapters === 'object') {
          state.completedChapters = parsed.completedChapters;
          saveCompletedChapters(state.completedChapters);
        }
        state.backupStatusText = ui('Backup restored successfully.', 'बैकअप सफलतापूर्वक रिस्टोर हो गया।');
      } catch {
        state.backupStatusText = ui('Invalid backup JSON file.', 'अमान्य बैकअप JSON फ़ाइल।');
      }
      renderApp();
    };
    reader.readAsText(file);
  });
  document.getElementById('btnWebClearCache')?.addEventListener('click', () => {
    state.subjectCache.clear();
    state.modelPaperBanks.clear();
    state.practiceSetsCatalogCache = null;
    state.backupStatusText = ui('Temporary cache cleared. Your progress & bookmarks were kept.', 'अस्थायी कैश साफ़ हो गया। आपकी प्रगति व बुकमार्क सुरक्षित हैं।');
    renderApp();
  });
  document.getElementById('btnSettingsResetAnalytics')?.addEventListener('click', () => {
    state.analytics = defaultAnalytics();
    persistAnalytics();
    state.completedChapters = {};
    saveCompletedChapters(state.completedChapters);
    state.backupStatusText = ui('Test analytics and chapter progress have been reset.', 'टेस्ट एनालिटिक्स व अध्याय प्रगति रीसेट कर दी गई है।');
    renderApp();
  });

  // Unified App Update Center (APK + Live OTA) with explicit Hide button + persistent Install Update Ready banner
  const hideUnifiedPopup = () => {
    state.unifiedUpdateModalOpen = false;
    renderApp();
  };
  document.getElementById('btnOpenUnifiedUpdatePopup')?.addEventListener('click', () => {
    state.settingsModalOpen = false;
    state.unifiedUpdateModalOpen = true;
    renderApp();
    if (!state.latestRelease && !state.updateChecking) {
      void triggerGitHubReleaseCheck();
    }
  });
  document.getElementById('btnHideUnifiedUpdateModal')?.addEventListener('click', hideUnifiedPopup);
  document.getElementById('btnPopupHideBtn')?.addEventListener('click', hideUnifiedPopup);
  document.getElementById('unifiedUpdateModalBackdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) hideUnifiedPopup();
  });
  document.getElementById('btnPopupSyncOta')?.addEventListener('click', () => {
    void triggerLiveOtaSync();
  });
  document.getElementById('btnPopupCheckRelease')?.addEventListener('click', () => {
    void triggerGitHubReleaseCheck();
  });
  const activateBackgroundApkReady = () => {
    const rel = state.latestRelease;
    if (!rel) return;
    state.unifiedUpdateModalOpen = false;
    state.settingsModalOpen = false;
    state.updateReadyBannerTag = rel.tagName;
    state.updateReadyBannerUrl = rel.apkDownloadUrl;
    renderApp();
  };
  document.getElementById('btnPopupDownloadApkBg')?.addEventListener('click', activateBackgroundApkReady);
  document.getElementById('btnDownloadApkBgSettings')?.addEventListener('click', activateBackgroundApkReady);

  // 4-Tab Bottom Navigation
  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = btn.dataset.tab as ActiveTab;
      if (state.tab !== target) {
        stopQrAutoPlay();
        stopQrSprintTimer();
        stopSpeechReadAloud(true);
        if (state.topicRecallTimerHandle !== null) {
          window.clearInterval(state.topicRecallTimerHandle);
          state.topicRecallTimerHandle = null;
        }
        if (qrDiagWrongResetTimer !== null) {
          window.clearTimeout(qrDiagWrongResetTimer);
          qrDiagWrongResetTimer = null;
        }
        if (qrMatchWrongResetTimer !== null) {
          window.clearTimeout(qrMatchWrongResetTimer);
          qrMatchWrongResetTimer = null;
        }
      }
      if (target !== 'notes') {
        state.notesFullScreen = false;
      }
      state.tab = target;
      state.sheetPicker = null;
      try {
        if (target === 'notes' && state.notesViewMode === 'reader') {
          await ensureSubjectLoaded(state.activeSubjectId);
        }
        if (target === 'revision') {
          await ensureSubjectLoaded(state.qrSubjectId);
        }
        if (target === 'tests') {
          await ensureModelPapersLoaded();
        }
      } catch {
        // Gracefully keep UI responsive even if offline asset failed to load
      }
      renderApp();
    });
  });

  // Theme-Aware Bottom-Sheet Picker Events (Single & Subject -> Unit -> Multi-Chapter Hierarchy)
  document.querySelectorAll<HTMLButtonElement>('[data-open-sheet]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.openSheet || '';
      if (target) openBottomSheet(target);
    });
  });
  const closeBs = () => {
    state.sheetPicker = null;
    renderApp();
  };
  document.getElementById('btnCloseBs')?.addEventListener('click', closeBs);
  document.getElementById('bsBackdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeBs();
  });
  const bsSearchEl = document.getElementById('bsSearchInput') as HTMLInputElement | null;
  if (bsSearchEl && state.sheetPicker) {
    bsSearchEl.addEventListener('input', () => {
      if (!state.sheetPicker) return;
      const pos = bsSearchEl.selectionStart || bsSearchEl.value.length;
      state.sheetPicker.searchQuery = bsSearchEl.value;
      renderApp();
      const refreshed = document.getElementById('bsSearchInput') as HTMLInputElement | null;
      if (refreshed) {
        refreshed.focus();
        refreshed.setSelectionRange(pos, pos);
      }
    });
  }
  document.querySelectorAll<HTMLButtonElement>('[data-bs-option]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.sheetPicker) return;
      void applyBottomSheetSingleChoice(state.sheetPicker.target, btn.dataset.bsOption || '');
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-bs-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.sheetPicker || state.sheetPicker.mode !== 'hierarchy' || state.sheetPicker.lockedSubject) return;
      const nextSubId = btn.dataset.bsSub || 'biology';
      const subSum = state.subjectsIndex.find((s) => s.id === nextSubId);
      state.sheetPicker.subjectId = nextSubId;
      state.sheetPicker.selectedChapterIds = [];
      state.sheetPicker.selectedTopicIds = [];
      state.sheetPicker.selectedSubTopicIds = [];
      state.sheetPicker.expandedUnitIds = subSum?.units.slice(0, 1).map((u) => u.id) || [];
      state.sheetPicker.expandedChapterIds = [];
      state.sheetPicker.expandedTopicIds = [];
      state.sheetPicker.searchQuery = '';
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-bs-toggle-unit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.sheetPicker || state.sheetPicker.mode !== 'hierarchy') return;
      const uid = btn.dataset.bsToggleUnit || '';
      const set = new Set<string>(state.sheetPicker.expandedUnitIds || []);
      if (set.has(uid)) set.delete(uid);
      else set.add(uid);
      state.sheetPicker.expandedUnitIds = Array.from(set);
      rerenderPreservingScroll('.bs-list');
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-bs-toggle-ch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.sheetPicker || state.sheetPicker.mode !== 'hierarchy') return;
      const cid = Number(btn.dataset.bsToggleCh || 0);
      const set = new Set<number>(state.sheetPicker.expandedChapterIds || []);
      if (set.has(cid)) set.delete(cid);
      else set.add(cid);
      state.sheetPicker.expandedChapterIds = Array.from(set);
      rerenderPreservingScroll('.bs-list');
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-bs-toggle-topic]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.sheetPicker || state.sheetPicker.mode !== 'hierarchy') return;
      const tid = btn.dataset.bsToggleTopic || '';
      const set = new Set<string>(state.sheetPicker.expandedTopicIds || []);
      if (set.has(tid)) set.delete(tid);
      else set.add(tid);
      state.sheetPicker.expandedTopicIds = Array.from(set);
      rerenderPreservingScroll('.bs-list');
    });
  });
  document.querySelectorAll<HTMLInputElement>('[data-bs-unit-check]').forEach((cb) => {
    cb.addEventListener('change', () => {
      if (!state.sheetPicker || state.sheetPicker.mode !== 'hierarchy') return;
      const uid = cb.dataset.bsUnitCheck || '';
      const subId = state.sheetPicker.subjectId || state.activeSubjectId;
      const subSum = state.subjectsIndex.find((s) => s.id === subId);
      const next = toggleHierarchyNodeSelection(
        state.topicTaxonomy,
        subId,
        subSum?.units || [],
        {
          selectedChapterIds: state.sheetPicker.selectedChapterIds || [],
          selectedTopicIds: state.sheetPicker.selectedTopicIds || [],
          selectedSubTopicIds: state.sheetPicker.selectedSubTopicIds || [],
        },
        { kind: 'unit', unitId: uid, checked: cb.checked },
      );
      state.sheetPicker.selectedChapterIds = next.selectedChapterIds;
      state.sheetPicker.selectedTopicIds = next.selectedTopicIds;
      state.sheetPicker.selectedSubTopicIds = next.selectedSubTopicIds;
      rerenderPreservingScroll('.bs-list');
    });
  });
  document.querySelectorAll<HTMLInputElement>('[data-bs-ch-check]').forEach((cb) => {
    cb.addEventListener('change', () => {
      if (!state.sheetPicker || state.sheetPicker.mode !== 'hierarchy') return;
      const cid = Number(cb.dataset.bsChCheck || 0);
      const subId = state.sheetPicker.subjectId || state.activeSubjectId;
      const subSum = state.subjectsIndex.find((s) => s.id === subId);
      const next = toggleHierarchyNodeSelection(
        state.topicTaxonomy,
        subId,
        subSum?.units || [],
        {
          selectedChapterIds: state.sheetPicker.selectedChapterIds || [],
          selectedTopicIds: state.sheetPicker.selectedTopicIds || [],
          selectedSubTopicIds: state.sheetPicker.selectedSubTopicIds || [],
        },
        { kind: 'chapter', chapterId: cid, checked: cb.checked },
      );
      state.sheetPicker.selectedChapterIds = next.selectedChapterIds;
      state.sheetPicker.selectedTopicIds = next.selectedTopicIds;
      state.sheetPicker.selectedSubTopicIds = next.selectedSubTopicIds;
      rerenderPreservingScroll('.bs-list');
    });
  });
  document.querySelectorAll<HTMLInputElement>('[data-bs-topic-check]').forEach((cb) => {
    cb.addEventListener('change', () => {
      if (!state.sheetPicker || state.sheetPicker.mode !== 'hierarchy') return;
      const tid = cb.dataset.bsTopicCheck || '';
      const cid = Number(cb.dataset.bsTopicCh || 0);
      const subId = state.sheetPicker.subjectId || state.activeSubjectId;
      const subSum = state.subjectsIndex.find((s) => s.id === subId);
      const next = toggleHierarchyNodeSelection(
        state.topicTaxonomy,
        subId,
        subSum?.units || [],
        {
          selectedChapterIds: state.sheetPicker.selectedChapterIds || [],
          selectedTopicIds: state.sheetPicker.selectedTopicIds || [],
          selectedSubTopicIds: state.sheetPicker.selectedSubTopicIds || [],
        },
        { kind: 'topic', chapterId: cid, topicId: tid, checked: cb.checked },
      );
      state.sheetPicker.selectedChapterIds = next.selectedChapterIds;
      state.sheetPicker.selectedTopicIds = next.selectedTopicIds;
      state.sheetPicker.selectedSubTopicIds = next.selectedSubTopicIds;
      rerenderPreservingScroll('.bs-list');
    });
  });
  document.querySelectorAll<HTMLInputElement>('[data-bs-subtopic-check]').forEach((cb) => {
    cb.addEventListener('change', () => {
      if (!state.sheetPicker || state.sheetPicker.mode !== 'hierarchy') return;
      const sid = cb.dataset.bsSubtopicCheck || '';
      const tid = cb.dataset.bsSubtopicTopic || '';
      const cid = Number(cb.dataset.bsSubtopicCh || 0);
      const subId = state.sheetPicker.subjectId || state.activeSubjectId;
      const subSum = state.subjectsIndex.find((s) => s.id === subId);
      const next = toggleHierarchyNodeSelection(
        state.topicTaxonomy,
        subId,
        subSum?.units || [],
        {
          selectedChapterIds: state.sheetPicker.selectedChapterIds || [],
          selectedTopicIds: state.sheetPicker.selectedTopicIds || [],
          selectedSubTopicIds: state.sheetPicker.selectedSubTopicIds || [],
        },
        { kind: 'subtopic', chapterId: cid, topicId: tid, subTopicId: sid, checked: cb.checked },
      );
      state.sheetPicker.selectedChapterIds = next.selectedChapterIds;
      state.sheetPicker.selectedTopicIds = next.selectedTopicIds;
      state.sheetPicker.selectedSubTopicIds = next.selectedSubTopicIds;
      rerenderPreservingScroll('.bs-list');
    });
  });
  document.getElementById('btnBsHierarchyAll')?.addEventListener('click', () => {
    if (!state.sheetPicker || state.sheetPicker.mode !== 'hierarchy') return;
    const subId = state.sheetPicker.subjectId || state.activeSubjectId;
    const subSum = state.subjectsIndex.find((s) => s.id === subId);
    const allExpanded = expandHierarchyDraftSelection(
      state.topicTaxonomy,
      subId,
      (subSum?.chapterSummaries || []).map((c) => c.id),
      [],
      [],
    );
    state.sheetPicker.selectedChapterIds = allExpanded.selectedChapterIds;
    state.sheetPicker.selectedTopicIds = allExpanded.selectedTopicIds;
    state.sheetPicker.selectedSubTopicIds = allExpanded.selectedSubTopicIds;
    rerenderPreservingScroll('.bs-list');
  });
  document.getElementById('btnBsHierarchyClear')?.addEventListener('click', () => {
    if (!state.sheetPicker || state.sheetPicker.mode !== 'hierarchy') return;
    state.sheetPicker.selectedChapterIds = [];
    state.sheetPicker.selectedTopicIds = [];
    state.sheetPicker.selectedSubTopicIds = [];
    rerenderPreservingScroll('.bs-list');
  });
  document.getElementById('btnBsHierarchyApply')?.addEventListener('click', async () => {
    const sp = state.sheetPicker;
    if (!sp || sp.mode !== 'hierarchy') return;
    const subId =
      sp.subjectId ||
      (sp.target === 'qrHierarchy'
        ? state.qrSubjectId
        : sp.target === 'testsHierarchy'
          ? state.testHubSubjectId || state.activeSubjectId
          : state.activeSubjectId);
    const compacted = compactHierarchySelectionForApply(state.topicTaxonomy, subId, {
      selectedChapterIds: sp.selectedChapterIds || [],
      selectedTopicIds: sp.selectedTopicIds || [],
      selectedSubTopicIds: sp.selectedSubTopicIds || [],
    });
    const picked = compacted.selectedChapterIds;
    const pickedTopics = compacted.selectedTopicIds;
    const pickedSubTopics = compacted.selectedSubTopicIds;
    if (picked.length === 0 && sp.target !== 'testsHierarchy') return;
    state.sheetPicker = null;
    if (sp.target === 'testsHierarchy') {
      state.testHubSubjectId = subId;
      state.testHubSelectedChapters = new Set(picked);
      state.testHubSelectedTopicIds = new Set(pickedTopics);
      state.testHubSelectedSubTopicIds = new Set(pickedSubTopics);
      await Promise.all([ensureSubjectLoaded(subId), ensurePracticeExtraBankLoaded(subId)]);
      renderApp();
      return;
    }
    if (sp.target === 'qrHierarchy') {
      stopQrAutoPlay();
      stopQrSprintTimer();
      state.qrSubjectId = subId;
      await ensureSubjectLoaded(subId);
      state.qrSelectedChapters = new Set(picked);
      state.qrSelectedTopicIds = new Set(pickedTopics);
      state.qrSelectedSubTopicIds = new Set(pickedSubTopics);
      state.qrChapterId = picked[0];
      state.qrSelectedTopic = '';
      state.qrCardIdx = 0;
      state.qrCardFlipped = false;
      state.qrTfIdx = 0;
      state.qrFbIdx = 0;
      state.qrAutoPlayIdx = 0;
      state.qrSprint = null;
      state.qrMatch = null;
      renderApp();
      return;
    }
    state.activeSubjectId = subId;
    const loaded = await ensureSubjectLoaded(subId);
    state.activeSelectedTopicIds = new Set(pickedTopics);
    state.activeSelectedSubTopicIds = new Set(pickedSubTopics);
    if (picked.length === loaded.chapters.length && pickedTopics.length === 0 && pickedSubTopics.length === 0) {
      state.activeScope = 'book';
      state.activeSelectedChapterIds = new Set(picked);
    } else if (picked.length === 1) {
      state.activeScope = 'single';
      state.activeChapterId = picked[0];
      const foundCh = loaded.chapters.find((c) => c.id === picked[0]);
      if (foundCh) state.activeUnitId = foundCh.unitId;
      state.activeSelectedChapterIds = new Set(picked);
    } else {
      state.activeScope = 'custom';
      state.activeChapterId = picked[0];
      state.activeSelectedChapterIds = new Set(picked);
    }
    if (sp.returnToPdfBuilder) {
      state.pdfBuilderScope = 'custom';
      state.printModalOpen = true;
      renderApp();
      return;
    }
    state.notesTopicMode = true;
    state.notesActiveTopicIdx = 0;
    state.notesPrintFriendly = false;
    state.chapterSearchOpen = false;
    state.notesViewMode = 'reader';
    renderApp();
    document.getElementById('mainViewport')?.scrollTo(0, 0);
  });

  // Progressive A4 Notes Hierarchy Navigation (Subjects -> Units Accordion -> Reader + Full-Screen)
  document.querySelectorAll<HTMLButtonElement>('[data-notes-pick-subject]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const subId = btn.dataset.notesPickSubject || 'biology';
      state.activeSubjectId = subId;
      state.activeSelectedTopicIds.clear();
      state.activeSelectedSubTopicIds.clear();
      state.notesViewMode = 'units';
      state.notesExpandedUnits.clear();
      state.notesFullScreen = false;
      renderApp();
      document.getElementById('mainViewport')?.scrollTo(0, 0);
    });
  });
  document.getElementById('btnNotesBackToSubjects')?.addEventListener('click', () => {
    state.notesViewMode = 'subjects';
    state.notesFullScreen = false;
    renderApp();
  });
  document.getElementById('btnNotesBackToUnits')?.addEventListener('click', () => {
    stopTopicRecallTimer();
    state.topicRecallGate = null;
    state.notesViewMode = 'units';
    state.notesFullScreen = false;
    state.inlinePrintBarOpen = false;
    state.chapterSearchOpen = false;
    state.notesToolsDrawerOpen = false;
    renderApp();
  });
  document.getElementById('btnToggleTopicReaderMode')?.addEventListener('click', () => {
    state.notesTopicMode = !state.notesTopicMode;
    renderApp();
    document.getElementById('mainViewport')?.scrollTo(0, 0);
  });
  document.querySelectorAll<HTMLButtonElement>('[data-select-topic-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.notesActiveTopicIdx = Math.max(0, Number(btn.dataset.selectTopicIdx || 0));
      renderApp();
      document.getElementById('mainViewport')?.scrollTo(0, 0);
    });
  });
  document.getElementById('btnPrevTopicStep')?.addEventListener('click', () => {
    state.notesActiveTopicIdx = Math.max(0, state.notesActiveTopicIdx - 1);
    renderApp();
    document.getElementById('mainViewport')?.scrollTo(0, 0);
  });
  document.getElementById('btnNextTopicRecallGate')?.addEventListener('click', () => {
    const sub = state.subjectCache.get(state.activeSubjectId);
    if (!sub) return;
    const scopeChapters = getSelectedChapters(sub);
    const ch = scopeChapters.find((c) => c.id === state.activeChapterId) || scopeChapters[0] || sub.chapters[0];
    if (!ch) return;
    const isUrdu = sub.id === 'urdu';
    const useEn = useEnglishFor(sub.id);
    const topics = extractChapterTopics(ch, isUrdu, useEn).map((t, i) => ({ ...t, index: i, chapterId: ch.id }));
    const idx = Math.max(0, Math.min(state.notesActiveTopicIdx, topics.length - 1));
    const activeTopic = topics[idx];
    if (!activeTopic) return;
    const passedKey = `${sub.id}:${ch.id}:${idx}`;
    if (state.notesPassedTopicKeys.has(passedKey)) {
      if (idx < topics.length - 1) {
        state.notesActiveTopicIdx = idx + 1;
        renderApp();
        document.getElementById('mainViewport')?.scrollTo(0, 0);
      } else {
        setChapterCompleted(sub.id, ch.id, true);
        renderApp();
      }
      return;
    }
    openTopicRecallGate(sub, ch, activeTopic, topics.length);
  });
  document.querySelectorAll<HTMLButtonElement>('[data-recall-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const gate = state.topicRecallGate;
      if (!gate || gate.selectedOpt !== null || gate.timedOut) return;
      stopTopicRecallTimer();
      const chosen = Number(btn.dataset.recallOpt || 0);
      gate.selectedOpt = chosen;
      const cur = gate.questions[gate.currentIndex];
      const ok = Boolean(cur && chosen === cur.mcq.correctIndex);
      if (ok) gate.correctCount += 1;
      else gate.missedCount += 1;
      if (cur) {
        logTopicRecallOutcome(gate.subjectId, gate.chapterId, gate.topicTitle, cur.mcq, ok);
      }
      renderApp();
    });
  });
  document.getElementById('btnRecallNextStep')?.addEventListener('click', () => {
    const gate = state.topicRecallGate;
    if (!gate) return;
    if (gate.currentIndex < gate.questions.length - 1) {
      gate.currentIndex += 1;
      gate.selectedOpt = null;
      gate.timedOut = false;
      gate.remainingSec = gate.questions[gate.currentIndex].timeLimitSec;
      renderApp();
      startTopicRecallCountdown();
    } else {
      completeTopicRecallAndAdvance();
    }
  });
  document.getElementById('btnRecallSkipToTopic')?.addEventListener('click', () => {
    completeTopicRecallAndAdvance();
  });
  document.getElementById('btnRecallCloseOnly')?.addEventListener('click', () => {
    stopTopicRecallTimer();
    state.topicRecallGate = null;
    renderApp();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-toggle-notes-unit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const uid = btn.dataset.toggleNotesUnit || '';
      if (state.notesExpandedUnits.has(uid)) state.notesExpandedUnits.delete(uid);
      else state.notesExpandedUnits.add(uid);
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-switch-reader-chapter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextChId = Number(btn.dataset.switchReaderChapter || 1);
      const nextUnitId = btn.dataset.switchReaderUnit || state.activeUnitId;
      stopTopicRecallTimer();
      state.topicRecallGate = null;
      state.activeChapterId = nextChId;
      state.activeUnitId = nextUnitId;
      state.notesActiveTopicIdx = 0;
      state.notesTopicMode = true;
      renderApp();
      document.getElementById('mainViewport')?.scrollTo(0, 0);
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-open-notes-unit]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const uid = btn.dataset.openNotesUnit || '';
      const loaded = await ensureSubjectLoaded(state.activeSubjectId);
      const unitObj = loaded.units.find((u) => u.id === uid);
      state.activeUnitId = uid;
      state.activeScope = 'unit';
      if (unitObj && unitObj.chapterIds.length > 0) {
        state.activeChapterId = unitObj.chapterIds[0];
      }
      state.notesTopicMode = true;
      state.notesActiveTopicIdx = 0;
      state.notesPrintFriendly = false;
      state.activeSelectedTopicIds.clear();
      state.activeSelectedSubTopicIds.clear();
      state.notesViewMode = 'reader';
      renderApp();
      document.getElementById('mainViewport')?.scrollTo(0, 0);
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-open-notes-chapter]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      state.activeChapterId = Number(btn.dataset.openNotesChapter || 1);
      state.activeUnitId = btn.dataset.openNotesChapterUnit || state.activeUnitId;
      state.activeScope = 'single';
      state.notesTopicMode = true;
      state.notesActiveTopicIdx = 0;
      state.notesPrintFriendly = false;
      state.notesToolsDrawerOpen = false;
      state.activeSelectedTopicIds.clear();
      state.activeSelectedSubTopicIds.clear();
      state.notesViewMode = 'reader';
      await ensureSubjectLoaded(state.activeSubjectId);
      renderApp();
      document.getElementById('mainViewport')?.scrollTo(0, 0);
    });
  });
  document.getElementById('btnNotesOpenFullBook')?.addEventListener('click', async () => {
    const loaded = await ensureSubjectLoaded(state.activeSubjectId);
    state.activeScope = 'book';
    if (loaded.chapters[0]) {
      state.activeChapterId = loaded.chapters[0].id;
      state.activeUnitId = loaded.chapters[0].unitId;
    }
    state.notesTopicMode = true;
    state.notesActiveTopicIdx = 0;
    state.notesPrintFriendly = false;
    state.activeSelectedTopicIds.clear();
    state.activeSelectedSubTopicIds.clear();
    state.notesViewMode = 'reader';
    renderApp();
    document.getElementById('mainViewport')?.scrollTo(0, 0);
  });
  document.getElementById('btnClearNotesTopicFilter')?.addEventListener('click', () => {
    state.activeSelectedTopicIds.clear();
    state.activeSelectedSubTopicIds.clear();
    renderApp();
  });
  document.getElementById('btnOpenNotesHierarchyPicker')?.addEventListener('click', () => {
    openNotesHierarchySheet({ lockedSubject: true, returnToPdfBuilder: false });
  });
  document.getElementById('btnOpenNotesPdfBuilder')?.addEventListener('click', () => {
    const subSum = state.subjectsIndex.find((s) => s.id === state.activeSubjectId);
    if (subSum) {
      const validIds = new Set(subSum.units.map((u) => u.id));
      state.pdfBuilderUnitIds = new Set(Array.from(state.pdfBuilderUnitIds).filter((id) => validIds.has(id)));
      if (state.pdfBuilderUnitIds.size === 0 && subSum.units[0]) {
        state.pdfBuilderUnitIds.add(subSum.units[0].id);
      }
    }
    state.printModalOpen = true;
    renderApp();
  });
  document.getElementById('btnToggleNotesFullScreen')?.addEventListener('click', () => {
    state.notesFullScreen = !state.notesFullScreen;
    if (state.notesFullScreen) state.notesPrintFriendly = false;
    state.inlinePrintBarOpen = false;
    renderApp();
  });
  document.getElementById('btnExitNotesFullScreen')?.addEventListener('click', () => {
    state.notesFullScreen = false;
    renderApp();
  });
  document.getElementById('btnTogglePrintFriendly')?.addEventListener('click', () => {
    state.notesPrintFriendly = !state.notesPrintFriendly;
    if (state.notesPrintFriendly) {
      state.notesFullScreen = false;
      state.inlinePrintBarOpen = false;
      state.chapterSearchOpen = false;
    }
    renderApp();
    document.getElementById('mainViewport')?.scrollTo(0, 0);
  });
  document.getElementById('btnExitPrintFriendly')?.addEventListener('click', () => {
    state.notesPrintFriendly = false;
    renderApp();
  });
  document.getElementById('btnPrintFriendlyNow')?.addEventListener('click', () => {
    window.print();
  });

  document.getElementById('btnToggleInlinePrint')?.addEventListener('click', () => {
    state.inlinePrintBarOpen = !state.inlinePrintBarOpen;
    renderApp();
  });
  document.getElementById('btnNotesPrintStudio')?.addEventListener('click', () => {
    state.printModalOpen = true;
    renderApp();
  });
  const openChapterFlashcardsDeck = () => {
    state.chapterFlashcardsOpen = true;
    state.chapterFlashcardsIdx = 0;
    state.chapterFlashcardsFlipped = false;
    state.chapterFlashcardsFilter = 'all';
    renderApp();
  };
  document.getElementById('btnOpenChapterFlashcards')?.addEventListener('click', openChapterFlashcardsDeck);
  document.querySelectorAll<HTMLButtonElement>('[data-open-chapter-flashcards]').forEach((btn) => {
    btn.addEventListener('click', openChapterFlashcardsDeck);
  });
  document.getElementById('btnQuickDownloadPdf')?.addEventListener('click', () => {
    triggerDirectNotesPdfDownload();
  });
  document.getElementById('btnQuickSharePdf')?.addEventListener('click', () => {
    void triggerShareNotesPdf();
  });

  // Reusable Pointer/Touch Swipe + Tap-to-Flip helper for Flashcard decks
  const attachSwipeableFlashcard = (
    shellEl: HTMLElement | null,
    onTapFlip: () => void,
    onSwipeLeft: () => void,
    onSwipeRight: () => void,
  ) => {
    if (!shellEl) return;
    const stampRight = shellEl.querySelector<HTMLElement>('.stamp-right');
    const stampLeft = shellEl.querySelector<HTMLElement>('.stamp-left');
    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let dx = 0;
    let dy = 0;
    let draggingHorizontal = false;
    let lockedVertical = false;
    let dismissed = false;

    const resetTransform = () => {
      shellEl.classList.remove('is-dragging');
      shellEl.style.transform = '';
      if (stampRight) stampRight.style.opacity = '0';
      if (stampLeft) stampLeft.style.opacity = '0';
    };

    shellEl.addEventListener('pointerdown', (ev) => {
      if (dismissed || ev.button > 0) return;
      pointerId = ev.pointerId;
      startX = ev.clientX;
      startY = ev.clientY;
      startTime = Date.now();
      dx = 0;
      dy = 0;
      draggingHorizontal = false;
      lockedVertical = false;
      try {
        shellEl.setPointerCapture(ev.pointerId);
      } catch {
        // ignore pointer capture error
      }
    });

    shellEl.addEventListener('pointermove', (ev) => {
      if (pointerId !== ev.pointerId || dismissed) return;
      dx = ev.clientX - startX;
      dy = ev.clientY - startY;
      if (!draggingHorizontal && !lockedVertical) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.1) {
          draggingHorizontal = true;
          shellEl.classList.add('is-dragging');
        } else if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) {
          lockedVertical = true;
          return;
        }
      }
      if (!draggingHorizontal) return;
      const rot = Math.max(-14, Math.min(14, dx * 0.065));
      shellEl.style.transform = `translate3d(${dx}px, ${dy * 0.14}px, 0) rotate(${rot}deg)`;
      const strength = Math.min(1, Math.abs(dx) / 92);
      if (dx > 12) {
        if (stampRight) stampRight.style.opacity = String(strength);
        if (stampLeft) stampLeft.style.opacity = '0';
      } else if (dx < -12) {
        if (stampLeft) stampLeft.style.opacity = String(strength);
        if (stampRight) stampRight.style.opacity = '0';
      } else {
        if (stampRight) stampRight.style.opacity = '0';
        if (stampLeft) stampLeft.style.opacity = '0';
      }
    });

    const finishGesture = (ev: PointerEvent, cancelled: boolean) => {
      if (pointerId !== ev.pointerId || dismissed) return;
      pointerId = null;
      const elapsed = Math.max(1, Date.now() - startTime);
      const velocity = Math.abs(dx) / elapsed;
      if (!cancelled && draggingHorizontal && (Math.abs(dx) >= 76 || (Math.abs(dx) >= 42 && velocity >= 0.42))) {
        dismissed = true;
        shellEl.classList.remove('is-dragging');
        const goRight = dx > 0;
        shellEl.classList.add(goRight ? 'fly-right' : 'fly-left');
        window.setTimeout(() => {
          if (goRight) onSwipeRight();
          else onSwipeLeft();
        }, 185);
        return;
      }
      const wasTap = !cancelled && !draggingHorizontal && !lockedVertical && Math.abs(dx) < 12 && Math.abs(dy) < 12;
      resetTransform();
      if (wasTap) {
        onTapFlip();
      }
    };

    shellEl.addEventListener('pointerup', (ev) => finishGesture(ev, false));
    shellEl.addEventListener('pointercancel', (ev) => finishGesture(ev, true));
  };

  // Chapter Terminology Swipeable Flashcard Modal events
  const rateActiveChapterFlashcard = (status: 'known' | 'revise') => {
    const { sub, chapter, filteredCards } = getFilteredChapterFlashcards();
    const cur = filteredCards[state.chapterFlashcardsIdx];
    if (cur && sub && chapter) {
      state.chapterFlashcardsSessionRatings[cur.id] = status;
      state.quickRev.cardMastery[cur.id] = scheduleSpacedCard(state.quickRev.cardMastery[cur.id], status, {
        subjectId: sub.id,
        chapterId: chapter.id,
        front: cur.term,
        back: cur.definition,
        tag: cur.tag,
        topic: chapter.titleHindi,
      });
      const dp = getDailyProgressToday();
      dp.cardsReviewed += 1;
      saveQuickRevState(state.quickRev);
      recordTodayStudyActivity();
    }
    state.chapterFlashcardsFlipped = false;
    if (state.chapterFlashcardsFilter === 'all') {
      state.chapterFlashcardsIdx += 1;
    } else {
      const nextLen = getFilteredChapterFlashcards().filteredCards.length;
      if (state.chapterFlashcardsIdx >= nextLen) state.chapterFlashcardsIdx = Math.max(0, nextLen);
    }
    renderApp();
  };

  document.getElementById('btnCloseChapterFlashcards')?.addEventListener('click', () => {
    state.chapterFlashcardsOpen = false;
    renderApp();
  });
  document.getElementById('chapterFlashcardsBackdrop')?.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).id === 'chapterFlashcardsBackdrop') {
      state.chapterFlashcardsOpen = false;
      renderApp();
    }
  });
  document.querySelectorAll<HTMLButtonElement>('[data-ch-fc-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.chapterFlashcardsFilter = (btn.dataset.chFcFilter as 'all' | 'revise' | 'known') || 'all';
      state.chapterFlashcardsIdx = 0;
      state.chapterFlashcardsFlipped = false;
      renderApp();
    });
  });
  document.getElementById('btnChFcShuffle')?.addEventListener('click', () => {
    state.chapterFlashcardsShuffleSeed = Date.now();
    state.chapterFlashcardsIdx = 0;
    state.chapterFlashcardsFlipped = false;
    renderApp();
  });
  document.getElementById('btnChFcPracticeMissed')?.addEventListener('click', () => {
    state.chapterFlashcardsFilter = 'revise';
    state.chapterFlashcardsIdx = 0;
    state.chapterFlashcardsFlipped = false;
    renderApp();
  });
  document.getElementById('btnChFcRestartAll')?.addEventListener('click', () => {
    state.chapterFlashcardsFilter = 'all';
    state.chapterFlashcardsIdx = 0;
    state.chapterFlashcardsFlipped = false;
    renderApp();
  });
  document.getElementById('btnChFcFlip')?.addEventListener('click', () => {
    state.chapterFlashcardsFlipped = !state.chapterFlashcardsFlipped;
    document.getElementById('chFcFlipCard')?.classList.toggle('flipped', state.chapterFlashcardsFlipped);
  });
  document.getElementById('btnChFcMarkKnown')?.addEventListener('click', () => {
    const shell = document.getElementById('chFcSwipeShell');
    if (shell) {
      shell.classList.add('fly-right');
      window.setTimeout(() => rateActiveChapterFlashcard('known'), 170);
    } else {
      rateActiveChapterFlashcard('known');
    }
  });
  document.getElementById('btnChFcMarkRevise')?.addEventListener('click', () => {
    const shell = document.getElementById('chFcSwipeShell');
    if (shell) {
      shell.classList.add('fly-left');
      window.setTimeout(() => rateActiveChapterFlashcard('revise'), 170);
    } else {
      rateActiveChapterFlashcard('revise');
    }
  });
  attachSwipeableFlashcard(
    document.getElementById('chFcSwipeShell'),
    () => {
      state.chapterFlashcardsFlipped = !state.chapterFlashcardsFlipped;
      document.getElementById('chFcFlipCard')?.classList.toggle('flipped', state.chapterFlashcardsFlipped);
    },
    () => rateActiveChapterFlashcard('revise'),
    () => rateActiveChapterFlashcard('known'),
  );
  // Swipeable gesture wiring for Quick Revision Flashcards & Due Queue
  const triggerQrSwipeRate = (status: 'known' | 'revise') => {
    const btn = document.querySelector<HTMLButtonElement>(`[data-web-qr-rate="${status}"]`);
    if (btn) btn.click();
  };
  attachSwipeableFlashcard(
    document.getElementById('webQrSwipeShell'),
    () => {
      state.qrCardFlipped = !state.qrCardFlipped;
      const cardEl = document.getElementById('webQrFlipCard');
      if (cardEl) {
        cardEl.classList.toggle('flipped', state.qrCardFlipped);
        const cid = cardEl.dataset.cardId || '';
        if (cid && state.qrCardFlipped) recordSeenItem(`fc_${state.qrSubjectId}`, cid);
      }
    },
    () => triggerQrSwipeRate('revise'),
    () => triggerQrSwipeRate('known'),
  );
  const triggerDueSwipeRate = (status: 'known' | 'revise') => {
    const btn = document.querySelector<HTMLButtonElement>(`[data-due-rate="${status}"]`);
    if (btn) btn.click();
  };
  attachSwipeableFlashcard(
    document.getElementById('webQrDueSwipeShell'),
    () => {
      state.qrDueFlipped = !state.qrDueFlipped;
      document.getElementById('webQrDueFlipCard')?.classList.toggle('flipped', state.qrDueFlipped);
    },
    () => triggerDueSwipeRate('revise'),
    () => triggerDueSwipeRate('known'),
  );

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
      else if (key === 'tables') state.print.includeTables = !state.print.includeTables;
      else if (key === 'vvi') state.print.includeVvi = !state.print.includeVvi;
      else if (key === 'expected2027') state.print.includeExpected2027 = !state.print.includeExpected2027;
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

  // Notes Offline Audio Player, Formula Pocket Sheet & Snap-to-Flashcard triggers
  document.getElementById('btnToggleNotesAudio')?.addEventListener('click', () => {
    if (state.ttsPlaying && state.ttsActiveSource === 'notes') {
      stopSpeechReadAloud();
      return;
    }
    state.notesAudioBarOpen = !state.notesAudioBarOpen;
    if (state.notesAudioBarOpen) {
      const txt = buildActiveChapterNotesSpeechText();
      if (txt) {
        const lang = state.activeSubjectId === 'urdu' ? 'ur-PK' : useEnglishFor(state.activeSubjectId) ? 'en-IN' : 'hi-IN';
        speakTextOffline(txt, lang, 'notes');
        return;
      }
    }
    renderApp();
  });
  document.getElementById('btnNotesTtsPlayStop')?.addEventListener('click', () => {
    if (state.ttsPlaying && state.ttsActiveSource === 'notes') {
      stopSpeechReadAloud();
      return;
    }
    const txt = buildActiveChapterNotesSpeechText();
    if (txt) {
      const lang = state.activeSubjectId === 'urdu' ? 'ur-PK' : useEnglishFor(state.activeSubjectId) ? 'en-IN' : 'hi-IN';
      speakTextOffline(txt, lang, 'notes');
    }
  });
  document.querySelectorAll<HTMLButtonElement>('[data-tts-rate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rate = Number(btn.dataset.ttsRate || 1.0);
      setTtsSpeechRate(rate);
      if (state.ttsPlaying && state.ttsActiveSource === 'notes') {
        const txt = buildActiveChapterNotesSpeechText();
        const lang = state.activeSubjectId === 'urdu' ? 'ur-PK' : useEnglishFor(state.activeSubjectId) ? 'en-IN' : 'hi-IN';
        if (txt) speakTextOffline(txt, lang, 'notes');
      }
    });
  });

  const openFormulaPocketSheet = async (subjectId: string, unitId = 'all') => {
    const resolvedSub = ['physics', 'chemistry', 'biology', 'mathematics'].includes(subjectId)
      ? subjectId
      : 'physics';
    state.formulaSheetSubjectId = resolvedSub;
    state.formulaSheetUnitId = unitId || 'all';
    state.formulaSheetRevealed = {};
    state.formulaSheetModalOpen = true;
    renderApp();
    if (!state.subjectCache.has(resolvedSub)) {
      try {
        await ensureSubjectLoaded(resolvedSub);
        renderApp();
      } catch {
        // Curated formulas remain fully available even offline
      }
    }
  };
  const openChapterQuiz = async (subjectId: string, chapterId: number, asModal: boolean) => {
    if (!state.subjectCache.has(subjectId)) {
      await ensureSubjectLoaded(subjectId);
    }
    const fullSub = state.subjectCache.get(subjectId);
    const ch = fullSub?.chapters.find((c) => c.id === chapterId) || fullSub?.chapters[0];
    if (!ch) return;
    state.chapterQuiz = buildChapter10QuestionQuiz(subjectId, ch);
    if (asModal) {
      state.chapterQuizModalOpen = true;
    } else {
      state.qrSubjectId = subjectId;
      state.qrChapterId = ch.id;
      state.qrSelectedChapters = new Set([ch.id]);
      state.qrMode = 'chapter_quiz';
      state.tab = 'revision';
    }
    renderApp();
  };

  document.getElementById('btnToggleNotesFocusTimer')?.addEventListener('click', () => {
    state.focusTimer.notesOpen = !state.focusTimer.notesOpen;
    renderApp();
  });

  document.getElementById('btnFocusStartPause')?.addEventListener('click', () => {
    const bar = document.querySelector<HTMLElement>('.focus-session-bar');
    const subId = bar?.dataset.focusSub || (state.tab === 'revision' ? state.qrSubjectId : state.activeSubjectId);
    const chId = Number(bar?.dataset.focusCh || (state.tab === 'revision' ? state.qrChapterId : state.activeChapterId) || 1);
    const title = bar?.dataset.focusTitle || `Ch ${chId}`;
    if (state.focusTimer.running) {
      stopFocusTimerInterval();
      renderApp();
    } else {
      startFocusCountdown(subId, chId, title);
    }
  });

  document.querySelectorAll<HTMLButtonElement>('[data-focus-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mins = Number(btn.dataset.focusPreset || 25);
      stopFocusTimerInterval();
      state.focusTimer.durationMin = mins;
      state.focusTimer.remainingSec = mins * 60;
      state.focusTimer.elapsedSec = 0;
      renderApp();
    });
  });

  document.getElementById('btnFocusReset')?.addEventListener('click', () => {
    stopFocusTimerInterval();
    state.focusTimer.remainingSec = state.focusTimer.durationMin * 60;
    state.focusTimer.elapsedSec = 0;
    renderApp();
  });

  document.getElementById('btnFocusLogNow')?.addEventListener('click', () => {
    logChapterFocusSession(false);
  });

  document.getElementById('btnFocusToggleLog')?.addEventListener('click', () => {
    state.focusTimer.logOpen = !state.focusTimer.logOpen;
    renderApp();
  });

  document.getElementById('btnFocusClearLog')?.addEventListener('click', () => {
    state.focusStore = { byChapter: {}, history: [] };
    persistFocusTrackerStore();
    renderApp();
  });

  document.getElementById('btnOpenChapterQuizNotes')?.addEventListener('click', () => {
    const chId = state.activeChapterId || Array.from(state.activeSelectedChapterIds)[0] || 1;
    void openChapterQuiz(state.activeSubjectId, chId, true);
  });

  document.querySelectorAll<HTMLButtonElement>('[data-start-chapter-quiz-ch]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const subId = btn.dataset.startChapterQuizSub || state.activeSubjectId;
      const chId = Number(btn.dataset.startChapterQuizCh || 1);
      void openChapterQuiz(subId, chId, true);
    });
  });

  const closeChapterQuizModal = () => {
    state.chapterQuizModalOpen = false;
    if (state.ttsActiveSource === 'chapter_quiz') stopSpeechReadAloud(true);
    renderApp();
  };
  document.getElementById('btnCloseChapterQuizModal')?.addEventListener('click', closeChapterQuizModal);
  document.getElementById('btnCloseChapterQuizBottom')?.addEventListener('click', closeChapterQuizModal);
  document.getElementById('chapterQuizBackdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeChapterQuizModal();
  });

  const retakeActiveChapterQuiz = () => {
    const cur = state.chapterQuiz;
    if (!cur) return;
    const fullSub = state.subjectCache.get(cur.subjectId);
    const ch = fullSub?.chapters.find((c) => c.id === cur.chapterId);
    if (!ch) return;
    if (state.ttsActiveSource === 'chapter_quiz') stopSpeechReadAloud(true);
    state.chapterQuiz = buildChapter10QuestionQuiz(cur.subjectId, ch);
    renderApp();
  };
  document.getElementById('btnCqRetake')?.addEventListener('click', retakeActiveChapterQuiz);
  document.getElementById('btnCqRetakeBottom')?.addEventListener('click', retakeActiveChapterQuiz);

  document.getElementById('btnCqNextChapter')?.addEventListener('click', (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    const nextSub = btn.dataset.cqNextSub || state.chapterQuiz?.subjectId || state.activeSubjectId;
    const nextCh = Number(btn.dataset.cqNextCh || 1);
    void openChapterQuiz(nextSub, nextCh, state.chapterQuizModalOpen);
  });

  document.querySelectorAll<HTMLButtonElement>('[data-cq-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.chapterQuiz) return;
      state.chapterQuiz.idx = Number(btn.dataset.cqJump || 0);
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-cq-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.chapterQuiz) return;
      const optIdx = Number(btn.dataset.cqPick);
      if (!Number.isFinite(optIdx)) return;
      evaluateChapterQuizPick(state.chapterQuiz, state.chapterQuiz.idx, optIdx);
      renderApp();
    });
  });

  document.getElementById('btnCqPrev')?.addEventListener('click', () => {
    if (!state.chapterQuiz || state.chapterQuiz.idx <= 0) return;
    state.chapterQuiz.idx -= 1;
    renderApp();
  });

  document.getElementById('btnCqNext')?.addEventListener('click', () => {
    if (!state.chapterQuiz) return;
    if (state.chapterQuiz.idx < state.chapterQuiz.questions.length - 1) {
      state.chapterQuiz.idx += 1;
      renderApp();
    }
  });

  const finishActiveChapterQuiz = () => {
    if (!state.chapterQuiz) return;
    finalizeChapterQuizSession(state.chapterQuiz);
    renderApp();
  };
  document.getElementById('btnCqFinish')?.addEventListener('click', finishActiveChapterQuiz);
  document.getElementById('btnCqFinishEarly')?.addEventListener('click', finishActiveChapterQuiz);

  document.querySelectorAll<HTMLButtonElement>('[data-cq-review-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.chapterQuiz) return;
      state.chapterQuiz.reviewFilter = btn.dataset.cqReviewFilter === 'missed' ? 'missed' : 'all';
      renderApp();
    });
  });

  document.getElementById('btnCqListenQ')?.addEventListener('click', () => {
    if (state.ttsPlaying && state.ttsActiveSource === 'chapter_quiz') {
      stopSpeechReadAloud();
      return;
    }
    const cur = state.chapterQuiz;
    if (!cur) return;
    const q = cur.questions[cur.idx];
    if (!q) return;
    const answered = cur.answers[cur.idx] !== undefined;
    const speech = answered
      ? `${q.question}. ${q.explanation}`
      : `${q.question}. ${q.options.map((o, i) => `Option ${['A', 'B', 'C', 'D'][i] || i + 1}: ${o}`).join('. ')}`;
    const lang = cur.isUrdu ? 'ur-PK' : useEnglishFor(cur.subjectId) ? 'en-IN' : 'hi-IN';
    speakTextOffline(speech, lang, 'chapter_quiz');
  });

  document.getElementById('btnOpenFormulaSheetNotes')?.addEventListener('click', () => {
    const candidate = ['physics', 'chemistry', 'biology', 'mathematics'].includes(state.activeSubjectId)
      ? state.activeSubjectId
      : 'physics';
    void openFormulaPocketSheet(candidate, 'all');
  });
  // btnOpenFormulaSheetQr is handled via the resilient delegated #app click listener below.
  document.getElementById('btnCloseFormulaSheet')?.addEventListener('click', () => {
    state.formulaSheetModalOpen = false;
    if (state.ttsActiveSource === 'formula_sheet') stopSpeechReadAloud(true);
    renderApp();
  });
  document.getElementById('formulaSheetBackdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      state.formulaSheetModalOpen = false;
      if (state.ttsActiveSource === 'formula_sheet') stopSpeechReadAloud(true);
      renderApp();
    }
  });
  document.querySelectorAll<HTMLButtonElement>('[data-fp-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextSub = btn.dataset.fpSub || 'physics';
      void openFormulaPocketSheet(nextSub, 'all');
    });
  });
  document.getElementById('formulaSheetUnitSelect')?.addEventListener('change', (e) => {
    state.formulaSheetUnitId = (e.currentTarget as HTMLSelectElement).value || 'all';
    state.formulaSheetRevealed = {};
    renderApp();
  });
  document.getElementById('btnToggleFormulaHideRhs')?.addEventListener('click', () => {
    state.formulaSheetHideRhs = !state.formulaSheetHideRhs;
    state.formulaSheetRevealed = {};
    renderApp();
  });
  document.getElementById('btnFormulaHideAll')?.addEventListener('click', () => {
    state.formulaSheetRevealed = {};
    renderApp();
  });
  document.getElementById('btnFormulaRevealAll')?.addEventListener('click', () => {
    const data = getActiveFormulaSheetData();
    const allKeys: Record<string, boolean> = {};
    data.curated.forEach((c) => { allKeys[c.id] = true; });
    data.chapterSections.slice(0, data.curated.length ? 6 : 16).forEach((s) => {
      s.formulas.slice(0, data.curated.length ? 3 : 6).forEach((_, idx) => {
        allKeys[`ch-${data.subjectId}-${s.chapterId}-${idx}`] = true;
      });
    });
    state.formulaSheetRevealed = allKeys;
    renderApp();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-fp-reveal-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.fpRevealId || '';
      if (!key) return;
      state.formulaSheetRevealed[key] = !state.formulaSheetRevealed[key];
      renderApp();
    });
  });
  document.getElementById('btnListenFormulaSheet')?.addEventListener('click', () => {
    if (state.ttsPlaying && state.ttsActiveSource === 'formula_sheet') {
      stopSpeechReadAloud();
      return;
    }
    const data = getActiveFormulaSheetData();
    const curatedSpeech = data.curated.map((c) => `${data.useEn ? c.nameEn : c.nameHi}. ${c.speechText}`).join(' ');
    const extraSpeech = !curatedSpeech
      ? data.chapterSections.map((s) => `${s.title}. ${s.formulas.join('. ')}`).join('. ')
      : '';
    const speech = curatedSpeech || extraSpeech;
    const lang = data.subjectId === 'urdu' ? 'ur-PK' : data.useEn ? 'en-IN' : 'hi-IN';
    if (speech) speakTextOffline(speech, lang, 'formula_sheet');
  });
  document.getElementById('btnPrintFormulaPocketSheet')?.addEventListener('click', () => {
    const data = getActiveFormulaSheetData();
    const tabMeta = FORMULA_SUBJECT_TABS.find((t) => t.id === data.subjectId);
    const fullSub = state.subjectCache.get(data.subjectId);
    const subjectTitle = tabMeta
      ? (data.useEn ? tabMeta.labelEn : tabMeta.labelHi)
      : fullSub
        ? formatSubjectDisplayName(fullSub)
        : data.subjectId;
    const unitLbl =
      state.formulaSheetUnitId === 'all'
        ? ui('All Units', 'सभी इकाइयाँ')
        : data.units.find((u) => u.id === state.formulaSheetUnitId)?.label || state.formulaSheetUnitId;
    const html = buildFormulaPocketA4PrintHtml(
      subjectTitle,
      unitLbl,
      data.curated,
      data.chapterSections,
      data.isUrdu,
      data.useEn,
    );
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.saveSilentPdf === 'function') {
      try {
        bridge.saveSilentPdf(html, `BSEB_Formula_Sheet_${data.subjectId}.pdf`);
        return;
      } catch {
        // fallback to window.print
      }
    }
    const host = document.getElementById('printPaperHost');
    if (host) {
      host.innerHTML = html.replace(/^[\s\S]*?<body[^>]*>/i, '').replace(/<\/body>[\s\S]*$/i, '');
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
  });

  // Snap-to-Flashcard Modal triggers & OCR scanning
  const openSnapFlashcardModal = (subId: string, chId: number) => {
    state.snapFlashcardSubjectId = subId;
    state.snapFlashcardChapterId = chId || 1;
    state.snapFlashcardStatus = '';
    state.snapFlashcardModalOpen = true;
    renderApp();
  };
  document.getElementById('btnOpenSnapFlashcardNotes')?.addEventListener('click', () => {
    openSnapFlashcardModal(state.activeSubjectId, state.activeChapterId);
  });
  // btnOpenSnapFlashcardQr & btnOpenSnapFlashcardQrTop are handled via the resilient delegated #app click listener below.
  const closeSnapFc = () => {
    state.snapFlashcardModalOpen = false;
    renderApp();
  };
  document.getElementById('btnCloseSnapFlashcard')?.addEventListener('click', closeSnapFc);
  document.getElementById('btnCancelSnapFlashcard')?.addEventListener('click', closeSnapFc);
  document.getElementById('snapFlashcardBackdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeSnapFc();
  });
  document.getElementById('snapFcSubjectSelect')?.addEventListener('change', (e) => {
    state.snapFlashcardSubjectId = (e.currentTarget as HTMLSelectElement).value;
    state.snapFlashcardChapterId = 1;
    renderApp();
  });
  document.getElementById('snapFcChapterSelect')?.addEventListener('change', (e) => {
    state.snapFlashcardChapterId = Number((e.currentTarget as HTMLSelectElement).value || 1);
  });
  document.getElementById('snapFcFrontInput')?.addEventListener('input', (e) => {
    state.snapFlashcardFront = (e.currentTarget as HTMLTextAreaElement).value;
  });
  document.getElementById('snapFcBackInput')?.addEventListener('input', (e) => {
    state.snapFlashcardBack = (e.currentTarget as HTMLTextAreaElement).value;
  });
  const snapWebOcrInput = document.getElementById('snapFlashcardWebOcrInput') as HTMLInputElement | null;
  if (snapWebOcrInput) {
    snapWebOcrInput.addEventListener('change', async () => {
      const file = snapWebOcrInput.files?.[0];
      if (!file) return;
      state.snapFlashcardStatus = ui('Scanning note photo...', 'नोट फ़ोटो स्कैन हो रही है...');
      renderApp();
      let found = '';
      try {
        const winAny = window as unknown as {
          TextDetector?: new () => { detect: (src: ImageBitmap) => Promise<Array<{ rawValue?: string }>> };
        };
        if (typeof winAny.TextDetector === 'function' && typeof createImageBitmap === 'function') {
          const bmp = await createImageBitmap(file);
          const blocks = await new winAny.TextDetector().detect(bmp);
          found = blocks.map((b) => String(b.rawValue || '').trim()).filter(Boolean).join('\n').trim();
        }
      } catch {
        // fallback below
      }
      if (found) {
        const lines = found.split(/\n+/).map((l) => l.trim()).filter(Boolean);
        if (!state.snapFlashcardFront && lines.length >= 2) {
          state.snapFlashcardFront = lines[0].slice(0, 160);
          state.snapFlashcardBack = lines.slice(1).join('\n');
        } else {
          state.snapFlashcardBack = found;
        }
        state.snapFlashcardStatus = ui('✓ OCR text extracted! Tap Save Flashcard.', '✓ OCR टेक्स्ट स्कैन हो गया! अब सहेजें।');
      } else {
        state.snapFlashcardStatus = ui(
          `📷 Photo loaded (${file.name}). Full Hindi/English/Urdu OCR runs in the Android APK — or type your note below.`,
          `📷 फ़ोटो लोड हुई (${file.name})। पूर्ण हिंदी/English/उर्दू OCR Android APK में चलता है — या नीचे टेक्स्ट लिखें।`,
        );
      }
      renderApp();
    });
  }
  document.getElementById('btnSnapFcScanOcr')?.addEventListener('click', () => {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.captureAndRecognizeAnswer === 'function') {
      state.snapFlashcardStatus = ui('Opening OCR scanner (HI · EN · UR)...', 'OCR स्कैनर खुल रहा है (HI · EN · UR)...');
      renderApp();
      try {
        bridge.captureAndRecognizeAnswer('snap_flashcard');
        return;
      } catch {
        // fallback to file input
      }
    }
    if (snapWebOcrInput) {
      snapWebOcrInput.value = '';
      snapWebOcrInput.click();
    }
  });
  document.getElementById('btnSaveSnapFlashcard')?.addEventListener('click', () => {
    const front = state.snapFlashcardFront.trim();
    const back = state.snapFlashcardBack.trim();
    if (!front || !back) {
      state.snapFlashcardStatus = ui('Please fill both Front (Heading) and Back (Note/Answer).', 'कृपया सामने (शीर्षक) और पीछे (उत्तर/नोट) दोनों भरें।');
      renderApp();
      return;
    }
    const newCard: CustomSnapFlashcard = {
      id: `snap_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      subjectId: state.snapFlashcardSubjectId,
      chapterId: state.snapFlashcardChapterId || 1,
      front,
      back,
      isUrdu: containsUrduScript(`${front} ${back}`) || state.snapFlashcardSubjectId === 'urdu',
      createdAt: Date.now(),
    };
    state.customFlashcards = [newCard, ...state.customFlashcards];
    saveCustomSnapFlashcards(state.customFlashcards);
    state.snapFlashcardFront = '';
    state.snapFlashcardBack = '';
    state.snapFlashcardStatus = ui('✓ Saved to your personal Flashcards deck!', '✓ पर्सनल फ्लैशकार्ड डेक में सहेजा गया!');
    triggerCompletionPop(ui('Flashcard Saved!', 'फ्लैशकार्ड सहेजा गया!'));
    renderApp();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-delete-snap-card]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delId = btn.dataset.deleteSnapCard || '';
      state.customFlashcards = state.customFlashcards.filter((c) => c.id !== delId);
      saveCustomSnapFlashcards(state.customFlashcards);
      state.qrCardIdx = 0;
      renderApp();
    });
  });

  // Quick Revision Flashcard TTS Listen + Speed cycle
  document.getElementById('btnQrListenCard')?.addEventListener('click', () => {
    if (state.ttsPlaying && state.ttsActiveSource === 'flashcard') {
      stopSpeechReadAloud();
      return;
    }
    const sub = state.subjectCache.get(state.qrSubjectId);
    const cards = buildWebMultiChapterFlashcards(state.qrSubjectId, getQrActiveChapters(sub), state.qrSelectedTopic);
    const card = cards[state.qrCardIdx] || cards[0];
    if (card) {
      const lang = state.qrSubjectId === 'urdu' ? 'ur-PK' : useEnglishFor(state.qrSubjectId) ? 'en-IN' : 'hi-IN';
      speakTextOffline(`${card.front}. ${card.back}`, lang, 'flashcard');
    }
  });
  document.getElementById('btnQrCycleTtsSpeed')?.addEventListener('click', () => {
    const rates = [0.85, 1.0, 1.25];
    const idx = rates.findIndex((r) => Math.abs(r - state.settings.ttsSpeechRate) < 0.05);
    setTtsSpeechRate(rates[(idx + 1) % rates.length]);
  });

  // Interactive Tap-to-Attempt MCQ Quiz Cards inside Notes Reader
  document.querySelectorAll<HTMLButtonElement>('[data-notes-quiz-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cardKey = btn.dataset.notesQuizKey || '';
      const pool = btn.dataset.notesQuizPool as 'pyq' | 'exp2027' | undefined;
      const chId = Number(btn.dataset.notesQuizCh || '0');
      const qIdx = Number(btn.dataset.notesQuizQidx || '-1');
      const optIdx = Number(btn.dataset.notesQuizOptidx || '-1');
      if (!cardKey || qIdx < 0 || optIdx < 0) return;
      if (typeof state.notesInteractiveQuizAnswers[cardKey] === 'number') return;

      state.notesInteractiveQuizAnswers[cardKey] = optIdx;

      const sub = state.subjectCache.get(state.activeSubjectId);
      const ch = sub?.chapters.find((c) => c.id === chId);
      if (ch) {
        const hasNotesTopicFilter =
          state.activeSelectedTopicIds.size > 0 || state.activeSelectedSubTopicIds.size > 0;
        const filterList = (arr: McqItem[]): McqItem[] =>
          hasNotesTopicFilter
            ? filterItemsByTopicScope(
                arr,
                (m) => `${m.question || ''} ${m.questionEn || ''} ${(m.options || []).join(' ')} ${m.explanation || ''} ${m.explanationEn || ''}`,
                () => ch.id,
                state.topicTaxonomy,
                state.activeSubjectId,
                state.activeSelectedTopicIds,
                state.activeSelectedSubTopicIds,
                0,
              )
            : arr;

        let mcq: McqItem | undefined;
        if (pool === 'exp2027') {
          mcq = filterList(ch.expected2027?.mcqs || [])[qIdx];
        } else {
          mcq = filterList(ch.mcqs || []).filter((m) =>
            matchesPyqFilter(state.print.pyqFilterMode, m.year, m.variants),
          )[qIdx];
        }
        if (mcq && optIdx !== mcq.correctIndex) {
          recordQuickRevMistake(state.activeSubjectId, ch.id, mcq);
        }
      }

      const scrollY = window.scrollY;
      renderApp();
      window.scrollTo({ top: scrollY, behavior: 'instant' as ScrollBehavior });
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-notes-quiz-reset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prefix = btn.dataset.notesQuizReset || '';
      if (!prefix) return;
      Object.keys(state.notesInteractiveQuizAnswers).forEach((k) => {
        if (k.startsWith(prefix)) delete state.notesInteractiveQuizAnswers[k];
      });
      const scrollY = window.scrollY;
      renderApp();
      window.scrollTo({ top: scrollY, behavior: 'instant' as ScrollBehavior });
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

  document.getElementById('btnToggleChapterComplete')?.addEventListener('click', () => {
    const sub = state.subjectCache.get(state.activeSubjectId);
    if (!sub) return;
    const ch = sub.chapters.find((c) => c.id === state.activeChapterId) || sub.chapters[0];
    if (!ch) return;
    const nowComplete = toggleChapterCompleted(sub.id, ch.id);
    if (nowComplete) {
      triggerCompletionPop(ui(`Chapter ${ch.id} Completed`, `अध्याय ${ch.id} पूर्ण`));
    }
    state.pdfStatusToast = nowComplete
      ? ui(`✓ Chapter ${ch.id} marked Complete`, `✓ अध्याय ${ch.id} पूर्ण चिह्नित किया गया`)
      : ui(`Chapter ${ch.id} marked Incomplete`, `अध्याय ${ch.id} अपूर्ण चिह्नित`);
    renderApp();
    window.setTimeout(() => {
      if (state.pdfStatusToast) {
        state.pdfStatusToast = '';
        renderApp();
      }
    }, 2200);
  });

  document.querySelectorAll<HTMLButtonElement>('[data-toggle-ch-complete-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const subId = btn.dataset.toggleChCompleteSub || '';
      const chId = Number(btn.dataset.toggleChCompleteCh || 0);
      if (!subId || !chId) return;
      const nowComplete = toggleChapterCompleted(subId, chId);
      if (nowComplete) {
        triggerCompletionPop(ui(`Chapter ${chId} Completed`, `अध्याय ${chId} पूर्ण`));
      }
      state.pdfStatusToast = nowComplete
        ? ui(`✓ Chapter ${chId} marked Complete`, `✓ अध्याय ${chId} पूर्ण चिह्नित किया गया`)
        : ui(`Chapter ${chId} marked Incomplete`, `अध्याय ${chId} अपूर्ण चिह्नित`);
      renderApp();
      window.setTimeout(() => {
        if (state.pdfStatusToast) {
          state.pdfStatusToast = '';
          renderApp();
        }
      }, 2200);
    });
  });

  // Continue Where You Left Off dismiss / resume actions
  document.querySelectorAll<HTMLButtonElement>('[data-dismiss-note-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const subId = btn.dataset.dismissNoteSub || '';
      const chId = Number(btn.dataset.dismissNoteCh || 0);
      if (subId && chId > 0) {
        clearInProgressNote(subId, chId);
        renderApp();
      }
    });
  });
  document.getElementById('btnResumeMidwayRev')?.addEventListener('click', () => {
    const rev = state.inProgressRevision;
    if (!rev) return;
    state.qrSubjectId = rev.subjectId;
    state.qrChapterId = rev.chapterId;
    state.qrMode = rev.mode as typeof state.qrMode;
    state.qrCardIdx = rev.currentIdx;
    state.tab = 'revision';
    void ensureSubjectLoaded(rev.subjectId).then(() => renderApp());
    renderApp();
  });
  document.getElementById('btnDismissMidwayRev')?.addEventListener('click', () => {
    clearInProgressRevision();
    renderApp();
  });

  // Today's 3-Step Target modal shortcuts (closes modal on launch)
  document.getElementById('btnDailyStep1')?.addEventListener('click', (e) => {
    const el = e.currentTarget as HTMLButtonElement;
    const subId = el.dataset.dtSub || state.activeSubjectId;
    const chId = Number(el.dataset.dtCh || 1);
    state.targetModalOpen = false;
    state.activeSubjectId = subId;
    state.activeChapterId = chId;
    state.notesTopMode = 'notes';
    state.notesViewMode = 'reader';
    state.tab = 'notes';
    void ensureSubjectLoaded(subId).then(() => renderApp());
    renderApp();
  });
  document.getElementById('btnDailyStep2')?.addEventListener('click', (e) => {
    const el = e.currentTarget as HTMLButtonElement;
    const subId = el.dataset.dtSub || state.qrSubjectId;
    const dueCnt = Number(el.dataset.dtDue || 0);
    state.targetModalOpen = false;
    state.qrSubjectId = subId;
    state.qrMode = dueCnt > 0 ? 'due_today' : 'flashcards';
    state.tab = 'revision';
    void ensureSubjectLoaded(subId).then(() => renderApp());
    renderApp();
  });
  document.getElementById('btnDailyStep3')?.addEventListener('click', (e) => {
    const el = e.currentTarget as HTMLButtonElement;
    const subId = el.dataset.dtSub || state.activeSubjectId || 'biology';
    const plan = state.targetPlan;
    state.targetModalOpen = false;
    state.targetDailyGoal = plan.questionsGoal;
    if (plan.practiceLayer === 0) {
      state.targetLayerMode = 'blend';
    } else {
      state.targetLayerMode = 'progressive';
      state.targetActiveLayer = plan.practiceLayer;
    }
    state.testHubSubjectId = subId;
    state.testHubPanel = 'practice';
    state.tab = 'tests';
    void launchLayeredTargetPractice(subId, []);
  });

  document.querySelectorAll<HTMLButtonElement>('[data-dash-trend-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.dashTrendSubject = btn.dataset.dashTrendSub || 'all';
      renderApp();
    });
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
      rerenderPreservingScroll('.pdf-builder-scroll');
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-cols]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cols = Number(btn.dataset.cols) as 1 | 2 | 3;
      state.print.columnCount = cols;
      if (cols === 3) state.print.orientation = 'landscape';
      savePrintState(state.print);
      rerenderPreservingScroll('.pdf-builder-scroll');
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-ink]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.print.inkMode = btn.dataset.ink as 'full' | 'eco' | 'bw';
      savePrintState(state.print);
      rerenderPreservingScroll('.pdf-builder-scroll');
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
  document.querySelectorAll<HTMLButtonElement>('[data-pdf-scope]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = (btn.dataset.pdfScope as 'book' | 'units' | 'custom') || 'book';
      state.pdfBuilderScope = next;
      if (next === 'units') {
        const subSum = state.subjectsIndex.find((s) => s.id === state.activeSubjectId);
        if (subSum) {
          const validIds = new Set(subSum.units.map((u) => u.id));
          state.pdfBuilderUnitIds = new Set(Array.from(state.pdfBuilderUnitIds).filter((id) => validIds.has(id)));
          if (state.pdfBuilderUnitIds.size === 0 && subSum.units[0]) {
            state.pdfBuilderUnitIds.add(subSum.units[0].id);
          }
        }
      }
      rerenderPreservingScroll('.pdf-builder-scroll');
    });
  });
  document.querySelectorAll<HTMLInputElement>('[data-pdf-unit-check]').forEach((chk) => {
    chk.addEventListener('change', () => {
      const uid = chk.dataset.pdfUnitCheck || '';
      if (!uid) return;
      if (chk.checked) state.pdfBuilderUnitIds.add(uid);
      else state.pdfBuilderUnitIds.delete(uid);
      rerenderPreservingScroll('.pdf-builder-scroll');
    });
  });
  document.getElementById('btnPdfPickCustomTopics')?.addEventListener('click', () => {
    state.printModalOpen = false;
    openNotesHierarchySheet({ lockedSubject: true, returnToPdfBuilder: true });
  });

  (document.getElementById('chkPdfTheory') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeTheory = (e.target as HTMLInputElement).checked;
    savePrintState(state.print);
    rerenderPreservingScroll('.pdf-builder-scroll');
  });
  (document.getElementById('chkPdfTables') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeTables = (e.target as HTMLInputElement).checked;
    savePrintState(state.print);
    rerenderPreservingScroll('.pdf-builder-scroll');
  });
  (document.getElementById('chkPdfDiagrams') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeDiagrams = (e.target as HTMLInputElement).checked;
    savePrintState(state.print);
    rerenderPreservingScroll('.pdf-builder-scroll');
  });
  (document.getElementById('chkPdfSolvedExamples') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeSolvedExamples = (e.target as HTMLInputElement).checked;
    savePrintState(state.print);
    rerenderPreservingScroll('.pdf-builder-scroll');
  });
  (document.getElementById('chkPdfBoardVvi') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    const checked = (e.target as HTMLInputElement).checked;
    state.print.includeVvi = checked;
    state.print.includeShortPyqs = checked;
    state.print.includeLongPyqs = checked;
    state.print.includeExpected2027 = checked;
    savePrintState(state.print);
    rerenderPreservingScroll('.pdf-builder-scroll');
  });
  (document.getElementById('chkPdfMcqs') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.includeObjectivePyqs = (e.target as HTMLInputElement).checked;
    savePrintState(state.print);
    rerenderPreservingScroll('.pdf-builder-scroll');
  });
  (document.getElementById('chkPdfAnswerKeyEnd') as HTMLInputElement | null)?.addEventListener('change', (e) => {
    state.print.hideAnswers = !(e.target as HTMLInputElement).checked;
    savePrintState(state.print);
    rerenderPreservingScroll('.pdf-builder-scroll');
  });

  const applyPdfBuilderScopeAndExport = async (mode: 'download' | 'share') => {
    const loaded = await ensureSubjectLoaded(state.activeSubjectId);
    const scopeMode = state.pdfBuilderScope || 'book';
    if (scopeMode === 'book') {
      state.activeScope = 'book';
      state.activeSelectedChapterIds = new Set(loaded.chapters.map((c) => c.id));
      state.activeSelectedTopicIds.clear();
      state.activeSelectedSubTopicIds.clear();
    } else if (scopeMode === 'units') {
      const pickedUnitIds = Array.from(state.pdfBuilderUnitIds);
      const unitChapterIds: number[] = [];
      for (const u of loaded.units) {
        if (pickedUnitIds.includes(u.id)) unitChapterIds.push(...u.chapterIds);
      }
      if (unitChapterIds.length > 0) {
        state.activeScope = 'custom';
        state.activeSelectedChapterIds = new Set(unitChapterIds);
        state.activeChapterId = unitChapterIds[0];
        state.activeSelectedTopicIds.clear();
        state.activeSelectedSubTopicIds.clear();
      } else {
        state.activeScope = 'book';
        state.activeSelectedChapterIds = new Set(loaded.chapters.map((c) => c.id));
      }
    } else {
      if (state.activeSelectedChapterIds.size === 0 && loaded.chapters[0]) {
        state.activeScope = 'single';
        state.activeChapterId = loaded.chapters[0].id;
        state.activeSelectedChapterIds = new Set([loaded.chapters[0].id]);
      } else if (state.activeSelectedChapterIds.size === 1) {
        state.activeScope = 'single';
        state.activeChapterId = Array.from(state.activeSelectedChapterIds)[0];
      } else {
        state.activeScope = 'custom';
      }
    }
    state.printModalOpen = false;
    state.tab = 'notes';
    state.notesViewMode = 'reader';
    state.notesTopicMode = true;
    state.notesPrintFriendly = true;
    savePrintState(state.print);
    renderApp();
    if (mode === 'download') {
      triggerDirectNotesPdfDownload();
    } else {
      void triggerShareNotesPdf();
    }
  };

  document.getElementById('btnModalExportPdf')?.addEventListener('click', () => {
    void applyPdfBuilderScopeAndExport('download');
  });
  document.getElementById('btnModalSharePdf')?.addEventListener('click', () => {
    void applyPdfBuilderScopeAndExport('share');
  });
  document.getElementById('btnModalSystemPrint')?.addEventListener('click', () => {
    void applyPdfBuilderScopeAndExport('download');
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

  // Compact Dashboard Segmented Tabs, Quick Revision Shortcut & Collapsible Builder
  document.getElementById('btnDashJumpRevision')?.addEventListener('click', async () => {
    state.tab = 'revision';
    await ensureSubjectLoaded(state.qrSubjectId);
    renderApp();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-dash-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.dashTab;
      if (next === 'board' || next === 'custom') {
        state.dashTab = next;
        renderApp();
      }
    });
  });

  document.getElementById('btnToggleCustomBuilder')?.addEventListener('click', () => {
    state.builderExpanded = !state.builderExpanded;
    renderApp();
  });

  // Dedicated Quick Revision Studio (9 Active-Recall Modes + Multi-Topic/Sub-Topic + Weakness Tracker)
  document.getElementById('btnOpenQrHierarchyPicker')?.addEventListener('click', openQrHierarchySheet);
  document.getElementById('btnClearQrMultiTopics')?.addEventListener('click', () => {
    state.qrSelectedTopicIds.clear();
    state.qrSelectedSubTopicIds.clear();
    state.qrCardIdx = 0;
    state.qrTfIdx = 0;
    state.qrFbIdx = 0;
    state.qrMatch = null;
    renderApp();
  });
  document.getElementById('btnClearQrTopic')?.addEventListener('click', () => {
    state.qrSelectedTopic = '';
    state.qrCardIdx = 0;
    state.qrTfIdx = 0;
    state.qrFbIdx = 0;
    renderApp();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-drill-topic]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const topic = btn.dataset.drillTopic || '';
      const mode = (btn.dataset.drillMode as QrMode) || 'flashcards';
      state.qrSelectedTopic = topic;
      state.qrMode = mode;
      state.qrCardIdx = 0;
      state.qrCardFlipped = false;
      state.qrTfIdx = 0;
      state.qrFbIdx = 0;
      renderApp();
    });
  });

  // Resilient single delegated click listener on #app for Quick Revision modes, Diagram Quiz (incl. SVG pins), Match Pairs, Formula Sheet & Snap-to-Flashcard
  const appRootEl = document.getElementById('app');
  if (appRootEl && !qrDelegatedClickBound) {
    qrDelegatedClickBound = true;
    const resetDiagramById = (diagId: string) => {
      if (!diagId) return;
      if (qrDiagWrongResetTimer) {
        window.clearTimeout(qrDiagWrongResetTimer);
        qrDiagWrongResetTimer = null;
      }
      state.qrDiagramRevealed[diagId] = {};
      state.qrDiagramMatchMatched[diagId] = {};
      state.qrDiagramMatchSelectedPin[diagId] = null;
      state.qrDiagramMatchWrong[diagId] = null;
      state.qrDiagramMatchMistakes[diagId] = 0;
      delete state.qrDiagramQuizState[diagId];
      renderApp();
    };

    const evaluateWebMatchAttempt = (round: MatchRoundState, leftId: string, rightId: string) => {
      if (qrMatchWrongResetTimer) {
        window.clearTimeout(qrMatchWrongResetTimer);
        qrMatchWrongResetTimer = null;
      }
      round.attempts += 1;
      if (leftId === rightId) {
        round.matchedIds = [...round.matchedIds, leftId];
        round.selectedLeft = null;
        round.selectedRight = null;
        round.wrongPair = null;
        recordTodayStudyActivity();
        const allDone = round.matchedIds.length >= round.leftItems.length;
        triggerCompletionPop(allDone ? ui('All Pairs Matched!', 'सभी जोड़े सही मिलान!') : ui('Matched!', 'सही मिलान!'));
        renderApp();
      } else {
        round.wrongPair = { left: leftId, right: rightId };
        round.selectedLeft = null;
        round.selectedRight = null;
        renderApp();
        qrMatchWrongResetTimer = window.setTimeout(() => {
          qrMatchWrongResetTimer = null;
          if (state.qrMatch && state.qrMatch.wrongPair?.left === leftId && state.qrMatch.wrongPair?.right === rightId) {
            state.qrMatch.wrongPair = null;
            renderApp();
          }
        }, 650);
      }
    };

    appRootEl.addEventListener('click', (ev) => {
      const rawTarget = ev.target as Element | null;
      if (!rawTarget || typeof rawTarget.closest !== 'function') return;

      // 1. All-Formula Pocket Sheet & Snap-to-Flashcard Quick Revision top triggers
      if (rawTarget.closest('#btnOpenFormulaSheetQr')) {
        const targetSub = ['physics', 'chemistry', 'biology', 'mathematics'].includes(state.qrSubjectId)
          ? state.qrSubjectId
          : 'physics';
        state.formulaSheetSubjectId = targetSub;
        state.formulaSheetUnitId = 'all';
        state.formulaSheetRevealed = {};
        state.formulaSheetModalOpen = true;
        renderApp();
        if (!state.subjectCache.has(targetSub)) {
          void ensureSubjectLoaded(targetSub).then(() => renderApp()).catch(() => undefined);
        }
        return;
      }
      if (rawTarget.closest('#btnOpenSnapFlashcardQrTop') || rawTarget.closest('#btnOpenSnapFlashcardQr')) {
        state.snapFlashcardSubjectId = state.qrSubjectId;
        state.snapFlashcardChapterId = state.qrChapterId || 1;
        state.snapFlashcardStatus = '';
        state.snapFlashcardModalOpen = true;
        renderApp();
        return;
      }

      // 2. All 13 Quick Revision Mode Tabs
      const qrTabBtn = rawTarget.closest('[data-web-qr-tab]') as HTMLElement | null;
      if (qrTabBtn) {
        const next = (qrTabBtn.getAttribute('data-web-qr-tab') as QrMode) || 'flashcards';
        if (state.qrMode === 'sprint' && next !== 'sprint') stopQrSprintTimer();
        if (state.qrMode === 'autoplay' && next !== 'autoplay') stopQrAutoPlay();
        state.qrMode = next;
        renderApp();
        if (!state.subjectCache.has(state.qrSubjectId)) {
          void ensureSubjectLoaded(state.qrSubjectId).then(() => renderApp());
        }
        return;
      }

      // 3. Diagram Quiz Subject Quick Switch (from empty language subject)
      const diagSubBtn = rawTarget.closest('[data-diag-switch-sub]') as HTMLElement | null;
      if (diagSubBtn) {
        const nextSub = diagSubBtn.getAttribute('data-diag-switch-sub') || 'biology';
        state.qrSubjectId = nextSub;
        state.qrDiagramIdx = 0;
        state.qrSelectedChapters.clear();
        state.qrSelectedTopic = '';
        renderApp();
        if (!state.subjectCache.has(nextSub)) {
          void ensureSubjectLoaded(nextSub).then(() => renderApp());
        }
        return;
      }

      // 4. Diagram Quiz Selector, Mode Switcher, SVG/Button Pin Taps, Match Labels, Quiz Options, Reset & Next
      const diagSelectBtn = rawTarget.closest('[data-diag-select]') as HTMLElement | null;
      if (diagSelectBtn) {
        state.qrDiagramIdx = Number(diagSelectBtn.getAttribute('data-diag-select') || 0);
        renderApp();
        return;
      }
      const diagModeBtn = rawTarget.closest('[data-diag-mode]') as HTMLElement | null;
      if (diagModeBtn) {
        const m = diagModeBtn.getAttribute('data-diag-mode') as DiagramLabMode;
        if (m === 'explore' || m === 'match' || m === 'quiz') {
          state.qrDiagramMode = m;
          renderApp();
        }
        return;
      }
      const diagPinEl = rawTarget.closest('[data-diagram-pin]');
      if (diagPinEl) {
        const pinNum = Number(diagPinEl.getAttribute('data-diagram-pin') || 0);
        const host = diagPinEl.closest('[data-diag-id]');
        const diagId = diagPinEl.getAttribute('data-diag-id') || host?.getAttribute('data-diag-id') || '';
        if (!pinNum || !diagId) return;
        if (state.qrDiagramMode === 'explore') {
          state.qrDiagramActivePin[diagId] = pinNum;
          renderApp();
        } else if (state.qrDiagramMode === 'match') {
          const matchedMap = state.qrDiagramMatchMatched[diagId] || {};
          if (!matchedMap[pinNum]) {
            state.qrDiagramMatchSelectedPin[diagId] = pinNum;
            state.qrDiagramMatchWrong[diagId] = null;
            renderApp();
          }
        }
        return;
      }
      const diagLabelBtn = rawTarget.closest('[data-diag-match-label]') as HTMLElement | null;
      if (diagLabelBtn) {
        const labelNum = Number(diagLabelBtn.getAttribute('data-diag-match-label') || 0);
        const diagId = diagLabelBtn.getAttribute('data-diag-id') || '';
        if (!labelNum || !diagId) return;
        if (!state.qrDiagramMatchMatched[diagId]) state.qrDiagramMatchMatched[diagId] = {};
        const matchedMap = state.qrDiagramMatchMatched[diagId];
        if (matchedMap[labelNum]) return;
        if (qrDiagWrongResetTimer) {
          window.clearTimeout(qrDiagWrongResetTimer);
          qrDiagWrongResetTimer = null;
        }
        const targetPin = state.qrDiagramMatchSelectedPin[diagId];
        if (!targetPin) return;
        if (targetPin === labelNum) {
          matchedMap[labelNum] = true;
          state.qrDiagramMatchWrong[diagId] = null;
          state.qrDiagramMatchSelectedPin[diagId] = null;
          recordTodayStudyActivity();
          triggerCompletionPop(ui('Pin Matched!', 'पिन सही मिलान!'));
          renderApp();
        } else {
          state.qrDiagramMatchWrong[diagId] = { pin: targetPin, labelNum };
          state.qrDiagramMatchMistakes[diagId] = (state.qrDiagramMatchMistakes[diagId] || 0) + 1;
          renderApp();
          qrDiagWrongResetTimer = window.setTimeout(() => {
            qrDiagWrongResetTimer = null;
            const curW = state.qrDiagramMatchWrong[diagId];
            if (curW && curW.pin === targetPin && curW.labelNum === labelNum) {
              state.qrDiagramMatchWrong[diagId] = null;
              renderApp();
            }
          }, 650);
        }
        return;
      }
      const diagQuizOpt = rawTarget.closest('[data-diag-quiz-opt]') as HTMLElement | null;
      if (diagQuizOpt) {
        const optNum = Number(diagQuizOpt.getAttribute('data-diag-quiz-opt') || 0);
        const targetNum = Number(diagQuizOpt.getAttribute('data-diag-quiz-target') || 0);
        const diagId = diagQuizOpt.getAttribute('data-diag-id') || '';
        const chId = Number(diagQuizOpt.getAttribute('data-diag-ch') || 1);
        const targetText = diagQuizOpt.getAttribute('data-diag-target-text') || `Diagram Part ${targetNum}`;
        const qz = state.qrDiagramQuizState[diagId];
        if (!qz || qz.results[targetNum]) return;
        const isCorrect = optNum === targetNum;
        qz.chosenOpt = optNum;
        qz.results[targetNum] = isCorrect ? 'correct' : 'wrong';
        if (isCorrect) {
          qz.score += 1;
          triggerCompletionPop(ui('Correct Part!', 'सही भाग!'));
        }
        recordTopicAttempt(state.qrSubjectId, chId, `Diagram: ${targetText}`, isCorrect, { lastSource: 'rev' });
        recordTodayStudyActivity();
        renderApp();
        return;
      }
      const btnDiagQuizNext = rawTarget.closest('#btnDiagQuizNext') as HTMLElement | null;
      if (btnDiagQuizNext) {
        const diagId = btnDiagQuizNext.getAttribute('data-diag-id') || '';
        const qz = state.qrDiagramQuizState[diagId];
        if (!qz) return;
        qz.idx += 1;
        qz.chosenOpt = null;
        renderApp();
        return;
      }
      const btnDiagReset = rawTarget.closest('#btnDiagReset, #btnDiagResetTop') as HTMLElement | null;
      if (btnDiagReset) {
        resetDiagramById(btnDiagReset.getAttribute('data-diag-id') || '');
        return;
      }
      const btnDiagNext = rawTarget.closest('#btnDiagNext') as HTMLElement | null;
      if (btnDiagNext) {
        const total = Number(btnDiagNext.getAttribute('data-diag-total') || 1);
        state.qrDiagramIdx = (state.qrDiagramIdx + 1) % Math.max(1, total);
        renderApp();
        return;
      }

      // 5. Match Pairs (Left-first OR Right-first selection + auto-clearing wrong flash)
      if (rawTarget.closest('#btnMatchShuffle')) {
        const sub = state.subjectCache.get(state.qrSubjectId);
        const chs = getQrActiveChapters(sub);
        if (!ensureWebMatchRound(state.qrSubjectId, chs, true) && sub) {
          ensureWebMatchRound(state.qrSubjectId, sub.chapters, true);
        }
        renderApp();
        return;
      }
      const matchLeftBtn = rawTarget.closest('[data-match-left]') as HTMLElement | null;
      if (matchLeftBtn) {
        const round = state.qrMatch;
        if (!round) return;
        const lid = matchLeftBtn.getAttribute('data-match-left') || '';
        if (!lid || round.matchedIds.includes(lid)) return;
        if (round.selectedRight) {
          evaluateWebMatchAttempt(round, lid, round.selectedRight);
        } else {
          round.selectedLeft = round.selectedLeft === lid ? null : lid;
          round.wrongPair = null;
          renderApp();
        }
        return;
      }
      const matchRightBtn = rawTarget.closest('[data-match-right]') as HTMLElement | null;
      if (matchRightBtn) {
        const round = state.qrMatch;
        if (!round) return;
        const rid = matchRightBtn.getAttribute('data-match-right') || '';
        if (!rid || round.matchedIds.includes(rid)) return;
        if (round.selectedLeft) {
          evaluateWebMatchAttempt(round, round.selectedLeft, rid);
        } else {
          round.selectedRight = round.selectedRight === rid ? null : rid;
          round.wrongPair = null;
          renderApp();
        }
        return;
      }
    });
  }

  // True/False Speed Drill Events
  document.querySelectorAll<HTMLButtonElement>('[data-tf-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.tfId || '';
      const pick = btn.dataset.tfPick === 'true';
      const ans = btn.dataset.tfAns === 'true';
      const topic = btn.dataset.tfTopic || '';
      const chId = Number(btn.dataset.tfCh || state.qrChapterId);
      if (!id || state.qrTfAnswers[id] !== undefined) return;
      state.qrTfAnswers[id] = pick;
      recordTopicAttempt(state.qrSubjectId, chId, topic, pick === ans);
      if (pick === ans) triggerCompletionPop(ui('Correct Answer!', 'सही उत्तर!'));
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-tf-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.tfNav || 1);
      const sub = state.subjectCache.get(state.qrSubjectId);
      const scoped = buildWebTrueFalseItems(state.qrSubjectId, getQrActiveChapters(sub), state.qrSelectedTopic);
      const pool = scoped.length > 0 ? scoped : sub ? buildWebTrueFalseItems(state.qrSubjectId, sub.chapters, '') : [];
      const total = Math.max(1, pool.length);
      state.qrTfIdx = (state.qrTfIdx + delta + total) % total;
      renderApp();
    });
  });
  document.getElementById('btnResetTfDrill')?.addEventListener('click', () => {
    state.qrTfAnswers = {};
    state.qrTfIdx = 0;
    renderApp();
  });

  // Fill-in-the-Blank / Formula Completion Events
  document.querySelectorAll<HTMLButtonElement>('[data-fb-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.fbId || '';
      const pick = btn.dataset.fbPick || '';
      const ans = btn.dataset.fbAns || '';
      const topic = btn.dataset.fbTopic || '';
      const chId = Number(btn.dataset.fbCh || state.qrChapterId);
      if (!id || state.qrFbAnswers[id] !== undefined) return;
      state.qrFbAnswers[id] = pick;
      recordTopicAttempt(state.qrSubjectId, chId, topic, pick === ans);
      if (pick === ans) triggerCompletionPop(ui('Spot On!', 'बिल्कुल सही!'));
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-fb-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.fbNav || 1);
      const sub = state.subjectCache.get(state.qrSubjectId);
      const scoped = buildWebFillBlankItems(state.qrSubjectId, getQrActiveChapters(sub), state.qrSelectedTopic);
      const pool = scoped.length > 0 ? scoped : sub ? buildWebFillBlankItems(state.qrSubjectId, sub.chapters, '') : [];
      const total = Math.max(1, pool.length);
      state.qrFbIdx = (state.qrFbIdx + delta + total) % total;
      renderApp();
    });
  });
  document.getElementById('btnResetFbDrill')?.addEventListener('click', () => {
    state.qrFbAnswers = {};
    state.qrFbIdx = 0;
    renderApp();
  });

  // Auto-Play & Read-Aloud Controls
  const getQrAutoPlayStream = () => {
    const sub = state.subjectCache.get(state.qrSubjectId);
    const scoped = buildWebOneLiners(state.qrSubjectId, getQrActiveChapters(sub));
    return scoped.length > 0 ? scoped : sub ? buildWebOneLiners(state.qrSubjectId, sub.chapters) : [];
  };
  document.getElementById('btnAutoPlayToggle')?.addEventListener('click', () => {
    const stream = getQrAutoPlayStream();
    if (state.qrAutoPlayRunning) {
      stopQrAutoPlay();
    } else {
      startQrAutoPlay(stream);
    }
    renderApp();
  });
  document.getElementById('btnAutoPlayVoice')?.addEventListener('click', () => {
    state.qrAutoPlayVoice = !state.qrAutoPlayVoice;
    if (!state.qrAutoPlayVoice) {
      stopSpeechReadAloud();
    } else {
      const stream = getQrAutoPlayStream();
      speakAutoPlayItem(stream[state.qrAutoPlayIdx % Math.max(1, stream.length)]);
    }
    renderApp();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-autoplay-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.autoplayNav || 1);
      const stream = getQrAutoPlayStream();
      const total = Math.max(1, stream.length);
      state.qrAutoPlayIdx = (state.qrAutoPlayIdx + delta + total) % total;
      if (state.qrAutoPlayVoice) speakAutoPlayItem(stream[state.qrAutoPlayIdx]);
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-autoplay-speed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.qrAutoPlaySpeedMs = Number(btn.dataset.autoplaySpeed || 4000);
      if (state.qrAutoPlayRunning) {
        startQrAutoPlay(getQrAutoPlayStream());
      }
      renderApp();
    });
  });

  // Match-the-Following controls (#btnMatchShuffle, [data-match-left], [data-match-right]) are handled via the single delegated #app click listener above.
  // Click-to-flip is handled seamlessly inside attachSwipeableFlashcard above so drags never accidentally flip the card.
  document.querySelectorAll<HTMLButtonElement>('[data-qr-deck-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.qrBioDefsOnly = btn.dataset.qrDeckMode === 'bio_defs';
      state.qrCardIdx = 0;
      state.qrCardFlipped = false;
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-qr-fc-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.qrFcFilter as 'all' | 'unseen' | 'revise' | 'known';
      state.qrFcFilter = f || 'all';
      state.qrCardIdx = 0;
      state.qrCardFlipped = false;
      renderApp();
    });
  });
  const qrFcSearchInput = document.getElementById('inputQrFcSearch') as HTMLInputElement | null;
  if (qrFcSearchInput) {
    qrFcSearchInput.addEventListener('input', () => {
      state.qrFcSearch = qrFcSearchInput.value;
      state.qrCardIdx = 0;
      state.qrCardFlipped = false;
      renderApp();
      const ref = document.getElementById('inputQrFcSearch') as HTMLInputElement | null;
      if (ref) {
        ref.focus();
        ref.setSelectionRange(ref.value.length, ref.value.length);
      }
    });
  }
  document.getElementById('btnQrFcShuffle')?.addEventListener('click', () => {
    state.qrFcShuffleSeed = Date.now();
    state.qrCardIdx = 0;
    state.qrCardFlipped = false;
    renderApp();
  });
  document.getElementById('btnQrResetSeen')?.addEventListener('click', () => {
    resetSeenHistoryForScope(`fc_${state.qrSubjectId}::`);
    state.qrCardIdx = 0;
    state.qrCardFlipped = false;
    renderApp();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-web-qr-rate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const status = btn.dataset.webQrRate === 'known' ? 'known' : 'revise';
      const cid = btn.dataset.webQrCard;
      const topic = btn.dataset.webQrTopic || '';
      const chId = Number(btn.dataset.webQrCh || state.qrChapterId);
      const sub = state.subjectCache.get(state.qrSubjectId);
      const cards = buildWebMultiChapterFlashcards(state.qrSubjectId, getQrActiveChapters(sub), state.qrSelectedTopic);
      const curCard = cards.find((c) => c.id === cid) || cards[state.qrCardIdx];
      if (cid) {
        const prev = state.quickRev.cardMastery[cid];
        state.quickRev.cardMastery[cid] = scheduleSpacedCard(prev, status, {
          subjectId: state.qrSubjectId,
          chapterId: chId,
          front: curCard?.front,
          back: curCard?.back,
          tag: curCard?.tag,
          topic,
        });
        const dp = getDailyProgressToday();
        dp.cardsReviewed += 1;
        saveQuickRevState(state.quickRev);
        recordTodayStudyActivity();
        if (status === 'known') {
          triggerCompletionPop(
            dp.cardsReviewed === 10
              ? ui('Daily 10-Card Goal Complete!', 'दैनिक 10 कार्ड लक्ष्य पूर्ण!')
              : ui('Card Mastered!', 'कार्ड याद हो गया!'),
          );
        }
      }
      if (topic) recordTopicAttempt(state.qrSubjectId, chId, topic, status === 'known');
      state.qrCardFlipped = false;
      state.qrCardIdx++;
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-due-rate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const status = btn.dataset.dueRate === 'known' ? 'known' : 'revise';
      const kind = btn.dataset.dueKind || 'card';
      const id = btn.dataset.dueId || '';
      const subId = btn.dataset.dueSub || state.qrSubjectId;
      const chId = Number(btn.dataset.dueCh || 1);
      const topic = btn.dataset.dueTopic || '';
      if (kind === 'mistake') {
        if (status === 'known') {
          clearQuickRevMistake(id);
        }
      } else if (id) {
        state.quickRev.cardMastery[id] = scheduleSpacedCard(state.quickRev.cardMastery[id], status);
      }
      const dp = getDailyProgressToday();
      dp.cardsReviewed += 1;
      saveQuickRevState(state.quickRev);
      recordTodayStudyActivity();
      if (status === 'known') {
        triggerCompletionPop(ui('Review Complete!', 'रिवीज़न पूर्ण!'));
      }
      if (topic) recordTopicAttempt(subId, chId, topic, status === 'known');
      state.qrDueFlipped = false;
      if (status === 'revise') state.qrDueIdx++;
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-due-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.dueNav || 1);
      const total = Math.max(1, buildDueTodayQueue().length);
      state.qrDueIdx = (state.qrDueIdx + delta + total) % total;
      state.qrDueFlipped = false;
      renderApp();
    });
  });

  // Interactive NCERT Diagram Lab Events (Explore / Match / Quiz / SVG Pins / Reset / Next) are handled via the single delegated #app click listener above.

  // 1-Page Exam-Morning Last-Hour Sheet A4 Print / PDF Export
  document.getElementById('btnPrintLastHourSheet')?.addEventListener('click', () => {
    const fullSub = state.subjectCache.get(state.qrSubjectId);
    if (!fullSub) return;
    const isUr = state.qrSubjectId === 'urdu';
    const useEn = useEnglishFor(state.qrSubjectId);
    const digests = buildLastHourSubjectDigest(fullSub.chapters, useEn);
    const subLabel = formatSubjectDisplayName(fullSub);
    const printableHtml = buildLastHourA4PrintHtml(subLabel, digests, state.settings.studyMedium === 'en', isUr);
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.saveSilentPdf === 'function') {
      try {
        bridge.saveSilentPdf(printableHtml, `BSEB_2027_LastHour_${state.qrSubjectId}.pdf`);
        return;
      } catch {
        // fall through to window.print
      }
    }
    const host = document.getElementById('printPaperHost');
    if (host) {
      host.innerHTML = printableHtml.replace(/^[\s\S]*?<body[^>]*>/i, '').replace(/<\/body>[\s\S]*$/i, '');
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
  });
  document.querySelectorAll<HTMLButtonElement>('[data-web-qr-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.webQrNav || 1);
      const sub = state.subjectCache.get(state.qrSubjectId);
      const total = Math.max(1, buildWebMultiChapterFlashcards(state.qrSubjectId, getQrActiveChapters(sub), state.qrSelectedTopic).length);
      state.qrCardIdx = (state.qrCardIdx + delta + total) % total;
      state.qrCardFlipped = false;
      renderApp();
    });
  });
  document.getElementById('btnWebStartQrSprint')?.addEventListener('click', () => {
    const chIds = state.qrSelectedChapters.size > 0 ? Array.from(state.qrSelectedChapters) : [state.qrChapterId];
    void startWebRapidFireSprint(state.qrSubjectId, chIds);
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
      const sub = state.subjectCache.get(sp.subjectId);
      const chObj = sub?.chapters.find((c) => c.id === (curM.chapterId || sp.chapterId));
      const useEnSp = useEnglishFor(sp.subjectId);
      if (chObj) {
        const inferred = inferTopicForText(chObj, resolveMcqQuestion(curM, useEnSp), useEnSp, sp.idx);
        recordTopicAttempt(sp.subjectId, chObj.id, inferred, oi === curM.correctIndex);
      }
      if (oi !== curM.correctIndex) {
        recordQuickRevMistake(sp.subjectId, curM.chapterId || sp.chapterId, curM);
      } else {
        clearQuickRevMistake(`${sp.subjectId}_${curM.chapterId || 1}_${hashStr(curM.question.slice(0, 80))}`);
        triggerCompletionPop(ui('Correct!', 'सही उत्तर!'));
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
      triggerCompletionPop(ui('Mistake Mastered!', 'त्रुटि सुधार पूर्ण!'));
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
        state.testHubSubjectId = state.boardSubId || 'biology';
        state.testHubSubTab = 'models';
        state.testHubSelectedChapters.clear();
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
        await startModelPaper(`bseb-${subId}-2027`);
      } else if (act === 'quick-2026') {
        await startModelPaper('bseb-biology-2027');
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
      state.notesViewMode = 'reader';
      state.notesFullScreen = false;
      const loaded = await ensureSubjectLoaded(subId);
      const foundCh = loaded.chapters.find((c) => c.id === chId);
      if (foundCh) state.activeUnitId = foundCh.unitId;
      state.tab = 'notes';
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-open-rev-sub]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const subId = btn.dataset.openRevSub || 'biology';
      const chId = Number(btn.dataset.openRevCh || 1);
      state.qrSubjectId = subId;
      state.qrChapterId = chId;
      state.qrMode = 'rapid_sheet';
      state.activeTest = null;
      await ensureSubjectLoaded(subId);
      state.tab = 'revision';
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-quick-model-sub]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const subId = btn.dataset.quickModelSub || 'biology';
      state.testHubSubjectId = subId;
      state.testHubPanel = 'series';
      state.testHubSubTab = 'setup2027';
      state.testHubSelectedChapters.clear();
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

  // Subject-First Progressive Test Hub Events
  document.querySelectorAll<HTMLButtonElement>('[data-open-test-sub]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const subId = btn.dataset.openTestSub || 'biology';
      state.testHubSubjectId = subId;
      state.testHubPanel = 'practice';
      state.testHubSubTab = 'setup2027';
      state.testHubScopeOpen = false;
      state.testHubSelectedChapters.clear();
      state.testHubSelectedTopicIds.clear();
      state.testHubSelectedSubTopicIds.clear();
      state.testHubExpandedUnits.clear();
      await Promise.all([
        ensureModelPapersLoaded(),
        ensureSubjectLoaded(subId),
        ensurePracticeExtraBankLoaded(subId),
      ]);
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-test-hub-panel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextPanel = btn.dataset.testHubPanel === 'series' ? 'series' : 'practice';
      state.testHubPanel = nextPanel;
      renderApp();
    });
  });

  document.getElementById('btnTestBackSubjects')?.addEventListener('click', () => {
    state.testHubSubjectId = null;
    state.testHubSelectedChapters.clear();
    state.testHubSelectedTopicIds.clear();
    state.testHubSelectedSubTopicIds.clear();
    renderApp();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-toggle-hub-unit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const uid = btn.dataset.toggleHubUnit || '';
      if (state.testHubExpandedUnits.has(uid)) state.testHubExpandedUnits.delete(uid);
      else state.testHubExpandedUnits.add(uid);
      rerenderPreservingScroll('.test-scope-scroll');
    });
  });

  document.querySelectorAll<HTMLInputElement>('.hub-unit-check').forEach((cb) => {
    cb.addEventListener('change', () => {
      const uid = cb.dataset.hubUnit || '';
      const subId = state.testHubSubjectId || state.activeSubjectId;
      const sub = state.subjectsIndex.find((s) => s.id === subId);
      if (!sub) return;
      const next = compactHierarchySelectionForApply(
        state.topicTaxonomy,
        subId,
        toggleHierarchyNodeSelection(
          state.topicTaxonomy,
          subId,
          sub.units,
          {
            selectedChapterIds: Array.from(state.testHubSelectedChapters),
            selectedTopicIds: Array.from(state.testHubSelectedTopicIds),
            selectedSubTopicIds: Array.from(state.testHubSelectedSubTopicIds),
          },
          { kind: 'unit', unitId: uid, checked: cb.checked },
        ),
      );
      state.testHubSelectedChapters = new Set(next.selectedChapterIds);
      state.testHubSelectedTopicIds = new Set(next.selectedTopicIds);
      state.testHubSelectedSubTopicIds = new Set(next.selectedSubTopicIds);
      rerenderPreservingScroll('.test-scope-scroll');
    });
  });

  document.querySelectorAll<HTMLInputElement>('.hub-ch-check').forEach((cb) => {
    cb.addEventListener('change', () => {
      const cid = Number(cb.value);
      const subId = state.testHubSubjectId || state.activeSubjectId;
      const sub = state.subjectsIndex.find((s) => s.id === subId);
      if (!sub) return;
      const next = compactHierarchySelectionForApply(
        state.topicTaxonomy,
        subId,
        toggleHierarchyNodeSelection(
          state.topicTaxonomy,
          subId,
          sub.units,
          {
            selectedChapterIds: Array.from(state.testHubSelectedChapters),
            selectedTopicIds: Array.from(state.testHubSelectedTopicIds),
            selectedSubTopicIds: Array.from(state.testHubSelectedSubTopicIds),
          },
          { kind: 'chapter', chapterId: cid, checked: cb.checked },
        ),
      );
      state.testHubSelectedChapters = new Set(next.selectedChapterIds);
      state.testHubSelectedTopicIds = new Set(next.selectedTopicIds);
      state.testHubSelectedSubTopicIds = new Set(next.selectedSubTopicIds);
      rerenderPreservingScroll('.test-scope-scroll');
    });
  });

  document.getElementById('btnOpenTestsHierarchyPicker')?.addEventListener('click', openTestsHierarchySheet);
  document.getElementById('btnClearTestsMultiTopics')?.addEventListener('click', () => {
    state.testHubSelectedTopicIds.clear();
    state.testHubSelectedSubTopicIds.clear();
    renderApp();
  });

  document.getElementById('btnToggleTestScope')?.addEventListener('click', () => {
    state.testHubScopeOpen = !state.testHubScopeOpen;
    renderApp();
  });

  document.getElementById('btnHubSelectAllCh')?.addEventListener('click', () => {
    state.testHubSelectedChapters.clear();
    state.testHubSelectedTopicIds.clear();
    state.testHubSelectedSubTopicIds.clear();
    state.testHubScopeOpen = false;
    renderApp();
  });

  document.getElementById('btnHubSelectEveryCh')?.addEventListener('click', () => {
    const sub = state.subjectsIndex.find((s) => s.id === state.testHubSubjectId);
    if (!sub) return;
    sub.chapterSummaries.forEach((c) => state.testHubSelectedChapters.add(c.id));
    renderApp();
  });

  document.getElementById('btnHubClearCh')?.addEventListener('click', () => {
    state.testHubSelectedChapters.clear();
    state.testHubSelectedTopicIds.clear();
    state.testHubSelectedSubTopicIds.clear();
    renderApp();
  });

  document.getElementById('btnHubResumeTest')?.addEventListener('click', () => {
    if (!state.analytics.resumableTest) return;
    state.activeTest = state.analytics.resumableTest;
    state.activeSection = 'A';
    renderApp();
    if (state.activeTest.practiceMode === 'timed' && state.activeTest.durationMinutes > 0) startCbtTimer();
  });

  document.getElementById('btnHubLaunchBoard')?.addEventListener('click', async () => {
    const subId = state.testHubSubjectId || 'biology';
    const sub = state.subjectsIndex.find((s) => s.id === subId);
    const bp = getBoardBlueprint(subId);
    const chIds = Array.from(state.testHubSelectedChapters);
    const topicIds = Array.from(state.testHubSelectedTopicIds);
    const subTopicIds = Array.from(state.testHubSelectedSubTopicIds);
    const topicSuffix =
      topicIds.length + subTopicIds.length > 0 ? ` · ${topicIds.length + subTopicIds.length} Topics` : '';
    const title = chIds.length
      ? `BSEB Board Pattern Mock — ${sub?.nameHindi || subId} (${chIds.length} Ch${topicSuffix})`
      : `BSEB 2027 Full Board Exam — ${sub?.nameHindi || subId} (${bp.totalMarks}M · 3h 15m)`;
    await startCustomTest(
      subId,
      chIds,
      bp.mcqTotal,
      bp.shortTotal,
      bp.longTotal,
      bp.durationMin,
      true,
      title,
      'board',
      'timed',
      topicIds,
      subTopicIds,
    );
  });

  // Smart Test Builder controls (1-Tap Presets, Difficulty Pills, Format, Grading, Count, Timer)
  document.querySelectorAll<HTMLButtonElement>('[data-sb-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.sbPreset as '' | 'weak' | 'unseen' | 'board_vvi' | 'blitz';
      state.testBuilderPreset = state.testBuilderPreset === p ? '' : p;
      if (state.testBuilderPreset === 'blitz') {
        state.testBuilderTimer = 'custom_15';
        state.targetDailyGoal = 20;
      } else if (state.testBuilderPreset === 'board_vvi') {
        state.targetLayerMode = 'progressive';
        state.targetActiveLayer = 3;
      }
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-sb-layer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = btn.dataset.sbLayer || '1';
      state.testBuilderPreset = '';
      if (v === 'blend') {
        state.targetLayerMode = 'blend';
      } else {
        const n = Number(v);
        if (n === 1 || n === 2 || n === 3 || n === 4) {
          state.targetLayerMode = 'progressive';
          state.targetActiveLayer = n;
        }
      }
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-sb-format]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.sbFormat as 'mcq' | 'mcq_ar' | 'full_subj';
      if (f === 'mcq' || f === 'mcq_ar' || f === 'full_subj') {
        state.testBuilderFormat = f;
        renderApp();
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-sb-grading]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.testBuilderGrading = btn.dataset.sbGrading === 'exam' ? 'exam' : 'instant';
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-sb-timer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tVal = btn.dataset.sbTimer as 'auto' | 'custom_15' | 'custom_30' | 'custom_60' | 'untimed';
      state.testBuilderTimer = tVal || 'auto';
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-target-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = Number(btn.dataset.targetGoal || 20);
      state.targetDailyGoal = g;
      state.settings.dailyTargetGoal = g;
      saveSettings(state.settings);
      renderApp();
    });
  });

  document.querySelectorAll<HTMLInputElement>('[data-blend-layer]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const key = inp.dataset.blendLayer as 'l1' | 'l2' | 'l3' | 'l4';
      const val = Number(inp.value || 0);
      if (key in state.targetBlend) {
        state.targetBlend[key] = val;
        renderApp();
      }
    });
  });

  document.getElementById('btnLaunchLayeredTarget')?.addEventListener('click', async () => {
    const subId = state.testHubSubjectId || 'biology';
    await launchLayeredTargetPractice(
      subId,
      Array.from(state.testHubSelectedChapters),
      Array.from(state.testHubSelectedTopicIds),
      Array.from(state.testHubSelectedSubTopicIds),
    );
  });

  document.getElementById('btnTestHubPrintScope')?.addEventListener('click', async () => {
    const subId = state.testHubSubjectId || 'biology';
    const sub = state.subjectsIndex.find((s) => s.id === subId);
    const bp = getBoardBlueprint(subId);
    const chIds = Array.from(state.testHubSelectedChapters);
    const topicIds = Array.from(state.testHubSelectedTopicIds);
    const subTopicIds = Array.from(state.testHubSelectedSubTopicIds);
    const title = `BSEB 2027 Practice Paper — ${sub?.nameHindi || subId}${chIds.length ? ` (Ch ${chIds.join(', ')})` : ''}`;
    const session = await buildQuestionPoolSession(
      subId,
      chIds,
      chIds.length ? 35 : bp.mcqTotal,
      chIds.length ? 10 : bp.shortTotal,
      chIds.length ? 3 : bp.longTotal,
      chIds.length ? 90 : bp.durationMin,
      chIds.length === 0,
      'vvi',
      'timed',
      title,
      undefined,
      topicIds,
      subTopicIds,
    );
    printTestSessionAsA4Paper(session);
  });

  document.querySelectorAll<HTMLButtonElement>('[data-hub-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.testHubSubTab = (btn.dataset.hubSubtab as typeof state.testHubSubTab) || 'setup2027';
      renderApp();
    });
  });

  const launchSavedRevisionQuiz = (subjectFilter?: string) => {
    const list = state.savedQuestions.filter((q) =>
      subjectFilter ? q.subjectId === subjectFilter : isSubjectEnabled(q.subjectId),
    );
    if (!list.length) return;
    const firstSubId = subjectFilter || list[0].subjectId;
    const firstSub = state.subjectsIndex.find((s) => s.id === firstSubId);
    const mcqs: McqItem[] = list
      .filter((q) => q.kind === 'mcq' && Array.isArray(q.options))
      .map((q, i) => ({
        id: `saved-m-${i}`,
        year: q.year || 'Saved',
        question: q.question,
        questionEn: q.questionEn,
        options: q.options || [],
        optionsEn: q.optionsEn,
        correctIndex: q.correctIndex ?? 0,
        explanation: q.explanation || '',
        explanationEn: q.explanationEn,
        chapterId: q.chapterId,
        chapterTitle: q.chapterTitle,
      }));
    const shorts: SubjectiveItem[] = list
      .filter((q) => q.kind === 'short')
      .map((q, i) => ({
        id: `saved-s-${i}`,
        year: q.year || 'Saved',
        marks: 2,
        question: q.question,
        questionEn: q.questionEn,
        answerPoints: q.answerPoints || [],
        answerPointsEn: q.answerPointsEn,
        chapterId: q.chapterId,
        chapterTitle: q.chapterTitle,
      }));
    const longs: SubjectiveItem[] = list
      .filter((q) => q.kind === 'long')
      .map((q, i) => ({
        id: `saved-l-${i}`,
        year: q.year || 'Saved',
        marks: 5,
        question: q.question,
        questionEn: q.questionEn,
        answerPoints: q.answerPoints || [],
        answerPointsEn: q.answerPointsEn,
        chapterId: q.chapterId,
        chapterTitle: q.chapterTitle,
      }));
    launchSession({
      id: `saved-quiz-${Date.now()}`,
      subjectId: firstSubId,
      subjectHindi: firstSub?.nameHindi || firstSubId,
      title: `Saved Questions Revision — ${subjectFilter ? firstSub?.nameHindi || firstSubId : 'All Subjects'}`,
      durationMinutes: 45,
      remainingSec: 45 * 60,
      practiceMode: 'instant',
      mcqChoiceCap: Math.max(1, mcqs.length),
      shortChoiceCap: shorts.length,
      longChoiceCap: longs.length,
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
    });
  };

  document.getElementById('btnPracticeAllSaved')?.addEventListener('click', () => launchSavedRevisionQuiz());
  document.getElementById('btnPracticeSubSaved')?.addEventListener('click', () => {
    if (state.testHubSubjectId) launchSavedRevisionQuiz(state.testHubSubjectId);
  });

  document.querySelectorAll<HTMLButtonElement>('[data-remove-saved-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.removeSavedQ || '';
      state.savedQuestions = state.savedQuestions.filter((q) => q.key !== key);
      saveSavedQuestions(state.savedQuestions);
      renderApp();
    });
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

  // Live CBT Events
  document.getElementById('btnDismissChoiceNotice')?.addEventListener('click', () => {
    state.cbtChoiceNotice = '';
    renderApp();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-cbt-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cbtLangMode = (btn.dataset.cbtLang as typeof state.cbtLangMode) || 'auto';
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-save-cbt-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = state.activeTest;
      if (!t) return;
      const kind = (btn.dataset.saveCbtQ as 'mcq' | 'short' | 'long') || 'mcq';
      const idx = Number(btn.dataset.qIdx || 0);
      if (kind === 'mcq') {
        const m = t.mcqs[idx];
        if (!m) return;
        toggleSavedQuestion({
          key: questionBookmarkKey(t.subjectId, 'mcq', m.question),
          kind: 'mcq',
          subjectId: t.subjectId,
          subjectHindi: t.subjectHindi,
          chapterId: m.chapterId || 1,
          chapterTitle: m.chapterTitle || `Ch ${m.chapterId || 1}`,
          question: m.question,
          questionEn: m.questionEn,
          options: m.options,
          optionsEn: m.optionsEn,
          correctIndex: m.correctIndex,
          explanation: m.explanation,
          explanationEn: m.explanationEn,
          year: m.year,
          savedAt: Date.now(),
        });
      } else {
        const arr = kind === 'short' ? t.shortQuestions : t.longQuestions;
        const q = arr[idx];
        if (!q) return;
        toggleSavedQuestion({
          key: questionBookmarkKey(t.subjectId, kind, q.question),
          kind,
          subjectId: t.subjectId,
          subjectHindi: t.subjectHindi,
          chapterId: q.chapterId || 1,
          chapterTitle: q.chapterTitle || `Ch ${q.chapterId || 1}`,
          question: q.question,
          questionEn: q.questionEn,
          answerPoints: q.answerPoints,
          answerPointsEn: q.answerPointsEn,
          year: q.year,
          savedAt: Date.now(),
        });
      }
      renderApp();
    });
  });

  document.getElementById('btnRetryWeakTopics')?.addEventListener('click', async () => {
    const t = state.activeTest;
    if (!t || !t.resultSummary) return;
    const weakChIds = t.resultSummary.chapterBreakdown
      .filter((cb) => cb.correct / Math.max(1, cb.total) < 0.75)
      .map((cb) => cb.chapterId);
    if (!weakChIds.length) return;
    await startCustomTest(
      t.subjectId,
      weakChIds,
      25,
      6,
      2,
      35,
      false,
      `Weak-Topics Targeted Practice — ${t.subjectHindi} (Ch ${weakChIds.join(', ')})`,
      'vvi',
      'instant',
    );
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
  document.getElementById('btnToggleOmrDrawer')?.addEventListener('click', () => {
    state.omrDrawerOpen = !state.omrDrawerOpen;
    renderApp();
  });
  document.getElementById('btnCloseOmrDrawer')?.addEventListener('click', () => {
    state.omrDrawerOpen = false;
    renderApp();
  });
  document.getElementById('omrDrawerBackdrop')?.addEventListener('click', (ev) => {
    if (ev.target === ev.currentTarget) {
      state.omrDrawerOpen = false;
      renderApp();
    }
  });
  document.querySelectorAll<HTMLButtonElement>('[data-omr-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.omrFilter as 'all' | 'marked' | 'unmarked' | 'extra';
      state.omrFilter = f || 'all';
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-omr-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qi = Number(btn.dataset.omrJump || 0);
      state.activeSection = 'A';
      state.omrDrawerOpen = false;
      renderApp();
      window.setTimeout(() => {
        document.getElementById(`cbt-mcq-${qi}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 40);
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-ocr-subj]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cbId = btn.dataset.ocrSubj || '';
      if (!cbId) return;
      const bridge = getNativeBridge();
      if (bridge && typeof bridge.captureAndRecognizeAnswer === 'function') {
        try {
          bridge.captureAndRecognizeAnswer(cbId);
          return;
        } catch {
          // fallback to web image upload + browser OCR below
        }
      }
      triggerWebImageOcrFallback(cbId);
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-clear-ocr-preview]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cbId = btn.dataset.clearOcrPreview || '';
      if (cbId) {
        delete state.webOcrPreviews[cbId];
        renderApp();
      }
    });
  });
  document.getElementById('btnResultOpenWeakTopics')?.addEventListener('click', async (ev) => {
    const subId = (ev.currentTarget as HTMLButtonElement).dataset.sub || state.activeTest?.subjectId || state.qrSubjectId;
    state.activeTest = null;
    state.qrSubjectId = subId;
    state.qrMode = 'weak_topics';
    state.tab = 'revision';
    await ensureSubjectLoaded(subId);
    renderApp();
  });
  document.getElementById('btnResultOpenMistakeBook')?.addEventListener('click', async (ev) => {
    const subId = (ev.currentTarget as HTMLButtonElement).dataset.sub || state.activeTest?.subjectId || state.qrSubjectId;
    state.activeTest = null;
    state.qrSubjectId = subId;
    state.qrMode = 'mistakes';
    state.tab = 'revision';
    await ensureSubjectLoaded(subId);
    renderApp();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-autograde-short]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = state.activeTest;
      if (!t) return;
      const idx = Number(btn.dataset.autogradeShort);
      const useEnSubj = getEffectiveCbtLang(t.subjectId) === 'en';
      evaluateSingleSubjectiveQuestion(t, 'short', idx, useEnSubj, t.practiceMode === 'instant', false);
      state.analytics.resumableTest = t;
      persistAnalytics();
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-autograde-long]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = state.activeTest;
      if (!t) return;
      const idx = Number(btn.dataset.autogradeLong);
      const useEnSubj = getEffectiveCbtLang(t.subjectId) === 'en';
      evaluateSingleSubjectiveQuestion(t, 'long', idx, useEnSubj, t.practiceMode === 'instant', false);
      state.analytics.resumableTest = t;
      persistAnalytics();
      renderApp();
    });
  });
  document.getElementById('btnCbtSubmit')?.addEventListener('click', submitActiveTest);
  document.getElementById('btnCbtSaveExit')?.addEventListener('click', () => {
    stopCbtTimer();
    state.omrDrawerOpen = false;
    state.analytics.resumableTest = state.activeTest;
    persistAnalytics();
    if (state.activeTest) state.testHubSubjectId = state.activeTest.subjectId;
    state.activeTest = null;
    state.cbtChoiceNotice = '';
    renderApp();
  });
  document.getElementById('btnCbtBackArchive')?.addEventListener('click', () => {
    state.omrDrawerOpen = false;
    if (state.activeTest) state.testHubSubjectId = state.activeTest.subjectId;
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
      } else {
        t.mcqAnswers[qi] = oi;
        if (t.practiceMode === 'instant') {
          const m = t.mcqs[qi];
          if (m) {
            const cid = m.chapterId || 1;
            const useEnInst = getEffectiveCbtLang(t.subjectId) === 'en';
            const subTopic = resolveQuestionSubTopic(t.subjectId, cid, `${m.question} ${m.questionEn || ''}`, useEnInst);
            const ok = oi === m.correctIndex;
            recordTopicAttempt(t.subjectId, cid, subTopic.subTopicLabel, ok, { ...subTopic, lastSource: 'mcq' });
            if (!ok) {
              recordQuickRevMistake(t.subjectId, cid, m, subTopic);
            } else {
              clearQuickRevMistake(`${t.subjectId}_${cid}_${hashStr(m.question.slice(0, 80))}`);
              triggerCompletionPop(ui('Correct Answer!', 'सही उत्तर!'));
            }
          }
        }
      }
      const nextCount = Object.keys(t.mcqAnswers).length;
      if (nextCount > t.mcqChoiceCap) {
        state.cbtChoiceNotice = ui(
          `BSEB 50% OMR Rule: You attempted ${nextCount}/${t.mcqChoiceCap} MCQs. Only your FIRST ${t.mcqChoiceCap} attempted answers will be scored; ${nextCount - t.mcqChoiceCap} extra will be ignored!`,
          `BSEB 50% OMR नियम: आपने ${nextCount}/${t.mcqChoiceCap} MCQ भरे हैं। केवल प्रथम ${t.mcqChoiceCap} उत्तरों की गणना होगी; ${nextCount - t.mcqChoiceCap} अतिरिक्त अमान्य रहेंगे!`,
        );
      } else {
        state.cbtChoiceNotice = '';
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
      } else {
        t.shortScores[idx] = val;
      }
      const nextCount = Object.keys(t.shortScores).length;
      state.cbtChoiceNotice =
        nextCount > t.shortChoiceCap
          ? ui(
              `Section B 50% Rule: ${nextCount}/${t.shortChoiceCap} scored — only the FIRST ${t.shortChoiceCap} will count.`,
              `खंड B 50% नियम: ${nextCount}/${t.shortChoiceCap} अंकित — केवल प्रथम ${t.shortChoiceCap} की गणना होगी।`,
            )
          : '';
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
      } else {
        t.longScores[idx] = val;
      }
      const nextCount = Object.keys(t.longScores).length;
      state.cbtChoiceNotice =
        nextCount > t.longChoiceCap
          ? ui(
              `Section C 50% Rule: ${nextCount}/${t.longChoiceCap} scored — only the FIRST ${t.longChoiceCap} will count.`,
              `खंड C 50% नियम: ${nextCount}/${t.longChoiceCap} अंकित — केवल प्रथम ${t.longChoiceCap} की गणना होगी।`,
            )
          : '';
      state.analytics.resumableTest = t;
      persistAnalytics();
      renderApp();
    });
  });

  // Top-Right Target Button & Setup Wizard Modal + Inline Target Setup Wizard
  document.getElementById('btnTopBarTarget')?.addEventListener('click', () => {
    state.targetModalOpen = true;
    renderApp();
  });
  document.getElementById('btnKpiOpenTargetModal')?.addEventListener('click', () => {
    state.targetModalOpen = true;
    renderApp();
  });
  document.getElementById('btnCloseTargetModal')?.addEventListener('click', () => {
    state.targetModalOpen = false;
    renderApp();
  });
  document.getElementById('targetModalBackdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      state.targetModalOpen = false;
      renderApp();
    }
  });
  document.getElementById('btnToggleInlineTargetWizard')?.addEventListener('click', () => {
    state.targetWizardOpen = !state.targetWizardOpen;
    renderApp();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-tw-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.twPreset as 'sprint' | 'standard' | 'topper';
      if (p === 'sprint') {
        state.targetPlan = { ...state.targetPlan, pacePreset: 'sprint', chaptersGoal: 1, cardsGoal: 10, questionsGoal: 15 };
      } else if (p === 'topper') {
        state.targetPlan = { ...state.targetPlan, pacePreset: 'topper', chaptersGoal: 2, cardsGoal: 30, questionsGoal: 40 };
      } else {
        state.targetPlan = { ...state.targetPlan, pacePreset: 'standard', chaptersGoal: 1, cardsGoal: 20, questionsGoal: 25 };
      }
      saveDailyTargetPlan(state.targetPlan);
      state.settings.dailyTargetGoal = state.targetPlan.questionsGoal;
      state.targetDailyGoal = state.targetPlan.questionsGoal;
      saveSettings(state.settings);
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-tw-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.targetPlan = { ...state.targetPlan, focusSubjectId: btn.dataset.twSub || 'auto' };
      saveDailyTargetPlan(state.targetPlan);
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-tw-ch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const n = Number(btn.dataset.twCh || 1) as 1 | 2 | 3;
      state.targetPlan = { ...state.targetPlan, chaptersGoal: n };
      saveDailyTargetPlan(state.targetPlan);
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-tw-cards]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const n = Number(btn.dataset.twCards || 10) as 10 | 20 | 30;
      state.targetPlan = { ...state.targetPlan, cardsGoal: n };
      saveDailyTargetPlan(state.targetPlan);
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-tw-qs]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const n = Number(btn.dataset.twQs || 25) as 15 | 25 | 40 | 60;
      state.targetPlan = { ...state.targetPlan, questionsGoal: n };
      saveDailyTargetPlan(state.targetPlan);
      state.settings.dailyTargetGoal = n;
      state.targetDailyGoal = n;
      saveSettings(state.settings);
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-tw-layer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const l = Number(btn.dataset.twLayer ?? 3) as 0 | 1 | 2 | 3 | 4;
      state.targetPlan = { ...state.targetPlan, practiceLayer: l };
      saveDailyTargetPlan(state.targetPlan);
      if (l === 0) {
        state.targetLayerMode = 'blend';
      } else {
        state.targetLayerMode = 'progressive';
        state.targetActiveLayer = l;
      }
      renderApp();
    });
  });
  document.getElementById('btnSaveTargetWizard')?.addEventListener('click', () => {
    state.targetPlan = { ...state.targetPlan, focusSubjectId: 'auto' };
    saveDailyTargetPlan(state.targetPlan);
    state.settings.dailyTargetGoal = state.targetPlan.questionsGoal;
    state.targetDailyGoal = state.targetPlan.questionsGoal;
    saveSettings(state.settings);
    state.settingsDropdownOpen = null;
    state.settingsToastText = ui('Daily Target settings saved (Auto-Shuffle active)!', 'दैनिक लक्ष्य सेटिंग सहेजी गई (ऑटो-शफ़ल सक्रिय)!');
    renderApp();
  });
  document.getElementById('btnTrendStartFirstTest')?.addEventListener('click', () => {
    const subId = state.countdownSubjectId || state.activeSubjectId || 'biology';
    state.testHubSubjectId = subId;
    state.testHubPanel = 'practice';
    state.tab = 'tests';
    void launchLayeredTargetPractice(subId, []);
  });
  document.querySelectorAll<HTMLButtonElement>('[data-weak-practice-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.weakPracticeSub || 'biology';
      const cid = Number(btn.dataset.weakPracticeCh || 0);
      state.testHubSubjectId = sid;
      state.testHubPanel = 'practice';
      state.tab = 'tests';
      void launchLayeredTargetPractice(sid, cid > 0 ? [cid] : []);
    });
  });

  // Top-Right Streak Badge & Breakdown Modal
  document.getElementById('btnTopBarStreak')?.addEventListener('click', () => {
    state.streakModalOpen = true;
    renderApp();
  });
  document.getElementById('btnCloseStreakModal')?.addEventListener('click', () => {
    state.streakModalOpen = false;
    renderApp();
  });
  document.getElementById('streakModalBackdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      state.streakModalOpen = false;
      renderApp();
    }
  });
  document.getElementById('btnStreakJumpTarget')?.addEventListener('click', () => {
    state.streakModalOpen = false;
    state.targetModalOpen = true;
    renderApp();
  });

  // Dashboard 4-Method Interactive Analytics Tabs & Expandable Subject Units
  document.querySelectorAll<HTMLButtonElement>('[data-dash-analytics-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.dashAnalyticsTab as 'mastery' | 'topics' | 'trend' | 'focus';
      if (t) {
        state.dashAnalyticsTab = t;
        renderApp();
      }
    });
  });
  document.querySelectorAll<HTMLElement>('[data-toggle-mastery-sub]').forEach((row) => {
    row.addEventListener('click', () => {
      const sid = row.dataset.toggleMasterySub || '';
      state.dashExpandedMasterySub = state.dashExpandedMasterySub === sid ? '' : sid;
      renderApp();
    });
  });

  // Hero Glowing Streak Pill & Subject Glass Tile Practice CTA
  document.getElementById('btnHeroStreakPill')?.addEventListener('click', () => {
    state.streakModalOpen = true;
    renderApp();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-dash-sub-practice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.dashSubPractice || 'biology';
      state.testHubSubjectId = sid;
      state.testHubPanel = 'practice';
      state.tab = 'tests';
      void launchLayeredTargetPractice(sid, []);
    });
  });

  // 5-Step First-Time Onboarding Wizard (Avatars + Medium + Subjects + Theme/Targets + Fast Offline AI Downloader)
  document.getElementById('btnRelaunchOnboardingWizard')?.addEventListener('click', () => {
    state.settingsModalOpen = false;
    state.onboardingStep = 1;
    state.onboardingStepDir = 'next';
    state.onboardingDraft = {
      studentName: state.settings.studentName || 'Tanveer',
      studentAvatar: state.settings.studentAvatar || 'scholar',
      studyMedium: state.settings.studyMedium,
      enabledSubjects: [...state.settings.enabledSubjects],
      themeMode: state.settings.themeMode,
      dailyTargetGoal: state.settings.dailyTargetGoal || 25,
      cardsGoal: state.targetPlan.cardsGoal || 15,
      chaptersGoal: state.targetPlan.chaptersGoal || 1,
      aiModelTier: state.settings.aiModelTier || 'lite',
    };
    state.onboardingOpen = true;
    renderApp();
  });
  const obNameInput = document.getElementById('inputOnboardingName') as HTMLInputElement | null;
  if (obNameInput) {
    obNameInput.addEventListener('input', () => {
      state.onboardingDraft.studentName = obNameInput.value.slice(0, 48);
    });
  }
  document.querySelectorAll<HTMLButtonElement>('[data-ob-avatar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const avId = btn.dataset.obAvatar || 'scholar';
      state.onboardingDraft.studentAvatar = avId;
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-ob-medium]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.onboardingDraft.studyMedium = btn.dataset.obMedium === 'en' ? 'en' : 'hi';
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-ob-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.obSub || '';
      if (!sid) return;
      const cur = new Set(state.onboardingDraft.enabledSubjects);
      if (cur.has(sid)) {
        if (cur.size > 1) cur.delete(sid);
      } else {
        cur.add(sid);
      }
      state.onboardingDraft.enabledSubjects = Array.from(cur);
      renderApp();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-ob-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tm = btn.dataset.obTheme as ThemeMode;
      if (tm) {
        state.onboardingDraft.themeMode = tm;
        applyDocumentTheme(tm, state.settings.accentColor, state.settings.uiScale);
        renderApp();
      }
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-ob-ai-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tier: 'lite' | 'standard' = btn.dataset.obAiTier === 'standard' ? 'standard' : 'lite';
      state.onboardingDraft.aiModelTier = tier;
      state.aiModelTier = tier;
      state.settings.aiModelTier = tier;
      state.aiModelTotalMb = tier === 'standard' ? 350 : 180;
      saveSettings(state.settings);
      try {
        const res = getNativeBridge()?.setAiModelTier?.(tier);
        if (res) applyAiModelStatusPayload(res);
      } catch {
        // ignore bridge error
      }
      renderApp();
    });
  });
  document.getElementById('btnObAiStart')?.addEventListener('click', () => {
    controlOfflineAiModelDownload('start', state.onboardingDraft.aiModelTier || 'lite');
  });
  document.getElementById('btnObAiPause')?.addEventListener('click', () => {
    controlOfflineAiModelDownload('pause', state.onboardingDraft.aiModelTier || 'lite');
  });
  document.getElementById('btnObAiRemove')?.addEventListener('click', () => {
    controlOfflineAiModelDownload('remove', state.onboardingDraft.aiModelTier || 'lite');
  });

  const syncObSliderPreview = () => {
    const isEnDraft = state.onboardingDraft.studyMedium === 'en';
    const qVal = Math.max(10, Math.min(60, state.onboardingDraft.dailyTargetGoal || 25));
    const cVal = Math.max(10, Math.min(40, state.onboardingDraft.cardsGoal || 15));
    const chVal = Math.max(1, Math.min(3, state.onboardingDraft.chaptersGoal || 1));
    const estMins = Math.round(qVal * 1.1 + cVal * 0.5 + chVal * 15);
    const tierLbl =
      qVal >= 50
        ? isEnDraft ? '🏆 Rank-1 Sprint' : '🏆 रैंक-1 स्प्रिंट'
        : qVal >= 35
          ? isEnDraft ? '🔥 Topper 90%+' : '🔥 टॉपर 90%+'
          : qVal >= 20
            ? isEnDraft ? '🎯 Board 85%+' : '🎯 बोर्ड 85%+'
            : isEnDraft ? '⚡ Steady Starter' : '⚡ संतुलित शुरुआत';
    const elQ = document.getElementById('obValQuestions');
    const elC = document.getElementById('obValCards');
    const elCh = document.getElementById('obValChapters');
    const elTier = document.getElementById('obTierLabel');
    const elEst = document.getElementById('obEstTime');
    if (elQ) elQ.textContent = `${qVal} Qs`;
    if (elC) elC.textContent = `${cVal} ${isEnDraft ? 'cards' : 'कार्ड'}`;
    if (elCh) elCh.textContent = `${chVal} Ch`;
    if (elTier) elTier.textContent = tierLbl;
    if (elEst) elEst.textContent = `⏱ ~${estMins} ${isEnDraft ? 'min / day' : 'मिनट / दिन'}`;
  };
  const slQ = document.getElementById('sliderObQuestions') as HTMLInputElement | null;
  if (slQ) {
    slQ.addEventListener('input', () => {
      state.onboardingDraft.dailyTargetGoal = Number(slQ.value || 25);
      syncObSliderPreview();
    });
  }
  const slC = document.getElementById('sliderObCards') as HTMLInputElement | null;
  if (slC) {
    slC.addEventListener('input', () => {
      state.onboardingDraft.cardsGoal = Number(slC.value || 15);
      syncObSliderPreview();
    });
  }
  const slCh = document.getElementById('sliderObChapters') as HTMLInputElement | null;
  if (slCh) {
    slCh.addEventListener('input', () => {
      state.onboardingDraft.chaptersGoal = Number(slCh.value || 1);
      syncObSliderPreview();
    });
  }

  document.getElementById('btnOnboardingPrev')?.addEventListener('click', () => {
    if (state.onboardingStep > 1) {
      state.onboardingStepDir = 'prev';
      state.onboardingStep = (state.onboardingStep - 1) as 1 | 2 | 3 | 4 | 5;
      renderApp();
    }
  });
  document.getElementById('btnOnboardingNext')?.addEventListener('click', () => {
    if (state.onboardingStep < 5) {
      state.onboardingStepDir = 'next';
      state.onboardingStep = (state.onboardingStep + 1) as 1 | 2 | 3 | 4 | 5;
      renderApp();
    }
  });
  document.getElementById('btnOnboardingSkip')?.addEventListener('click', () => {
    markOnboardingDone();
    state.onboardingOpen = false;
    renderApp();
  });
  const finishOnboardingSetup = () => {
    const d = state.onboardingDraft;
    const cleanName = d.studentName.trim().slice(0, 48) || 'Tanveer';
    const langSub: ActiveLanguageSubject = d.enabledSubjects.includes('urdu') && !d.enabledSubjects.includes('hindi') ? 'urdu' : 'hindi';
    const enabled = sanitizeEnabledSubjects(d.enabledSubjects, langSub);
    state.settings.studentName = cleanName;
    state.settings.studentAvatar = d.studentAvatar || 'scholar';
    state.settings.studyMedium = d.studyMedium;
    state.settings.activeLanguageSubject = langSub;
    state.settings.enabledSubjects = enabled;
    state.settings.themeMode = d.themeMode;
    state.settings.dailyTargetGoal = d.dailyTargetGoal;
    state.settings.aiModelTier = d.aiModelTier || 'lite';
    state.targetDailyGoal = d.dailyTargetGoal;
    const snappedQ = (d.dailyTargetGoal >= 50 ? 60 : d.dailyTargetGoal >= 33 ? 40 : d.dailyTargetGoal >= 20 ? 25 : 15) as 15 | 25 | 40 | 60;
    const snappedCards = (d.cardsGoal >= 25 ? 30 : d.cardsGoal >= 15 ? 20 : 10) as 10 | 20 | 30;
    const snappedCh = Math.max(1, Math.min(3, d.chaptersGoal || 1)) as 1 | 2 | 3;
    state.targetPlan = {
      ...state.targetPlan,
      chaptersGoal: snappedCh,
      cardsGoal: snappedCards,
      questionsGoal: snappedQ,
      pacePreset: snappedQ >= 40 ? 'topper' : snappedQ <= 15 ? 'sprint' : 'standard',
    };
    saveDailyTargetPlan(state.targetPlan);
    if (!enabled.includes(state.activeSubjectId)) {
      state.activeSubjectId = enabled[0] || 'biology';
      state.qrSubjectId = state.activeSubjectId;
      state.boardSubId = state.activeSubjectId;
    }
    saveSettings(state.settings);
    try {
      getNativeBridge()?.setStudentName?.(cleanName);
    } catch {
      // ignore bridge error
    }
    applyDocumentTheme(state.settings.themeMode, state.settings.accentColor, state.settings.uiScale);
    markOnboardingDone();
    state.onboardingOpen = false;
    triggerCompletionPop(ui(`Welcome, ${cleanName}! Ready for ${state.settings.targetBoardScore || 90}%+`, `स्वागत है, ${cleanName}! ${state.settings.targetBoardScore || 90}%+ तैयारी शुरू`));
    renderApp();
  };
  document.getElementById('btnOnboardingFinish')?.addEventListener('click', finishOnboardingSetup);
  document.getElementById('btnOnboardingAiSkipFinish')?.addEventListener('click', finishOnboardingSetup);
}

async function loadAppVersionInfo(): Promise<void> {
  registerNativeAiCallbacks();
  try {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.getOfflineAiModelStatus === 'function') {
      applyAiModelStatusPayload(bridge.getOfflineAiModelStatus());
    }
    if (bridge && typeof bridge.getTargetBoardScore === 'function') {
      const sc = Number(bridge.getTargetBoardScore());
      if ([75, 85, 90, 95].includes(sc)) state.settings.targetBoardScore = sc;
    }
    syncFocusShieldConfigWithNative(false);
    if (bridge && typeof bridge.getAppVersionInfo === 'function') {
      const parsed = JSON.parse(bridge.getAppVersionInfo() || '{}') as Partial<AppVersionInfo>;
      if (parsed.versionName) state.appVersion.versionName = String(parsed.versionName);
      if (typeof parsed.versionCode === 'number') state.appVersion.versionCode = parsed.versionCode;
      if (parsed.otaBundleVersion) state.appVersion.otaBundleVersion = String(parsed.otaBundleVersion);
      if (typeof parsed.otaLastSyncedMs === 'number') state.appVersion.otaLastSyncedMs = parsed.otaLastSyncedMs;
      if (parsed.readyApkTag) {
        state.appVersion.readyApkTag = String(parsed.readyApkTag);
        if (!state.updateReadyBannerTag) state.updateReadyBannerTag = String(parsed.readyApkTag);
      }
      state.appVersion.isAndroidApp = Boolean(parsed.isAndroidApp);
    }
  } catch {
    // ignore AndroidBridge errors on web preview
  }
  try {
    const resp = await fetch('./ota_manifest.json', { cache: 'no-store' });
    if (resp.ok) {
      const manifest = (await resp.json()) as {
        bundleVersion?: string;
        version?: string;
        generatedAt?: string;
        fileCount?: number;
      };
      const ver = manifest.bundleVersion || manifest.version || '';
      if (ver && !state.appVersion.otaBundleVersion) state.appVersion.otaBundleVersion = ver;
      if (manifest.generatedAt) state.appVersion.otaGeneratedAt = manifest.generatedAt;
      if (typeof manifest.fileCount === 'number') state.appVersion.otaFileCount = manifest.fileCount;
    }
  } catch {
    // ignore offline manifest fetch failure
  }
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
    await Promise.all([
      ensureSubjectLoaded(validSub),
      ensurePracticeExtraBankLoaded(validSub),
      ensureModelPapersLoaded(),
      loadAppVersionInfo(),
      loadOfficialNotices(false),
      loadOfficialEbooksCatalog(),
      fetchJson<TopicTaxonomyMap>('./notes_data/topic_taxonomy.json')
        .then((tax) => {
          state.topicTaxonomy = tax || {};
        })
        .catch(() => {
          state.topicTaxonomy = {};
        }),
    ]);
    // Keyboard shortcuts for Flashcard 3D flip (Space) & swipe/navigation (ArrowLeft / ArrowRight / Escape)
    window.addEventListener('keydown', (e) => {
      const tag = ((e.target as HTMLElement | null)?.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (state.chapterFlashcardsOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          state.chapterFlashcardsOpen = false;
          renderApp();
        } else if (e.code === 'Space') {
          e.preventDefault();
          state.chapterFlashcardsFlipped = !state.chapterFlashcardsFlipped;
          document.getElementById('chFcFlipCard')?.classList.toggle('flipped', state.chapterFlashcardsFlipped);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          document.getElementById('btnChFcMarkKnown')?.click();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          document.getElementById('btnChFcMarkRevise')?.click();
        }
        return;
      }
      if (state.tab !== 'revision' || state.qrMode !== 'flashcards' || state.onboardingOpen || state.settingsModalOpen) return;
      if (e.code === 'Space') {
        e.preventDefault();
        state.qrCardFlipped = !state.qrCardFlipped;
        const cardEl = document.getElementById('webQrFlipCard');
        if (cardEl) {
          cardEl.classList.toggle('flipped', state.qrCardFlipped);
          const cid = cardEl.dataset.cardId || '';
          if (cid && state.qrCardFlipped) recordSeenItem(`fc_${state.qrSubjectId}`, cid);
        }
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const sub = state.subjectCache.get(state.qrSubjectId);
        const total = Math.max(1, buildWebMultiChapterFlashcards(state.qrSubjectId, getQrActiveChapters(sub), state.qrSelectedTopic).length);
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        state.qrCardIdx = (state.qrCardIdx + delta + total) % total;
        state.qrCardFlipped = false;
        renderApp();
      }
    });
    recordTodayStudyActivity();
    registerNativeAiCallbacks();
    const bridgeForPoll = getNativeBridge();
    noticeSyncManager.startBackgroundPolling(
      15 * 60 * 1000,
      (res) => {
        state.notices = res.notices;
        state.noticesLastSynced = res.syncedAtIso;
        state.noticesSyncSource = res.source;
        if (state.tab === 'dashboard' || state.noticesDrawerOpen) renderApp();
      },
      bridgeForPoll && typeof bridgeForPoll.fetchOfficialBsebNotices === 'function'
        ? () => bridgeForPoll.fetchOfficialBsebNotices!()
        : undefined,
    );
    renderApp();
    const examCountdownHandle = window.setInterval(() => {
      if (state.tab !== 'dashboard') return;
      const slot = BSEB_2027_TIMETABLE.find((x) => x.subjectId === state.countdownSubjectId) || BSEB_2027_TIMETABLE[0];
      if (!slot) return;
      const cd = computeExamCountdown(slot.examIso);
      const dEl = document.getElementById('cdDays');
      const hEl = document.getElementById('cdHours');
      const mEl = document.getElementById('cdMins');
      if (dEl) dEl.textContent = String(cd.days).padStart(2, '0');
      if (hEl) hEl.textContent = String(cd.hours).padStart(2, '0');
      if (mEl) mEl.textContent = String(cd.mins).padStart(2, '0');
    }, 30000);
    window.addEventListener('pagehide', () => {
      window.clearInterval(examCountdownHandle);
      stopQrAutoPlay();
      stopQrSprintTimer();
      stopFocusTimerInterval();
      stopSpeechReadAloud(true);
      if (state.topicRecallTimerHandle !== null) {
        window.clearInterval(state.topicRecallTimerHandle);
        state.topicRecallTimerHandle = null;
      }
      if (state.timerHandle !== null) {
        window.clearInterval(state.timerHandle);
        state.timerHandle = null;
      }
    });
  } catch (err) {
    const root = document.getElementById('app');
    if (root) {
      root.innerHTML = `<div style="padding:24px;font-family:sans-serif;"><h2>BSEB Topper Studio</h2><p>Unable to load offline notes assets: ${esc(err)}</p></div>`;
    }
  }
}

init();
