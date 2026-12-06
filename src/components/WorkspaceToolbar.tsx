import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Columns2,
  Download,
  FileDown,
  FileText,
  Layers,
  List,
  Loader2,
  Maximize2,
  Printer,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ExportScopeMode,
  InkMode,
  PreviewScaleMode,
  PrintOptions,
  SubjectConfig,
  SubjectId,
  UnitInfo,
} from '../types/biology';
import { getFontReadabilityInfo } from './A4RulerBar';
import {
  INK_MODE_OPTIONS,
  LINE_HEIGHT_OPTIONS,
  MARGIN_OPTIONS,
  PRINT_PRESETS,
  PrintCostEstimate,
  detectActivePreset,
} from '../utils/printStudio';

interface WorkspaceToolbarProps {
  subjects: SubjectConfig[];
  activeSubject: SubjectConfig;
  onSelectSubject: (id: SubjectId) => void;
  totalChapters: number;
  activeChapterId: number;
  onPrevChapter: () => void;
  onNextChapter: () => void;
  options: PrintOptions;
  onUpdateOptions: (partial: Partial<PrintOptions>) => void;
  printEstimate: PrintCostEstimate;
  exportScope: ExportScopeMode;
  onChangeExportScope: (scope: ExportScopeMode) => void;
  units: UnitInfo[];
  selectedUnitId: string;
  onSelectUnit: (unitId: string) => void;
  exportSummaryLabel: string;
  onOpenMobileSidebar: () => void;
  onPrint: () => void;
  onExportHtml: () => void;
  onExportPdf: () => void;
  isExportingPdf: boolean;
  pdfProgress: number;
  pdfError: string | null;
  previewScaleMode: PreviewScaleMode;
  onChangePreviewScaleMode: (mode: PreviewScaleMode) => void;
}

