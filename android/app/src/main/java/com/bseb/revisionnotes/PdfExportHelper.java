package com.bseb.revisionnotes;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.pdf.PdfDocument;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.webkit.WebView;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;

/**
 * Native Java PDF & Print engine supporting:
 * 1. Android System PrintManager (Portrait ISO_A4 or Landscape ISO_A4.asLandscape()).
 * 2. Silent pure-white (#FFFFFF) multi-page A4 PdfDocument export (595x842 Portrait or 842x595 Landscape)
 *    with automatic hiding of physical rulers and diagram photo buttons before capture,
 *    saved straight to Downloads/BSEB_Notes/ via MediaStore or legacy storage + FileProvider sharing.
 */
public final class PdfExportHelper {

    // Exact ISO A4 dimensions in PostScript points (72 DPI): 210mm x 297mm
    private static final int A4_PORTRAIT_WIDTH_PT = 595;
    private static final int A4_PORTRAIT_HEIGHT_PT = 842;

    public interface PdfExportCallback {
        void onSuccess(String savedLocation);
        void onError(String errorMessage);
    }

    private PdfExportHelper() {
    }

    /**
     * Opens Android's native PrintManager dialog pre-configured for Portrait or Landscape ISO A4.
     */
    public static void printWebView(
            Activity activity,
            WebView webView,
            String jobName,
            boolean isLandscape
    ) {
        PrintManager printManager = (PrintManager) activity.getSystemService(Context.PRINT_SERVICE);
        if (printManager == null) {
            return;
        }
        String safeJob = (jobName == null || jobName.trim().isEmpty()) ? "BSEB_Notes_A4" : jobName;
        PrintDocumentAdapter adapter = webView.createPrintDocumentAdapter(safeJob);
        PrintAttributes.MediaSize mediaSize = isLandscape
                ? PrintAttributes.MediaSize.ISO_A4.asLandscape()
                : PrintAttributes.MediaSize.ISO_A4;
        PrintAttributes attributes = new PrintAttributes.Builder()
                .setMediaSize(mediaSize)
                .setResolution(new PrintAttributes.Resolution("bseb_pdf", "A4_PDF", 300, 300))
                .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                .build();
        printManager.print(safeJob, adapter, attributes);
    }

    /**
     * Toggles pdf-export-capture mode in the WebView so physical rulers and UI buttons are hidden,
     * renders pure-white (#FFFFFF) Portrait or Landscape A4 pages via PdfDocument, saves to
     * Downloads/BSEB_Notes/<fileName>, and opens the native FileProvider share chooser.
     */
    public static void exportSilentA4Pdf(
            Activity activity,
            WebView webView,
            String fileName,
            boolean isLandscape,
            int marginMm,
            PdfExportCallback callback
    ) {
        final String safeName = fileName.endsWith(".pdf") ? fileName : (fileName + ".pdf");
        final int pageWidthPt = isLandscape ? A4_PORTRAIT_HEIGHT_PT : A4_PORTRAIT_WIDTH_PT;
        final int pageHeightPt = isLandscape ? A4_PORTRAIT_WIDTH_PT : A4_PORTRAIT_HEIGHT_PT;

        webView.post(() -> {
            webView.evaluateJavascript("if (window.setPdfCaptureMode) window.setPdfCaptureMode(true);", null);
            webView.postDelayed(() -> captureAndSavePdf(
                    activity,
                    webView,
                    safeName,
                    pageWidthPt,
                    pageHeightPt,
                    marginMm,
                    callback
            ), 110L);
        });
    }

