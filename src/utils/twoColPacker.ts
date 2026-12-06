/**
 * Strict Sequential Page-by-Page 2-Column A4 Packing Engine
 *
 * Replaces CSS `column-count: 2` (which splits content across the entire document height
 * and breaks sequential reading order across pages) with deterministic per-A4-page packing:
 *   Page 1 Left (top → bottom) -> Page 1 Right (top → bottom) ->
 *   Page 2 Left (top → bottom) -> Page 2 Right (top → bottom) -> ...
 *
 * Guarantees:
 * - Zero split tables (each <table> stays intact unless taller than an entire column)
 * - Zero split diagrams (.diagram-slot SVG + caption stay together)
 * - Zero split callout boxes (.box-vvi, .box-ncert, .box-flow, .box-overview)
 * - Zero orphaned headings (h2/h3/h4/.box-title stay attached to their following block)
 */

export interface AtomicNoteUnit {
  element: HTMLElement;
  kind: 'heading' | 'table' | 'diagram' | 'callout' | 'list-item' | 'block';
  keepWithNext: boolean;
  gapAfterPx: number;
  listMarkerClass?: string;
}

const CALLOUT_CLASSES = [
  'box-vvi',
  'box-ncert',
  'box-flow',
  'box-overview',
  'board-vvi',
  'highlight-ncert',
];

function isCalloutElement(el: HTMLElement): boolean {
  return CALLOUT_CLASSES.some((cls) => el.classList.contains(cls));
}

function isHeadingElement(el: HTMLElement): boolean {
  const tag = el.tagName.toLowerCase();
  return (
    tag === 'h2' ||
    tag === 'h3' ||
    tag === 'h4' ||
    el.classList.contains('sec-banner') ||
    el.classList.contains('sub-heading') ||
    el.classList.contains('box-title') ||
    el.classList.contains('pyq-sub-banner') ||
    el.dataset.pdfKeepWithNext === 'true'
  );
}

export interface CollectUnitFilter {
  hideTables?: boolean;
  hideDiagrams?: boolean;
}

/**
 * Walks a container in exact DOM order and extracts clean, indivisible atomic units
 * (headings, complete tables, complete diagram slots, callout boxes, paragraphs, list items).
 */
export function collectAtomicNoteUnits(
  root: HTMLElement,
  filter?: CollectUnitFilter
): AtomicNoteUnit[] {
  const units: AtomicNoteUnit[] = [];
  const hideTables = Boolean(filter?.hideTables);
  const hideDiagrams = Boolean(filter?.hideDiagrams);

  const visit = (node: HTMLElement) => {
    if (node.classList.contains('no-print')) return;
    if (node.style.display === 'none') return;

    const tag = node.tagName.toLowerCase();

    // Skip table wrappers cleanly when Tables filter is disabled
    if (hideTables && node.classList.contains('table-wrapper-block')) {
      return;
    }

    // 1. Complete Diagram Slot (SVG + caption + controls) — NEVER split
    if (node.classList.contains('diagram-slot')) {
      if (hideDiagrams) return;
      units.push({
        element: node,
        kind: 'diagram',
        keepWithNext: false,
        gapAfterPx: 6,
      });
      return;
    }

    // 2. Complete Table — NEVER split across columns/pages
    if (tag === 'table') {
      if (hideTables) return;
      units.push({
        element: node,
        kind: 'table',
        keepWithNext: false,
        gapAfterPx: 6,
      });
      return;
    }

    // 3. Callout Box (.box-vvi, .box-ncert, .box-flow, .box-overview) — keep intact
    if (isCalloutElement(node)) {
      units.push({
        element: node,
        kind: 'callout',
        keepWithNext: false,
        gapAfterPx: 6,
      });
      return;
    }

    // 4. Headings (h2, h3, h4, .sec-banner, .sub-heading, table titles) — stay with next block
    if (isHeadingElement(node)) {
      units.push({
        element: node,
        kind: 'heading',
        keepWithNext: true,
        gapAfterPx: 3,
      });
      return;
    }

    // 5. Unordered / Ordered Lists — decompose into atomic <li> items so long lists flow cleanly
    if (tag === 'ul' || tag === 'ol') {
      const markerClass = node.className;
      Array.from(node.children).forEach((child) => {
        if (child instanceof HTMLElement && child.tagName.toLowerCase() === 'li') {
          units.push({
            element: child,
            kind: 'list-item',
            keepWithNext: false,
            gapAfterPx: 3,
            listMarkerClass: markerClass,
          });
        }
      });
      return;
    }

    // 6. Definition Grid / Comparison Grid — decompose individual cards in narrow 2-column mode
    if (node.classList.contains('def-grid') || node.classList.contains('comparison-grid')) {
      const cards = Array.from(node.children).filter(
        (c): c is HTMLElement => c instanceof HTMLElement
      );
      if (cards.length > 0) {
        cards.forEach((card) => {
          units.push({
            element: card,
            kind: 'block',
            keepWithNext: false,
            gapAfterPx: 5,
          });
        });
        return;
      }
    }

    // 7. Paragraphs & leaf [data-pdf-block] elements
    if (
      tag === 'p' ||
      (node.hasAttribute('data-pdf-block') &&
        !node.querySelector('table, .diagram-slot, .box-vvi, .box-ncert, .box-flow'))
    ) {
      units.push({
        element: node,
        kind: 'block',
        keepWithNext: node.dataset.pdfKeepWithNext === 'true',
        gapAfterPx: 4,
      });
      return;
    }

    // 8. Generic wrapper (<section>, <div>, .overflow-x-auto, etc.) — recurse into element children
    const elementChildren = Array.from(node.children).filter(
      (c): c is HTMLElement => c instanceof HTMLElement
    );
    if (elementChildren.length > 0) {
      elementChildren.forEach(visit);
    } else if (node.textContent && node.textContent.trim().length > 0) {
      units.push({
        element: node,
        kind: 'block',
        keepWithNext: false,
        gapAfterPx: 4,
      });
    }
  };

  Array.from(root.children).forEach((child) => {
    if (child instanceof HTMLElement) {
      visit(child);
    }
  });

  return units;
}

