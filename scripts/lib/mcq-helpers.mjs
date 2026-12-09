/**
 * Shared deterministic MCQ construction & formatting utilities for BSEB Class 12 Question Bank.
 * Produces clean HTML math/vectors (no raw LaTeX backslashes) and evenly distributed answer indices.
 */

export const vec = (s) => `<span class="math-vec">${s}</span>`;
export const sup = (s) => `<sup>${s}</sup>`;
export const sub = (s) => `<sub>${s}</sub>`;

/** Deterministic 32-bit FNV-1a hash for reproducible option ordering & IDs */
export function hashStr(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/** Sanitize any stray raw LaTeX backslashes into clean HTML/Unicode */
export function sanitizeMathHtml(text) {
  if (typeof text !== 'string') return '';
  let s = text;
  s = s.replace(/\\vec\{([^}]+)\}/g, '<span class="math-vec">$1</span>');
  s = s.replace(/\\hat\{([^}]+)\}/g, '$1̂');
  s = s.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)');
  s = s.replace(/\\sqrt\{([^}]+)\}/g, '√($1)');
  s = s.replace(/\\times\b/g, '×');
  s = s.replace(/\\cdot\b/g, '·');
  s = s.replace(/\\pm\b/g, '±');
  s = s.replace(/\\le\b|\\leq\b/g, '≤');
  s = s.replace(/\\ge\b|\\geq\b/g, '≥');
  s = s.replace(/\\neq\b|\\ne\b/g, '≠');
  s = s.replace(/\\approx\b/g, '≈');
  s = s.replace(/\\propto\b/g, '∝');
  s = s.replace(/\\infty\b/g, '∞');
  s = s.replace(/\\rightarrow\b|\\to\b/g, '→');
  s = s.replace(/\\leftrightarrow\b/g, '↔');
  s = s.replace(/\\Rightarrow\b/g, '⇒');
  s = s.replace(/\\alpha\b/g, 'α');
  s = s.replace(/\\beta\b/g, 'β');
  s = s.replace(/\\gamma\b/g, 'γ');
  s = s.replace(/\\delta\b/g, 'δ');
  s = s.replace(/\\Delta\b/g, 'Δ');
  s = s.replace(/\\epsilon\b|\\varepsilon\b/g, 'ε');
  s = s.replace(/\\theta\b/g, 'θ');
  s = s.replace(/\\lambda\b/g, 'λ');
  s = s.replace(/\\mu\b/g, 'μ');
  s = s.replace(/\\nu\b/g, 'ν');
  s = s.replace(/\\pi\b/g, 'π');
  s = s.replace(/\\rho\b/g, 'ρ');
  s = s.replace(/\\sigma\b/g, 'σ');
  s = s.replace(/\\tau\b/g, 'τ');
  s = s.replace(/\\phi\b|\\varphi\b/g, 'φ');
  s = s.replace(/\\Phi\b/g, 'Φ');
  s = s.replace(/\\omega\b/g, 'ω');
  s = s.replace(/\\Omega\b/g, 'Ω');
  s = s.replace(/\\eta\b/g, 'η');
  s = s.replace(/\\chi\b/g, 'χ');
  s = s.replace(/\\psi\b/g, 'ψ');
  s = s.replace(/\\int\b/g, '∫');
  s = s.replace(/\\oint\b/g, '∮');
  s = s.replace(/\\sum\b/g, '∑');
  s = s.replace(/\\partial\b/g, '∂');
  s = s.replace(/\\circ\b/g, '∘');
  s = s.replace(/\\in\b/g, '∈');
  s = s.replace(/\\notin\b/g, '∉');
  s = s.replace(/\\subset\b/g, '⊂');
  s = s.replace(/\\cup\b/g, '∪');
  s = s.replace(/\\cap\b/g, '∩');
  s = s.replace(/\\forall\b/g, '∀');
  s = s.replace(/\\exists\b/g, '∃');
  s = s.replace(/\\degree\b/g, '°');
  s = s.replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>');
  s = s.replace(/_\{([^}]+)\}/g, '<sub>$1</sub>');
  s = s.replace(/\$([^$]+)\$/g, '$1');
  return s.replace(/\s+/g, ' ').trim();
}

export function layerToMeta(layer) {
  const l = Math.max(1, Math.min(4, Number(layer) || 2));
  const map = {
    1: { layer: 1, level: 'L1', difficulty: 'easy', source: 'ncert' },
    2: { layer: 2, level: 'L2', difficulty: 'ncert', source: 'ncert' },
    3: { layer: 3, level: 'L3', difficulty: 'vvi', source: 'vvi' },
    4: { layer: 4, level: 'L4', difficulty: 'hard', source: 'board' }
  };
  return map[l];
}

