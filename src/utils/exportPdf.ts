import { Capacitor } from '@capacitor/core';
import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';
import { ChapterData, ExportScopeMode, PrintOptions } from '../types/biology';
import { saveOrDownloadFile } from './nativeExport';
import {
  AtomicNoteUnit,
  collectAtomicNoteUnits,
  getSequentialGroupHeight,
  packSequentialTwoColumnIndices,
} from './twoColPacker';

interface ExportPdfParams {
  chapters: ChapterData[];
  options: PrintOptions;
  scope?: ExportScopeMode;
  docLabelOverride?: string;
  fileNameOverride?: string;
  onProgress?: (percent: number) => void;
}

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
// Exact A4 width in CSS px at 96 DPI (210mm * 96 / 25.4 ≈ 793.7px)
const EXACT_A4_WIDTH_PX = 794;

interface CapturedBlock {
  kind: 'block' | 'table-row';
  canvas: HTMLCanvasElement;
  heightMm: number;
  forceBreakBefore: boolean;
  keepWithNext: boolean;
  gapAfterMm: number;
  tableId?: string;
  tableHeaderCanvas?: HTMLCanvasElement;
  tableHeaderHeightMm?: number;
}

function paintWhitePage(pdf: jsPDF): void {
  pdf.setFillColor(255, 255, 255);
  pdf.rect(0, 0, A4_WIDTH_MM, A4_HEIGHT_MM, 'F');
}

function addWhitePage(pdf: jsPDF): void {
  pdf.addPage();
  paintWhitePage(pdf);
}

/**
 * Guarantees zero transparent pixels turn black during JPEG encoding by
 * compositing every captured canvas onto a solid #ffffff opaque surface.
 * When `pureBwGrayscale` is true, converts all pixels (including SVG strokes/fills)
 * into crisp high-contrast grayscale so zero color toner is wasted.
 */
function canvasToWhiteJpeg(
  sourceCanvas: HTMLCanvasElement,
  pureBwGrayscale = false
): string {
  const flat = document.createElement('canvas');
  flat.width = sourceCanvas.width;
  flat.height = sourceCanvas.height;
  const ctx = flat.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, flat.width, flat.height);
    ctx.drawImage(sourceCanvas, 0, 0);
    if (pureBwGrayscale && flat.width > 0 && flat.height > 0) {
      const imgData = ctx.getImageData(0, 0, flat.width, flat.height);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        // Slight contrast boost around midpoint while preserving crisp white background
        const contrasted =
          lum > 242 ? 255 : Math.max(0, Math.min(255, Math.round((lum - 128) * 1.18 + 128)));
        d[i] = contrasted;
        d[i + 1] = contrasted;
        d[i + 2] = contrasted;
      }
      ctx.putImageData(imgData, 0, 0);
    }
  }
  return flat.toDataURL('image/jpeg', 0.94);
}

function forceLightDocumentInClone(clonedDoc: Document): void {
  clonedDoc.documentElement.classList.remove('dark');
  clonedDoc.body.classList.remove('dark');
  clonedDoc.documentElement.style.setProperty('color-scheme', 'light only', 'important');
  clonedDoc.body.style.setProperty('color-scheme', 'light only', 'important');
  clonedDoc.documentElement.style.setProperty('background', '#ffffff', 'important');
  clonedDoc.body.style.setProperty('background', '#ffffff', 'important');
  clonedDoc.body.style.setProperty('color', '#111111', 'important');

  clonedDoc.querySelectorAll<SVGSVGElement>('svg').forEach((svg) => {
    svg.style.setProperty('background-color', '#ffffff', 'important');
  });
}

function prepareCloneForCapture(
  sourceNode: HTMLElement,
  stageWidthPx: number
): HTMLElement {
  const clone = sourceNode.cloneNode(true) as HTMLElement;

  clone.querySelectorAll('.no-print').forEach((el) => el.remove());
  clone.querySelectorAll<HTMLElement>('.print-only').forEach((el) => {
    el.style.display = 'block';
    el.classList.remove('hidden');
  });

  // Ensure SVGs scale cleanly to the exact capture width (full A4 width OR narrow 2-column width)
  const svgMaxW = Math.max(180, stageWidthPx - 22);
  clone.querySelectorAll<SVGSVGElement>('svg').forEach((svg) => {
    svg.style.backgroundColor = '#ffffff';
    const viewBox = svg.getAttribute('viewBox');
    if (viewBox) {
      const parts = viewBox.trim().split(/[\s,]+/).map(Number);
      if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
        const targetW = svgMaxW;
        const targetH = Math.round((targetW * parts[3]) / parts[2]);
        svg.setAttribute('width', String(targetW));
        svg.setAttribute('height', String(targetH));
        svg.style.width = `${targetW}px`;
        svg.style.height = `${targetH}px`;
        svg.style.maxWidth = '100%';
        svg.style.display = 'block';
        svg.style.margin = '0 auto';
      }
    }
  });

  // Remove overflow clipping inside tables/wrappers
  clone.querySelectorAll<HTMLElement>('.overflow-x-auto').forEach((wrap) => {
    wrap.style.overflow = 'visible';
  });

  return clone;
}

