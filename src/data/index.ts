import { ChapterData, SubjectConfig, SubjectId, UnitInfo } from '../types/biology';
import { chaptersPart1 } from './chaptersPart1';
import { chaptersPart2 } from './chaptersPart2';
import { chaptersPart3 } from './chaptersPart3';
import { chaptersPart4 } from './chaptersPart4';
import { PYQ_BANK_PART1 } from './pyqBankPart1';
import { PYQ_BANK_PART2 } from './pyqBankPart2';
import { PHYSICS_CHAPTERS, PHYSICS_UNITS } from './physicsChapters';
import { CHEMISTRY_CHAPTERS, CHEMISTRY_UNITS } from './chemistryChapters';
import {
  ENGLISH_CHAPTERS,
  ENGLISH_UNITS,
  HINDI_CHAPTERS,
  HINDI_UNITS,
} from './hindiEnglishChapters';

export const UNITS: UnitInfo[] = [
  {
    id: 'unit-6',
    roman: 'इकाई VI',
    titleHindi: 'जनन',
    titleEnglish: 'Reproduction',
    bsebWeightage: '14 अंक',
    chapterIds: [1, 2, 3, 4],
  },
  {
    id: 'unit-7',
    roman: 'इकाई VII',
    titleHindi: 'आनुवंशिकी तथा विकास',
    titleEnglish: 'Genetics & Evolution',
    bsebWeightage: '18 अंक',
    chapterIds: [5, 6, 7],
  },
  {
    id: 'unit-8',
    roman: 'इकाई VIII',
    titleHindi: 'मानव कल्याण में जीव विज्ञान',
    titleEnglish: 'Biology in Human Welfare',
    bsebWeightage: '14 अंक',
    chapterIds: [8, 9, 10],
  },
  {
    id: 'unit-9',
    roman: 'इकाई IX',
    titleHindi: 'जैव प्रौद्योगिकी',
    titleEnglish: 'Biotechnology',
    bsebWeightage: '10 अंक',
    chapterIds: [11, 12],
  },
  {
    id: 'unit-10',
    roman: 'इकाई X',
    titleHindi: 'पारिस्थितिकी',
    titleEnglish: 'Ecology',
    bsebWeightage: '14 अंक',
    chapterIds: [13, 14, 15, 16],
  },
];

const MERGED_PYQ_BANKS = {
  ...PYQ_BANK_PART1,
  ...PYQ_BANK_PART2,
};

const RAW_CHAPTERS: ChapterData[] = [
  ...chaptersPart1,
  ...chaptersPart2,
  ...chaptersPart3,
  ...chaptersPart4,
];

export const ALL_CHAPTERS: ChapterData[] = RAW_CHAPTERS.map((chapter) => {
  const bank = MERGED_PYQ_BANKS[chapter.id];
  if (!bank) return chapter;
  return {
    ...chapter,
    mcqs: bank.mcqs,
    shortQuestions: bank.shortQuestions,
    longQuestions: bank.longQuestions,
  };
});

export function getChapterById(id: number): ChapterData {
  return ALL_CHAPTERS.find((c) => c.id === id) ?? ALL_CHAPTERS[0];
}

export const SUBJECTS: SubjectConfig[] = [
  {
    id: 'biology',
    nameHindi: 'जीव विज्ञान',
    nameEnglish: 'Biology',
    shortCode: 'Bio',
    totalMarksLabel: 'इकाई VI से X · कुल 70 अंक सिद्धांत',
    subtitleHindi: 'सभी 16 NCERT अध्याय',
    units: UNITS,
    chapters: ALL_CHAPTERS,
  },
  {
    id: 'physics',
    nameHindi: 'भौतिकी',
    nameEnglish: 'Physics',
    shortCode: 'Phy',
    totalMarksLabel: 'इकाई I से IX · कुल 70 अंक सिद्धांत',
    subtitleHindi: 'सभी 15 NCERT अध्याय',
    units: PHYSICS_UNITS,
    chapters: PHYSICS_CHAPTERS,
  },
  {
    id: 'chemistry',
    nameHindi: 'रसायन विज्ञान',
    nameEnglish: 'Chemistry',
    shortCode: 'Chem',
    totalMarksLabel: 'भौतिक, अकार्बनिक, कार्बनिक · 70 अंक',
    subtitleHindi: 'सभी 16 NCERT अध्याय',
    units: CHEMISTRY_UNITS,
    chapters: CHEMISTRY_CHAPTERS,
  },
  {
    id: 'hindi',
    nameHindi: 'हिंदी',
    nameEnglish: 'Hindi',
    shortCode: 'Hin',
    totalMarksLabel: 'दिगंत भाग-2 + व्याकरण · कुल 100 अंक',
    subtitleHindi: 'गद्य, काव्य एवं व्याकरण (8 मॉड्यूल)',
    units: HINDI_UNITS,
    chapters: HINDI_CHAPTERS,
  },
  {
    id: 'english',
    nameHindi: 'अंग्रेजी',
    nameEnglish: 'English',
    shortCode: 'Eng',
    totalMarksLabel: 'Rainbow Part-II + Grammar · 100 Marks',
    subtitleHindi: 'Prose, Poetry & Grammar (6 Modules)',
    units: ENGLISH_UNITS,
    chapters: ENGLISH_CHAPTERS,
  },
];

export function getSubjectById(id: SubjectId): SubjectConfig {
  return SUBJECTS.find((s) => s.id === id) ?? SUBJECTS[0];
}

export function getChapterBySubjectAndId(
  subjectId: SubjectId,
  chapterId: number
): ChapterData {
  const subject = getSubjectById(subjectId);
  return subject.chapters.find((c) => c.id === chapterId) ?? subject.chapters[0];
}
