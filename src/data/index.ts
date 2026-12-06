import { ChapterData, UnitInfo } from '../types/biology';
import { chaptersPart1 } from './chaptersPart1';
import { chaptersPart2 } from './chaptersPart2';
import { chaptersPart3 } from './chaptersPart3';
import { chaptersPart4 } from './chaptersPart4';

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

export const ALL_CHAPTERS: ChapterData[] = [
  ...chaptersPart1,
  ...chaptersPart2,
  ...chaptersPart3,
  ...chaptersPart4,
];

export function getChapterById(id: number): ChapterData {
  return ALL_CHAPTERS.find((c) => c.id === id) ?? ALL_CHAPTERS[0];
}
