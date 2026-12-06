import { InkMode, PrintOptions, PrintPresetId } from '../types/biology';

export interface PrintPresetConfig {
  id: PrintPresetId;
  label: string;
  badgeText: string;
  summary: string;
  patch: Partial<PrintOptions>;
}

export const PRINT_PRESETS: PrintPresetConfig[] = [
  {
    id: 'pocket-bw',
    label: 'Ultra-Low Cost Cheat-Sheet',
    badgeText: '~65% कम पेज',
    summary: '9.5px · 2-Col · 1.28 LH · 4mm · Pure B&W',
    patch: {
      fontSizePx: 9.5,
      layoutColumns: '2-col',
      lineHeight: 1.28,
      marginMm: 4,
      inkMode: 'bw',
      bwInkSaver: true,
      tightMargins: true,
    },
  },
  {
    id: 'standard-exam',
    label: 'Standard Exam Revision',
    badgeText: 'अनुशंसित',
    summary: '11px · 2-Col · 1.40 LH · 7mm · Eco-Color',
    patch: {
      fontSizePx: 11,
      layoutColumns: '2-col',
      lineHeight: 1.4,
      marginMm: 7,
      inkMode: 'eco-color',
      bwInkSaver: false,
      tightMargins: false,
    },
  },
  {
    id: 'large-print',
    label: 'Comfortable / Large Print',
    badgeText: 'स्पष्ट पठन',
    summary: '13.5px · 1-Col · 1.55 LH · 10mm · Full Color',
    patch: {
      fontSizePx: 13.5,
      layoutColumns: '1-col',
      lineHeight: 1.55,
      marginMm: 10,
      inkMode: 'full-color',
      bwInkSaver: false,
      tightMargins: false,
    },
  },
];

export const LINE_HEIGHT_OPTIONS: { value: number; label: string }[] = [
  { value: 1.25, label: 'Compact (1.25)' },
  { value: 1.45, label: 'Normal (1.45)' },
  { value: 1.65, label: 'Relaxed (1.65)' },
];

export const MARGIN_OPTIONS: { value: number; label: string; hint: string }[] = [
  { value: 4, label: 'Ultra-Tight (4mm)', hint: 'न्यूनतम पेज' },
  { value: 6, label: 'Tight (6mm)', hint: 'सघन प्रिंट' },
  { value: 10, label: 'Standard (10mm)', hint: 'संतुलित A4' },
  { value: 15, label: 'Wide (15mm)', hint: 'साइड नोट्स हेतु' },
];

export const INK_MODE_OPTIONS: {
  value: InkMode;
  label: string;
  hint: string;
}[] = [
  { value: 'full-color', label: 'Full Color', hint: 'रंगीन बैनर व बॉक्स' },
  { value: 'eco-color', label: 'Eco-Color', hint: 'सफ़ेद पृष्ठभूमि · 70% स्याही बचत' },
  { value: 'bw', label: 'Pure B&W Ink Saver', hint: 'ग्रेस्केल SVG · ₹1/पेज' },
];

export interface PrintCostEstimate {
  pages: number;
  duplexSheets: number;
  bwCostInr: number;
  colorCostInr: number;
  activeCostInr: number;
}

export function detectActivePreset(options: PrintOptions): PrintPresetId | null {
  for (const preset of PRINT_PRESETS) {
    const p = preset.patch;
    if (
      Math.abs(options.fontSizePx - (p.fontSizePx ?? 0)) < 0.01 &&
      options.layoutColumns === p.layoutColumns &&
      Math.abs(options.lineHeight - (p.lineHeight ?? 0)) < 0.01 &&
      options.marginMm === p.marginMm &&
      options.inkMode === p.inkMode
    ) {
      return preset.id;
    }
  }
  return null;
}

/**
 * Computes usable A4 printable content height in CSS pixels at 96 DPI (1mm = 3.7795px),
 * reserving space for optional custom student header and Page X of Y footer.
 */
