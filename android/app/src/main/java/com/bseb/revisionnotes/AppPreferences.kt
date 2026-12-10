package com.bseb.revisionnotes

import android.content.Context
import android.content.res.Configuration
import androidx.appcompat.app.AppCompatDelegate
import org.json.JSONObject

enum class AppThemeMode(val prefValue: String) {
    EDITORIAL("editorial"),
    LIGHT("light"),
    SEPIA("sepia"),
    MIDNIGHT("midnight"),
    AMOLED_DARK("amoled"),
    CYBER("cyber"),
    SYSTEM("system");

    companion object {
        fun fromPref(raw: String?): AppThemeMode {
            val clean = raw?.trim()?.lowercase().orEmpty()
            return when (clean) {
                "abhyas-dark", "amoled", "cyber", "forest", "dark", "high-contrast" -> AMOLED_DARK
                "abhyas-light", "light" -> LIGHT
                "navy", "midnight" -> MIDNIGHT
                "editorial" -> EDITORIAL
                "sepia" -> SEPIA
                "system" -> SYSTEM
                else -> AMOLED_DARK
            }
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

enum class StudyMedium(val prefValue: String) {
    HINDI("hi"),
    ENGLISH("en");

    companion object {
        fun fromPref(raw: String?): StudyMedium {
            return if (raw.equals("en", ignoreCase = true) || raw.equals("english", ignoreCase = true)) {
                ENGLISH
            } else {
                HINDI
            }
        }
    }
}

enum class PyqFilterMode(val prefValue: String) {
    ALL("all"),
    REPEATED_VVI("repeated_vvi"),
    UNIQUE_ONLY("unique_only");

    companion object {
        fun fromPref(raw: String?): PyqFilterMode {
            return when {
                raw.equals("repeated_vvi", ignoreCase = true) -> REPEATED_VVI
                raw.equals("unique_only", ignoreCase = true) -> UNIQUE_ONLY
                else -> ALL
            }
        }
    }
}

enum class ActiveLanguageSubject(val prefValue: String) {
    HINDI("hindi"),
    URDU("urdu");

    companion object {
        fun fromPref(raw: String?): ActiveLanguageSubject {
            return if (raw.equals("urdu", ignoreCase = true)) URDU else HINDI
        }
    }
}

/**
 * Centralized SharedPreferences manager for BSEB Notes Studio theme, study medium,
 * print defaults, OTA state, and offline analytics persistence. Exported A4 PDFs remain
 * strictly Pure White (#FFFFFF) regardless of the selected app UI theme.
 */
object AppPreferences {

    const val PREFS_NAME = "bseb_notes_studio_prefs"
    private const val KEY_THEME_MODE = "app_theme_mode"
    private const val KEY_DEFAULT_SUBJECT = "default_subject_id"
    private const val KEY_DEFAULT_PRINT_PRESET = "default_print_preset"
    private const val KEY_ANALYTICS_JSON = "exam_analytics_v2"
    private const val KEY_QUICK_REVISION_JSON = "quick_revision_v1"
    private const val KEY_BOOKMARKS_JSON = "bookmarked_chapters_v1"
    private const val KEY_SAVED_QUESTIONS_JSON = "saved_questions_v1"
    private const val KEY_COMPLETED_CHAPTERS_JSON = "completed_chapters_v1"
    private const val KEY_LAST_KNOWN_REMOTE_TAG = "last_known_remote_tag"
    private const val KEY_DISMISSED_APK_TAG = "dismissed_apk_tag"
    private const val KEY_LAST_APK_AUTO_CHECK_MS = "last_apk_auto_check_ms"
    private const val KEY_READY_APK_PATH = "ready_apk_file_path"
    private const val KEY_READY_APK_TAG = "ready_apk_tag"
    private const val KEY_OTA_BUNDLE_VERSION = "ota_bundle_version"
    private const val KEY_OTA_LAST_SYNCED_MS = "ota_last_synced_ms"
    private const val KEY_STUDY_MEDIUM = "study_medium"
    private const val KEY_ACTIVE_LANGUAGE_SUBJECT = "active_language_subject"
    private const val KEY_PRINT_SETTINGS_JSON = "print_settings_v1"
    private const val KEY_USE_HANDWRITTEN_FONT = "use_handwritten_font"
    private const val KEY_PYQ_FILTER_MODE = "pyq_filter_mode"
    private const val KEY_PDF_FOOTER_LABEL = "pdf_footer_label"
    private const val KEY_DEFAULT_RULER = "default_physical_ruler"
    private const val KEY_DEFAULT_ORIENTATION = "default_pdf_orientation"
    private const val KEY_DEFAULT_COLUMNS = "default_pdf_columns"
    private const val KEY_KEEP_SCREEN_AWAKE = "keep_screen_awake"
    private const val KEY_DEFAULT_PRACTICE_MODE = "default_practice_mode"
    private const val KEY_HAPTIC_FEEDBACK = "haptic_feedback"
    private const val KEY_CUSTOM_ACCENT_HEX = "custom_accent_hex"
    private const val KEY_UI_SCALE = "ui_scale_factor"
    private const val KEY_ENABLED_SUBJECTS_JSON = "enabled_subjects_v1"
    private const val KEY_SUBJECTIVE_EVALUATOR = "subjective_evaluator_mode"
    private const val KEY_FLOATING_AI_ENABLED = "floating_ai_bubble_enabled"
    private const val KEY_TTS_SPEECH_RATE = "tts_speech_rate"
    private const val KEY_CUSTOM_FLASHCARDS_JSON = "custom_snap_flashcards_v1"
    private const val KEY_STUDENT_NAME = "student_profile_name"
    private const val KEY_STUDENT_AVATAR = "student_profile_avatar"
    private const val KEY_TARGET_BOARD_SCORE = "student_target_board_score"
    private const val KEY_DAILY_TARGET_GOAL = "daily_target_goal_q"
    private const val KEY_ONBOARDING_DONE = "bseb_onboarding_done"
    private const val KEY_AI_MODEL_TIER = "offline_ai_model_tier"
    private const val KEY_FOCUS_SHIELD_ENABLED = "focus_shield_enabled"
    private const val KEY_BLOCK_INSTA_REELS = "focus_shield_block_insta_reels"
    private const val KEY_BLOCK_YT_SHORTS = "focus_shield_block_yt_shorts"
    private const val KEY_BLOCK_YT_ENTERTAINMENT = "focus_shield_block_yt_entertainment"
    private const val KEY_FOCUS_SHIELD_PIN_HASH = "focus_shield_pin_sha256"
    private const val KEY_FOCUS_SHIELD_PIN_SALT = "focus_shield_pin_salt"
    private const val KEY_FOCUS_SHIELD_AUTO_TIMER = "focus_shield_auto_timer"
    private const val KEY_FOCUS_TIMER_ACTIVE = "focus_timer_running_now"
    private const val KEY_FOCUS_SHIELD_BLOCKED_COUNT = "focus_shield_blocked_count"
    private const val KEY_WIDGET_TARGET_DATE = "widget_target_date_key"
    private const val KEY_WIDGET_TARGET_DONE = "widget_target_done_count"
    private const val KEY_WIDGET_SUBJECT_ID = "widget_countdown_subject_id"
    private const val KEY_WIDGET_EXAM_DATE = "widget_countdown_exam_date"
    private const val KEY_DEVICE_UUID = "zero_login_device_uuid"
    private const val KEY_STUDENT_DISTRICT = "student_bihar_district"
    private const val KEY_PENDING_LEADERBOARD_QUEUE = "pending_leaderboard_queue_v1"
    private const val KEY_CACHED_LEADERBOARD_JSON = "cached_leaderboard_v1"
    private const val KEY_CACHED_LIVE_EVENT_JSON = "cached_live_event_v1"
    private const val KEY_CACHED_MODULAR_TESTS_JSON = "cached_modular_tests_v1"
    private const val KEY_CACHED_BROADCAST_NOTICE_JSON = "cached_broadcast_notice_v1"
    private const val KEY_OWNER_PIN_HASH = "master_owner_pin_sha256"
    private const val KEY_OWNER_PIN_SALT = "master_owner_pin_salt"
    private const val KEY_PENDING_NATIVE_CRASH_JSON = "pending_native_crash_report_v1"

    val BIHAR_DISTRICTS: List<String> = listOf(
        "Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Darbhanga", "Purnia", "Begusarai",
        "Saran (Chhapra)", "Nalanda", "Rohtas", "Vaishali", "Samastipur", "Katihar",
        "East Champaran", "West Champaran", "Siwan", "Gopalganj", "Madhubani", "Saharsa",
        "Munger", "Bhojpur (Ara)", "Buxar", "Aurangabad", "Nawada", "Jamui", "Jehanabad",
        "Kaimur (Bhabua)", "Kishanganj", "Araria", "Supaul", "Madhepura", "Sitamarhi",
        "Sheohar", "Lakhisarai", "Sheikhpura", "Banka", "Khagaria", "Arwal"
    )
    private val CORE_SUBJECT_IDS = setOf("biology", "physics", "chemistry", "mathematics", "hindi", "english", "urdu")
    private val MEDIUM_SWITCHABLE_SUBJECTS = setOf("biology", "physics", "chemistry", "mathematics")

    private fun prefs(context: Context) =
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun supportsMediumToggle(subjectId: String): Boolean = subjectId in MEDIUM_SWITCHABLE_SUBJECTS

    fun getStudyMedium(context: Context): StudyMedium =
        StudyMedium.fromPref(prefs(context).getString(KEY_STUDY_MEDIUM, StudyMedium.HINDI.prefValue))

    fun setStudyMedium(context: Context, medium: StudyMedium) {
        prefs(context).edit().putString(KEY_STUDY_MEDIUM, medium.prefValue).apply()
    }

    fun getActiveLanguageSubject(context: Context): ActiveLanguageSubject =
        ActiveLanguageSubject.fromPref(
            prefs(context).getString(KEY_ACTIVE_LANGUAGE_SUBJECT, ActiveLanguageSubject.HINDI.prefValue)
        )

    fun setActiveLanguageSubject(context: Context, lang: ActiveLanguageSubject) {
        val currentEnabled = getEnabledSubjects(context).toMutableSet()
        val disabledId = if (lang == ActiveLanguageSubject.URDU) "hindi" else "urdu"
        currentEnabled.remove(disabledId)
        currentEnabled.add(lang.prefValue)
        val arr = org.json.JSONArray()
        currentEnabled.forEach { arr.put(it) }
        val editor = prefs(context).edit()
            .putString(KEY_ACTIVE_LANGUAGE_SUBJECT, lang.prefValue)
            .putString(KEY_ENABLED_SUBJECTS_JSON, arr.toString())
        val currentDefault = prefs(context).getString(KEY_DEFAULT_SUBJECT, "biology") ?: "biology"
        if (currentDefault == disabledId) {
            editor.putString(KEY_DEFAULT_SUBJECT, lang.prefValue)
        }
        editor.apply()
    }

    fun getEnabledSubjects(context: Context): Set<String> {
        val raw = prefs(context).getString(KEY_ENABLED_SUBJECTS_JSON, "").orEmpty()
        if (raw.isNotBlank()) {
            try {
                val arr = org.json.JSONArray(raw)
                val set = LinkedHashSet<String>()
                for (i in 0 until arr.length()) {
                    val id = arr.optString(i)
                    if (id in CORE_SUBJECT_IDS) set.add(id)
                }
                if (set.isNotEmpty()) return set
            } catch (_: Exception) {
                // Fall back to default set below
            }
        }
        val activeLang = getActiveLanguageSubject(context).prefValue
        return linkedSetOf("biology", "physics", "chemistry", "mathematics", "english", activeLang)
    }

    fun getEnabledSubjectsJson(context: Context): String {
        val arr = org.json.JSONArray()
        getEnabledSubjects(context).forEach { arr.put(it) }
        return arr.toString()
    }

    fun setEnabledSubjects(context: Context, subjects: Set<String>) {
        val clean = subjects.filter { it in CORE_SUBJECT_IDS }.toMutableSet()
        if (clean.isEmpty()) clean.add("biology")
        val arr = org.json.JSONArray()
        clean.forEach { arr.put(it) }
        val editor = prefs(context).edit().putString(KEY_ENABLED_SUBJECTS_JSON, arr.toString())
        if ("urdu" in clean && "hindi" !in clean) {
            editor.putString(KEY_ACTIVE_LANGUAGE_SUBJECT, ActiveLanguageSubject.URDU.prefValue)
        } else if ("hindi" in clean && "urdu" !in clean) {
            editor.putString(KEY_ACTIVE_LANGUAGE_SUBJECT, ActiveLanguageSubject.HINDI.prefValue)
        }
        val currentDefault = prefs(context).getString(KEY_DEFAULT_SUBJECT, "biology") ?: "biology"
        if (currentDefault !in clean) {
            editor.putString(KEY_DEFAULT_SUBJECT, clean.first())
        }
        editor.apply()
    }

    fun isSubjectEnabled(context: Context, subjectId: String): Boolean {
        return subjectId in getEnabledSubjects(context)
    }

    fun getCustomAccentHex(context: Context): String {
        val raw = prefs(context).getString(KEY_CUSTOM_ACCENT_HEX, "").orEmpty().trim()
        return if (Regex("^#[0-9A-Fa-f]{6}$").matches(raw)) raw else ""
    }

    fun setCustomAccentHex(context: Context, hex: String) {
        val trimmed = hex.trim()
        val clean = if (Regex("^#[0-9A-Fa-f]{6}$").matches(trimmed)) trimmed else ""
        prefs(context).edit().putString(KEY_CUSTOM_ACCENT_HEX, clean).apply()
    }

    fun getUiScale(context: Context): Float {
        val v = prefs(context).getFloat(KEY_UI_SCALE, 1.0f)
        return when {
            v <= 0.94f -> 0.9f
            v >= 1.19f -> 1.25f
            v >= 1.06f -> 1.12f
            else -> 1.0f
        }
    }

    fun setUiScale(context: Context, scale: Float) {
        val snapped = when {
            scale <= 0.94f -> 0.9f
            scale >= 1.19f -> 1.25f
            scale >= 1.06f -> 1.12f
            else -> 1.0f
        }
        prefs(context).edit().putFloat(KEY_UI_SCALE, snapped).apply()
    }

    fun isHandwrittenFontEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_USE_HANDWRITTEN_FONT, false)

    fun setHandwrittenFontEnabled(context: Context, enabled: Boolean) {
        prefs(context).edit().putBoolean(KEY_USE_HANDWRITTEN_FONT, enabled).apply()
    }

    fun getPyqFilterMode(context: Context): PyqFilterMode =
        PyqFilterMode.fromPref(prefs(context).getString(KEY_PYQ_FILTER_MODE, PyqFilterMode.ALL.prefValue))

    fun setPyqFilterMode(context: Context, mode: PyqFilterMode) {
        prefs(context).edit().putString(KEY_PYQ_FILTER_MODE, mode.prefValue).apply()
    }

    fun savePrintState(context: Context, state: PrintOptimizerState) {
        val obj = JSONObject().apply {
            put("fontSizePx", state.fontSizePx.toDouble())
            put("lineHeight", state.lineHeight.toDouble())
            put("marginMm", state.marginMm)
            put("columnCount", state.columnCount)
            put("orientation", if (state.orientation == PageOrientation.LANDSCAPE) "landscape" else "portrait")
            put("inkMode", when (state.inkMode) {
                InkMode.ECO_COLOR -> "eco"
                InkMode.PURE_BW -> "bw"
                InkMode.FULL_COLOR -> "full"
            })
            put("hideAnswers", state.hideAnswers)
            put("includeTheory", state.includeTheory)
            put("includeTables", state.includeTables)
            put("includeDiagrams", state.includeDiagrams)
            put("includeVvi", state.includeVvi)
            put("includeObjectivePyqs", state.includeObjectivePyqs)
            put("includeShortPyqs", state.includeShortPyqs)
            put("includeLongPyqs", state.includeLongPyqs)
            put("includeExpected2027", state.includeExpected2027)
            put("includePageHeader", state.includePageHeader)
            put("useHandwrittenFont", state.useHandwrittenFont)
            put("pyqFilterMode", state.pyqFilterMode.prefValue)
        }
        prefs(context).edit()
            .putString(KEY_PRINT_SETTINGS_JSON, obj.toString())
            .putBoolean(KEY_USE_HANDWRITTEN_FONT, state.useHandwrittenFont)
            .putString(KEY_PYQ_FILTER_MODE, state.pyqFilterMode.prefValue)
            .apply()
    }

    fun getPrintSettingsJson(context: Context): String {
        val raw = prefs(context).getString(KEY_PRINT_SETTINGS_JSON, "")
        if (!raw.isNullOrBlank()) return raw
        val state = buildInitialPrintState(context)
        return JSONObject().apply {
            put("fontSizePx", state.fontSizePx.toDouble())
            put("lineHeight", state.lineHeight.toDouble())
            put("marginMm", state.marginMm)
            put("columnCount", state.columnCount)
            put("orientation", if (state.orientation == PageOrientation.LANDSCAPE) "landscape" else "portrait")
            put("inkMode", when (state.inkMode) {
                InkMode.ECO_COLOR -> "eco"
                InkMode.PURE_BW -> "bw"
                InkMode.FULL_COLOR -> "full"
            })
            put("hideAnswers", state.hideAnswers)
            put("includeTheory", state.includeTheory)
            put("includeTables", state.includeTables)
            put("includeDiagrams", state.includeDiagrams)
            put("includeVvi", state.includeVvi)
            put("includeObjectivePyqs", state.includeObjectivePyqs)
            put("includeShortPyqs", state.includeShortPyqs)
            put("includeLongPyqs", state.includeLongPyqs)
            put("includeExpected2027", state.includeExpected2027)
            put("includePageHeader", state.includePageHeader)
            put("useHandwrittenFont", state.useHandwrittenFont)
            put("pyqFilterMode", state.pyqFilterMode.prefValue)
        }.toString()
    }

    fun savePrintSettingsJson(context: Context, json: String): PrintOptimizerState {
        val base = buildInitialPrintState(context)
        return try {
            val obj = JSONObject(json)
            val updated = applyPrintSettingsJson(base, obj)
            savePrintState(context, updated)
            updated
        } catch (_: Exception) {
            base
        }
    }

    private fun applyPrintSettingsJson(base: PrintOptimizerState, obj: JSONObject): PrintOptimizerState {
        val fontSize = obj.optDouble("fontSizePx", base.fontSizePx.toDouble()).toFloat().coerceIn(8.5f, 14.5f)
        val lineHeight = obj.optDouble("lineHeight", base.lineHeight.toDouble()).toFloat().coerceIn(1.15f, 1.8f)
        val marginMm = obj.optInt("marginMm", base.marginMm).coerceIn(4, 16)
        val columnCount = obj.optInt("columnCount", base.columnCount).coerceIn(1, 3)
        val orientation = if (obj.optString("orientation") == "landscape") PageOrientation.LANDSCAPE else PageOrientation.PORTRAIT
        val inkMode = when (obj.optString("inkMode")) {
            "eco" -> InkMode.ECO_COLOR
            "bw" -> InkMode.PURE_BW
            "full" -> InkMode.FULL_COLOR
            else -> base.inkMode
        }
        val pyqFilter = PyqFilterMode.fromPref(obj.optString("pyqFilterMode", base.pyqFilterMode.prefValue))
        return base.copy(
            fontSizePx = fontSize,
            lineHeight = lineHeight,
            marginMm = marginMm,
            columnCount = columnCount,
            orientation = orientation,
            inkMode = inkMode,
            hideAnswers = obj.optBoolean("hideAnswers", base.hideAnswers),
            includeTheory = obj.optBoolean("includeTheory", base.includeTheory),
            includeTables = obj.optBoolean("includeTables", base.includeTables),
            includeDiagrams = obj.optBoolean("includeDiagrams", base.includeDiagrams),
            includeVvi = obj.optBoolean("includeVvi", base.includeVvi),
            includeObjectivePyqs = obj.optBoolean("includeObjectivePyqs", base.includeObjectivePyqs),
            includeShortPyqs = obj.optBoolean("includeShortPyqs", base.includeShortPyqs),
            includeLongPyqs = obj.optBoolean("includeLongPyqs", base.includeLongPyqs),
            includeExpected2027 = obj.optBoolean("includeExpected2027", base.includeExpected2027),
            includePageHeader = obj.optBoolean("includePageHeader", base.includePageHeader),
            useHandwrittenFont = obj.optBoolean("useHandwrittenFont", base.useHandwrittenFont),
            pyqFilterMode = pyqFilter
        )
    }

    fun getOtaBundleVersion(context: Context): String =
        prefs(context).getString(KEY_OTA_BUNDLE_VERSION, "").orEmpty()

    fun setOtaBundleVersion(context: Context, version: String) {
        prefs(context).edit().putString(KEY_OTA_BUNDLE_VERSION, version.trim()).apply()
    }

    fun getOtaLastSyncedMs(context: Context): Long =
        prefs(context).getLong(KEY_OTA_LAST_SYNCED_MS, 0L)

    fun setOtaLastSyncedMs(context: Context, timestampMs: Long) {
        prefs(context).edit().putLong(KEY_OTA_LAST_SYNCED_MS, timestampMs).apply()
    }

    fun getDismissedApkTag(context: Context): String =
        prefs(context).getString(KEY_DISMISSED_APK_TAG, "").orEmpty()

    fun setDismissedApkTag(context: Context, tag: String) {
        prefs(context).edit().putString(KEY_DISMISSED_APK_TAG, tag.trim()).apply()
    }

    fun getLastApkAutoCheckMs(context: Context): Long =
        prefs(context).getLong(KEY_LAST_APK_AUTO_CHECK_MS, 0L)

    fun setLastApkAutoCheckMs(context: Context, timestampMs: Long) {
        prefs(context).edit().putLong(KEY_LAST_APK_AUTO_CHECK_MS, timestampMs).apply()
    }

    fun getReadyApkPath(context: Context): String =
        prefs(context).getString(KEY_READY_APK_PATH, "").orEmpty()

    fun getReadyApkTag(context: Context): String =
        prefs(context).getString(KEY_READY_APK_TAG, "").orEmpty()

    fun setReadyApkInfo(context: Context, filePath: String, tag: String) {
        prefs(context).edit()
            .putString(KEY_READY_APK_PATH, filePath.trim())
            .putString(KEY_READY_APK_TAG, tag.trim())
            .apply()
    }

    fun clearReadyApkInfo(context: Context) {
        prefs(context).edit()
            .remove(KEY_READY_APK_PATH)
            .remove(KEY_READY_APK_TAG)
            .apply()
    }

    fun getThemeMode(context: Context): AppThemeMode {
        return AppThemeMode.fromPref(prefs(context).getString(KEY_THEME_MODE, "abhyas-dark"))
    }

    fun setThemeMode(context: Context, mode: AppThemeMode) {
        prefs(context).edit().putString(KEY_THEME_MODE, mode.prefValue).apply()
        applyNightMode(mode)
    }

    fun applyNightMode(mode: AppThemeMode) {
        val delegateMode = when (mode) {
            AppThemeMode.MIDNIGHT, AppThemeMode.AMOLED_DARK, AppThemeMode.CYBER -> AppCompatDelegate.MODE_NIGHT_YES
            AppThemeMode.EDITORIAL, AppThemeMode.LIGHT, AppThemeMode.SEPIA -> AppCompatDelegate.MODE_NIGHT_NO
            AppThemeMode.SYSTEM -> AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM
        }
        if (AppCompatDelegate.getDefaultNightMode() != delegateMode) {
            AppCompatDelegate.setDefaultNightMode(delegateMode)
        }
    }

    fun getResolvedThemeKey(context: Context): String {
        return when (val m = getThemeMode(context)) {
            AppThemeMode.SYSTEM -> {
                val nightFlags = context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK
                if (nightFlags == Configuration.UI_MODE_NIGHT_YES) "abhyas-dark" else "abhyas-light"
            }
            AppThemeMode.AMOLED_DARK, AppThemeMode.CYBER -> "abhyas-dark"
            AppThemeMode.LIGHT -> "abhyas-light"
            else -> m.prefValue
        }
    }

    fun isDarkThemeActive(context: Context): Boolean {
        return when (getThemeMode(context)) {
            AppThemeMode.MIDNIGHT, AppThemeMode.AMOLED_DARK, AppThemeMode.CYBER -> true
            AppThemeMode.EDITORIAL, AppThemeMode.LIGHT, AppThemeMode.SEPIA -> false
            AppThemeMode.SYSTEM -> {
                val nightFlags = context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK
                nightFlags == Configuration.UI_MODE_NIGHT_YES
            }
        }
    }

    /**
     * Quick one-tap cycle across AbhyasOS themes:
     * AbhyasOS Dark -> AbhyasOS Light -> Editorial Paper -> Warm Sepia -> Midnight Slate.
     */
    fun cycleStudyReadingTheme(context: Context): AppThemeMode {
        val next = when (getResolvedThemeKey(context)) {
            "abhyas-dark", "amoled", "cyber" -> AppThemeMode.LIGHT
            "abhyas-light", "light" -> AppThemeMode.EDITORIAL
            "editorial" -> AppThemeMode.SEPIA
            "sepia" -> AppThemeMode.MIDNIGHT
            else -> AppThemeMode.AMOLED_DARK
        }
        setThemeMode(context, next)
        return next
    }

    fun getDefaultSubjectId(context: Context): String {
        val preferences = prefs(context)
        val savedSubjectId = preferences.getString(KEY_DEFAULT_SUBJECT, "biology") ?: "biology"
        if (savedSubjectId in CORE_SUBJECT_IDS && isSubjectEnabled(context, savedSubjectId)) {
            return savedSubjectId
        }
        val fallback = if (savedSubjectId == "hindi" || savedSubjectId == "urdu") {
            getActiveLanguageSubject(context).prefValue
        } else {
            "biology"
        }
        preferences.edit().putString(KEY_DEFAULT_SUBJECT, fallback).apply()
        return fallback
    }

    fun setDefaultSubjectId(context: Context, subjectId: String) {
        val safeSubjectId = subjectId.takeIf { it in CORE_SUBJECT_IDS && isSubjectEnabled(context, it) } ?: "biology"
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
        val base = preset.copy(
            orientation = orientation,
            columnCount = getDefaultPdfColumns(context),
            realPhysicalScale = isDefaultPhysicalRulerEnabled(context),
            studentFooterLabel = getPdfFooterLabel(context),
            useHandwrittenFont = isHandwrittenFontEnabled(context),
            pyqFilterMode = getPyqFilterMode(context),
            studyMedium = getStudyMedium(context)
        )
        val savedJson = prefs(context).getString(KEY_PRINT_SETTINGS_JSON, "").orEmpty()
        return if (savedJson.isNotBlank()) {
            try {
                applyPrintSettingsJson(base, JSONObject(savedJson)).copy(
                    studyMedium = getStudyMedium(context),
                    studentFooterLabel = getPdfFooterLabel(context)
                )
            } catch (_: Exception) {
                base
            }
        } else {
            base
        }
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

    fun getSubjectiveEvaluator(context: Context): String =
        prefs(context).getString(KEY_SUBJECTIVE_EVALUATOR, "rubric")?.takeIf { it == "small_ai" } ?: "rubric"

    fun setSubjectiveEvaluator(context: Context, mode: String) {
        prefs(context).edit().putString(KEY_SUBJECTIVE_EVALUATOR, if (mode == "small_ai") "small_ai" else "rubric").apply()
    }

    fun isFloatingAiBubbleEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_FLOATING_AI_ENABLED, false)

    fun setFloatingAiBubbleEnabled(context: Context, enabled: Boolean) {
        prefs(context).edit().putBoolean(KEY_FLOATING_AI_ENABLED, enabled).apply()
    }

    fun getTtsSpeechRate(context: Context): Float =
        prefs(context).getFloat(KEY_TTS_SPEECH_RATE, 1.0f).coerceIn(0.75f, 1.75f)

    fun setTtsSpeechRate(context: Context, rate: Float) {
        prefs(context).edit().putFloat(KEY_TTS_SPEECH_RATE, rate.coerceIn(0.75f, 1.75f)).apply()
    }

    fun getStudentName(context: Context): String {
        val sp = prefs(context)
        if (!sp.contains(KEY_STUDENT_NAME)) return "Tanveer"
        return sp.getString(KEY_STUDENT_NAME, "").orEmpty().trim().take(48)
    }

    fun setStudentName(context: Context, name: String) {
        prefs(context).edit().putString(KEY_STUDENT_NAME, name.trim().take(48)).apply()
    }

    fun getCustomFlashcardsJson(context: Context): String {
        val raw = prefs(context).getString(KEY_CUSTOM_FLASHCARDS_JSON, "[]")
        return if (raw.isNullOrBlank()) "[]" else raw
    }

    fun saveCustomFlashcardsJson(context: Context, json: String) {
        try {
            val arr = org.json.JSONArray(json)
            prefs(context).edit().putString(KEY_CUSTOM_FLASHCARDS_JSON, arr.toString()).apply()
        } catch (_: Exception) {
            // Ignore malformed JSON array
        }
    }

    fun getAnalyticsJson(context: Context): String {
        return prefs(context).getString(KEY_ANALYTICS_JSON, "") ?: ""
    }

    fun saveAnalyticsJson(context: Context, json: String) {
        prefs(context).edit().putString(KEY_ANALYTICS_JSON, json).apply()
    }

    fun getQuickRevisionJson(context: Context): String {
        return prefs(context).getString(KEY_QUICK_REVISION_JSON, "{}") ?: "{}"
    }

    fun saveQuickRevisionJson(context: Context, json: String) {
        prefs(context).edit().putString(KEY_QUICK_REVISION_JSON, json).apply()
    }

    fun resetTestAnalytics(context: Context) {
        prefs(context).edit()
            .remove(KEY_ANALYTICS_JSON)
            .remove(KEY_QUICK_REVISION_JSON)
            .apply()
    }

    fun createBackupJson(context: Context): String = JSONObject().apply {
        put("format", "bseb-notes-backup")
        put("version", 1)
        put("analytics", JSONObject(getAnalyticsJson(context).ifBlank { "{}" }))
        put("quickRevision", JSONObject(getQuickRevisionJson(context).ifBlank { "{}" }))
        put("bookmarks", org.json.JSONArray(getBookmarksJson(context)))
        put("savedQuestions", org.json.JSONArray(getSavedQuestionsJson(context)))
        put("completedChapters", JSONObject(getCompletedChaptersJson(context)))
        put("customFlashcards", org.json.JSONArray(getCustomFlashcardsJson(context)))
        put("preferences", JSONObject().apply {
            put("theme", getThemeMode(context).prefValue)
            put("accentColor", getCustomAccentHex(context))
            put("uiScale", getUiScale(context).toDouble())
            put("enabledSubjects", org.json.JSONArray(getEnabledSubjectsJson(context)))
            put("defaultSubject", getDefaultSubjectId(context))
            put("defaultPrintPreset", getDefaultPrintPreset(context).prefValue)
            put("pdfFooterLabel", getPdfFooterLabel(context))
            put("defaultRuler", isDefaultPhysicalRulerEnabled(context))
            put("defaultOrientation", getDefaultPdfOrientation(context).name.lowercase())
            put("defaultColumns", getDefaultPdfColumns(context))
            put("keepScreenAwake", isKeepScreenAwakeEnabled(context))
            put("defaultPracticeMode", getDefaultPracticeMode(context))
            put("hapticFeedback", isHapticFeedbackEnabled(context))
            put("studyMedium", getStudyMedium(context).prefValue)
            put("activeLanguageSubject", getActiveLanguageSubject(context).prefValue)
            put("subjectiveEvaluator", getSubjectiveEvaluator(context))
            put("floatingAiBubbleEnabled", isFloatingAiBubbleEnabled(context))
            put("ttsSpeechRate", getTtsSpeechRate(context).toDouble())
            put("studentName", getStudentName(context))
            put("useHandwrittenFont", isHandwrittenFontEnabled(context))
            put("pyqFilterMode", getPyqFilterMode(context).prefValue)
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
        val quickRevision = root.optJSONObject("quickRevision")
        val savedQuestions = root.optJSONArray("savedQuestions")
        val completedChapters = root.optJSONObject("completedChapters")
        val customFlashcards = root.optJSONArray("customFlashcards")
        val restoredLang = ActiveLanguageSubject.fromPref(saved.optString("activeLanguageSubject", "hindi"))
        val editor = prefs(context).edit()
            .putString(KEY_ANALYTICS_JSON, analytics.toString())
            .putString(KEY_BOOKMARKS_JSON, bookmarks.toString())
            .apply {
                if (quickRevision != null) putString(KEY_QUICK_REVISION_JSON, quickRevision.toString())
                if (savedQuestions != null) putString(KEY_SAVED_QUESTIONS_JSON, savedQuestions.toString())
                if (completedChapters != null) putString(KEY_COMPLETED_CHAPTERS_JSON, completedChapters.toString())
                if (customFlashcards != null) putString(KEY_CUSTOM_FLASHCARDS_JSON, customFlashcards.toString())
            }
            .putString(KEY_ACTIVE_LANGUAGE_SUBJECT, restoredLang.prefValue)
            .putString(KEY_DEFAULT_SUBJECT, saved.optString("defaultSubject", "biology").takeIf { it in CORE_SUBJECT_IDS } ?: "biology")
            .putString(KEY_DEFAULT_PRINT_PRESET, defaultPreset)
            .putString(KEY_PDF_FOOTER_LABEL, saved.optString("pdfFooterLabel").take(100))
            .putBoolean(KEY_DEFAULT_RULER, saved.optBoolean("defaultRuler", false))
            .putString(KEY_DEFAULT_ORIENTATION, if (saved.optString("defaultOrientation") == "landscape") "landscape" else "portrait")
            .putInt(KEY_DEFAULT_COLUMNS, saved.optInt("defaultColumns", 2).coerceIn(1, 3))
            .putBoolean(KEY_KEEP_SCREEN_AWAKE, saved.optBoolean("keepScreenAwake", false))
            .putString(KEY_DEFAULT_PRACTICE_MODE, if (saved.optString("defaultPracticeMode") == "instant") "instant" else "timed")
            .putBoolean(KEY_HAPTIC_FEEDBACK, saved.optBoolean("hapticFeedback", true))
            .putBoolean(KEY_FLOATING_AI_ENABLED, saved.optBoolean("floatingAiBubbleEnabled", false))
            .putFloat(KEY_TTS_SPEECH_RATE, saved.optDouble("ttsSpeechRate", 1.0).toFloat().coerceIn(0.75f, 1.75f))
            .putString(KEY_STUDENT_NAME, saved.optString("studentName", getStudentName(context)).trim().take(48))
            .putString(KEY_STUDY_MEDIUM, StudyMedium.fromPref(saved.optString("studyMedium", "hi")).prefValue)
            .putBoolean(KEY_USE_HANDWRITTEN_FONT, saved.optBoolean("useHandwrittenFont", false))
            .putString(KEY_PYQ_FILTER_MODE, PyqFilterMode.fromPref(saved.optString("pyqFilterMode", "all")).prefValue)
        val restoredTheme = saved.optString("theme").trim().lowercase()
        if (restoredTheme in setOf("editorial", "light", "sepia", "midnight", "amoled", "cyber", "system", "navy", "forest", "high-contrast")) {
            editor.putString(KEY_THEME_MODE, AppThemeMode.fromPref(restoredTheme).prefValue)
        }
        val restoredAccent = saved.optString("accentColor", "").trim()
        if (restoredAccent.isEmpty() || Regex("^#[0-9A-Fa-f]{6}$").matches(restoredAccent)) {
            editor.putString(KEY_CUSTOM_ACCENT_HEX, restoredAccent)
        }
        if (saved.has("uiScale")) {
            val sc = saved.optDouble("uiScale", 1.0).toFloat()
            val snapped = when {
                sc <= 0.94f -> 0.9f
                sc >= 1.19f -> 1.25f
                sc >= 1.06f -> 1.12f
                else -> 1.0f
            }
            editor.putFloat(KEY_UI_SCALE, snapped)
        }
        val restoredSubjects = saved.optJSONArray("enabledSubjects")
        if (restoredSubjects != null && restoredSubjects.length() > 0) {
            val clean = org.json.JSONArray()
            for (i in 0 until restoredSubjects.length()) {
                val id = restoredSubjects.optString(i)
                if (id in CORE_SUBJECT_IDS) clean.put(id)
            }
            if (clean.length() > 0) {
                editor.putString(KEY_ENABLED_SUBJECTS_JSON, clean.toString())
            }
        }
        editor.apply()
    }

    fun getBookmarksJson(context: Context): String {
        return prefs(context).getString(KEY_BOOKMARKS_JSON, "[]") ?: "[]"
    }

    fun saveBookmarksJson(context: Context, json: String) {
        try {
            val arr = org.json.JSONArray(json)
            prefs(context).edit().putString(KEY_BOOKMARKS_JSON, arr.toString()).apply()
        } catch (_: Exception) {
            // Ignore malformed JSON array
        }
    }

    fun getSavedQuestionsJson(context: Context): String {
        val raw = prefs(context).getString(KEY_SAVED_QUESTIONS_JSON, "[]")
        return if (raw.isNullOrBlank()) "[]" else raw
    }

    fun saveSavedQuestionsJson(context: Context, json: String) {
        try {
            val arr = org.json.JSONArray(json)
            prefs(context).edit().putString(KEY_SAVED_QUESTIONS_JSON, arr.toString()).apply()
        } catch (_: Exception) {
            // Ignore malformed JSON array
        }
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

    fun getCompletedChaptersJson(context: Context): String {
        val raw = prefs(context).getString(KEY_COMPLETED_CHAPTERS_JSON, "{}")
        return if (raw.isNullOrBlank()) "{}" else raw
    }

    fun saveCompletedChaptersJson(context: Context, json: String) {
        try {
            val obj = JSONObject(json)
            prefs(context).edit().putString(KEY_COMPLETED_CHAPTERS_JSON, obj.toString()).apply()
        } catch (_: Exception) {
            // Ignore malformed JSON object
        }
    }

    fun isChapterCompleted(context: Context, subjectId: String, chapterId: Int): Boolean {
        return try {
            val obj = JSONObject(getCompletedChaptersJson(context))
            val key = "$subjectId:$chapterId"
            obj.has(key) && obj.optLong(key, 0L) > 0L
        } catch (_: Exception) {
            false
        }
    }

    fun toggleChapterCompleted(context: Context, subjectId: String, chapterId: Int): Boolean {
        return try {
            val obj = JSONObject(getCompletedChaptersJson(context))
            val key = "$subjectId:$chapterId"
            val nowCompleted = if (obj.has(key)) {
                obj.remove(key)
                false
            } else {
                obj.put(key, System.currentTimeMillis())
                true
            }
            prefs(context).edit().putString(KEY_COMPLETED_CHAPTERS_JSON, obj.toString()).apply()
            nowCompleted
        } catch (_: Exception) {
            false
        }
    }

    fun getCompletedChapterCountForSubject(context: Context, subjectId: String, validChapterIds: Set<Int>): Int {
        return try {
            val obj = JSONObject(getCompletedChaptersJson(context))
            var count = 0
            for (chId in validChapterIds) {
                val key = "$subjectId:$chId"
                if (obj.has(key) && obj.optLong(key, 0L) > 0L) count++
            }
            count
        } catch (_: Exception) {
            0
        }
    }

    fun getLastKnownRemoteTag(context: Context): String {
        return prefs(context).getString(KEY_LAST_KNOWN_REMOTE_TAG, "") ?: ""
    }

    fun setLastKnownRemoteTag(context: Context, tag: String) {
        prefs(context).edit().putString(KEY_LAST_KNOWN_REMOTE_TAG, tag).apply()
    }

    fun getDailyTargetGoal(context: Context): Int {
        val v = prefs(context).getInt(KEY_DAILY_TARGET_GOAL, 25)
        return v.coerceIn(10, 100)
    }

    fun setDailyTargetGoal(context: Context, goal: Int) {
        prefs(context).edit().putInt(KEY_DAILY_TARGET_GOAL, goal.coerceIn(10, 100)).apply()
    }

    fun isOnboardingDone(context: Context): Boolean {
        return prefs(context).getBoolean(KEY_ONBOARDING_DONE, false)
    }

    fun setOnboardingDone(context: Context, done: Boolean) {
        prefs(context).edit().putBoolean(KEY_ONBOARDING_DONE, done).apply()
    }

    fun getStudentAvatar(context: Context): String {
        return prefs(context).getString(KEY_STUDENT_AVATAR, "scholar") ?: "scholar"
    }

    fun setStudentAvatar(context: Context, avatarId: String) {
        val clean = avatarId.trim().ifBlank { "scholar" }.take(24)
        prefs(context).edit().putString(KEY_STUDENT_AVATAR, clean).apply()
    }

    fun getTargetBoardScore(context: Context): Int {
        return prefs(context).getInt(KEY_TARGET_BOARD_SCORE, 90).coerceIn(60, 99)
    }

    fun setTargetBoardScore(context: Context, score: Int) {
        prefs(context).edit().putInt(KEY_TARGET_BOARD_SCORE, score.coerceIn(60, 99)).apply()
        ExamCountdownWidgetProvider.updateAllWidgets(context)
    }

    fun getAiModelTier(context: Context): String {
        val raw = prefs(context).getString(KEY_AI_MODEL_TIER, "lite") ?: "lite"
        return if (raw.equals("standard", ignoreCase = true)) "standard" else "lite"
    }

    fun setAiModelTier(context: Context, tier: String) {
        val clean = if (tier.equals("standard", ignoreCase = true)) "standard" else "lite"
        prefs(context).edit().putString(KEY_AI_MODEL_TIER, clean).apply()
    }

    fun isFocusShieldEnabled(context: Context): Boolean {
        return prefs(context).getBoolean(KEY_FOCUS_SHIELD_ENABLED, false)
    }

    fun setFocusShieldEnabled(context: Context, enabled: Boolean) {
        prefs(context).edit().putBoolean(KEY_FOCUS_SHIELD_ENABLED, enabled).apply()
        FocusShieldTileService.requestTileUpdate(context)
    }

    fun isBlockInstaReelsEnabled(context: Context): Boolean {
        return prefs(context).getBoolean(KEY_BLOCK_INSTA_REELS, true)
    }

    fun setBlockInstaReelsEnabled(context: Context, enabled: Boolean) {
        prefs(context).edit().putBoolean(KEY_BLOCK_INSTA_REELS, enabled).apply()
    }

    fun isBlockYtShortsEnabled(context: Context): Boolean {
        return prefs(context).getBoolean(KEY_BLOCK_YT_SHORTS, true)
    }

    fun setBlockYtShortsEnabled(context: Context, enabled: Boolean) {
        prefs(context).edit().putBoolean(KEY_BLOCK_YT_SHORTS, enabled).apply()
    }

    fun isBlockYtEntertainmentEnabled(context: Context): Boolean {
        return prefs(context).getBoolean(KEY_BLOCK_YT_ENTERTAINMENT, true)
    }

    fun setBlockYtEntertainmentEnabled(context: Context, enabled: Boolean) {
        prefs(context).edit().putBoolean(KEY_BLOCK_YT_ENTERTAINMENT, enabled).apply()
    }

    private fun hashPinWithSalt(pin: String, salt: String): String {
        val md = java.security.MessageDigest.getInstance("SHA-256")
        val bytes = md.digest("$salt:$pin:bseb_focus_shield_v1".toByteArray(Charsets.UTF_8))
        return bytes.joinToString("") { "%02x".format(it) }
    }

    fun hasFocusShieldPin(context: Context): Boolean {
        return !prefs(context).getString(KEY_FOCUS_SHIELD_PIN_HASH, null).isNullOrBlank()
    }

    fun setFocusShieldPin(context: Context, rawPin: String?): Boolean {
        val clean = rawPin?.trim().orEmpty()
        if (clean.length !in 4..12) return false
        val rng = java.security.SecureRandom()
        val saltBytes = ByteArray(16)
        rng.nextBytes(saltBytes)
        val saltHex = saltBytes.joinToString("") { "%02x".format(it) }
        val hashHex = hashPinWithSalt(clean, saltHex)
        prefs(context).edit()
            .putString(KEY_FOCUS_SHIELD_PIN_SALT, saltHex)
            .putString(KEY_FOCUS_SHIELD_PIN_HASH, hashHex)
            .apply()
        return true
    }

    fun verifyFocusShieldPin(context: Context, candidatePin: String?): Boolean {
        val clean = candidatePin?.trim().orEmpty()
        if (clean.isEmpty()) return false
        val sp = prefs(context)
        val savedHash = sp.getString(KEY_FOCUS_SHIELD_PIN_HASH, null).orEmpty()
        val savedSalt = sp.getString(KEY_FOCUS_SHIELD_PIN_SALT, null).orEmpty()
        if (savedHash.isBlank() || savedSalt.isBlank()) {
            // If user hasn't configured a custom PIN yet, allow default study key "2027"
            return clean == "2027"
        }
        val computed = hashPinWithSalt(clean, savedSalt)
        return java.security.MessageDigest.isEqual(
            computed.toByteArray(Charsets.UTF_8),
            savedHash.toByteArray(Charsets.UTF_8)
        )
    }

    fun isFocusShieldAutoTimerEnabled(context: Context): Boolean {
        return prefs(context).getBoolean(KEY_FOCUS_SHIELD_AUTO_TIMER, true)
    }

    fun setFocusShieldAutoTimerEnabled(context: Context, enabled: Boolean) {
        prefs(context).edit().putBoolean(KEY_FOCUS_SHIELD_AUTO_TIMER, enabled).apply()
        FocusShieldTileService.requestTileUpdate(context)
    }

    fun isFocusTimerActive(context: Context): Boolean {
        return prefs(context).getBoolean(KEY_FOCUS_TIMER_ACTIVE, false)
    }

    fun setFocusTimerActive(context: Context, active: Boolean) {
        prefs(context).edit().putBoolean(KEY_FOCUS_TIMER_ACTIVE, active).apply()
        FocusShieldTileService.requestTileUpdate(context)
    }

    fun isFocusShieldEffectivelyActive(context: Context): Boolean {
        if (isFocusShieldEnabled(context)) return true
        return isFocusShieldAutoTimerEnabled(context) && isFocusTimerActive(context)
    }

    fun getFocusShieldBlockedCount(context: Context): Int {
        return prefs(context).getInt(KEY_FOCUS_SHIELD_BLOCKED_COUNT, 0).coerceAtLeast(0)
    }

    fun incrementFocusShieldBlockedCount(context: Context): Int {
        val next = getFocusShieldBlockedCount(context) + 1
        prefs(context).edit().putInt(KEY_FOCUS_SHIELD_BLOCKED_COUNT, next).apply()
        return next
    }

    fun getFocusShieldConfigJson(context: Context): String {
        val autoTimer = isFocusShieldAutoTimerEnabled(context)
        val a11yEnabled = ReelBlockerAccessibilityService.isServiceEnabled(context)
        return JSONObject().apply {
            put("enabled", isFocusShieldEnabled(context))
            put("effectiveActive", isFocusShieldEffectivelyActive(context))
            put("blockInstaReels", isBlockInstaReelsEnabled(context))
            put("blockYtShorts", isBlockYtShortsEnabled(context))
            put("blockYtEntertainment", isBlockYtEntertainmentEnabled(context))
            put("hasPin", hasFocusShieldPin(context))
            put("autoDuringFocusTimer", autoTimer)
            put("autoTimer", autoTimer)
            put("focusTimerActive", isFocusTimerActive(context))
            put("accessibilityEnabled", a11yEnabled)
            put("accessibilityActive", a11yEnabled)
            put("blockedCount", getFocusShieldBlockedCount(context))
        }.toString()
    }

    fun getWidgetTargetDoneCount(context: Context, todayKey: String): Int {
        val sp = prefs(context)
        val savedDate = sp.getString(KEY_WIDGET_TARGET_DATE, "") ?: ""
        if (savedDate != todayKey) return 0
        return sp.getInt(KEY_WIDGET_TARGET_DONE, 0).coerceIn(0, 3)
    }

    fun setWidgetTargetDoneCount(context: Context, todayKey: String, doneCount: Int) {
        prefs(context).edit()
            .putString(KEY_WIDGET_TARGET_DATE, todayKey)
            .putInt(KEY_WIDGET_TARGET_DONE, doneCount.coerceIn(0, 3))
            .apply()
        ExamCountdownWidgetProvider.updateAllWidgets(context)
    }

    fun getWidgetSubjectId(context: Context): String =
        prefs(context).getString(KEY_WIDGET_SUBJECT_ID, "")?.trim().orEmpty()

    fun getWidgetExamDate(context: Context): String =
        prefs(context).getString(KEY_WIDGET_EXAM_DATE, "")?.trim().orEmpty()

    fun setWidgetCountdownOverride(context: Context, subjectId: String, examDate: String) {
        prefs(context).edit()
            .putString(KEY_WIDGET_SUBJECT_ID, subjectId.trim().take(24))
            .putString(KEY_WIDGET_EXAM_DATE, examDate.trim().take(48))
            .apply()
    }

    @Synchronized
    fun getOrCreateDeviceUuid(context: Context): String {
        val sp = prefs(context)
        val existing = sp.getString(KEY_DEVICE_UUID, "").orEmpty().trim()
        if (existing.matches(Regex("^[A-Za-z0-9-]{16,64}$"))) return existing
        val created = java.util.UUID.randomUUID().toString()
        sp.edit().putString(KEY_DEVICE_UUID, created).apply()
        return created
    }

    fun getStudentDistrict(context: Context): String {
        return prefs(context).getString(KEY_STUDENT_DISTRICT, "Patna")?.trim().orEmpty().ifBlank { "Patna" }
    }

    fun setStudentDistrict(context: Context, district: String) {
        val clean = district.trim().take(48).ifBlank { "Patna" }
        prefs(context).edit().putString(KEY_STUDENT_DISTRICT, clean).apply()
    }

    fun getPendingLeaderboardQueueJson(context: Context): String {
        return prefs(context).getString(KEY_PENDING_LEADERBOARD_QUEUE, "[]")?.ifBlank { "[]" } ?: "[]"
    }

    fun savePendingLeaderboardQueueJson(context: Context, json: String) {
        runCatching {
            val arr = org.json.JSONArray(json)
            prefs(context).edit().putString(KEY_PENDING_LEADERBOARD_QUEUE, arr.toString()).apply()
        }
    }

    fun getCachedLeaderboardJson(context: Context): String {
        return prefs(context).getString(KEY_CACHED_LEADERBOARD_JSON, "[]")?.ifBlank { "[]" } ?: "[]"
    }

    fun saveCachedLeaderboardJson(context: Context, json: String) {
        runCatching {
            val arr = org.json.JSONArray(json)
            prefs(context).edit().putString(KEY_CACHED_LEADERBOARD_JSON, arr.toString()).apply()
        }
    }

    fun getCachedLiveEventJson(context: Context): String {
        return prefs(context).getString(KEY_CACHED_LIVE_EVENT_JSON, "{}")?.ifBlank { "{}" } ?: "{}"
    }

    fun saveCachedLiveEventJson(context: Context, json: String) {
        runCatching {
            val obj = JSONObject(json)
            prefs(context).edit().putString(KEY_CACHED_LIVE_EVENT_JSON, obj.toString()).apply()
        }
    }

    fun getCachedModularTestsJson(context: Context): String {
        return prefs(context).getString(KEY_CACHED_MODULAR_TESTS_JSON, "[]")?.ifBlank { "[]" } ?: "[]"
    }

    fun saveCachedModularTestsJson(context: Context, json: String) {
        runCatching {
            val arr = org.json.JSONArray(json)
            prefs(context).edit().putString(KEY_CACHED_MODULAR_TESTS_JSON, arr.toString()).apply()
        }
    }

    fun getCachedBroadcastNoticeJson(context: Context): String {
        return prefs(context).getString(KEY_CACHED_BROADCAST_NOTICE_JSON, "{}")?.ifBlank { "{}" } ?: "{}"
    }

    fun saveCachedBroadcastNoticeJson(context: Context, json: String) {
        runCatching {
            val obj = JSONObject(json)
            prefs(context).edit().putString(KEY_CACHED_BROADCAST_NOTICE_JSON, obj.toString()).apply()
        }
    }

    fun getOwnerPinHash(context: Context): String {
        return prefs(context).getString(KEY_OWNER_PIN_HASH, "")?.trim().orEmpty()
    }

    fun getOwnerPinSalt(context: Context): String {
        return prefs(context).getString(KEY_OWNER_PIN_SALT, "")?.trim().orEmpty()
    }

    fun setOwnerPinCredentials(context: Context, salt: String, sha256Hex: String) {
        prefs(context).edit()
            .putString(KEY_OWNER_PIN_SALT, salt)
            .putString(KEY_OWNER_PIN_HASH, sha256Hex)
            .apply()
    }

    fun getPendingNativeCrashJson(context: Context): String {
        return prefs(context).getString(KEY_PENDING_NATIVE_CRASH_JSON, "")?.trim().orEmpty()
    }

    fun savePendingNativeCrashJson(context: Context, json: String) {
        prefs(context).edit()
            .putString(KEY_PENDING_NATIVE_CRASH_JSON, json.take(12000))
            .commit()
    }

    fun clearPendingNativeCrashJson(context: Context) {
        prefs(context).edit()
            .remove(KEY_PENDING_NATIVE_CRASH_JSON)
            .apply()
    }
}
