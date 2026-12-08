export interface BsebChoiceEvaluation {
  attemptedIndices: number[];
  countedSet: Set<number>;
  ignoredSet: Set<number>;
  rankByIndex: Record<number, number>;
  attemptedCount: number;
  countedCount: number;
  excessCount: number;
}

/**
 * Evaluates official Bihar Board (BSEB) 50% choice rule:
 * Students may mark extra questions on an OMR sheet, but ONLY the first N attempted
 * answers in question-number order (Q1 -> Q70/Q100) are evaluated by the OMR scanner;
 * any extra answers beyond the cap are ignored.
 */
export function evaluateBsebChoiceRule(
  answeredMap: Record<number, unknown>,
  choiceCap: number,
): BsebChoiceEvaluation {
  const attemptedIndices = Object.keys(answeredMap || {})
    .map((k) => Number(k))
    .filter((n) => Number.isFinite(n) && answeredMap[n] !== undefined && answeredMap[n] !== null)
    .sort((a, b) => a - b);

  const countedSet = new Set<number>();
  const ignoredSet = new Set<number>();
  const rankByIndex: Record<number, number> = {};

  attemptedIndices.forEach((qIdx, pos) => {
    rankByIndex[qIdx] = pos + 1;
    if (pos < choiceCap) {
      countedSet.add(qIdx);
    } else {
      ignoredSet.add(qIdx);
    }
  });

  return {
    attemptedIndices,
    countedSet,
    ignoredSet,
    rankByIndex,
    attemptedCount: attemptedIndices.length,
    countedCount: countedSet.size,
    excessCount: ignoredSet.size,
  };
}

// ==================== SPACED REPETITION (1d / 3d / 7d) & DAILY TARGET ====================
export interface SpacedCardRecord {
  status: 'known' | 'revise';
  count: number;
  updatedAt: number;
  intervalDays?: number;
  nextReviewAt?: number;
  subjectId?: string;
  chapterId?: number;
  front?: string;
  back?: string;
  tag?: string;
  topic?: string;
}

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function getLocalDateKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function scheduleSpacedCard(
  prev: SpacedCardRecord | undefined,
  outcome: 'known' | 'revise',
  meta?: {
    subjectId?: string;
    chapterId?: number;
    front?: string;
    back?: string;
    tag?: string;
    topic?: string;
  },
): SpacedCardRecord {
  const now = Date.now();
  const prevInterval = prev?.intervalDays ?? (prev?.status === 'known' ? 1 : 0);
  let nextIntervalDays = 0;
  let nextReviewAt = now;

  if (outcome === 'revise') {
    nextIntervalDays = 1;
    // Immediately due in the "Due Today" queue until the student recalls it cleanly
    nextReviewAt = now;
  } else {
    // 1-day -> 3-day -> 7-day recall progression
    if (prevInterval < 1) nextIntervalDays = 1;
    else if (prevInterval < 3) nextIntervalDays = 3;
    else nextIntervalDays = 7;
    nextReviewAt = now + nextIntervalDays * ONE_DAY_MS;
  }

  return {
    status: outcome,
    count: (prev?.count || 0) + 1,
    updatedAt: now,
    intervalDays: nextIntervalDays,
    nextReviewAt,
    subjectId: meta?.subjectId ?? prev?.subjectId,
    chapterId: meta?.chapterId ?? prev?.chapterId,
    front: meta?.front ?? prev?.front,
    back: meta?.back ?? prev?.back,
    tag: meta?.tag ?? prev?.tag,
    topic: meta?.topic ?? prev?.topic,
  };
}

export function isSpacedCardDue(entry: SpacedCardRecord | undefined, now = Date.now()): boolean {
  if (!entry) return false;
  if (entry.status === 'revise') return true;
  if (typeof entry.nextReviewAt === 'number') {
    return entry.nextReviewAt <= now;
  }
  // Backward compatibility for legacy records without nextReviewAt
  const ageDays = (now - (entry.updatedAt || 0)) / ONE_DAY_MS;
  return ageDays >= 3;
}

export function getNextReviewBadge(entry: SpacedCardRecord | undefined, isEn: boolean): string {
  if (!entry) return isEn ? 'New' : 'नया';
  if (entry.status === 'revise' || isSpacedCardDue(entry)) {
    return isEn ? '⏰ Due Today' : '⏰ आज दोहराएं';
  }
  const days = entry.intervalDays || 1;
  return isEn ? `✓ Next in ${days}d` : `✓ अगला ${days} दिन में`;
}

// ==================== INTERACTIVE NCERT DIAGRAM LABELLING QUIZ ====================
export interface DiagramQuizEntry {
  id: string;
  subjectId: string;
  chapterId: number;
  title: string;
  titleEn?: string;
  caption?: string;
  svgRaw: string;
  curated?: boolean;
}