/**
 * Computes lookahead height for heading(s) so no heading is ever orphaned
 * at the bottom of a column without its immediately following table/diagram/paragraph.
 */
export function getSequentialGroupHeight(
  heights: number[],
  gaps: number[],
  keepWithNextFlags: boolean[],
  startIndex: number,
  maxColumnBudget: number
): number {
  let total = heights[startIndex];
  let idx = startIndex;

  while (keepWithNextFlags[idx] && idx + 1 < heights.length) {
    const nextTotal = total + gaps[idx] + heights[idx + 1];
    // Keep heading attached to its full target block whenever the pair fits in a fresh column
    if (nextTotal <= maxColumnBudget) {
      total = nextTotal;
      idx += 1;
    } else {
      // If the next block itself is taller than a whole column, require at least 40px below heading
      total += gaps[idx] + Math.min(heights[idx + 1], 40);
      break;
    }
  }

  return total;
}

export interface PackedPageIndices {
  left: number[];
  right: number[];
}

/**
 * Pure sequential page-by-page 2-column packer:
 * Fills Page 1 Left -> Page 1 Right -> Page 2 Left -> Page 2 Right -> ...
 */
export function packSequentialTwoColumnIndices(
  heights: number[],
  gaps: number[],
  keepWithNextFlags: boolean[],
  firstPageBudget: number,
  subsequentPageBudget: number
): PackedPageIndices[] {
  if (heights.length === 0) return [];

  const pages: PackedPageIndices[] = [{ left: [], right: [] }];
  let pageIdx = 0;
  let activeCol: 'left' | 'right' = 'left';
  let cursor = 0;

  const getPageBudget = (pIdx: number) =>
    pIdx === 0 ? firstPageBudget : subsequentPageBudget;

  for (let i = 0; i < heights.length; i++) {
    const itemH = heights[i];
    const itemGap = gaps[i];

    let pageBudget = getPageBudget(pageIdx);
    const neededH = keepWithNextFlags[i]
      ? getSequentialGroupHeight(heights, gaps, keepWithNextFlags, i, subsequentPageBudget)
      : itemH;

    // Check if the item (plus its keepWithNext target) fits in the current column
    if (cursor > 0.5 && cursor + neededH > pageBudget) {
      if (activeCol === 'left') {
        // Move to Right Column of the SAME page first
        activeCol = 'right';
        cursor = 0;

        // If on Page 1 and even an empty right column below the header can't fit this tall block,
        // move cleanly to Page 2 Left Column (where full A4 height is available)
        if (pageIdx === 0 && neededH > pageBudget && neededH <= subsequentPageBudget) {
          pages.push({ left: [], right: [] });
          pageIdx += 1;
          pageBudget = getPageBudget(pageIdx);
          activeCol = 'left';
          cursor = 0;
        }
      } else {
        // Right Column of THIS page is full -> NOW start the next A4 page's Left Column
        pages.push({ left: [], right: [] });
        pageIdx += 1;
        pageBudget = getPageBudget(pageIdx);
        activeCol = 'left';
        cursor = 0;
      }
    }

    pages[pageIdx][activeCol].push(i);
    cursor += itemH + itemGap;
  }

  return pages;
}

