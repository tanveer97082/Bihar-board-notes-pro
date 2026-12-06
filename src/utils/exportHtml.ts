import { ChapterData, PrintOptions } from '../types/biology';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function exportCurrentSheetsToHtml(
  chapters: ChapterData[],
  options: PrintOptions
): void {
  const sheetElements = document.querySelectorAll('.a4-sheet');
  if (sheetElements.length === 0) return;

  const clonedContent = Array.from(sheetElements)
    .map((el) => {
      const clone = el.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('.no-print').forEach((n) => n.remove());
      clone.querySelectorAll('.print-only').forEach((n) => {
        (n as HTMLElement).style.display = 'block';
      });
      return clone.outerHTML;
    })
    .join('\n<div style="page-break-before: always;"></div>\n');

  const title =
    chapters.length === 1
      ? `Chapter ${chapters[0].id}: ${chapters[0].titleHindi} - Bihar Board Class 12 Notes`
      : `Bihar Board Class 12 Biology - ${chapters.length} Chapters Revision Notes`;

  const fontStack =
    options.fontFamily === 'kalam'
      ? "'Kalam', 'Noto Sans Devanagari', cursive"
      : "'Noto Sans Devanagari', sans-serif";

  const html = `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&family=Noto+Sans+Devanagari:wght@400;600;700&display=swap" rel="stylesheet" />
<style>
  @page { size: A4; margin: 12mm; }
  * { box-sizing: border-box; }
  body {
    font-family: ${fontStack};
    font-size: ${options.density === 'compact' ? '13.25px' : '14.5px'};
    line-height: 1.55;
    color: #111;
    background: #fff;
    margin: 0;
    padding: 12px;
  }
  .a4-sheet { max-width: 210mm; margin: 0 auto; }
  table { width: 100%; border-collapse: collapse; margin: 8px 0; }
  th, td { border: 1.5px solid #222; padding: 4px 8px; text-align: left; }
  svg { max-width: 100%; height: auto; display: block; margin: 0 auto; }
  svg text { font-family: ${fontStack}; }
  @media print {
    body { padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .print-avoid-break { break-inside: avoid; page-break-inside: avoid; }
    .print-break-before { break-before: page; page-break-before: always; }
  }
</style>
</head>
<body>
${clonedContent}
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download =
    chapters.length === 1
      ? `BSEB_Class12_Bio_Ch${chapters[0].id}.html`
      : `BSEB_Class12_Bio_Booklet_${chapters.length}Ch.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
