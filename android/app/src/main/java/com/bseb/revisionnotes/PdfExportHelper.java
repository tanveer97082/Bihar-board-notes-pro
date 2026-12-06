package com.bseb.revisionnotes;

import android.app.Activity;
import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.util.Log;
import android.webkit.WebView;
import android.widget.Toast;

import java.util.function.IntConsumer;

/**
 * Sends the paginated Notes WebView to Android's native A4 print pipeline.
 */
public final class PdfExportHelper {

    private static final String TAG = "PdfExportHelper";

    private PdfExportHelper() {
    }

    public static void printWebView(
            Activity activity,
            WebView webView,
            String jobName,
            boolean isLandscape
    ) {
        if (activity == null || webView == null || activity.isFinishing() || activity.isDestroyed()) {
            Log.e(TAG, "Print request ignored because the Activity or WebView is unavailable");
            if (activity != null && !activity.isFinishing()) {
                Toast.makeText(activity, "The print preview is unavailable. Reopen Notes and try again.", Toast.LENGTH_LONG).show();
            }
            return;
        }

        String safeJob = jobName == null || jobName.trim().isEmpty() ? "BSEB_Notes_A4" : jobName;
        waitForPaginationReady(webView, 50, expectedPageCount -> {
            if (activity.isFinishing() || activity.isDestroyed()) return;

            PrintManager printManager = (PrintManager) activity.getSystemService(Context.PRINT_SERVICE);
            if (printManager == null) {
                Log.e(TAG, "Print service is unavailable");
                Toast.makeText(activity, "Android's print service is unavailable.", Toast.LENGTH_LONG).show();
                return;
            }

            Log.i(TAG, "Printing paginated A4 document with " + expectedPageCount + " pages");
            PrintDocumentAdapter adapter = webView.createPrintDocumentAdapter(safeJob);
            printManager.print(safeJob, adapter, createA4PrintAttributes(isLandscape));
        }, () -> {
            if (!activity.isFinishing() && !activity.isDestroyed()) {
                Toast.makeText(
                        activity,
                        "A4 pages are still being prepared. Please try printing again.",
                        Toast.LENGTH_LONG
                ).show();
            }
        });
    }

    private static PrintAttributes createA4PrintAttributes(boolean isLandscape) {
        PrintAttributes.MediaSize mediaSize = isLandscape
                ? PrintAttributes.MediaSize.ISO_A4.asLandscape()
                : PrintAttributes.MediaSize.ISO_A4;
        return new PrintAttributes.Builder()
                .setMediaSize(mediaSize)
                .setResolution(new PrintAttributes.Resolution("bseb_pdf", "A4_PDF", 300, 300))
                .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                .build();
    }

    private static void waitForPaginationReady(
            WebView webView,
            int attemptsRemaining,
            IntConsumer onReady,
            Runnable onTimeout
    ) {
        try {
            webView.evaluateJavascript(
                    "(function(){if(!window.prepareNotesForPrint||window.prepareNotesForPrint()!==true)return 0;"
                            + "var pages=Array.from(document.querySelectorAll('.preview-page'));"
                            + "var count=window.notesPaginationPageCount;"
                            + "return window.notesPaginationReady===true&&Number.isInteger(count)"
                            + "&&count>0&&pages.length===count?count:0;})()",
                    result -> {
                        int pageCount = 0;
                        if (result != null) {
                            try {
                                pageCount = Integer.parseInt(result);
                            } catch (NumberFormatException ex) {
                                Log.w(TAG, "Pagination returned an invalid page count: " + result, ex);
                            }
                        }
                        if (pageCount > 0) {
                            onReady.accept(pageCount);
                        } else if (attemptsRemaining <= 0 || !webView.postDelayed(
                                () -> waitForPaginationReady(
                                        webView,
                                        attemptsRemaining - 1,
                                        onReady,
                                        onTimeout
                                ),
                                100L
                        )) {
                            onTimeout.run();
                        }
                    }
            );
        } catch (RuntimeException ex) {
            Log.e(TAG, "Could not check A4 page readiness", ex);
            onTimeout.run();
        }
    }
}
