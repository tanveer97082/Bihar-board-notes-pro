import './style.css';

interface UnitModel {
  id: string;
  roman: string;
  titleHindi: string;
  titleEnglish: string;
  bsebWeightage: string;
  chapterIds: number[];
}

interface KeyPointGroup {
  heading: string;
  points: string[];
}

interface DefinitionItem {
  term: string;
  englishTerm: string;
  definition: string;
}

interface TableItem {
  title: string;
  headers: string[];
  rows: string[][];
}

interface VariantItem {
  question: string;
  year: string;
}

interface McqItem {
  id: string;
  year: string;
  question: string;
  variants?: VariantItem[];
  options: string[];
  correctIndex: number;
  explanation?: string;
}

interface SubjectiveItem {
  id: string;
  year: string;
  marks: number;
  question: string;
  variants?: VariantItem[];
  answerPoints: string[];
}

interface ChapterModel {
  id: number;
  unitId: string;
  unitLabel: string;
  titleHindi: string;
  titleEnglish: string;
  bsebMarksRange: string;
  overview: string;
  keyPointGroups: KeyPointGroup[];
  definitions: DefinitionItem[];
  table?: TableItem | null;
  importantFacts: string[];
  mcqs: McqItem[];
  shortQuestions: SubjectiveItem[];
  longQuestions: SubjectiveItem[];
  fullNotesHtml?: string;
}

interface SubjectSummary {
  id: string;
  nameHindi: string;
  nameEnglish: string;
  shortCode: string;
  totalMarksLabel: string;
  subtitleHindi: string;
  units: UnitModel[];
}

interface SubjectFull extends SubjectSummary {
  chapters: ChapterModel[];
}

type ExportScope = 'single' | 'unit' | 'book';
type InkMode = 'full' | 'eco' | 'bw';

interface StudioState {
  fontSizePx: number;
  lineHeight: number;
  marginMm: number;
  isTwoColumn: boolean;
  inkMode: InkMode;
  hideAnswers: boolean;
  includeDiagrams: boolean;
  includeTables: boolean;
  realPhysicalScale: boolean;
  studioOpen: boolean;
  darkChrome: boolean;
}

const subjectCache = new Map<string, SubjectFull>();
let subjectsIndex: SubjectSummary[] = [];
let activeSubject: SubjectFull | null = null;
let activeScope: ExportScope = 'single';
let activeChapterId = 1;
let activeUnitId = 'unit-6';

const state: StudioState = {
  fontSizePx: 12.0,
  lineHeight: 1.45,
  marginMm: 8,
  isTwoColumn: false,
  inkMode: 'full',
  hideAnswers: false,
  includeDiagrams: true,
  includeTables: true,
  realPhysicalScale: false,
  studioOpen: false,
  darkChrome: false,
};

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function readabilityLabel(px: number): string {
  const s = px.toFixed(1);
  if (px <= 9.5) return `फ़ॉन्ट: ${s}px — Pocket Cheat-Sheet (Small Print)`;
  if (px <= 11.5) return `फ़ॉन्ट: ${s}px — Ideal Exam Print`;
  if (px <= 13.5) return `फ़ॉन्ट: ${s}px — Comfortable Standard Print`;
  return `फ़ॉन्ट: ${s}px — Large Print (High Readability)`;
}

function estimateCost(chapters: ChapterModel[]): {
  pages: number;
  duplex: number;
  bw: number;
  color: number;
} {
  const fontFactor = (state.fontSizePx / 12) ** 2;
  const colFactor = state.isTwoColumn ? 0.62 : 1.0;
  const marginFactor = 1.0 + (state.marginMm - 8) * 0.025;
  const diagFactor = state.includeDiagrams ? 1.0 : 0.78;
  const tableFactor = state.includeTables ? 1.0 : 0.85;
  const tocPage = chapters.length > 1 ? 1 : 0;
  const raw = chapters.length * 4.2 * fontFactor * colFactor * marginFactor * diagFactor * tableFactor;
  const pages = Math.max(1, Math.round(raw)) + tocPage;
  return {
    pages,
    duplex: Math.max(1, Math.ceil(pages / 2)),
    bw: pages,
    color: pages * 5,
  };
}