export interface DiagramPinLabel {
  num: number;
  text: string;
}

export interface MaskedDiagramQuiz {
  maskedSvg: string;
  labels: DiagramPinLabel[];
}

export const CURATED_NCERT_DIAGRAMS: DiagramQuizEntry[] = [
  {
    id: 'cur_bio_embryo_sac',
    subjectId: 'biology',
    chapterId: 2,
    title: 'परिपक्व भ्रूणकोष (7-कोशिकीय, 8-केंद्रकीय)',
    titleEn: 'Mature Embryo Sac (7-Celled, 8-Nucleate)',
    caption: 'NCERT Biology Ch 2 · Fig 2.8(c)',
    curated: true,
    svgRaw: `<svg viewBox="0 0 600 290" xmlns="http://www.w3.org/2000/svg">
      <rect width="600" height="290" fill="#f8fafc" rx="10"/>
      <text x="300" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="#0f4c5c">Mature Embryo Sac (Monosporic 8-Nucleate)</text>
      <ellipse cx="300" cy="155" rx="92" ry="112" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.5"/>
      <!-- Chalazal end: 3 Antipodals -->
      <circle cx="268" cy="76" r="15" fill="#d1fae5" stroke="#047857" stroke-width="1.6"/>
      <circle cx="300" cy="68" r="15" fill="#d1fae5" stroke="#047857" stroke-width="1.6"/>
      <circle cx="332" cy="76" r="15" fill="#d1fae5" stroke="#047857" stroke-width="1.6"/>
      <line x1="348" y1="74" x2="432" y2="62" stroke="#334155" stroke-width="1.3"/>
      <text x="438" y="66" font-size="12" font-weight="600" fill="#0f172a">Antipodal Cells (3)</text>
      <line x1="208" y1="62" x2="250" y2="68" stroke="#334155" stroke-width="1.3"/>
      <text x="72" y="66" font-size="12" font-weight="600" fill="#0f172a">Chalazal End</text>
      <!-- Central cell + 2 Polar nuclei -->
      <circle cx="288" cy="150" r="11" fill="#fde68a" stroke="#b45309" stroke-width="1.6"/>
      <circle cx="312" cy="150" r="11" fill="#fde68a" stroke="#b45309" stroke-width="1.6"/>
      <line x1="326" y1="150" x2="432" y2="142" stroke="#334155" stroke-width="1.3"/>
      <text x="438" y="146" font-size="12" font-weight="600" fill="#0f172a">Polar Nuclei (2)</text>
      <line x1="208" y1="145" x2="242" y2="145" stroke="#334155" stroke-width="1.3"/>
      <text x="72" y="149" font-size="12" font-weight="600" fill="#0f172a">Central Cell</text>
      <!-- Micropylar end: Egg + 2 Synergids + Filiform Apparatus -->
      <circle cx="300" cy="204" r="17" fill="#fecdd3" stroke="#be123c" stroke-width="1.8"/>
      <ellipse cx="268" cy="226" rx="16" ry="20" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1.6"/>
      <ellipse cx="332" cy="226" rx="16" ry="20" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1.6"/>
      <path d="M262,240 L268,254 L274,240 M326,240 L332,254 L338,240" fill="none" stroke="#1e40af" stroke-width="2"/>
      <line x1="318" y1="204" x2="432" y2="196" stroke="#334155" stroke-width="1.3"/>
      <text x="438" y="200" font-size="12" font-weight="600" fill="#0f172a">Egg Cell (Female Gamete)</text>
      <line x1="348" y1="228" x2="432" y2="236" stroke="#334155" stroke-width="1.3"/>
      <text x="438" y="240" font-size="12" font-weight="600" fill="#0f172a">Synergids (2)</text>
      <line x1="262" y1="250" x2="180" y2="252" stroke="#334155" stroke-width="1.3"/>
      <text x="44" y="256" font-size="12" font-weight="600" fill="#0f172a">Filiform Apparatus</text>
      <line x1="208" y1="215" x2="250" y2="220" stroke="#334155" stroke-width="1.3"/>
      <text x="64" y="218" font-size="12" font-weight="600" fill="#0f172a">Micropylar End</text>
    </svg>`,
  },
  {
    id: 'cur_bio_sperm',
    subjectId: 'biology',
    chapterId: 3,
    title: 'मानव शुक्राणु की संरचना (Human Sperm)',
    titleEn: 'Structure of a Human Sperm',
    caption: 'NCERT Biology Ch 3 · Fig 3.6',
    curated: true,
    svgRaw: `<svg viewBox="0 0 600 240" xmlns="http://www.w3.org/2000/svg">
      <rect width="600" height="240" fill="#f8fafc" rx="10"/>
      <text x="300" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="#0f4c5c">Structure of Human Sperm</text>
      <!-- Head + Acrosome + Nucleus -->
      <path d="M90,120 C90,94 142,88 175,104 L175,136 C142,152 90,146 90,120 Z" fill="#fef3c7" stroke="#0f766e" stroke-width="2.2"/>
      <path d="M90,120 C90,104 108,96 122,98 L122,142 C108,144 90,136 90,120 Z" fill="#fda4af" stroke="#be123c" stroke-width="1.8"/>
      <ellipse cx="148" cy="120" rx="22" ry="15" fill="#93c5fd" stroke="#1d4ed8" stroke-width="1.6"/>
      <!-- Neck -->
      <rect x="175" y="109" width="22" height="22" fill="#e2e8f0" stroke="#475569" stroke-width="1.6"/>
      <!-- Middle piece + Mitochondria -->
      <rect x="197" y="105" width="96" height="30" rx="6" fill="#dcfce7" stroke="#15803d" stroke-width="1.8"/>
      <path d="M206,108 Q216,120 206,132 Q226,120 236,108 Q246,120 236,132 Q256,120 266,108 Q276,120 266,132" fill="none" stroke="#15803d" stroke-width="2.2"/>
      <!-- Tail -->
      <path d="M293,120 Q360,96 420,122 T545,118" fill="none" stroke="#0f766e" stroke-width="4" stroke-linecap="round"/>
      <!-- Callouts -->
      <line x1="104" y1="98" x2="88" y2="62" stroke="#334155" stroke-width="1.3"/>
      <text x="26" y="56" font-size="12" font-weight="600" fill="#0f172a">Acrosome (Enzymes)</text>
      <line x1="148" y1="104" x2="178" y2="62" stroke="#334155" stroke-width="1.3"/>
      <text x="150" y="56" font-size="12" font-weight="600" fill="#0f172a">Haploid Nucleus</text>
      <line x1="186" y1="133" x2="165" y2="184" stroke="#334155" stroke-width="1.3"/>
      <text x="108" y="200" font-size="12" font-weight="600" fill="#0f172a">Neck (Centriole)</text>
      <line x1="245" y1="104" x2="295" y2="62" stroke="#334155" stroke-width="1.3"/>
      <text x="278" y="56" font-size="12" font-weight="600" fill="#0f172a">Middle Piece (Mitochondria)</text>
      <line x1="245" y1="136" x2="280" y2="186" stroke="#334155" stroke-width="1.3"/>
      <text x="242" y="202" font-size="12" font-weight="600" fill="#0f172a">Energy for Motility</text>
      <line x1="440" y1="118" x2="465" y2="176" stroke="#334155" stroke-width="1.3"/>
      <text x="430" y="194" font-size="12" font-weight="600" fill="#0f172a">Tail (Flagellum)</text>
    </svg>`,
  },
  {
    id: 'cur_bio_dna_fork',
    subjectId: 'biology',
    chapterId: 6,
    title: 'DNA प्रतिकृति द्विशाख (DNA Replication Fork)',
    titleEn: 'DNA Replication Fork (Leading & Lagging Strand)',
    caption: 'NCERT Biology Ch 6 · Fig 6.8',
    curated: true,
    svgRaw: `<svg viewBox="0 0 600 265" xmlns="http://www.w3.org/2000/svg">
      <rect width="600" height="265" fill="#f8fafc" rx="10"/>
      <text x="300" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="#0f4c5c">DNA Replication Fork (5' → 3' Polymerisation)</text>
      <!-- Parent double helix stem -->
      <path d="M286,44 L286,115 L175,225" fill="none" stroke="#1d4ed8" stroke-width="4"/>
      <path d="M314,44 L314,115 L425,225" fill="none" stroke="#1d4ed8" stroke-width="4"/>
      <!-- Helicase at fork -->
      <polygon points="300,104 282,128 318,128" fill="#fde047" stroke="#a16207" stroke-width="1.8"/>
      <!-- Leading strand (continuous) -->
      <path d="M276,125 L196,205" fill="none" stroke="#dc2626" stroke-width="3.2" stroke-dasharray="none"/>
      <!-- Lagging strand (Okazaki fragments) -->
      <path d="M324,132 L348,156 M358,166 L382,190 M392,200 L414,222" fill="none" stroke="#dc2626" stroke-width="3.2"/>
      <!-- Labels -->
      <line x1="300" y1="74" x2="418" y2="66" stroke="#334155" stroke-width="1.2"/>
      <text x="424" y="70" font-size="12" font-weight="600" fill="#0f172a">Parental DNA Helix</text>
      <line x1="286" y1="116" x2="185" y2="96" stroke="#334155" stroke-width="1.2"/>
      <text x="38" y="100" font-size="12" font-weight="600" fill="#0f172a">Helicase Enzyme</text>
      <line x1="230" y1="168" x2="145" y2="164" stroke="#334155" stroke-width="1.2"/>
      <text x="18" y="168" font-size="12" font-weight="600" fill="#0f172a">Continuous (Leading)</text>
      <line x1="372" y1="176" x2="440" y2="162" stroke="#334155" stroke-width="1.2"/>
      <text x="444" y="166" font-size="12" font-weight="600" fill="#0f172a">Okazaki Fragments</text>
      <line x1="406" y1="210" x2="444" y2="218" stroke="#334155" stroke-width="1.2"/>
      <text x="448" y="222" font-size="12" font-weight="600" fill="#0f172a">DNA Ligase Joins</text>
      <line x1="196" y1="215" x2="148" y2="235" stroke="#334155" stroke-width="1.2"/>
      <text x="26" y="240" font-size="12" font-weight="600" fill="#0f172a">3' → 5' Template</text>
    </svg>`,
  },
  {
    id: 'cur_phy_pn_junction',
    subjectId: 'physics',
    chapterId: 14,
    title: 'p-n संधि डायोड एवं अवक्षय परत (p-n Junction)',
    titleEn: 'p-n Junction Diode & Depletion Region',
    caption: 'NCERT Physics Ch 14 · Fig 14.11',
    curated: true,
    svgRaw: `<svg viewBox="0 0 600 245" xmlns="http://www.w3.org/2000/svg">
      <rect width="600" height="245" fill="#f8fafc" rx="10"/>
      <text x="300" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="#0f4c5c">p-n Junction Diode &amp; Barrier Potential</text>
      <rect x="85" y="74" width="165" height="96" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>
      <rect x="250" y="74" width="100" height="96" fill="#fef3c7" stroke="#d97706" stroke-width="2" stroke-dasharray="4 3"/>
      <rect x="350" y="74" width="165" height="96" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>
      <line x1="300" y1="68" x2="300" y2="176" stroke="#dc2626" stroke-width="2"/>
      <!-- Labels -->
      <text x="167" y="128" text-anchor="middle" font-size="12" font-weight="600" fill="#1e3a8a">p-Region (Holes)</text>
      <text x="432" y="128" text-anchor="middle" font-size="12" font-weight="600" fill="#14532d">n-Region (Electrons)</text>
      <line x1="300" y1="74" x2="300" y2="52" stroke="#334155" stroke-width="1.3"/>
      <text x="300" y="48" text-anchor="middle" font-size="12" font-weight="600" fill="#b45309">Depletion Layer</text>
      <line x1="275" y1="170" x2="210" y2="208" stroke="#334155" stroke-width="1.3"/>
      <text x="115" y="218" font-size="12" font-weight="600" fill="#0f172a">Immobile Acceptor (-)</text>
      <line x1="325" y1="170" x2="385" y2="208" stroke="#334155" stroke-width="1.3"/>
      <text x="365" y="218" font-size="12" font-weight="600" fill="#0f172a">Immobile Donor (+)</text>
      <line x1="300" y1="172" x2="300" y2="232" stroke="#dc2626" stroke-width="1.2"/>
      <text x="300" y="238" text-anchor="middle" font-size="11.5" font-weight="600" fill="#dc2626">Barrier Field (n → p)</text>
    </svg>`,
  },
  {
    id: 'cur_phy_prism',
    subjectId: 'physics',
    chapterId: 9,
    title: 'प्रिज्म द्वारा प्रकाश का अपवर्तन (Prism Refraction)',
    titleEn: 'Refraction of Light Through a Glass Prism',
    caption: 'NCERT Physics Ch 9 · Fig 9.21',
    curated: true,
    svgRaw: `<svg viewBox="0 0 600 260" xmlns="http://www.w3.org/2000/svg">
      <rect width="600" height="260" fill="#f8fafc" rx="10"/>
      <text x="300" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="#0f4c5c">Refraction Through Prism (δ = i + e − A)</text>
      <polygon points="300,52 190,218 410,218" fill="#e0f2fe" stroke="#0369a1" stroke-width="2.5"/>
      <!-- Incident, refracted, emergent rays -->
      <line x1="95" y1="184" x2="238" y2="146" stroke="#dc2626" stroke-width="2.5"/>
      <line x1="238" y1="146" x2="362" y2="146" stroke="#ea580c" stroke-width="2.5"/>
      <line x1="362" y1="146" x2="505" y2="184" stroke="#dc2626" stroke-width="2.5"/>
      <!-- Extended lines for angle of deviation -->
      <line x1="238" y1="146" x2="352" y2="115" stroke="#64748b" stroke-width="1.4" stroke-dasharray="4 3"/>
      <line x1="362" y1="146" x2="282" y2="124" stroke="#64748b" stroke-width="1.4" stroke-dasharray="4 3"/>
      <!-- Labels -->
      <text x="300" y="46" text-anchor="middle" font-size="12" font-weight="600" fill="#0f172a">Angle of Prism (A)</text>
      <text x="72" y="168" font-size="12" font-weight="600" fill="#dc2626">Incident Ray (i)</text>
      <text x="260" y="168" font-size="12" font-weight="600" fill="#ea580c">Refracted Ray</text>
      <text x="424" y="158" font-size="12" font-weight="600" fill="#dc2626">Emergent Ray (e)</text>
      <text x="300" y="102" text-anchor="middle" font-size="12" font-weight="600" fill="#0f4c5c">Angle of Deviation (δ)</text>
      <text x="300" y="238" text-anchor="middle" font-size="12" font-weight="600" fill="#0369a1">Base of Prism (BC)</text>
    </svg>`,
  },
  {
    id: 'cur_phy_galvanometer',
    subjectId: 'physics',
    chapterId: 4,
    title: 'चल कुंडली गैल्वेनोमीटर (Moving Coil Galvanometer)',
    titleEn: 'Moving Coil Galvanometer (Radial Field)',
    caption: 'NCERT Physics Ch 4 · Fig 4.21',
    curated: true,
    svgRaw: `<svg viewBox="0 0 600 250" xmlns="http://www.w3.org/2000/svg">
      <rect width="600" height="250" fill="#f8fafc" rx="10"/>
      <text x="300" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="#0f4c5c">Moving Coil Galvanometer (τ = NIAB)</text>
      <!-- Concave Poles -->
      <path d="M120,80 L195,80 A55,55 0 0,0 195,180 L120,180 Z" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
      <path d="M480,80 L405,80 A55,55 0 0,1 405,180 L480,180 Z" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
      <!-- Soft iron core + coil -->
      <circle cx="300" cy="130" r="34" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>
      <rect x="258" y="92" width="84" height="76" rx="6" fill="none" stroke="#b45309" stroke-width="3"/>
      <!-- Pointer & Scale -->
      <line x1="300" y1="130" x2="300" y2="54" stroke="#0f766e" stroke-width="2.5"/>
      <path d="M230,62 A85,85 0 0,1 370,62" fill="none" stroke="#0f172a" stroke-width="2"/>
      <!-- Labels -->
      <text x="148" y="135" text-anchor="middle" font-size="12" font-weight="600" fill="#991b1b">Concave N-Pole</text>
      <text x="452" y="135" text-anchor="middle" font-size="12" font-weight="600" fill="#1e40af">Concave S-Pole</text>
      <text x="300" y="46" text-anchor="middle" font-size="12" font-weight="600" fill="#0f766e">Calibrated Scale &amp; Pointer</text>
      <line x1="300" y1="164" x2="300" y2="210" stroke="#334155" stroke-width="1.3"/>
      <text x="300" y="226" text-anchor="middle" font-size="12" font-weight="600" fill="#0f172a">Soft Iron Core (Radial B)</text>
      <line x1="258" y1="162" x2="180" y2="210" stroke="#334155" stroke-width="1.3"/>
      <text x="115" y="226" font-size="12" font-weight="600" fill="#92400e">Copper Coil (N turns)</text>
      <line x1="342" y1="162" x2="420" y2="210" stroke="#334155" stroke-width="1.3"/>
      <text x="392" y="226" font-size="12" font-weight="600" fill="#0f172a">Phosphor-Bronze Spring</text>
    </svg>`,
  },
  {
    id: 'cur_chem_daniell',
    subjectId: 'chemistry',
    chapterId: 3,
    title: 'डेनियल वैद्युत-रासायनिक सेल (Electrochemical Cell)',
    titleEn: 'Daniell Electrochemical Cell (Zn | Zn²⁺ || Cu²⁺ | Cu)',
    caption: 'NCERT Chemistry Ch 3 · Fig 3.1',
    curated: true,
    svgRaw: `<svg viewBox="0 0 600 255" xmlns="http://www.w3.org/2000/svg">
      <rect width="600" height="255" fill="#f8fafc" rx="10"/>
      <text x="300" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="#0f4c5c">Daniell Electrochemical Cell (E°cell = 1.10 V)</text>
      <!-- Left Beaker (Zn) -->
      <rect x="75" y="110" width="155" height="105" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
      <rect x="118" y="75" width="24" height="110" fill="#94a3b8" stroke="#334155" stroke-width="1.8"/>
      <!-- Right Beaker (Cu) -->
      <rect x="370" y="110" width="155" height="105" rx="6" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>
      <rect x="458" y="75" width="24" height="110" fill="#f97316" stroke="#9a3412" stroke-width="1.8"/>
      <!-- Salt Bridge -->
      <path d="M195,155 L195,88 Q300,66 405,88 L405,155" fill="none" stroke="#fbbf24" stroke-width="16" stroke-linecap="round"/>
      <path d="M195,155 L195,88 Q300,66 405,88 L405,155" fill="none" stroke="#b45309" stroke-width="2"/>
      <!-- Wire + Voltmeter -->
      <path d="M130,75 L130,44 L470,44 L470,75" fill="none" stroke="#0f172a" stroke-width="2"/>
      <circle cx="300" cy="44" r="16" fill="#ffffff" stroke="#0f766e" stroke-width="2"/>
      <!-- Labels -->
      <text x="300" y="48" text-anchor="middle" font-size="11" font-weight="700" fill="#0f766e">1.1V</text>
      <text x="300" y="92" text-anchor="middle" font-size="12" font-weight="600" fill="#92400e">Salt Bridge (KCl / KNO3)</text>
      <text x="112" y="66" text-anchor="middle" font-size="12" font-weight="600" fill="#334155">Zinc Anode (-)</text>
      <text x="488" y="66" text-anchor="middle" font-size="12" font-weight="600" fill="#9a3412">Copper Cathode (+)</text>
      <text x="152" y="234" text-anchor="middle" font-size="12" font-weight="600" fill="#0369a1">ZnSO4 (Oxidation)</text>
      <text x="448" y="234" text-anchor="middle" font-size="12" font-weight="600" fill="#1d4ed8">CuSO4 (Reduction)</text>
      <text x="300" y="142" text-anchor="middle" font-size="11.5" font-weight="600" fill="#dc2626">e⁻ Flow: Zn → Cu</text>
    </svg>`,
  },
];

