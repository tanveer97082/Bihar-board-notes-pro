import React from 'react';
import {
  ChapterData,
  ExportScopeMode,
  PrintOptions,
  SubjectConfig,
  UnitInfo,
} from '../types/biology';

interface BookletTocSheetProps {
  subject: SubjectConfig;
  scope: ExportScopeMode;
  chapters: ChapterData[];
  units: UnitInfo[];
  selectedUnit?: UnitInfo;
  options: PrintOptions;
  onJumpToChapter?: (chapterId: number) => void;
}

export const BookletTocSheet: React.FC<BookletTocSheetProps> = ({
  subject,
  scope,
  chapters,
  units,
  selectedUnit,
  options,
  onJumpToChapter,
}) => {
  if (scope === 'single' || chapters.length <= 1) return null;

  const isFullBook = scope === 'book';
  const groupedUnits = units
    .map((unit) => ({
      unit,
      chapters: chapters.filter((c) => c.unitId === unit.id),
    }))
    .filter((g) => g.chapters.length > 0);

  const bookletHeading = isFullBook
    ? `बिहार बोर्ड कक्षा 12 ${subject.nameHindi} — संपूर्ण पुस्तक रिवीजन बुकलेट (अध्याय 1–${subject.chapters.length})`
    : `${selectedUnit?.roman ?? ''} : ${selectedUnit?.titleHindi ?? ''} (${selectedUnit?.titleEnglish ?? ''}) — इकाई बुकलेट`;

  const bookletMeta = isFullBook
    ? `${subject.units.length} इकाइयाँ · ${subject.chapters.length} अध्याय · 2011–2026 विगत वर्ष प्रश्न बैंक (PYQs) · ${subject.totalMarksLabel}`
    : `${chapters.length} अध्याय शामिल · परीक्षा भार: ${selectedUnit?.bsebWeightage ?? ''} · 100% NCERT सत्यापित + 2011–2026 PYQs`;

  const inkClass =
    options.inkMode === 'bw'
      ? 'bw-mode'
      : options.inkMode === 'eco-color'
        ? 'eco-color-mode'
        : '';

  return (
    <article
      id="booklet-toc-sheet"
      data-toc-sheet="true"
      style={
        {
          '--base-font': `${options.fontSizePx}px`,
          '--line-h': String(options.lineHeight),
          '--sheet-pad': `${options.marginMm}mm`,
        } as React.CSSProperties
      }
      className={`a4-sheet a4-toc-sheet mx-auto mb-8 ${
        options.fontFamily === 'kalam' ? 'font-kalam' : 'font-noto'
      } ${inkClass} ${options.marginMm <= 6 ? 'tight-mode' : ''}`}
    >
      {options.showStudentHeader && (
        <div className="student-running-header">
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
            BSEB कक्षा 12 {subject.nameHindi} बुकलेट
          </span>
        </div>
     )}

      <header className="header-banner">
        <div className="sub-top">
          बिहार बोर्ड (BSEB) इंटरमीडिएट परीक्षा — सरल क्लास नोट्स एवं रिवीजन संकलन ({subject.nameHindi})
        </div>
        <h1>{bookletHeading}</h1>
        <div className="meta-line">{bookletMeta}</div>
      </header>

      <div className="box-overview">
        <span className="font-bold font-noto text-teal-900">इस बुकलेट की खासियत: </span>
        सभी अध्यायों को सरल, बोलचाल वाली क्लास नोट्स की हिंदी भाषा में तैयार किया गया है ताकि विद्यार्थी बिना रटे आसानी से याद कर सकें। हर अध्याय के साथ नामांकित SVG आरेख, NCERT सत्यापित तथ्य और 2011–2026 के सभी एकीकृत बिहार बोर्ड PYQs शामिल हैं।
      </div>

      <h2 className="sec-banner">
        विषय-सूची (Table of Contents) — अध्याय पर क्लिक करके सीधे जाएँ
      </h2>

      <table className="toc-table">
        <thead>
          <tr>
            <th style={{ width: '10%' }}>अध्याय</th>
            <th style={{ width: '56%' }}>अध्याय का नाम (हिंदी व अंग्रेजी)</th>
            <th style={{ width: '18%' }}>BSEB भार</th>
            <th style={{ width: '16%' }}>पृष्ठ / लिंक</th>
          </tr>
        </thead>
        <tbody>
          {groupedUnits.map(({ unit, chapters: unitChapters }) => (
            <React.Fragment key={unit.id}>
              <tr className="toc-unit-row">
                <td colSpan={4}>
                  {unit.roman} — {unit.titleHindi} ({unit.titleEnglish}) · कुल भार: {unit.bsebWeightage}
                </td>
              </tr>
              {unitChapters.map((ch) => (
                <tr key={ch.id} data-toc-chapter-id={ch.id}>
                  <td className="font-bold tabular-nums">
                    अध्याय {String(ch.id).padStart(2, '0')}
                  </td>
                  <td>
                    <a
                      href={`#chapter-sheet-${ch.id}`}
                      onClick={(e) => {
                        if (onJumpToChapter) {
                          e.preventDefault();
                          onJumpToChapter(ch.id);
                        }
                      }}
                      className="toc-link"
                    >
                      {ch.titleHindi}
                    </a>{' '}
                    <span className="text-[0.86em] text-slate-600">
                      ({ch.titleEnglish})
                    </span>
                  </td>
                  <td className="tabular-nums">{ch.bsebMarksRange}</td>
                  <td
                    className="tabular-nums font-semibold text-[#1e3a8a]"
                    data-toc-page-cell={ch.id}
                  >
                    <a
                      href={`#chapter-sheet-${ch.id}`}
                      onClick={(e) => {
                        if (onJumpToChapter) {
                          e.preventDefault();
                          onJumpToChapter(ch.id);
                        }
                      }}
                      className="toc-link"
                    >
                      पढ़ें →
                    </a>
                  </td>
                </tr>
             ))}
            </React.Fragment>
         ))}
        </tbody>
      </table>

      <footer className="mt-5 pt-2 border-t border-slate-300 flex flex-wrap items-center justify-between gap-2 text-[0.8em] font-noto text-slate-700">
        <span>
          बिहार बोर्ड कक्षा 12 {subject.nameHindi} · ऑफलाइन A4 प्रिंट-रेडी बुकलेट
        </span>
        <span>2011–2026 Merged PYQs</span>
      </footer>
    </article>
 );
};