function buildRulerHtml(): string {
  const m = state.marginMm;
  const usable = Math.max(100, 210 - m * 2);
  let ticks = '';
  for (let mm = 0; mm <= 210; mm++) {
    const isCm = mm % 10 === 0;
    const isHalf = !isCm && mm % 5 === 0;
    const h = isCm ? 11 : isHalf ? 7 : 4;
    const col = isCm ? '#0f172a' : isHalf ? '#475569' : '#94a3b8';
    const sw = isCm ? '0.45' : '0.25';
    ticks += `<line x1="${mm}" y1="26" x2="${mm}" y2="${26 - h}" stroke="${col}" stroke-width="${sw}"/>`;
    if (isCm) {
      const cm = mm / 10;
      const anchor = mm === 0 ? 'start' : mm === 210 ? 'end' : 'middle';
      const lx = mm === 0 ? '0.8' : mm === 210 ? '209.2' : String(mm);
      const txt = cm === 0 ? '0cm' : cm === 21 ? '21cm' : String(cm);
      ticks += `<text x="${lx}" y="11" text-anchor="${anchor}" font-size="3.5" font-weight="700" fill="#0f172a" font-family="monospace">${txt}</text>`;
    }
  }
  const mid = state.isTwoColumn
    ? '<line x1="105" y1="0" x2="105" y2="26" stroke="#4f46e5" stroke-width="0.4" stroke-dasharray="1.5,1"/>'
    : '';
  return `
    <div class="a4-ruler-bar no-print">
      <div class="ruler-meta">
        <span><strong>1:1 Physical A4 (210mm × 297mm)</strong> · मार्जिन: ${m}mm · प्रिंट क्षेत्र: ${usable}mm</span>
        <span>↔ बाएँ-दाएँ स्लाइड करके असली कागज़ आकार जाँचें</span>
      </div>
      <svg viewBox="0 0 210 26" width="210mm" height="26" preserveAspectRatio="none" class="ruler-svg">
        <rect x="0" y="0" width="${m}" height="26" fill="#fde68a" opacity="0.75"/>
        <rect x="${210 - m}" y="0" width="${m}" height="26" fill="#fde68a" opacity="0.75"/>
        <rect x="${m}" y="0" width="${usable}" height="26" fill="#ffffff" opacity="0.7"/>
        <line x1="${m}" y1="0" x2="${m}" y2="26" stroke="#0f766e" stroke-width="0.45" stroke-dasharray="1.2,0.8"/>
        <line x1="${210 - m}" y1="0" x2="${210 - m}" y2="26" stroke="#0f766e" stroke-width="0.45" stroke-dasharray="1.2,0.8"/>
        ${mid}
        ${ticks}
      </svg>
    </div>
  `;
}

