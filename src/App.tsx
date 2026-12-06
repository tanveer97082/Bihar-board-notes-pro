import { useMemo, useState } from 'react';
import { Printer } from 'lucide-react';
import { ALL_CHAPTERS, getChapterById } from './data';
import { PrintOptions } from './types/biology';
import { ChapterSidebar } from './components/ChapterSidebar';
import { WorkspaceToolbar } from './components/WorkspaceToolbar';
import { A4RevisionSheet } from './components/A4RevisionSheet';
import { exportCurrentSheetsToHtml } from './utils/exportHtml';

const DEFAULT_PRINT_OPTIONS: PrintOptions = {
  includeOverview: true,
  includeKeyPoints: true,
  includeDefinitionsAndTable: true,
  includeFacts: true,
  includeDiagram: true,
  includeMcqs: true,
  includeShortQuestions: true,
  includeLongQuestions: true,
  showAnswers: true,
  pageBreakBeforePyqs: false,
  density: 'standard',
  fontFamily: 'kalam',
  themeStyle: 'board-notes',
};

export default function App() {
  const [activeChapterId, setActiveChapterId] = useState<number>(1);
  const [bookletMode, setBookletMode] = useState<boolean>(false);
  const [selectedForBooklet, setSelectedForBooklet] = useState<number[]>([1]);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [printOptions, setPrintOptions] = useState<PrintOptions>(
    DEFAULT_PRINT_OPTIONS
  );

  const activeChapter = useMemo(
    () => getChapterById(activeChapterId),
    [activeChapterId]
  );

  const chaptersToRender = useMemo(() => {
    if (!bookletMode) return [activeChapter];
    const ids =
      selectedForBooklet.length > 0 ? selectedForBooklet : [activeChapterId];
    return ALL_CHAPTERS.filter((ch) => ids.includes(ch.id));
  }, [bookletMode, activeChapter, selectedForBooklet, activeChapterId]);

  const handleUpdateOptions = (partial: Partial<PrintOptions>) => {
    setPrintOptions((prev) => ({ ...prev, ...partial }));
  };

  const handleSelectChapter = (id: number) => {
    setActiveChapterId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleBookletChapter = (id: number) => {
    setSelectedForBooklet((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id].sort((a, b) => a - b);
    });
  };

  const handleToggleBookletMode = () => {
    setBookletMode((prev) => {
      const next = !prev;
      if (next && !selectedForBooklet.includes(activeChapterId)) {
        setSelectedForBooklet([activeChapterId]);
      }
      return next;
    });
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

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F5] text-slate-900">
      {/* Strict 3-Zone Top Bar */}
      <header className="no-print sticky top-0 z-30 h-[57px] bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="text-[16px] font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
        >
          जीव विज्ञान · BSEB कक्षा 12
        </a>

        {/* Zone 2: Concise single-line navigation links */}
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
            BSEB PYQs
          </button>
          <button
            type="button"
            onClick={handleToggleBookletMode}
            className={`hover:text-teal-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              bookletMode ? 'text-teal-800 font-semibold underline' : ''
            }`}
          >
            बुकलेट मोड
          </button>
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-semibold text-white bg-teal-700 rounded-md hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            A4 प्रिंट / PDF
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div id="top" className="flex-1 flex">
        <ChapterSidebar
          activeChapterId={activeChapterId}
          onSelectChapter={handleSelectChapter}
          bookletMode={bookletMode}
          selectedForBooklet={selectedForBooklet}
          onToggleBookletChapter={handleToggleBookletChapter}
          onSelectAllBooklet={() =>
            setSelectedForBooklet(ALL_CHAPTERS.map((c) => c.id))
          }
          onClearBooklet={() => setSelectedForBooklet([activeChapterId])}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <main className="print-container flex-1 min-w-0 px-3 sm:px-6 lg:px-8 py-5 sm:py-6">
          <WorkspaceToolbar
            activeChapterId={activeChapterId}
            onPrevChapter={() =>
              activeChapterId > 1 && handleSelectChapter(activeChapterId - 1)
            }
            onNextChapter={() =>
              activeChapterId < 16 && handleSelectChapter(activeChapterId + 1)
            }
            options={printOptions}
            onUpdateOptions={handleUpdateOptions}
            bookletMode={bookletMode}
            onToggleBookletMode={handleToggleBookletMode}
            selectedBookletCount={chaptersToRender.length}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            onPrint={handlePrint}
            onExportHtml={() =>
              exportCurrentSheetsToHtml(chaptersToRender, printOptions)
            }
          />

          {/* A4 Sheets */}
          {chaptersToRender.map((chapter) => (
            <A4RevisionSheet
              key={chapter.id}
              chapter={chapter}
              options={printOptions}
            />
          ))}
        </main>
      </div>
    </div>
  );
}
