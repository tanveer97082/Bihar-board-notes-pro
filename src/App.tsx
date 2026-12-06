import { useCallback, useEffect, useMemo, useState } from 'react';
import { FileDown, Loader2 } from 'lucide-react';
import {
  SUBJECTS,
  getChapterBySubjectAndId,
  getSubjectById,
} from './data';
import {
  ExportScopeMode,
  PreviewScaleMode,
  PrintOptions,
  SubjectId,
} from './types/biology';
import { ChapterSidebar } from './components/ChapterSidebar';
import { WorkspaceToolbar } from './components/WorkspaceToolbar';
import { A4RevisionSheet } from './components/A4RevisionSheet';
import { BookletTocSheet } from './components/BookletTocSheet';
import { A4RulerBar } from './components/A4RulerBar';
import { exportCurrentSheetsToHtml } from './utils/exportHtml';
import { exportCurrentSheetsToPdf } from './utils/exportPdf';
import {
  PrintCostEstimate,
  measureLivePrintEstimate,
} from './utils/printStudio';

const DEFAULT_PRINT_OPTIONS: PrintOptions = {
  includeOverview: true,
  includeKeyPoints: true,
  includeDefinitionsAndTable: true,
  includeTables: true,
  includeFacts: true,
  includeDiagram: true,
  includeMcqs: true,
  includeShortQuestions: true,
  includeLongQuestions: true,
  showAnswers: true,
  pageBreakBeforePyqs: false,
  fontSizePx: 13.5,
  lineHeight: 1.55,
  marginMm: 10,
  layoutColumns: '1-col',
  inkMode: 'full-color',
  bwInkSaver: false,
  tightMargins: false,
  fontFamily: 'kalam',
  showStudentHeader: false,
  studentName: '',
  studentRollNo: '',
  showPageNumbers: true,
};