function buildStructuredHtml(ch: ChapterModel): string {
  let out = '';
  if (ch.overview) {
    out += `<div class="box-ncert" data-pdf-block><strong>अध्याय सारांश: </strong>${esc(ch.overview)}</div>`;
  }
  ch.keyPointGroups.forEach((grp, idx) => {
    out += `<h2 class="sec-banner" data-pdf-block>${idx + 1}. ${esc(grp.heading)}</h2><ul class="note-list">`;
    grp.points.forEach((pt) => {
      out += `<li data-pdf-block>${esc(pt)}</li>`;
    });
    out += '</ul>';
  });
  if (ch.definitions.length > 0) {
    out += '<h2 class="sec-banner" data-pdf-block>प्रमुख परिभाषाएँ एवं सूत्र</h2>';
    ch.definitions.forEach((d) => {
      const en = d.englishTerm ? ` (${esc(d.englishTerm)})` : '';
      out += `<div class="box-flow" data-pdf-block><strong>${esc(d.term)}${en}:</strong> ${esc(d.definition)}</div>`;
    });
  }
  if (ch.table && ch.table.headers.length > 0 && ch.table.rows.length > 0) {
    out += `<div class="table-wrapper-block" data-pdf-block><div class="table-cap">${esc(ch.table.title)}</div><table class="bio-table"><thead><tr>`;
    ch.table.headers.forEach((h) => {
      out += `<th>${esc(h)}</th>`;
    });
    out += '</tr></thead><tbody>';
    ch.table.rows.forEach((row) => {
      out += '<tr>' + row.map((c) => `<td>${esc(c)}</td>`).join('') + '</tr>';
    });
    out += '</tbody></table></div>';
  }
  if (ch.importantFacts.length > 0) {
    out += '<div class="box-vvi" data-pdf-block><span class="box-title">बोर्ड परीक्षा VVI तथ्य</span><ul class="note-list">';
    ch.importantFacts.forEach((f) => {
      out += `<li>${esc(f)}</li>`;
    });
    out += '</ul></div>';
  }
  return out;
}

function buildPyqHtml(ch: ChapterModel): string {
  if (!ch.mcqs.length && !ch.shortQuestions.length && !ch.longQuestions.length) return '';
  const labels = ['(A)', '(B)', '(C)', '(D)'];
  let out = '<section class="pyq-section"><h2 class="sec-banner">बिहार बोर्ड विगत वर्षों के प्रश्न (2011–2026 PYQ Bank)</h2>';
  if (ch.mcqs.length > 0) {
    out += '<h3 class="sub-heading">1-अंक वस्तुनिष्ठ प्रश्न (Objective MCQs)</h3>';
    ch.mcqs.forEach((m, i) => {
      out += `<div class="pyq-card"><div class="pyq-q"><strong>Q${i + 1}.</strong> ${esc(m.question)} <span class="yr-tag">[${esc(m.year)}]</span></div>`;
      (m.variants ?? []).forEach((v) => {
        out += `<div class="pyq-variant">↳ या: ${esc(v.question)} <span>[${esc(v.year)}]</span></div>`;
      });
      out += '<div class="pyq-opts">';
      m.options.forEach((opt, oi) => {
        out += `<span><strong>${labels[oi] ?? `(${oi + 1})`}</strong> ${esc(opt)}</span>`;
      });
      out += '</div>';
      const ansLbl = labels[m.correctIndex] ?? '(A)';
      const ansTxt = m.options[m.correctIndex] ?? '';
      const exp = m.explanation ? ` — ${esc(m.explanation)}` : '';
      out += `<div class="pyq-direct-ans">✔ उत्तर: <strong>${ansLbl} ${esc(ansTxt)}</strong>${exp}</div>`;
      out += '<div class="pyq-blank-ans">उत्तर लिखें: ______________________</div></div>';
    });
  }
  if (ch.shortQuestions.length > 0) {
    out += '<h3 class="sub-heading">2-अंक लघु उत्तरीय प्रश्न (Short Answer PYQs)</h3>';
    ch.shortQuestions.forEach((s, i) => {
      out += `<div class="pyq-card"><div class="pyq-q"><strong>S${i + 1}.</strong> ${esc(s.question)} <span class="yr-tag">[${esc(s.year)}]</span></div>`;
      (s.variants ?? []).forEach((v) => {
        out += `<div class="pyq-variant">↳ या: ${esc(v.question)} <span>[${esc(v.year)}]</span></div>`;
      });
      out += '<div class="pyq-direct-ans"><ul class="note-list">' + s.answerPoints.map((p) => `<li>${esc(p)}</li>`).join('') + '</ul></div>';
      out += '<div class="pyq-blank-ans">उत्तर अभ्यास स्थान: __________________________________________</div></div>';
    });
  }
  if (ch.longQuestions.length > 0) {
    out += '<h3 class="sub-heading">5-अंक दीर्घ उत्तरीय प्रश्न (Long Answer PYQs)</h3>';
    ch.longQuestions.forEach((l, i) => {
      out += `<div class="pyq-card"><div class="pyq-q"><strong>L${i + 1}.</strong> ${esc(l.question)} <span class="yr-tag">[${esc(l.year)}]</span></div>`;
      (l.variants ?? []).forEach((v) => {
        out += `<div class="pyq-variant">↳ या: ${esc(v.question)} <span>[${esc(v.year)}]</span></div>`;
      });
      out += '<div class="pyq-direct-ans"><ul class="note-list">' + l.answerPoints.map((p) => `<li>${esc(p)}</li>`).join('') + '</ul></div>';
      out += '<div class="pyq-blank-ans">दीर्घ उत्तर अभ्यास स्थान: ______________________________________</div></div>';
    });
  }
  out += '</section>';
  return out;
}

