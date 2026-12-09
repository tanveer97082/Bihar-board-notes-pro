export interface NcertSubTopic {
  id: string;
  code: string;
  titleEn: string;
  titleHi: string;
}

export interface NcertTopic {
  id: string;
  code: string;
  titleEn: string;
  titleHi: string;
  subTopics?: NcertSubTopic[];
}

export type TopicTaxonomyMap = Record<string, Record<string, NcertTopic[]>>;

export interface ChapterLikeForTopics {
  id: number;
  titleHindi?: string;
  titleEnglish?: string;
  ncertTopics?: NcertTopic[];
  keyPointGroups?: Array<{ heading: string; points: string[] }>;
  keyPointGroupsEn?: Array<{ heading: string; points: string[] }>;
}

export interface UnitLikeForCounts {
  id: string;
  chapterIds: number[];
}

export interface SelectedTopicBadge {
  id: string;
  kind: 'topic' | 'subtopic';
  code: string;
  label: string;
  chapterId: number;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'into', 'that', 'this', 'their', 'about',
  'between', 'based', 'basic', 'part', 'unit', 'chapter', 'ncert', 'bseb', 'class',
  'एवं', 'और', 'के', 'का', 'की', 'में', 'पर', 'से', 'को', 'द्वारा', 'एक', 'तथा', 'व',
]);

export function getChapterNcertTopics(
  taxonomy: TopicTaxonomyMap | null | undefined,
  subjectId: string,
  chapterId: number,
  chapterObj?: ChapterLikeForTopics | null,
): NcertTopic[] {
  if (chapterObj && Array.isArray(chapterObj.ncertTopics) && chapterObj.ncertTopics.length > 0) {
    return chapterObj.ncertTopics;
  }
  const fromMap = taxonomy?.[subjectId]?.[String(chapterId)];
  if (Array.isArray(fromMap) && fromMap.length > 0) {
    return fromMap;
  }
  if (chapterObj) {
    const groups = chapterObj.keyPointGroupsEn?.length
      ? chapterObj.keyPointGroupsEn
      : chapterObj.keyPointGroups || [];
    if (groups.length > 0) {
      return groups.slice(0, 6).map((g, idx) => ({
        id: `${subjectId}-${chapterId}-t${idx + 1}`,
        code: `${chapterId}.${idx + 1}`,
        titleEn: g.heading,
        titleHi: chapterObj.keyPointGroups?.[idx]?.heading || g.heading,
        subTopics: [],
      }));
    }
  }
  return [];
}