function createOffscreenStage(
  options: PrintOptions,
  sheetClassName: string,
  stageWidthPx: number,
  isTwoColCell: boolean
): HTMLDivElement {
  const stage = document.createElement('div');
  stage.style.position = 'fixed';
  stage.style.left = '-14000px';
  stage.style.top = '0';
  stage.style.width = `${stageWidthPx}px`;
  stage.style.minWidth = `${stageWidthPx}px`;
  stage.style.maxWidth = `${stageWidthPx}px`;
  stage.style.background = '#ffffff';
  stage.style.backgroundColor = '#ffffff';
  stage.style.color = '#111111';
  stage.style.colorScheme = 'light';
  stage.style.padding = '0';
  stage.style.margin = '0';
  stage.style.border = 'none';
  stage.style.boxShadow = 'none';
  stage.style.zIndex = '-1';
  stage.style.boxSizing = 'border-box';
  stage.style.overflowWrap = 'break-word';
  stage.style.wordBreak = 'break-word';
  stage.style.setProperty('--base-font', `${options.fontSizePx}px`);
  stage.style.setProperty('--line-h', String(options.lineHeight));
  stage.className = `${sheetClassName} pdf-capture-lock ${
    isTwoColCell ? 'pdf-two-col-cell' : ''
  }`;
  return stage;
}

async function captureNodeAtWidth(
  element: HTMLElement,
  options: PrintOptions,
  sheetClassName: string,
  stageWidthPx: number,
  isTwoColCell: boolean,
  listMarkerClass?: string
): Promise<HTMLCanvasElement> {
  const stage = createOffscreenStage(
    options,
    sheetClassName,
    stageWidthPx,
    isTwoColCell
  );
  const prepared = prepareCloneForCapture(element, stageWidthPx);
  prepared.style.marginTop = '0px';
  prepared.style.marginBottom = '0px';

  // Preserve bullet styling when capturing an individual <li> atomically
  if (prepared.tagName.toLowerCase() === 'li') {
    const ulWrap = document.createElement('ul');
    ulWrap.className =
      listMarkerClass || 'pl-5 list-disc marker:text-[#14532d]';
    ulWrap.style.margin = '0';
    ulWrap.style.paddingLeft = isTwoColCell ? '15px' : '20px';
    ulWrap.style.backgroundColor = '#ffffff';
    ulWrap.style.color = '#111111';
    ulWrap.appendChild(prepared);
    stage.appendChild(ulWrap);
  } else {
    stage.appendChild(prepared);
  }

  document.body.appendChild(stage);
  try {
    return await html2canvas(stage, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      width: stageWidthPx,
      windowWidth: stageWidthPx,
      onclone: forceLightDocumentInClone,
    });
  } finally {
    document.body.removeChild(stage);
  }
}

async function captureTableRowAtWidth(
  tableEl: HTMLTableElement,
  rowEl: HTMLTableRowElement,
  isHeader: boolean,
  colWidthsPct: number[],
  options: PrintOptions,
  sheetClassName: string,
  stageWidthPx: number,
  isTwoColCell: boolean
): Promise<HTMLCanvasElement> {
  const stage = createOffscreenStage(
    options,
    sheetClassName,
    stageWidthPx,
    isTwoColCell
  );
  const miniTable = document.createElement('table');
  miniTable.className = tableEl.className;
  miniTable.style.width = '100%';
  miniTable.style.tableLayout = 'fixed';
  miniTable.style.margin = '0';
  miniTable.style.borderCollapse = 'collapse';
  miniTable.style.backgroundColor = '#ffffff';
  miniTable.style.color = '#111111';

  if (colWidthsPct.length > 0) {
    const colgroup = document.createElement('colgroup');
    colWidthsPct.forEach((pct) => {
      const col = document.createElement('col');
      col.style.width = `${pct}%`;
      colgroup.appendChild(col);
    });
    miniTable.appendChild(colgroup);
  }

  const section = document.createElement(isHeader ? 'thead' : 'tbody');
  const clonedRow = rowEl.cloneNode(true) as HTMLTableRowElement;
  section.appendChild(clonedRow);
  miniTable.appendChild(section);
  stage.appendChild(miniTable);

  document.body.appendChild(stage);
  try {
    return await html2canvas(stage, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      width: stageWidthPx,
      windowWidth: stageWidthPx,
      onclone: forceLightDocumentInClone,
    });
  } finally {
    document.body.removeChild(stage);
  }
}