function getActiveChapters(): ChapterModel[] {
  if (!activeSubject) return [];
  if (activeScope === 'single') {
    const ch = activeSubject.chapters.find((c) => c.id === activeChapterId) ?? activeSubject.chapters[0];
    return ch ? [ch] : [];
  }
  if (activeScope === 'unit') {
    const list = activeSubject.chapters.filter((c) => c.unitId === activeUnitId);
    return list.length ? list : activeSubject.chapters;
  }
  return activeSubject.chapters;
}

function packSequentialTwoCol(): void {
  if (!state.isTwoColumn) return;
  const usableH = Math.max(620, Math.round((297 - state.marginMm * 2 - 14) * 3.7795));
  document.querySelectorAll<HTMLElement>('.a4-sheet:not([data-toc-sheet="true"])').forEach((sheet) => {
    const src = sheet.querySelector<HTMLElement>('.notes-body-source');
    const host = sheet.querySelector<HTMLElement>('.two-col-pages-host');
    if (!src || !host) return;
    host.innerHTML = '';
    const blocks = Array.from(src.querySelectorAll<HTMLElement>('[data-pdf-block], .diagram-slot, .table-wrapper-block'));
    const atomic = blocks.filter((el) => !el.parentElement?.closest('[data-pdf-block], .diagram-slot, .table-wrapper-block'));
    if (atomic.length === 0) {
      host.style.display = 'none';
      src.classList.remove('is-packed-hidden');
      return;
    }
    const makePage = () => {
      const p = document.createElement('div');
      p.className = 'two-col-a4-page';
      const l = document.createElement('div');
      l.className = 'two-col-column';
      const r = document.createElement('div');
      r.className = 'two-col-column';
      p.appendChild(l);
      p.appendChild(r);
      host.appendChild(p);
      return { l, r };
    };
    let pair = makePage();
    let activeCol = pair.l;
    let isLeft = true;
    let budget = Math.max(420, usableH - 95);
    atomic.forEach((node) => {
      let clone = node.cloneNode(true) as HTMLElement;
      if (clone.classList.contains('diagram-slot') && node.id) {
        clone.setAttribute('data-origin-id', node.id);
      }
      if (clone.tagName.toLowerCase() === 'li') {
        const ul = document.createElement('ul');
        ul.className = 'note-list';
        ul.appendChild(clone);
        clone = ul;
      }
      activeCol.appendChild(clone);
      if (activeCol.scrollHeight > budget && activeCol.children.length > 1) {
        activeCol.removeChild(clone);
        if (isLeft) {
          isLeft = false;
          activeCol = pair.r;
        } else {
          pair = makePage();
          isLeft = true;
          activeCol = pair.l;
          budget = usableH;
        }
        activeCol.appendChild(clone);
      }
    });
  });
}

