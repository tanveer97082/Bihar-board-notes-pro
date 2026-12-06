import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export interface SaveFileOptions {
  fileName: string;
  mimeType: string;
  /** Raw UTF-8 text (for HTML) OR base64 string without data: prefix (for binary PDF) */
  data: string;
  isBase64?: boolean;
  shareTitle?: string;
}

function triggerBrowserBlobDownload(
  fileName: string,
  mimeType: string,
  data: string,
  isBase64: boolean
): void {
  let blob: Blob;
  if (isBase64) {
    const binaryStr = window.atob(data);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    blob = new Blob([bytes], { type: mimeType });
  } else {
    blob = new Blob([data], { type: mimeType });
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Saves or shares an exported PDF / HTML file cleanly on both:
 * - Native Android / iOS (Capacitor Filesystem + Share API so Android WebView opens
 *   the native Save/Open/Print/Share sheet cleanly without silent Blob download failures)
 * - Standard Web browsers (instant Blob download via <a download>).
 */
export async function saveOrDownloadFile({
  fileName,
  mimeType,
  data,
  isBase64 = false,
  shareTitle,
}: SaveFileOptions): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    triggerBrowserBlobDownload(fileName, mimeType, data, isBase64);
    return;
  }

  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');

  try {
    // 1. Write to app Cache directory for immediate native FileProvider URI sharing
    await Filesystem.writeFile({
      path: safeName,
      data,
      directory: Directory.Cache,
      encoding: isBase64 ? undefined : Encoding.UTF8,
      recursive: true,
    });

    // 2. Also save a persistent offline copy under Documents/BSEB_Notes (best-effort)
    try {
      await Filesystem.writeFile({
        path: `BSEB_Notes/${safeName}`,
        data,
        directory: Directory.Documents,
        encoding: isBase64 ? undefined : Encoding.UTF8,
        recursive: true,
      });
    } catch {
      // Scoped storage on some Android builds restricts Documents without SAF; Cache URI still works
    }

    const { uri } = await Filesystem.getUri({
      path: safeName,
      directory: Directory.Cache,
    });

    await Share.share({
      title: shareTitle ?? safeName,
      text: `${safeName} — BSEB Notes Studio`,
      url: uri,
      dialogTitle: 'PDF / HTML सेव या ओपन करें',
    });
  } catch (err) {
    // Ignore user cancelling the Android share sheet
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    if (msg.includes('cancel')) {
      return;
    }
    // Safe fallback to browser Blob download
    triggerBrowserBlobDownload(fileName, mimeType, data, isBase64);
  }
}
