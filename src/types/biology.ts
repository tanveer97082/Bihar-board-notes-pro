export interface UnitInfo {
  id: string;
  roman: string;
  titleHindi: string;
  titleEnglish: string;
  bsebWeightage: string;
  chapterIds: number[];
}

export interface KeyPointGroup {
  heading: string;
  points: string[];
}

export interface DefinitionItem {
  term: string;
  englishTerm: string;
  definition: string;
}

export interface ComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface DiagramLabelNote {
  id: string;
  label: string;
  detail: string;
}

export interface DiagramMeta {
  title: string;
  subtitle: string;
  caption: string;
  labels: DiagramLabelNote[];
}

export interface QuestionVariant {
  question: string;
  year: string;
}

export interface McqQuestion {
  id: string;
  year: string;
  question: string;
  variants?: QuestionVariant[];
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface SubjectiveQuestion {
  id: string;
  year: string;
  marks: 2 | 5;
  question: string;
  variants?: QuestionVariant[];
  answerPoints: string[];
}

export interface ChapterComparisonPair {
  sectionTitle: string;
  leftTitle: string;
  leftPoints: string[];
  rightTitle: string;
  rightPoints: string[];
}

export interface ChapterBoardExtras {
  flowchartTitle: string;
  flowchartSteps: string;
  ncertHighlight: string;
  comparisonPair: ChapterComparisonPair;
  secondaryComparison?: ChapterComparisonPair;
}

export interface ChapterData {
  id: number;
  unitId: string;
  unitLabel: string;
  titleHindi: string;
  titleEnglish: string;
  bsebMarksRange: string;
  overview: string;
  keyPointGroups: KeyPointGroup[];
  definitions: DefinitionItem[];
  table: ComparisonTable;
  secondaryTable?: ComparisonTable;
  importantFacts: string[];
  diagram: DiagramMeta;
  mcqs: McqQuestion[];
  shortQuestions: SubjectiveQuestion[];
  longQuestions: SubjectiveQuestion[];
  extras?: ChapterBoardExtras;
}

export type SubjectId = 'biology' | 'physics' | 'chemistry' | 'hindi' | 'english';

export interface SubjectConfig {
  id: SubjectId;
  nameHindi: string;
  nameEnglish: string;
  shortCode: string;
  totalMarksLabel: string;
  subtitleHindi: string;
  units: UnitInfo[];
  chapters: ChapterData[];
}

export type InkMode = 'full-color' | 'eco-color' | 'bw';

export type PrintPresetId = 'pocket-bw' | 'standard-exam' | 'large-print';

export interface PrintOptions {
  includeOverview: boolean;
  includeKeyPoints: boolean;
  includeDefinitionsAndTable: boolean;
  includeTables: boolean;
  includeFacts: boolean;
  includeDiagram: boolean;
  includeMcqs: boolean;
  includeShortQuestions: boolean;
  includeLongQuestions: boolean;
  showAnswers: boolean;
  pageBreakBeforePyqs: boolean;
  fontSizePx: number;
  lineHeight: number;
  marginMm: number;
  layoutColumns: '1-col' | '2-col';
  inkMode: InkMode;
  bwInkSaver: boolean;
  tightMargins: boolean;
  fontFamily: 'kalam' | 'noto';
  showStudentHeader: boolean;
  studentName: string;
  studentRollNo: string;
  showPageNumbers: boolean;
}

export type ExportScopeMode = 'single' | 'unit' | 'book';

export type PreviewScaleMode = 'fit' | 'real-1to1';