export interface ChapterLikeForTools {
  id: number;
  titleHindi?: string;
  titleEnglish?: string;
  diagram?: { title?: string; titleEn?: string; caption?: string; svgMarkup?: string } | null;
  fullNotesHtml?: string;
  fullNotesHtmlEn?: string;
  definitions?: Array<{ term: string; englishTerm?: string; definition: string }>;
  importantFacts?: string[];
  importantFactsEn?: string[];
  keyPointGroups?: Array<{ heading: string; points: string[] }>;
  keyPointGroupsEn?: Array<{ heading: string; points: string[] }>;
  table?: { title?: string; headers: string[]; rows: string[][] } | null;
  tableEn?: { title?: string; headers: string[]; rows: string[][] } | null;
}

export function extractChapterSvgDiagrams(
  subjectId: string,
  chapters: ChapterLikeForTools[],
  useEn: boolean,
): DiagramQuizEntry[] {
  const out: DiagramQuizEntry[] = [];
  const seenSvgSig = new Set<string>();

  // 1. Add curated high-yield NCERT board diagrams first for Bio / Phy / Chem
  CURATED_NCERT_DIAGRAMS.filter((d) => d.subjectId === subjectId).forEach((d) => {
    out.push(d);
    seenSvgSig.add(d.id);
  });

  // 2. Extract SVG diagrams from chapter.diagram.svgMarkup and inline SVGs inside fullNotesHtml
  chapters.forEach((ch) => {
    const chTitle = (useEn && ch.titleEnglish) || ch.titleHindi || `Ch ${ch.id}`;
    if (ch.diagram && typeof ch.diagram.svgMarkup === 'string' && ch.diagram.svgMarkup.includes('<svg')) {
      const sig = ch.diagram.svgMarkup.slice(0, 120);
      if (!seenSvgSig.has(sig)) {
        seenSvgSig.add(sig);
        out.push({
          id: `ch_${subjectId}_${ch.id}_diag`,
          subjectId,
          chapterId: ch.id,
          title: `Ch ${ch.id}: ${ch.diagram.title || chTitle}`,
          titleEn: `Ch ${ch.id}: ${ch.diagram.titleEn || ch.titleEnglish || ch.diagram.title || chTitle}`,
          caption: ch.diagram.caption || `Ch ${ch.id}`,
          svgRaw: ch.diagram.svgMarkup,
        });
      }
    }

    const htmlSrc = (useEn && ch.fullNotesHtmlEn) || ch.fullNotesHtml || '';
    if (htmlSrc && htmlSrc.includes('<svg')) {
      const svgRegex = /<svg\b[\s\S]*?<\/svg>/gi;
      let match: RegExpExecArray | null;
      let localIdx = 0;
      while ((match = svgRegex.exec(htmlSrc)) !== null && localIdx < 4) {
        const svgStr = match[0];
        const textMatches = svgStr.match(/<text\b[^>]*>[\s\S]*?<\/text>/gi) || [];
        if (textMatches.length < 3) continue;
        const sig = svgStr.slice(0, 120);
        if (seenSvgSig.has(sig)) continue;
        seenSvgSig.add(sig);
        localIdx++;
        // Try reading nearby heading or title text inside the SVG
        const firstTxt = (textMatches[0] || '').replace(/<[^>]+>/g, '').trim();
        const labelTitle = firstTxt.length >= 4 && firstTxt.length <= 68 ? firstTxt : `${chTitle} · Diagram ${localIdx}`;
        out.push({
          id: `ch_${subjectId}_${ch.id}_html_${localIdx}`,
          subjectId,
          chapterId: ch.id,
          title: `Ch ${ch.id}: ${labelTitle}`,
          titleEn: `Ch ${ch.id}: ${labelTitle}`,
          caption: `NCERT Ch ${ch.id}`,
          svgRaw: svgStr,
        });
      }
    }
  });

  return out;
}