export default function App() {
  const [activeSubjectId, setActiveSubjectId] = useState<SubjectId>('biology');
  const [activeChapterId, setActiveChapterId] = useState<number>(5);
  const [exportScope, setExportScope] = useState<ExportScopeMode>('single');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('unit-7');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [printOptions, setPrintOptions] = useState<PrintOptions>(
    DEFAULT_PRINT_OPTIONS
  );
  const [previewScaleMode, setPreviewScaleMode] =
    useState<PreviewScaleMode>('fit');
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [pdfProgress, setPdfProgress] = useState<number>(0);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [layoutTick, setLayoutTick] = useState<number>(0);
  const [printEstimate, setPrintEstimate] = useState<PrintCostEstimate>({
    pages: 4,
    duplexSheets: 2,
    bwCostInr: 4,
    colorCostInr: 20,
    activeCostInr: 20,
  });

  const activeSubject = useMemo(
    () => getSubjectById(activeSubjectId),
    [activeSubjectId]
  );

  const activeChapter = useMemo(
    () => getChapterBySubjectAndId(activeSubjectId, activeChapterId),
    [activeSubjectId, activeChapterId]
  );

  const selectedUnit = useMemo(
    () =>
      activeSubject.units.find((u) => u.id === selectedUnitId) ??
      activeSubject.units[0],
    [activeSubject, selectedUnitId]
  );

  const chaptersToRender = useMemo(() => {
    if (exportScope === 'single') return [activeChapter];
    if (exportScope === 'unit') {
      return activeSubject.chapters.filter(
        (ch) => ch.unitId === selectedUnit.id
      );
    }
    return activeSubject.chapters;
  }, [exportScope, activeChapter, activeSubject, selectedUnit]);

  const exportMeta = useMemo(() => {
    const totalCh = activeSubject.chapters.length;
    if (exportScope === 'single') {
      return {
        summaryLabel: `${activeSubject.nameHindi} · अध्याय ${activeChapter.id}`,
        htmlTitle: `अध्याय ${activeChapter.id}: ${activeChapter.titleHindi} — Bihar Board Class 12 ${activeSubject.nameEnglish} Notes`,
        htmlFileName: `BSEB_Class12_${activeSubject.shortCode}_Ch${activeChapter.id}_Offline.html`,
        pdfDocLabel: `BSEB Class 12 ${activeSubject.nameEnglish} · Ch ${activeChapter.id} (${activeChapter.titleEnglish})`,
        pdfFileName: `BSEB_Class12_${activeSubject.shortCode}_Ch${activeChapter.id}.pdf`,
      };
    }
    if (exportScope === 'unit') {
      const firstCh = selectedUnit.chapterIds[0];
      const lastCh =
        selectedUnit.chapterIds[selectedUnit.chapterIds.length - 1];
      return {
        summaryLabel: `${selectedUnit.roman} (अध्याय ${firstCh}–${lastCh})`,
        htmlTitle: `${selectedUnit.roman}: ${selectedUnit.titleHindi} (अध्याय ${firstCh}–${lastCh}) — Bihar Board Class 12 ${activeSubject.nameEnglish} Booklet`,
        htmlFileName: `BSEB_Class12_${activeSubject.shortCode}_${selectedUnit.id}_Ch${firstCh}-${lastCh}_Offline.html`,
        pdfDocLabel: `BSEB Class 12 ${activeSubject.nameEnglish} · ${selectedUnit.titleEnglish} (Ch ${firstCh}-${lastCh})`,
        pdfFileName: `BSEB_Class12_${activeSubject.shortCode}_${selectedUnit.id}_Ch${firstCh}-${lastCh}.pdf`,
      };
    }
    return {
      summaryLabel: `पूरी पुस्तक · ${totalCh} अध्याय`,
      htmlTitle: `बिहार बोर्ड कक्षा 12 ${activeSubject.nameHindi} — संपूर्ण पुस्तक रिवीजन नोट्स (सभी ${totalCh} अध्याय)`,
      htmlFileName: `BSEB_Class12_${activeSubject.shortCode}_Complete_Book_${totalCh}Ch_Offline.html`,
      pdfDocLabel: `BSEB Class 12 ${activeSubject.nameEnglish} · Complete Book (All ${totalCh} Chapters)`,
      pdfFileName: `BSEB_Class12_${activeSubject.shortCode}_Complete_Book_${totalCh}Ch.pdf`,
    };
  }, [exportScope, activeSubject, activeChapter, selectedUnit]);

  const handleSelectSubject = (nextSubjectId: SubjectId) => {
    if (nextSubjectId === activeSubjectId) return;
    const nextSubject = getSubjectById(nextSubjectId);
    const firstChapter = nextSubject.chapters[0];
    setPdfError(null);
    setActiveSubjectId(nextSubjectId);
    setActiveChapterId(firstChapter.id);
    setSelectedUnitId(firstChapter.unitId);
    setExportScope('single');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateOptions = (partial: Partial<PrintOptions>) => {
    setPrintOptions((prev) => {
      const next = { ...prev, ...partial };
      if (partial.inkMode !== undefined) {
        next.bwInkSaver = partial.inkMode === 'bw';
      } else if (partial.bwInkSaver !== undefined) {
        next.inkMode = partial.bwInkSaver ? 'bw' : 'full-color';
      }
      if (partial.marginMm !== undefined) {
        next.tightMargins = partial.marginMm <= 6;
      } else if (partial.tightMargins !== undefined) {
        next.marginMm = partial.tightMargins ? 5 : 10;
      }
      return next;
    });
  };

  const handleLayoutMeasured = useCallback(() => {
    setLayoutTick((t) => t + 1);
  }, []);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setPrintEstimate(
        measureLivePrintEstimate(printOptions, chaptersToRender.length)
      );
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [printOptions, chaptersToRender, layoutTick]);

  const handleSelectChapter = (id: number) => {
    const targetChapter = getChapterBySubjectAndId(activeSubjectId, id);
    setActiveChapterId(targetChapter.id);
    setSelectedUnitId(targetChapter.unitId);

    if (exportScope !== 'single') {
      const sheetEl = document.getElementById(`chapter-sheet-${targetChapter.id}`);
      if (sheetEl) {
        sheetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      setExportScope('single');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeExportScope = (nextScope: ExportScopeMode) => {
    setPdfError(null);
    if (nextScope === 'unit') {
      setSelectedUnitId(activeChapter.unitId);
    }
    setExportScope(nextScope);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectUnit = (unitId: string) => {
    setSelectedUnitId(unitId);
    const unit = activeSubject.units.find((u) => u.id === unitId);
    if (unit && unit.chapterIds.length > 0) {
      setActiveChapterId(unit.chapterIds[0]);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToChapterSheet = (chapterId: number) => {
    setActiveChapterId(chapterId);
    const el = document.getElementById(`chapter-sheet-${chapterId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleJumpToSection = (section: 'notes' | 'diagram' | 'pyqs') => {
    const targetId = `chapter-${activeChapterId}-${section}`;
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportHtml = () => {
    void exportCurrentSheetsToHtml(
      chaptersToRender,
      printOptions,
      exportMeta.htmlTitle,
      exportMeta.htmlFileName,
      activeSubject.nameHindi
    );
  };

  const handleExportPdf = async () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);
    setPdfProgress(0);
    setPdfError(null);
    try {
      await exportCurrentSheetsToPdf({
        chapters: chaptersToRender,
        options: printOptions,
        scope: exportScope,
        docLabelOverride: exportMeta.pdfDocLabel,
        fileNameOverride: exportMeta.pdfFileName,
        onProgress: setPdfProgress,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'PDF बनाने में त्रुटि हुई। कृपया पुनः प्रयास करें या प्रिंट विकल्प चुनें।';
      setPdfError(message);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const highlightedChapterIds = useMemo(
    () => chaptersToRender.map((c) => c.id),
    [chaptersToRender]
  );

  const dynamicPageCss = useMemo(() => {
    const m = printOptions.marginMm;
    const safeName = printOptions.studentName.trim().replace(/"/g, '\\"');
    const safeRoll = printOptions.studentRollNo.trim().replace(/"/g, '\\"');
    const studentTopCss = printOptions.showStudentHeader
      ? `@top-left { content: "नाम: ${safeName || '____________'}  |  रोल नं.: ${safeRoll || '______'}"; font-size: 8pt; color: #334155; font-family: 'Noto Sans Devanagari', sans-serif; }`
      : '';
    const pageNumBottomCss = printOptions.showPageNumbers
      ? `@bottom-right { content: "Page " counter(page) " of " counter(pages); font-size: 8pt; color: #334155; font-family: 'Noto Sans Devanagari', sans-serif; }`
      : '';
    return `@page { size: A4 portrait; margin: ${m}mm; ${studentTopCss} ${pageNumBottomCss} }`;
  }, [
    printOptions.marginMm,
    printOptions.showStudentHeader,
    printOptions.studentName,
    printOptions.studentRollNo,
    printOptions.showPageNumbers,
  ]);

  const totalChapters = activeSubject.chapters.length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F5] text-slate-900">
      {/* Dynamic @page margins + optional student running header & Page X of Y footer */}
      <style>{dynamicPageCss}</style>

      {/* Strict 3-Zone Top Bar */}
      <header className="no-print sticky top-0 z-30 h-[57px] bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-6">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="text-[16px] font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
        >
          BSEB कक्षा 12 · {activeSubject.nameHindi}
        </a>

        <nav className="hidden md:flex items-center gap-6 text-[13.5px] font-medium text-slate-600">
          <button
            type="button"
            onClick={() => handleJumpToSection('notes')}
            className="hover:text-teal-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            रिवीजन नोट्स
          </button>
          <button
            type="button"
            onClick={() => handleJumpToSection('diagram')}
            className="hover:text-teal-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            आरेख
          </button>
          <button
            type="button"
            onClick={() => handleJumpToSection('pyqs')}
            className="hover:text-teal-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            2011–2026 PYQs
          </button>
          <button
            type="button"
            onClick={() =>
              handleChangeExportScope(exportScope === 'book' ? 'single' : 'book')
            }
            className={`hover:text-teal-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              exportScope === 'book' ? 'text-teal-800 font-semibold underline' : ''
            }`}
          >
            संपूर्ण पुस्तक ({totalChapters} अध्याय)
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={isExportingPdf}
            className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-semibold text-white bg-teal-700 rounded-md hover:bg-teal-800 disabled:opacity-70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isExportingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="tabular-nums">PDF {pdfProgress}%</span>
              </>
            ) : (
              <>
                <FileDown className="w-4 h-4" />
                A4 PDF डाउनलोड
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div id="top" className="flex-1 flex">
        <ChapterSidebar
          subjects={SUBJECTS}
          activeSubject={activeSubject}
          onSelectSubject={handleSelectSubject}
          activeChapterId={activeChapterId}
          onSelectChapter={handleSelectChapter}
          bookletMode={exportScope !== 'single'}
          selectedForBooklet={highlightedChapterIds}
          onToggleBookletChapter={handleSelectChapter}
          onSelectAllBooklet={() => handleChangeExportScope('book')}
          onClearBooklet={() => handleChangeExportScope('single')}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <main className="print-container flex-1 min-w-0 px-3 sm:px-6 lg:px-8 py-5 sm:py-6">
          <WorkspaceToolbar
            subjects={SUBJECTS}
            activeSubject={activeSubject}
            onSelectSubject={handleSelectSubject}
            totalChapters={totalChapters}
            activeChapterId={activeChapterId}
            onPrevChapter={() =>
              activeChapterId > 1 && handleSelectChapter(activeChapterId - 1)
            }
            onNextChapter={() =>
              activeChapterId < totalChapters &&
              handleSelectChapter(activeChapterId + 1)
            }
            options={printOptions}
            onUpdateOptions={handleUpdateOptions}
            printEstimate={printEstimate}
            exportScope={exportScope}
            onChangeExportScope={handleChangeExportScope}
            units={activeSubject.units}
            selectedUnitId={selectedUnitId}
            onSelectUnit={handleSelectUnit}
            exportSummaryLabel={exportMeta.summaryLabel}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            onPrint={handlePrint}
            onExportHtml={handleExportHtml}
            onExportPdf={handleExportPdf}
            isExportingPdf={isExportingPdf}
            pdfProgress={pdfProgress}
            pdfError={pdfError}
            previewScaleMode={previewScaleMode}
            onChangePreviewScaleMode={setPreviewScaleMode}
          />

          {/* A4 Preview Viewport: Fit Width vs 1:1 Physical 210mm A4 Scale with Millimeter Ruler */}
          <div
            className={`a4-preview-viewport ${
              previewScaleMode === 'real-1to1' ? 'mode-real-1to1' : 'mode-fit'
            }`}
          >
            <div className="a4-real-scale-stage">
              {previewScaleMode === 'real-1to1' && (
                <A4RulerBar
                  fontSizePx={printOptions.fontSizePx}
                  marginMm={printOptions.marginMm}
                  layoutColumns={printOptions.layoutColumns}
                />
              )}

              {/* Clickable Table of Contents Cover Sheet for Unit Booklet & Complete Book */}
              <BookletTocSheet
                subject={activeSubject}
                scope={exportScope}
                chapters={chaptersToRender}
                units={activeSubject.units}
                selectedUnit={selectedUnit}
                options={printOptions}
                onJumpToChapter={handleJumpToChapterSheet}
              />

              {/* A4 Sheets */}
              {chaptersToRender.map((chapter) => (
                <A4RevisionSheet
                  key={`${activeSubject.id}-${chapter.id}`}
                  subject={activeSubject}
                  chapter={chapter}
                  options={printOptions}
                  onLayoutMeasured={handleLayoutMeasured}
                />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
