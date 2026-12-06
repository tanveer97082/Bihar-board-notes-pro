package com.bseb.revisionnotes

import android.content.Context
import android.content.res.Configuration
import androidx.appcompat.app.AppCompatDelegate
import org.json.JSONObject

enum class AppThemeMode(val prefValue: String) {
    AMOLED_DARK("amoled"),
    LIGHT("light"),
    SYSTEM("system");

    companion object {
        fun fromPref(raw: String?): AppThemeMode {
            return entries.firstOrNull { it.prefValue == raw } ?: LIGHT
        }
    }
}

enum class DefaultPrintPreset(val prefValue: String) {
    POCKET("pocket"),
    EXAM("exam"),
    LARGE("large");

    companion object {
        fun fromPref(raw: String?): DefaultPrintPreset {
            return entries.firstOrNull { it.prefValue == raw } ?: EXAM
        }
    }
}

/**
 * Centralized SharedPreferences manager for BSEB Notes Studio theme, study/test defaults,
 * and offline analytics persistence. Exported A4 PDFs remain strictly Pure White (#FFFFFF)
 * regardless of the selected app UI theme.
 */
object AppPreferences {

    const val PREFS_NAME = "bseb_notes_studio_prefs"
    private const val KEY_THEME_MODE = "app_theme_mode"
    private const val KEY_DEFAULT_SUBJECT = "default_subject_id"
    private const val KEY_DEFAULT_PRINT_PRESET = "default_print_preset"
    private const val KEY_ANALYTICS_JSON = "exam_analytics_v2"
    private const val KEY_BOOKMARKS_JSON = "bookmarked_chapters_v1"
    private const val KEY_LAST_KNOWN_REMOTE_TAG = "last_known_remote_tag"
    private const val KEY_PDF_FOOTER_LABEL = "pdf_footer_label"
    private const val KEY_DEFAULT_RULER = "default_physical_ruler"
    private const val KEY_DEFAULT_ORIENTATION = "default_pdf_orientation"
    private const val KEY_DEFAULT_COLUMNS = "default_pdf_columns"
    private const val KEY_KEEP_SCREEN_AWAKE = "keep_screen_awake"
    private const val KEY_DEFAULT_PRACTICE_MODE = "default_practice_mode"
    private const val KEY_HAPTIC_FEEDBACK = "haptic_feedback"
    private val CORE_SUBJECT_IDS = setOf("biology", "physics", "chemistry", "mathematics", "english", "urdu")

    private fun prefs(context: Context) =
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun getThemeMode(context: Context): AppThemeMode {
        return AppThemeMode.fromPref(prefs(context).getString(KEY_THEME_MODE, AppThemeMode.LIGHT.prefValue))
    }

    fun setThemeMode(context: Context, mode: AppThemeMode) {
        prefs(context).edit().putString(KEY_THEME_MODE, mode.prefValue).apply()
        applyNightMode(mode)
    }

    fun applyNightMode(mode: AppThemeMode) {
        val delegateMode = when (mode) {
            AppThemeMode.AMOLED_DARK -> AppCompatDelegate.MODE_NIGHT_YES
            AppThemeMode.LIGHT -> AppCompatDelegate.MODE_NIGHT_NO
            AppThemeMode.SYSTEM -> AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM
        }
        if (AppCompatDelegate.getDefaultNightMode() != delegateMode) {
            AppCompatDelegate.setDefaultNightMode(delegateMode)
        }
    }

    fun isDarkThemeActive(context: Context): Boolean {
        return when (getThemeMode(context)) {
            AppThemeMode.AMOLED_DARK -> true
            AppThemeMode.LIGHT -> false
            AppThemeMode.SYSTEM -> {
                val nightFlags = context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK
                nightFlags == Configuration.UI_MODE_NIGHT_YES
            }
        }
    }

    fun getDefaultSubjectId(context: Context): String {
        val preferences = prefs(context)
        val savedSubjectId = preferences.getString(KEY_DEFAULT_SUBJECT, "biology") ?: "biology"
        if (savedSubjectId in CORE_SUBJECT_IDS) return savedSubjectId
        preferences.edit().putString(KEY_DEFAULT_SUBJECT, "biology").apply()
        return "biology"
    }

    fun setDefaultSubjectId(context: Context, subjectId: String) {
        val safeSubjectId = subjectId.takeIf { it in CORE_SUBJECT_IDS } ?: "biology"
        prefs(context).edit().putString(KEY_DEFAULT_SUBJECT, safeSubjectId).apply()
    }

    fun getDefaultPrintPreset(context: Context): DefaultPrintPreset {
        return DefaultPrintPreset.fromPref(
            prefs(context).getString(KEY_DEFAULT_PRINT_PRESET, DefaultPrintPreset.EXAM.prefValue)
        )
    }

    fun setDefaultPrintPreset(context: Context, preset: DefaultPrintPreset) {
        prefs(context).edit().putString(KEY_DEFAULT_PRINT_PRESET, preset.prefValue).apply()
    }