/**
 * Masks <text> labels inside any NCERT inline SVG diagram behind numbered interactive pins (1), (2), (3)...
 * Tapping a pin reveals the exact text label!
 */
export function buildMaskedDiagramQuiz(
  svgRaw: string,
  revealedNums: Record<number, boolean>,
): MaskedDiagramQuiz {
  const labels: DiagramPinLabel[] = [];
  if (!svgRaw || typeof DOMParser === 'undefined') {
    return { maskedSvg: svgRaw, labels };
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgRaw, 'image/svg+xml');
    const svgEl = doc.querySelector('svg');
    if (!svgEl) return { maskedSvg: svgRaw, labels };

    // Ensure responsive sizing
    svgEl.setAttribute('style', 'width:100%;height:auto;max-height:340px;display:block;');
    const textNodes = Array.from(svgEl.querySelectorAll('text'));
    let pinNum = 0;

    textNodes.forEach((node, idx) => {
      const rawText = (node.textContent || '').replace(/\s+/g, ' ').trim();
      if (!rawText || rawText.length < 2) return;
      // Keep the very first top banner title unmasked so the student knows which diagram it is
      const yAttr = parseFloat(node.getAttribute('y') || '100');
      const xAttr = parseFloat(node.getAttribute('x') || '100');
      if (idx === 0 && yAttr <= 32) return;
      // Skip pure single arrows/symbols
      if (/^[→←↑↓↔+\-=()[\].,:;/\\•·0-9]+$/.test(rawText) && rawText.length <= 2) return;

      pinNum++;
      const currentPin = pinNum;
      labels.push({ num: currentPin, text: rawText });

      const isRevealed = !!revealedNums[currentPin];
      const svgNS = 'http://www.w3.org/2000/svg';
      const anchor = node.getAttribute('text-anchor') || 'start';
      const pinX = Number.isFinite(xAttr) ? (anchor === 'start' ? xAttr + 14 : anchor === 'end' ? xAttr - 14 : xAttr) : 100;
      const pinY = Number.isFinite(yAttr) ? yAttr - 4 : 100;

      if (!isRevealed) {
        const g = doc.createElementNS(svgNS, 'g');
        g.setAttribute('class', 'diag-pin-group');
        g.setAttribute('data-diagram-pin', String(currentPin));
        g.setAttribute('style', 'cursor:pointer;');

        const circle = doc.createElementNS(svgNS, 'circle');
        circle.setAttribute('cx', String(pinX));
        circle.setAttribute('cy', String(pinY));
        circle.setAttribute('r', '13');
        circle.setAttribute('fill', '#0f4c5c');
        circle.setAttribute('stroke', '#ffffff');
        circle.setAttribute('stroke-width', '2');

        const numTxt = doc.createElementNS(svgNS, 'text');
        numTxt.setAttribute('x', String(pinX));
        numTxt.setAttribute('y', String(pinY + 4));
        numTxt.setAttribute('text-anchor', 'middle');
        numTxt.setAttribute('font-size', '11');
        numTxt.setAttribute('font-weight', '800');
        numTxt.setAttribute('fill', '#ffffff');
        numTxt.textContent = String(currentPin);

        g.appendChild(circle);
        g.appendChild(numTxt);
        node.parentNode?.replaceChild(g, node);
      } else {
        // Show revealed text highlighted cleanly with its pin number
        node.setAttribute('fill', '#047857');
        node.setAttribute('font-weight', '700');
        node.setAttribute('data-diagram-pin', String(currentPin));
        node.setAttribute('style', 'cursor:pointer;');
        node.textContent = `(${currentPin}) ${rawText}`;
      }
    });

    const serializer = new XMLSerializer();
    return { maskedSvg: serializer.serializeToString(svgEl), labels };
  } catch {
    return { maskedSvg: svgRaw, labels };
  }
}