export function getUsableA4HeightPx(options: PrintOptions): number {
  const headerReserveMm = options.showStudentHeader ? 6 : 0;
  const footerReserveMm = options.showPageNumbers ? 6 : 2;
  const usableMm = Math.max(
    180,
    297 - options.marginMm * 2 - headerReserveMm - footerReserveMm
  );
  // Apply small safety factor (0.96) for print block rounding / break-inside: avoid
  return Math.floor(usableMm * 3.7795 * 0.96);
}

/**
 * Measures the real rendered `.a4-sheet` elements in the DOM to compute an accurate
 * live A4 page count, duplex sheet count, and B&W / Color printing cost estimate.
 */
export function measureLivePrintEstimate(
  options: PrintOptions,
  fallbackChapterCount: number
): PrintCostEstimate {
  const usableHeightPx = getUsableA4HeightPx(options);
  const sheetNodes = Array.from(
    document.querySelectorAll<HTMLElement>('.a4-sheet')
  );

  let totalPages = 0;

  if (sheetNodes.length > 0) {
    for (const sheet of sheetNodes) {
      if (sheet.dataset.tocSheet === 'true') {
        const tocH = sheet.scrollHeight || usableHeightPx;
        totalPages += Math.max(1, Math.ceil(tocH / usableHeightPx));
        continue;
      }

      if (options.layoutColumns === '2-col') {
        const packedPages = sheet.querySelectorAll('.two-col-a4-page').length;
        const notesPages = Math.max(1, packedPages);

        const pyqEl = sheet.querySelector<HTMLElement>('.pyq-section');
        const pyqH = pyqEl ? pyqEl.getBoundingClientRect().height : 0;

        if (pyqH > 12) {
          if (options.pageBreakBeforePyqs) {
            totalPages += notesPages + Math.max(1, Math.ceil(pyqH / usableHeightPx));
          } else {
            // Check how much free space remains on the last packed 2-col page
            const lastPackedPage = sheet.querySelector<HTMLElement>(
              '.two-col-a4-page:last-child'
            );
            const lastPageH = lastPackedPage
              ? lastPackedPage.getBoundingClientRect().height
              : 0;
            const remainingPx = Math.max(0, usableHeightPx - lastPageH - 18);
            const overflowPyqPx = Math.max(0, pyqH - remainingPx);
            totalPages +=
              notesPages +
              (overflowPyqPx > 12 ? Math.ceil(overflowPyqPx / usableHeightPx) : 0);
          }
        } else {
          totalPages += notesPages;
        }
      } else {
        const cs = window.getComputedStyle(sheet);
        const padV =
          (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
        const pyqEl = sheet.querySelector<HTMLElement>('.pyq-section');

        if (options.pageBreakBeforePyqs && pyqEl) {
          const pyqH = pyqEl.getBoundingClientRect().height;
          const notesH = Math.max(100, sheet.scrollHeight - padV - pyqH);
          totalPages +=
            Math.max(1, Math.ceil(notesH / usableHeightPx)) +
            Math.max(1, Math.ceil(pyqH / usableHeightPx));
        } else {
          const innerH = Math.max(120, sheet.scrollHeight - padV);
          totalPages += Math.max(1, Math.ceil(innerH / usableHeightPx));
        }
      }
    }
  } else {
    // Fallback heuristic before first paint
    const densityFactor =
      (options.fontSizePx / 12) *
      (options.lineHeight / 1.45) *
      (options.layoutColumns === '2-col' ? 0.56 : 1) *
      (1 + (options.marginMm - 8) * 0.015);
    totalPages = Math.max(1, Math.round(fallbackChapterCount * 3.5 * densityFactor));
  }

  const pages = Math.max(1, totalPages);
  const duplexSheets = Math.ceil(pages / 2);
  const bwCostInr = pages * 1;
  const colorCostInr = pages * 5;
  const activeCostInr = options.inkMode === 'bw' ? bwCostInr : colorCostInr;

  return {
    pages,
    duplexSheets,
    bwCostInr,
    colorCostInr,
    activeCostInr,
  };
}