function buildClonedUnitNode(
  unit: AtomicNoteUnit,
  diagramIndexMap: WeakMap<HTMLElement, number>
): HTMLElement {
  const clone = unit.element.cloneNode(true) as HTMLElement;

  // Tag diagram slots & buttons with matching index so React file pickers stay wired
  if (unit.kind === 'diagram') {
    const dIdx = diagramIndexMap.get(unit.element);
    if (dIdx !== undefined) {
      clone.dataset.packedDiagramIdx = String(dIdx);
      clone
        .querySelectorAll<HTMLElement>('[data-ncert-load-btn="true"]')
        .forEach((btn) => {
          btn.dataset.packedDiagramIdx = String(dIdx);
        });
      clone
        .querySelectorAll<HTMLElement>('[data-ncert-reset-btn="true"]')
        .forEach((btn) => {
          btn.dataset.packedDiagramIdx = String(dIdx);
        });
    }
  }

  // Ensure every SVG scales cleanly to 100% of the column width without clipping
  clone.querySelectorAll<SVGSVGElement>('svg').forEach((svg) => {
    svg.removeAttribute('width');
    svg.removeAttribute('height');
    svg.style.width = '100%';
    svg.style.maxWidth = '100%';
    svg.style.height = 'auto';
    svg.style.display = 'block';
  });

  if (unit.kind === 'list-item') {
    const ul = document.createElement('ul');
    ul.className = `${unit.listMarkerClass || 'pl-4 list-disc'} packed-ul-item`;
    ul.appendChild(clone);
    return ul;
  }

  return clone;
}

export interface TwoColPackOptions {
  marginMm: number;
  lineHeight: number;
  showStudentHeader: boolean;
  showPageNumbers: boolean;
  hideTables?: boolean;
  hideDiagrams?: boolean;
}

/**
 * Renders sequential A4 2-column pages inside `hostEl` from the original `sourceEl`.
 * Never mutates React-owned children inside `sourceEl`.
 * Returns the exact number of packed A4 pages produced.
 */