function attachPhotoHooks(): void {
  const globalWin = window as unknown as {
    openNativePhotoPicker: (btn: HTMLElement) => void;
    restoreDiagramSvg: (btn: HTMLElement) => void;
  };
  globalWin.openNativePhotoPicker = (btn: HTMLElement) => {
    const slot = btn.closest<HTMLElement>('.diagram-slot');
    if (!slot) return;
    if (!slot.id) slot.id = 'slot-' + Math.random().toString(36).slice(2, 9);
    const targetId = slot.id || slot.getAttribute('data-origin-id') || '';
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result ?? '');
        document.querySelectorAll<HTMLElement>('.diagram-slot').forEach((s) => {
          if (s.id === targetId || s.getAttribute('data-origin-id') === targetId) {
            const svgWrap = s.querySelector<HTMLElement>('.diagram-svg-wrap');
            const img = s.querySelector<HTMLImageElement>('img.ncert-custom-img');
            const resetBtn = s.querySelector<HTMLElement>('.btn-img-reset');
            if (img) {
              img.src = dataUrl;
              img.style.display = 'block';
            }
            if (svgWrap) svgWrap.style.display = 'none';
            if (resetBtn) resetBtn.style.display = 'inline-block';
          }
        });
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  globalWin.restoreDiagramSvg = (btn: HTMLElement) => {
    const slot = btn.closest<HTMLElement>('.diagram-slot');
    if (!slot) return;
    const targetId = slot.id || slot.getAttribute('data-origin-id') || '';
    document.querySelectorAll<HTMLElement>('.diagram-slot').forEach((s) => {
      if (s.id === targetId || s.getAttribute('data-origin-id') === targetId) {
        const svgWrap = s.querySelector<HTMLElement>('.diagram-svg-wrap');
        const img = s.querySelector<HTMLImageElement>('img.ncert-custom-img');
        const resetBtn = s.querySelector<HTMLElement>('.btn-img-reset');
        if (img) {
          img.removeAttribute('src');
          img.style.display = 'none';
        }
        if (svgWrap) svgWrap.style.display = 'block';
        if (resetBtn) resetBtn.style.display = 'none';
      }
    });
  };
}

