import './style.css';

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
  mcqs: McqItem[];
  shortQuestions: SubjectiveItem[];
  longQuestions: SubjectiveItem[];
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
  includeDiagrams: boolean;
  includeTables: boolean;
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
  activeSubjectId: initialSettings.defaultSubjectId,
  activeScope: 'single' as ExportScope,
  activeUnitId: 'unit-1',
  activeChapterId: 1,
  customDiagramImages: new Map<string, string>(),

  print: {
    fontSizePx: 11.5,
    lineHeight: 1.38,
    marginMm: 8,
    columnCount: 2,
    orientation: 'portrait',
    inkMode: 'full',
    hideAnswers: false,
    includeDiagrams: true,
    includeTables: true,
    realPhysicalScale: false,
  } as PrintState,

  // Dashboard Custom Test Builder
  builderSubjectId: 'biology',
  builderSelectedChapters: new Set<number>(),
  builderPreset: 'official' as 'official' | 'fast' | 'mcq_only' | 'custom',
  builderMcqCount: 70,
  builderShortCount: 20,
  builderLongCount: 6,
  builderDurationMin: 195,

  // Tests Tab Archive
  archiveView: 'models' as 'models' | 'pyqs',
  filterSubject: 'all',
  filterYear: 'all',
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

function isHundredMarkSubject(subjectId: string): boolean {
  return ['mathematics', 'hindi', 'english', 'urdu'].includes(subjectId);
}

function applyBuilderPreset(preset: typeof state.builderPreset): void {
  state.builderPreset = preset;
  const is100 = isHundredMarkSubject(state.builderSubjectId);
  if (preset === 'official') {
    state.builderMcqCount = is100 ? 100 : 70;
    state.builderShortCount = is100 ? 30 : 20;
    state.builderLongCount = is100 ? 8 : 6;
    state.builderDurationMin = 195;
  } else if (preset === 'fast') {
    state.builderMcqCount = 20;
    state.builderShortCount = 5;
    state.builderLongCount = 2;
    state.builderDurationMin = 45;
  } else if (preset === 'mcq_only') {
    state.builderMcqCount = is100 ? 50 : 35;
    state.builderShortCount = 0;
    state.builderLongCount = 0;
    state.builderDurationMin = 35;
  }
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return (await res.json()) as T;
}

async function ensureSubjectLoaded(subjectId: string): Promise<SubjectFull> {
  const cached = state.subjectCache.get(subjectId);
  if (cached) return cached;
  const data = await fetchJson<SubjectFull>(`./notes_data/subject_${subjectId}.json`);
  state.subjectCache.set(subjectId, data);
  return data;
}

async function ensureModelPapersLoaded(): Promise<ModelPaper[]> {
  if (state.modelPapers.length > 0) return state.modelPapers;
  state.modelPapers = await fetchJson<ModelPaper[]>('./notes_data/model_papers.json');
  return state.modelPapers;
}

