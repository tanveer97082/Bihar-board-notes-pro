import { ChapterData, PrintOptions } from '../types/biology';
import { saveOrDownloadFile } from './nativeExport';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeJsString(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r?\n/g, ' ');
}

export async function exportCurrentSheetsToHtml(
  chapters: ChapterData[],
  options: PrintOptions,
  titleOverride?: string,
  fileNameOverride?: string,
  subjectNameHindi = 'जीव विज्ञान'
): Promise<void> {
  const sheetElements = document.querySelectorAll('.a4-sheet');
  if (sheetElements.length === 0) return;

  const clonedContent = Array.from(sheetElements)
    .map((el) => {
      const clone = el.cloneNode(true) as HTMLElement;

      // Clear transient packed clones so exported HTML always holds one clean source DOM
      // and packs sequentially on load / toggle in Chrome offline
      clone.querySelectorAll<HTMLElement>('.two-col-pages-host').forEach((host) => {
        host.innerHTML = '';
        host.style.display = 'none';
      });
      clone.querySelectorAll<HTMLElement>('.notes-body-source').forEach((src) => {
        src.classList.remove('is-packed-hidden');
      });

      // Ensure every sheet has a toggleable student running header element for offline customization
      if (!clone.querySelector('.student-running-header')) {
        const hdr = document.createElement('div');
        hdr.className = 'student-running-header';
        hdr.style.display = options.showStudentHeader ? 'flex' : 'none';
        const chId = clone.getAttribute('data-chapter-id');
        hdr.innerHTML =
          '<span>नाम (Student Name): <span class="student-field student-name-slot">' +
          escapeHtml(options.studentName.trim() || '________________________') +
          '</span></span>' +
          '<span>रोल नं. (Roll No.): <span class="student-field student-roll-slot">' +
          escapeHtml(options.studentRollNo.trim() || '____________') +
          '</span></span>' +
          '<span>BSEB कक्षा 12 ' +
          escapeHtml(subjectNameHindi) +
          (chId ? ' · अध्याय ' + escapeHtml(chId) : ' बुकलेट') +
          '</span>';
        clone.insertBefore(hdr, clone.firstChild);
      } else {
        const existingHdr = clone.querySelector<HTMLElement>('.student-running-header');
        if (existingHdr) {
          existingHdr.style.display = options.showStudentHeader ? 'flex' : 'none';
          const fields = existingHdr.querySelectorAll('.student-field');
          if (fields[0]) fields[0].classList.add('student-name-slot');
          if (fields[1]) fields[1].classList.add('student-roll-slot');
        }
      }

      // Remove web-app-only controls while preserving offline NCERT photo loader controls
      clone.querySelectorAll('.no-print').forEach((node) => {
        if (node.getAttribute('data-keep-offline-control') === 'true') {
          return;
        }
        node.remove();
      });

      // Wire 100% offline vanilla JS handlers onto every diagram slot's photo loader
      clone
        .querySelectorAll<HTMLInputElement>('input[data-ncert-file-input="true"]')
        .forEach((input) => {
          input.setAttribute('onchange', 'loadNCERTImg(this)');
          input.style.display = 'none';
        });

      clone
        .querySelectorAll<HTMLButtonElement>('button[data-ncert-load-btn="true"]')
        .forEach((btn) => {
          btn.setAttribute('onclick', 'this.previousElementSibling.click()');
          btn.textContent = '📷 Replace with NCERT Photo';
        });

      clone
        .querySelectorAll<HTMLButtonElement>('button[data-ncert-reset-btn="true"]')
        .forEach((btn) => {
          btn.setAttribute('onclick', 'resetNCERTImg(this)');
          btn.textContent = '↩️ Restore SVG';
        });

      clone.querySelectorAll<HTMLElement>('.print-only').forEach((n) => {
        n.style.display = 'block';
      });

      return clone.outerHTML;
    })
    .join('\n<div class="sheet-page-break"></div>\n');

  const title =
    titleOverride ??
    (chapters.length === 1
      ? `अध्याय ${chapters[0].id}: ${chapters[0].titleHindi} — Bihar Board Class 12 Notes`
      : `Bihar Board Class 12 Biology — ${chapters.length} Chapters Revision Notes`);

  const fontStack =
    options.fontFamily === 'kalam'
      ? "'Kalam', 'Kohinoor Devanagari', 'Nirmala UI', 'Mangal', 'Noto Sans Devanagari', cursive, sans-serif"
      : "'Noto Sans Devanagari', 'Nirmala UI', system-ui, sans-serif";

  const initialMarginMm = options.marginMm || 10;
  const initialLineHeight = options.lineHeight || 1.5;
  const initialIsTwoCol = options.layoutColumns === '2-col';
  const initialInkMode = options.inkMode || (options.bwInkSaver ? 'bw' : 'full-color');

  const safeInitName = escapeHtml(options.studentName.trim());
  const safeInitRoll = escapeHtml(options.studentRollNo.trim());
  const jsInitName = escapeJsString(options.studentName.trim());
  const jsInitRoll = escapeJsString(options.studentRollNo.trim());

  const initialPageRules = [
    `size: A4 portrait;`,
    `margin: ${initialMarginMm}mm;`,
    options.showStudentHeader
      ? `@top-left { content: "नाम: ${safeInitName || '____________'} | रोल नं.: ${safeInitRoll || '______'}"; font-size: 8pt; color: #334155; font-family: 'Noto Sans Devanagari', sans-serif; }`
      : '',
    options.showPageNumbers
      ? `@bottom-right { content: "Page " counter(page) " of " counter(pages); font-size: 8pt; color: #334155; font-family: 'Noto Sans Devanagari', sans-serif; }`
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  const html = `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="color-scheme" content="light only" />
<title>${escapeHtml(title)}</title>
<style id="dynamic-page-style">
  @page { ${initialPageRules} }
</style>
<style>
  @font-face {
    font-family: 'Kalam';
    src: url('/fonts/Kalam-Regular.ttf') format('truetype');
    font-style: normal;
    font-weight: 400;
    font-display: block;
  }
  @font-face {
    font-family: 'Kalam';
    src: url('/fonts/Kalam-Bold.ttf') format('truetype');
    font-style: normal;
    font-weight: 700;
    font-display: block;
  }
  :root {
    --base-font: ${options.fontSizePx}px;
    --line-h: ${initialLineHeight};
    --sheet-pad: ${initialMarginMm}mm;
    --pad-card: 8px 11px;
    --gap-sec: 10px;
    color-scheme: light only;
  }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; color-scheme: light only; }
  body {
    margin: 0;
    padding: 16px 12px 28px;
    background: #eef2f6;
    color: #111111;
    color-scheme: light only;
    font-family: ${fontStack};
    font-size: var(--base-font);
    line-height: var(--line-h);
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  /* ==============================================================
     OFFLINE PRO A4 PRINT & LOW-COST OPTIMIZATION STUDIO TOOLBAR
     ============================================================== */
  .studio-dock {
    position: sticky;
    top: 8px;
    z-index: 9999;
    max-width: 210mm;
    margin: 0 auto 16px;
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid #cbd5e1;
    background: #ffffff;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.14);
    font-family: 'Noto Sans Devanagari', system-ui, sans-serif;
    font-size: 12px;
    line-height: 1.35;
  }
  .studio-top {
    background: #0f172a;
    color: #f8fafc;
    padding: 8px 12px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .studio-title { font-weight: 800; color: #ffffff; white-space: nowrap; }
  .studio-est {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    font-variant-numeric: tabular-nums;
    font-size: 12px;
  }
  .est-pages { font-weight: 800; color: #fde047; }
  .est-bw { font-weight: 700; color: #6ee7b7; }
  .est-color { font-weight: 700; color: #7dd3fc; }
  .est-sheets { color: #cbd5e1; }
  .est-sep { color: #475569; }
  .studio-top-actions { display: inline-flex; align-items: center; gap: 6px; }
  .studio-body {
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    gap: 9px;
    background: #ffffff;
  }
  .studio-body.collapsed { display: none; }
  .studio-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
    padding-top: 8px;
    border-top: 1px solid #f1f5f9;
  }
  .studio-row:first-child { padding-top: 0; border-top: none; }
  .studio-presets {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 7px;
    width: 100%;
  }
  @media (max-width: 720px) {
    .studio-presets { grid-template-columns: 1fr; }
  }
  .preset-btn {
    text-align: left;
    padding: 6px 9px;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    background: #f8fafc;
    color: #0f172a;
    cursor: pointer;
    font-family: inherit;
  }
  .preset-btn:hover { background: #f1f5f9; }
  .preset-btn.active { background: #f0fdfa; border-color: #0f766e; }
  .preset-head { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; font-weight: 700; font-size: 12px; }
  .preset-sub { font-size: 10.5px; color: #475569; margin-top: 2px; font-variant-numeric: tabular-nums; }
  .ctrl-group {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    background: #f1f5f9;
    padding: 3px 5px;
    border-radius: 6px;
  }
  .ctrl-label { font-weight: 700; color: #334155; margin-right: 3px; font-size: 11.5px; white-space: nowrap; }
  .studio-btn {
    border: 1px solid transparent;
    background: transparent;
    color: #334155;
    padding: 3.5px 7.5px;
    border-radius: 4px;
    font-family: inherit;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }
  .studio-btn:hover { background: #e2e8f0; color: #0f172a; }
  .studio-btn.active { background: #ffffff; color: #0f766e; border-color: #cbd5e1; box-shadow: 0 1px 2px rgba(0,0,0,0.06); }
  .btn-print {
    background: #0f766e;
    color: #ffffff;
    border: 1px solid #0d9488;
    border-radius: 5px;
    padding: 5px 11px;
    font-family: inherit;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
  }
  .btn-print:hover { background: #115e59; }
  .btn-toggle-drawer {
    background: #1e293b;
    color: #e2e8f0;
    border: 1px solid #334155;
    border-radius: 5px;
    padding: 4px 8px;
    font-family: inherit;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }
  .chk-label {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 11.5px;
    color: #1e293b;
    cursor: pointer;
    white-space: nowrap;
    user-select: none;
  }
  .studio-input {
    border: 1px solid #cbd5e1;
    border-radius: 4px;
    padding: 3px 7px;
    font-family: inherit;
    font-size: 11.5px;
    color: #0f172a;
    width: 145px;
  }
  .px-val { font-weight: 800; color: #0f766e; min-width: 38px; text-align: center; font-variant-numeric: tabular-nums; }

  /* A4 Sheet */
  .a4-sheet {
    max-width: 210mm;
    margin: 0 auto 20px;
    background: #ffffff !important;
    color: #111111;
    padding: var(--sheet-pad, 10mm);
    border: 1px solid #cbd5e1;
    border-radius: 4px;
    box-shadow: 0 3px 16px rgba(0, 0, 0, 0.1);
    font-family: ${fontStack};
    font-size: var(--base-font);
    line-height: var(--line-h);
  }
  .font-noto { font-family: 'Noto Sans Devanagari', 'Nirmala UI', system-ui, sans-serif; }
  .font-kalam { font-family: 'Kalam', 'Kohinoor Devanagari', 'Nirmala UI', 'Noto Sans Devanagari', cursive, sans-serif; }
  ul, ol { margin: 3px 0 6px; padding-left: 19px; }
  li { margin-bottom: 2.5px; }
  p { margin: 3px 0 5px; }

  .student-running-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px 14px;
    padding: 4px 8px;
    margin-bottom: 8px;
    border: 1px solid #cbd5e1;
    border-radius: 4px;
    background: #f8fafc;
    font-family: 'Noto Sans Devanagari', sans-serif;
    font-size: 0.78em;
    color: #1e293b;
  }
  .student-running-header .student-field { font-weight: 700; color: #0f172a; }

  /* Filter classes */
  .a4-sheet.hide-tables table.bio-table,
  .a4-sheet.hide-tables .table-wrapper-block { display: none !important; }
  .a4-sheet.hide-diagrams .diagram-slot { display: none !important; }
  .a4-sheet.hide-answers .pyq-direct-ans { display: none !important; }
  .a4-sheet .pyq-blank-ans { display: none; }
  .a4-sheet.hide-answers .pyq-blank-ans { display: block !important; }
  .a4-sheet.hide-pyq-mcq .pyq-group-mcq,
  .a4-sheet.hide-pyq-short .pyq-group-short,
  .a4-sheet.hide-pyq-long .pyq-group-long,
  .a4-sheet.hide-all-pyqs .pyq-section { display: none !important; }

  .header-banner {
    border: 2.5px solid #0f172a;
    border-radius: 8px;
    background: linear-gradient(135deg, #eff6ff 0%, #fefce8 100%);
    padding: 10px 14px;
    text-align: center;
    margin-bottom: 12px;
  }
  .header-banner .sub-top {
    font-family: 'Noto Sans Devanagari', sans-serif;
    font-size: 0.84em;
    font-weight: 700;
    color: #b91c1c;
  }
  .header-banner h1 {
    margin: 2px 0;
    font-family: 'Noto Sans Devanagari', sans-serif;
    font-size: 1.58em;
    font-weight: 800;
    color: #1e3a8a;
    line-height: 1.28;
  }
  .header-banner .meta-line {
    font-family: 'Noto Sans Devanagari', sans-serif;
    font-size: 0.82em;
    color: #334155;
    font-weight: 600;
  }

  /* Clickable TOC Table */
  .toc-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 8px;
    font-family: 'Noto Sans Devanagari', sans-serif;
    font-size: 0.92em;
  }
  .toc-table th, .toc-table td {
    border: 1px solid #475569;
    padding: 5px 8px;
    text-align: left;
    background: #ffffff;
    color: #111111;
  }
  .toc-table th { background: #dbeafe; color: #1e3a8a; font-weight: 700; }
  .toc-table tr.toc-unit-row td { background: #ecfdf5; color: #14532d; font-weight: 800; }
  .toc-link { color: #1e3a8a; text-decoration: none; font-weight: 700; }
  .toc-link:hover { text-decoration: underline; }

  /* Strict Sequential Page-by-Page 2-Column A4 Layout (Zero CSS column-count: 2) */
  .notes-body-source.is-packed-hidden { display: none !important; }
  .two-col-pages-host { display: block; width: 100%; }
  .two-col-a4-page { width: 100%; break-inside: avoid; page-break-inside: avoid; }
  .two-col-a4-page + .two-col-a4-page { margin-top: 14px; padding-top: 10px; border-top: 1.5px dashed #94a3b8; }
  .two-col-page-badge {
    font-family: 'Noto Sans Devanagari', sans-serif;
    font-size: 10.5px;
    font-weight: 700;
    color: #1e3a8a;
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    border-radius: 4px;
    padding: 2px 8px;
    margin-bottom: 6px;
    display: inline-block;
  }
  .two-col-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 12px;
    align-items: start;
    width: 100%;
  }
  .a4-sheet.tight-mode .two-col-grid { gap: 10px; }
  .two-col-column { min-width: 0; max-width: 100%; overflow-wrap: break-word; word-break: break-word; }
  .two-col-left { padding-right: 6px; border-right: 1px dashed #cbd5e1; }
  .two-col-right { padding-left: 2px; }

  /* Anti-Overlap & Anti-Clipping Rules inside Narrow 2-Column Boxes */
  .two-col-column, .two-col-column * {
    max-width: 100%;
    box-sizing: border-box;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .two-col-column .overflow-x-auto { overflow: visible !important; }
  .two-col-column .sec-banner { font-size: 1.02em; padding: 3px 7px; margin: 6px 0 4px; line-height: 1.3; }
  .two-col-column .sub-heading { display: block; font-size: 0.96em; margin: 5px 0 3px; line-height: 1.3; }
  .two-col-column ul, .two-col-column ol { padding-left: 16px; margin: 2px 0 4px; }
  .two-col-column .bio-table {
    width: 100% !important;
    max-width: 100% !important;
    table-layout: fixed;
    font-size: 0.77em;
    line-height: 1.32;
    margin: 4px 0 6px;
  }
  .two-col-column .bio-table th, .two-col-column .bio-table td {
    padding: 2.5px 4px;
    overflow-wrap: anywhere;
    word-break: break-word;
  }
  .two-col-column .comparison-grid, .two-col-column .def-grid { grid-template-columns: 1fr !important; gap: 5px; }
  .two-col-column .diagram-slot { margin: 5px 0; }
  .two-col-column .diagram-slot-body { padding: 5px; }
  .two-col-column .diagram-slot svg { width: 100% !important; max-width: 100% !important; height: auto !important; }
  .two-col-column .diagram-label-key > div { grid-template-columns: 1fr !important; }
  .two-col-column .diagram-caption { font-size: 0.78em; padding: 4px 6px; }
  .two-col-column .ncert-tag, .two-col-column .yr-tag { white-space: normal; word-break: break-word; line-height: 1.2; }
  .two-col-column .flow-chain { gap: 3px; font-size: 0.8em; }
  .two-col-column .flow-node { padding: 1.5px 5px; white-space: normal; }

  /* Headings: NEVER orphaned at bottom of column/page */
  h2, h3, h4, .sec-banner, .sub-heading, .box-title {
    break-after: avoid;
    page-break-after: avoid;
  }
  .sec-banner {
    font-family: 'Noto Sans Devanagari', sans-serif;
    font-size: 1.12em;
    font-weight: 700;
    background: #14532d;
    color: #ffffff;
    padding: 4px 10px;
    border-radius: 5px;
    margin: 12px 0 7px;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .sub-heading {
    font-family: 'Noto Sans Devanagari', sans-serif;
    font-size: 1.01em;
    font-weight: 700;
    color: #991b1b;
    border-bottom: 1.5px dashed #dc2626;
    display: inline-block;
    margin: 7px 0 4px;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  /* Callout Boxes: NEVER split across columns/pages */
  .box-overview, .box-ncert, .highlight-ncert, .box-vvi, .board-vvi, .box-flow {
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .box-overview {
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-left: 4px solid #0f766e;
    padding: var(--pad-card);
    border-radius: 4px;
    margin: 7px 0;
  }
  .box-ncert, .highlight-ncert {
    background: #fef9c3;
    border-left: 4px solid #eab308;
    border-top: 1px solid #fde047;
    border-right: 1px solid #fde047;
    border-bottom: 1px solid #fde047;
    padding: var(--pad-card);
    border-radius: 4px;
    margin: 7px 0;
  }
  .box-vvi, .board-vvi {
    background: #fff1f2;
    border: 2px solid #dc2626;
    padding: var(--pad-card);
    border-radius: 5px;
    margin: 7px 0;
  }
  .box-flow {
    background: #eff6ff;
    border-left: 4px solid #2563eb;
    border-top: 1px solid #bfdbfe;
    border-right: 1px solid #bfdbfe;
    border-bottom: 1px solid #bfdbfe;
    padding: var(--pad-card);
    border-radius: 4px;
    margin: 7px 0;
  }
  .box-title {
    font-family: 'Noto Sans Devanagari', sans-serif;
    font-weight: 800;
    font-size: 0.94em;
    margin-bottom: 3px;
    display: block;
  }
  .box-ncert .box-title { color: #854d0e; }
  .box-vvi .box-title { color: #b91c1c; }
  .box-flow .box-title { color: #1d4ed8; }

  .flow-chain {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 5px;
    margin-top: 4px;
    font-family: 'Noto Sans Devanagari', sans-serif;
    font-weight: 700;
    font-size: 0.87em;
  }
  .flow-node {
    background: #ffffff;
    border: 1.5px solid #2563eb;
    color: #1e3a8a;
    padding: 2px 7px;
    border-radius: 4px;
  }
  .flow-arrow { color: #dc2626; font-weight: 900; }

  .ncert-tag {
    display: inline-block;
    font-family: 'Noto Sans Devanagari', sans-serif;
    font-size: 0.72em;
    font-weight: 700;
    background: #dcfce7;
    color: #166534;
    border: 1px solid #86efac;
    border-radius: 3px;
    padding: 0 4px;
    margin-left: 3px;
  }
  .yr-tag {
    display: inline-block;
    font-family: 'Noto Sans Devanagari', sans-serif;
    font-size: 0.76em;
    font-weight: 700;
    background: #fee2e2;
    color: #991b1b;
    border: 1px solid #fca5a5;
    border-radius: 3px;
    padding: 0 5px;
    margin-left: 4px;
    white-space: nowrap;
  }

  /* Tables: NEVER split across columns or pages */
  table, .bio-table {
    width: 100%;
    max-width: 100%;
    border-collapse: collapse;
    margin: 5px 0 8px;
    font-family: 'Noto Sans Devanagari', sans-serif;
    font-size: 0.87em;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .bio-table thead { display: table-header-group; }
  .bio-table tr { break-inside: avoid; page-break-inside: avoid; }
  .bio-table th, .bio-table td {
    border: 1px solid #475569;
    padding: 4px 6px;
    text-align: left;
    vertical-align: top;
    background: #ffffff;
    color: #111111;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .bio-table th { background: #dbeafe; color: #1e3a8a; font-weight: 700; }
  .bio-table tbody tr:nth-child(even) td { background: #f8fafc; }

  .comparison-grid, .def-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin: 5px 0;
  }
  .comparison-card {
    border: 1.5px solid #dc2626;
    background: #ffffff;
    border-radius: 5px;
    padding: 6px 9px;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .def-card {
    border: 1px solid #64748b;
    border-radius: 5px;
    padding: 6px 8px;
    background: #ffffff;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .diagram-slot {
    border: 1.5px solid #334155;
    border-radius: 6px;
    background: #ffffff;
    margin: 9px 0;
    overflow: hidden;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .diagram-slot-header {
    background: #eff6ff;
    border-bottom: 1px solid #94a3b8;
    padding: 6px 10px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }
  .diagram-slot-body { padding: 8px; text-align: center; background: #ffffff; }
  .diagram-slot svg { width: 100%; max-width: 100%; height: auto; display: block; margin: 0 auto; background: #ffffff; }
  .diagram-slot img.ncert-custom-img { max-width: 100%; max-height: 290px; object-fit: contain; margin: 0 auto; border-radius: 4px; }
  .diagram-label-key { padding: 6px 10px; border-top: 1px solid #e2e8f0; background: #f8fafc; font-family: 'Noto Sans Devanagari', sans-serif; font-size: 11px; text-align: left; }
  .diagram-label-key > div { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 12px; }
  .diagram-caption {
    font-family: 'Noto Sans Devanagari', sans-serif;
    font-size: 0.82em;
    font-weight: 700;
    color: #1e293b;
    padding: 5px 10px;
    border-top: 1px solid #e2e8f0;
    text-align: center;
    background: #f8fafc;
  }
  .diagram-controls { display: inline-flex; gap: 6px; align-items: center; }
  .btn-img-load, .btn-img-reset {
    font-family: 'Noto Sans Devanagari', sans-serif;
    font-size: 11px;
    padding: 3px 8px;
    border-radius: 4px;
    cursor: pointer;
    border: 1px solid #94a3b8;
    background: #ffffff;
    color: #0f172a;
    font-weight: 600;
  }
  .btn-img-load:hover { background: #dbeafe; border-color: #2563eb; }
  .btn-img-reset { background: #fee2e2; border-color: #ef4444; color: #991b1b; }

  .pyq-section { margin-top: 12px; border-top: 3px double #0f172a; padding-top: 8px; }
  .pyq-header-box {
    border: 2px solid #1e3a8a;
    background: #eff6ff;
    border-radius: 6px;
    padding: 7px 10px;
    margin-bottom: 8px;
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 6px;
    break-after: avoid;
    page-break-after: avoid;
  }
  .pyq-sub-banner {
    font-family: 'Noto Sans Devanagari', sans-serif;
    font-size: 1.02em;
    font-weight: 800;
    color: #14532d;
    border-bottom: 2px solid #14532d;
    padding-bottom: 2px;
    margin: 10px 0 6px;
    break-after: avoid;
    page-break-after: avoid;
  }
  .pyq-mcq-card, .pyq-qa-card {
    border: 1px solid #cbd5e1;
    border-left: 3.5px solid #1d4ed8;
    border-radius: 4px;
    padding: 6px 9px;
    margin-bottom: 6px;
    background: #ffffff;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .pyq-qa-card { border-left-color: #dc2626; }
  .pyq-variant-stack { display: flex; flex-direction: column; gap: 3px; }
  .pyq-variant-line { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 6px; }
  .pyq-variant-alt { padding-left: 14px; font-size: 0.94em; color: #334155; border-left: 2px dotted #94a3b8; margin-left: 4px; }
  .pyq-inline-options { display: flex; flex-wrap: wrap; gap: 4px 16px; margin-top: 4px; font-size: 0.94em; color: #1e293b; }
  .pyq-direct-ans { margin-top: 4px; padding-top: 4px; border-top: 1px dashed #e2e8f0; font-size: 0.92em; color: #0f172a; }
  .pyq-ans-label { font-family: 'Noto Sans Devanagari', sans-serif; font-weight: 800; color: #15803d; }

  footer {
    margin-top: 14px;
    padding-top: 6px;
    border-top: 1px solid #cbd5e1;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    font-family: 'Noto Sans Devanagari', sans-serif;
    font-size: 0.78em;
    color: #475569;
  }

  .sheet-page-break { page-break-before: always; break-before: page; }

  /* Tight Save Mode (respects user --line-h & --sheet-pad) */
  .a4-sheet.tight-mode {
    --pad-card: 5px 8px;
    --gap-sec: 5px;
  }
  .a4-sheet.tight-mode .header-banner { padding: 6px 10px; margin-bottom: 7px; }
  .a4-sheet.tight-mode .sec-banner { margin: 7px 0 4px; padding: 2px 7px; }
  .a4-sheet.tight-mode .bio-table th, .a4-sheet.tight-mode .bio-table td { padding: 2px 4px; }
  .a4-sheet.tight-mode .pyq-mcq-card, .a4-sheet.tight-mode .pyq-qa-card { padding: 4px 7px; margin-bottom: 4px; }

  /* Eco-Color Ink Saver Mode (~70% color ink saved) */
  .a4-sheet.eco-color-mode .header-banner,
  .a4-sheet.eco-color-mode .sec-banner,
  .a4-sheet.eco-color-mode .box-ncert,
  .a4-sheet.eco-color-mode .highlight-ncert,
  .a4-sheet.eco-color-mode .box-vvi,
  .a4-sheet.eco-color-mode .board-vvi,
  .a4-sheet.eco-color-mode .box-flow,
  .a4-sheet.eco-color-mode .box-overview,
  .a4-sheet.eco-color-mode .diagram-slot-header,
  .a4-sheet.eco-color-mode .diagram-caption,
  .a4-sheet.eco-color-mode .pyq-header-box,
  .a4-sheet.eco-color-mode .bio-table th,
  .a4-sheet.eco-color-mode .bio-table tbody tr:nth-child(even) td,
  .a4-sheet.eco-color-mode .toc-table th,
  .a4-sheet.eco-color-mode .toc-table tr.toc-unit-row td,
  .a4-sheet.eco-color-mode .ncert-tag,
  .a4-sheet.eco-color-mode .yr-tag,
  .a4-sheet.eco-color-mode .student-running-header {
    background: #ffffff !important;
    background-image: none !important;
  }
  .a4-sheet.eco-color-mode .header-banner { border: 2px solid #1e3a8a !important; }
  .a4-sheet.eco-color-mode .sec-banner { color: #14532d !important; border: 1.5px solid #14532d !important; border-bottom: 2.5px solid #14532d !important; }
  .a4-sheet.eco-color-mode .box-ncert, .a4-sheet.eco-color-mode .highlight-ncert { border: 1.5px solid #ca8a04 !important; border-left: 4px solid #ca8a04 !important; }
  .a4-sheet.eco-color-mode .box-vvi, .a4-sheet.eco-color-mode .board-vvi { border: 1.5px solid #dc2626 !important; }
  .a4-sheet.eco-color-mode .box-flow { border: 1.5px solid #2563eb !important; border-left: 4px solid #2563eb !important; }
  .a4-sheet.eco-color-mode .bio-table th, .a4-sheet.eco-color-mode .toc-table th { color: #1e3a8a !important; border-bottom: 2px solid #1e3a8a !important; }

  /* Pure B&W Ink Saver Mode — solid #ffffff + high-contrast grayscale SVGs */
  .a4-sheet.bw-mode, .a4-sheet.bw-mode * {
    background-image: none !important;
    color: #000000 !important;
    box-shadow: none !important;
    text-shadow: none !important;
  }
  .a4-sheet.bw-mode,
  .a4-sheet.bw-mode .header-banner,
  .a4-sheet.bw-mode .student-running-header,
  .a4-sheet.bw-mode .sec-banner,
  .a4-sheet.bw-mode .box-ncert,
  .a4-sheet.bw-mode .highlight-ncert,
  .a4-sheet.bw-mode .box-vvi,
  .a4-sheet.bw-mode .board-vvi,
  .a4-sheet.bw-mode .box-flow,
  .a4-sheet.bw-mode .box-overview,
  .a4-sheet.bw-mode .diagram-slot,
  .a4-sheet.bw-mode .diagram-slot-header,
  .a4-sheet.bw-mode .diagram-slot-body,
  .a4-sheet.bw-mode .diagram-caption,
  .a4-sheet.bw-mode .comparison-card,
  .a4-sheet.bw-mode .def-card,
  .a4-sheet.bw-mode .flow-node,
  .a4-sheet.bw-mode .pyq-header-box,
  .a4-sheet.bw-mode .pyq-mcq-card,
  .a4-sheet.bw-mode .pyq-qa-card,
  .a4-sheet.bw-mode .yr-tag,
  .a4-sheet.bw-mode .ncert-tag,
  .a4-sheet.bw-mode .bio-table th,
  .a4-sheet.bw-mode .bio-table td,
  .a4-sheet.bw-mode .toc-table th,
  .a4-sheet.bw-mode .toc-table td,
  .a4-sheet.bw-mode .toc-table tr.toc-unit-row td {
    background: #ffffff !important;
    color: #000000 !important;
  }
  .a4-sheet.bw-mode .header-banner,
  .a4-sheet.bw-mode .student-running-header,
  .a4-sheet.bw-mode .box-ncert,
  .a4-sheet.bw-mode .highlight-ncert,
  .a4-sheet.bw-mode .box-vvi,
  .a4-sheet.bw-mode .board-vvi,
  .a4-sheet.bw-mode .box-flow,
  .a4-sheet.bw-mode .box-overview,
  .a4-sheet.bw-mode .diagram-slot,
  .a4-sheet.bw-mode .comparison-card,
  .a4-sheet.bw-mode .def-card,
  .a4-sheet.bw-mode .flow-node,
  .a4-sheet.bw-mode .pyq-header-box,
  .a4-sheet.bw-mode .pyq-mcq-card,
  .a4-sheet.bw-mode .pyq-qa-card,
  .a4-sheet.bw-mode .yr-tag,
  .a4-sheet.bw-mode .ncert-tag {
    border-color: #000000 !important;
  }
  .a4-sheet.bw-mode .sec-banner { border: 1.5px solid #000000 !important; border-bottom: 2px solid #000000 !important; }
  .a4-sheet.bw-mode .sub-heading, .a4-sheet.bw-mode .pyq-sub-banner { border-bottom-color: #000000 !important; }
  .a4-sheet.bw-mode .bio-table th, .a4-sheet.bw-mode .bio-table td,
  .a4-sheet.bw-mode .toc-table th, .a4-sheet.bw-mode .toc-table td { border: 1px solid #000000 !important; }
  .a4-sheet.bw-mode svg, .a4-sheet.bw-mode img.ncert-custom-img { filter: grayscale(100%) contrast(1.28) !important; }

  @media print {
    html, body {
      background: #ffffff !important;
      color: #111111 !important;
      color-scheme: light only !important;
      padding: 0 !important;
    }
    .no-print { display: none !important; }
    .a4-sheet {
      background: #ffffff !important;
      color: #111111 !important;
      max-width: none !important;
      margin: 0 !important;
      padding: 0 !important;
      border: none !important;
      box-shadow: none !important;
      border-radius: 0 !important;
    }
    .a4-sheet svg { background: #ffffff !important; }
    .two-col-a4-page { border-top: none !important; margin-top: 0 !important; padding-top: 0 !important; break-inside: avoid; page-break-inside: avoid; }
    .two-col-a4-page + .two-col-a4-page { break-before: page; page-break-before: always; }
    table, .bio-table, .diagram-slot, .box-vvi, .board-vvi, .box-ncert, .highlight-ncert, .box-flow, .box-overview {
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }
    h1, h2, h3, h4, .sec-banner, .sub-heading, .box-title {
      break-after: avoid !important;
      page-break-after: avoid !important;
    }
    .print-break-before { break-before: page; page-break-before: always; }
    .print-avoid-break { break-inside: avoid; page-break-inside: avoid; }
  }
</style>
</head>
<body>

<div class="studio-dock no-print">
  <div class="studio-top">
    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">
      <span class="studio-title">A4 Print &amp; Low-Cost Studio (Offline)</span>
      <div class="studio-est" id="liveEstimateBar">
        <span class="est-pages" id="estPages">~4 A4 Pages</span>
        <span class="est-sep">|</span>
        <span class="est-bw" id="estBw">₹4 B&amp;W</span>
        <span class="est-sep">/</span>
        <span class="est-color" id="estColor">₹20 Color</span>
        <span class="est-sep">·</span>
        <span class="est-sheets" id="estSheets">2 Double-Sided Sheets</span>
      </div>
    </div>
    <div class="studio-top-actions">
      <button type="button" class="btn-toggle-drawer" id="btnToggleDrawer" onclick="toggleDrawer()">संक्षिप्त करें</button>
      <button type="button" class="btn-print" onclick="window.print()">🖨️ Print / Save A4 PDF</button>
    </div>
  </div>

  <div class="studio-body" id="studioBody">
    <!-- One-Click Print Presets -->
    <div class="studio-row">
      <div class="studio-presets">
        <button type="button" class="preset-btn" data-preset="pocket-bw" onclick="applyPreset('pocket-bw')">
          <div class="preset-head"><span>Ultra-Low Cost Cheat-Sheet</span><span>~65% कम पेज</span></div>
          <div class="preset-sub">9.5px · 2-Col · 1.28 LH · 4mm · Pure B&amp;W</div>
        </button>
        <button type="button" class="preset-btn" data-preset="standard-exam" onclick="applyPreset('standard-exam')">
          <div class="preset-head"><span>Standard Exam Revision</span><span>अनुशंसित</span></div>
          <div class="preset-sub">11px · 2-Col · 1.40 LH · 7mm · Eco-Color</div>
        </button>
        <button type="button" class="preset-btn" data-preset="large-print" onclick="applyPreset('large-print')">
          <div class="preset-head"><span>Comfortable / Large Print</span><span>स्पष्ट पठन</span></div>
          <div class="preset-sub">13.5px · 1-Col · 1.55 LH · 10mm · Full Color</div>
        </button>
      </div>
    </div>

    <!-- Fine-Grained Print Controls -->
    <div class="studio-row">
      <div class="ctrl-group">
        <span class="ctrl-label">फ़ॉन्ट:</span>
        <button type="button" class="studio-btn" onclick="changeFont(-1)">A-</button>
        <input type="range" id="fontSlider" min="8.5" max="16" step="0.5" value="${options.fontSizePx}" oninput="setFontPx(parseFloat(this.value))" style="width:92px;accent-color:#0f766e;" />
        <button type="button" class="studio-btn" onclick="changeFont(1)">A+</button>
        <span id="fontPxDisplay" class="px-val">${options.fontSizePx}px</span>
      </div>

      <div class="ctrl-group">
        <span class="ctrl-label">पंक्ति अंतराल:</span>
        <button type="button" class="studio-btn" data-lh="1.25" onclick="setLineHeight(1.25)">Compact (1.25)</button>
        <button type="button" class="studio-btn" data-lh="1.45" onclick="setLineHeight(1.45)">Normal (1.45)</button>
        <button type="button" class="studio-btn" data-lh="1.65" onclick="setLineHeight(1.65)">Relaxed (1.65)</button>
      </div>

      <div class="ctrl-group">
        <span class="ctrl-label">मार्जिन:</span>
        <button type="button" class="studio-btn" data-margin="4" onclick="setMarginMm(4)">4mm</button>
        <button type="button" class="studio-btn" data-margin="6" onclick="setMarginMm(6)">6mm</button>
        <button type="button" class="studio-btn" data-margin="10" onclick="setMarginMm(10)">10mm</button>
        <button type="button" class="studio-btn" data-margin="15" onclick="setMarginMm(15)">15mm (नोट्स)</button>
      </div>

      <div class="ctrl-group">
        <span class="ctrl-label">लेआउट:</span>
        <button type="button" class="studio-btn" id="btnCol1" onclick="setLayout(false)">1-Column</button>
        <button type="button" class="studio-btn" id="btnCol2" onclick="setLayout(true)">2-Column Sequential</button>
      </div>

      <div class="ctrl-group">
        <span class="ctrl-label">स्याही मोड:</span>
        <button type="button" class="studio-btn" data-ink="full-color" onclick="setInkMode('full-color')">Full Color</button>
        <button type="button" class="studio-btn" data-ink="eco-color" onclick="setInkMode('eco-color')">Eco-Color</button>
        <button type="button" class="studio-btn" data-ink="bw" onclick="setInkMode('bw')">Pure B&amp;W</button>
      </div>
    </div>

    <!-- Section & Diagram Filters + Self-Test Mode -->
    <div class="studio-row">
      <span class="ctrl-label">प्रिंट फ़िल्टर:</span>
      <label class="chk-label"><input type="checkbox" id="chkDiagrams" ${options.includeDiagram ? 'checked' : ''} onchange="applyFilters()" /> SVG Diagrams</label>
      <label class="chk-label"><input type="checkbox" id="chkTables" ${options.includeTables ? 'checked' : ''} onchange="applyFilters()" /> Tables</label>
      <label class="chk-label"><input type="checkbox" id="chkMcqs" ${options.includeMcqs ? 'checked' : ''} onchange="applyFilters()" /> Objective PYQs</label>
      <label class="chk-label"><input type="checkbox" id="chkShort" ${options.includeShortQuestions ? 'checked' : ''} onchange="applyFilters()" /> 2-Mark PYQs</label>
      <label class="chk-label"><input type="checkbox" id="chkLong" ${options.includeLongQuestions ? 'checked' : ''} onchange="applyFilters()" /> 5-Mark PYQs</label>
      <label class="chk-label" style="font-weight:700;color:#92400e;"><input type="checkbox" id="chkHideAns" ${!options.showAnswers ? 'checked' : ''} onchange="applyFilters()" /> Hide Answers (Self-Test Mode)</label>
    </div>

    <!-- Optional Student Header & Page X of Y Footer -->
    <div class="studio-row">
      <label class="chk-label" style="font-weight:700;"><input type="checkbox" id="chkStudentHdr" ${options.showStudentHeader ? 'checked' : ''} onchange="applyHeaderFooter()" /> Student Header:</label>
      <input type="text" id="inpStudentName" class="studio-input" value="${safeInitName}" placeholder="छात्र का नाम" oninput="applyHeaderFooter()" />
      <input type="text" id="inpStudentRoll" class="studio-input" style="width:110px;" value="${safeInitRoll}" placeholder="रोल नं." oninput="applyHeaderFooter()" />
      <label class="chk-label" style="font-weight:700;margin-left:auto;"><input type="checkbox" id="chkPageNums" ${options.showPageNumbers ? 'checked' : ''} onchange="applyHeaderFooter()" /> Page X of Y Footer</label>
    </div>
  </div>
</div>

${clonedContent}

<script>
  var state = {
    fontPx: ${options.fontSizePx},
    lineHeight: ${initialLineHeight},
    marginMm: ${initialMarginMm},
    isTwoCol: ${initialIsTwoCol ? 'true' : 'false'},
    inkMode: '${initialInkMode}',
    showDiagrams: ${options.includeDiagram ? 'true' : 'false'},
    showTables: ${options.includeTables ? 'true' : 'false'},
    showMcqs: ${options.includeMcqs ? 'true' : 'false'},
    showShort: ${options.includeShortQuestions ? 'true' : 'false'},
    showLong: ${options.includeLongQuestions ? 'true' : 'false'},
    hideAnswers: ${!options.showAnswers ? 'true' : 'false'},
    showStudentHdr: ${options.showStudentHeader ? 'true' : 'false'},
    studentName: '${jsInitName}',
    studentRoll: '${jsInitRoll}',
    showPageNums: ${options.showPageNumbers ? 'true' : 'false'}
  };

  var CALLOUT_CLS = ['box-vvi', 'box-ncert', 'box-flow', 'box-overview', 'board-vvi', 'highlight-ncert'];
  function isCalloutEl(el) {
    for (var i = 0; i < CALLOUT_CLS.length; i++) {
      if (el.classList.contains(CALLOUT_CLS[i])) return true;
    }
    return false;
  }
  function isHeadingEl(el) {
    var t = el.tagName.toLowerCase();
    return t === 'h2' || t === 'h3' || t === 'h4' ||
      el.classList.contains('sec-banner') ||
      el.classList.contains('sub-heading') ||
      el.classList.contains('box-title') ||
      el.getAttribute('data-pdf-keep-with-next') === 'true';
  }

  function getUsableHeightPx() {
    var hdrRes = state.showStudentHdr ? 6 : 0;
    var ftrRes = state.showPageNums ? 6 : 2;
    var usableMm = Math.max(180, 297 - state.marginMm * 2 - hdrRes - ftrRes);
    return Math.floor(usableMm * 3.7795 * 0.96);
  }

  function collectUnits(root) {
    var units = [];
    function visit(node) {
      if (!node || node.nodeType !== 1) return;
      if (node.classList.contains('no-print')) return;
      if (node.style && node.style.display === 'none') return;
      var tag = node.tagName.toLowerCase();
      if (!state.showTables && node.classList.contains('table-wrapper-block')) return;
      if (node.classList.contains('diagram-slot')) {
        if (!state.showDiagrams) return;
        units.push({ el: node, kind: 'diagram', keep: false, gap: 6 });
        return;
      }
      if (tag === 'table') {
        if (!state.showTables) return;
        units.push({ el: node, kind: 'table', keep: false, gap: 6 });
        return;
      }
      if (isCalloutEl(node)) {
        units.push({ el: node, kind: 'callout', keep: false, gap: 6 });
        return;
      }
      if (isHeadingEl(node)) {
        units.push({ el: node, kind: 'heading', keep: true, gap: 3 });
        return;
      }
      if (tag === 'ul' || tag === 'ol') {
        var ulCls = node.className;
        Array.prototype.forEach.call(node.children, function(c) {
          if (c.tagName && c.tagName.toLowerCase() === 'li') {
            units.push({ el: c, kind: 'list-item', keep: false, gap: 3, ulCls: ulCls });
          }
        });
        return;
      }
      if (node.classList.contains('def-grid') || node.classList.contains('comparison-grid')) {
        Array.prototype.forEach.call(node.children, function(c) {
          if (c.nodeType === 1) units.push({ el: c, kind: 'block', keep: false, gap: 5 });
        });
        return;
      }
      if (tag === 'p' || (node.hasAttribute('data-pdf-block') && !node.querySelector('table, .diagram-slot, .box-vvi, .box-ncert, .box-flow'))) {
        units.push({ el: node, kind: 'block', keep: node.getAttribute('data-pdf-keep-with-next') === 'true', gap: 4 });
        return;
      }
      var kids = Array.prototype.filter.call(node.children, function(c) { return c.nodeType === 1; });
      if (kids.length > 0) {
        kids.forEach(visit);
      } else if (node.textContent && node.textContent.trim()) {
        units.push({ el: node, kind: 'block', keep: false, gap: 4 });
      }
    }
    Array.prototype.forEach.call(root.children, visit);
    return units;
  }

  function groupHeight(heights, gaps, keeps, idx, maxBudget) {
    var total = heights[idx];
    var i = idx;
    while (keeps[i] && i + 1 < heights.length) {
      var nextT = total + gaps[i] + heights[i + 1];
      if (nextT <= maxBudget) {
        total = nextT;
        i++;
      } else {
        total += gaps[i] + Math.min(heights[i + 1], 40);
        break;
      }
    }
    return total;
  }

  function packSheetTwoCol(sheet) {
    var source = sheet.querySelector('.notes-body-source');
    var host = sheet.querySelector('.two-col-pages-host');
    if (!source || !host) return;

    if (!state.isTwoCol) {
      host.innerHTML = '';
      host.style.display = 'none';
      source.classList.remove('is-packed-hidden');
      return;
    }

    source.classList.remove('is-packed-hidden');
    var units = collectUnits(source);
    host.innerHTML = '';
    if (units.length === 0) return;

    var isTight = state.marginMm <= 6;
    var sourceDiagrams = Array.prototype.slice.call(source.querySelectorAll('.diagram-slot'));

    var cs = window.getComputedStyle(sheet);
    var innerW = Math.max(460, Math.min(765, sheet.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0)));
    var colGap = isTight ? 10 : 12;
    var colW = Math.floor((innerW - colGap) / 2);
    var fullBudget = getUsableHeightPx();
    var sh = sheet.querySelector('.student-running-header');
    var shH = (sh && sh.style.display !== 'none') ? sh.getBoundingClientRect().height + 8 : 0;
    var hdr = sheet.querySelector('header.header-banner');
    var hdrH = hdr ? hdr.getBoundingClientRect().height + 14 : 0;
    var firstBudget = Math.max(320, fullBudget - hdrH - shH);

    var sandbox = document.createElement('div');
    sandbox.className = sheet.className;
    sandbox.style.cssText = 'position:fixed;left:-14000px;top:0;width:' + colW + 'px;max-width:' + colW + 'px;padding:0;margin:0;border:none;box-shadow:none;visibility:hidden;pointer-events:none;';
    sandbox.style.setProperty('--base-font', state.fontPx + 'px');
    sandbox.style.setProperty('--line-h', String(state.lineHeight));
    var mCol = document.createElement('div');
    mCol.className = 'two-col-column';
    mCol.style.width = colW + 'px';
    sandbox.appendChild(mCol);

    var clones = units.map(function(u) {
      var cl = u.el.cloneNode(true);
      if (u.kind === 'diagram') {
        var dIdx = sourceDiagrams.indexOf(u.el);
        if (dIdx >= 0) cl.setAttribute('data-source-diagram-idx', String(dIdx));
      }
      cl.querySelectorAll('svg').forEach(function(svg) {
        svg.removeAttribute('width');
        svg.removeAttribute('height');
        svg.style.width = '100%';
        svg.style.maxWidth = '100%';
        svg.style.height = 'auto';
      });
      var node = cl;
      if (u.kind === 'list-item') {
        var ul = document.createElement('ul');
        ul.className = (u.ulCls || '') + ' packed-ul-item';
        ul.appendChild(cl);
        node = ul;
      }
      var wrap = document.createElement('div');
      wrap.appendChild(node);
      mCol.appendChild(wrap);
      return node;
    });

    document.body.appendChild(sandbox);
    var heights = [], gaps = [], keeps = [];
    try {
      Array.prototype.forEach.call(mCol.children, function(wrap, idx) {
        heights.push(Math.ceil(wrap.getBoundingClientRect().height));
        gaps.push(isTight ? Math.max(2, units[idx].gap - 1) : units[idx].gap);
        keeps.push(units[idx].keep);
      });
    } finally {
      document.body.removeChild(sandbox);
    }

    var pages = [{ left: [], right: [] }];
    var pIdx = 0, col = 'left', cur = 0;
    for (var i = 0; i < heights.length; i++) {
      var budget = pIdx === 0 ? firstBudget : fullBudget;
      var need = keeps[i] ? groupHeight(heights, gaps, keeps, i, fullBudget) : heights[i];
      if (cur > 0.5 && cur + need > budget) {
        if (col === 'left') {
          col = 'right';
          cur = 0;
          if (pIdx === 0 && need > budget && need <= fullBudget) {
            pages.push({ left: [], right: [] });
            pIdx++;
            col = 'left';
            cur = 0;
          }
        } else {
          pages.push({ left: [], right: [] });
          pIdx++;
          col = 'left';
          cur = 0;
        }
      }
      pages[pIdx][col].push(i);
      cur += heights[i] + gaps[i];
    }

    function fillColumn(colEl, list) {
      var activeUl = null, activeCls = '';
      list.forEach(function(idx) {
        var u = units[idx], node = clones[idx];
        if (u.kind === 'list-item' && node.tagName.toLowerCase() === 'ul') {
          var li = node.firstElementChild;
          if (li) {
            var cls = (u.ulCls || '') + ' packed-ul-group';
            if (!activeUl || activeCls !== cls) {
              activeUl = document.createElement('ul');
              activeUl.className = cls;
              colEl.appendChild(activeUl);
              activeCls = cls;
            }
            activeUl.appendChild(li);
            return;
          }
        }
        activeUl = null; activeCls = '';
        colEl.appendChild(node);
      });
    }

    var frag = document.createDocumentFragment();
    pages.forEach(function(pg, idx) {
      var pgEl = document.createElement('div');
      pgEl.className = 'two-col-a4-page';
      if (pages.length > 1) {
        var badge = document.createElement('div');
        badge.className = 'two-col-page-badge no-print';
        badge.textContent = 'A4 पृष्ठ ' + (idx + 1) + ' / ' + pages.length + ' · बायाँ कॉलम ➔ दायाँ कॉलम (क्रमबद्ध)';
        pgEl.appendChild(badge);
      }
      var grid = document.createElement('div');
      grid.className = 'two-col-grid';
      var leftEl = document.createElement('div');
      leftEl.className = 'two-col-column two-col-left';
      fillColumn(leftEl, pg.left);
      var rightEl = document.createElement('div');
      rightEl.className = 'two-col-column two-col-right';
      fillColumn(rightEl, pg.right);
      grid.appendChild(leftEl);
      grid.appendChild(rightEl);
      pgEl.appendChild(grid);
      frag.appendChild(pgEl);
    });

    host.appendChild(frag);
    host.style.display = 'block';
    source.classList.add('is-packed-hidden');
  }

  function packAllTwoColSheets() {
    document.querySelectorAll('.a4-sheet:not([data-toc-sheet="true"])').forEach(packSheetTwoCol);
  }

  function updateEstimate() {
    var usableH = getUsableHeightPx();
    var sheets = document.querySelectorAll('.a4-sheet');
    var totalPages = 0;
    sheets.forEach(function(sheet) {
      if (sheet.getAttribute('data-toc-sheet') === 'true') {
        totalPages += Math.max(1, Math.ceil((sheet.scrollHeight || usableH) / usableH));
        return;
      }
      if (state.isTwoCol) {
        var nPages = Math.max(1, sheet.querySelectorAll('.two-col-a4-page').length);
        var pyq = sheet.querySelector('.pyq-section');
        var pyqH = (pyq && window.getComputedStyle(pyq).display !== 'none') ? pyq.getBoundingClientRect().height : 0;
        if (pyqH > 12) {
          var lastPg = sheet.querySelector('.two-col-a4-page:last-child');
          var lastH = lastPg ? lastPg.getBoundingClientRect().height : 0;
          var rem = Math.max(0, usableH - lastH - 18);
          var ov = Math.max(0, pyqH - rem);
          totalPages += nPages + (ov > 12 ? Math.ceil(ov / usableH) : 0);
        } else {
          totalPages += nPages;
        }
      } else {
        var cs = window.getComputedStyle(sheet);
        var padV = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
        var innerH = Math.max(120, sheet.scrollHeight - padV);
        totalPages += Math.max(1, Math.ceil(innerH / usableH));
      }
    });
    totalPages = Math.max(1, totalPages);
    var duplex = Math.ceil(totalPages / 2);
    document.getElementById('estPages').textContent = '~' + totalPages + ' A4 Pages';
    document.getElementById('estBw').textContent = '₹' + totalPages + ' B&W';
    document.getElementById('estColor').textContent = '₹' + (totalPages * 5) + ' Color';
    document.getElementById('estSheets').textContent = duplex + ' Double-Sided Sheets';
  }

  function updatePageCss() {
    var safeName = (state.studentName || '').replace(/"/g, '\\"');
    var safeRoll = (state.studentRoll || '').replace(/"/g, '\\"');
    var topCss = state.showStudentHdr
      ? '@top-left { content: "नाम: ' + (safeName || '____________') + ' | रोल नं.: ' + (safeRoll || '______') + '"; font-size: 8pt; color: #334155; font-family: "Noto Sans Devanagari", sans-serif; }'
      : '';
    var botCss = state.showPageNums
      ? '@bottom-right { content: "Page " counter(page) " of " counter(pages); font-size: 8pt; color: #334155; font-family: "Noto Sans Devanagari", sans-serif; }'
      : '';
    document.getElementById('dynamic-page-style').textContent =
      '@page { size: A4 portrait; margin: ' + state.marginMm + 'mm; ' + topCss + ' ' + botCss + ' }';
  }

  function syncUiState() {
    document.getElementById('fontPxDisplay').textContent = state.fontPx.toFixed(1) + 'px';
    document.getElementById('fontSlider').value = String(state.fontPx);

    document.getElementById('btnCol1').classList.toggle('active', !state.isTwoCol);
    document.getElementById('btnCol2').classList.toggle('active', state.isTwoCol);

    document.querySelectorAll('[data-lh]').forEach(function(b) {
      b.classList.toggle('active', Math.abs(parseFloat(b.getAttribute('data-lh')) - state.lineHeight) < 0.04);
    });
    document.querySelectorAll('[data-margin]').forEach(function(b) {
      b.classList.toggle('active', Number(b.getAttribute('data-margin')) === state.marginMm);
    });
    document.querySelectorAll('[data-ink]').forEach(function(b) {
      b.classList.toggle('active', b.getAttribute('data-ink') === state.inkMode);
    });

    var activePreset = null;
    if (Math.abs(state.fontPx - 9.5) < 0.01 && state.isTwoCol && Math.abs(state.lineHeight - 1.28) < 0.01 && state.marginMm === 4 && state.inkMode === 'bw') activePreset = 'pocket-bw';
    if (Math.abs(state.fontPx - 11) < 0.01 && state.isTwoCol && Math.abs(state.lineHeight - 1.4) < 0.01 && state.marginMm === 7 && state.inkMode === 'eco-color') activePreset = 'standard-exam';
    if (Math.abs(state.fontPx - 13.5) < 0.01 && !state.isTwoCol && Math.abs(state.lineHeight - 1.55) < 0.01 && state.marginMm === 10 && state.inkMode === 'full-color') activePreset = 'large-print';
    document.querySelectorAll('[data-preset]').forEach(function(b) {
      b.classList.toggle('active', b.getAttribute('data-preset') === activePreset);
    });
  }

  function applyAllStylesAndPack() {
    document.documentElement.style.setProperty('--base-font', state.fontPx + 'px');
    document.documentElement.style.setProperty('--line-h', String(state.lineHeight));
    document.documentElement.style.setProperty('--sheet-pad', state.marginMm + 'mm');

    var hideAllPyqs = !state.showMcqs && !state.showShort && !state.showLong;
    document.querySelectorAll('.a4-sheet').forEach(function(s) {
      s.style.setProperty('--base-font', state.fontPx + 'px');
      s.style.setProperty('--line-h', String(state.lineHeight));
      s.style.setProperty('--sheet-pad', state.marginMm + 'mm');
      s.classList.toggle('tight-mode', state.marginMm <= 6);
      s.classList.toggle('eco-color-mode', state.inkMode === 'eco-color');
      s.classList.toggle('bw-mode', state.inkMode === 'bw');
      s.classList.toggle('hide-diagrams', !state.showDiagrams);
      s.classList.toggle('hide-tables', !state.showTables);
      s.classList.toggle('hide-pyq-mcq', !state.showMcqs);
      s.classList.toggle('hide-pyq-short', !state.showShort);
      s.classList.toggle('hide-pyq-long', !state.showLong);
      s.classList.toggle('hide-all-pyqs', hideAllPyqs);
      s.classList.toggle('hide-answers', state.hideAnswers);

      var sh = s.querySelector('.student-running-header');
      if (sh) {
        sh.style.display = state.showStudentHdr ? 'flex' : 'none';
        var nSlot = sh.querySelector('.student-name-slot');
        var rSlot = sh.querySelector('.student-roll-slot');
        if (nSlot) nSlot.textContent = state.studentName.trim() || '________________________';
        if (rSlot) rSlot.textContent = state.studentRoll.trim() || '____________';
      }
    });

    updatePageCss();
    syncUiState();
    packAllTwoColSheets();
    requestAnimationFrame(updateEstimate);
  }

  function toggleDrawer() {
    var body = document.getElementById('studioBody');
    var btn = document.getElementById('btnToggleDrawer');
    var isCol = body.classList.toggle('collapsed');
    btn.textContent = isCol ? 'कंट्रोल खोलें' : 'संक्षिप्त करें';
  }

  function applyPreset(id) {
    if (id === 'pocket-bw') {
      state.fontPx = 9.5; state.isTwoCol = true; state.lineHeight = 1.28; state.marginMm = 4; state.inkMode = 'bw';
    } else if (id === 'standard-exam') {
      state.fontPx = 11; state.isTwoCol = true; state.lineHeight = 1.4; state.marginMm = 7; state.inkMode = 'eco-color';
    } else if (id === 'large-print') {
      state.fontPx = 13.5; state.isTwoCol = false; state.lineHeight = 1.55; state.marginMm = 10; state.inkMode = 'full-color';
    }
    applyAllStylesAndPack();
  }

  function setFontPx(val) {
    state.fontPx = Math.min(16, Math.max(8.5, +Number(val).toFixed(1)));
    applyAllStylesAndPack();
  }
  function changeFont(delta) { setFontPx(state.fontPx + delta * 0.5); }
  function setLineHeight(val) { state.lineHeight = val; applyAllStylesAndPack(); }
  function setMarginMm(mm) { state.marginMm = mm; applyAllStylesAndPack(); }
  function setLayout(twoCol) { state.isTwoCol = twoCol; applyAllStylesAndPack(); }
  function setInkMode(mode) { state.inkMode = mode; applyAllStylesAndPack(); }

  function applyFilters() {
    state.showDiagrams = document.getElementById('chkDiagrams').checked;
    state.showTables = document.getElementById('chkTables').checked;
    state.showMcqs = document.getElementById('chkMcqs').checked;
    state.showShort = document.getElementById('chkShort').checked;
    state.showLong = document.getElementById('chkLong').checked;
    state.hideAnswers = document.getElementById('chkHideAns').checked;
    applyAllStylesAndPack();
  }

  function applyHeaderFooter() {
    state.showStudentHdr = document.getElementById('chkStudentHdr').checked;
    state.studentName = document.getElementById('inpStudentName').value || '';
    state.studentRoll = document.getElementById('inpStudentRoll').value || '';
    state.showPageNums = document.getElementById('chkPageNums').checked;
    applyAllStylesAndPack();
  }

  function syncDiagramToSource(slot, dataUrl) {
    var dIdx = slot.getAttribute('data-source-diagram-idx');
    if (dIdx === null) return;
    var sheet = slot.closest('.a4-sheet');
    if (!sheet) return;
    var srcSlot = sheet.querySelectorAll('.notes-body-source .diagram-slot')[Number(dIdx)];
    if (!srcSlot) return;
    var svgW = srcSlot.querySelector('.diagram-svg-wrap');
    var img = srcSlot.querySelector('img.ncert-custom-img');
    var resetB = srcSlot.querySelector('.btn-img-reset');
    if (dataUrl) {
      if (img) { img.src = dataUrl; img.style.display = 'block'; }
      if (svgW) svgW.style.display = 'none';
      if (resetB) resetB.style.display = 'inline-flex';
    } else {
      if (img) { img.removeAttribute('src'); img.style.display = 'none'; }
      if (svgW) svgW.style.display = 'block';
      if (resetB) resetB.style.display = 'none';
    }
  }

  function loadNCERTImg(input) {
    if (!input.files || !input.files[0]) return;
    var slot = input.closest('.diagram-slot');
    if (!slot) return;
    var svgWrap = slot.querySelector('.diagram-svg-wrap');
    var img = slot.querySelector('img.ncert-custom-img');
    var resetBtn = slot.querySelector('.btn-img-reset');
    var reader = new FileReader();
    reader.onload = function(e) {
      var dataUrl = e.target.result;
      if (img) { img.src = dataUrl; img.style.display = 'block'; }
      if (svgWrap) svgWrap.style.display = 'none';
      if (resetBtn) resetBtn.style.display = 'inline-flex';
      syncDiagramToSource(slot, dataUrl);
      setTimeout(function() {
        if (state.isTwoCol) packAllTwoColSheets();
        updateEstimate();
      }, 60);
    };
    reader.readAsDataURL(input.files[0]);
  }

  function resetNCERTImg(btn) {
    var slot = btn.closest('.diagram-slot');
    if (!slot) return;
    var svgWrap = slot.querySelector('.diagram-svg-wrap');
    var img = slot.querySelector('img.ncert-custom-img');
    var fileInput = slot.querySelector('input[type="file"]');
    if (img) { img.removeAttribute('src'); img.style.display = 'none'; }
    if (svgWrap) svgWrap.style.display = 'block';
    if (fileInput) fileInput.value = '';
    btn.style.display = 'none';
    syncDiagramToSource(slot, null);
    setTimeout(function() {
      if (state.isTwoCol) packAllTwoColSheets();
      updateEstimate();
    }, 60);
  }

  window.addEventListener('load', function() {
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(applyAllStylesAndPack);
    } else {
      applyAllStylesAndPack();
    }
  });
</script>
</body>
</html>`;

  const fileName =
    fileNameOverride ??
    (chapters.length === 1
      ? `BSEB_Class12_Bio_Ch${chapters[0].id}_Offline.html`
      : `BSEB_Class12_Bio_Booklet_${chapters.length}Ch_Offline.html`);

  await saveOrDownloadFile({
    fileName,
    mimeType: 'text/html;charset=utf-8',
    data: html,
    isBase64: false,
    shareTitle: title,
  });
}
