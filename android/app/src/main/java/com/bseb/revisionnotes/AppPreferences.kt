package com.bseb.revisionnotes

import android.content.Context
import android.content.res.Configuration
import androidx.appcompat.app.AppCompatDelegate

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
        return when (getDefaultPrintPreset(context)) {
            DefaultPrintPreset.POCKET -> PrintOptimizerManager.pocketPreset()
            DefaultPrintPreset.EXAM -> PrintOptimizerManager.examPreset()
            DefaultPrintPreset.LARGE -> PrintOptimizerManager.largePrintPreset()
        }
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
