import React, { useEffect, useLayoutEffect, useRef } from 'react';
import {
  ChapterData,
  ComparisonTable,
  PrintOptions,
  SubjectConfig,
} from '../types/biology';
import { CHAPTER_EXTRAS } from '../data/chapterExtras';
import { ChapterDiagramBlock } from './diagrams/ChapterDiagramBlock';
import { OfflineDiagramSlot } from './diagrams/OfflineDiagramSlot';
import { Chapter1FullNotes } from './chapters/Chapter1FullNotes';
import { Chapter2FullNotes } from './chapters/Chapter2FullNotes';
import { Chapter3FullNotes } from './chapters/Chapter3FullNotes';
import { Chapter4FullNotes } from './chapters/Chapter4FullNotes';
import { Chapter5FullNotes } from './chapters/Chapter5FullNotes';
import { Chapter6FullNotes } from './chapters/Chapter6FullNotes';
import { Chapter7FullNotes } from './chapters/Chapter7FullNotes';
import { Chapter8FullNotes } from './chapters/Chapter8FullNotes';
import { Chapter9FullNotes } from './chapters/Chapter9FullNotes';
import { Chapter10FullNotes } from './chapters/Chapter10FullNotes';
import { Chapter11FullNotes } from './chapters/Chapter11FullNotes';
import { Chapter12FullNotes } from './chapters/Chapter12FullNotes';
import { Chapter13FullNotes } from './chapters/Chapter13FullNotes';
import { Chapter14FullNotes } from './chapters/Chapter14FullNotes';
import { Chapter15FullNotes } from './chapters/Chapter15FullNotes';
import { Chapter16FullNotes } from './chapters/Chapter16FullNotes';
import { renderSequentialTwoColIntoHost } from '../utils/twoColPacker';

interface A4RevisionSheetProps {
  subject: SubjectConfig;
  chapter: ChapterData;
  options: PrintOptions;
  onLayoutMeasured?: () => void;
}

const OPTION_LABELS = ['(A)', '(B)', '(C)', '(D)'] as const;

function chunkArray<T>(items: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size));
  }
  return result;
}