function addTallCanvasPaginated(
  pdf: jsPDF,
  canvas: HTMLCanvasElement,
  startY: number,
  xMm: number,
  marginTopMm: number,
  renderWidthMm: number,
  usableHeightMm: number,
  pureBwGrayscale = false
): number {
  let cursorY = startY;
  const pxPerMm = canvas.width / renderWidthMm;
  let sourceOffsetY = 0;

  while (sourceOffsetY < canvas.height) {
    const remainingPageMm = marginTopMm + usableHeightMm - cursorY;
    const sliceHeightPx = Math.min(
      canvas.height - sourceOffsetY,
      Math.floor(remainingPageMm * pxPerMm)
    );

    if (sliceHeightPx <= 4) {
      addWhitePage(pdf);
      cursorY = marginTopMm;
      continue;
    }

    const sliceCanvas = document.createElement('canvas');
    sliceCanvas.width = canvas.width;
    sliceCanvas.height = sliceHeightPx;
    const ctx = sliceCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      ctx.drawImage(
        canvas,
        0,
        sourceOffsetY,
        canvas.width,
        sliceHeightPx,
        0,
        0,
        canvas.width,
        sliceHeightPx
      );
    }

    const sliceHeightMm = sliceHeightPx / pxPerMm;
    const imgData = canvasToWhiteJpeg(sliceCanvas, pureBwGrayscale);
    pdf.addImage(
      imgData,
      'JPEG',
      xMm,
      cursorY,
      renderWidthMm,
      sliceHeightMm,
      undefined,
      'FAST'
    );

    sourceOffsetY += sliceHeightPx;
    cursorY += sliceHeightMm;

    if (sourceOffsetY < canvas.height) {
      addWhitePage(pdf);
      cursorY = marginTopMm;
    }
  }

  return cursorY;
}

function drawVerticalDashedDivider(
  pdf: jsPDF,
  xMm: number,
  yStartMm: number,
  yEndMm: number
): void {
  if (yEndMm <= yStartMm + 4) return;
  pdf.setDrawColor(203, 213, 225);
  pdf.setLineWidth(0.25);
  const dashLen = 1.6;
  const gapLen = 1.4;
  let y = yStartMm;
  while (y < yEndMm) {
    const segEnd = Math.min(y + dashLen, yEndMm);
    pdf.line(xMm, y, xMm, segEnd);
    y += dashLen + gapLen;
  }
}

interface TocLinkTarget {
  chapterId: number;
  yRatio: number;
  hRatio: number;
}

async function captureTocSheetWithRowGeometry(
  tocEl: HTMLElement,
  chapterStartPages: Record<number, number>,
  options: PrintOptions,
  sheetClassName: string
): Promise<{ canvas: HTMLCanvasElement; rowTargets: TocLinkTarget[] }> {
  const stage = createOffscreenStage(
    options,
    sheetClassName,
    EXACT_A4_WIDTH_PX,
    false
  );
  const prepared = prepareCloneForCapture(tocEl, EXACT_A4_WIDTH_PX);
  prepared.style.margin = '0';
  prepared.style.padding = '0';
  prepared.style.border = 'none';
  prepared.style.boxShadow = 'none';

  prepared
    .querySelectorAll<HTMLElement>('[data-toc-page-cell]')
    .forEach((cell) => {
      const chId = Number(cell.dataset.tocPageCell);
      const startPage = chapterStartPages[chId];
      if (startPage) {
        cell.textContent = `पृष्ठ ${startPage}`;
      }
    });

  stage.appendChild(prepared);
  document.body.appendChild(stage);

  try {
    const stageRect = stage.getBoundingClientRect();
    const totalH = Math.max(1, stageRect.height);
    const rowTargets: TocLinkTarget[] = [];

    stage
      .querySelectorAll<HTMLElement>('tr[data-toc-chapter-id]')
      .forEach((row) => {
        const chId = Number(row.dataset.tocChapterId);
        const rRect = row.getBoundingClientRect();
        rowTargets.push({
          chapterId: chId,
          yRatio: (rRect.top - stageRect.top) / totalH,
          hRatio: rRect.height / totalH,
        });
      });

    const canvas = await html2canvas(stage, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      width: EXACT_A4_WIDTH_PX,
      windowWidth: EXACT_A4_WIDTH_PX,
      onclone: forceLightDocumentInClone,
    });

    return { canvas, rowTargets };
  } finally {
    document.body.removeChild(stage);
  }
}

/**
 * Helper to place full-width blocks sequentially onto jsPDF (used for 1-col mode & PYQ/Footer sections).
 */