// ==================== 1-PAGE EXAM-MORNING LAST-HOUR CHEAT SHEET ====================
export interface LastHourChapterDigest {
  chapterId: number;
  title: string;
  items: string[];
}

export function buildLastHourSubjectDigest(
  chapters: ChapterLikeForTools[],
  useEn: boolean,
): LastHourChapterDigest[] {
  return chapters.map((ch) => {
    const title = (useEn && ch.titleEnglish) || ch.titleHindi || `Ch ${ch.id}`;
    const items: string[] = [];
    const seen = new Set<string>();
    const pushUnique = (txt: string) => {
      const clean = String(txt || '').replace(/\s+/g, ' ').trim();
      if (!clean || clean.length < 4) return;
      const key = clean.toLowerCase().slice(0, 60);
      if (seen.has(key)) return;
      seen.add(key);
      items.push(clean.length > 150 ? `${clean.slice(0, 147)}…` : clean);
    };

    const facts = (useEn && ch.importantFactsEn?.length ? ch.importantFactsEn : ch.importantFacts) || [];
    // Prioritize formula / equation / reaction / law / rule lines first
    const formulaRegex = /=|→|⟶|Δ|λ|μ|Ω|π|∫|∑|°|mol|Hz|m\/s|V|A|N|J|Rule|Law|नियम|सूत्र|अभिक्रिया|Formula|Equation/i;
    facts.filter((f) => formulaRegex.test(f)).slice(0, 3).forEach(pushUnique);
    facts.filter((f) => !formulaRegex.test(f)).slice(0, 2).forEach(pushUnique);

    (ch.definitions || []).slice(0, 2).forEach((d) => {
      const label = useEn && d.englishTerm ? d.englishTerm : d.term;
      pushUnique(`${label}: ${d.definition}`);
    });

    if (items.length < 3) {
      const groups = (useEn && ch.keyPointGroupsEn?.length ? ch.keyPointGroupsEn : ch.keyPointGroups) || [];
      groups.slice(0, 2).forEach((g) => {
        if (g.points?.[0]) pushUnique(`${g.heading}: ${g.points[0]}`);
      });
    }

    const tbl = (useEn && ch.tableEn) || ch.table;
    if (items.length < 4 && tbl && tbl.rows?.length) {
      tbl.rows.slice(0, 2).forEach((r) => {
        if (r.length >= 2) pushUnique(`${r[0]} → ${r.slice(1).join(' | ')}`);
      });
    }

    return { chapterId: ch.id, title, items: items.slice(0, 4) };
  });
}

