import React, { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { ALL_CHAPTERS, UNITS } from '../data';

interface ChapterSidebarProps {
  activeChapterId: number;
  onSelectChapter: (id: number) => void;
  bookletMode: boolean;
  selectedForBooklet: number[];
  onToggleBookletChapter: (id: number) => void;
  onSelectAllBooklet: () => void;
  onClearBooklet: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const ChapterSidebar: React.FC<ChapterSidebarProps> = ({
  activeChapterId,
  onSelectChapter,
  bookletMode,
  selectedForBooklet,
  onToggleBookletChapter,
  onSelectAllBooklet,
  onClearBooklet,
  mobileOpen,
  onCloseMobile,
}) => {
  const [query, setQuery] = useState('');

  const filteredByUnit = useMemo(() => {
    const q = query.trim().toLowerCase();
    return UNITS.map((unit) => {
      const chapters = ALL_CHAPTERS.filter((ch) => {
        if (ch.unitId !== unit.id) return false;
        if (!q) return true;
        return (
          ch.titleHindi.toLowerCase().includes(q) ||
          ch.titleEnglish.toLowerCase().includes(q) ||
          String(ch.id) === q ||
          `अध्याय ${ch.id}`.includes(q)
        );
      });
      return { unit, chapters };
    }).filter((group) => group.chapters.length > 0);
  }, [query]);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Search & Booklet Summary */}
      <div className="p-4 border-b border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-[14px] font-bold text-slate-900">
              सभी 16 NCERT अध्याय
            </h2>
            <p className="text-[12px] text-slate-500">
              इकाई VI से X · कुल 70 अंक सिद्धांत
            </p>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
            aria-label="अध्याय सूची बंद करें"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="अध्याय खोजें (हिंदी / संख्या)..."
            className="w-full pl-9 pr-3 py-2 text-[13px] bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-700 focus:bg-white transition-colors"
          />
        </div>

        {bookletMode && (
          <div className="pt-1 flex items-center justify-between text-[12px] border-t border-slate-100">
            <span className="text-slate-700 font-medium tabular-nums">
              चयनित: {selectedForBooklet.length} / 16 अध्याय
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSelectAllBooklet}
                className="text-teal-700 hover:underline font-medium cursor-pointer whitespace-nowrap"
              >
                सभी चुनें
              </button>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onClearBooklet}
                className="text-slate-500 hover:text-slate-800 cursor-pointer whitespace-nowrap"
              >
                केवल वर्तमान
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Chapter List Grouped by Units */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        {filteredByUnit.length === 0 ? (
          <p className="text-[13px] text-slate-500 px-2 py-4 text-center">
            कोई अध्याय नहीं मिला।
          </p>
        ) : (
          filteredByUnit.map(({ unit, chapters }) => (
            <div key={unit.id}>
              <div className="px-2 mb-1.5 flex items-baseline justify-between gap-2">
                <span className="text-[11.5px] font-bold text-slate-500">
                  {unit.roman} · {unit.titleHindi}
                </span>
                <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                  {unit.bsebWeightage}
                </span>
              </div>

              <div className="space-y-0.5">
                {chapters.map((ch) => {
                  const isActive = !bookletMode && activeChapterId === ch.id;
                  const isChecked = selectedForBooklet.includes(ch.id);

                  return (
                    <div key={ch.id} className="flex items-center gap-1.5">
                      {bookletMode && (
                        <button
                          type="button"
                          onClick={() => onToggleBookletChapter(ch.id)}
                          aria-label={`अध्याय ${ch.id} प्रिंट बुकलेट में शामिल करें`}
                          className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                            isChecked
                              ? 'bg-teal-700 border-teal-700 text-white'
                              : 'bg-white border-slate-300 hover:border-teal-600'
                          }`}
                        >
                          {isChecked && <Check className="w-3.5 h-3.5" />}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (bookletMode) {
                            onToggleBookletChapter(ch.id);
                          } else {
                            onSelectChapter(ch.id);
                            onCloseMobile();
                          }
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-md transition-colors cursor-pointer ${
                          isActive || (bookletMode && isChecked)
                            ? 'bg-teal-50 text-teal-950 font-semibold'
                            : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-950'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <span
                            className={`text-[12px] font-mono-sci tabular-nums mt-0.5 shrink-0 ${
                              isActive || (bookletMode && isChecked)
                                ? 'text-teal-700 font-semibold'
                                : 'text-slate-400'
                            }`}
                          >
                            {String(ch.id).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[13.5px] leading-snug">
                              {ch.titleHindi}
                            </div>
                            <div className="text-[11px] text-slate-500 font-normal truncate">
                              {ch.titleEnglish} · {ch.bsebMarksRange}
                            </div>
                          </div>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-[296px] shrink-0 h-[calc(100vh-57px)] sticky top-[57px] no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-[300px] max-w-[85vw] h-full bg-white shadow-xl z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
