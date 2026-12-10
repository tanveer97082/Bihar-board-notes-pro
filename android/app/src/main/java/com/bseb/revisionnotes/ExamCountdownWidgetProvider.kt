package com.bseb.revisionnotes

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Build
import android.widget.RemoteViews
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.TimeZone

/**
 * Native Android Home Screen Widget displaying:
 * - Live BSEB Class 12 Exam 2027 Countdown (Days · Hours · Mins)
 * - Next upcoming subject exam date from the 2027 Board schedule
 * - Today's 3-Step Target progress (X/3) and Target Board Score
 * Tapping anywhere on the widget launches BSEB Topper Studio immediately.
 */
class ExamCountdownWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (widgetId in appWidgetIds) {
            updateSingleWidget(context, appWidgetManager, widgetId)
        }
    }

    override fun onEnabled(context: Context) {
        super.onEnabled(context)
        updateAllWidgets(context)
    }

    companion object {
        private val IST_TZ: TimeZone = TimeZone.getTimeZone("Asia/Kolkata")

        private data class ExamDateSlot(
            val subjectId: String,
            val labelEn: String,
            val labelHi: String,
            val year: Int,
            val monthZeroBased: Int,
            val day: Int,
            val dateText: String
        )

        private val EXAM_2027_SCHEDULE = listOf(
            ExamDateSlot("biology", "Biology", "जीव विज्ञान", 2027, Calendar.FEBRUARY, 1, "1 Feb 2027"),
            ExamDateSlot("mathematics", "Mathematics", "गणित", 2027, Calendar.FEBRUARY, 2, "2 Feb 2027"),
            ExamDateSlot("physics", "Physics", "भौतिकी", 2027, Calendar.FEBRUARY, 3, "3 Feb 2027"),
            ExamDateSlot("english", "English", "अंग्रेज़ी", 2027, Calendar.FEBRUARY, 4, "4 Feb 2027"),
            ExamDateSlot("chemistry", "Chemistry", "रसायन विज्ञान", 2027, Calendar.FEBRUARY, 5, "5 Feb 2027"),
            ExamDateSlot("hindi", "Hindi", "हिंदी", 2027, Calendar.FEBRUARY, 6, "6 Feb 2027"),
            ExamDateSlot("urdu", "Urdu", "उर्दू", 2027, Calendar.FEBRUARY, 6, "6 Feb 2027")
        )

        private fun examStartMillis(slot: ExamDateSlot): Long {
            return Calendar.getInstance(IST_TZ).apply {
                set(slot.year, slot.monthZeroBased, slot.day, 9, 30, 0)
                set(Calendar.MILLISECOND, 0)
            }.timeInMillis
        }

        fun updateAllWidgets(context: Context) {
            val appCtx = context.applicationContext
            val manager = AppWidgetManager.getInstance(appCtx) ?: return
            val ids = manager.getAppWidgetIds(ComponentName(appCtx, ExamCountdownWidgetProvider::class.java))
            if (ids != null && ids.isNotEmpty()) {
                for (id in ids) {
                    updateSingleWidget(appCtx, manager, id)
                }
            }
        }

        fun requestPinWidget(context: Context): Boolean {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return false
            val manager = AppWidgetManager.getInstance(context) ?: return false
            if (!manager.isRequestPinAppWidgetSupported) return false
            val provider = ComponentName(context, ExamCountdownWidgetProvider::class.java)
            return runCatching {
                manager.requestPinAppWidget(provider, null, null)
            }.getOrDefault(false)
        }

        private fun updateSingleWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val isEn = AppPreferences.getStudyMedium(context) == StudyMedium.ENGLISH
            val enabledSubs = AppPreferences.getEnabledSubjects(context)
            val nowMs = System.currentTimeMillis()

            val savedSubId = AppPreferences.getWidgetSubjectId(context).lowercase(Locale.US)
            val savedExamDate = AppPreferences.getWidgetExamDate(context)
            val activeSlots = EXAM_2027_SCHEDULE.filter { it.subjectId in enabledSubs }
                .ifEmpty { EXAM_2027_SCHEDULE }
            val overriddenSlot = if (savedSubId.isNotBlank()) {
                EXAM_2027_SCHEDULE.firstOrNull { it.subjectId == savedSubId }
            } else {
                null
            }
            val nextSlot = overriddenSlot?.takeIf { examStartMillis(it) > nowMs }
                ?: activeSlots.firstOrNull { examStartMillis(it) > nowMs }
            val diffMs = if (nextSlot != null) {
                (examStartMillis(nextSlot) - nowMs).coerceAtLeast(0L)
            } else {
                0L
            }

            val days = diffMs / (1000L * 60L * 60L * 24L)
            val hours = (diffMs / (1000L * 60L * 60L)) % 24L
            val mins = (diffMs / (1000L * 60L)) % 60L

            val todayKey = SimpleDateFormat("yyyy-MM-dd", Locale.US).apply {
                timeZone = IST_TZ
            }.format(Date(nowMs))
            val stepsDone = AppPreferences.getWidgetTargetDoneCount(context, todayKey)
            val targetBoardScore = AppPreferences.getTargetBoardScore(context)

            val views = RemoteViews(context.packageName, R.layout.widget_exam_countdown)
            views.setTextViewText(
                R.id.tvWidgetTitle,
                if (isEn) "BSEB Class 12 · Exam 2027" else "बिहार बोर्ड कक्षा 12 · परीक्षा 2027"
            )
            views.setTextViewText(
                R.id.tvWidgetTargetBadge,
                if (stepsDone >= 3) "🎯 3/3 ✓" else "🎯 $stepsDone/3"
            )
            views.setTextViewText(R.id.tvWidgetDays, days.toString())
            views.setTextViewText(R.id.tvWidgetHours, String.format(Locale.US, "%02d", hours))
            views.setTextViewText(R.id.tvWidgetMins, String.format(Locale.US, "%02d", mins))

            views.setTextViewText(
                R.id.tvWidgetNextExam,
                if (nextSlot != null) {
                    val subLabel = if (isEn) nextSlot.labelEn else nextSlot.labelHi
                    val dateShown = savedExamDate.ifBlank { nextSlot.dateText }
                    if (isEn) "Next: $subLabel · $dateShown" else "अगला: $subLabel · $dateShown"
                } else {
                    if (isEn) "All 2027 Board Exams Completed 🎉" else "सभी 2027 बोर्ड परीक्षाएँ पूर्ण 🎉"
                }
            )
            views.setTextViewText(
                R.id.tvWidgetGoalProgress,
                if (isEn) "Goal ${targetBoardScore}%+" else "लक्ष्य ${targetBoardScore}%+"
            )

            val launchIntent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            } else {
                PendingIntent.FLAG_UPDATE_CURRENT
            }
            val pendingIntent = PendingIntent.getActivity(context, 2027, launchIntent, flags)
            views.setOnClickPendingIntent(R.id.widgetRoot, pendingIntent)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