export const A4RevisionSheet: React.FC<A4RevisionSheetProps> = ({
  subject,
  chapter,
  options,
  onLayoutMeasured,
}) => {
  const sheetRef = useRef<HTMLElement | null>(null);
  const sourceNotesRef = useRef<HTMLDivElement | null>(null);
  const packedHostRef = useRef<HTMLDivElement | null>(null);

  const isTwoCol = options.layoutColumns === '2-col';
  const extras =
    chapter.extras ??
    (subject.id === 'biology' ? CHAPTER_EXTRAS[chapter.id] : undefined);

  // Pack notes strictly page-by-page (Page 1 Left -> Page 1 Right -> Page 2 Left -> ...) in 2-col mode
  useLayoutEffect(() => {
    const sheetEl = sheetRef.current;
    const sourceEl = sourceNotesRef.current;
    const hostEl = packedHostRef.current;
    if (!sheetEl || !sourceEl || !hostEl) return;

    if (!isTwoCol) {
      hostEl.innerHTML = '';
      onLayoutMeasured?.();
      return;
    }

    const runPack = () => {
      if (!sheetRef.current || !sourceNotesRef.current || !packedHostRef.current) return;
      renderSequentialTwoColIntoHost(
        sheetRef.current,
        sourceNotesRef.current,
        packedHostRef.current,
        {
          marginMm: options.marginMm,
          lineHeight: options.lineHeight,
          showStudentHeader: options.showStudentHeader,
          showPageNumbers: options.showPageNumbers,
          hideTables: !options.includeTables,
          hideDiagrams: !options.includeDiagram,
        }
     );
      onLayoutMeasured?.();
    };

    runPack();

    // Re-pack automatically if user loads/restores a custom NCERT image inside a diagram slot
    const observer = new MutationObserver(() => {
      runPack();
    });
    observer.observe(sourceEl, {
      attributes: true,
      subtree: true,
      attributeFilter: ['src', 'style'],
    });

    // Re-pack cleanly once web fonts finish loading
    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) runPack();
      });
    }

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [
    subject.id,
    chapter.id,
    isTwoCol,
    options.fontSizePx,
    options.lineHeight,
    options.marginMm,
    options.fontFamily,
    options.tightMargins,
    options.inkMode,
    options.bwInkSaver,
    options.includeOverview,
    options.includeKeyPoints,
    options.includeDefinitionsAndTable,
    options.includeTables,
    options.includeFacts,
    options.includeDiagram,
    options.showStudentHeader,
    options.showPageNumbers,
    onLayoutMeasured,
  ]);

  // Forward clicks on cloned 2-column NCERT Photo Loader buttons to the real React buttons in sourceNotesRef
  useEffect(() => {
    const hostEl = packedHostRef.current;
    const sourceEl = sourceNotesRef.current;
    if (!hostEl || !sourceEl || !isTwoCol) return;

    const handlePackedClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const loadBtn = target.closest<HTMLElement>('[data-ncert-load-btn="true"]');
      const resetBtn = target.closest<HTMLElement>('[data-ncert-reset-btn="true"]');
      const activeBtn = loadBtn || resetBtn;
      if (!activeBtn) return;

      const idxStr = activeBtn.dataset.packedDiagramIdx;
      if (idxStr === undefined) return;
      const dIdx = Number(idxStr);
      const sourceSlots = sourceEl.querySelectorAll<HTMLElement>('.diagram-slot');
      const targetSlot = sourceSlots[dIdx];
      if (!targetSlot) return;

      const selector = loadBtn
        ? '[data-ncert-load-btn="true"]'
        : '[data-ncert-reset-btn="true"]';
      const realBtn = targetSlot.querySelector<HTMLButtonElement>(selector);
      realBtn?.click();
    };

    hostEl.addEventListener('click', handlePackedClick);
    return () => hostEl.removeEventListener('click', handlePackedClick);
  }, [isTwoCol, subject.id, chapter.id]);

  const hasPyqSection =
    options.includeMcqs ||
    options.includeShortQuestions ||
    options.includeLongQuestions;

  const flowNodes = extras
    ? extras.flowchartSteps
        .split(/➔|→/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const definitionRows = chunkArray(chapter.definitions, 2);

  const renderSectionBanner = (title: string) => (
    <h2
      data-pdf-block
      data-pdf-keep-with-next="true"
      data-pdf-gap="1.5"
      className="sec-banner print-heading"
    >
      {title}
    </h2>
 );

  const renderTable = (table: ComparisonTable, keyPrefix: string) => (
    <div key={keyPrefix} className="my-2 table-wrapper-block">
      <div
        data-pdf-block
        data-pdf-keep-with-next="true"
        data-pdf-gap="1"
        className="text-[0.95em] font-bold font-noto text-[#1e3a8a] mb-1"
      >
        {table.title}
      </div>
      <div className="overflow-x-auto">
        <table className="bio-table" data-pdf-table="true">
          <thead>
            <tr>
              {table.headers.map((header, hIdx) => (
                <th key={hIdx}>{header}</th>
             ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rIdx) => (
              <tr key={rIdx}>
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={cIdx === 0 ? 'font-bold text-slate-950' : ''}
                  >
                    {cell}
                  </td>
               ))}
              </tr>
           ))}
          </tbody>
        </table>
      </div>
    </div>
 );

  const inkClass =
    options.inkMode === 'bw'
      ? 'bw-mode'
      : options.inkMode === 'eco-color'
        ? 'eco-color-mode'
        : '';

  return (
    <article
      ref={sheetRef}
      id={`chapter-sheet-${chapter.id}`}
      data-chapter-id={chapter.id}
      data-layout-columns={options.layoutColumns}
      style={
        {
          '--base-font': `${options.fontSizePx}px`,
          '--line-h': String(options.lineHeight),
          '--sheet-pad': `${options.marginMm}mm`,
        } as React.CSSProperties
      }
      className={`a4-sheet mx-auto mb-8 ${
        options.fontFamily === 'kalam' ? 'font-kalam' : 'font-noto'
      } ${inkClass} ${options.marginMm <= 6 ? 'tight-mode' : ''} ${
        !options.includeTables ? 'hide-tables' : ''
      } ${!options.includeDiagram ? 'hide-diagrams' : ''} ${
        !options.showAnswers ? 'hide-answers' : ''
      }`}
    >
      {/* Optional Custom Student Name / Roll No. Header */}
      {options.showStudentHeader && (
        <div
          data-pdf-block
          data-pdf-gap="1.5"
          className="student-running-header"
        >
          <span>
            नाम (Student Name):{' '}
            <span className="student-field">
              {options.studentName.trim() || '________________________'}
            </span>
          </span>
          <span>
            रोल नं. (Roll No.):{' '}
            <span className="student-field tabular-nums">
              {options.studentRollNo.trim() || '____________'}
            </span>
          </span>
          <span className="text-slate-600">
            BSEB कक्षा 12 {subject.nameHindi} · अध्याय {chapter.id}
          </span>
        </div>
     )}

      {/* Unified Header Banner */}
      <header data-pdf-block data-pdf-gap="2.5" className="header-banner">
        <div className="sub-top">
          बिहार बोर्ड (BSEB) कक्षा 12 {subject.nameHindi} — 100% NCERT सत्यापित रिवीजन नोट्स
        </div>
        <h1>
          अध्याय {chapter.id} : {chapter.titleHindi} ({chapter.titleEnglish})
        </h1>
        <div className="meta-line">
          {chapter.unitLabel} · परीक्षा भार: {chapter.bsebMarksRange} · 2011–2026 विगत वर्ष प्रश्न बैंक सहित
        </div>
      </header>

      {/* Main Revision Notes Container:
          - 1-Col Standard: renders notes-body-source directly
          - 2-Col Ultra-Compact: hides notes-body-source & renders strict page-by-page sequential 2-col A4 pages in two-col-pages-host */}
      <div
        id={`chapter-${chapter.id}-notes`}
        className={`notes-body ${isTwoCol ? 'two-col-active' : ''}`}
      >
        <div
          ref={packedHostRef}
          className="two-col-pages-host"
          style={{ display: isTwoCol ? 'block' : 'none' }}
        />
        <div
          ref={sourceNotesRef}
          className={`notes-body-source ${isTwoCol ? 'is-packed-hidden' : ''}`}
        >
        {subject.id === 'biology' && chapter.id === 1 ? (
          <Chapter1FullNotes options={options} />
       ) : subject.id === 'biology' && chapter.id === 2 ? (
          <Chapter2FullNotes options={options} />
       ) : subject.id === 'biology' && chapter.id === 3 ? (
          <Chapter3FullNotes options={options} />
       ) : subject.id === 'biology' && chapter.id === 4 ? (
          <Chapter4FullNotes options={options} />
       ) : subject.id === 'biology' && chapter.id === 5 ? (
          <Chapter5FullNotes options={options} />
       ) : subject.id === 'biology' && chapter.id === 6 ? (
          <Chapter6FullNotes options={options} />
       ) : subject.id === 'biology' && chapter.id === 7 ? (
          <Chapter7FullNotes options={options} />
       ) : subject.id === 'biology' && chapter.id === 8 ? (
          <Chapter8FullNotes options={options} />
       ) : subject.id === 'biology' && chapter.id === 9 ? (
          <Chapter9FullNotes options={options} />
       ) : subject.id === 'biology' && chapter.id === 10 ? (
          <Chapter10FullNotes options={options} />
       ) : subject.id === 'biology' && chapter.id === 11 ? (
          <Chapter11FullNotes options={options} />
       ) : subject.id === 'biology' && chapter.id === 12 ? (
          <Chapter12FullNotes options={options} />
       ) : subject.id === 'biology' && chapter.id === 13 ? (
          <Chapter13FullNotes options={options} />
       ) : subject.id === 'biology' && chapter.id === 14 ? (
          <Chapter14FullNotes options={options} />
       ) : subject.id === 'biology' && chapter.id === 15 ? (
          <Chapter15FullNotes options={options} />
       ) : subject.id === 'biology' && chapter.id === 16 ? (
          <Chapter16FullNotes options={options} />
       ) : (
          <>
            {/* Overview */}
            {options.includeOverview && (
          <div data-pdf-block data-pdf-gap="2" className="box-overview">
            <span className="font-bold font-noto text-teal-900">अध्याय सारांश: </span>
            {chapter.overview}
          </div>
       )}

        {/* Blue Flowchart / Mechanism Box */}
        {options.includeKeyPoints && extras && (
          <div
            data-pdf-block
            data-pdf-gap="2.2"
            className="box-flow print-avoid-break"
          >
            <span className="box-title">🔹 {extras.flowchartTitle}</span>
            <div className="flow-chain">
              {flowNodes.map((node, idx) => (
                <React.Fragment key={idx}>
                  <span className="flow-node">{node}</span>
                  {idx < flowNodes.length - 1 && (
                    <span className="flow-arrow">→</span>
                 )}
                </React.Fragment>
             ))}
            </div>
          </div>
       )}

        {/* 1. Key Revision Points (Atomic PDF blocks per subheading + point to eliminate bottom gaps) */}
        {options.includeKeyPoints && (
          <section>
            {renderSectionBanner('1. प्रमुख अवधारणाएँ एवं NCERT रिवीजन बिंदु')}

            {chapter.keyPointGroups.map((group, idx) => (
              <div key={idx} className="mb-2">
                <h3
                  data-pdf-block
                  data-pdf-keep-with-next="true"
                  data-pdf-gap="1"
                  className="sub-heading print-heading"
                >
                  {group.heading}
                </h3>
                <ul className="pl-5 list-disc marker:text-[#14532d] space-y-1">
                  {group.points.map((point, pIdx) => (
                    <li
                      key={pIdx}
                      data-pdf-block
                      data-pdf-gap="1.2"
                      className="pl-0.5"
                    >
                      {point}
                    </li>
                 ))}
                </ul>
              </div>
           ))}

            {/* Red-Bordered VVI Comparison Pair */}
            {extras?.comparisonPair && (
              <div className="box-vvi mt-2">
                <div
                  data-pdf-block
                  data-pdf-keep-with-next="true"
                  data-pdf-gap="1.2"
                  className="box-title"
                >
                  🔥 VVI बोर्ड अंतर (2/5 अंक): {extras.comparisonPair.sectionTitle}
                </div>
                <div
                  data-pdf-block
                  data-pdf-gap="2"
                  className="comparison-grid"
                >
                  <div className="comparison-card">
                    <div className="font-bold font-noto text-[#991b1b] border-b border-dashed border-red-400 pb-0.5 mb-1 text-[0.95em]">
                      {extras.comparisonPair.leftTitle}
                    </div>
                    <ul className="pl-4 list-disc space-y-0.5 text-[0.95em]">
                      {extras.comparisonPair.leftPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                     ))}
                    </ul>
                  </div>

                  <div className="comparison-card">
                    <div className="font-bold font-noto text-[#991b1b] border-b border-dashed border-red-400 pb-0.5 mb-1 text-[0.95em]">
                      {extras.comparisonPair.rightTitle}
                    </div>
                    <ul className="pl-4 list-disc space-y-0.5 text-[0.95em]">
                      {extras.comparisonPair.rightPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                     ))}
                    </ul>
                  </div>
                </div>
              </div>
           )}
          </section>
       )}

        {/* 2. Definitions & Dense NCERT Tables (Row-level pagination — no whole-table break-inside avoid!) */}
        {options.includeDefinitionsAndTable && (
          <section className="mt-2">
            {renderSectionBanner('2. प्रमुख तालिकाएँ एवं महत्वपूर्ण परिभाषाएँ')}

            {renderTable(chapter.table, 'primary-table')}
            {chapter.secondaryTable &&
              renderTable(chapter.secondaryTable, 'secondary-table')}

            {/* Yellow NCERT Verified Highlight Box */}
            {extras?.ncertHighlight && (
              <div
                data-pdf-block
                data-pdf-gap="2"
                className="box-ncert print-avoid-break"
              >
                <span className="box-title">
                  ⭐ NCERT मुख्य तथ्य एवं सत्यापन
                </span>
                <div>{extras.ncertHighlight}</div>
              </div>
           )}

            {/* Key Definitions — row pairs as atomic blocks */}
            <h3
              data-pdf-block
              data-pdf-keep-with-next="true"
              data-pdf-gap="1.2"
              className="sub-heading print-heading mt-2"
            >
              महत्वपूर्ण NCERT परिभाषाएँ (Key Definitions)
            </h3>
            <div className="space-y-1.5">
              {definitionRows.map((pair, pairIdx) => (
                <div
                  key={pairIdx}
                  data-pdf-block
                  data-pdf-gap="1.5"
                  className="def-grid"
                >
                  {pair.map((def, idx) => (
                    <div key={idx} className="def-card">
                      <div className="font-bold font-noto text-slate-950 text-[0.94em]">
                        {def.term}{' '}
                        <span className="font-normal text-slate-600 text-[0.88em]">
                          ({def.englishTerm})
                        </span>
                      </div>
                      <div className="mt-0.5 text-slate-800 text-[0.93em] leading-snug">
                        {def.definition}
                      </div>
                    </div>
                 ))}
                </div>
             ))}
            </div>

            {/* Secondary Comparison */}
            {extras?.secondaryComparison && (
              <div className="box-vvi mt-2">
                <div
                  data-pdf-block
                  data-pdf-keep-with-next="true"
                  data-pdf-gap="1"
                  className="box-title"
                >
                  🔥 VVI तुलना: {extras.secondaryComparison.sectionTitle}
                </div>
                <div
                  data-pdf-block
                  data-pdf-gap="2"
                  className="comparison-grid"
                >
                  <div className="comparison-card">
                    <div className="font-bold font-noto text-[#1e3a8a] text-[0.94em] mb-1">
                      {extras.secondaryComparison.leftTitle}
                    </div>
                    <ul className="pl-4 list-disc space-y-0.5 text-[0.93em]">
                      {extras.secondaryComparison.leftPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                     ))}
                    </ul>
                  </div>
                  <div className="comparison-card">
                    <div className="font-bold font-noto text-[#1e3a8a] text-[0.94em] mb-1">
                      {extras.secondaryComparison.rightTitle}
                    </div>
                    <ul className="pl-4 list-disc space-y-0.5 text-[0.93em]">
                      {extras.secondaryComparison.rightPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                     ))}
                    </ul>
                  </div>
                </div>
              </div>
           )}
          </section>
       )}

        {/* 3. VVI Board Points (Atomic per fact so it never leaves big bottom gaps) */}
        {options.includeFacts && (
          <section className="box-vvi mt-2">
            <div
              data-pdf-block
              data-pdf-keep-with-next="true"
              data-pdf-gap="1.2"
              className="box-title"
            >
              ★ VVI Board Points (बिहार बोर्ड परीक्षा हेतु अति महत्त्वपूर्ण तथ्य)
            </div>
            <ul className="pl-5 list-disc space-y-1 marker:text-red-700">
              {chapter.importantFacts.map((fact, idx) => (
                <li key={idx} data-pdf-block data-pdf-gap="1.2">
                  {fact}
                </li>
             ))}
            </ul>
          </section>
       )}

            {/* 4. Labeled Scientific SVG Diagram with Offline NCERT Photo Loader */}
            {options.includeDiagram &&
              (subject.id === 'biology' ? (
                <div data-pdf-block data-pdf-gap="2.5">
                  <ChapterDiagramBlock
                    chapterId={chapter.id}
                    diagram={chapter.diagram}
                  />
                </div>
             ) : (
                <OfflineDiagramSlot
                  id={`chapter-${chapter.id}-diagram`}
                  caption={chapter.diagram.caption}
                >
                  <svg
                    viewBox="0 0 680 180"
                    xmlns="http://www.w3.org/2000/svg"
                    role="img"
                    aria-label={chapter.diagram.title}
                  >
                    <rect x="0" y="0" width="680" height="180" fill="#ffffff" />
                    <rect
                      x="14"
                      y="10"
                      width="652"
                      height="36"
                      rx="6"
                      fill="#eff6ff"
                      stroke="#1d4ed8"
                      strokeWidth="1.5"
                    />
                    <text
                      x="340"
                      y="26"
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      fill="#1e3a8a"
                    >
                      {chapter.diagram.title}
                    </text>
                    <text
                      x="340"
                      y="40"
                      textAnchor="middle"
                      fontSize="9.5"
                      fill="#334155"
                    >
                      {chapter.diagram.subtitle}
                    </text>
                    {chapter.diagram.labels.slice(0, 2).map((lbl, lIdx) => {
                      const bx = lIdx === 0 ? 28 : 356;
                      return (
                        <g key={lbl.id} transform={`translate(${bx}, 62)`}>
                          <rect
                            x="0"
                            y="0"
                            width="296"
                            height="96"
                            rx="7"
                            fill={lIdx === 0 ? '#ecfdf5' : '#fefce8'}
                            stroke={lIdx === 0 ? '#0f766e' : '#ca8a04'}
                            strokeWidth="1.6"
                          />
                          <circle
                            cx="24"
                            cy="26"
                            r="12"
                            fill={lIdx === 0 ? '#0f766e' : '#b45309'}
                          />
                          <text
                            x="24"
                            y="30"
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight="700"
                            fill="#ffffff"
                          >
                            {lbl.id}
                          </text>
                          <text
                            x="46"
                            y="30"
                            fontSize="11.5"
                            fontWeight="700"
                            fill="#0f172a"
                          >
                            {lbl.label}
                          </text>
                          <text x="16" y="62" fontSize="10.5" fill="#334155">
                            {lbl.detail}
                          </text>
                          <text x="16" y="82" fontSize="9" fill="#64748b">
                            {subject.nameHindi} · अध्याय {chapter.id} (NCERT आरेख स्लॉट)
                          </text>
                        </g>
                     );
                    })}
                    <line
                      x1="324"
                      y1="110"
                      x2="356"
                      y2="110"
                      stroke="#dc2626"
                      strokeWidth="2"
                      strokeDasharray="4 2"
                    />
                  </svg>
                </OfflineDiagramSlot>
             ))}
          </>
       )}
        </div>
      </div>

      {/* 5. Static Print-Ready Merged BSEB PYQ Bank (2011–2026) — NO interactive quiz widget */}
      {hasPyqSection && (
        <section
          id={`chapter-${chapter.id}-pyqs`}
          className={`pyq-section ${
            options.pageBreakBeforePyqs ? 'print-break-before' : ''
          }`}
        >
          <div
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-break-before={options.pageBreakBeforePyqs ? 'true' : 'false'}
            data-pdf-gap="1.8"
            className="pyq-header-box"
          >
            <h2 className="text-[1.12em] font-extrabold font-noto text-[#1e3a8a] m-0">
              बिहार बोर्ड (BSEB) Chapter-wise Merged PYQ Bank (2011–2026)
            </h2>
            <span className="text-[0.82em] font-noto font-semibold text-slate-700">
              अध्याय {chapter.id} · वस्तुनिष्ठ (1 अंक) · लघु उत्तरीय (2 अंक) · दीर्घ उत्तरीय (5 अंक)
            </span>
          </div>

          {/* Section A: Static Print Objective MCQs */}
          {options.includeMcqs && (
            <div className="mb-3 pyq-group-mcq">
              <h3
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1.2"
                className="pyq-sub-banner print-heading"
              >
                A. वस्तुनिष्ठ प्रश्न (Objective PYQs · 2011–2026 · प्रत्येक 1 अंक)
              </h3>

              <div>
                {chapter.mcqs.map((mcq, qIdx) => (
                  <div
                    key={mcq.id}
                    data-pdf-block
                    data-pdf-gap="1.6"
                    className="pyq-mcq-card print-avoid-break"
                  >
                    <div className="pyq-variant-stack">
                      <div className="pyq-variant-line">
                        <span className="font-bold text-slate-950">
                          <span className="font-noto text-[#1e3a8a] mr-1 tabular-nums">
                            {qIdx + 1}.
                          </span>
                          {mcq.question}
                        </span>
                        <span className="yr-tag">[{mcq.year}]</span>
                      </div>
                      {mcq.variants?.map((variant, vIdx) => (
                        <div
                          key={vIdx}
                          className="pyq-variant-line pyq-variant-alt"
                        >
                          <span>
                            <b className="font-noto text-slate-700">अथवा:</b>{' '}
                            {variant.question}
                          </span>
                          <span className="yr-tag">[{variant.year}]</span>
                        </div>
                     ))}
                    </div>

                    {/* Clean static inline (A) (B) (C) (D) options */}
                    <div className="pyq-inline-options">
                      {mcq.options.map((opt, optIdx) => (
                        <span key={optIdx}>
                          <b className="font-noto">{OPTION_LABELS[optIdx]}</b> {opt}
                        </span>
                     ))}
                    </div>

                    <div className="pyq-direct-ans">
                      <span className="pyq-ans-label">
                        उत्तर: {OPTION_LABELS[mcq.correctIndex]}{' '}
                        {mcq.options[mcq.correctIndex]}
                      </span>
                      <span className="mx-1.5 text-slate-400">—</span>
                      <span>{mcq.explanation}</span>
                    </div>
                  </div>
               ))}
              </div>
            </div>
         )}

          {/* Section B: Merged 2-Mark Short Questions */}
          {options.includeShortQuestions && (
            <div className="mb-3 pyq-group-short">
              <h3
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1.2"
                className="pyq-sub-banner print-heading"
              >
                B. लघु उत्तरीय प्रश्न (Short Answer PYQs · 2011–2026 · प्रत्येक 2 अंक)
              </h3>

              <div>
                {chapter.shortQuestions.map((sq, idx) => (
                  <div
                    key={sq.id}
                    data-pdf-block
                    data-pdf-gap="1.8"
                    className="pyq-qa-card print-avoid-break"
                  >
                    <div className="pyq-variant-stack">
                      <div className="pyq-variant-line">
                        <span className="font-bold text-slate-950">
                          <span className="font-noto text-[#991b1b] mr-1 tabular-nums">
                            Q{idx + 1}.
                          </span>
                          {sq.question}
                        </span>
                        <span className="yr-tag">
                          [{sq.year} · {sq.marks} अंक]
                        </span>
                      </div>
                      {sq.variants?.map((variant, vIdx) => (
                        <div
                          key={vIdx}
                          className="pyq-variant-line pyq-variant-alt"
                        >
                          <span>
                            <b className="font-noto text-slate-700">अथवा:</b>{' '}
                            {variant.question}
                          </span>
                          <span className="yr-tag">[{variant.year}]</span>
                        </div>
                     ))}
                    </div>

                    <div className="pyq-direct-ans">
                      <span className="pyq-ans-label block mb-0.5">
                        एकीकृत आदर्श उत्तर:
                      </span>
                      <ul className="pl-4 list-disc space-y-0.5 marker:text-slate-600">
                        {sq.answerPoints.map((pt, pIdx) => (
                          <li key={pIdx}>{pt}</li>
                       ))}
                      </ul>
                    </div>

                    <div className="pyq-blank-ans mt-2 pt-5 border-t border-dashed border-slate-300 text-[11px] font-noto text-slate-400">
                      उत्तर लिखने हेतु स्थान (2 अंक)
                    </div>
                  </div>
               ))}
              </div>
            </div>
         )}

          {/* Section C: Merged 5-Mark Long Questions */}
          {options.includeLongQuestions && (
            <div className="pyq-group-long">
              <h3
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1.2"
                className="pyq-sub-banner print-heading"
              >
                C. दीर्घ उत्तरीय प्रश्न (Long Answer PYQs · 2011–2026 · प्रत्येक 5 अंक)
              </h3>

              <div>
                {chapter.longQuestions.map((lq, idx) => (
                  <div
                    key={lq.id}
                    data-pdf-block
                    data-pdf-gap="2"
                    className="pyq-qa-card print-avoid-break"
                  >
                    <div className="pyq-variant-stack">
                      <div className="pyq-variant-line">
                        <span className="font-bold text-slate-950">
                          <span className="font-noto text-[#991b1b] mr-1 tabular-nums">
                            Q{idx + 1}.
                          </span>
                          {lq.question}
                        </span>
                        <span className="yr-tag">
                          [{lq.year} · {lq.marks} अंक]
                        </span>
                      </div>
                      {lq.variants?.map((variant, vIdx) => (
                        <div
                          key={vIdx}
                          className="pyq-variant-line pyq-variant-alt"
                        >
                          <span>
                            <b className="font-noto text-slate-700">अथवा:</b>{' '}
                            {variant.question}
                          </span>
                          <span className="yr-tag">[{variant.year}]</span>
                        </div>
                     ))}
                    </div>

                    <div className="pyq-direct-ans">
                      <span className="pyq-ans-label block mb-0.5">
                        एकीकृत बिंदुवार आदर्श उत्तर:
                      </span>
                      <ul className="pl-4 list-disc space-y-0.5 marker:text-[#14532d]">
                        {lq.answerPoints.map((pt, pIdx) => (
                          <li key={pIdx}>{pt}</li>
                       ))}
                      </ul>
                    </div>

                    <div className="pyq-blank-ans mt-3 pt-10 border-t border-dashed border-slate-300 text-[11px] font-noto text-slate-400">
                      विस्तृत उत्तर एवं नामांकित चित्र हेतु स्थान (5 अंक)
                    </div>
                  </div>
               ))}
              </div>
            </div>
         )}
        </section>
     )}

      {/* Sheet Footer */}
      <footer
        data-pdf-block
        data-pdf-gap="0"
        className="mt-4 pt-1.5 border-t border-slate-300 flex flex-wrap items-center justify-between gap-2 text-[0.78em] font-noto text-slate-600"
      >
        <span>
          बिहार बोर्ड कक्षा 12 {subject.nameHindi} · अध्याय {chapter.id}: {chapter.titleHindi}
        </span>
        <span>
          {options.showPageNumbers
            ? '2011–2026 PYQs · Page X of Y (Print/PDF)'
            : '2011–2026 Merged PYQs · A4 Print-Ready'}
        </span>
      </footer>
    </article>
 );
};
