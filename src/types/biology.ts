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

export interface McqQuestion {
  id: string;
  year: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface SubjectiveQuestion {
  id: string;
  year: string;
  marks: 2 | 5;
  question: string;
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
}

export interface PrintOptions {
  includeOverview: boolean;
  includeKeyPoints: boolean;
  includeDefinitionsAndTable: boolean;
  includeFacts: boolean;
  includeDiagram: boolean;
  includeMcqs: boolean;
  includeShortQuestions: boolean;
  includeLongQuestions: boolean;
  showAnswers: boolean;
  pageBreakBeforePyqs: boolean;
  density: 'standard' | 'compact';
  fontFamily: 'kalam' | 'noto';
  themeStyle: 'board-notes' | 'clean-editorial';
}