function render(): void {
  const root = document.getElementById('app');
  if (!root || !activeSubject) return;

  document.body.classList.toggle('pitch-black', state.darkChrome);

  const chapters = getActiveChapters();
  const est = estimateCost(chapters);
  const sheetClasses = [
    'a4-sheet',
    state.inkMode === 'eco' ? 'eco-color-mode' : '',
    state.inkMode === 'bw' ? 'bw-mode' : '',
    !state.includeTables ? 'hide-tables' : '',
    !state.includeDiagrams ? 'hide-diagrams' : '',
    state.hideAnswers ? 'hide-answers' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const sheetStyle = `font-size:${state.fontSizePx}px;line-height:${state.lineHeight};padding:${state.marginMm}mm;`;

  let sheetsHtml = '';
  if (chapters.length > 1) {
    const rows = chapters
      .map(
        (c) =>
          `<tr><td style="text-align:center;font-weight:700;">${c.id}</td><td><strong>${esc(c.titleHindi)}</strong><br/><span style="font-size:0.86em;color:#475569;">${esc(c.titleEnglish)}</span></td><td style="text-align:center;">${esc(c.bsebMarksRange)}</td></tr>`
      )
      .join('');
    const lbl = activeScope === 'book' ? `संपूर्ण पुस्तक (${chapters.length} अध्याय)` : `इकाई बुकलेट (${chapters.length} अध्याय)`;
    sheetsHtml += `
      <article class="${sheetClasses}" style="${sheetStyle}" data-toc-sheet="true">
        <header class="header-banner">
          <h1>बिहार बोर्ड कक्षा 12 — ${esc(activeSubject.nameHindi)} (${esc(activeSubject.nameEnglish)})</h1>
          <div class="header-sub">${lbl} · ${esc(activeSubject.totalMarksLabel)}</div>
        </header>
        <table class="bio-table">
          <thead><tr><th style="width:12%">अध्याय</th><th style="width:68%">अध्याय का नाम</th><th style="width:20%">बोर्ड अंक</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </article>
    `;
  }

  for (const ch of chapters) {
    const notesBody = ch.fullNotesHtml && ch.fullNotesHtml.trim().length > 0 ? ch.fullNotesHtml : buildStructuredHtml(ch);
    sheetsHtml += `
      <article class="${sheetClasses}" style="${sheetStyle}" data-chapter-id="${ch.id}">
        <header class="header-banner">
          <h1>अध्याय ${ch.id}: ${esc(ch.titleHindi)}</h1>
          <div class="header-sub">${esc(ch.titleEnglish)} · ${esc(activeSubject.nameHindi)} · ${esc(ch.unitLabel)} · ${esc(ch.bsebMarksRange)}</div>
        </header>
        <div class="two-col-pages-host" style="display:${state.isTwoColumn ? 'block' : 'none'};"></div>
        <div class="notes-body-source ${state.isTwoColumn ? 'is-packed-hidden' : ''}">${notesBody}</div>
        ${buildPyqHtml(ch)}
        <footer class="sheet-footer">
          <span>BSEB कक्षा 12 ${esc(activeSubject.nameHindi)} · अध्याय ${ch.id}</span>
          <span>2011–2026 PYQs · Native Android Offline Assets</span>
        </footer>
      </article>
    `;
  }

  const selectOptions =
    activeScope === 'single'
      ? activeSubject.chapters
          .map((c) => `<option value="${c.id}" ${c.id === activeChapterId ? 'selected' : ''}>अध्याय ${c.id}: ${esc(c.titleHindi)}</option>`)
          .join('')
      : activeScope === 'unit'
        ? activeSubject.units
            .map((u) => `<option value="${esc(u.id)}" ${u.id === activeUnitId ? 'selected' : ''}>${esc(u.roman)}: ${esc(u.titleHindi)}</option>`)
            .join('')
        : `<option selected>संपूर्ण पुस्तक — ${esc(activeSubject.nameHindi)} (${activeSubject.chapters.length} अध्याय)</option>`;

  root.innerHTML = `
    <header class="topbar no-print">
      <div>
        <div class="topbar-title">BSEB Notes Studio — Native Android Preview</div>
        <div class="topbar-sub">Live preview directly from android/app/src/main/assets/notes_data/</div>
      </div>
      <div class="topbar-actions">
        <button id="btnTheme" class="btn btn-outline-light">${state.darkChrome ? 'Light थीम' : 'Pitch-Black'}</button>
        <button id="btnStudio" class="btn">${state.studioOpen ? 'स्टूडियो बंद' : 'Print Studio'}</button>
        <button id="btnPrintTop" class="btn btn-dark">🖨️ A4 PDF</button>
      </div>
    </header>

    <nav class="nav-strip no-print">
      <div class="chip-row">
        ${subjectsIndex
          .map(
            (s) =>
              `<button class="chip ${s.id === activeSubject?.id ? 'active' : ''}" data-subject="${esc(s.id)}">${esc(s.nameHindi)}</button>`
          )
          .join('')}
      </div>
      <div class="picker-row">
        <div class="seg-group">
          <button data-scope="single" class="${activeScope === 'single' ? 'active' : ''}">अध्याय</button>
          <button data-scope="unit" class="${activeScope === 'unit' ? 'active' : ''}">इकाई</button>
          <button data-scope="book" class="${activeScope === 'book' ? 'active' : ''}">पूरी पुस्तक</button>
        </div>
        <button id="btnPrev" class="btn" ${activeScope !== 'single' ? 'disabled' : ''}>‹</button>
        <select id="chapterSelect" class="chapter-select">${selectOptions}</select>
        <button id="btnNext" class="btn" ${activeScope !== 'single' ? 'disabled' : ''}>›</button>
      </div>
    </nav>

    <section class="studio-panel no-print ${state.studioOpen ? '' : 'hidden'}">
      <div class="estimate-banner">~${est.pages} A4 Pages | ₹${est.bw} B&amp;W / ₹${est.color} Color · ${est.duplex} Double-Sided Sheets</div>
      <div class="studio-row">
        <button id="presetPocket" class="btn">Pocket B&amp;W</button>
        <button id="presetExam" class="btn">Exam Print</button>
        <button id="presetLarge" class="btn">Large Print</button>
        <button id="btnFontMinus" class="btn">A-</button>
        <input id="rangeFont" type="range" min="8.5" max="16" step="0.5" value="${state.fontSizePx}" />
        <button id="btnFontPlus" class="btn">A+</button>
        <span class="studio-label">${readabilityLabel(state.fontSizePx)}</span>
      </div>
      <div class="studio-row">
        <div class="seg-group">
          <button data-col="1" class="${!state.isTwoColumn ? 'active' : ''}">1-Column</button>
          <button data-col="2" class="${state.isTwoColumn ? 'active' : ''}">2-Col Seq</button>
        </div>
        <div class="seg-group">
          <button data-ink="full" class="${state.inkMode === 'full' ? 'active' : ''}">Full Color</button>
          <button data-ink="eco" class="${state.inkMode === 'eco' ? 'active' : ''}">Eco-Color</button>
          <button data-ink="bw" class="${state.inkMode === 'bw' ? 'active' : ''}">Pure B&amp;W</button>
        </div>
        <label class="studio-label">मार्जिन: ${state.marginMm}mm <input id="rangeMargin" type="range" min="4" max="15" step="1" value="${state.marginMm}" /></label>
      </div>
      <div class="studio-row">
        <label class="studio-check"><input id="chkScale" type="checkbox" ${state.realPhysicalScale ? 'checked' : ''}/> 1:1 Physical A4 (210mm Ruler)</label>
        <label class="studio-check"><input id="chkHideAns" type="checkbox" ${state.hideAnswers ? 'checked' : ''}/> उत्तर छुपाएँ (Self-Test)</label>
        <label class="studio-check"><input id="chkDiag" type="checkbox" ${state.includeDiagrams ? 'checked' : ''}/> SVG आरेख</label>
        <label class="studio-check"><input id="chkTables" type="checkbox" ${state.includeTables ? 'checked' : ''}/> सारणियाँ</label>
        <button id="btnPrintStudio" class="btn btn-teal">🖨️ प्रिंट / सेव A4 PDF</button>
      </div>
    </section>

    <main class="stage-wrap ${state.realPhysicalScale ? 'real-1to1' : 'fit-width'}">
      <div class="stage-frame">
        ${state.realPhysicalScale ? buildRulerHtml() : ''}
        ${sheetsHtml}
      </div>
    </main>
  `;

  bindEvents();
  if (state.isTwoColumn) {
    requestAnimationFrame(() => packSequentialTwoCol());
  }
}

function bindEvents(): void {
  document.getElementById('btnTheme')?.addEventListener('click', () => {
    state.darkChrome = !state.darkChrome;
    render();
  });
  document.getElementById('btnStudio')?.addEventListener('click', () => {
    state.studioOpen = !state.studioOpen;
    render();
  });
  const doPrint = () => window.print();
  document.getElementById('btnPrintTop')?.addEventListener('click', doPrint);
  document.getElementById('btnPrintStudio')?.addEventListener('click', doPrint);

  document.querySelectorAll<HTMLButtonElement>('[data-subject]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.subject;
      if (id) void loadSubject(id);
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-scope]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeScope = (btn.dataset.scope as ExportScope) ?? 'single';
      render();
    });
  });

  document.getElementById('chapterSelect')?.addEventListener('change', (ev) => {
    const val = (ev.target as HTMLSelectElement).value;
    if (activeScope === 'single') {
      activeChapterId = Number(val);
    } else if (activeScope === 'unit') {
      activeUnitId = val;
    }
    render();
  });

  document.getElementById('btnPrev')?.addEventListener('click', () => {
    if (!activeSubject) return;
    const idx = activeSubject.chapters.findIndex((c) => c.id === activeChapterId);
    if (idx > 0) {
      activeChapterId = activeSubject.chapters[idx - 1].id;
      render();
    }
  });

  document.getElementById('btnNext')?.addEventListener('click', () => {
    if (!activeSubject) return;
    const idx = activeSubject.chapters.findIndex((c) => c.id === activeChapterId);
    if (idx >= 0 && idx < activeSubject.chapters.length - 1) {
      activeChapterId = activeSubject.chapters[idx + 1].id;
      render();
    }
  });

  document.getElementById('presetPocket')?.addEventListener('click', () => {
    Object.assign(state, { fontSizePx: 9.5, lineHeight: 1.28, marginMm: 4, isTwoColumn: true, inkMode: 'bw' as InkMode });
    render();
  });
  document.getElementById('presetExam')?.addEventListener('click', () => {
    Object.assign(state, { fontSizePx: 11.0, lineHeight: 1.4, marginMm: 7, isTwoColumn: true, inkMode: 'eco' as InkMode });
    render();
  });
  document.getElementById('presetLarge')?.addEventListener('click', () => {
    Object.assign(state, { fontSizePx: 13.5, lineHeight: 1.55, marginMm: 10, isTwoColumn: false, inkMode: 'full' as InkMode });
    render();
  });

  document.getElementById('btnFontMinus')?.addEventListener('click', () => {
    state.fontSizePx = Math.max(8.5, Number((state.fontSizePx - 0.5).toFixed(1)));
    render();
  });
  document.getElementById('btnFontPlus')?.addEventListener('click', () => {
    state.fontSizePx = Math.min(16, Number((state.fontSizePx + 0.5).toFixed(1)));
    render();
  });
  document.getElementById('rangeFont')?.addEventListener('change', (ev) => {
    state.fontSizePx = Number((ev.target as HTMLInputElement).value);
    render();
  });
  document.getElementById('rangeMargin')?.addEventListener('change', (ev) => {
    state.marginMm = Number((ev.target as HTMLInputElement).value);
    render();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-col]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.isTwoColumn = btn.dataset.col === '2';
      render();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-ink]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.inkMode = (btn.dataset.ink as InkMode) ?? 'full';
      render();
    });
  });

  document.getElementById('chkScale')?.addEventListener('change', (ev) => {
    state.realPhysicalScale = (ev.target as HTMLInputElement).checked;
    render();
  });
  document.getElementById('chkHideAns')?.addEventListener('change', (ev) => {
    state.hideAnswers = (ev.target as HTMLInputElement).checked;
    render();
  });
  document.getElementById('chkDiag')?.addEventListener('change', (ev) => {
    state.includeDiagrams = (ev.target as HTMLInputElement).checked;
    render();
  });
  document.getElementById('chkTables')?.addEventListener('change', (ev) => {
    state.includeTables = (ev.target as HTMLInputElement).checked;
    render();
  });
}

async function loadSubject(subjectId: string): Promise<void> {
  if (!subjectCache.has(subjectId)) {
    const res = await fetch(`./notes_data/subject_${subjectId}.json`);
    const data = (await res.json()) as SubjectFull;
    subjectCache.set(subjectId, data);
  }
  activeSubject = subjectCache.get(subjectId) ?? null;
  activeScope = 'single';
  activeChapterId = activeSubject?.chapters[0]?.id ?? 1;
  activeUnitId = activeSubject?.units[0]?.id ?? '';
  render();
}

async function bootstrap(): Promise<void> {
  attachPhotoHooks();
  const res = await fetch('./notes_data/subjects_index.json');
  subjectsIndex = (await res.json()) as SubjectSummary[];
  await loadSubject(subjectsIndex[0]?.id ?? 'biology');
}

void bootstrap();