function getActiveSubjectSummary(): SubjectSummary | undefined {
  return state.subjectsIndex.find((s) => s.id === state.activeSubjectId) || state.subjectsIndex[0];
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

function buildTopBarTitle(): string {
  if (state.tab === 'dashboard') return 'BSEB Notes Studio · Test Dashboard';
  if (state.tab === 'tests') return 'Live CBT & BSEB Model Sets (2018–2026)';
  const sub = state.subjectCache.get(state.activeSubjectId) || getActiveSubjectSummary();
  if (!sub) return 'BSEB Notes Studio';
  if (state.activeScope === 'book') return `${sub.nameHindi} · पूर्ण पुस्तक`;
  if (state.activeScope === 'unit') {
    const u = sub.units.find((x) => x.id === state.activeUnitId);
    return u ? `${sub.nameHindi} · Unit ${u.roman}` : sub.nameHindi;
  }
  const ch = sub.chapterSummaries?.find((c) => c.id === state.activeChapterId);
  return ch ? `${sub.shortCode} Ch ${ch.id}: ${ch.titleHindi}` : sub.nameHindi;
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

  if (chapter.mcqs && chapter.mcqs.length > 0) {
    parts.push(
      `<div class="pyq-section-title">${
        isUrdu
          ? 'معروضی سوالات (Objective MCQs · BSEB 2011–2026)'
          : 'वस्तुनिष्ठ प्रश्न (Objective MCQs · BSEB 2011–2026)'
      }</div>`,
    );
    chapter.mcqs.forEach((m, idx) => {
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

  if (chapter.shortQuestions && chapter.shortQuestions.length > 0) {
    parts.push(
      `<div class="pyq-section-title">${
        isUrdu
          ? 'مختصر سوالات — ۲ نمبر (2-Mark Short PYQs · BSEB 2011–2026)'
          : 'लघु उत्तरीय प्रश्न (2-Mark Short PYQs · BSEB 2011–2026)'
      }</div>`,
    );
    chapter.shortQuestions.forEach((s, idx) => {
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

  if (chapter.longQuestions && chapter.longQuestions.length > 0) {
    parts.push(
      `<div class="pyq-section-title">${
        isUrdu
          ? 'طویل سوالات — ۵ نمبر (5-Mark Long PYQs · BSEB 2011–2026)'
          : 'दीर्घ उत्तरीय प्रश्न (5-Mark Long PYQs · BSEB 2011–2026)'
      }</div>`,
    );
    chapter.longQuestions.forEach((l, idx) => {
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
    out.push(`<p><strong>${isUrdu ? 'سبق کا خلاصہ:' : 'अध्याय सारांश:'}</strong> ${esc(chapter.overview)}</p>`);
  }
  (chapter.keyPointGroups || []).forEach((grp) => {
    out.push(`<h3>${esc(grp.heading)}</h3><ul>${grp.points.map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>`);
  });
  if (chapter.definitions && chapter.definitions.length > 0) {
    out.push(`<h3>${isUrdu ? 'اہم اصطلاحات و تعریفات' : 'प्रमुख परिभाषाएँ एवं शब्दावली'}</h3><ul>`);
    chapter.definitions.forEach((d) => {
      out.push(`<li><strong>${esc(d.term)} (${esc(d.englishTerm)}):</strong> ${esc(d.definition)}</li>`);
    });
    out.push(`</ul>`);
  }
  if (chapter.table && chapter.table.headers.length > 0) {
    out.push(`<h3>${esc(chapter.table.title)}</h3><table><thead><tr>${chapter.table.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>`);
    chapter.table.rows.forEach((row) => {
      out.push(`<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>`);
    });
    out.push(`</tbody></table>`);
  }
  if (chapter.importantFacts && chapter.importantFacts.length > 0) {
    out.push(`<h3>${isUrdu ? 'امتحان کے لیے اہم نکات (Board One-Liners)' : 'परीक्षा-उपयोगी मुख्य तथ्य (Board One-Liners)'}</h3><ul>${chapter.importantFacts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`);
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
        <button type="button" class="utility-btn" data-notes-jump="theory">📝 Summary &amp; Theory</button>
        <button type="button" class="utility-btn" data-notes-jump="tables">📊 Tables &amp; SVGs</button>
        <button type="button" class="utility-btn" data-notes-jump="pyqs">🎯 2011–2026 PYQs</button>
        <button type="button" class="utility-btn ${state.chapterSearchOpen ? 'accent' : ''}" id="btnToggleChapterSearch">🔍 Search</button>
        <button type="button" class="utility-btn ${isBookmarked ? 'bookmarked' : ''}" id="btnBookmarkChapter">${isBookmarked ? '★ Bookmarked' : '☆ Bookmark'}</button>
        <button type="button" class="utility-btn accent" id="btnTakeChapterTest">📝 Take Chapter Test</button>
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
  const effCols = p.columnCount === 3 && p.orientation === 'landscape' ? 3 : p.columnCount >= 2 ? 2 : 1;
  const sheetClasses = [
    'a4-sheet',
    isUrdu ? 'rtl-urdu' : '',
    p.orientation === 'landscape' ? 'orient-landscape' : 'orient-portrait',
    effCols === 3 ? 'cols-3' : effCols === 2 ? 'cols-2' : '',
    p.inkMode === 'eco' ? 'eco-color-mode' : p.inkMode === 'bw' ? 'bw-mode' : '',
    p.hideAnswers ? 'hide-answers' : '',
    !p.includeDiagrams ? 'hide-diagrams' : '',
    !p.includeTables ? 'hide-tables' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const effectiveLh = isUrdu ? Math.max(1.92, p.lineHeight) : p.lineHeight;
  const sheetStyle = `--notes-font:${p.fontSizePx}px;--notes-lh:${effectiveLh};--notes-pad:${p.marginMm}mm;`;

  const sheetsHtml = chapters
    .map((ch) => {
      const notesHtml = buildStructuredNotesHtml(ch, isUrdu);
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
  const totalQ = hist.reduce((acc, h) => acc + h.questionsAttempted, 0);
  return { totalTests, avgAccuracy, totalQ, streak: state.analytics.streakDays || 1 };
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
  const is100 = isHundredMarkSubject(state.builderSubjectId);

  let html = `<div class="portal-wrap">`;

  // KPI Strip
  html += `
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Overall Accuracy</div>
        <div class="kpi-val">${kpi.totalTests > 0 ? `${kpi.avgAccuracy}%` : '—'}</div>
        <div class="kpi-sub">${kpi.totalTests > 0 ? 'MCQ + Subjective Rubric' : 'Start 1st board test'}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Tests Attempted</div>
        <div class="kpi-val">${kpi.totalTests}</div>
        <div class="kpi-sub">7 Subjects · 63 Model Sets</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Daily Streak</div>
        <div class="kpi-val">${kpi.streak} दिन</div>
        <div class="kpi-sub">BSEB 2026 Prep</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Questions Practiced</div>
        <div class="kpi-val">${kpi.totalQ}</div>
        <div class="kpi-sub">2011–2026 PYQ Bank</div>
      </div>
    </div>
  `;

  // Quick Resume Card
  if (resumable && !resumable.submitted) {
    const savedAns =
      Object.keys(resumable.mcqAnswers).length +
      Object.keys(resumable.shortScores).length +
      Object.keys(resumable.longScores).length;
    const minsLeft = Math.max(1, Math.ceil(resumable.remainingSec / 60));
    html += `
      <div class="resume-banner">
        <div>
          <div style="font-weight:800;font-size:13.8px;color:var(--brand-dark);">⏱️ Quick Resume: ${esc(resumable.title)}</div>
          <div style="font-size:11.6px;color:#294650;margin-top:2px;">${esc(resumable.subjectHindi)} · ${savedAns} उत्तर सेव · ${minsLeft} मिनट शेष</div>
        </div>
        <div style="display:flex;gap:7px;">
          <button type="button" class="btn btn-primary" data-dash-act="resume-test">▶ Resume Test</button>
          <button type="button" class="btn btn-sm" data-dash-act="discard-resume">Discard</button>
        </div>
      </div>
    `;
  } else {
    html += `
      <div class="resume-banner">
        <div>
          <div style="font-weight:800;font-size:13.8px;color:var(--brand-dark);">🎯 Official BSEB 2026 Model Papers Ready (All 7 Subjects)</div>
          <div style="font-size:11.6px;color:#294650;margin-top:2px;">50% Choice Rule · Instant MCQ Auto-Grade + 2M/5M Subjective Self-Evaluation Rubric</div>
        </div>
        <button type="button" class="btn btn-primary" data-dash-act="quick-2026">▶ Start 2026 Model Set</button>
      </div>
    `;
  }

  // One-Tap Custom Model Test Builder
  html += `
    <div class="section-bar">
      <h2>🧪 One-Tap Custom Model Test Builder</h2>
      <span style="font-size:11.5px;color:var(--muted);">7 Subjects · BSEB Exam Pattern</span>
    </div>
    <div class="panel-card">
      <div class="form-grid">
        <div class="field">
          <label>विषय चुनें (Subject)</label>
          <select id="dashSubSel">
            ${subs.map((s) => `<option value="${esc(s.id)}" ${s.id === state.builderSubjectId ? 'selected' : ''}>${esc(s.nameHindi)} (${esc(s.nameEnglish)})</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>प्रश्न पैटर्न (Question Mix Preset)</label>
          <select id="dashPresetSel">
            <option value="official" ${state.builderPreset === 'official' ? 'selected' : ''}>Official BSEB Pattern (${is100 ? '100 MCQs + 30 Short + 8 Long' : '70 MCQs + 20 Short + 6 Long'})</option>
            <option value="fast" ${state.builderPreset === 'fast' ? 'selected' : ''}>Fast Revision (20 MCQs + 5 Short 2M + 2 Long 5M)</option>
            <option value="mcq_only" ${state.builderPreset === 'mcq_only' ? 'selected' : ''}>Objective Drill (${is100 ? 50 : 35} MCQs Only)</option>
            <option value="custom" ${state.builderPreset === 'custom' ? 'selected' : ''}>Custom Question Count &amp; Timer</option>
          </select>
        </div>
      </div>

      <div class="form-grid" style="margin-top:9px;">
        <div class="field">
          <label>MCQs (1M) / Short (2M) / Long (5M)</label>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;">
            <input type="number" id="dashMcqInput" min="0" max="100" value="${state.builderMcqCount}" />
            <input type="number" id="dashShortInput" min="0" max="30" value="${state.builderShortCount}" />
            <input type="number" id="dashLongInput" min="0" max="10" value="${state.builderLongCount}" />
          </div>
        </div>
        <div class="field">
          <label>समय सीमा (Timer Minutes)</label>
          <input type="number" id="dashTimerInput" min="5" max="240" value="${state.builderDurationMin}" />
        </div>
      </div>

      <div class="field" style="margin-top:9px;">
        <label>${state.builderSubjectId === 'urdu' ? 'اسباق منتخب کریں (خالی چھوڑنے پر پورا نصاب شامل ہوگا)' : 'अध्याय चुनें (खाली छोड़ने पर Full Syllabus शामिल होगा)'}</label>
        <div class="chapter-checklist ${state.builderSubjectId === 'urdu' ? 'rtl-urdu' : ''}" ${state.builderSubjectId === 'urdu' ? 'dir="rtl" lang="ur"' : ''}>
          ${(builderSub?.chapterSummaries || [])
            .map(
              (ch) => `
              <label class="ch-check">
                <input type="checkbox" class="dash-ch-check" value="${ch.id}" ${state.builderSelectedChapters.has(ch.id) ? 'checked' : ''} />
                <span>${state.builderSubjectId === 'urdu' ? `سبق ${ch.id}: ${esc(ch.titleHindi)}` : `Ch ${ch.id}: ${esc(ch.titleHindi)}`}</span>
              </label>
            `,
            )
            .join('')}
        </div>
      </div>

      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:11px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm" data-dash-act="reset-builder-ch">All Chapters</button>
        <button type="button" class="btn btn-primary" data-dash-act="start-custom-test">🚀 Generate &amp; Start Custom Model Test</button>
      </div>
    </div>
  `;

  // Subject-Wise Mastery Bars (All 7 Subjects)
  html += `
    <div class="section-bar">
      <h2>📊 Subject-Wise Mastery (All 7 BSEB Subjects)</h2>
      <span style="font-size:11.5px;color:var(--muted);">Notes + Model Paper Progress</span>
    </div>
    <div class="mastery-grid">
  `;
  subs.forEach((s) => {
    const st = state.analytics.subjectStats[s.id] || { attempts: 0, avgPct: 0 };
    const pct = st.attempts > 0 ? Math.round(st.avgPct) : 0;
    const cls = pct >= 75 ? 'high' : pct >= 45 ? 'mid' : st.attempts > 0 ? 'low' : '';
    html += `
      <div class="mastery-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <strong style="font-size:13px;">${esc(s.nameHindi)} <span style="font-weight:500;color:var(--muted);font-size:11.2px;">(${esc(s.nameEnglish)})</span></strong>
          <strong style="font-size:12px;color:var(--brand);">${st.attempts > 0 ? `${pct}%` : 'Not Tested'}</strong>
        </div>
        <div class="bar-track"><div class="bar-fill ${cls}" style="width:${st.attempts > 0 ? Math.max(8, pct) : 0}%;"></div></div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
          <span style="font-size:11px;color:var(--muted);">${s.chapterSummaries.length} Chapters · ${st.attempts} Tests</span>
          <div style="display:flex;gap:5px;">
            <button type="button" class="btn btn-sm" data-open-notes-sub="${esc(s.id)}" data-open-notes-ch="1">📖 A4 Notes</button>
            <button type="button" class="btn btn-sm btn-primary" data-quick-model-sub="${esc(s.id)}">📝 2026 Set</button>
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
  state.timerHandle = window.setInterval(() => {
    const t = state.activeTest;
    if (!t || t.submitted) {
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

function sampleArray<T>(items: T[], count: number): T[] {
  if (count <= 0 || items.length === 0) return [];
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy.slice(0, Math.min(count, copy.length));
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
): Promise<void> {
  const sub = await ensureSubjectLoaded(subjectId);
  const poolChapters =
    chapterIds.length > 0 ? sub.chapters.filter((ch) => chapterIds.includes(ch.id)) : sub.chapters;

  const allMcqs: McqItem[] = [];
  const allShorts: SubjectiveItem[] = [];
  const allLongs: SubjectiveItem[] = [];
  poolChapters.forEach((ch) => {
    (ch.mcqs || []).forEach((m) => allMcqs.push({ ...m, chapterId: ch.id, chapterTitle: ch.titleHindi }));
    (ch.shortQuestions || []).forEach((s) =>
      allShorts.push({ ...s, chapterId: ch.id, chapterTitle: ch.titleHindi, marks: 2 }),
    );
    (ch.longQuestions || []).forEach((l) =>
      allLongs.push({ ...l, chapterId: ch.id, chapterTitle: ch.titleHindi, marks: 5 }),
    );
  });

  const mcqs = sampleArray(allMcqs, mcqLimit);
  const shorts = sampleArray(allShorts, shortLimit);
  const longs = sampleArray(allLongs, longLimit);
  const is100 = isHundredMarkSubject(subjectId);

  state.activeTest = {
    id: `custom-${Date.now()}`,
    subjectId,
    subjectHindi: sub.nameHindi,
    title:
      customTitle ||
      `Custom Model Test — ${sub.nameHindi}${chapterIds.length ? ` (${chapterIds.length} Ch)` : ' (Full Syllabus)'}`,
    durationMinutes: durationMin,
    remainingSec: durationMin * 60,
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
  state.activeSection = mcqs.length > 0 ? 'A' : shorts.length > 0 ? 'B' : 'C';
  state.analytics.resumableTest = state.activeTest;
  persistAnalytics();
  state.tab = 'tests';
  startCbtTimer();
  renderApp();
}

async function startModelPaper(paperId: string): Promise<void> {
  const papers = await ensureModelPapersLoaded();
  const paper = papers.find((p) => p.id === paperId) || papers[0];
  if (!paper) return;
  state.activeTest = {
    id: `${paper.id}-${Date.now()}`,
    subjectId: paper.subjectId,
    subjectHindi: paper.subjectHindi,
    title: paper.title,
    durationMinutes: paper.durationMinutes || 195,
    remainingSec: (paper.durationMinutes || 195) * 60,
    mcqChoiceCap: paper.mcqChoiceCap || Math.max(1, Math.floor(paper.mcqs.length / 2)),
    shortChoiceCap: paper.shortChoiceCap || Math.max(1, Math.floor(paper.shortQuestions.length / 2)),
    longChoiceCap: paper.longChoiceCap || Math.max(1, Math.floor(paper.longQuestions.length / 2)),
    mcqs: paper.mcqs || [],
    shortQuestions: paper.shortQuestions || [],
    longQuestions: paper.longQuestions || [],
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
  state.activeSection = 'A';
  state.analytics.resumableTest = state.activeTest;
  persistAnalytics();
  state.tab = 'tests';
  startCbtTimer();
  renderApp();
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
  const years = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018];

  let html = `
    <div class="portal-wrap">
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        <button type="button" class="btn ${state.archiveView === 'models' ? 'btn-primary' : ''}" data-archive-view="models">📄 Official BSEB Model Sets (2018–2026)</button>
        <button type="button" class="btn ${state.archiveView === 'pyqs' ? 'btn-primary' : ''}" data-archive-view="pyqs">📚 2011–2026 Chapter &amp; Full PYQ Test</button>
      </div>
  `;

  if (state.archiveView === 'models') {
    const filtered = state.modelPapers.filter(
      (p) =>
        (state.filterSubject === 'all' || p.subjectId === state.filterSubject) &&
        (state.filterYear === 'all' || String(p.year) === state.filterYear),
    );
    html += `
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px;">
        <select id="filterModelSub" style="border:1px solid var(--border);border-radius:7px;padding:7px 10px;background:#FFF;font-weight:700;font-size:12.2px;">
          <option value="all" ${state.filterSubject === 'all' ? 'selected' : ''}>सभी 7 विषय (All Subjects)</option>
          ${subs.map((s) => `<option value="${esc(s.id)}" ${state.filterSubject === s.id ? 'selected' : ''}>${esc(s.nameHindi)} (${esc(s.nameEnglish)})</option>`).join('')}
        </select>
        <select id="filterModelYear" style="border:1px solid var(--border);border-radius:7px;padding:7px 10px;background:#FFF;font-weight:700;font-size:12.2px;">
          <option value="all" ${state.filterYear === 'all' ? 'selected' : ''}>सभी वर्ष (2018–2026)</option>
          ${years.map((y) => `<option value="${y}" ${state.filterYear === String(y) ? 'selected' : ''}>BSEB ${y}</option>`).join('')}
        </select>
        <span style="font-size:11.6px;color:var(--muted);">${filtered.length} Model Sets Offline</span>
      </div>
      <div class="paper-grid">
        ${filtered
          .map((p) => {
            const isUrPaper = p.subjectId === 'urdu';
            return `
            <div class="paper-card ${isUrPaper ? 'rtl-urdu' : ''}" ${isUrPaper ? 'dir="rtl" lang="ur"' : ''}>
              <div>
                <div class="paper-year" style="font-size:11px;font-weight:800;color:var(--brand);">OFFICIAL BSEB MODEL SET · ${p.year} · ${p.totalMarks} MARKS · ${p.durationMinutes} MIN</div>
                <div style="font-size:13.8px;font-weight:800;margin-top:3px;">${esc(p.title)}</div>
                <div style="font-size:11.5px;color:var(--muted);margin-top:3px;">${esc(p.patternLabel)}</div>
                ${p.predictedTopics?.length ? `<div class="predicted-box"><strong>${isUrPaper ? 'اہم عنوانات:' : 'High-Yield Topics:'}</strong> ${esc(p.predictedTopics.join(' · '))}</div>` : ''}
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
                <span style="font-size:11.2px;color:var(--muted);">${p.mcqs.length} MCQs · ${p.shortQuestions.length} (2M) · ${p.longQuestions.length} (5M)</span>
                <button type="button" class="btn btn-primary btn-sm" data-start-paper="${esc(p.id)}">${isUrPaper ? '▶ ٹیسٹ شروع کریں (CBT)' : '▶ Start Live CBT'}</button>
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
        <h2 style="margin:0 0 10px;font-size:15px;color:var(--brand-dark);">📚 2011–2026 PYQ Test Mode (Chapter-Wise &amp; Full Syllabus)</h2>
        <div class="form-grid">
          <div class="field">
            <label>विषय (Subject)</label>
            <select id="pyqSubSelect">
              ${subs.map((s) => `<option value="${esc(s.id)}" ${s.id === state.pyqSubjectId ? 'selected' : ''}>${esc(s.nameHindi)} (${esc(s.nameEnglish)})</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>टेस्ट मोड (Scope)</label>
            <select id="pyqModeSelect">
              <option value="full" ${state.pyqChapterMode === 'full' ? 'selected' : ''}>Full Syllabus 2011–2026 PYQ Test</option>
              <option value="specific" ${state.pyqChapterMode === 'specific' ? 'selected' : ''}>Chapter-Wise Selected PYQ Test</option>
            </select>
          </div>
        </div>
        ${
          state.pyqChapterMode === 'specific'
            ? `
          <div class="field" style="margin-top:10px;">
            <label>${isUrPyq ? 'اسباق منتخب کریں (Select Urdu Chapters)' : 'अध्याय चुनें (Select Chapters)'}</label>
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
            <label>CBT टाइमर (Minutes)</label>
            <select id="pyqTimerSelect">
              <option value="30" ${state.pyqTimerMin === 30 ? 'selected' : ''}>30 Minutes (Quick PYQ Sprint)</option>
              <option value="60" ${state.pyqTimerMin === 60 ? 'selected' : ''}>60 Minutes (Chapter Mastery)</option>
              <option value="120" ${state.pyqTimerMin === 120 ? 'selected' : ''}>120 Minutes (Half-Syllabus Mock)</option>
              <option value="195" ${state.pyqTimerMin === 195 ? 'selected' : ''}>195 Minutes (Full 3h 15m Exam)</option>
            </select>
          </div>
          <div class="field" style="display:flex;align-items:flex-end;">
            <button type="button" class="btn btn-primary" style="width:100%;" id="btnLaunchPyqTest">🚀 Start 2011–2026 PYQ Test</button>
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
            <div style="font-size:11.5px;color:var(--muted);">${esc(t.subjectHindi)} · ${t.submitted ? (isUrdu ? '✅ نتیجہ تیار ہے' : '✅ Submitted &amp; Graded') : (isUrdu ? 'لائیو CBT امتحان' : 'Live CBT Session')}</div>
          </div>
          <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;direction:ltr;">
            ${!t.submitted ? `<span id="webLiveTimer" class="timer-pill ${t.remainingSec <= 300 ? 'low' : ''}">⏱ ${formatTimer(t.remainingSec)}</span>` : ''}
            ${!t.submitted ? `<button type="button" class="btn btn-sm" id="btnCbtSaveExit">Save &amp; Exit</button>` : `<button type="button" class="btn btn-sm" id="btnCbtBackArchive">← All Model Sets</button>`}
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
      <div class="panel-card" style="border-left:4px solid var(--ok);background:#F6FBF9;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <h2 style="margin:0;font-size:15.5px;color:var(--ok);">🏆 Exam Result — ${r.percentage}%</h2>
          <strong style="font-size:18px;color:var(--ok);">${r.totalEarned} / ${r.totalMax} Marks</strong>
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
      ? `<div class="panel-card rule-banner" style="background:#F8FBFC;border-right:3px solid var(--brand);padding:9px 11px;font-size:12.5px;"><strong>حصہ الف — معروضی سوالات (BSEB 50% Choice Rule):</strong> کل ${t.mcqs.length} میں سے کسی بھی <strong>${t.mcqChoiceCap}</strong> سوالات کے جوابات کا انتخاب کریں (ہر سوال ۱ نمبر)۔</div>`
      : `<div class="panel-card" style="background:#F8FBFC;border-left:3px solid var(--brand);padding:9px 11px;font-size:12px;"><strong>Section A — Objective MCQs (BSEB 50% Choice Rule):</strong> कुल ${t.mcqs.length} में से किसी भी <strong>${t.mcqChoiceCap}</strong> प्रश्नों का मूल्यांकन होगा (1 अंक प्रत्येक)।</div>`;
    t.mcqs.forEach((m, idx) => {
      const picked = t.mcqAnswers[idx];
      html += `
        <div class="q-card">
          <div style="font-weight:700;font-size:13.3px;">${isUrdu ? `سوال ${idx + 1}. ` : `Q${idx + 1}. `}${esc(m.question)} ${m.year ? `<span class="yr-tag">[${esc(m.year)}]</span>` : ''}</div>
          ${(m.variants || []).map((v) => `<div class="q-alt">${isUrdu ? '↳ یا: ' : '↳ या: '}${esc(v.question)} ${v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''}</div>`).join('')}
          <div class="opt-grid">
            ${(m.options || [])
              .map((opt, oi) => {
                let cls = 'opt-choice';
                if (t.submitted) {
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
            t.submitted
              ? `<div class="explain-box"><strong>${isUrdu ? 'درست جواب:' : 'सही उत्तर:'} (${labels[m.correctIndex] || (isUrdu ? 'الف' : 'A')}) ${esc(m.options[m.correctIndex] || '')}</strong>${m.explanation ? ` — ${esc(m.explanation)}` : ''}</div>`
              : ''
          }
        </div>
      `;
    });
  } else if (state.activeSection === 'B') {
    html += isUrdu
      ? `<div class="panel-card rule-banner" style="background:#F8FBFC;border-right:3px solid var(--brand);padding:9px 11px;font-size:12.5px;"><strong>حصہ ب — مختصر سوالات (۲ نمبر — خود تشخیصی):</strong> کسی بھی <strong>${t.shortChoiceCap}</strong> سوالات کے جوابات لکھیں (ہر سوال ۲ نمبر)، پھر <em>آفیشل ماڈل جواب</em> سے ملا کر <strong>0 / 1 / 2</strong> نمبر دیں۔</div>`
      : `<div class="panel-card" style="background:#F8FBFC;border-left:3px solid var(--brand);padding:9px 11px;font-size:12px;"><strong>Section B — 2-Mark Short Subjective Self-Evaluation:</strong> किसी भी <strong>${t.shortChoiceCap}</strong> प्रश्नों के उत्तर लिखें (2 अंक प्रत्येक), फिर <em>Model Answer &amp; Rubric</em> से मिलान कर <strong>0 / 1 / 2</strong> अंक दें।</div>`;
    t.shortQuestions.forEach((s, idx) => {
      const rev = !!t.shortRevealed[idx] || t.submitted;
      const sc = t.shortScores[idx];
      html += `
        <div class="q-card">
          <div style="font-weight:700;font-size:13.3px;">${isUrdu ? `مختصر ${idx + 1}. ` : `S${idx + 1}. `}${esc(s.question)} <span class="yr-tag">[2 Marks${s.year ? ` · ${esc(s.year)}` : ''}]</span></div>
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
      ? `<div class="panel-card rule-banner" style="background:#F8FBFC;border-right:3px solid var(--brand);padding:9px 11px;font-size:12.5px;"><strong>حصہ ج — طویل سوالات (۵ نمبر — خود تشخیصی):</strong> کسی بھی <strong>${t.longChoiceCap}</strong> طویل سوالات کے جوابات دیں (ہر سوال ۵ نمبر)، پھر <em>آفیشل ماڈل جواب</em> سے <strong>0 سے 5</strong> نمبر منتخب کریں۔</div>`
      : `<div class="panel-card" style="background:#F8FBFC;border-left:3px solid var(--brand);padding:9px 11px;font-size:12px;"><strong>Section C — 5-Mark Long Subjective Self-Evaluation:</strong> किसी भी <strong>${t.longChoiceCap}</strong> दीर्घ प्रश्नों का उत्तर दें (5 अंक प्रत्येक), फिर <em>5-Point Rubric</em> से <strong>0 से 5</strong> अंक चुनें।</div>`;
    t.longQuestions.forEach((l, idx) => {
      const rev = !!t.longRevealed[idx] || t.submitted;
      const sc = t.longScores[idx];
      html += `
        <div class="q-card">
          <div style="font-weight:700;font-size:13.3px;">${isUrdu ? `طویل ${idx + 1}. ` : `L${idx + 1}. `}${esc(l.question)} <span class="yr-tag">[5 Marks${l.year ? ` · ${esc(l.year)}` : ''}]</span></div>
          ${(l.variants || []).map((v) => `<div class="q-alt">${isUrdu ? '↳ یا: ' : '↳ या: '}${esc(v.question)} ${v.year ? `<span class="yr-tag">[${esc(v.year)}]</span>` : ''}</div>`).join('')}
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
  const chCount = sub ? getSelectedChapters(sub).length : 1;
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
            <button type="button" class="opt-chip-btn ${!isLand ? 'active' : ''}" data-orient="portrait">Portrait (21×29.7cm)</button>
            <button type="button" class="opt-chip-btn ${isLand ? 'active' : ''}" data-orient="landscape">Landscape (29.7×21cm)</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>Columns (Continuous Flow)</span></div>
          <div class="btn-row btn-row-3">
            <button type="button" class="opt-chip-btn ${p.columnCount === 1 ? 'active' : ''}" data-cols="1">1-Column</button>
            <button type="button" class="opt-chip-btn ${p.columnCount === 2 ? 'active' : ''}" data-cols="2">2-Column</button>
            <button type="button" class="opt-chip-btn ${p.columnCount === 3 && isLand ? 'active' : ''}" data-cols="3" ${!isLand ? 'disabled' : ''}>3-Col (Land)</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>Color &amp; Ink Saver Mode</span></div>
          <div class="btn-row btn-row-3">
            <button type="button" class="opt-chip-btn ${p.inkMode === 'full' ? 'active' : ''}" data-ink="full">Full Color</button>
            <button type="button" class="opt-chip-btn ${p.inkMode === 'eco' ? 'active' : ''}" data-ink="eco">Eco-Color</button>
            <button type="button" class="opt-chip-btn ${p.inkMode === 'bw' ? 'active' : ''}" data-ink="bw">Pure B&amp;W</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>Font Size (8px–16px)</span><strong style="color:var(--brand);">${readabilityLabel(p.fontSizePx)}</strong></div>
          <div class="slider-row">
            <button type="button" class="btn btn-sm" id="btnFontMinus">A-</button>
            <input type="range" id="rangeFontSize" min="8" max="16" step="0.5" value="${p.fontSizePx}" />
            <button type="button" class="btn btn-sm" id="btnFontPlus">A+</button>
          </div>
        </div>

        <div class="studio-group">
          <div class="studio-lbl"><span>Page Margin (4mm–15mm)</span><strong style="color:var(--brand);">${p.marginMm} mm</strong></div>
          <div class="slider-row">
            <input type="range" id="rangeMarginMm" min="4" max="15" step="1" value="${p.marginMm}" />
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
          <div class="check-row">
            <label><input type="checkbox" id="chkHideAns" ${p.hideAnswers ? 'checked' : ''} /> Hide Answers</label>
            <label><input type="checkbox" id="chkShowDiag" ${p.includeDiagrams ? 'checked' : ''} /> SVG Diagrams</label>
            <label><input type="checkbox" id="chkShowTbl" ${p.includeTables ? 'checked' : ''} /> Tables</label>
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
          <div class="top-bar-title">BSEB Notes Studio</div>
        </div>
        <div class="top-bar-right">
          <button type="button" class="topbar-btn-solid" id="btnTopExportPdf">📄 A4 PDF</button>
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
  // Top Bar (Slim: App Title + A4 PDF + Settings only)
  document.getElementById('btnOpenSettings')?.addEventListener('click', () => {
    state.settingsModalOpen = true;
    renderApp();
  });
  document.getElementById('btnTopExportPdf')?.addEventListener('click', triggerPrintExport);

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

  document.getElementById('btnTakeChapterTest')?.addEventListener('click', async () => {
    const sub = state.subjectCache.get(state.activeSubjectId);
    if (!sub) return;
    const chIds =
      state.activeScope === 'single'
        ? [state.activeChapterId]
        : state.activeScope === 'unit'
          ? sub.units.find((u) => u.id === state.activeUnitId)?.chapterIds || [state.activeChapterId]
          : [];
    await startCustomTest(
      sub.id,
      chIds,
      chIds.length === 1 ? 20 : 35,
      chIds.length === 1 ? 5 : 10,
      chIds.length === 1 ? 2 : 3,
      chIds.length === 1 ? 35 : 60,
      false,
    );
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
  (document.getElementById('rangeFontSize') as HTMLInputElement | null)?.addEventListener('input', (e) => {
    state.print.fontSizePx = Number((e.target as HTMLInputElement).value);
    renderApp();
  });
  (document.getElementById('rangeMarginMm') as HTMLInputElement | null)?.addEventListener('input', (e) => {
    state.print.marginMm = Number((e.target as HTMLInputElement).value);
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

  // Dashboard Events
  (document.getElementById('dashSubSel') as HTMLSelectElement | null)?.addEventListener('change', (e) => {
    state.builderSubjectId = (e.target as HTMLSelectElement).value;
    state.builderSelectedChapters.clear();
    applyBuilderPreset(state.builderPreset);
    renderApp();
  });
  (document.getElementById('dashPresetSel') as HTMLSelectElement | null)?.addEventListener('change', (e) => {
    applyBuilderPreset((e.target as HTMLSelectElement).value as typeof state.builderPreset);
    renderApp();
  });
  document.querySelectorAll<HTMLInputElement>('.dash-ch-check').forEach((cb) => {
    cb.addEventListener('change', () => {
      const id = Number(cb.value);
      if (cb.checked) state.builderSelectedChapters.add(id);
      else state.builderSelectedChapters.delete(id);
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-dash-act]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const act = btn.dataset.dashAct;
      if (act === 'reset-builder-ch') {
        state.builderSelectedChapters.clear();
        renderApp();
      } else if (act === 'start-custom-test') {
        const mcqC = Number((document.getElementById('dashMcqInput') as HTMLInputElement)?.value || 0);
        const shortC = Number((document.getElementById('dashShortInput') as HTMLInputElement)?.value || 0);
        const longC = Number((document.getElementById('dashLongInput') as HTMLInputElement)?.value || 0);
        const dur = Number((document.getElementById('dashTimerInput') as HTMLInputElement)?.value || 60);
        await startCustomTest(
          state.builderSubjectId,
          Array.from(state.builderSelectedChapters),
          mcqC,
          shortC,
          longC,
          dur,
          state.builderPreset === 'official',
        );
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
      await startModelPaper(`bseb-${subId}-2026`);
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-practice-sub]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const subId = btn.dataset.practiceSub || 'biology';
      const chId = Number(btn.dataset.practiceCh || 1);
      await startCustomTest(subId, [chId], 20, 5, 2, 35, false);
    });
  });

  // Tests Archive Events
  document.querySelectorAll<HTMLButtonElement>('[data-archive-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.archiveView = btn.dataset.archiveView as 'models' | 'pyqs';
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
  document.querySelectorAll<HTMLButtonElement>('[data-start-paper]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await startModelPaper(btn.dataset.startPaper || '');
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
    state.subjectsIndex = await fetchJson<SubjectSummary[]>('./notes_data/subjects_index.json');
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
    applyBuilderPreset('official');
    renderApp();
  } catch (err) {
    const root = document.getElementById('app');
    if (root) {
      root.innerHTML = `<div style="padding:24px;font-family:sans-serif;"><h2>BSEB Notes Studio</h2><p>Unable to load offline notes assets: ${esc(err)}</p></div>`;
    }
  }
}

init();
