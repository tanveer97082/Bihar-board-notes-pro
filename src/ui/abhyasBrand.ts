export interface AbhyasLogoOptions {
  size?: 28 | 32 | 40 | 48;
  showWordmark?: boolean;
  showTagline?: boolean;
  compact?: boolean;
}

export function renderAbhyasOsEmblemSvg(size: number = 32): string {
  const rx = Math.round(size * 0.25 * 10) / 10;
  return `
    <svg class="abhyas-logo-svg" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="1" y="1" width="62" height="62" rx="${Math.max(12, Math.round(rx * 1.9))}" fill="#09090B" stroke="#1E293B" stroke-width="2" />
      <path d="M15.5 49.5L29.6 17.2H34.9L22.2 49.5H15.5Z" fill="#2563EB" />
      <path d="M29.6 17.2H32.2L19.6 49.5H17.3L29.6 17.2Z" fill="#3B82F6" fill-opacity="0.82" />
      <path d="M30.1 17.2H35.4L49.5 49.5H42.7L30.1 17.2Z" fill="#10B981" />
      <path d="M24.2 37.6L40.3 34.4L42.1 38.6L26.0 41.7L24.2 37.6Z" fill="#10B981" />
      <path d="M28.4 36.8L37.4 35.0L38.3 37.2L29.3 39.0L28.4 36.8Z" fill="#06B6D4" fill-opacity="0.92" />
      <path d="M32 6.8L33.5 11.9L38.6 13.4L33.5 14.9L32 20.0L30.5 14.9L25.4 13.4L30.5 11.9L32 6.8Z" fill="#06B6D4" />
      <path d="M32 10.7L32.7 12.7L34.7 13.4L32.7 14.1L32 16.1L31.3 14.1L29.3 13.4L31.3 12.7L32 10.7Z" fill="#ECFEFF" />
    </svg>
  `.trim();
}

export function renderAbhyasOsLogoHtml(options: AbhyasLogoOptions = {}): string {
  const { size = 32, showWordmark = true, showTagline = false, compact = false } = options;
  return `
    <span class="abhyas-brand-lockup ${compact ? 'compact' : ''}">
      ${renderAbhyasOsEmblemSvg(size)}
      ${
        showWordmark
          ? `<span class="abhyas-brand-text">
               <span class="abhyas-wordmark">Abhyas<span class="abhyas-wordmark-os">OS</span></span>
               ${showTagline ? `<span class="abhyas-tagline">Science &amp; Entrance Operating System</span>` : ''}
             </span>`
          : ''
      }
    </span>
  `.trim();
}

export type TrackCategoryId = 'foundation_6_10' | 'boards_10_12' | 'competitive_entrances';

export interface AbhyasTrackMeta {
  id: string;
  category: TrackCategoryId;
  name: string;
  shortName: string;
  badge: string;
  focusEn: string;
  focusHi: string;
  recommendedSubjects: string[];
}

export const ABHYAS_TRACK_CATEGORIES: Array<{
  id: TrackCategoryId;
  labelEn: string;
  labelHi: string;
  gradeTag: string;
}> = [
  {
    id: 'foundation_6_10',
    labelEn: 'Class 6–10 Foundation & Entrances',
    labelHi: 'कक्षा 6–10 फाउंडेशन व प्रवेश परीक्षाएँ',
    gradeTag: 'Class 6–10',
  },
  {
    id: 'boards_10_12',
    labelEn: 'Class 10–12 Science Boards (PCMB)',
    labelHi: 'कक्षा 10–12 साइंस बोर्ड (PCMB)',
    gradeTag: 'Class 10–12',
  },
  {
    id: 'competitive_entrances',
    labelEn: 'Competitive Science Entrances',
    labelHi: 'प्रतियोगी साइंस प्रवेश परीक्षाएँ',
    gradeTag: 'All-India',
  },
];