function placeFullWidthBlocks(
  pdf: jsPDF,
  captured: CapturedBlock[],
  initialCursorY: number,
  marginXMm: number,
  marginTopMm: number,
  contentWidthMm: number,
  usableHeightMm: number,
  pureBwGrayscale = false
): number {
  let cursorY = initialCursorY;
  let activeTableOnPage: string | null = null;

  const heights = captured.map((c) => c.heightMm);
  const gaps = captured.map((c) => c.gapAfterMm);
  const keepFlags = captured.map((c) => c.keepWithNext);

  for (let i = 0; i < captured.length; i++) {
    const item = captured[i];

    if (item.forceBreakBefore && cursorY > marginTopMm + 1) {
      addWhitePage(pdf);
      cursorY = marginTopMm;
      activeTableOnPage = null;
    }

    if (item.kind === 'table-row') {
      const needsHeader =
        Boolean(item.tableHeaderCanvas) && activeTableOnPage !== item.tableId;
      const neededMm =
        (needsHeader ? item.tableHeaderHeightMm ?? 0 : 0) + item.heightMm;

      if (
        cursorY > marginTopMm + 1 &&
        cursorY + neededMm > marginTopMm + usableHeightMm
      ) {
        addWhitePage(pdf);
        cursorY = marginTopMm;
        activeTableOnPage = null;
      }

      if (item.tableHeaderCanvas && activeTableOnPage !== item.tableId) {
        const hdrImg = canvasToWhiteJpeg(item.tableHeaderCanvas, pureBwGrayscale);
        const hdrH = item.tableHeaderHeightMm ?? 0;
        pdf.addImage(
          hdrImg,
          'JPEG',
          marginXMm,
          cursorY,
          contentWidthMm,
          hdrH,
          undefined,
          'FAST'
        );
        cursorY += hdrH;
        activeTableOnPage = item.tableId ?? null;
      }

      const rowImg = canvasToWhiteJpeg(item.canvas, pureBwGrayscale);
      pdf.addImage(
        rowImg,
        'JPEG',
        marginXMm,
        cursorY,
        contentWidthMm,
        item.heightMm,
        undefined,
        'FAST'
      );
      cursorY += item.heightMm + item.gapAfterMm;
      continue;
    }

    activeTableOnPage = null;

    // Look ahead so no heading is ever orphaned at the bottom of a page without its table/diagram/paragraph
    const requiredHeightMm = item.keepWithNext
      ? getSequentialGroupHeight(heights, gaps, keepFlags, i, usableHeightMm)
      : item.heightMm;

    if (item.heightMm > usableHeightMm) {
      cursorY = addTallCanvasPaginated(
        pdf,
        item.canvas,
        cursorY,
        marginXMm,
        marginTopMm,
        contentWidthMm,
        usableHeightMm,
        pureBwGrayscale
      );
    } else {
      if (
        cursorY > marginTopMm + 1 &&
        cursorY + requiredHeightMm > marginTopMm + usableHeightMm
      ) {
        addWhitePage(pdf);
        cursorY = marginTopMm;
      }

      const imgData = canvasToWhiteJpeg(item.canvas, pureBwGrayscale);
      pdf.addImage(
        imgData,
        'JPEG',
        marginXMm,
        cursorY,
        contentWidthMm,
        item.heightMm,
        undefined,
        'FAST'
      );
      cursorY += item.heightMm;
    }

    cursorY += item.gapAfterMm;
  }

  return cursorY;
}

/**
 * Captures a table as ONE unbroken block whenever it fits within `maxHeightMm`;
 * only falls back to row-by-row splitting with repeating <thead> if a giant table exceeds an entire page/column.
 */
async function captureTableUnbrokenOrSplit(
  tableEl: HTMLTableElement,
  tableId: string,
  options: PrintOptions,
  sheetClassName: string,
  stageWidthPx: number,
  renderWidthMm: number,
  maxHeightMm: number,
  isTwoColCell: boolean
): Promise<CapturedBlock[]> {
  const wholeCanvas = await captureNodeAtWidth(
    tableEl,
    options,
    sheetClassName,
    stageWidthPx,
    isTwoColCell
  );
  const wholeHeightMm = (wholeCanvas.height / wholeCanvas.width) * renderWidthMm;

  // Keep the entire table intact whenever it fits on one page/column!
  if (wholeHeightMm <= maxHeightMm) {
    return [
      {
        kind: 'block',
        canvas: wholeCanvas,
        heightMm: wholeHeightMm,
        forceBreakBefore: false,
        keepWithNext: false,
        gapAfterMm: options.tightMargins ? 1.2 : 1.8,
      },
    ];
  }

  // Fallback only for ultra-tall tables exceeding an entire A4 page/column
  const headerRow = tableEl.querySelector<HTMLTableRowElement>('thead tr');
  const bodyRows = Array.from(
    tableEl.querySelectorAll<HTMLTableRowElement>('tbody tr')
  );
  const colCount =
    headerRow?.children.length || bodyRows[0]?.children.length || 2;
  const evenWidthPct = Array.from({ length: colCount }, () =>
    Number((100 / colCount).toFixed(2))
  );

  let headerCanvas: HTMLCanvasElement | undefined;
  let headerHeightMm = 0;

  if (headerRow) {
    headerCanvas = await captureTableRowAtWidth(
      tableEl,
      headerRow,
      true,
      evenWidthPct,
      options,
      sheetClassName,
      stageWidthPx,
      isTwoColCell
    );
    headerHeightMm = (headerCanvas.height / headerCanvas.width) * renderWidthMm;
  }

  const rowsOut: CapturedBlock[] = [];
  for (let rIdx = 0; rIdx < bodyRows.length; rIdx++) {
    const rowCanvas = await captureTableRowAtWidth(
      tableEl,
      bodyRows[rIdx],
      false,
      evenWidthPct,
      options,
      sheetClassName,
      stageWidthPx,
      isTwoColCell
    );
    const rowHeightMm = (rowCanvas.height / rowCanvas.width) * renderWidthMm;
    rowsOut.push({
      kind: 'table-row',
      canvas: rowCanvas,
      heightMm: rowHeightMm,
      forceBreakBefore: false,
      keepWithNext: false,
      gapAfterMm: rIdx === bodyRows.length - 1 ? 1.8 : 0,
      tableId,
      tableHeaderCanvas: headerCanvas,
      tableHeaderHeightMm: headerHeightMm,
    });
  }

  return rowsOut;
}

