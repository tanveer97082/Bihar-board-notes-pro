package com.bseb.revisionnotes

import android.content.Context
import android.util.Log
import java.io.PrintWriter
import java.io.StringWriter
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

internal object CrashLog {
    private const val FILE_NAME = "crash.log"
    @Volatile private var installed = false
    @Volatile private var noticeShown = false

    @Synchronized
    fun install(context: Context) {
        if (installed) return
        installed = true
        val appContext = context.applicationContext
        val previous = Thread.getDefaultUncaughtExceptionHandler()
        Thread.setDefaultUncaughtExceptionHandler { thread, error ->
            try {
                val trace = StringWriter().also { error.printStackTrace(PrintWriter(it)) }.toString()
                val timestamp = SimpleDateFormat("yyyy-MM-dd HH:mm:ss.SSS Z", Locale.US).format(Date())
                appContext.openFileOutput(FILE_NAME, Context.MODE_APPEND).bufferedWriter().use {
                    it.appendLine("[$timestamp] Uncaught exception on thread ${thread.name}")
                    it.appendLine(trace)
                    it.appendLine()
                }
            } catch (loggingError: Exception) {
                Log.e("BSEBCrashLog", "Could not persist uncaught exception", loggingError)
                Log.e("BSEBCrashLog", "Uncaught exception on ${thread.name}", error)
            }

            if (previous != null) {
                previous.uncaughtException(thread, error)
            } else {
                Runtime.getRuntime().halt(10)
            }
        }
    }

    fun showPreviousCrashNotice(context: Context) {
        if (noticeShown) return
        val hasLog = runCatching { context.openFileInput(FILE_NAME).use { it.read() != -1 } }.getOrDefault(false)
        if (hasLog) {
            noticeShown = true
            android.widget.Toast.makeText(
                context,
                "A previous crash was recorded. Open Settings to review its log.",
                android.widget.Toast.LENGTH_LONG
            ).show()
        }
    }

    fun read(context: Context): String? =
        runCatching { context.openFileInput(FILE_NAME).bufferedReader().use { it.readText() } }.getOrNull()
}