    private static void captureAndSavePdf(
            Activity activity,
            WebView webView,
            String safeName,
            int pageWidthPt,
            int pageHeightPt,
            int marginMm,
            PdfExportCallback callback
    ) {
        PdfDocument pdfDocument = new PdfDocument();
        int originalScrollX = webView.getScrollX();
        int originalScrollY = webView.getScrollY();
        try {
            webView.scrollTo(0, 0);
            int viewWidth = Math.max(1, webView.getWidth());
            float density = activity.getResources().getDisplayMetrics().density;
            int contentHeightPx = Math.max(
                    webView.getHeight(),
                    (int) Math.ceil(webView.getContentHeight() * density)
            );

            final float horizontalMarginPt = Math.max(0, Math.min(30, marginMm)) * 72f / 25.4f;
            final float verticalMarginPt = horizontalMarginPt;
            final float printableWidthPt = pageWidthPt - (horizontalMarginPt * 2f);
            final float printableHeightPt = pageHeightPt - (verticalMarginPt * 2f);
            final float scale = printableWidthPt / (float) viewWidth;

            int pageSlicePx = Math.max(100, (int) Math.floor(printableHeightPt / scale));
            int totalPages = Math.max(1, (int) Math.ceil((double) contentHeightPx / (double) pageSlicePx));

            for (int pageIndex = 0; pageIndex < totalPages; pageIndex++) {
                PdfDocument.PageInfo pageInfo = new PdfDocument.PageInfo.Builder(
                        pageWidthPt,
                        pageHeightPt,
                        pageIndex + 1
                ).create();
                PdfDocument.Page page = pdfDocument.startPage(pageInfo);
                Canvas canvas = page.getCanvas();

                // Force 100% solid pure-white A4 paper background (never black in Dark Mode)
                canvas.drawColor(Color.WHITE);

                canvas.save();
                canvas.translate(horizontalMarginPt, verticalMarginPt);
                canvas.clipRect(0f, 0f, printableWidthPt, printableHeightPt);
                canvas.scale(scale, scale);

                int sliceTopPx = pageIndex * pageSlicePx;
                canvas.translate(0f, -sliceTopPx);
                webView.draw(canvas);
                canvas.restore();

                pdfDocument.finishPage(page);
            }

            // 1. Write shareable cache copy for FileProvider
            File shareFile = new File(activity.getCacheDir(), safeName);
            try (FileOutputStream cacheFos = new FileOutputStream(shareFile)) {
                pdfDocument.writeTo(cacheFos);
            }

            // 2. Save permanent copy into Downloads/BSEB_Notes/
            String savedLocation = saveToPublicDownloads(activity, pdfDocument, safeName);

            pdfDocument.close();

            if (callback != null) {
                callback.onSuccess(savedLocation);
            }

            // 3. Launch native share / open in PDF Viewer via FileProvider
            sharePdfViaFileProvider(activity, shareFile, safeName);
        } catch (Exception ex) {
            try {
                pdfDocument.close();
            } catch (Exception ignored) {
            }
            if (callback != null) {
                callback.onError(ex.getLocalizedMessage() != null ? ex.getLocalizedMessage() : "PDF generation failed");
            }
        } finally {
            webView.evaluateJavascript("if (window.setPdfCaptureMode) window.setPdfCaptureMode(false);", null);
            webView.scrollTo(originalScrollX, originalScrollY);
        }
    }

    private static String saveToPublicDownloads(
            Activity activity,
            PdfDocument pdfDocument,
            String fileName
    ) throws IOException {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ContentResolver resolver = activity.getContentResolver();
            ContentValues values = new ContentValues();
            values.put(MediaStore.Downloads.DISPLAY_NAME, fileName);
            values.put(MediaStore.Downloads.MIME_TYPE, "application/pdf");
            values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/BSEB_Notes");
            values.put(MediaStore.Downloads.IS_PENDING, 1);

            Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
            if (uri == null) {
                throw new IOException("MediaStore Downloads URI creation failed");
            }
            try (OutputStream os = resolver.openOutputStream(uri)) {
                if (os == null) {
                    throw new IOException("Unable to open MediaStore output stream");
                }
                pdfDocument.writeTo(os);
            }
            values.clear();
            values.put(MediaStore.Downloads.IS_PENDING, 0);
            resolver.update(uri, values, null, null);
            return "Downloads/BSEB_Notes/" + fileName;
        } else {
            File downloadsDir = new File(
                    Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS),
                    "BSEB_Notes"
            );
            if (!downloadsDir.exists() && !downloadsDir.mkdirs()) {
                downloadsDir = activity.getExternalFilesDir(Environment.DIRECTORY_DOCUMENTS);
            }
            File outFile = new File(downloadsDir, fileName);
            try (FileOutputStream fos = new FileOutputStream(outFile)) {
                pdfDocument.writeTo(fos);
            }
            return outFile.getAbsolutePath();
        }
    }

    private static void sharePdfViaFileProvider(Activity activity, File pdfFile, String fileName) {
        try {
            Uri contentUri = FileProvider.getUriForFile(
                    activity,
                    activity.getPackageName() + ".fileprovider",
                    pdfFile
            );
            Intent shareIntent = new Intent(Intent.ACTION_SEND);
            shareIntent.setType("application/pdf");
            shareIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
            shareIntent.putExtra(Intent.EXTRA_SUBJECT, fileName);
            shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            activity.startActivity(Intent.createChooser(shareIntent, "A4 PDF ओपन या शेयर करें"));
        } catch (Exception ignored) {
            // Permanent file is already saved in Downloads/BSEB_Notes/
        }
    }
}
