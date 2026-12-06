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
import android.util.Log;
import android.webkit.WebView;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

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
    private static final int MAX_SILENT_PDF_PAGES = 120;
    private static final ExecutorService PDF_IO_EXECUTOR = Executors.newSingleThreadExecutor();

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
        if (activity == null || webView == null || activity.isFinishing() || activity.isDestroyed()) {
            Log.e("PdfExportHelper", "Print request ignored because the Activity or WebView is unavailable");
            if (activity != null && !activity.isFinishing()) {
                Toast.makeText(activity, "The print preview is unavailable. Reopen Notes and try again.", Toast.LENGTH_LONG).show();
            }
            return;
        }
        PrintManager printManager = (PrintManager) activity.getSystemService(Context.PRINT_SERVICE);
        if (printManager == null) {
            Log.e("PdfExportHelper", "Print service is unavailable");
            Toast.makeText(activity, "Android's print service is unavailable.", Toast.LENGTH_LONG).show();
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
        if (activity == null || webView == null || activity.isFinishing() || activity.isDestroyed()) {
            reportError(callback, "PDF export is unavailable because the screen is no longer active.");
            return;
        }
        final String requestedName = fileName == null || fileName.trim().isEmpty() ? "BSEB_Notes_A4" : fileName.trim();
        final String safeName = requestedName.toLowerCase(java.util.Locale.ROOT).endsWith(".pdf")
                ? requestedName
                : (requestedName + ".pdf");
        final int pageWidthPt = isLandscape ? A4_PORTRAIT_HEIGHT_PT : A4_PORTRAIT_WIDTH_PT;
        final int pageHeightPt = isLandscape ? A4_PORTRAIT_WIDTH_PT : A4_PORTRAIT_HEIGHT_PT;

        boolean posted = webView.post(() -> {
            try {
                if (activity.isFinishing() || activity.isDestroyed()) {
                    reportError(callback, "PDF export was cancelled because the screen was closed.");
                    return;
                }
                webView.evaluateJavascript("if (window.setPdfCaptureMode) window.setPdfCaptureMode(true);", null);
                boolean capturePosted = webView.postDelayed(() -> new PdfCaptureSession(
                    activity,
                    webView,
                    safeName,
                    pageWidthPt,
                    pageHeightPt,
                    marginMm,
                    callback
                ).start(), 110L);
                if (!capturePosted) reportError(callback, "PDF capture could not be scheduled.");
            } catch (Exception ex) {
                Log.e("PdfExportHelper", "Could not schedule PDF capture", ex);
                reportError(callback, "PDF export could not be started.");
            }
        });
        if (!posted) reportError(callback, "PDF export could not be scheduled.");
    }

    private static final class PdfCaptureSession {
        private final Activity activity;
        private final WebView webView;
        private final String safeName;
        private final int pageWidthPt;
        private final int pageHeightPt;
        private final int marginMm;
        private final PdfExportCallback callback;
        private final PdfDocument pdfDocument = new PdfDocument();
        private int originalScrollX;
        private int originalScrollY;
        private int pageSlicePx;
        private int totalPages;
        private int pageIndex;
        private boolean restored;

        PdfCaptureSession(
                Activity activity,
                WebView webView,
                String safeName,
                int pageWidthPt,
                int pageHeightPt,
                int marginMm,
                PdfExportCallback callback
        ) {
            this.activity = activity;
            this.webView = webView;
            this.safeName = safeName;
            this.pageWidthPt = pageWidthPt;
            this.pageHeightPt = pageHeightPt;
            this.marginMm = marginMm;
            this.callback = callback;
        }

        void start() {
            try {
                if (activity.isFinishing() || activity.isDestroyed()) {
                    fail("PDF export was cancelled because the screen is no longer active.");
                    return;
                }
                originalScrollX = webView.getScrollX();
                originalScrollY = webView.getScrollY();
                webView.scrollTo(0, 0);
                int viewWidth = Math.max(1, webView.getWidth());
                float density = activity.getResources().getDisplayMetrics().density;
                if (!Float.isFinite(density) || density <= 0f) density = 1f;
                double scaledHeight = Math.ceil((double) webView.getContentHeight() * density);
                int contentHeightPx = Math.max(
                        webView.getHeight(),
                        (int) Math.min(Integer.MAX_VALUE, Math.max(1d, scaledHeight))
                );

                float pageMarginPt = Math.max(0, Math.min(30, marginMm)) * 72f / 25.4f;
                float printableWidthPt = pageWidthPt - (pageMarginPt * 2f);
                float printableHeightPt = pageHeightPt - (pageMarginPt * 2f);
                float scale = printableWidthPt / (float) viewWidth;
                pageSlicePx = Math.max(100, (int) Math.floor(printableHeightPt / scale));
                totalPages = Math.max(1, (int) Math.ceil((double) contentHeightPx / pageSlicePx));
                if (totalPages > MAX_SILENT_PDF_PAGES) {
                    fail("This document is too long for silent export. Use the Android print dialog instead.");
                    return;
                }
                captureNextPage(pageMarginPt, printableWidthPt, printableHeightPt, scale);
            } catch (Exception ex) {
                fail(ex.getLocalizedMessage() != null ? ex.getLocalizedMessage() : "PDF capture failed.");
            }
        }

        private void captureNextPage(
                float pageMarginPt,
                float printableWidthPt,
                float printableHeightPt,
                float scale
        ) {
            try {
                if (activity.isFinishing() || activity.isDestroyed()) {
                    fail("PDF export was cancelled because the screen was closed.");
                    return;
                }
                if (pageIndex >= totalPages) {
                    restoreWebView();
                    writeAndSave();
                    return;
                }

                PdfDocument.PageInfo pageInfo = new PdfDocument.PageInfo.Builder(
                        pageWidthPt,
                        pageHeightPt,
                        pageIndex + 1
                ).create();
                PdfDocument.Page page = pdfDocument.startPage(pageInfo);
                Canvas canvas = page.getCanvas();
                canvas.drawColor(Color.WHITE);
                canvas.save();
                canvas.translate(pageMarginPt, pageMarginPt);
                canvas.clipRect(0f, 0f, printableWidthPt, printableHeightPt);
                canvas.scale(scale, scale);
                canvas.translate(0f, -(float) pageIndex * pageSlicePx);
                webView.draw(canvas);
                canvas.restore();
                pdfDocument.finishPage(page);
                pageIndex++;

                if (!webView.post(() -> captureNextPage(
                        pageMarginPt,
                        printableWidthPt,
                        printableHeightPt,
                        scale
                ))) {
                    fail("PDF capture could not be scheduled.");
                }
            } catch (Exception ex) {
                fail(ex.getLocalizedMessage() != null ? ex.getLocalizedMessage() : "PDF capture failed.");
            }
        }

        private void writeAndSave() {
            try {
                PDF_IO_EXECUTOR.execute(() -> {
                    File shareFile = new File(activity.getCacheDir(), safeName);
                    try {
                        try (FileOutputStream output = new FileOutputStream(shareFile)) {
                            pdfDocument.writeTo(output);
                        }
                        pdfDocument.close();
                        String savedLocation = saveToPublicDownloads(activity, shareFile, safeName);
                        activity.runOnUiThread(() -> {
                            if (callback != null) {
                                try {
                                    callback.onSuccess(savedLocation);
                                } catch (RuntimeException callbackError) {
                                    Log.e("PdfExportHelper", "PDF success callback failed", callbackError);
                                }
                            }
                            if (!activity.isFinishing() && !activity.isDestroyed()) {
                                sharePdfViaFileProvider(activity, shareFile, safeName);
                            }
                        });
                    } catch (Exception ex) {
                        closeDocument();
                        Log.e("PdfExportHelper", "PDF generation failed", ex);
                        reportErrorOnMain(ex.getLocalizedMessage() != null ? ex.getLocalizedMessage() : "PDF generation failed.");
                    }
                });
            } catch (Exception ex) {
                fail("PDF saving could not be scheduled.");
            }
        }

        private void fail(String message) {
            restoreWebView();
            closeDocument();
            reportErrorOnMain(message);
        }

        private void restoreWebView() {
            if (restored) return;
            restored = true;
            try {
                webView.evaluateJavascript("if (window.setPdfCaptureMode) window.setPdfCaptureMode(false);", null);
                webView.scrollTo(originalScrollX, originalScrollY);
            } catch (Exception ex) {
                Log.w("PdfExportHelper", "Could not restore WebView after PDF capture", ex);
            }
        }

        private void closeDocument() {
            try {
                pdfDocument.close();
            } catch (Exception ex) {
                Log.w("PdfExportHelper", "Could not close PDF document", ex);
            }
        }

        private void reportErrorOnMain(String message) {
            if (callback == null) {
                Log.e("PdfExportHelper", message);
                return;
            }
            activity.runOnUiThread(() -> {
                try {
                    callback.onError(message);
                } catch (RuntimeException callbackError) {
                    Log.e("PdfExportHelper", "PDF error callback failed", callbackError);
                }
            });
        }
    }

    private static void reportError(PdfExportCallback callback, String message) {
        if (callback == null) {
            Log.e("PdfExportHelper", message);
            return;
        }
        try {
            callback.onError(message);
        } catch (RuntimeException callbackError) {
            Log.e("PdfExportHelper", "PDF error callback failed", callbackError);
        }
    }

    private static String saveToPublicDownloads(Activity activity, File sourceFile, String fileName) throws IOException {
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
            try {
                try (InputStream input = new FileInputStream(sourceFile);
                     OutputStream os = resolver.openOutputStream(uri)) {
                    if (os == null) {
                        throw new IOException("Unable to open MediaStore output stream");
                    }
                    byte[] buffer = new byte[16384];
                    int read;
                    while ((read = input.read(buffer)) != -1) os.write(buffer, 0, read);
                }
                values.clear();
                values.put(MediaStore.Downloads.IS_PENDING, 0);
                if (resolver.update(uri, values, null, null) <= 0) {
                    throw new IOException("MediaStore could not publish the exported PDF");
                }
                return "Downloads/BSEB_Notes/" + fileName;
            } catch (IOException | RuntimeException ex) {
                try {
                    resolver.delete(uri, null, null);
                } catch (RuntimeException cleanupError) {
                    ex.addSuppressed(cleanupError);
                }
                throw ex;
            }
        } else {
            File downloadsDir = new File(
                    Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS),
                    "BSEB_Notes"
            );
            if (!downloadsDir.exists() && !downloadsDir.mkdirs()) {
                File externalDocuments = activity.getExternalFilesDir(Environment.DIRECTORY_DOCUMENTS);
                downloadsDir = externalDocuments != null ? externalDocuments : activity.getCacheDir();
            }
            File outFile = new File(downloadsDir, fileName);
            try (InputStream input = new FileInputStream(sourceFile);
                 FileOutputStream output = new FileOutputStream(outFile)) {
                byte[] buffer = new byte[16384];
                int read;
                while ((read = input.read(buffer)) != -1) output.write(buffer, 0, read);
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
        } catch (Exception shareError) {
            // Permanent file is already saved in Downloads/BSEB_Notes/
            Log.w("PdfExportHelper", "PDF was saved but could not be opened for sharing", shareError);
        }
    }
}