export function buildMcq({
  ch,
  subTopicId,
  layer = 2,
  year,
  qHi,
  qEn,
  correctHi,
  correctEn,
  wrongHi,
  wrongEn,
  expHi,
  expEn
}) {
  const cleanQHi = sanitizeMathHtml(qHi || qEn);
  const cleanQEn = sanitizeMathHtml(qEn || qHi);
  const cHi = sanitizeMathHtml(String(correctHi));
  const cEn = sanitizeMathHtml(String(correctEn ?? correctHi));
  const wHi = (wrongHi || []).slice(0, 3).map((x) => sanitizeMathHtml(String(x)));
  const wEn = (wrongEn || wrongHi || []).slice(0, 3).map((x) => sanitizeMathHtml(String(x)));

  const pairs = [{ hi: cHi, en: cEn, isCorrect: true }];
  const seen = new Set([cEn.toLowerCase()]);
  for (let i = 0; i < 3; i++) {
    let wh = wHi[i] ?? `विकल्प ${i + 2}`;
    let we = wEn[i] ?? wh;
    if (seen.has(we.toLowerCase())) {
      we = `${we} (${i + 2})`;
      wh = `${wh} (${i + 2})`;
    }
    seen.add(we.toLowerCase());
    pairs.push({ hi: wh, en: we, isCorrect: false });
  }

  let seed = hashStr(`${ch}|${subTopicId}|${cleanQEn}`);
  for (let i = pairs.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = pairs[i];
    pairs[i] = pairs[j];
    pairs[j] = tmp;
  }

  const correctIndex = pairs.findIndex((p) => p.isCorrect);
  const meta = layerToMeta(layer);

  return {
    chapterId: Number(ch),
    subTopicId,
    layer: meta.layer,
    level: meta.level,
    difficulty: meta.difficulty,
    source: meta.source,
    ...(year ? { year } : {}),
    question: cleanQHi,
    questionEn: cleanQEn,
    options: pairs.map((p) => p.hi),
    optionsEn: pairs.map((p) => p.en),
    correctIndex,
    explanation: sanitizeMathHtml(expHi || expEn || ''),
    explanationEn: sanitizeMathHtml(expEn || expHi || '')
  };
}

export function buildAR({ ch, subTopicId, aHi, aEn, rHi, rEn, answerIdx = 0, expHi, expEn }) {
  const optsHi = [
    'कथन (A) और कारण (R) दोनों सत्य हैं तथा (R), (A) की सही व्याख्या है',
    'कथन (A) और कारण (R) दोनों सत्य हैं, पर (R), (A) की सही व्याख्या नहीं है',
    'कथन (A) सत्य है, लेकिन कारण (R) असत्य है',
    'कथन (A) असत्य है, लेकिन कारण (R) सत्य है'
  ];
  const optsEn = [
    'Both Assertion (A) and Reason (R) are true, and (R) is the correct explanation of (A)',
    'Both Assertion (A) and Reason (R) are true, but (R) is NOT the correct explanation of (A)',
    'Assertion (A) is true, but Reason (R) is false',
    'Assertion (A) is false, but Reason (R) is true'
  ];
  const meta = layerToMeta(4);
  return {
    chapterId: Number(ch),
    subTopicId,
    layer: meta.layer,
    level: meta.level,
    difficulty: meta.difficulty,
    source: 'board',
    question: sanitizeMathHtml(`कथन (A): ${aHi} | कारण (R): ${rHi}`),
    questionEn: sanitizeMathHtml(`Assertion (A): ${aEn} | Reason (R): ${rEn}`),
    options: optsHi,
    optionsEn: optsEn,
    correctIndex: Math.max(0, Math.min(3, answerIdx)),
    explanation: sanitizeMathHtml(expHi || expEn || ''),
    explanationEn: sanitizeMathHtml(expEn || expHi || '')
  };
}

export function fmt(n, digits = 2) {
  if (!Number.isFinite(n)) return '0';
  return String(Number(n.toFixed(digits)));
}

export function numDistractors(val, unit = '', mults = [0.5, 2, 4], digits = 2) {
  const exact = fmt(val, digits);
  const res = [];
  const used = new Set([exact]);
  const candidates = [
    ...mults.map((m) => val * m),
    val + 1,
    val + 2,
    Math.abs(val - 1),
    val + 5,
    val * 3,
    val / 3,
    val + 10
  ];
  for (const c of candidates) {
    if (res.length >= 3) break;
    if (!Number.isFinite(c)) continue;
    const f = fmt(c, digits);
    if (!used.has(f)) {
      used.add(f);
      res.push(unit ? `${f} ${unit}` : f);
    }
  }
  while (res.length < 3) {
    const f = fmt(val + res.length + 7, digits);
    res.push(unit ? `${f} ${unit}` : f);
  }
  return res;
}
