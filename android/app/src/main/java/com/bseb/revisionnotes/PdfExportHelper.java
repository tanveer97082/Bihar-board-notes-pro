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
 * 1. Android System PrintManager (vector A4 PDF spooling via WebView.createPrintDocumentAdapter).
 * 2. Silent pure-white (#FFFFFF) multi-page A4 PdfDocument export saved to Downloads/BSEB_Notes/
 *    via MediaStore (Android 10+) or legacy Downloads folder + automatic FileProvider sharing.
 */
public final class PdfExportHelper {

    // Exact ISO A4 dimensions in PostScript points (72 DPI): 210mm x 297mm
    private static final int A4_WIDTH_PT = 595;
    private static final int A4_HEIGHT_PT = 842;

    public interface PdfExportCallback {
        void onSuccess(String savedLocation);
        void onError(String errorMessage);
    }

    private PdfExportHelper() {
    }

    /**
     * Opens Android's native PrintManager dialog pre-configured for Portrait ISO A4 pure-white printing.
     */
    public static void printWebView(Activity activity, WebView webView, String jobName) {
        PrintManager printManager = (PrintManager) activity.getSystemService(Context.PRINT_SERVICE);
        if (printManager == null) {
            return;
        }
        String safeJob = (jobName == null || jobName.trim().isEmpty()) ? "BSEB_Notes_A4" : jobName;
        PrintDocumentAdapter adapter = webView.createPrintDocumentAdapter(safeJob);
        PrintAttributes attributes = new PrintAttributes.Builder()
                .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                .setResolution(new PrintAttributes.Resolution("bseb_pdf", "A4_PDF", 300, 300))
                .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                .build();
        printManager.print(safeJob, adapter, attributes);
    }

    /**
     * Renders the WebView directly onto pure-white (#FFFFFF) A4 pages using android.graphics.pdf.PdfDocument,
     * saves to Downloads/BSEB_Notes/<fileName>, and launches Android's share/open chooser via FileProvider.
     */
    public static void exportSilentA4Pdf(
            Activity activity,
            WebView webView,
            String fileName,
            PdfExportCallback callback
    ) {
        final String safeName = fileName.endsWith(".pdf") ? fileName : (fileName + ".pdf");
        webView.post(() -> {
            PdfDocument pdfDocument = new PdfDocument();
            try {
                int viewWidth = Math.max(1, webView.getWidth());
                float density = activity.getResources().getDisplayMetrics().density;
                int contentHeightPx = Math.max(
                        webView.getHeight(),
                        (int) Math.ceil(webView.getContentHeight() * density)
                );

                // Scale WebView width cleanly onto A4 width (595pt) with 12pt safe margin
                final float horizontalMarginPt = 12f;
                final float verticalMarginPt = 14f;
                final float printableWidthPt = A4_WIDTH_PT - (horizontalMarginPt * 2f);
                final float printableHeightPt = A4_HEIGHT_PT - (verticalMarginPt * 2f);
                final float scale = printableWidthPt / (float) viewWidth;

                int pageSlicePx = Math.max(100, (int) Math.floor(printableHeightPt / scale));
                int totalPages = Math.max(1, (int) Math.ceil((double) contentHeightPx / (double) pageSlicePx));

                int originalScrollY = webView.getScrollY();

                for (int pageIndex = 0; pageIndex < totalPages; pageIndex++) {
                    PdfDocument.PageInfo pageInfo = new PdfDocument.PageInfo.Builder(
                            A4_WIDTH_PT,
                            A4_HEIGHT_PT,
                            pageIndex + 1
                    ).create();
                    PdfDocument.Page page = pdfDocument.startPage(pageInfo);
                    Canvas canvas = page.getCanvas();

                    // Force 100% solid pure-white A4 paper background (zero black pages in Dark Mode)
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

                webView.scrollTo(0, originalScrollY);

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

                // 3. Offer native share / open in PDF Viewer via FileProvider
                sharePdfViaFileProvider(activity, shareFile, safeName);
            } catch (Exception ex) {
                try {
                    pdfDocument.close();
                } catch (Exception ignored) {
                }
                if (callback != null) {
                    callback.onError(ex.getLocalizedMessage() != null ? ex.getLocalizedMessage() : "PDF generation failed");
                }
            }
        });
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
