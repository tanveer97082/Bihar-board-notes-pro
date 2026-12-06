import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { ChapterData, PrintOptions } from '../types/biology';
import { CHAPTER_EXTRAS } from '../data/chapterExtras';
import { ChapterDiagramBlock } from './diagrams/ChapterDiagramBlock';

interface A4RevisionSheetProps {
  chapter: ChapterData;
  options: PrintOptions;
}

const OPTION_LABELS = ['(A)', '(B)', '(C)', '(D)'] as const;

export const A4RevisionSheet: React.FC<A4RevisionSheetProps> = ({
  chapter,
  options,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const extras = CHAPTER_EXTRAS[chapter.id];
  const isBoard = options.themeStyle === 'board-notes';

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = chapter.mcqs.filter(
    (q) => selectedAnswers[q.id] === q.correctIndex
  ).length;

  const hasPyqSection =
    options.includeMcqs ||
    options.includeShortQuestions ||
    options.includeLongQuestions;

  const renderSectionBanner = (title: string) =>
    isBoard ? (
      <h2 className="print-heading bg-[#1b5e20] text-white px-3 py-1 rounded-[5px] text-[16.5px] font-bold mt-4 mb-2">
        {title}
      </h2>
    ) : (
      <div className="print-heading border-b border-slate-200 pb-1 mt-5 mb-2.5">
        <h2 className="text-[16px] font-bold text-teal-900">{title}</h2>
      </div>
    );

  const renderTable = (table: ChapterData['table']) => (
    <div className="print-avoid-break my-3">
      <div
        className={`text-[13.5px] font-bold mb-1.5 ${
          isBoard ? 'text-[#0d47a1]' : 'text-slate-900'
        }`}
      >
        {table.title}
      </div>
      <div className="overflow-x-auto">
        <table
          className={`w-full border-collapse text-[13px] ${
            isBoard ? 'border-[1.5px] border-[#222]' : 'border border-slate-200'
          }`}
        >
          <thead>
            <tr
              className={
                isBoard
                  ? 'bg-[#e3f2fd] text-[#0d47a1]'
                  : 'bg-slate-100 text-slate-900'
              }
            >
              {table.headers.map((header, hIdx) => (
                <th
                  key={hIdx}
                  className={`px-2.5 py-1.5 font-bold text-center ${
                    isBoard
                      ? 'border-[1.5px] border-[#222]'
                      : 'border border-slate-200 text-left'
                  }`}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className={
                  rIdx % 2 === 1
                    ? isBoard
                      ? 'bg-[#fafafa]'
                      : 'bg-slate-50/60'
                    : 'bg-white'
                }
              >
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`px-2.5 py-1.5 align-top tabular-nums ${
                      isBoard
                        ? 'border-[1.5px] border-[#222] text-center'
                        : 'border border-slate-200 text-left'
                    } ${cIdx === 0 ? 'font-bold text-slate-950' : 'text-slate-800'}`}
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

  return (
    <article
      className={`a4-sheet mx-auto mb-8 ${
        options.fontFamily === 'kalam' ? 'font-kalam' : 'font-noto'
      } ${
        options.density === 'compact' ? 'density-compact' : 'density-standard'
      }`}
    >
      {/* Header Box */}
      {isBoard ? (
        <header className="border-[2.5px] border-black rounded-lg px-4 py-2.5 text-center bg-[#f4f7ff] mb-3.5">
          <h1 className="text-[22px] sm:text-[24px] font-bold text-[#0d47a1] leading-snug m-0">
            अध्याय - {chapter.id}: {chapter.titleHindi} ({chapter.titleEnglish})
          </h1>
          <p className="mt-1 text-[12.5px] font-bold text-[#333]">
            Class 12 Biology · Bihar Board (BSEB) Special Revision Notes · NCERT Verified · {chapter.unitLabel} · भार: {chapter.bsebMarksRange}
          </p>
        </header>
      ) : (
        <header className="pb-3.5 border-b-2 border-slate-900 mb-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-slate-600 mb-1.5">
            <span>
              बिहार विद्यालय परीक्षा समिति (BSEB) · कक्षा 12 जीव विज्ञान · NCERT आधारित रिवीजन नोट्स
            </span>
            <span className="font-mono-sci tabular-nums font-medium text-teal-800">
              {chapter.unitLabel} · परीक्षा भार: {chapter.bsebMarksRange}
            </span>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h1 className="text-[22px] sm:text-[25px] font-bold text-slate-950 tracking-tight leading-snug">
              अध्याय {chapter.id}: {chapter.titleHindi}
            </h1>
            <span className="text-[13px] font-medium text-slate-500">
              {chapter.titleEnglish}
            </span>
          </div>
        </header>
      )}

      {/* Overview */}
      {options.includeOverview && (
        <section id={`chapter-${chapter.id}-notes`} className="mt-2">
          <p
            className={`px-3.5 py-2.5 rounded-md ${
              isBoard
                ? 'bg-[#fafafa] border border-slate-300 text-[#111]'
                : 'bg-slate-50 border border-slate-200 text-slate-800'
            }`}
          >
            <span className="font-bold text-slate-950">अध्याय सारांश: </span>
            {chapter.overview}
          </p>
        </section>
      )}

      {/* Flowchart Strip */}
      {options.includeKeyPoints && extras && (
        <div
          className={`print-avoid-break my-3 px-3 py-2 rounded-md text-center font-bold text-[13.5px] ${
            isBoard
              ? 'border-[1.5px] border-dashed border-[#1565c0] bg-[#f0f8ff] text-[#0d47a1]'
              : 'border border-teal-200 bg-teal-50/40 text-teal-950'
          }`}
        >
          <span>{extras.flowchartTitle}: </span>
          <span className="text-slate-900">{extras.flowchartSteps}</span>
        </div>
      )}

      {/* 1. Key Revision Points */}
      {options.includeKeyPoints && (
        <section className="mt-2">
          {renderSectionBanner('1. प्रमुख अवधारणाएँ एवं NCERT रिवीजन बिंदु')}
          <div className="space-y-3">
            {chapter.keyPointGroups.map((group, idx) => (
              <div key={idx} className="print-avoid-break">
                <h3
                  className={
                    isBoard
                      ? 'text-[#b71c1c] border-b-[1.5px] border-dashed border-[#b71c1c] inline-block text-[15px] font-bold mb-1.5'
                      : 'text-[14px] font-bold text-slate-900 mb-1.5'
                  }
                >
                  {group.heading}
                </h3>
                <ul className="space-y-1 pl-5 list-disc marker:text-[#1b5e20] text-[#111]">
                  {group.points.map((point, pIdx) => (
                    <li key={pIdx} className="pl-0.5">
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* 2-Column Comparison Grid */}
          {extras?.comparisonPair && (
            <div className="print-avoid-break mt-3">
              <div className="text-[13.5px] font-bold text-[#0d47a1] mb-1.5">
                तुलनात्मक सार: {extras.comparisonPair.sectionTitle}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div
                  className={`rounded-md p-2.5 ${
                    isBoard
                      ? 'border-[1.5px] border-[#444] bg-[#fafafa]'
                      : 'border border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <h3
                    className={
                      isBoard
                        ? 'text-[#b71c1c] border-b-[1.5px] border-dashed border-[#b71c1c] inline-block text-[14.5px] font-bold mb-1'
                        : 'text-[14px] font-bold text-slate-900 mb-1'
                    }
                  >
                    {extras.comparisonPair.leftTitle}
                  </h3>
                  <ul className="space-y-1 pl-4 list-disc text-[13.25px] text-[#111]">
                    {extras.comparisonPair.leftPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>

                <div
                  className={`rounded-md p-2.5 ${
                    isBoard
                      ? 'border-[1.5px] border-[#444] bg-[#fafafa]'
                      : 'border border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <h3
                    className={
                      isBoard
                        ? 'text-[#b71c1c] border-b-[1.5px] border-dashed border-[#b71c1c] inline-block text-[14.5px] font-bold mb-1'
                        : 'text-[14px] font-bold text-slate-900 mb-1'
                    }
                  >
                    {extras.comparisonPair.rightTitle}
                  </h3>
                  <ul className="space-y-1 pl-4 list-disc text-[13.25px] text-[#111]">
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

      {/* 2. Definitions & NCERT Tables */}
      {options.includeDefinitionsAndTable && (
        <section className="mt-4">
          {renderSectionBanner('2. प्रमुख तालिकाएँ एवं महत्वपूर्ण परिभाषाएँ')}

          {renderTable(chapter.table)}
          {chapter.secondaryTable && renderTable(chapter.secondaryTable)}

          {/* Yellow NCERT Correction / Highlight Strip */}
          {extras?.ncertHighlight && (
            <div
              className={`print-avoid-break my-2.5 px-3 py-2 rounded font-bold text-[13.25px] ${
                isBoard
                  ? 'bg-[#fff9c4] border border-[#fbc02d] text-[#111]'
                  : 'bg-amber-50 border border-amber-200 text-amber-950'
              }`}
            >
              {extras.ncertHighlight}
            </div>
          )}

          {/* Key Definitions */}
          <div className="print-avoid-break mt-3">
            <h3
              className={
                isBoard
                  ? 'text-[#b71c1c] border-b-[1.5px] border-dashed border-[#b71c1c] inline-block text-[14.5px] font-bold mb-2'
                  : 'text-[14.5px] font-bold text-slate-900 mb-2'
              }
            >
              महत्वपूर्ण NCERT परिभाषाएँ (Key Definitions)
            </h3>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {chapter.definitions.map((def, idx) => (
                <div
                  key={idx}
                  className={`rounded-md p-2.5 bg-white ${
                    isBoard
                      ? 'border border-[#444]'
                      : 'border border-slate-200'
                  }`}
                >
                  <dt className="font-bold text-slate-950 text-[13.5px]">
                    {def.term}{' '}
                    <span className="font-normal text-slate-600 text-[12px]">
                      ({def.englishTerm})
                    </span>
                  </dt>
                  <dd className="mt-0.5 text-slate-800 text-[13px] leading-snug">
                    {def.definition}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Secondary Comparison (e.g., Menstrual vs Oestrus in Ch 1) */}
          {extras?.secondaryComparison && (
            <div className="print-avoid-break mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-md p-2.5 border-[1.5px] border-[#444] bg-[#fafafa]">
                <div className="font-bold text-[#0d47a1] text-[13.5px] mb-1">
                  {extras.secondaryComparison.leftTitle}
                </div>
                <ul className="space-y-0.5 pl-4 list-disc text-[13px] text-[#111]">
                  {extras.secondaryComparison.leftPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-md p-2.5 border-[1.5px] border-[#444] bg-[#fafafa]">
                <div className="font-bold text-[#0d47a1] text-[13.5px] mb-1">
                  {extras.secondaryComparison.rightTitle}
                </div>
                <ul className="space-y-0.5 pl-4 list-disc text-[13px] text-[#111]">
                  {extras.secondaryComparison.rightPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>
      )}

      {/* 3. VVI Board Points */}
      {options.includeFacts && (
        <section
          className={`print-avoid-break mt-4 rounded-md p-3 ${
            isBoard
              ? 'bg-[#ffebee] border-[1.5px] border-[#e53935] text-[#111]'
              : 'bg-teal-50/40 border border-teal-200 text-slate-800'
          }`}
        >
          <h2
            className={`text-[15px] font-bold mb-1.5 ${
              isBoard ? 'text-[#b71c1c]' : 'text-teal-950'
            }`}
          >
            ★ VVI Board Points (बिहार बोर्ड परीक्षा हेतु अति महत्त्वपूर्ण तथ्य)
          </h2>
          <ul className="space-y-1 pl-4 list-disc text-[13.5px]">
            {chapter.importantFacts.map((fact, idx) => (
              <li key={idx}>{fact}</li>
            ))}
          </ul>
        </section>
      )}

      {/* 4. Labeled Scientific SVG Diagram */}
      {options.includeDiagram && (
        <ChapterDiagramBlock
          chapterId={chapter.id}
          diagram={chapter.diagram}
          isBoardStyle={isBoard}
        />
      )}

      {/* 5. BSEB Previous Year Questions (PYQs) */}
      {hasPyqSection && (
        <section
          id={`chapter-${chapter.id}-pyqs`}
          className={`mt-5 rounded-lg p-3.5 ${
            options.pageBreakBeforePyqs ? 'print-break-before' : ''
          } ${
            isBoard
              ? 'border-2 border-[#0d47a1] bg-[#f8faff]'
              : 'border-t-2 border-slate-900 bg-white px-0'
          }`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3 pb-1.5 border-b border-blue-200">
            <h2
              className={`text-[16.5px] font-bold ${
                isBoard ? 'text-[#0d47a1]' : 'text-slate-950'
              }`}
            >
              बिहार बोर्ड (BSEB) Chapter-wise PYQs (2015–2025)
            </h2>
            <span className="text-[12px] text-slate-600">
              अध्याय {chapter.id} · वस्तुनिष्ठ (1 अंक) · लघु उत्तरीय (2 अंक) · दीर्घ उत्तरीय (5 अंक)
            </span>
          </div>

          {/* Section A: Objective MCQs */}
          {options.includeMcqs && (
            <div className="mb-5">
              <div className="print-heading flex flex-wrap items-center justify-between gap-2 mb-2">
                <h3
                  className={`text-[14.5px] font-bold ${
                    isBoard ? 'text-[#1b5e20]' : 'text-teal-900'
                  }`}
                >
                  A. वस्तुनिष्ठ प्रश्न (Objective PYQs · प्रत्येक 1 अंक)
                </h3>
                {answeredCount > 0 && (
                  <div className="no-print flex items-center gap-3 text-[12px]">
                    <span className="font-bold text-[#1b5e20] tabular-nums">
                      अभ्यास स्कोर: {correctCount} / {answeredCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedAnswers({})}
                      className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-950 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      रीसेट
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                {chapter.mcqs.map((mcq, qIdx) => {
                  const picked = selectedAnswers[mcq.id];
                  const isAnswered = picked !== undefined;

                  return (
                    <div
                      key={mcq.id}
                      className="print-avoid-break border border-slate-300 rounded-md p-2.5 bg-white"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                        <p className="font-bold text-slate-950">
                          <span className="tabular-nums mr-1.5 text-[#0d47a1]">
                            {qIdx + 1}.
                          </span>
                          {mcq.question}
                        </p>
                        <span className="text-[11.5px] font-bold text-[#b71c1c] tabular-nums shrink-0">
                          [{mcq.year}]
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[13px]">
                        {mcq.options.map((opt, optIdx) => {
                          const isCorrectOption = optIdx === mcq.correctIndex;
                          const isPicked = picked === optIdx;

                          let btnStyle =
                            'border-slate-200 bg-slate-50/60 text-slate-900 hover:border-[#0d47a1] hover:bg-blue-50/40';
                          if (isAnswered) {
                            if (isCorrectOption) {
                              btnStyle =
                                'border-[#1b5e20] bg-emerald-50 text-[#1b5e20] font-bold';
                            } else if (isPicked && !isCorrectOption) {
                              btnStyle =
                                'border-rose-500 bg-rose-50 text-rose-900';
                            } else {
                              btnStyle =
                                'border-slate-200 bg-white text-slate-500';
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() =>
                                setSelectedAnswers((prev) => ({
                                  ...prev,
                                  [mcq.id]: optIdx,
                                }))
                              }
                              className={`text-left px-2.5 py-1 rounded border transition-colors flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
                            >
                              <span>
                                <span className="font-bold mr-1">
                                  {OPTION_LABELS[optIdx]}
                                </span>
                                {opt}
                              </span>
                              {isAnswered && isCorrectOption && (
                                <CheckCircle2 className="w-4 h-4 text-[#1b5e20] shrink-0 no-print" />
                              )}
                              {isAnswered && isPicked && !isCorrectOption && (
                                <XCircle className="w-4 h-4 text-rose-600 shrink-0 no-print" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {(options.showAnswers || isAnswered) && (
                        <div className="mt-1.5 pt-1.5 border-t border-slate-100 text-[12.5px] text-slate-800">
                          <span className="font-bold text-[#1b5e20]">
                            उत्तर: {OPTION_LABELS[mcq.correctIndex]}{' '}
                            {mcq.options[mcq.correctIndex]}
                          </span>
                          <span className="mx-1.5 text-slate-400">—</span>
                          <span>{mcq.explanation}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {options.showAnswers && (
                <div className="mt-2.5 px-3 py-1.5 bg-[#e3f2fd] border border-[#0d47a1]/30 rounded text-[12px] text-[#0d47a1] print-avoid-break">
                  <span className="font-bold mr-2">वस्तुनिष्ठ उत्तर कुंजी:</span>
                  {chapter.mcqs.map((mcq, idx) => (
                    <span
                      key={mcq.id}
                      className="inline-block mr-3 tabular-nums font-semibold"
                    >
                      {idx + 1}-{OPTION_LABELS[mcq.correctIndex]}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Section B: 2-Mark Short Questions */}
          {options.includeShortQuestions && (
            <div className="mb-5">
              <h3
                className={`print-heading text-[14.5px] font-bold mb-2 ${
                  isBoard ? 'text-[#1b5e20]' : 'text-teal-900'
                }`}
              >
                B. लघु उत्तरीय प्रश्न (Short Answer PYQs · प्रत्येक 2 अंक)
              </h3>
              <div className="space-y-2.5">
                {chapter.shortQuestions.map((sq, idx) => (
                  <div
                    key={sq.id}
                    className="print-avoid-break border border-slate-300 rounded-md p-2.5 bg-white"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-bold text-slate-950">
                        <span className="text-[#0d47a1] mr-1.5 tabular-nums">
                          Q{idx + 1}.
                        </span>
                        {sq.question}
                      </p>
                      <span className="text-[11.5px] font-bold text-[#b71c1c] tabular-nums shrink-0">
                        [{sq.year} · {sq.marks} अंक]
                      </span>
                    </div>

                    {options.showAnswers ? (
                      <div className="mt-1.5 pt-1.5 border-t border-slate-100 text-[#111]">
                        <span className="font-bold text-[#1b5e20] text-[12.5px] block mb-0.5">
                          आदर्श उत्तर:
                        </span>
                        <ul className="space-y-0.5 pl-4 list-disc marker:text-slate-500">
                          {sq.answerPoints.map((pt, pIdx) => (
                            <li key={pIdx}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <div className="mt-3 pt-6 border-t border-dashed border-slate-300 text-[11px] text-slate-400">
                        उत्तर लिखने हेतु स्थान (2 अंक)
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section C: 5-Mark Long Questions */}
          {options.includeLongQuestions && (
            <div>
              <h3
                className={`print-heading text-[14.5px] font-bold mb-2 ${
                  isBoard ? 'text-[#1b5e20]' : 'text-teal-900'
                }`}
              >
                C. दीर्घ उत्तरीय प्रश्न (Long Answer PYQs · प्रत्येक 5 अंक)
              </h3>
              <div className="space-y-3">
                {chapter.longQuestions.map((lq, idx) => (
                  <div
                    key={lq.id}
                    className="print-avoid-break border border-slate-300 rounded-md p-3 bg-white"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-bold text-slate-950">
                        <span className="text-[#0d47a1] mr-1.5 tabular-nums">
                          Q{idx + 1}.
                        </span>
                        {lq.question}
                      </p>
                      <span className="text-[11.5px] font-bold text-[#b71c1c] tabular-nums shrink-0">
                        [{lq.year} · {lq.marks} अंक]
                      </span>
                    </div>

                    {options.showAnswers ? (
                      <div className="mt-1.5 pt-1.5 border-t border-slate-100 text-[#111]">
                        <span className="font-bold text-[#1b5e20] text-[12.5px] block mb-1">
                          आदर्श बिंदुवार उत्तर:
                        </span>
                        <ul className="space-y-1 pl-4 list-disc marker:text-[#1b5e20]">
                          {lq.answerPoints.map((pt, pIdx) => (
                            <li key={pIdx}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <div className="mt-4 pt-12 border-t border-dashed border-slate-300 text-[11px] text-slate-400">
                        विस्तृत उत्तर एवं नामांकित चित्र हेतु स्थान (5 अंक)
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Quiet Sheet Footer */}
      <footer className="mt-5 pt-2 border-t border-slate-300 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
        <span>
          बिहार बोर्ड कक्षा 12 जीव विज्ञान · अध्याय {chapter.id}: {chapter.titleHindi}
        </span>
        <span>NCERT Verified · A4 Print-Ready Revision Notes</span>
      </footer>
    </article>
  );
};
