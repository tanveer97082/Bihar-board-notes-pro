package com.bseb.revisionnotes;

import android.app.Activity;
import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintJob;
import android.print.PrintManager;
import android.util.Log;
import android.webkit.WebView;
import android.widget.Toast;

import java.util.Map;
import java.util.WeakHashMap;
import java.util.function.IntConsumer;
import android.os.Handler;
import android.os.Looper;

/**
 * Sends the paginated Notes WebView to Android's native A4 print pipeline.
 */
public final class PdfExportHelper {

    private static final String TAG = "PdfExportHelper";
    private static final long PRINT_JOB_POLL_INTERVAL_MS = 1000L;
    private static final Map<WebView, PrintRequest> ACTIVE_PRINTS = new WeakHashMap<>();
    private static final Handler MAIN_HANDLER = new Handler(Looper.getMainLooper());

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

        PrintRequest request = new PrintRequest();
        synchronized (ACTIVE_PRINTS) {
            if (ACTIVE_PRINTS.containsKey(webView)) {
                Log.w(TAG, "Ignoring duplicate print request while this WebView has an active print job");
                Toast.makeText(activity, "A print job is already open. Finish or cancel it before starting another.", Toast.LENGTH_LONG).show();
                return;
            }
            ACTIVE_PRINTS.put(webView, request);
        }

        String safeJob = jobName == null || jobName.trim().isEmpty() ? "BSEB_Notes_A4" : jobName;
        waitForPaginationReady(webView, 50, expectedPageCount -> {
            if (activity.isFinishing() || activity.isDestroyed()) {
                releasePrint(webView, request);
                return;
            }

            try {
                PrintManager printManager = (PrintManager) activity.getSystemService(Context.PRINT_SERVICE);
                if (printManager == null) {
                    Log.e(TAG, "Print service is unavailable");
                    Toast.makeText(activity, "Android's print service is unavailable.", Toast.LENGTH_LONG).show();
                    releasePrint(webView, request);
                    return;
                }

                Log.i(TAG, "Printing paginated A4 document with " + expectedPageCount + " pages");
                PrintDocumentAdapter adapter = webView.createPrintDocumentAdapter(safeJob);
                request.job = printManager.print(safeJob, adapter, createA4PrintAttributes(isLandscape));
                if (request.job == null) {
                    Log.e(TAG, "Android's print service did not create a print job");
                    Toast.makeText(activity, "Could not start the print job. Please try again.", Toast.LENGTH_LONG).show();
                    releasePrint(webView, request);
                    return;
                }
                monitorPrintJob(webView, request, activity);
            } catch (RuntimeException ex) {
                Log.e(TAG, "Could not start the A4 print job", ex);
                Toast.makeText(activity, "Could not start printing. Close any open print dialog and try again.", Toast.LENGTH_LONG).show();
                releasePrint(webView, request);
            }
        }, () -> {
            releasePrint(webView, request);
            if (!activity.isFinishing() && !activity.isDestroyed()) {
                Toast.makeText(
                        activity,
                        "A4 pages are still being prepared. Please try printing again.",
                        Toast.LENGTH_LONG
                ).show();
            }
        });
    }

    private static void monitorPrintJob(WebView webView, PrintRequest request, Activity activity) {
        MAIN_HANDLER.postDelayed(() -> {
            if (!isCurrentRequest(webView, request)) return;
            PrintJob job = request.job;
            if (job == null || job.isCompleted() || job.isFailed() || job.isCancelled()) {
                releasePrint(webView, request);
                return;
            }
            if (activity.isFinishing() || activity.isDestroyed()) {
                releasePrint(webView, request);
                return;
            }
            monitorPrintJob(webView, request, activity);
        }, PRINT_JOB_POLL_INTERVAL_MS);
    }

    private static boolean isCurrentRequest(WebView webView, PrintRequest request) {
        synchronized (ACTIVE_PRINTS) {
            return ACTIVE_PRINTS.get(webView) == request;
        }
    }

    private static void releasePrint(WebView webView, PrintRequest request) {
        synchronized (ACTIVE_PRINTS) {
            if (ACTIVE_PRINTS.get(webView) == request) {
                ACTIVE_PRINTS.remove(webView);
            }
        }
    }

    private static final class PrintRequest {
        private PrintJob job;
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