export function renderSequentialTwoColIntoHost(
  sheetEl: HTMLElement,
  sourceEl: HTMLElement,
  hostEl: HTMLElement,
  packOpts: TwoColPackOptions
): number {
  const units = collectAtomicNoteUnits(sourceEl, {
    hideTables: packOpts.hideTables,
    hideDiagrams: packOpts.hideDiagrams,
  });
  hostEl.innerHTML = '';
  if (units.length === 0) return 0;

  const isTight = packOpts.marginMm <= 6;

  // Map each real diagram slot in sourceEl to its stable sequential index
  const diagramIndexMap = new WeakMap<HTMLElement, number>();
  const sourceDiagrams = Array.from(
    sourceEl.querySelectorAll<HTMLElement>('.diagram-slot')
  );
  sourceDiagrams.forEach((el, idx) => diagramIndexMap.set(el, idx));

  // Measure actual inner content width of the A4 sheet
  const sheetStyle = window.getComputedStyle(sheetEl);
  const padLeft = parseFloat(sheetStyle.paddingLeft) || 0;
  const padRight = parseFloat(sheetStyle.paddingRight) || 0;
  const innerSheetWidth = Math.max(
    460,
    Math.min(765, sheetEl.clientWidth - padLeft - padRight)
  );
  const colGapPx = isTight ? 10 : 12;
  const colWidthPx = Math.floor((innerSheetWidth - colGapPx) / 2);

  // Compute exact A4 usable page height at 96 DPI based on active marginMm & optional header/footer
  const headerReserveMm = packOpts.showStudentHeader ? 6 : 0;
  const footerReserveMm = packOpts.showPageNumbers ? 6 : 2;
  const usableMm = Math.max(
    180,
    297 - packOpts.marginMm * 2 - headerReserveMm - footerReserveMm
  );
  const fullPageBudgetPx = Math.floor(usableMm * 3.7795 * 0.96);

  const studentHdrEl = sheetEl.querySelector<HTMLElement>('.student-running-header');
  const headerEl = sheetEl.querySelector<HTMLElement>('header.header-banner');
  const studentHdrH = studentHdrEl
    ? studentHdrEl.getBoundingClientRect().height + 8
    : 0;
  const headerH = headerEl ? headerEl.getBoundingClientRect().height + 14 : 0;
  const firstPageBudgetPx = Math.max(320, fullPageBudgetPx - headerH - studentHdrH);

  // Offscreen measurement sandbox matching the exact sheet classes, font size, line height & column width
  const measureRoot = document.createElement('div');
  measureRoot.className = `${sheetEl.className} two-col-measure-sandbox`;
  measureRoot.style.position = 'fixed';
  measureRoot.style.left = '-14000px';
  measureRoot.style.top = '0';
  measureRoot.style.width = `${colWidthPx}px`;
  measureRoot.style.minWidth = `${colWidthPx}px`;
  measureRoot.style.maxWidth = `${colWidthPx}px`;
  measureRoot.style.padding = '0';
  measureRoot.style.margin = '0';
  measureRoot.style.border = 'none';
  measureRoot.style.boxShadow = 'none';
  measureRoot.style.visibility = 'hidden';
  measureRoot.style.pointerEvents = 'none';
  const baseFontVar =
    sheetEl.style.getPropertyValue('--base-font') ||
    getComputedStyle(sheetEl).getPropertyValue('--base-font');
  if (baseFontVar) {
    measureRoot.style.setProperty('--base-font', baseFontVar);
  }
  measureRoot.style.setProperty('--line-h', String(packOpts.lineHeight));

  const measureCol = document.createElement('div');
  measureCol.className = 'two-col-column';
  measureCol.style.width = `${colWidthPx}px`;
  measureRoot.appendChild(measureCol);

  const clonedNodes: HTMLElement[] = units.map((u) => {
    const node = buildClonedUnitNode(u, diagramIndexMap);
    const wrap = document.createElement('div');
    wrap.className = 'two-col-item-wrap';
    wrap.appendChild(node);
    measureCol.appendChild(wrap);
    return node;
  });

  document.body.appendChild(measureRoot);

  const heights: number[] = [];
  const gaps: number[] = [];
  const keepWithNextFlags: boolean[] = [];

  try {
    const wraps = Array.from(measureCol.children) as HTMLElement[];
    wraps.forEach((wrap, idx) => {
      const rect = wrap.getBoundingClientRect();
      heights.push(Math.ceil(rect.height));
      gaps.push(isTight ? Math.max(2, units[idx].gapAfterPx - 1) : units[idx].gapAfterPx);
      keepWithNextFlags.push(units[idx].keepWithNext);
    });
  } finally {
    document.body.removeChild(measureRoot);
  }

  const packedPages = packSequentialTwoColumnIndices(
    heights,
    gaps,
    keepWithNextFlags,
    firstPageBudgetPx,
    fullPageBudgetPx
  );

  // Build crisp sequential A4 2-column pages
  const fragment = document.createDocumentFragment();

  const appendItemsToColumn = (colEl: HTMLElement, indices: number[]) => {
    let activeUl: HTMLUListElement | null = null;
    let activeUlClass = '';

    indices.forEach((unitIdx) => {
      const unit = units[unitIdx];
      const node = clonedNodes[unitIdx];

      // Merge adjacent <li> items back into one clean <ul> inside the same column
      if (unit.kind === 'list-item' && node.tagName.toLowerCase() === 'ul') {
        const li = node.firstElementChild as HTMLElement | null;
        if (li) {
          const desiredClass = `${unit.listMarkerClass || 'pl-4 list-disc'} packed-ul-group`;
          if (!activeUl || activeUlClass !== desiredClass) {
            activeUl = document.createElement('ul');
            activeUl.className = desiredClass;
            colEl.appendChild(activeUl);
            activeUlClass = desiredClass;
          }
          activeUl.appendChild(li);
          return;
        }
      }

      activeUl = null;
      activeUlClass = '';
      colEl.appendChild(node);
    });
  };

  packedPages.forEach((page, pIdx) => {
    const pageEl = document.createElement('div');
    pageEl.className = `two-col-a4-page ${pIdx > 0 ? 'two-col-page-break' : ''}`;
    pageEl.dataset.packedPage = String(pIdx + 1);

    if (packedPages.length > 1) {
      const badge = document.createElement('div');
      badge.className = 'two-col-page-badge no-print';
      badge.textContent = `A4 पृष्ठ ${pIdx + 1} / ${packedPages.length} · बायाँ कॉलम ➔ दायाँ कॉलम (क्रमबद्ध)`;
      pageEl.appendChild(badge);
    }

    const gridEl = document.createElement('div');
    gridEl.className = 'two-col-grid';

    const leftCol = document.createElement('div');
    leftCol.className = 'two-col-column two-col-left';
    appendItemsToColumn(leftCol, page.left);

    const rightCol = document.createElement('div');
    rightCol.className = 'two-col-column two-col-right';
    appendItemsToColumn(rightCol, page.right);

    gridEl.appendChild(leftCol);
    gridEl.appendChild(rightCol);
    pageEl.appendChild(gridEl);
    fragment.appendChild(pageEl);
  });

  hostEl.appendChild(fragment);
  return packedPages.length;
}