export function buildLastHourA4PrintHtml(
  subjectLabel: string,
  digests: LastHourChapterDigest[],
  isEn: boolean,
  isUrdu: boolean,
): string {
  const escHtml = (s: string) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  const titleText = isUrdu
    ? `${subjectLabel} — امتحان سے پہلے 1-صفحہ فوری فارمولا شیٹ (BSEB 2027)`
    : isEn
      ? `${subjectLabel} — 1-Page Exam-Morning Last-Hour Formula & Key-Rules Sheet (BSEB 2027)`
      : `${subjectLabel} — परीक्षा से 10 मिनट पहले 1-पेज फॉर्मूला व मुख्य नियम शीट (BSEB 2027)`;

  return `<!DOCTYPE html>
<html lang="${isUrdu ? 'ur' : isEn ? 'en' : 'hi'}" dir="${isUrdu ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8"/>
<title>${escHtml(titleText)}</title>
<style>
  @page { size: A4 portrait; margin: 7mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Noto Sans Devanagari', 'Segoe UI', Arial, sans-serif; color: #0f172a; background: #fff; margin: 0; padding: 0; font-size: 8.6pt; line-height: 1.28; }
  .sheet-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f4c5c; padding-bottom: 4px; margin-bottom: 6px; }
  .sheet-head h1 { margin: 0; font-size: 11.5pt; color: #0f4c5c; }
  .sheet-meta { font-size: 7.8pt; color: #475569; font-weight: 700; }
  .cols { column-count: 2; column-gap: 8px; }
  .ch-box { break-inside: avoid; border: 1px solid #cbd5e1; border-radius: 5px; padding: 4px 6px; margin-bottom: 5px; background: #f8fafc; }
  .ch-title { font-size: 8.8pt; font-weight: 800; color: #0f4c5c; border-bottom: 1px dashed #cbd5e1; padding-bottom: 2px; margin-bottom: 3px; }
  ul { margin: 0; padding-left: 13px; }
  li { margin: 1.5px 0; }
</style>
</head>
<body>
  <div class="sheet-head">
    <h1>⚡ ${escHtml(titleText)}</h1>
    <div class="sheet-meta">BSEB Class 12 · 2027 Exam-Morning Pocket Sheet</div>
  </div>
  <div class="cols">
    ${digests
      .map(
        (d) => `
      <div class="ch-box">
        <div class="ch-title">Ch ${d.chapterId}. ${escHtml(d.title)}</div>
        <ul>${d.items.map((it) => `<li>${escHtml(it)}</li>`).join('')}</ul>
      </div>
    `,
      )
      .join('')}
  </div>
</body>
</html>`;
}