export async function exportCurrentSheetsToPdf({
  chapters,
  options,
  scope = 'single',
  docLabelOverride,
  fileNameOverride,
  onProgress,
}: ExportPdfParams): Promise<void> {
  const tocSheetNode = document.querySelector<HTMLElement>(
    '.a4-sheet[data-toc-sheet="true"]'
  );
  const sheetNodes = Array.from(
    document.querySelectorAll<HTMLElement>(
      '.a4-sheet:not([data-toc-sheet="true"])'
    )
  );
  if (sheetNodes.length === 0) {
    throw new Error('प्रिंट करने के लिए कोई A4 शीट उपलब्ध नहीं है।');
  }

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const pureBwGrayscale = options.inkMode === 'bw';
  const baseMarginMm = Math.max(4, Math.min(18, options.marginMm || 10));
  const studentHeaderReserveMm = options.showStudentHeader ? 6.5 : 0;
  const marginXMm = baseMarginMm;
  const marginTopMm = baseMarginMm + studentHeaderReserveMm;
  const marginBottomMm = Math.max(
    baseMarginMm,
    options.showPageNumbers ? 8.5 : 4.5
  );
  const contentWidthMm = A4_WIDTH_MM - marginXMm * 2;
  const usableHeightMm = A4_HEIGHT_MM - marginTopMm - marginBottomMm;

  const isTight = baseMarginMm <= 6;
  const colGapMm = isTight ? 3.8 : 4.6;
  const colWidthMm = (contentWidthMm - colGapMm) / 2;
  const colWidthPx = Math.round(
    (EXACT_A4_WIDTH_PX * colWidthMm) / contentWidthMm
  );

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  paintWhitePage(pdf);

  const fontClass = options.fontFamily === 'kalam' ? 'font-kalam' : 'font-noto';
  const inkClass =
    options.inkMode === 'bw'
      ? 'bw-mode'
      : options.inkMode === 'eco-color'
        ? 'eco-color-mode'
        : '';
  const sheetClassName = `a4-sheet ${fontClass} ${inkClass} ${
    isTight ? 'tight-mode' : ''
  } ${!options.includeTables ? 'hide-tables' : ''} ${
    !options.includeDiagram ? 'hide-diagrams' : ''
  } ${!options.showAnswers ? 'hide-answers' : ''}`;

  onProgress?.(3);

  const isTwoCol = options.layoutColumns === '2-col';
  const hasTocPage = Boolean(tocSheetNode && chapters.length > 1);
  const chapterStartPages: Record<number, number> = {};
  const unitFilter = {
    hideTables: !options.includeTables,
    hideDiagrams: !options.includeDiagram,
  };

  // Capture custom Student Name / Roll No. running header once (preserves crisp Devanagari typography)
  let studentHeaderImg: string | null = null;
  let studentHeaderHeightMm = 0;
  if (options.showStudentHeader) {
    const existingStudentHdr = document.querySelector<HTMLElement>(
      '.a4-sheet .student-running-header'
    );
    if (existingStudentHdr) {
      const shCanvas = await captureNodeAtWidth(
        existingStudentHdr,
        options,
        sheetClassName,
        EXACT_A4_WIDTH_PX,
        false
      );
      studentHeaderHeightMm = Math.min(
        5.6,
        (shCanvas.height / shCanvas.width) * contentWidthMm
      );
      studentHeaderImg = canvasToWhiteJpeg(shCanvas, pureBwGrayscale);
    }
  }

  for (let sIdx = 0; sIdx < sheetNodes.length; sIdx++) {
    const sheetEl = sheetNodes[sIdx];
    const chId = Number(
      sheetEl.dataset.chapterId || chapters[sIdx]?.id || sIdx + 1
    );

    if (hasTocPage || sIdx > 0) {
      addWhitePage(pdf);
    }

    chapterStartPages[chId] = pdf.getNumberOfPages();

    const sheetBasePct = (sIdx / sheetNodes.length) * 86;
    const sheetSpanPct = (1 / sheetNodes.length) * 86;

    const headerEl = sheetEl.querySelector<HTMLElement>('header.header-banner');
    const notesSourceEl =
      sheetEl.querySelector<HTMLElement>('.notes-body-source') ||
      sheetEl.querySelector<HTMLElement>('.notes-body');
    const pyqSectionEl = sheetEl.querySelector<HTMLElement>('.pyq-section');
    const footerEl = sheetEl.querySelector<HTMLElement>('footer');

    if (isTwoCol) {
      // =========================================================================
      // STRICT SEQUENTIAL PAGE-BY-PAGE 2-COLUMN PACKING (Left -> Right per A4 page)
      // =========================================================================
      let page1StartY = marginTopMm;

      if (headerEl) {
        const hdrCanvas = await captureNodeAtWidth(
          headerEl,
          options,
          sheetClassName,
          EXACT_A4_WIDTH_PX,
          false
        );
        const hdrH = (hdrCanvas.height / hdrCanvas.width) * contentWidthMm;
        const hdrImg = canvasToWhiteJpeg(hdrCanvas, pureBwGrayscale);
        pdf.addImage(
          hdrImg,
          'JPEG',
          marginXMm,
          marginTopMm,
          contentWidthMm,
          hdrH,
          undefined,
          'FAST'
        );
        page1StartY = marginTopMm + hdrH + (isTight ? 1.8 : 2.5);
      }

      const atomicUnits: AtomicNoteUnit[] = notesSourceEl
        ? collectAtomicNoteUnits(notesSourceEl, unitFilter)
        : [];
      const pyqBlocks = pyqSectionEl
        ? Array.from(pyqSectionEl.querySelectorAll<HTMLElement>('[data-pdf-block]'))
        : [];
      const totalSteps = Math.max(
        1,
        atomicUnits.length + pyqBlocks.length + (footerEl ? 1 : 0)
      );
      let doneSteps = 0;

      // Capture every atomic note unit at exact 2-column width (zero clipping, zero split tables/diagrams)
      const colCanvases: HTMLCanvasElement[] = [];
      const colHeightsMm: number[] = [];
      const colGapsMm: number[] = [];
      const colKeepFlags: boolean[] = [];

      for (let uIdx = 0; uIdx < atomicUnits.length; uIdx++) {
        const unit = atomicUnits[uIdx];
        const canvas = await captureNodeAtWidth(
          unit.element,
          options,
          sheetClassName,
          colWidthPx,
          true,
          unit.listMarkerClass
        );
        const heightMm = (canvas.height / canvas.width) * colWidthMm;
        const gapMm = isTight
          ? Math.max(0.6, unit.gapAfterPx * 0.22)
          : Math.max(0.9, unit.gapAfterPx * 0.28);

        colCanvases.push(canvas);
        colHeightsMm.push(heightMm);
        colGapsMm.push(gapMm);
        colKeepFlags.push(unit.keepWithNext);

        doneSteps += 1;
        onProgress?.(
          Math.min(
            92,
            Math.round(sheetBasePct + (doneSteps / totalSteps) * sheetSpanPct)
          )
        );
        if (uIdx % 10 === 0) {
          await new Promise((resolve) => setTimeout(resolve, 0));
        }
      }

      const firstPageBudgetMm = Math.max(
        60,
        marginTopMm + usableHeightMm - page1StartY
      );
      const packedPages = packSequentialTwoColumnIndices(
        colHeightsMm,
        colGapsMm,
        colKeepFlags,
        firstPageBudgetMm,
        usableHeightMm
      );

      const leftXMm = marginXMm;
      const rightXMm = marginXMm + colWidthMm + colGapMm;
      const dividerXMm = marginXMm + colWidthMm + colGapMm / 2;
      let lastPageBottomY = page1StartY;

      packedPages.forEach((page, pIdx) => {
        if (pIdx > 0) {
          addWhitePage(pdf);
        }
        const colTopY = pIdx === 0 ? page1StartY : marginTopMm;

        // Render Left Column top-to-bottom
        let leftY = colTopY;
        for (const itemIdx of page.left) {
          const canvas = colCanvases[itemIdx];
          const hMm = colHeightsMm[itemIdx];
          if (hMm > usableHeightMm) {
            leftY = addTallCanvasPaginated(
              pdf,
              canvas,
              leftY,
              leftXMm,
              marginTopMm,
              colWidthMm,
              usableHeightMm,
              pureBwGrayscale
            );
          } else {
            const imgData = canvasToWhiteJpeg(canvas, pureBwGrayscale);
            pdf.addImage(
              imgData,
              'JPEG',
              leftXMm,
              leftY,
              colWidthMm,
              hMm,
              undefined,
              'FAST'
            );
            leftY += hMm + colGapsMm[itemIdx];
          }
        }

        // Render Right Column top-to-bottom on the SAME A4 page
        let rightY = colTopY;
        for (const itemIdx of page.right) {
          const canvas = colCanvases[itemIdx];
          const hMm = colHeightsMm[itemIdx];
          if (hMm > usableHeightMm) {
            rightY = addTallCanvasPaginated(
              pdf,
              canvas,
              rightY,
              rightXMm,
              marginTopMm,
              colWidthMm,
              usableHeightMm,
              pureBwGrayscale
            );
          } else {
            const imgData = canvasToWhiteJpeg(canvas, pureBwGrayscale);
            pdf.addImage(
              imgData,
              'JPEG',
              rightXMm,
              rightY,
              colWidthMm,
              hMm,
              undefined,
              'FAST'
            );
            rightY += hMm + colGapsMm[itemIdx];
          }
        }

        const pageBottomY = Math.max(leftY, rightY);
        if (page.right.length > 0) {
          drawVerticalDashedDivider(
            pdf,
            dividerXMm,
            colTopY,
            Math.min(pageBottomY, marginTopMm + usableHeightMm)
          );
        }
        lastPageBottomY = pageBottomY;
      });

      // Capture & place PYQ section + Footer full-width below the packed notes (or on new page)
      const tailBlocks: CapturedBlock[] = [];
      for (let bIdx = 0; bIdx < pyqBlocks.length; bIdx++) {
        const block = pyqBlocks[bIdx];
        const canvas = await captureNodeAtWidth(
          block,
          options,
          sheetClassName,
          EXACT_A4_WIDTH_PX,
          false
        );
        const heightMm = (canvas.height / canvas.width) * contentWidthMm;
        tailBlocks.push({
          kind: 'block',
          canvas,
          heightMm,
          forceBreakBefore:
            block.dataset.pdfBreakBefore === 'true' ||
            block.classList.contains('print-break-before'),
          keepWithNext: block.dataset.pdfKeepWithNext === 'true',
          gapAfterMm: options.tightMargins
            ? Math.max(0.6, Number(block.dataset.pdfGap ?? '1.4') * 0.65)
            : Number(block.dataset.pdfGap ?? '1.6'),
        });
        doneSteps += 1;
        onProgress?.(
          Math.min(
            92,
            Math.round(sheetBasePct + (doneSteps / totalSteps) * sheetSpanPct)
          )
        );
        if (bIdx % 10 === 0) {
          await new Promise((resolve) => setTimeout(resolve, 0));
        }
      }

      if (footerEl) {
        const fCanvas = await captureNodeAtWidth(
          footerEl,
          options,
          sheetClassName,
          EXACT_A4_WIDTH_PX,
          false
        );
        const fHeightMm = (fCanvas.height / fCanvas.width) * contentWidthMm;
        tailBlocks.push({
          kind: 'block',
          canvas: fCanvas,
          heightMm: fHeightMm,
          forceBreakBefore: false,
          keepWithNext: false,
          gapAfterMm: 0,
        });
      }

      if (tailBlocks.length > 0) {
        placeFullWidthBlocks(
          pdf,
          tailBlocks,
          lastPageBottomY + 2,
          marginXMm,
          marginTopMm,
          contentWidthMm,
          usableHeightMm,
          pureBwGrayscale
        );
      }
    } else {
      // =========================================================================
      // 1-COLUMN STANDARD MODE — Unbroken Tables, Diagrams, Callouts & No Orphan Headings
      // =========================================================================
      const captured: CapturedBlock[] = [];

      if (headerEl) {
        const hdrCanvas = await captureNodeAtWidth(
          headerEl,
          options,
          sheetClassName,
          EXACT_A4_WIDTH_PX,
          false
        );
        captured.push({
          kind: 'block',
          canvas: hdrCanvas,
          heightMm: (hdrCanvas.height / hdrCanvas.width) * contentWidthMm,
          forceBreakBefore: false,
          keepWithNext: false,
          gapAfterMm: isTight ? 1.8 : 2.5,
        });
      }

      const atomicUnits: AtomicNoteUnit[] = notesSourceEl
        ? collectAtomicNoteUnits(notesSourceEl, unitFilter)
        : [];
      const pyqBlocks = pyqSectionEl
        ? Array.from(pyqSectionEl.querySelectorAll<HTMLElement>('[data-pdf-block]'))
        : [];
      const totalSteps = Math.max(
        1,
        atomicUnits.length + pyqBlocks.length + (footerEl ? 1 : 0)
      );
      let doneSteps = 0;
      let tableCounter = 0;

      for (let uIdx = 0; uIdx < atomicUnits.length; uIdx++) {
        const unit = atomicUnits[uIdx];

        if (
          unit.kind === 'table' &&
          unit.element.tagName.toLowerCase() === 'table'
        ) {
          tableCounter += 1;
          const tblBlocks = await captureTableUnbrokenOrSplit(
            unit.element as HTMLTableElement,
            `s${sIdx}-t${tableCounter}`,
            options,
            sheetClassName,
            EXACT_A4_WIDTH_PX,
            contentWidthMm,
            usableHeightMm,
            false
          );
          captured.push(...tblBlocks);
        } else {
          const canvas = await captureNodeAtWidth(
            unit.element,
            options,
            sheetClassName,
            EXACT_A4_WIDTH_PX,
            false,
            unit.listMarkerClass
          );
          const heightMm = (canvas.height / canvas.width) * contentWidthMm;
          captured.push({
            kind: 'block',
            canvas,
            heightMm,
            forceBreakBefore:
              unit.element.dataset.pdfBreakBefore === 'true' ||
              unit.element.classList.contains('print-break-before'),
            keepWithNext: unit.keepWithNext,
            gapAfterMm: options.tightMargins
              ? Math.max(0.7, unit.gapAfterPx * 0.24)
              : Math.max(1.1, unit.gapAfterPx * 0.3),
          });
        }

        doneSteps += 1;
        onProgress?.(
          Math.min(
            92,
            Math.round(sheetBasePct + (doneSteps / totalSteps) * sheetSpanPct)
          )
        );
        if (uIdx % 10 === 0) {
          await new Promise((resolve) => setTimeout(resolve, 0));
        }
      }

      for (let bIdx = 0; bIdx < pyqBlocks.length; bIdx++) {
        const block = pyqBlocks[bIdx];
        const canvas = await captureNodeAtWidth(
          block,
          options,
          sheetClassName,
          EXACT_A4_WIDTH_PX,
          false
        );
        captured.push({
          kind: 'block',
          canvas,
          heightMm: (canvas.height / canvas.width) * contentWidthMm,
          forceBreakBefore:
            block.dataset.pdfBreakBefore === 'true' ||
            block.classList.contains('print-break-before'),
          keepWithNext: block.dataset.pdfKeepWithNext === 'true',
          gapAfterMm: options.tightMargins
            ? Math.max(0.6, Number(block.dataset.pdfGap ?? '1.4') * 0.65)
            : Number(block.dataset.pdfGap ?? '1.6'),
        });
        doneSteps += 1;
        onProgress?.(
          Math.min(
            92,
            Math.round(sheetBasePct + (doneSteps / totalSteps) * sheetSpanPct)
          )
        );
        if (bIdx % 10 === 0) {
          await new Promise((resolve) => setTimeout(resolve, 0));
        }
      }

      if (footerEl) {
        const fCanvas = await captureNodeAtWidth(
          footerEl,
          options,
          sheetClassName,
          EXACT_A4_WIDTH_PX,
          false
        );
        captured.push({
          kind: 'block',
          canvas: fCanvas,
          heightMm: (fCanvas.height / fCanvas.width) * contentWidthMm,
          forceBreakBefore: false,
          keepWithNext: false,
          gapAfterMm: 0,
        });
      }

      placeFullWidthBlocks(
        pdf,
        captured,
        marginTopMm,
        marginXMm,
        marginTopMm,
        contentWidthMm,
        usableHeightMm,
        pureBwGrayscale
      );
    }
  }

  // Render Booklet Table of Contents onto Page 1 with real page numbers & clickable PDF links
  if (hasTocPage && tocSheetNode) {
    onProgress?.(95);
    const { canvas: tocCanvas, rowTargets } =
      await captureTocSheetWithRowGeometry(
        tocSheetNode,
        chapterStartPages,
        options,
        sheetClassName
      );

    pdf.setPage(1);
    paintWhitePage(pdf);

    const naturalH = (tocCanvas.height / tocCanvas.width) * contentWidthMm;
    const scaleDown = naturalH > usableHeightMm ? usableHeightMm / naturalH : 1;
    const renderW = contentWidthMm * scaleDown;
    const renderH = naturalH * scaleDown;
    const offsetX = marginXMm + (contentWidthMm - renderW) / 2;

    const tocImg = canvasToWhiteJpeg(tocCanvas, pureBwGrayscale);
    pdf.addImage(
      tocImg,
      'JPEG',
      offsetX,
      marginTopMm,
      renderW,
      renderH,
      undefined,
      'FAST'
    );

    rowTargets.forEach((target) => {
      const pageNumber = chapterStartPages[target.chapterId];
      if (!pageNumber) return;
      const linkY = marginTopMm + target.yRatio * renderH;
      const linkH = Math.max(4, target.hRatio * renderH);
      pdf.link(offsetX, linkY, renderW, linkH, { pageNumber });
    });
  }

  // Stamp optional custom Student Name / Roll No. running header & Page X of Y footer on every A4 page
  const totalPages = pdf.getNumberOfPages();
  const docLabel =
    docLabelOverride ??
    (scope === 'book'
      ? 'BSEB Class 12 Biology · Complete Book (All 16 Chapters)'
      : chapters.length === 1
        ? `BSEB Class 12 Biology · Ch ${chapters[0].id} (${chapters[0].titleEnglish})`
        : `BSEB Class 12 Biology · ${chapters.length} Chapters Revision Booklet`);

  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);

    if (studentHeaderImg && studentHeaderHeightMm > 0) {
      pdf.addImage(
        studentHeaderImg,
        'JPEG',
        marginXMm,
        Math.max(2, baseMarginMm),
        contentWidthMm,
        studentHeaderHeightMm,
        undefined,
        'FAST'
      );
    }

    if (options.showPageNumbers) {
      pdf.setDrawColor(148, 163, 184);
      pdf.setLineWidth(0.25);
      pdf.line(
        marginXMm,
        A4_HEIGHT_MM - 7.5,
        A4_WIDTH_MM - marginXMm,
        A4_HEIGHT_MM - 7.5
      );
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(51, 65, 85);
      pdf.text(docLabel, marginXMm, A4_HEIGHT_MM - 4.2);
      pdf.text(
        `Page ${p} of ${totalPages}`,
        A4_WIDTH_MM - marginXMm,
        A4_HEIGHT_MM - 4.2,
        { align: 'right' }
      );
    }
  }

  onProgress?.(100);

  const fileName =
    fileNameOverride ??
    (scope === 'book'
      ? 'BSEB_Class12_Bio_Complete_Book_16Ch.pdf'
      : chapters.length === 1
        ? `BSEB_Class12_Bio_Ch${chapters[0].id}.pdf`
        : `BSEB_Class12_Bio_Booklet_${chapters.length}Ch.pdf`);

  if (Capacitor.isNativePlatform()) {
    const dataUri = pdf.output('datauristring');
    const base64Data = dataUri.includes(',') ? dataUri.split(',')[1] : dataUri;
    await saveOrDownloadFile({
      fileName,
      mimeType: 'application/pdf',
      data: base64Data,
      isBase64: true,
      shareTitle: docLabel,
    });
  } else {
    pdf.save(fileName);
  }
}