export const WorkspaceToolbar: React.FC<WorkspaceToolbarProps> = ({
  subjects,
  activeSubject,
  onSelectSubject,
  totalChapters,
  activeChapterId,
  onPrevChapter,
  onNextChapter,
  options,
  onUpdateOptions,
  printEstimate,
  exportScope,
  onChangeExportScope,
  units,
  selectedUnitId,
  onSelectUnit,
  exportSummaryLabel,
  onOpenMobileSidebar,
  onPrint,
  onExportHtml,
  onExportPdf,
  isExportingPdf,
  pdfProgress,
  pdfError,
  previewScaleMode,
  onChangePreviewScaleMode,
}) => {
  const [studioExpanded, setStudioExpanded] = useState<boolean>(true);
  const activePreset = detectActivePreset(options);
  const readability = getFontReadabilityInfo(options.fontSizePx);

  const adjustFontSize = (delta: number) => {
    const next = Math.min(
      16,
      Math.max(8.5, +(options.fontSizePx + delta * 0.5).toFixed(1))
    );
    onUpdateOptions({ fontSizePx: next });
  };

  const handleSetInkMode = (mode: InkMode) => {
    onUpdateOptions({
      inkMode: mode,
      bwInkSaver: mode === 'bw',
    });
  };

  const handleSetMargin = (mm: number) => {
    onUpdateOptions({
      marginMm: mm,
      tightMargins: mm <= 6,
    });
  };

  return (
    <div className="no-print w-full max-w-[210mm] mx-auto mb-5 bg-white border border-slate-200 rounded-lg p-3.5 space-y-3 shadow-xs">
      {/* Multi-Subject Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-bold text-slate-700 whitespace-nowrap">
            विषय चुनें:
          </span>
          <div
            className="inline-flex flex-wrap items-center bg-slate-100 p-0.5 rounded-md gap-0.5"
            role="tablist"
            aria-label="बिहार बोर्ड कक्षा 12 विषय चयन"
          >
            {subjects.map((sub) => {
              const isSelected = sub.id === activeSubject.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectSubject(sub.id)}
                  className={`px-3 py-1.5 text-[12.5px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-teal-700 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white hover:text-slate-950'
                  }`}
                >
                  {sub.nameHindi}
                </button>
              );
            })}
          </div>
        </div>
        <span className="text-[11.5px] font-medium text-slate-500 tabular-nums whitespace-nowrap">
          {activeSubject.nameEnglish} · {totalChapters} अध्याय
        </span>
      </div>

      {/* Row 0: 3-Level PDF & HTML Export Scope Selector */}
      <div className="bg-teal-50/70 border border-teal-200 rounded-md p-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-bold text-teal-950 whitespace-nowrap">
            एक्सपोर्ट मोड:
          </span>

          <div
            className="inline-flex flex-wrap items-center bg-white border border-teal-200 p-0.5 rounded-md gap-0.5"
            role="tablist"
            aria-label="PDF व HTML एक्सपोर्ट दायरा"
          >
            <button
              type="button"
              role="tab"
              aria-selected={exportScope === 'single'}
              onClick={() => onChangeExportScope('single')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                exportScope === 'single'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              एकल अध्याय (Ch {activeChapterId})
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={exportScope === 'unit'}
              onClick={() => onChangeExportScope('unit')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                exportScope === 'unit'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              इकाई बुकलेट (Unit)
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={exportScope === 'book'}
              onClick={() => onChangeExportScope('book')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                exportScope === 'book'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              संपूर्ण पुस्तक (सभी {totalChapters} अध्याय)
            </button>
          </div>
        </div>

        {exportScope === 'unit' && (
          <div className="flex items-center gap-1.5 flex-1 sm:flex-initial min-w-[230px]">
            <label
              htmlFor="unit-export-select"
              className="text-[12px] font-semibold text-teal-900 whitespace-nowrap"
            >
              इकाई चुनें:
            </label>
            <select
              id="unit-export-select"
              value={selectedUnitId}
              onChange={(e) => onSelectUnit(e.target.value)}
              className="flex-1 sm:w-auto text-[12px] font-semibold bg-white border border-teal-300 text-slate-900 rounded-md px-2.5 py-1.5 focus:outline-none focus:border-teal-700 cursor-pointer"
            >
              {units.map((u) => {
                const firstCh = u.chapterIds[0];
                const lastCh = u.chapterIds[u.chapterIds.length - 1];
                return (
                  <option key={u.id} value={u.id}>
                    {u.roman}: {u.titleHindi} (अध्याय {firstCh}–{lastCh})
                  </option>
                );
              })}
            </select>
          </div>
        )}

        {exportScope === 'book' && (
          <span className="text-[11.5px] font-semibold text-teal-900">
            विषय-सूची (TOC) + क्रमिक पृष्ठ संख्या सहित
          </span>
        )}
      </div>

      {/* Row 1: Chapter Switcher, Font Family Switch & Primary Export Actions */}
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

          {exportScope === 'single' ? (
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
                अध्याय {String(activeChapterId).padStart(2, '0')} / {totalChapters}
              </span>
              <button
                type="button"
                onClick={onNextChapter}
                disabled={activeChapterId >= totalChapters}
                className="p-1.5 rounded text-slate-700 hover:bg-white disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
                aria-label="अगला अध्याय"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <span className="text-[12.5px] font-bold text-teal-800 tabular-nums">
              सक्रिय दायरा: {exportSummaryLabel}
            </span>
          )}

          {/* Font Family Switch */}
          <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-md text-[12px]">
            <button
              type="button"
              onClick={() => onUpdateOptions({ fontFamily: 'kalam' })}
              className={`px-2.5 py-1 rounded font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
              className={`px-2.5 py-1 rounded font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                options.fontFamily === 'noto'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Noto Sans
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportHtml}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium bg-white text-slate-800 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="100% ऑफ़लाइन HTML फ़ाइल (पूर्ण Print Studio व NCERT Photo Loader सहित)"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            Offline HTML
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium bg-white text-slate-800 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600" />
            प्रिंट
          </button>

          <button
            type="button"
            onClick={onExportPdf}
            disabled={isExportingPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12.5px] font-semibold bg-teal-700 text-white rounded-md hover:bg-teal-800 disabled:opacity-70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isExportingPdf ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span className="tabular-nums">PDF ({pdfProgress}%)</span>
              </>
            ) : (
              <>
                <FileDown className="w-3.5 h-3.5" />
                A4 PDF ({exportSummaryLabel})
              </>
            )}
          </button>
        </div>
      </div>

      {/* Row 2: A4 Print & Low-Cost Optimization Studio */}
      <section
        aria-label="A4 Print & Low-Cost Optimization Studio"
        className="border border-slate-200 rounded-md overflow-hidden bg-slate-50/70"
      >
        {/* Studio Header + Live Page & Printing Cost Estimator */}
        <div className="bg-slate-900 text-slate-100 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-white whitespace-nowrap">
              <SlidersHorizontal className="w-3.5 h-3.5 text-teal-400" />
              A4 Print &amp; Low-Cost Studio
            </span>

            <span className="hidden sm:inline text-slate-600" aria-hidden="true">
              |
            </span>

            {/* Real-Time Page & Printing Cost Estimator */}
            <div
              className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] tabular-nums"
              aria-live="polite"
            >
              <span className="font-bold text-amber-300 whitespace-nowrap">
                ~{printEstimate.pages} A4 Pages
              </span>
              <span className="text-slate-500" aria-hidden="true">
                |
              </span>
              <span className="text-emerald-300 font-semibold whitespace-nowrap">
                ₹{printEstimate.bwCostInr} B&amp;W
              </span>
              <span className="text-slate-500" aria-hidden="true">
                /
              </span>
              <span className="text-sky-300 font-semibold whitespace-nowrap">
                ₹{printEstimate.colorCostInr} Color
              </span>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-300 whitespace-nowrap">
                {printEstimate.duplexSheets} Double-Sided Sheets
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStudioExpanded((v) => !v)}
            className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-expanded={studioExpanded}
          >
            {studioExpanded ? (
              <>
                संक्षिप्त करें
                <ChevronUp className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                सभी कंट्रोल खोलें
                <ChevronDown className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

        {studioExpanded && (
          <div className="p-3 space-y-3 bg-white">
            {/* Band 1: One-Click Print Presets (Quick Modes) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11.5px] text-slate-600">
                <span className="font-bold text-slate-800">
                  क्विक प्रिंट प्रीसेट (One-Click Modes)
                </span>
                <span className="tabular-nums text-slate-500">
                  ₹1/पेज B&amp;W · ₹5/पेज Color · सक्रिय मोड:{' '}
                  <strong className="text-slate-800">
                    {options.inkMode === 'bw'
                      ? 'Pure B&W'
                      : options.inkMode === 'eco-color'
                        ? 'Eco-Color'
                        : 'Full Color'}
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {PRINT_PRESETS.map((preset) => {
                  const isSelected = activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onUpdateOptions(preset.patch)}
                      className={`text-left px-3 py-2 rounded-md border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-teal-50/80 border-teal-700 text-slate-950'
                          : 'bg-slate-50/60 border-slate-200 text-slate-800 hover:bg-slate-100/80 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[12px] font-bold leading-snug">
                          {preset.label}
                        </span>
                        <span
                          className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                            isSelected ? 'text-teal-800' : 'text-slate-500'
                          }`}
                        >
                          {preset.badgeText}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-600 tabular-nums">
                        {preset.summary}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Band 2: Fine-Grained Print Controls (Sliders & Segmented Selectors) */}
            <div className="pt-2.5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Font Size Slider + A-/A+ */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11.5px]">
                  <label
                    htmlFor="font-size-slider"
                    className="font-semibold text-slate-700"
                  >
                    फ़ॉन्ट आकार (Font Size)
                  </label>
                  <span className="font-bold text-teal-800 tabular-nums">
                    {options.fontSizePx.toFixed(1)}px · {readability.hindiHint}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustFontSize(-1)}
                    disabled={options.fontSizePx <= 8.5}
                    className="px-2 py-1 text-[11.5px] font-bold rounded border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 disabled:opacity-40 cursor-pointer shrink-0"
                    aria-label="फ़ॉन्ट छोटा करें"
                  >
                    A-
                  </button>
                  <input
                    id="font-size-slider"
                    type="range"
                    min={8.5}
                    max={16}
                    step={0.5}
                    value={options.fontSizePx}
                    onChange={(e) =>
                      onUpdateOptions({ fontSizePx: parseFloat(e.target.value) })
                    }
                    className="flex-1 accent-teal-700 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => adjustFontSize(1)}
                    disabled={options.fontSizePx >= 16}
                    className="px-2 py-1 text-[11.5px] font-bold rounded border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 disabled:opacity-40 cursor-pointer shrink-0"
                    aria-label="फ़ॉन्ट बड़ा करें"
                  >
                    A+
                  </button>
                </div>
              </div>

              {/* Line Spacing (Line-Height) */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="font-semibold text-slate-700">
                    पंक्ति अंतराल (Line-Height)
                  </span>
                  <span className="font-bold text-teal-800 tabular-nums">
                    {options.lineHeight.toFixed(2)}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1 bg-slate-100 p-0.5 rounded-md">
                  {LINE_HEIGHT_OPTIONS.map((lh) => {
                    const active = Math.abs(options.lineHeight - lh.value) < 0.04;
                    return (
                      <button
                        key={lh.value}
                        type="button"
                        onClick={() => onUpdateOptions({ lineHeight: lh.value })}
                        className={`px-2 py-1 text-[11.5px] font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-white text-teal-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {lh.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Page Margin Control */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="font-semibold text-slate-700">
                    पृष्ठ मार्जिन (Page Margin)
                  </span>
                  <span className="font-bold text-teal-800 tabular-nums">
                    {options.marginMm}mm
                    {options.marginMm === 15 ? ' · साइड नोट्स' : ''}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 bg-slate-100 p-0.5 rounded-md">
                  {MARGIN_OPTIONS.map((m) => {
                    const active = options.marginMm === m.value;
                    return (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => handleSetMargin(m.value)}
                        title={m.hint}
                        className={`px-1.5 py-1 text-[11px] font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-white text-teal-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Column Layout Toggle */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="font-semibold text-slate-700">
                    कॉलम लेआउट (Sequential Page-by-Page)
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {options.layoutColumns === '2-col'
                      ? 'बायाँ ➔ दायाँ प्रति पेज'
                      : 'सामान्य 1-कॉलम'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1 bg-slate-100 p-0.5 rounded-md">
                  <button
                    type="button"
                    onClick={() => onUpdateOptions({ layoutColumns: '1-col' })}
                    className={`px-2.5 py-1 text-[11.5px] font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                      options.layoutColumns === '1-col'
                        ? 'bg-white text-teal-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    1-Column Standard
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateOptions({ layoutColumns: '2-col' })}
                    className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1 text-[11.5px] font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                      options.layoutColumns === '2-col'
                        ? 'bg-teal-700 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Columns2 className="w-3.5 h-3.5" />
                    2-Column Sequential
                  </button>
                </div>
              </div>
            </div>

            {/* Band 2.5: 1:1 Physical A4 Real-Size Font Previewer (Fit Width vs 1:1 True Scale) */}
            <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5 bg-slate-50/90 border border-slate-200 rounded-md px-3 py-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-slate-900 whitespace-nowrap">
                  <Search className="w-3.5 h-3.5 text-teal-700" />
                  A4 Real-Size Preview (1:1 Scale):
                </span>

                <div
                  className="inline-flex items-center bg-white border border-slate-300 p-0.5 rounded-md gap-0.5"
                  role="group"
                  aria-label="A4 प्रीव्यू स्केल मोड"
                >
                  <button
                    type="button"
                    onClick={() => onChangePreviewScaleMode('fit')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                      previewScaleMode === 'fit'
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Maximize2 className="w-3 h-3" />
                    Fit Width (स्क्रीन फ़िट)
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangePreviewScaleMode('real-1to1')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                      previewScaleMode === 'real-1to1'
                        ? 'bg-teal-700 text-white shadow-xs'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Search className="w-3 h-3" />
                    1:1 Physical A4 (210mm)
                  </button>
                </div>
              </div>

              <span
                className={`inline-flex items-center px-2.5 py-0.5 text-[11.5px] font-bold rounded border tabular-nums whitespace-nowrap ${readability.badgeClass}`}
              >
                {readability.label}
              </span>
            </div>

            {/* Band 3: 3-Tier Ink & Color Mode */}
            <div className="pt-2.5 border-t border-slate-100 space-y-1.5">
              <div className="flex items-center justify-between text-[11.5px]">
                <span className="font-semibold text-slate-700">
                  स्याही एवं रंग मोड (3-Tier Ink &amp; Color Mode)
                </span>
                <span className="text-slate-500">
                  {INK_MODE_OPTIONS.find((i) => i.value === options.inkMode)?.hint}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 bg-slate-100 p-0.5 rounded-md">
                {INK_MODE_OPTIONS.map((mode) => {
                  const active = options.inkMode === mode.value;
                  return (
                    <button
                      key={mode.value}
                      type="button"
                      onClick={() => handleSetInkMode(mode.value)}
                      className={`px-2.5 py-1.5 text-[11.5px] font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white text-teal-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Band 4: Section & Diagram Filters + Self-Test Mode */}
            <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[12px] text-slate-700">
                <span className="font-semibold text-slate-800 whitespace-nowrap">
                  प्रिंट फ़िल्टर:
                </span>

                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={options.includeDiagram}
                    onChange={(e) =>
                      onUpdateOptions({ includeDiagram: e.target.checked })
                    }
                    className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                  />
                  SVG Diagrams
                </label>

                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={options.includeTables}
                    onChange={(e) =>
                      onUpdateOptions({ includeTables: e.target.checked })
                    }
                    className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                  />
                  Tables
                </label>

                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={options.includeMcqs}
                    onChange={(e) =>
                      onUpdateOptions({ includeMcqs: e.target.checked })
                    }
                    className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                  />
                  Objective PYQs
                </label>

                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={options.includeShortQuestions}
                    onChange={(e) =>
                      onUpdateOptions({ includeShortQuestions: e.target.checked })
                    }
                    className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                  />
                  2-Mark PYQs
                </label>

                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={options.includeLongQuestions}
                    onChange={(e) =>
                      onUpdateOptions({ includeLongQuestions: e.target.checked })
                    }
                    className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                  />
                  5-Mark PYQs
                </label>

                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap font-semibold text-amber-900">
                  <input
                    type="checkbox"
                    checked={!options.showAnswers}
                    onChange={(e) =>
                      onUpdateOptions({ showAnswers: !e.target.checked })
                    }
                    className="rounded border-amber-400 text-amber-700 focus:ring-amber-600"
                  />
                  Hide Answers (Self-Test Mode)
                </label>
              </div>

              <label className="inline-flex items-center gap-1.5 text-[11.5px] text-slate-600 cursor-pointer select-none whitespace-nowrap">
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

            {/* Band 5: Optional Student Header & Page X of Y Footer Customization */}
            <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5 text-[12px]">
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex items-center gap-1.5 font-semibold text-slate-800 cursor-pointer select-none whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={options.showStudentHeader}
                    onChange={(e) =>
                      onUpdateOptions({ showStudentHeader: e.target.checked })
                    }
                    className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                  />
                  Student Header (नाम / रोल नं.)
                </label>

                {options.showStudentHeader && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <input
                      type="text"
                      value={options.studentName}
                      onChange={(e) =>
                        onUpdateOptions({ studentName: e.target.value })
                      }
                      placeholder="छात्र का नाम (उदा. राहुल कुमार)"
                      className="px-2 py-1 text-[11.5px] bg-white border border-slate-300 rounded text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-700 w-44"
                    />
                    <input
                      type="text"
                      value={options.studentRollNo}
                      onChange={(e) =>
                        onUpdateOptions({ studentRollNo: e.target.value })
                      }
                      placeholder="रोल नं. (उदा. 250104)"
                      className="px-2 py-1 text-[11.5px] bg-white border border-slate-300 rounded text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-700 w-36"
                    />
                  </div>
                )}
              </div>

              <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer select-none whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={options.showPageNumbers}
                  onChange={(e) =>
                    onUpdateOptions({ showPageNumbers: e.target.checked })
                  }
                  className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                />
                Page X of Y Footer
              </label>
            </div>
          </div>
        )}
      </section>

      {pdfError && (
        <div className="px-3 py-2 text-[12.5px] bg-rose-50 border border-rose-200 text-rose-800 rounded-md">
          {pdfError}
        </div>
      )}
    </div>
  );
};