    fun buildInitialPrintState(context: Context): PrintOptimizerState {
        val preset = when (getDefaultPrintPreset(context)) {
            DefaultPrintPreset.POCKET -> PrintOptimizerManager.pocketPreset()
            DefaultPrintPreset.EXAM -> PrintOptimizerManager.examPreset()
            DefaultPrintPreset.LARGE -> PrintOptimizerManager.largePrintPreset()
        }
        val orientation = when (getDefaultPdfOrientation(context)) {
            PageOrientation.LANDSCAPE -> PageOrientation.LANDSCAPE
            else -> PageOrientation.PORTRAIT
        }
        return preset.copy(
            orientation = orientation,
            columnCount = getDefaultPdfColumns(context),
            realPhysicalScale = isDefaultPhysicalRulerEnabled(context),
            studentFooterLabel = getPdfFooterLabel(context)
        )
    }

    fun getPdfFooterLabel(context: Context): String =
        prefs(context).getString(KEY_PDF_FOOTER_LABEL, "").orEmpty()

    fun setPdfFooterLabel(context: Context, label: String) {
        prefs(context).edit().putString(KEY_PDF_FOOTER_LABEL, label.trim().take(100)).apply()
    }

    fun isDefaultPhysicalRulerEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_DEFAULT_RULER, false)

    fun setDefaultPhysicalRulerEnabled(context: Context, enabled: Boolean) {
        prefs(context).edit().putBoolean(KEY_DEFAULT_RULER, enabled).apply()
    }

    fun getDefaultPdfOrientation(context: Context): PageOrientation =
        if (prefs(context).getString(KEY_DEFAULT_ORIENTATION, "portrait") == "landscape") {
            PageOrientation.LANDSCAPE
        } else PageOrientation.PORTRAIT

    fun setDefaultPdfOrientation(context: Context, orientation: PageOrientation) {
        prefs(context).edit()
            .putString(KEY_DEFAULT_ORIENTATION, if (orientation == PageOrientation.LANDSCAPE) "landscape" else "portrait")
            .apply()
    }

    fun getDefaultPdfColumns(context: Context): Int =
        prefs(context).getInt(KEY_DEFAULT_COLUMNS, 2).coerceIn(1, 3)

    fun setDefaultPdfColumns(context: Context, columns: Int) {
        prefs(context).edit().putInt(KEY_DEFAULT_COLUMNS, columns.coerceIn(1, 3)).apply()
    }

    fun isKeepScreenAwakeEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_KEEP_SCREEN_AWAKE, false)

    fun setKeepScreenAwakeEnabled(context: Context, enabled: Boolean) {
        prefs(context).edit().putBoolean(KEY_KEEP_SCREEN_AWAKE, enabled).apply()
    }

    fun getDefaultPracticeMode(context: Context): String =
        prefs(context).getString(KEY_DEFAULT_PRACTICE_MODE, "timed")?.takeIf { it == "instant" } ?: "timed"

    fun setDefaultPracticeMode(context: Context, mode: String) {
        prefs(context).edit().putString(KEY_DEFAULT_PRACTICE_MODE, if (mode == "instant") "instant" else "timed").apply()
    }

    fun isHapticFeedbackEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_HAPTIC_FEEDBACK, true)

    fun setHapticFeedbackEnabled(context: Context, enabled: Boolean) {
        prefs(context).edit().putBoolean(KEY_HAPTIC_FEEDBACK, enabled).apply()
    }

    fun getAnalyticsJson(context: Context): String {
        return prefs(context).getString(KEY_ANALYTICS_JSON, "") ?: ""
    }

    fun saveAnalyticsJson(context: Context, json: String) {
        prefs(context).edit().putString(KEY_ANALYTICS_JSON, json).apply()
    }

    fun resetTestAnalytics(context: Context) {
        prefs(context).edit().remove(KEY_ANALYTICS_JSON).apply()
    }

    fun createBackupJson(context: Context): String = JSONObject().apply {
        put("format", "bseb-notes-backup")
        put("version", 1)
        put("analytics", JSONObject(getAnalyticsJson(context).ifBlank { "{}" }))
        put("bookmarks", org.json.JSONArray(getBookmarksJson(context)))
        put("preferences", JSONObject().apply {
            put("theme", getThemeMode(context).prefValue)
            put("defaultSubject", getDefaultSubjectId(context))
            put("defaultPrintPreset", getDefaultPrintPreset(context).prefValue)
            put("pdfFooterLabel", getPdfFooterLabel(context))
            put("defaultRuler", isDefaultPhysicalRulerEnabled(context))
            put("defaultOrientation", getDefaultPdfOrientation(context).name.lowercase())
            put("defaultColumns", getDefaultPdfColumns(context))
            put("keepScreenAwake", isKeepScreenAwakeEnabled(context))
            put("defaultPracticeMode", getDefaultPracticeMode(context))
            put("hapticFeedback", isHapticFeedbackEnabled(context))
        })
    }.toString(2)

    fun restoreBackupJson(context: Context, raw: String) {
        val root = JSONObject(raw)
        require(root.optString("format") == "bseb-notes-backup" && root.optInt("version") == 1) {
            "Unsupported backup file"
        }
        val analytics = root.optJSONObject("analytics")
            ?: throw IllegalArgumentException("Backup analytics data is missing.")
        val bookmarks = root.optJSONArray("bookmarks")
            ?: throw IllegalArgumentException("Backup bookmarks are missing.")
        val saved = root.optJSONObject("preferences") ?: JSONObject()
        val defaultPreset = saved.optString("defaultPrintPreset")
            .takeIf { value -> DefaultPrintPreset.entries.any { it.prefValue == value } }
            ?: DefaultPrintPreset.EXAM.prefValue
        val editor = prefs(context).edit()
            .putString(KEY_ANALYTICS_JSON, analytics.toString())
            .putString(KEY_BOOKMARKS_JSON, bookmarks.toString())
            .putString(KEY_DEFAULT_SUBJECT, saved.optString("defaultSubject", "biology").takeIf { it in CORE_SUBJECT_IDS } ?: "biology")
            .putString(KEY_DEFAULT_PRINT_PRESET, defaultPreset)
            .putString(KEY_PDF_FOOTER_LABEL, saved.optString("pdfFooterLabel").take(100))
            .putBoolean(KEY_DEFAULT_RULER, saved.optBoolean("defaultRuler", false))
            .putString(KEY_DEFAULT_ORIENTATION, if (saved.optString("defaultOrientation") == "landscape") "landscape" else "portrait")
            .putInt(KEY_DEFAULT_COLUMNS, saved.optInt("defaultColumns", 2).coerceIn(1, 3))
            .putBoolean(KEY_KEEP_SCREEN_AWAKE, saved.optBoolean("keepScreenAwake", false))
            .putString(KEY_DEFAULT_PRACTICE_MODE, if (saved.optString("defaultPracticeMode") == "instant") "instant" else "timed")
            .putBoolean(KEY_HAPTIC_FEEDBACK, saved.optBoolean("hapticFeedback", true))
        when (saved.optString("theme")) {
            AppThemeMode.AMOLED_DARK.prefValue, AppThemeMode.SYSTEM.prefValue, AppThemeMode.LIGHT.prefValue ->
                editor.putString(KEY_THEME_MODE, saved.optString("theme"))
        }
        editor.apply()
    }

    fun getBookmarksJson(context: Context): String {
        return prefs(context).getString(KEY_BOOKMARKS_JSON, "[]") ?: "[]"
    }

    fun isChapterBookmarked(context: Context, subjectId: String, chapterId: Int): Boolean {
        return try {
            val arr = org.json.JSONArray(getBookmarksJson(context))
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                if (obj.optString("subjectId") == subjectId && obj.optInt("chapterId") == chapterId) {
                    return true
                }
            }
            false
        } catch (_: Exception) {
            false
        }
    }

    fun toggleChapterBookmark(
        context: Context,
        subjectId: String,
        subjectHindi: String,
        chapterId: Int,
        chapterTitle: String
    ): Boolean {
        return try {
            val arr = org.json.JSONArray(getBookmarksJson(context))
            val next = org.json.JSONArray()
            var removed = false
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                if (obj.optString("subjectId") == subjectId && obj.optInt("chapterId") == chapterId) {
                    removed = true
                } else {
                    next.put(obj)
                }
            }
            if (!removed) {
                val item = org.json.JSONObject().apply {
                    put("subjectId", subjectId)
                    put("subjectHindi", subjectHindi)
                    put("chapterId", chapterId)
                    put("chapterTitle", chapterTitle)
                    put("savedAt", System.currentTimeMillis())
                }
                val prepended = org.json.JSONArray()
                prepended.put(item)
                for (i in 0 until next.length()) prepended.put(next.get(i))
                prefs(context).edit().putString(KEY_BOOKMARKS_JSON, prepended.toString()).apply()
                true
            } else {
                prefs(context).edit().putString(KEY_BOOKMARKS_JSON, next.toString()).apply()
                false
            }
        } catch (_: Exception) {
            false
        }
    }

    fun removeChapterBookmark(context: Context, subjectId: String, chapterId: Int) {
        try {
            val arr = org.json.JSONArray(getBookmarksJson(context))
            val next = org.json.JSONArray()
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                if (!(obj.optString("subjectId") == subjectId && obj.optInt("chapterId") == chapterId)) {
                    next.put(obj)
                }
            }
            prefs(context).edit().putString(KEY_BOOKMARKS_JSON, next.toString()).apply()
        } catch (_: Exception) {
            // Ignore malformed json
        }
    }

    fun getLastKnownRemoteTag(context: Context): String {
        return prefs(context).getString(KEY_LAST_KNOWN_REMOTE_TAG, "") ?: ""
    }

    fun setLastKnownRemoteTag(context: Context, tag: String) {
        prefs(context).edit().putString(KEY_LAST_KNOWN_REMOTE_TAG, tag).apply()
    }
}
