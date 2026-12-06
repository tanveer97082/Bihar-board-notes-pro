import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  List,
  Printer,
} from 'lucide-react';
import { PrintOptions } from '../types/biology';

interface WorkspaceToolbarProps {
  activeChapterId: number;
  onPrevChapter: () => void;
  onNextChapter: () => void;
  options: PrintOptions;
  onUpdateOptions: (partial: Partial<PrintOptions>) => void;
  bookletMode: boolean;
  onToggleBookletMode: () => void;
  selectedBookletCount: number;
  onOpenMobileSidebar: () => void;
  onPrint: () => void;
  onExportHtml: () => void;
}

export const WorkspaceToolbar: React.FC<WorkspaceToolbarProps> = ({
  activeChapterId,
  onPrevChapter,
  onNextChapter,
  options,
  onUpdateOptions,
  bookletMode,
  onToggleBookletMode,
  selectedBookletCount,
  onOpenMobileSidebar,
  onPrint,
  onExportHtml,
}) => {
  const sectionButtons: { key: keyof PrintOptions; label: string }[] = [
    { key: 'includeKeyPoints', label: 'मुख्य नोट्स' },
    { key: 'includeDefinitionsAndTable', label: 'तालिका व परिभाषा' },
    { key: 'includeFacts', label: 'VVI तथ्य' },
    { key: 'includeDiagram', label: 'SVG आरेख' },
    { key: 'includeMcqs', label: 'वस्तुनिष्ठ PYQ' },
    { key: 'includeShortQuestions', label: '2 अंक प्रश्न' },
    { key: 'includeLongQuestions', label: '5 अंक प्रश्न' },
  ];

  return (
    <div className="no-print w-full max-w-[210mm] mx-auto mb-5 bg-white border border-slate-200 rounded-lg p-3.5 space-y-3">
      {/* Row 1: Chapter Switcher, Style/Font, Answer Toggle & Export */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-medium bg-slate-100 text-slate-800 rounded-md hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <List className="w-4 h-4" />
            सभी अध्याय
          </button>

          {!bookletMode ? (
            <div className="inline-flex items-center gap-1 bg-slate-100 p-0.5 rounded-md">
              <button
                type="button"
                onClick={onPrevChapter}
                disabled={activeChapterId <= 1}
                className="p-1.5 rounded text-slate-700 hover:bg-white disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
                aria-label="पिछला अध्याय"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 text-[12.5px] font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                अध्याय {String(activeChapterId).padStart(2, '0')} / 16
              </span>
              <button
                type="button"
                onClick={onNextChapter}
                disabled={activeChapterId >= 16}
                className="p-1.5 rounded text-slate-700 hover:bg-white disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
                aria-label="अगला अध्याय"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <span className="text-[13px] font-semibold text-teal-800 tabular-nums">
              A4 बुकलेट · {selectedBookletCount} अध्याय चयनित
            </span>
          )}

          {/* Font Switch: Kalam vs Noto Sans */}
          <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-md text-[12px]">
            <button
              type="button"
              onClick={() => onUpdateOptions({ fontFamily: 'kalam' })}
              className={`px-2.5 py-1 rounded font-medium transition-colors whitespace-nowrap cursor-pointer ${
                options.fontFamily === 'kalam'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Kalam हस्तलिखित
            </button>
            <button
              type="button"
              onClick={() => onUpdateOptions({ fontFamily: 'noto' })}
              className={`px-2.5 py-1 rounded font-medium transition-colors whitespace-nowrap cursor-pointer ${
                options.fontFamily === 'noto'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Noto Sans
            </button>
          </div>

          {/* Theme Switch: Board Notes vs Clean Editorial */}
          <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-md text-[12px]">
            <button
              type="button"
              onClick={() => onUpdateOptions({ themeStyle: 'board-notes' })}
              className={`px-2.5 py-1 rounded font-medium transition-colors whitespace-nowrap cursor-pointer ${
                options.themeStyle === 'board-notes'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              बोर्ड नोट्स
            </button>
            <button
              type="button"
              onClick={() => onUpdateOptions({ themeStyle: 'clean-editorial' })}
              className={`px-2.5 py-1 rounded font-medium transition-colors whitespace-nowrap cursor-pointer ${
                options.themeStyle === 'clean-editorial'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              पुस्तक शैली
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdateOptions({ showAnswers: !options.showAnswers })}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              options.showAnswers
                ? 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                : 'bg-amber-50 text-amber-900 border-amber-300'
            }`}
          >
            {options.showAnswers ? (
              <>
                <Eye className="w-3.5 h-3.5 text-teal-700" />
                उत्तर सहित
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5 text-amber-700" />
                उत्तर छिपे
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onExportHtml}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium bg-white text-slate-800 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            HTML डाउनलोड
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12.5px] font-semibold bg-teal-700 text-white rounded-md hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            प्रिंट / PDF
          </button>
        </div>
      </div>

      {/* Row 2: Section Filters & Booklet / Page-break */}
      <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[12px] text-slate-500 mr-1">शामिल खंड:</span>
          {sectionButtons.map(({ key, label }) => {
            const active = Boolean(options[key]);
            return (
              <button
                key={key}
                type="button"
                onClick={() => onUpdateOptions({ [key]: !active })}
                className={`px-2.5 py-1 text-[12px] font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[12px]">
          <button
            type="button"
            onClick={onToggleBookletMode}
            className="text-teal-700 hover:underline font-medium whitespace-nowrap cursor-pointer"
          >
            {bookletMode ? 'एकल अध्याय मोड' : 'बहु-अध्याय बुकलेट'}
          </button>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <label className="inline-flex items-center gap-1.5 text-slate-600 cursor-pointer select-none whitespace-nowrap">
            <input
              type="checkbox"
              checked={options.pageBreakBeforePyqs}
              onChange={(e) =>
                onUpdateOptions({ pageBreakBeforePyqs: e.target.checked })
              }
              className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
            />
            PYQs नया पृष्ठ
          </label>
        </div>
      </div>
    </div>
  );
};