function tokenizeTopicText(raw: string): string[] {
  return String(raw || '')
    .toLowerCase()
    .replace(/[()[\]{}.,;:!?—–\-/'"+=<>•·|]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

export interface ChapterTopicKeywordBucket {
  chapterId: number;
  keywords: string[];
  phrases: string[];
}

export function buildSelectedTopicBuckets(
  taxonomy: TopicTaxonomyMap | null | undefined,
  subjectId: string,
  selectedTopicIds: Iterable<string>,
  selectedSubTopicIds: Iterable<string>,
): Map<number, ChapterTopicKeywordBucket> {
  const topicSet = new Set(selectedTopicIds);
  const subSet = new Set(selectedSubTopicIds);
  const buckets = new Map<number, ChapterTopicKeywordBucket>();
  if (topicSet.size === 0 && subSet.size === 0) return buckets;

  const subMap = taxonomy?.[subjectId] || {};
  Object.entries(subMap).forEach(([chKey, topics]) => {
    const chId = Number(chKey);
    const kws = new Set<string>();
    const phrases: string[] = [];

    (topics || []).forEach((t) => {
      const topicSelected = topicSet.has(t.id);
      const subs = t.subTopics || [];
      const selectedSubs = subs.filter((s) => subSet.has(s.id));

      if (selectedSubs.length > 0) {
        // Sub-topics take priority for sharper focus, plus parent topic keywords
        selectedSubs.forEach((s) => {
          if (s.titleEn) phrases.push(s.titleEn.toLowerCase());
          if (s.titleHi) phrases.push(s.titleHi.toLowerCase());
          tokenizeTopicText(`${s.titleEn} ${s.titleHi}`).forEach((w) => kws.add(w));
        });
        tokenizeTopicText(`${t.titleEn} ${t.titleHi}`).forEach((w) => kws.add(w));
      } else if (topicSelected) {
        if (t.titleEn) phrases.push(t.titleEn.toLowerCase());
        if (t.titleHi) phrases.push(t.titleHi.toLowerCase());
        tokenizeTopicText(`${t.titleEn} ${t.titleHi}`).forEach((w) => kws.add(w));
        subs.forEach((s) => {
          tokenizeTopicText(`${s.titleEn} ${s.titleHi}`).forEach((w) => kws.add(w));
        });
      }
    });

    if (kws.size > 0 || phrases.length > 0) {
      buckets.set(chId, {
        chapterId: chId,
        keywords: Array.from(kws),
        phrases,
      });
    }
  });

  return buckets;
}

export function scoreTextForChapterTopics(
  text: string,
  chapterId: number | undefined,
  buckets: Map<number, ChapterTopicKeywordBucket>,
): number {
  if (buckets.size === 0) return 1;
  const hay = String(text || '').toLowerCase();
  if (!hay) return 0;

  const targetBuckets: ChapterTopicKeywordBucket[] = [];
  if (chapterId !== undefined && buckets.has(chapterId)) {
    targetBuckets.push(buckets.get(chapterId)!);
  } else if (chapterId === undefined) {
    buckets.forEach((b) => targetBuckets.push(b));
  } else {
    // Chapter has no topic restriction selected (meaning the entire chapter is allowed if chapter itself is selected)
    return 1;
  }

  let best = 0;
  for (const b of targetBuckets) {
    let score = 0;
    for (const ph of b.phrases) {
      if (ph.length >= 4 && hay.includes(ph)) score += 6;
    }
    for (const kw of b.keywords) {
      if (hay.includes(kw)) score += kw.length >= 6 ? 2 : 1;
    }
    if (score > best) best = score;
  }
  return best;
}

export function filterItemsByTopicScope<T>(
  items: T[],
  getText: (item: T) => string,
  getChapterId: (item: T) => number | undefined,
  taxonomy: TopicTaxonomyMap | null | undefined,
  subjectId: string,
  selectedTopicIds: Iterable<string>,
  selectedSubTopicIds: Iterable<string>,
  minFallback = 0,
): T[] {
  const buckets = buildSelectedTopicBuckets(taxonomy, subjectId, selectedTopicIds, selectedSubTopicIds);
  if (buckets.size === 0) return items;

  const scored = items.map((item, idx) => ({
    item,
    idx,
    score: scoreTextForChapterTopics(getText(item), getChapterId(item), buckets),
  }));

  const matched = scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score || a.idx - b.idx);
  if (matched.length > 0 && matched.length >= minFallback) {
    return matched.map((m) => m.item);
  }
  if (matched.length > 0 && minFallback > 0) {
    const rest = scored.filter((s) => s.score === 0).slice(0, Math.max(0, minFallback - matched.length));
    return [...matched, ...rest].map((m) => m.item);
  }
  return minFallback > 0 ? items.slice(0, minFallback) : items;
}

export function prioritizeItemsByTopicScope<T>(
  items: T[],
  getText: (item: T) => string,
  getChapterId: (item: T) => number | undefined,
  taxonomy: TopicTaxonomyMap | null | undefined,
  subjectId: string,
  selectedTopicIds: Iterable<string>,
  selectedSubTopicIds: Iterable<string>,
): { matched: T[]; others: T[] } {
  const buckets = buildSelectedTopicBuckets(taxonomy, subjectId, selectedTopicIds, selectedSubTopicIds);
  if (buckets.size === 0) return { matched: items, others: [] };

  const matchedScored: Array<{ item: T; score: number }> = [];
  const others: T[] = [];

  items.forEach((item) => {
    const score = scoreTextForChapterTopics(getText(item), getChapterId(item), buckets);
    if (score > 0) matchedScored.push({ item, score });
    else others.push(item);
  });

  matchedScored.sort((a, b) => b.score - a.score);
  return {
    matched: matchedScored.map((m) => m.item),
    others,
  };
}

export function getSelectedTopicBadges(
  taxonomy: TopicTaxonomyMap | null | undefined,
  subjectId: string,
  selectedTopicIds: Iterable<string>,
  selectedSubTopicIds: Iterable<string>,
  useEn: boolean,
): SelectedTopicBadge[] {
  const topicSet = new Set(selectedTopicIds);
  const subSet = new Set(selectedSubTopicIds);
  if (topicSet.size === 0 && subSet.size === 0) return [];

  const subMap = taxonomy?.[subjectId] || {};
  const badges: SelectedTopicBadge[] = [];

  Object.entries(subMap)
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .forEach(([chKey, topics]) => {
      const chId = Number(chKey);
      (topics || []).forEach((t) => {
        const subs = t.subTopics || [];
        const pickedSubs = subs.filter((s) => subSet.has(s.id));
        if (pickedSubs.length > 0 && pickedSubs.length < subs.length) {
          pickedSubs.forEach((s) => {
            badges.push({
              id: s.id,
              kind: 'subtopic',
              code: s.code,
              label: `${s.code} ${useEn ? s.titleEn : s.titleHi || s.titleEn}`,
              chapterId: chId,
            });
          });
        } else if (topicSet.has(t.id) || (subs.length > 0 && pickedSubs.length === subs.length)) {
          badges.push({
            id: t.id,
            kind: 'topic',
            code: t.code,
            label: `${t.code} ${useEn ? t.titleEn : t.titleHi || t.titleEn}`,
            chapterId: chId,
          });
        }
      });
    });

  return badges;
}

export function countSelectedHierarchy(
  units: UnitLikeForCounts[],
  selectedChapterIds: Iterable<number>,
  selectedTopicIds: Iterable<string>,
  selectedSubTopicIds: Iterable<string>,
): { unitsCount: number; chaptersCount: number; topicsCount: number; subTopicsCount: number } {
  const chSet = new Set(selectedChapterIds);
  const tSet = new Set(selectedTopicIds);
  const sSet = new Set(selectedSubTopicIds);
  let unitsCount = 0;
  units.forEach((u) => {
    if (u.chapterIds.some((cid) => chSet.has(cid))) unitsCount++;
  });
  return {
    unitsCount,
    chaptersCount: chSet.size,
    topicsCount: tSet.size,
    subTopicsCount: sSet.size,
  };
}

export interface ResolvedNcertSubTopic {
  id: string;
  code: string;
  parentCode: string;
  titleEn: string;
  titleHi: string;
  label: string;
  chapterId: number;
  subjectId: string;
}

/**
 * Returns every official NCERT Sub-Topic (falling back to numbered parent Topics
 * if a topic has no nested subTopics) for a chapter, strictly ordered by NCERT code.
 */
export function getFlatNcertSubTopics(
  taxonomy: TopicTaxonomyMap | null | undefined,
  subjectId: string,
  chapterId: number,
  useEn: boolean,
  chapterObj?: ChapterLikeForTopics | null,
): ResolvedNcertSubTopic[] {
  const topics = getChapterNcertTopics(taxonomy, subjectId, chapterId, chapterObj);
  const out: ResolvedNcertSubTopic[] = [];
  topics.forEach((t) => {
    const subs = Array.isArray(t.subTopics) ? t.subTopics : [];
    if (subs.length > 0) {
      subs.forEach((st) => {
        const display = useEn ? st.titleEn : st.titleHi || st.titleEn;
        out.push({
          id: st.id,
          code: st.code,
          parentCode: t.code,
          titleEn: st.titleEn,
          titleHi: st.titleHi,
          label: `${st.code} ${display}`,
          chapterId,
          subjectId,
        });
      });
    } else {
      const display = useEn ? t.titleEn : t.titleHi || t.titleEn;
      out.push({
        id: t.id,
        code: t.code,
        parentCode: t.code,
        titleEn: t.titleEn,
        titleHi: t.titleHi,
        label: `${t.code} ${display}`,
        chapterId,
        subjectId,
      });
    }
  });
  return out;
}

/**
 * Matches any MCQ, 2M, or 5M question (or flashcard/note text) to its exact official
 * NCERT Sub-Topic within the given subject & chapter.
 */
export function matchExactNcertSubTopic(
  taxonomy: TopicTaxonomyMap | null | undefined,
  subjectId: string,
  chapterId: number,
  questionText: string,
  useEn: boolean,
  chapterObj?: ChapterLikeForTopics | null,
): ResolvedNcertSubTopic | null {
  const candidates = getFlatNcertSubTopics(taxonomy, subjectId, chapterId, useEn, chapterObj);
  if (candidates.length === 0) return null;

  const hay = String(questionText || '').toLowerCase();
  if (!hay.trim()) return candidates[0];

  const parentTopics = getChapterNcertTopics(taxonomy, subjectId, chapterId, chapterObj);
  const parentTextByCode = new Map<string, string>();
  parentTopics.forEach((t) => parentTextByCode.set(t.code, `${t.titleEn} ${t.titleHi}`.toLowerCase()));

  let best = candidates[0];
  let bestScore = -1;

  for (const cand of candidates) {
    let score = 0;
    const subTokens = tokenizeTopicText(`${cand.titleEn} ${cand.titleHi}`);
    const parentTokens = tokenizeTopicText(parentTextByCode.get(cand.parentCode) || '');
    for (const w of subTokens) {
      if (hay.includes(w)) score += w.length >= 6 ? 4 : 2;
    }
    for (const pw of parentTokens) {
      if (hay.includes(pw)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = cand;
    }
  }
  return best;
}