export const ABHYAS_TRACKS: AbhyasTrackMeta[] = [
  // Class 6–10 Foundation & Entrances
  {
    id: 'navodaya_jnvst',
    category: 'foundation_6_10',
    name: 'Navodaya JNVST',
    shortName: 'JNVST',
    badge: '🏫',
    focusEn: 'Mental Ability, Maths & Foundation Science',
    focusHi: 'मानसिक योग्यता, गणित व फाउंडेशन साइंस',
    recommendedSubjects: ['mathematics', 'physics', 'chemistry', 'biology'],
  },
  {
    id: 'simultala',
    category: 'foundation_6_10',
    name: 'Simultala',
    shortName: 'Simultala',
    badge: '🏛️',
    focusEn: 'Simultala Awasiya Vidyalaya Entrance (Maths & Science)',
    focusHi: 'सिमुलतला आवासीय विद्यालय प्रवेश परीक्षा',
    recommendedSubjects: ['mathematics', 'physics', 'chemistry', 'biology'],
  },
  {
    id: 'amu_entrance',
    category: 'foundation_6_10',
    name: 'AMU Entrance',
    shortName: 'AMU',
    badge: '🎓',
    focusEn: 'AMU Class 6 / 9 / 11 Science & Maths',
    focusHi: 'AMU कक्षा 6 / 9 / 11 साइंस व गणित',
    recommendedSubjects: ['physics', 'chemistry', 'mathematics', 'biology'],
  },
  {
    id: 'jmi_entrance',
    category: 'foundation_6_10',
    name: 'JMI Entrance',
    shortName: 'JMI',
    badge: '📘',
    focusEn: 'Jamia Millia Islamia School Science Track',
    focusHi: 'जामिया मिलिया इस्लामिया साइंस ट्रैक',
    recommendedSubjects: ['physics', 'chemistry', 'mathematics', 'biology'],
  },
  {
    id: 'sainik_school',
    category: 'foundation_6_10',
    name: 'Sainik School',
    shortName: 'AISSEE',
    badge: '🛡️',
    focusEn: 'AISSEE Class 6 & 9 Maths, Science & Intelligence',
    focusHi: 'सैनिक स्कूल AISSEE गणित व साइंस',
    recommendedSubjects: ['mathematics', 'physics', 'chemistry', 'biology'],
  },
  {
    id: 'junior_olympiads',
    category: 'foundation_6_10',
    name: 'Junior Olympiads',
    shortName: 'IJSO / IOQM',
    badge: '🌟',
    focusEn: 'NSEJS, IJSO, IOQM & NSO Science Foundation',
    focusHi: 'NSEJS, IJSO, IOQM व जूनियर ओलंपियाड',
    recommendedSubjects: ['physics', 'chemistry', 'mathematics', 'biology'],
  },

  // Class 10–12 Science Boards (PCMB)
  {
    id: 'bseb_science',
    category: 'boards_10_12',
    name: 'BSEB Science (PCMB)',
    shortName: 'BSEB',
    badge: '⚡',
    focusEn: 'Bihar Board Class 10–12 NCERT PCMB + 2011–2026 PYQs',
    focusHi: 'बिहार बोर्ड कक्षा 10–12 NCERT PCMB व PYQ',
    recommendedSubjects: ['physics', 'chemistry', 'mathematics', 'biology'],
  },
  {
    id: 'cbse_science',
    category: 'boards_10_12',
    name: 'CBSE Science (PCMB)',
    shortName: 'CBSE',
    badge: '📗',
    focusEn: 'CBSE Class 10–12 NCERT Concepts, Derivations & Case Studies',
    focusHi: 'CBSE कक्षा 10–12 NCERT कॉन्सेप्ट व केस स्टडी',
    recommendedSubjects: ['physics', 'chemistry', 'mathematics', 'biology'],
  },
  {
    id: 'icse_science',
    category: 'boards_10_12',
    name: 'ICSE / ISC Science',
    shortName: 'ICSE',
    badge: '📐',
    focusEn: 'ICSE / ISC Rigorous Physics, Chemistry, Maths & Bio',
    focusHi: 'ICSE / ISC भौतिकी, रसायन, गणित व जीव विज्ञान',
    recommendedSubjects: ['physics', 'chemistry', 'mathematics', 'biology'],
  },
  {
    id: 'state_boards_science',
    category: 'boards_10_12',
    name: 'State Boards (PCMB)',
    shortName: 'State Board',
    badge: '🗺️',
    focusEn: 'UP, MP, RBSE, JAC & State NCERT Science Boards',
    focusHi: 'राज्य बोर्ड NCERT साइंस (PCMB)',
    recommendedSubjects: ['physics', 'chemistry', 'mathematics', 'biology'],
  },

  // Competitive Science Entrances
  {
    id: 'neet_ug',
    category: 'competitive_entrances',
    name: 'NEET UG',
    shortName: 'NEET',
    badge: '🧬',
    focusEn: 'NCERT Line-by-Line Biology, Chemistry & Physics Drills',
    focusHi: 'NCERT बायोलॉजी, केमिस्ट्री व फ़िज़िक्स NEET अभ्यास',
    recommendedSubjects: ['biology', 'chemistry', 'physics'],
  },
  {
    id: 'jee_main_adv',
    category: 'competitive_entrances',
    name: 'JEE Main & Adv',
    shortName: 'JEE',
    badge: '⚛️',
    focusEn: 'High-Speed Physics, Chemistry & Mathematics Problem Sets',
    focusHi: 'फ़िज़िक्स, केमिस्ट्री व मैथ्स JEE प्रैक्टिस',
    recommendedSubjects: ['physics', 'chemistry', 'mathematics'],
  },
  {
    id: 'iiser_iat',
    category: 'competitive_entrances',
    name: 'IISER IAT',
    shortName: 'IISER IAT',
    badge: '🔬',
    focusEn: 'IISER Aptitude Test Pure PCMB Research-Grade Concepts',
    focusHi: 'IISER एप्टीट्यूड टेस्ट शुद्ध PCMB तैयारी',
    recommendedSubjects: ['physics', 'chemistry', 'mathematics', 'biology'],
  },
  {
    id: 'senior_olympiads',
    category: 'competitive_entrances',
    name: 'Senior Olympiads',
    shortName: 'NSEP / NSEC / NSEB',
    badge: '🏆',
    focusEn: 'NSEP, NSEC, NSEB, INPhO, INChO & INBO Deep Practice',
    focusHi: 'NSEP, NSEC, NSEB व सीनियर साइंस ओलंपियाड',
    recommendedSubjects: ['physics', 'chemistry', 'mathematics', 'biology'],
  },
];

const ABHYAS_TRACK_KEY = 'abhyasos_target_track_v1';

export function loadSelectedTrackId(): string {
  try {
    const saved = (localStorage.getItem(ABHYAS_TRACK_KEY) || '').trim();
    if (saved && ABHYAS_TRACKS.some((t) => t.id === saved)) return saved;
  } catch {
    // ignore storage error
  }
  return 'bseb_science';
}

export function saveSelectedTrackId(trackId: string): string {
  const valid = ABHYAS_TRACKS.some((t) => t.id === trackId) ? trackId : 'bseb_science';
  try {
    localStorage.setItem(ABHYAS_TRACK_KEY, valid);
  } catch {
    // ignore storage error
  }
  return valid;
}

export function getTrackMetaById(trackId: string): AbhyasTrackMeta {
  return ABHYAS_TRACKS.find((t) => t.id === trackId) || ABHYAS_TRACKS.find((t) => t.id === 'bseb_science') || ABHYAS_TRACKS[0];
}
