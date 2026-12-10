package com.bseb.revisionnotes

import android.content.ContentValues
import android.content.Intent
import android.content.res.ColorStateList
import android.content.res.Configuration
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.provider.Settings
import android.text.InputType
import android.util.Log
import android.view.View
import android.widget.EditText
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.annotation.RequiresApi
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.lifecycle.lifecycleScope
import com.bseb.revisionnotes.databinding.ActivitySettingsBinding
import com.google.android.material.button.MaterialButton
import com.google.android.material.dialog.MaterialAlertDialogBuilder
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.io.OutputStreamWriter

/**
 * Compact, Multi-Theme Settings screen for BSEB Topper Studio:
 * 1. Appearance: 5 Themes + System Auto, Custom Accent Color, and 4-step Display Scale
 * 2. Study Medium & Multi-Select Active Subjects via clean dropdown pickers
 * 3. Reading & Exam Experience (Awake + Haptics)
 * 4. Backup & Storage + 7-Tap Diagnostics Unlock
 * 5. App Share (APK), Silent OTA Update & GitHub Releases Updater
 */
class SettingsActivity : AppCompatActivity() {

    private lateinit var binding: ActivitySettingsBinding
    private var latestRelease: GitHubReleaseInfo? = null
    private var pendingInstallApkFile: File? = null
    private var isUpdatingToggleUi: Boolean = false
    private var versionTapCount: Int = 0
    private var diagnosticsUnlocked: Boolean = false

    private val subjectCatalog = listOf(
        Triple("biology", "जीव विज्ञान (Biology)", "Biology (जीव विज्ञान)"),
        Triple("physics", "भौतिकी (Physics)", "Physics (भौतिकी)"),
        Triple("chemistry", "रसायन विज्ञान (Chemistry)", "Chemistry (रसायन विज्ञान)"),
        Triple("mathematics", "गणित (Mathematics)", "Mathematics (गणित)"),
        Triple("english", "अंग्रेजी (English)", "English (अंग्रेजी)"),
        Triple("hindi", "हिंदी (Hindi)", "Hindi (हिंदी)"),
        Triple("urdu", "उर्दू (Urdu)", "Urdu (उर्दू)")
    )

    private val accentPresets = listOf(
        "" to "Theme Default",
        "#0F4C5C" to "Deep Teal (#0F4C5C)",
        "#1D4ED8" to "Royal Blue (#1D4ED8)",
        "#059669" to "Emerald (#059669)",
        "#6D28D9" to "Violet (#6D28D9)",
        "#BE123C" to "Crimson (#BE123C)",
        "#B45309" to "Warm Amber (#B45309)",
        "CUSTOM" to "Custom Hex Color..."
    )

    private val unknownSourcesLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) {
        runUiSafely("Complete APK installation") {
            val apkFile = pendingInstallApkFile
            if (apkFile != null && apkFile.exists()) {
                when (val res = GitHubUpdater.installApk(this, apkFile)) {
                    ApkInstallResult.InstallerLaunched -> {
                        pendingInstallApkFile = null
                    }
                    is ApkInstallResult.NeedsUnknownSourcesPermission -> {
                        Toast.makeText(
                            this,
                            "Please allow 'Install unknown apps' for BSEB Topper Studio to complete the update.",
                            Toast.LENGTH_LONG
                        ).show()
                    }
                    is ApkInstallResult.Error -> {
                        Toast.makeText(this, res.message, Toast.LENGTH_LONG).show()
                    }
                }
            }
        }
    }

    private val overlayPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) {
        runUiSafely("Complete floating AI overlay setup") {
            val granted = Build.VERSION.SDK_INT < Build.VERSION_CODES.M || Settings.canDrawOverlays(this)
            isUpdatingToggleUi = true
            if (granted) {
                AppPreferences.setFloatingAiBubbleEnabled(this, true)
                binding.switchFloatingAiBubble.isChecked = true
                FloatingAiTutorService.start(this)
                Toast.makeText(this, "🤖 Floating AI Tutor Bubble enabled!", Toast.LENGTH_SHORT).show()
            } else {
                AppPreferences.setFloatingAiBubbleEnabled(this, false)
                binding.switchFloatingAiBubble.isChecked = false
                Toast.makeText(
                    this,
                    "Overlay permission was not granted. You can still use the in-app AI Tutor.",
                    Toast.LENGTH_LONG
                ).show()
            }
            isUpdatingToggleUi = false
            refreshOfflineAiModelUi()
        }
    }

    private val backupExportLauncher = registerForActivityResult(
        ActivityResultContracts.CreateDocument("application/json")
    ) { uri ->
        if (uri != null) exportBackupToUri(uri)
    }

    private val backupRestoreLauncher = registerForActivityResult(
        ActivityResultContracts.OpenDocument()
    ) { uri ->
        if (uri != null) lifecycleScope.launch {
            try {
                val raw = withContext(Dispatchers.IO) {
                    contentResolver.openInputStream(uri)?.use { input ->
                        val maxBytes = 5 * 1024 * 1024
                        val out = java.io.ByteArrayOutputStream()
                        val buf = ByteArray(8192)
                        var total = 0
                        while (true) {
                            val read = input.read(buf)
                            if (read == -1) break
                            total += read
                            require(total <= maxBytes) { "Backup file exceeds 5 MB limit." }
                            out.write(buf, 0, read)
                        }
                        out.toString(Charsets.UTF_8.name())
                    } ?: throw IllegalStateException("Could not read the selected backup.")
                }
                withContext(Dispatchers.IO) {
                    AppPreferences.restoreBackupJson(this@SettingsActivity, raw)
                }
                AppPreferences.applyNightMode(AppPreferences.getThemeMode(this@SettingsActivity))
                refreshPreferenceControls()
                applyMediumLocalization()
                applyCurrentThemePalette()
                Toast.makeText(this@SettingsActivity, "Backup restored successfully.", Toast.LENGTH_LONG).show()
            } catch (ex: Exception) {
                Log.e("SettingsActivity", "Could not restore backup", ex)
                Toast.makeText(this@SettingsActivity, "Backup is invalid or could not be restored.", Toast.LENGTH_LONG).show()
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        AppPreferences.applyNightMode(AppPreferences.getThemeMode(this))
        super.onCreate(savedInstanceState)
        CrashLog.install(this)
        binding = ActivitySettingsBinding.inflate(layoutInflater)
        setContentView(binding.root)
        SystemBarInsets.apply(window, binding.settingsRoot, binding.settingsTopBar, binding.settingsContent)

        binding.btnSettingsBack.setOnClickListener { runUiSafely("Return to dashboard") { finish() } }
        binding.btnViewCrashLog.setOnClickListener {
            runUiSafely("Open crash report") {
                startActivity(Intent(this, CrashReportActivity::class.java))
            }
        }

        setupAppearanceCard()
        setupStudyPreferencesCard()
        setupReadingPreferences()
        setupOfflineAiModelCard()
        setupFocusShieldAndWidgetCard()
        setupBackupStorageCard()
        setupGitHubUpdaterCard()
        runUiSafely("Apply settings localization") { applyMediumLocalization() }
        runUiSafely("Apply settings theme") { applyCurrentThemePalette() }
    }

    override fun onResume() {
        super.onResume()
        runUiSafely("Refresh Focus Shield status") { refreshFocusShieldUi() }
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        runUiSafely("Refresh settings theme") { applyCurrentThemePalette() }
    }

    private fun themeLabel(mode: AppThemeMode, isEn: Boolean): String {
        return when (mode) {
            AppThemeMode.EDITORIAL -> if (isEn) "Editorial Paper" else "एडिटोरियल पेपर"
            AppThemeMode.LIGHT -> if (isEn) "Studio Light" else "स्टूडियो लाइट"
            AppThemeMode.SEPIA -> if (isEn) "Warm Sepia" else "वॉर्म सेपिया"
            AppThemeMode.MIDNIGHT -> if (isEn) "Midnight Slate" else "मिडनाइट स्लेट"
            AppThemeMode.AMOLED_DARK -> if (isEn) "Pitch-Black AMOLED" else "पिच-ब्लैक AMOLED"
            AppThemeMode.CYBER -> if (isEn) "Cyber High-Contrast" else "साइबर हाई-कंट्रास्ट"
            AppThemeMode.SYSTEM -> if (isEn) "System Auto" else "सिस्टम ऑटो"
        }
    }

    private fun accentLabel(hex: String, isEn: Boolean): String {
        if (hex.isBlank()) return if (isEn) "Default" else "डिफ़ॉल्ट"
        val match = accentPresets.firstOrNull { it.first.equals(hex, ignoreCase = true) }
        return match?.second?.substringBefore(" (") ?: hex.uppercase()
    }

    private fun setupAppearanceCard() {
        binding.btnSelectTheme.setOnClickListener {
            runUiSafely("Choose theme") { showThemePickerDialog() }
        }
        binding.btnSelectAccent.setOnClickListener {
            runUiSafely("Choose accent color") { showAccentPickerDialog() }
        }

        syncScaleToggleUi()
        binding.scaleToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked || isUpdatingToggleUi) return@addOnButtonCheckedListener
            runUiSafely("Change text scale") {
                val scale = when (checkedId) {
                    R.id.btnScale90 -> 0.9f
                    R.id.btnScale112 -> 1.12f
                    R.id.btnScale125 -> 1.25f
                    else -> 1.0f
                }
                AppPreferences.setUiScale(this, scale)
                applyCurrentThemePalette()
                Toast.makeText(this, "Display scale set to ${(scale * 100).toInt()}%", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun syncScaleToggleUi() {
        isUpdatingToggleUi = true
        val sc = AppPreferences.getUiScale(this)
        val btnId = when {
            sc <= 0.94f -> R.id.btnScale90
            sc >= 1.19f -> R.id.btnScale125
            sc >= 1.06f -> R.id.btnScale112
            else -> R.id.btnScale100
        }
        binding.scaleToggleGroup.check(btnId)
        isUpdatingToggleUi = false
    }

    private fun showThemePickerDialog() {
        val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
        val modes = listOf(
            AppThemeMode.EDITORIAL,
            AppThemeMode.LIGHT,
            AppThemeMode.SEPIA,
            AppThemeMode.MIDNIGHT,
            AppThemeMode.AMOLED_DARK,
            AppThemeMode.CYBER,
            AppThemeMode.SYSTEM
        )
        val labels = modes.map { themeLabel(it, isEn) }.toTypedArray()
        val currentIdx = modes.indexOf(AppPreferences.getThemeMode(this)).coerceAtLeast(0)
        MaterialAlertDialogBuilder(this)
            .setTitle(if (isEn) "Choose App Theme" else "ऐप थीम चुनें")
            .setSingleChoiceItems(labels, currentIdx) { dialog, which ->
                val chosen = modes[which]
                AppPreferences.setThemeMode(this, chosen)
                applyMediumLocalization()
                applyCurrentThemePalette()
                dialog.dismiss()
            }
            .setNegativeButton(if (isEn) "Cancel" else "रद्द करें", null)
            .show()
    }

    private fun showAccentPickerDialog() {
        val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
        val currentHex = AppPreferences.getCustomAccentHex(this)
        val labels = accentPresets.map { it.second }.toTypedArray()
        val currentIdx = accentPresets.indexOfFirst { it.first.equals(currentHex, ignoreCase = true) }
            .let { if (it >= 0) it else if (currentHex.isNotBlank()) accentPresets.lastIndex else 0 }

        MaterialAlertDialogBuilder(this)
            .setTitle(if (isEn) "Custom Accent Color" else "कस्टम एक्सेंट रंग")
            .setSingleChoiceItems(labels, currentIdx) { dialog, which ->
                val picked = accentPresets[which].first
                dialog.dismiss()
                if (picked == "CUSTOM") {
                    showCustomHexInputDialog()
                } else {
                    AppPreferences.setCustomAccentHex(this, picked)
                    applyMediumLocalization()
                    applyCurrentThemePalette()
                }
            }
            .setNegativeButton(if (isEn) "Cancel" else "रद्द करें", null)
            .show()
    }

    private fun showCustomHexInputDialog() {
        val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
        val input = EditText(this).apply {
            inputType = InputType.TYPE_CLASS_TEXT
            hint = "#0F4C5C"
            setText(AppPreferences.getCustomAccentHex(this@SettingsActivity).ifBlank { "#0F4C5C" })
            setPadding(40, 28, 40, 24)
        }
        MaterialAlertDialogBuilder(this)
            .setTitle(if (isEn) "Enter Hex Color (#RRGGBB)" else "हेक्स रंग दर्ज करें (#RRGGBB)")
            .setView(input)
            .setNegativeButton(if (isEn) "Cancel" else "रद्द करें", null)
            .setPositiveButton(if (isEn) "Apply" else "लागू करें") { _, _ ->
                val raw = input.text?.toString().orEmpty().trim()
                val normalized = if (raw.startsWith("#")) raw else "#$raw"
                if (Regex("^#[0-9A-Fa-f]{6}$").matches(normalized)) {
                    AppPreferences.setCustomAccentHex(this, normalized.uppercase())
                    applyMediumLocalization()
                    applyCurrentThemePalette()
                } else {
                    Toast.makeText(this, "Invalid hex color. Use format #RRGGBB.", Toast.LENGTH_SHORT).show()
                }
            }
            .show()
    }

    private fun setupStudyPreferencesCard() {
        binding.btnEditStudentName.setOnClickListener {
            runUiSafely("Edit student profile name") { showEditStudentNameDialog() }
        }
        binding.btnSelectMedium.setOnClickListener {
            runUiSafely("Select study medium") { showStudyMediumPickerDialog() }
        }
        binding.btnSelectSubjects.setOnClickListener {
            runUiSafely("Select active subjects") { showActiveSubjectsPickerDialog() }
        }
        binding.btnSelectEvaluator.setOnClickListener {
            runUiSafely("Select 2M/5M evaluator") { showEvaluatorPickerDialog() }
        }
    }

    private fun showEditStudentNameDialog() {
        val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
        val pad = (16 * resources.displayMetrics.density).toInt()
        val container = android.widget.LinearLayout(this).apply {
            orientation = android.widget.LinearLayout.VERTICAL
            setPadding(pad, pad / 2, pad, pad / 2)
        }
        val uuidShort = AppPreferences.getOrCreateDeviceUuid(this).take(8).uppercase()
        container.addView(android.widget.TextView(this).apply {
            text = if (isEn) "Zero-Login Device ID: #$uuidShort" else "जीरो-लॉगिन डिवाइस ID: #$uuidShort"
            textSize = 11.5f
            alpha = 0.72f
            setPadding(0, 0, 0, pad / 2)
        })
        val input = EditText(this).apply {
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_CAP_WORDS
            hint = if (isEn) "Enter your name (blank = Student)" else "अपना नाम लिखें (खाली = विद्यार्थी)"
            setText(AppPreferences.getStudentName(this@SettingsActivity))
            setSelection(text?.length ?: 0)
        }
        container.addView(input)

        val districts = AppPreferences.BIHAR_DISTRICTS
        val currentDist = AppPreferences.getStudentDistrict(this)
        val spinner = android.widget.Spinner(this).apply {
            adapter = android.widget.ArrayAdapter(
                this@SettingsActivity,
                android.R.layout.simple_spinner_dropdown_item,
                districts
            )
            setSelection(districts.indexOfFirst { it.equals(currentDist, ignoreCase = true) }.coerceAtLeast(0))
        }
        container.addView(android.widget.TextView(this).apply {
            text = if (isEn) "Bihar District (for Leaderboard Rank)" else "बिहार जिला (लीडरबोर्ड रैंक के लिए)"
            textSize = 12f
            setPadding(0, pad / 2, 0, 4)
        })
        container.addView(spinner)

        MaterialAlertDialogBuilder(this)
            .setTitle(if (isEn) "Student Profile & District" else "विद्यार्थी प्रोफ़ाइल और जिला")
            .setMessage(
                if (isEn) "Zero-login identity used in top bar and Bihar Leaderboard."
                else "शीर्ष हेडर और बिहार लीडरबोर्ड में बिना लॉगिन आपकी पहचान दिखेगी।"
            )
            .setView(container)
            .setNegativeButton(if (isEn) "Cancel" else "रद्द करें", null)
            .setPositiveButton(if (isEn) "Save" else "सहेजें") { _, _ ->
                val raw = input.text?.toString()?.trim().orEmpty().take(36)
                val pickedDist = districts.getOrElse(spinner.selectedItemPosition) { "Patna" }
                AppPreferences.setStudentName(this, raw)
                AppPreferences.setStudentDistrict(this, pickedDist)
                applyMediumLocalization()
                Toast.makeText(
                    this,
                    if (isEn) "Profile & district updated ($pickedDist)." else "प्रोफ़ाइल व जिला ($pickedDist) अपडेट हो गया।",
                    Toast.LENGTH_SHORT
                ).show()
            }
            .show()
    }

    private fun showEvaluatorPickerDialog() {
        val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
        val modelActive = OfflineAiTutorEngine.getStatus(this).state == AiModelState.SMALL_MODEL_ACTIVE
        val items = arrayOf(
            if (isEn) "NCERT Rubric (0 MB · Instant Offline)" else "NCERT रुब्रिक (0 MB · तुरंत ऑफ़लाइन)",
            if (modelActive) {
                if (isEn) "Small On-Device AI Model (~350 MB · Active)" else "स्मॉल ऑन-डिवाइस AI मॉडल (~350 MB · सक्रिय)"
            } else {
                if (isEn) "Small On-Device AI Model (~350 MB · Download Below)" else "स्मॉल ऑन-डिवाइस AI मॉडल (~350 MB · नीचे डाउनलोड करें)"
            }
        )
        val currentIdx = if (AppPreferences.getSubjectiveEvaluator(this) == "small_ai") 1 else 0
        MaterialAlertDialogBuilder(this)
            .setTitle(if (isEn) "2M / 5M Answer Evaluator" else "2M / 5M उत्तर मूल्यांकन चुनें")
            .setSingleChoiceItems(items, currentIdx) { dialog, which ->
                val nextMode = if (which == 1) "small_ai" else "rubric"
                AppPreferences.setSubjectiveEvaluator(this, nextMode)
                applyMediumLocalization()
                applyCurrentThemePalette()
                dialog.dismiss()
            }
            .setNegativeButton(if (isEn) "Cancel" else "रद्द करें", null)
            .show()
    }

    private fun showStudyMediumPickerDialog() {
        val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
        val items = arrayOf("हिंदी माध्यम (Hindi Medium)", "English Medium")
        val currentIdx = if (isEn) 1 else 0
        MaterialAlertDialogBuilder(this)
            .setTitle(if (isEn) "Select Study Medium" else "अध्ययन माध्यम चुनें")
            .setSingleChoiceItems(items, currentIdx) { dialog, which ->
                val nextMedium = if (which == 1) StudyMedium.ENGLISH else StudyMedium.HINDI
                AppPreferences.setStudyMedium(this, nextMedium)
                applyMediumLocalization()
                applyCurrentThemePalette()
                dialog.dismiss()
            }
            .setNegativeButton(if (isEn) "Cancel" else "रद्द करें", null)
            .show()
    }

    private fun showActiveSubjectsPickerDialog() {
        val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
        val currentEnabled = AppPreferences.getEnabledSubjects(this).toMutableSet()
        val labels = subjectCatalog.map { if (isEn) it.third else it.second }.toTypedArray()
        val checked = BooleanArray(subjectCatalog.size) { idx -> subjectCatalog[idx].first in currentEnabled }

        MaterialAlertDialogBuilder(this)
            .setTitle(if (isEn) "Select Active Subjects" else "सक्रिय विषय चुनें")
            .setMultiChoiceItems(labels, checked) { _, which, isChecked ->
                checked[which] = isChecked
            }
            .setNegativeButton(if (isEn) "Cancel" else "रद्द करें", null)
            .setPositiveButton(if (isEn) "Save" else "सहेजें") { _, _ ->
                val selected = LinkedHashSet<String>()
                for (i in subjectCatalog.indices) {
                    if (checked[i]) selected.add(subjectCatalog[i].first)
                }
                if (selected.isEmpty()) {
                    Toast.makeText(
                        this,
                        if (isEn) "Keep at least 1 subject active." else "कम से कम 1 विषय सक्रिय रखें।",
                        Toast.LENGTH_SHORT
                    ).show()
                    return@setPositiveButton
                }
                AppPreferences.setEnabledSubjects(this, selected)
                applyMediumLocalization()
                applyCurrentThemePalette()
                Toast.makeText(
                    this,
                    if (isEn) "${selected.size} subjects active." else "${selected.size} विषय सक्रिय किए गए।",
                    Toast.LENGTH_SHORT
                ).show()
            }
            .show()
    }

    private fun setupReadingPreferences() {
        binding.switchKeepScreenAwake.isChecked = AppPreferences.isKeepScreenAwakeEnabled(this)
        binding.switchKeepScreenAwake.setOnCheckedChangeListener { _, checked ->
            AppPreferences.setKeepScreenAwakeEnabled(this, checked)
        }
        binding.switchHapticFeedback.isChecked = AppPreferences.isHapticFeedbackEnabled(this)
        binding.switchHapticFeedback.setOnCheckedChangeListener { _, checked ->
            AppPreferences.setHapticFeedbackEnabled(this, checked)
        }
    }

    private fun setupOfflineAiModelCard() {
        syncFloatingAiSwitchUi()
        syncAiTierToggleUi()
        refreshOfflineAiModelUi()

        binding.aiTierToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked || isUpdatingToggleUi) return@addOnButtonCheckedListener
            val tier = if (checkedId == R.id.btnAiTierStandard) AiModelTier.STANDARD else AiModelTier.LITE
            OfflineAiTutorEngine.setSelectedTier(this, tier)
            refreshOfflineAiModelUi()
            applyCurrentThemePalette()
        }

        binding.switchFloatingAiBubble.setOnCheckedChangeListener { _, isChecked ->
            if (isUpdatingToggleUi) return@setOnCheckedChangeListener
            runUiSafely("Toggle Floating AI Tutor Bubble") {
                val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
                if (isChecked) {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(this)) {
                        Toast.makeText(
                            this,
                            if (isEn) "Allow 'Display over other apps' to activate the Floating AI Bubble."
                            else "Floating AI बबल चालू करने के लिए 'Display over other apps' अनुमति दें।",
                            Toast.LENGTH_LONG
                        ).show()
                        val permIntent = Intent(
                            Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                            Uri.parse("package:$packageName")
                        )
                        overlayPermissionLauncher.launch(permIntent)
                    } else {
                        AppPreferences.setFloatingAiBubbleEnabled(this, true)
                        FloatingAiTutorService.start(this)
                        Toast.makeText(
                            this,
                            if (isEn) "🤖 Floating AI Tutor Bubble enabled!" else "🤖 फ्लोटिंग AI ट्यूटर बबल चालू हो गया!",
                            Toast.LENGTH_SHORT
                        ).show()
                        refreshOfflineAiModelUi()
                    }
                } else {
                    AppPreferences.setFloatingAiBubbleEnabled(this, false)
                    FloatingAiTutorService.stop(this)
                    Toast.makeText(
                        this,
                        if (isEn) "Floating AI Tutor Bubble disabled." else "फ्लोटिंग AI ट्यूटर बबल बंद किया गया।",
                        Toast.LENGTH_SHORT
                    ).show()
                    refreshOfflineAiModelUi()
                }
            }
        }

        binding.btnDownloadAiModel.setOnClickListener {
            runUiSafely("Manage offline AI tutor model") {
                val snap = OfflineAiTutorEngine.getStatus(this)
                when (snap.state) {
                    AiModelState.DOWNLOADING -> {
                        OfflineAiTutorEngine.pauseDownload()
                        refreshOfflineAiModelUi()
                    }
                    AiModelState.SMALL_MODEL_ACTIVE -> {
                        Toast.makeText(
                            this,
                            "Small AI Model is already active in filesDir/ai_models/.",
                            Toast.LENGTH_SHORT
                        ).show()
                    }
                    AiModelState.RULE_BASED_ACTIVE, AiModelState.PAUSED -> {
                        startOfflineAiModelDownload()
                    }
                }
            }
        }

        binding.btnRemoveAiModel.setOnClickListener {
            runUiSafely("Remove offline AI model") {
                val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
                MaterialAlertDialogBuilder(this)
                    .setTitle(if (isEn) "Remove Small AI Model?" else "स्मॉल AI मॉडल हटाएँ?")
                    .setMessage(
                        if (isEn) "This frees ~350 MB from filesDir/ai_models/. The instant offline NCERT Rule-Based Tutor stays active."
                        else "यह filesDir/ai_models/ से ~350 MB स्पेस खाली करेगा। तुरंत काम करने वाला ऑफ़लाइन NCERT Rule-Based Tutor सक्रिय रहेगा।"
                    )
                    .setNegativeButton(if (isEn) "Cancel" else "रद्द करें", null)
                    .setPositiveButton(if (isEn) "Remove" else "हटाएँ") { _, _ ->
                        lifecycleScope.launch {
                            withContext(Dispatchers.IO) { OfflineAiTutorEngine.removeModel(this@SettingsActivity) }
                            refreshOfflineAiModelUi()
                            updateStorageUsage()
                            FloatingAiTutorService.refreshThemeIfRunning(this@SettingsActivity)
                            Toast.makeText(
                                this@SettingsActivity,
                                if (isEn) "Model removed · Rule-Based Tutor Active" else "मॉडल हटाया गया · Rule-Based Tutor सक्रिय",
                                Toast.LENGTH_SHORT
                            ).show()
                        }
                    }
                    .show()
            }
        }

        binding.btnLaunchFloatingTutor.setOnClickListener {
            runUiSafely("Launch Floating AI Explainer") {
                val targetState = !FloatingAiTutorService.isRunning
                binding.switchFloatingAiBubble.isChecked = targetState
            }
        }
    }

    private fun syncFloatingAiSwitchUi() {
        isUpdatingToggleUi = true
        binding.switchFloatingAiBubble.isChecked =
            AppPreferences.isFloatingAiBubbleEnabled(this) || FloatingAiTutorService.isRunning
        isUpdatingToggleUi = false
    }

    private fun syncAiTierToggleUi() {
        isUpdatingToggleUi = true
        val tier = OfflineAiTutorEngine.getSelectedTier(this)
        binding.aiTierToggleGroup.check(
            if (tier == AiModelTier.STANDARD) R.id.btnAiTierStandard else R.id.btnAiTierLite
        )
        isUpdatingToggleUi = false
    }

    private fun setupFocusShieldAndWidgetCard() {
        refreshFocusShieldUi()

        binding.switchFocusShieldMaster.setOnCheckedChangeListener { _, checked ->
            if (isUpdatingToggleUi) return@setOnCheckedChangeListener
            AppPreferences.setFocusShieldEnabled(this, checked)
            refreshFocusShieldUi()
            if (checked && !ReelBlockerAccessibilityService.isServiceEnabled(this)) {
                Toast.makeText(
                    this,
                    "Now tap 'Enable Focus Shield Accessibility Permission' below to activate blocking.",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
        binding.switchBlockInstaReels.setOnCheckedChangeListener { _, checked ->
            if (isUpdatingToggleUi) return@setOnCheckedChangeListener
            AppPreferences.setBlockInstaReelsEnabled(this, checked)
        }
        binding.switchBlockYtShorts.setOnCheckedChangeListener { _, checked ->
            if (isUpdatingToggleUi) return@setOnCheckedChangeListener
            AppPreferences.setBlockYtShortsEnabled(this, checked)
        }
        binding.switchFocusShieldAutoTimer.setOnCheckedChangeListener { _, checked ->
            if (isUpdatingToggleUi) return@setOnCheckedChangeListener
            AppPreferences.setFocusShieldAutoTimerEnabled(this, checked)
        }
        binding.btnEnableFocusShieldAccessibility.setOnClickListener {
            runUiSafely("Open Accessibility Settings") {
                val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
                Toast.makeText(
                    this,
                    if (isEn) "Find 'BSEB Focus Shield' under Downloaded Apps and turn it ON."
                    else "Downloaded Apps में 'BSEB Focus Shield' चुनें और चालू करें।",
                    Toast.LENGTH_LONG
                ).show()
                ReelBlockerAccessibilityService.openAccessibilitySettings(this)
            }
        }
        binding.btnPinCountdownWidgetSettings.setOnClickListener {
            runUiSafely("Pin Countdown Widget") {
                val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
                val pinned = ExamCountdownWidgetProvider.requestPinWidget(this)
                if (pinned) {
                    Toast.makeText(
                        this,
                        if (isEn) "📌 Confirm on your Home Screen to place the BSEB 2027 Widget!"
                        else "📌 विजेट जोड़ने के लिए होम स्क्रीन पर पुष्टि करें!",
                        Toast.LENGTH_LONG
                    ).show()
                } else {
                    MaterialAlertDialogBuilder(this)
                        .setTitle(if (isEn) "Add Countdown Widget" else "काउंटडाउन विजेट जोड़ें")
                        .setMessage(
                            if (isEn) "Long-press an empty space on your Home Screen → tap 'Widgets' → select 'BSEB Topper Studio' → drag 'BSEB 2027 Exam Countdown' onto your screen."
                            else "होम स्क्रीन पर खाली जगह को देर तक दबाएँ → 'Widgets' चुनें → 'BSEB Topper Studio' से 'BSEB 2027 Exam Countdown' रखें।"
                        )
                        .setPositiveButton("OK", null)
                        .show()
                }
            }
        }
    }

    private fun refreshFocusShieldUi() {
        val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
        val serviceOn = ReelBlockerAccessibilityService.isServiceEnabled(this)
        val shieldOn = AppPreferences.isFocusShieldEnabled(this)
        val blockedCount = AppPreferences.getFocusShieldBlockedCount(this)
        isUpdatingToggleUi = true
        binding.switchFocusShieldMaster.isChecked = shieldOn
        binding.switchBlockInstaReels.isChecked = AppPreferences.isBlockInstaReelsEnabled(this)
        binding.switchBlockYtShorts.isChecked = AppPreferences.isBlockYtShortsEnabled(this)
        binding.switchFocusShieldAutoTimer.isChecked = AppPreferences.isFocusShieldAutoTimerEnabled(this)
        isUpdatingToggleUi = false
        binding.tvFocusShieldStatus.text = when {
            serviceOn && shieldOn -> if (isEn) "ACTIVE · $blockedCount blocked" else "सक्रिय · $blockedCount ब्लॉक"
            serviceOn -> if (isEn) "READY" else "तैयार"
            else -> if (isEn) "SETUP NEEDED" else "अनुमति ज़रूरी"
        }
        binding.btnEnableFocusShieldAccessibility.text = if (serviceOn) {
            if (isEn) "✓ Accessibility Active · Open Settings" else "✓ Accessibility सक्रिय · सेटिंग्स खोलें"
        } else {
            if (isEn) "🔐 Enable Focus Shield Accessibility Permission" else "🔐 फोकस शील्ड Accessibility अनुमति दें"
        }
    }

    private fun startOfflineAiModelDownload() {
        refreshOfflineAiModelUi()
        val chosenTier = OfflineAiTutorEngine.getSelectedTier(this)
        lifecycleScope.launch {
            val result = OfflineAiTutorEngine.startOrResumeDownload(this@SettingsActivity, chosenTier) { snap ->
                runOnUiThread {
                    if (!isFinishing && !isDestroyed) {
                        applyOfflineAiModelSnapshot(snap)
                    }
                }
            }
            if (!isFinishing && !isDestroyed) {
                refreshOfflineAiModelUi()
                updateStorageUsage()
                FloatingAiTutorService.refreshThemeIfRunning(this@SettingsActivity)
                result.onFailure { err ->
                    Toast.makeText(
                        this@SettingsActivity,
                        "Model download paused/failed: ${err.localizedMessage ?: "Check internet connection"}. Rule-Based Tutor stays active.",
                        Toast.LENGTH_LONG
                    ).show()
                }
            }
        }
    }

    private fun refreshOfflineAiModelUi() {
        applyOfflineAiModelSnapshot(OfflineAiTutorEngine.getStatus(this))
    }

    private fun applyOfflineAiModelSnapshot(snap: AiModelStatusSnapshot) {
        val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
        val mb = snap.approxMb
        binding.tvAiModelStatusBadge.text = snap.statusLabel
        when (snap.state) {
            AiModelState.RULE_BASED_ACTIVE -> {
                binding.progressAiModel.visibility = View.GONE
                binding.btnDownloadAiModel.isEnabled = true
                binding.btnDownloadAiModel.text = if (snap.modelTier == "standard") {
                    if (isEn) "⬇️ Download Standard AI (~${mb} MB)" else "⬇️ स्टैंडर्ड AI डाउनलोड करें (~${mb} MB)"
                } else {
                    if (isEn) "⚡ Download Ultra-Fast Lite AI (~${mb} MB)" else "⚡ अल्ट्रा-फ़ास्ट लाइट AI डाउनलोड करें (~${mb} MB)"
                }
                binding.btnRemoveAiModel.visibility = View.GONE
            }
            AiModelState.DOWNLOADING -> {
                binding.progressAiModel.visibility = View.VISIBLE
                binding.progressAiModel.isIndeterminate = snap.progressPercent <= 0
                binding.progressAiModel.progress = snap.progressPercent
                binding.btnDownloadAiModel.isEnabled = true
                binding.btnDownloadAiModel.text =
                    if (isEn) "⏸ Pause (${snap.progressPercent}%)" else "⏸ रोकें (${snap.progressPercent}%)"
                binding.btnRemoveAiModel.visibility = View.VISIBLE
            }
            AiModelState.PAUSED -> {
                binding.progressAiModel.visibility = View.VISIBLE
                binding.progressAiModel.isIndeterminate = false
                binding.progressAiModel.progress = snap.progressPercent
                binding.btnDownloadAiModel.isEnabled = true
                binding.btnDownloadAiModel.text =
                    if (isEn) "▶ Resume Download (${snap.progressPercent}%)" else "▶ फिर से शुरू करें (${snap.progressPercent}%)"
                binding.btnRemoveAiModel.visibility = View.VISIBLE
            }
            AiModelState.SMALL_MODEL_ACTIVE -> {
                binding.progressAiModel.visibility = View.GONE
                binding.btnDownloadAiModel.isEnabled = true
                binding.btnDownloadAiModel.text =
                    if (isEn) "✓ Ready · ${snap.modelTier.uppercase()} Offline Active" else "✓ तैयार · ${snap.modelTier.uppercase()} ऑफ़लाइन सक्रिय"
                binding.btnRemoveAiModel.visibility = View.VISIBLE
            }
        }
        binding.btnLaunchFloatingTutor.text = if (FloatingAiTutorService.isRunning) {
            if (isEn) "✕ Hide Floating AI Explainer" else "✕ फ्लोटिंग AI ट्यूटर बंद करें"
        } else {
            if (isEn) "🤖 Launch Floating AI Explainer (Aasan Bhasha)" else "🤖 फ्लोटिंग AI ट्यूटर खोलें (Aasan Bhasha)"
        }
    }

    private fun setupBackupStorageCard() {
        binding.btnExportBackup.setOnClickListener {
            runUiSafely("Export progress backup") {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    exportBackupToDownloads()
                } else {
                    backupExportLauncher.launch("BSEB_Notes_Backup.json")
                }
            }
        }
        binding.btnRestoreBackup.setOnClickListener {
            runUiSafely("Restore progress backup") {
                backupRestoreLauncher.launch(arrayOf("application/json", "text/json", "text/plain"))
            }
        }
        binding.btnClearPdfCache.setOnClickListener {
            runUiSafely("Clear temporary PDF cache") {
                lifecycleScope.launch {
                    try {
                        val deletedBytes = withContext(Dispatchers.IO) { clearTemporaryPdfCache() }
                        updateStorageUsage()
                        Toast.makeText(
                            this@SettingsActivity,
                            "Temporary PDF cache cleared (${formatStorageSize(deletedBytes)}). Test scores were kept.",
                            Toast.LENGTH_LONG
                        ).show()
                    } catch (ex: Exception) {
                        Log.e("SettingsActivity", "Could not clear temporary PDF cache", ex)
                        Toast.makeText(this@SettingsActivity, "PDF cache could not be cleared.", Toast.LENGTH_LONG).show()
                    }
                }
            }
        }
        binding.btnResetAnalytics.setOnClickListener {
            runUiSafely("Reset analytics") {
                MaterialAlertDialogBuilder(this)
                    .setTitle("Reset Analytics & Cache?")
                    .setMessage("This will clear your test history, streak, chapter mastery stats, and temporary cache. Your offline notes & model papers stay intact.")
                    .setNegativeButton("Cancel", null)
                    .setPositiveButton("Reset") { _, _ ->
                        lifecycleScope.launch {
                            try {
                                AppPreferences.resetTestAnalytics(this@SettingsActivity)
                                withContext(Dispatchers.IO) { clearOfflineCaches() }
                                updateStorageUsage()
                                if (!isFinishing && !isDestroyed) {
                                    Toast.makeText(this@SettingsActivity, "Test analytics & cache cleared.", Toast.LENGTH_SHORT).show()
                                }
                            } catch (ex: kotlinx.coroutines.CancellationException) {
                                throw ex
                            } catch (ex: Exception) {
                                Log.e("SettingsActivity", "Could not reset analytics and cache", ex)
                                runUiSafely("Reset analytics") {
                                    Toast.makeText(this@SettingsActivity, "Reset could not be completed.", Toast.LENGTH_LONG).show()
                                }
                            }
                        }
                    }
                    .show()
            }
        }
        updateStorageUsage()
    }

    @RequiresApi(Build.VERSION_CODES.Q)
    private fun exportBackupToDownloads() {
        lifecycleScope.launch {
            try {
                withContext(Dispatchers.IO) {
                    val json = AppPreferences.createBackupJson(this@SettingsActivity)
                    val values = ContentValues().apply {
                        put(MediaStore.Downloads.DISPLAY_NAME, "BSEB_Notes_Backup.json")
                        put(MediaStore.Downloads.MIME_TYPE, "application/json")
                        put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                        put(MediaStore.Downloads.IS_PENDING, 1)
                    }
                    val uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                        ?: throw IllegalStateException("Could not create the backup in Downloads.")
                    try {
                        contentResolver.openOutputStream(uri)?.use { output ->
                            OutputStreamWriter(output, Charsets.UTF_8).use { it.write(json) }
                        } ?: throw IllegalStateException("Could not write the backup file.")
                        val published = contentResolver.update(
                            uri,
                            ContentValues().apply { put(MediaStore.Downloads.IS_PENDING, 0) },
                            null,
                            null
                        )
                        if (published != 1) throw IllegalStateException("Could not publish the backup file.")
                    } catch (ex: Exception) {
                        contentResolver.delete(uri, null, null)
                        throw ex
                    }
                }
                Toast.makeText(this@SettingsActivity, "Backup saved to Downloads/BSEB_Notes_Backup.json.", Toast.LENGTH_LONG).show()
            } catch (ex: Exception) {
                Log.e("SettingsActivity", "Could not export backup to Downloads", ex)
                Toast.makeText(this@SettingsActivity, "Backup export failed.", Toast.LENGTH_LONG).show()
            }
        }
    }

    private fun exportBackupToUri(uri: android.net.Uri) {
        lifecycleScope.launch {
            try {
                val json = withContext(Dispatchers.IO) { AppPreferences.createBackupJson(this@SettingsActivity) }
                withContext(Dispatchers.IO) {
                    contentResolver.openOutputStream(uri)?.use { output ->
                        OutputStreamWriter(output, Charsets.UTF_8).use { it.write(json) }
                    } ?: throw IllegalStateException("Could not open the selected backup destination.")
                }
                Toast.makeText(this@SettingsActivity, "Progress and bookmarks backup exported.", Toast.LENGTH_LONG).show()
            } catch (ex: Exception) {
                Log.e("SettingsActivity", "Could not export backup", ex)
                Toast.makeText(this@SettingsActivity, "Backup export failed.", Toast.LENGTH_LONG).show()
            }
        }
    }

    private fun refreshPreferenceControls() {
        syncScaleToggleUi()
        syncFloatingAiSwitchUi()
        binding.switchKeepScreenAwake.isChecked = AppPreferences.isKeepScreenAwakeEnabled(this)
        binding.switchHapticFeedback.isChecked = AppPreferences.isHapticFeedbackEnabled(this)
    }

    private fun clearTemporaryPdfCache(): Long {
        val pdfCache = File(cacheDir, "pdf")
        if (!pdfCache.exists()) return 0L
        val size = directorySize(pdfCache)
        if (!pdfCache.deleteRecursively()) throw IllegalStateException("Could not delete the PDF cache.")
        return size
    }

    private fun updateStorageUsage() {
        lifecycleScope.launch {
            val usage = withContext(Dispatchers.IO) {
                val cacheBytes = directorySize(cacheDir)
                val customPhotos = File(filesDir, "custom_photos")
                cacheBytes to directorySize(customPhotos)
            }
            if (!isFinishing && !isDestroyed) {
                binding.tvStorageUsage.text =
                    "App cache: ${formatStorageSize(usage.first)} · Custom photos: ${formatStorageSize(usage.second)}"
            }
        }
    }

    private fun directorySize(file: File): Long {
        if (!file.exists() || !file.canRead()) return 0L
        if (file.isFile) return file.length()
        return file.listFiles()?.sumOf(::directorySize) ?: 0L
    }

    private fun formatStorageSize(bytes: Long): String {
        if (bytes < 1024) return "$bytes B"
        val kb = bytes / 1024.0
        if (kb < 1024) return String.format(java.util.Locale.US, "%.1f KB", kb)
        return String.format(java.util.Locale.US, "%.1f MB", kb / 1024.0)
    }

    private fun clearOfflineCaches() {
        cacheDir.listFiles()?.forEach { file ->
            if (!file.deleteRecursively()) {
                Log.w("SettingsActivity", "Could not delete temporary cache ${file.name}")
            }
        }
        try {
            val downloadsDir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS) ?: return
            File(downloadsDir, "updates").listFiles()?.forEach { file ->
                if (!file.delete()) Log.w("SettingsActivity", "Could not delete cached update ${file.name}")
            }
        } catch (ex: Exception) {
            Log.w("SettingsActivity", "Could not clear downloaded update cache", ex)
        }
    }

    private fun formatOtaLastSynced(): String {
        val ms = AppPreferences.getOtaLastSyncedMs(this)
        if (ms <= 0L) return "Last OTA Sync: Never (Bundled Offline Assets)"
        val fmt = java.text.SimpleDateFormat("dd MMM yyyy, hh:mm a", java.util.Locale.getDefault())
        return "Last OTA Sync: ${fmt.format(java.util.Date(ms))}"
    }

    private fun setupGitHubUpdaterCard() {
        val installedVersion = getInstalledAppVersion()
        binding.tvInstalledVersion.text =
            "App APK: v${installedVersion.name.removePrefix("v").removePrefix("V")} (Build ${installedVersion.code})"
        binding.tvOtaBundleVersion.text =
            "Notes & UI Bundle: ${OtaBundleManager.getInstalledBundleVersion(this)}"
        binding.tvOtaLastSynced.text = formatOtaLastSynced()
        binding.tvUpdateStatusBadge.text =
            if (AppPreferences.getOtaLastSyncedMs(this) > 0L) "OTA SYNCED" else "OFFLINE READY"

        // 7-Tap Version Row unlock for Crash Diagnostics Log & Master Owner Control Panel
        binding.layoutVersionSummary.setOnClickListener {
            if (diagnosticsUnlocked) {
                promptMasterOwnerPinAndOpenPanel()
                return@setOnClickListener
            }
            versionTapCount++
            val remaining = 7 - versionTapCount
            if (remaining <= 0) {
                diagnosticsUnlocked = true
                binding.btnViewCrashLog.visibility = View.VISIBLE
                Toast.makeText(this, "Diagnostics & Master Owner Panel unlocked!", Toast.LENGTH_SHORT).show()
                promptMasterOwnerPinAndOpenPanel()
            } else if (versionTapCount >= 3) {
                Toast.makeText(this, "Tap $remaining more time${if (remaining == 1) "" else "s"} to unlock Crash Log", Toast.LENGTH_SHORT).show()
            }
        }

        binding.btnCheckOtaUpdates.setOnClickListener {
            runUiSafely("Check OTA updates") { runManualOtaCheck() }
        }

        binding.btnShareAppApk.setOnClickListener {
            runUiSafely("Share App APK") { shareInstalledApk() }
        }

        binding.btnCheckUpdates.setOnClickListener {
            runUiSafely("Check for updates") { runManualUpdateCheck() }
        }

        binding.btnDownloadInstallApk.setOnClickListener {
            runUiSafely("Download update") {
                val rel = latestRelease ?: return@runUiSafely
                downloadAndInstallRelease(rel)
            }
        }
    }

    private fun applyMediumLocalization() {
        val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
        val themeStr = themeLabel(AppPreferences.getThemeMode(this), isEn)
        val accentStr = accentLabel(AppPreferences.getCustomAccentHex(this), isEn)
        val enabledSet = AppPreferences.getEnabledSubjects(this)
        val subjectsSummary = if (enabledSet.size <= 3) {
            subjectCatalog.filter { it.first in enabledSet }
                .joinToString(", ") { (if (isEn) it.third else it.second).substringBefore(" (") }
        } else {
            if (isEn) "${enabledSet.size} / ${subjectCatalog.size} Subjects Active"
            else "${enabledSet.size} / ${subjectCatalog.size} विषय सक्रिय"
        }

        binding.tvSettingsTopTitle.text = if (isEn) "Settings" else "सेटिंग्स (Settings)"
        binding.tvAppearanceHeading.text = if (isEn) "Appearance & Theme" else "थीम और दिखावट (Appearance)"
        binding.btnSelectTheme.text = if (isEn) "Theme: $themeStr ▾" else "थीम: $themeStr ▾"
        binding.btnSelectAccent.text = if (isEn) "Accent: $accentStr ▾" else "एक्सेंट: $accentStr ▾"
        binding.tvTextScaleLbl.text = if (isEn) "App Text Size & Display Scale" else "टेक्स्ट साइज व स्क्रीन स्केल"

        binding.tvStudyHeading.text = if (isEn) "Profile, Medium & Active Subjects" else "प्रोफ़ाइल, माध्यम एवं सक्रिय विषय"
        val profileName = AppPreferences.getStudentName(this).ifBlank { if (isEn) "Student" else "विद्यार्थी" }
        val profileDistrict = AppPreferences.getStudentDistrict(this)
        binding.tvStudentNameLbl.text = if (isEn) "Student Profile & District" else "विद्यार्थी प्रोफ़ाइल व जिला"
        binding.btnEditStudentName.text = "$profileName · $profileDistrict  ✎"
        binding.tvStudyMediumLbl.text = if (isEn) "Study Medium" else "अध्ययन माध्यम"
        binding.btnSelectMedium.text = if (isEn) "English Medium ▾" else "हिंदी माध्यम (Hindi Medium) ▾"
        binding.tvActiveSubjectsLbl.text = if (isEn) "Active Subjects (Multi-Select)" else "सक्रिय विषय (मल्टी-सेलेक्ट)"
        binding.btnSelectSubjects.text = "$subjectsSummary ▾"
        val evalMode = AppPreferences.getSubjectiveEvaluator(this)
        val modelActive = OfflineAiTutorEngine.getStatus(this).state == AiModelState.SMALL_MODEL_ACTIVE
        binding.tvEvaluatorLbl.text = if (isEn) "2M / 5M Evaluator" else "2M / 5M मूल्यांकन"
        binding.btnSelectEvaluator.text = if (evalMode == "small_ai") {
            if (modelActive) {
                if (isEn) "Small On-Device AI (~350 MB) ▾" else "स्मॉल ऑन-डिवाइस AI (~350 MB) ▾"
            } else {
                if (isEn) "Small AI (Fallback: Rubric) ▾" else "स्मॉल AI (फ़ॉलबैक: रुब्रिक) ▾"
            }
        } else {
            if (isEn) "NCERT Rubric (0 MB) ▾" else "NCERT रुब्रिक (0 MB) ▾"
        }

        binding.tvReadingPrefsHeading.text = if (isEn) "Reading & Exam Experience" else "पठन और परीक्षा अनुभव"
        binding.tvAiModelHeading.text = if (isEn) "🧠 Offline AI Tutor & Floating Window" else "🧠 ऑफ़लाइन AI ट्यूटर व फ्लोटिंग विंडो"
        binding.switchFloatingAiBubble.text = if (isEn) "Enable Floating AI Tutor Bubble" else "फ्लोटिंग AI ट्यूटर बबल सक्रिय करें"
        binding.tvAiModelDesc.text = if (isEn) {
            "Instant NCERT simplifier works offline now (0 MB). Optionally download the ~350 MB small on-device AI model to filesDir/ai_models/."
        } else {
            "ऑफ़लाइन NCERT सिम्प्लिफ़ायर अभी तैयार है (0 MB)। चाहें तो ~350 MB का स्मॉल AI मॉडल filesDir/ai_models/ में डाउनलोड करें।"
        }
        refreshOfflineAiModelUi()
        binding.tvBackupHeading.text = if (isEn) "Backup & Storage" else "बैकअप और स्टोरेज"
        binding.btnExportBackup.text = if (isEn) "💾 Export JSON" else "💾 बैकअप एक्सपोर्ट"
        binding.btnRestoreBackup.text = if (isEn) "📂 Restore" else "📂 रिस्टोर करें"
        binding.btnClearPdfCache.text = if (isEn) "🧹 Clear Cache" else "🧹 कैश साफ़ करें"
        binding.btnResetAnalytics.text = if (isEn) "🗑 Reset Stats" else "🗑 प्रगति रीसेट"

        binding.tvUpdatesHeading.text = if (isEn) "App Share & Live Updates" else "ऐप शेयर एवं लाइव अपडेट"
        binding.btnShareAppApk.text = if (isEn) "📤 Share Offline App (APK)" else "📤 ऑफलाइन ऐप शेयर करें (APK)"
        binding.btnCheckOtaUpdates.text = if (isEn) "⚡ OTA Sync" else "⚡ OTA अपडेट"
        binding.btnCheckUpdates.text = if (isEn) "📦 APK Update" else "📦 APK अपडेट"
    }

    private fun shareInstalledApk() {
        binding.btnShareAppApk.isEnabled = false
        val prevText = binding.btnShareAppApk.text
        binding.btnShareAppApk.text = "Preparing APK..."
        lifecycleScope.launch {
            try {
                val apkFile = ApkShareHelper.prepareInstalledApk(this@SettingsActivity)
                if (!isFinishing && !isDestroyed) {
                    ApkShareHelper.launchApkShareChooser(this@SettingsActivity, apkFile)
                }
            } catch (ex: kotlinx.coroutines.CancellationException) {
                throw ex
            } catch (ex: Exception) {
                Log.e("SettingsActivity", "Could not share installed APK", ex)
                if (!isFinishing && !isDestroyed) {
                    Toast.makeText(
                        this@SettingsActivity,
                        "Could not prepare APK for sharing: ${ex.localizedMessage ?: "Unknown error"}",
                        Toast.LENGTH_LONG
                    ).show()
                }
            } finally {
                if (!isFinishing && !isDestroyed) {
                    binding.btnShareAppApk.isEnabled = true
                    binding.btnShareAppApk.text = prevText
                }
            }
        }
    }

    private fun runManualOtaCheck() {
        binding.btnCheckOtaUpdates.isEnabled = false
        binding.btnCheckOtaUpdates.text = "Syncing..."
        binding.tvUpdateStatusBadge.text = "SYNCING"
        binding.progressOtaSync.visibility = View.VISIBLE
        binding.progressOtaSync.isIndeterminate = true
        binding.progressOtaSync.progress = 0
        binding.tvOtaStatus.visibility = View.VISIBLE
        binding.tvOtaStatus.text = "Checking silent OTA manifest on GitHub..."

        lifecycleScope.launch {
            try {
                val result = withContext(Dispatchers.IO) {
                    OtaBundleManager.checkAndSyncOtaBundle(this@SettingsActivity) { done, total, currentFile ->
                        runOnUiThread {
                            if (!isFinishing && !isDestroyed) {
                                if (total > 1) {
                                    binding.progressOtaSync.isIndeterminate = false
                                    binding.progressOtaSync.max = total
                                    binding.progressOtaSync.progress = done.coerceIn(0, total)
                                    val pct = ((done * 100) / total).coerceIn(0, 100)
                                    binding.tvOtaStatus.text = "$currentFile ($done/$total · $pct%)"
                                } else {
                                    binding.progressOtaSync.isIndeterminate = true
                                    binding.tvOtaStatus.text = currentFile
                                }
                            }
                        }
                    }
                }
                if (!isFinishing && !isDestroyed) {
                    binding.progressOtaSync.isIndeterminate = false
                    binding.progressOtaSync.max = 100
                    binding.progressOtaSync.progress = if (result.status == OtaSyncResult.Status.FAILED) 0 else 100
                    if (result.status == OtaSyncResult.Status.FAILED) {
                        binding.progressOtaSync.visibility = View.GONE
                        binding.tvUpdateStatusBadge.text = "ERROR"
                    } else {
                        binding.tvUpdateStatusBadge.text =
                            if (result.status == OtaSyncResult.Status.UPDATED) "UPDATED" else "UP TO DATE"
                    }
                    binding.tvOtaBundleVersion.text =
                        "Notes & UI Bundle: ${OtaBundleManager.getInstalledBundleVersion(this@SettingsActivity)}"
                    binding.tvOtaLastSynced.text = formatOtaLastSynced()
                    binding.tvOtaStatus.text = result.message
                    if (result.status == OtaSyncResult.Status.UPDATED) {
                        Toast.makeText(this@SettingsActivity, result.message, Toast.LENGTH_LONG).show()
                    }
                }
            } catch (ex: kotlinx.coroutines.CancellationException) {
                throw ex
            } catch (ex: Exception) {
                Log.e("SettingsActivity", "OTA check failed", ex)
                if (!isFinishing && !isDestroyed) {
                    binding.progressOtaSync.visibility = View.GONE
                    binding.tvUpdateStatusBadge.text = "ERROR"
                    binding.tvOtaStatus.text = "OTA sync failed. Please try again."
                }
            } finally {
                if (!isFinishing && !isDestroyed) {
                    val isEn = AppPreferences.getStudyMedium(this@SettingsActivity) == StudyMedium.ENGLISH
                    binding.btnCheckOtaUpdates.isEnabled = true
                    binding.btnCheckOtaUpdates.text = if (isEn) "⚡ OTA Sync" else "⚡ OTA अपडेट"
                }
            }
        }
    }

    private fun runUiSafely(action: String, block: () -> Unit) {
        try {
            block()
        } catch (ex: Exception) {
            Log.e("SettingsActivity", "$action failed", ex)
            Toast.makeText(this, "$action could not be completed. Please try again.", Toast.LENGTH_LONG).show()
        }
    }

    private fun runManualUpdateCheck() {
        binding.btnCheckUpdates.isEnabled = false
        binding.btnCheckUpdates.text = "Checking..."
        binding.tvUpdateStatus.visibility = View.VISIBLE
        binding.tvUpdateStatus.text = "Contacting github.com/tanveer97082/Bihar-board-notes-pro..."
        binding.layoutReleaseDetails.visibility = View.GONE

        lifecycleScope.launch {
            try {
                when (val result = GitHubUpdater.checkLatestRelease(this@SettingsActivity)) {
                    is UpdateCheckResult.UpdateAvailable -> {
                        val rel = result.release
                        latestRelease = rel
                        AppPreferences.setLastKnownRemoteTag(this@SettingsActivity, rel.tagName)
                        binding.tvUpdateStatusBadge.text = "NEW APK"

                        binding.tvUpdateStatus.text = "New version available on GitHub Releases!"
                        binding.tvReleaseTitle.text =
                            "${rel.releaseName} (${rel.tagName})${if (rel.publishedAt.isNotEmpty()) " · ${rel.publishedAt}" else ""}"
                        binding.tvReleaseSize.text =
                            "APK Asset: ${rel.apkName} (${GitHubUpdater.formatBytes(rel.apkSizeBytes)})"
                        binding.tvReleaseNotes.text = rel.releaseNotes
                        binding.progressDownload.visibility = View.GONE
                        binding.tvDownloadProgress.visibility = View.GONE
                        binding.btnDownloadInstallApk.isEnabled = true
                        binding.btnDownloadInstallApk.text = getString(R.string.btn_download_install_apk)
                        binding.layoutReleaseDetails.visibility = View.VISIBLE
                    }

                    is UpdateCheckResult.UpToDate -> {
                        latestRelease = null
                        AppPreferences.setLastKnownRemoteTag(this@SettingsActivity, result.latestTag)
                        binding.tvUpdateStatusBadge.text = "LATEST"
                        binding.tvUpdateStatus.text =
                            "You are up to date! Installed v${result.currentVersion} matches latest release (${result.latestTag})."
                    }

                    is UpdateCheckResult.NoApkInRelease -> {
                        latestRelease = null
                        binding.tvUpdateStatus.text =
                            "Latest release (${result.latestTag}) does not contain an .apk asset yet."
                    }

                    is UpdateCheckResult.Error -> {
                        latestRelease = null
                        binding.tvUpdateStatus.text = "Update check failed: ${result.message}"
                    }
                }
            } catch (ex: kotlinx.coroutines.CancellationException) {
                throw ex
            } catch (ex: Exception) {
                Log.e("SettingsActivity", "Update check failed unexpectedly", ex)
                latestRelease = null
                if (!isFinishing && !isDestroyed) {
                    binding.tvUpdateStatus.text = "Update check failed. Please try again."
                }
            } finally {
                if (!isFinishing && !isDestroyed) {
                    val isEn = AppPreferences.getStudyMedium(this@SettingsActivity) == StudyMedium.ENGLISH
                    binding.btnCheckUpdates.isEnabled = true
                    binding.btnCheckUpdates.text = if (isEn) "📦 APK Update" else "📦 APK अपडेट"
                }
            }
        }
    }

    private fun downloadAndInstallRelease(release: GitHubReleaseInfo) {
        binding.btnDownloadInstallApk.isEnabled = false
        binding.btnCheckUpdates.isEnabled = false
        binding.btnDownloadInstallApk.text = "Downloading APK..."
        binding.progressDownload.visibility = View.VISIBLE
        binding.progressDownload.progress = 0
        binding.tvDownloadProgress.visibility = View.VISIBLE
        binding.tvDownloadProgress.text = "Starting download..."

        lifecycleScope.launch {
            try {
                val downloadResult = GitHubUpdater.downloadApk(
                    context = this@SettingsActivity,
                    release = release
                ) { pct, downloaded, total ->
                    runOnUiThread {
                        if (!isFinishing && !isDestroyed) {
                            binding.progressDownload.progress = pct
                            val totalLabel = if (total > 0L) GitHubUpdater.formatBytes(total) else "..."
                            binding.tvDownloadProgress.text =
                                "Downloading ${GitHubUpdater.formatBytes(downloaded)} / $totalLabel ($pct%)"
                        }
                    }
                }

                downloadResult.onSuccess { apkFile ->
                    AppPreferences.setReadyApkInfo(this@SettingsActivity, apkFile.absolutePath, release.tagName)
                    binding.progressDownload.progress = 100
                    binding.tvDownloadProgress.text = "Download complete. Ready to install!"
                    pendingInstallApkFile = apkFile

                    when (val installRes = GitHubUpdater.installApk(this@SettingsActivity, apkFile)) {
                        ApkInstallResult.InstallerLaunched -> {
                            binding.btnDownloadInstallApk.text = "Install Triggered"
                        }
                        is ApkInstallResult.NeedsUnknownSourcesPermission -> {
                            Toast.makeText(
                                this@SettingsActivity,
                                "Grant 'Install unknown apps' permission to install the update.",
                                Toast.LENGTH_LONG
                            ).show()
                            unknownSourcesLauncher.launch(installRes.settingsIntent)
                        }
                        is ApkInstallResult.Error -> {
                            binding.tvDownloadProgress.text = "Install error: ${installRes.message}"
                            Toast.makeText(this@SettingsActivity, installRes.message, Toast.LENGTH_LONG).show()
                        }
                    }
                }.onFailure { err ->
                    binding.tvDownloadProgress.text = "Download failed: ${err.localizedMessage}"
                    Toast.makeText(
                        this@SettingsActivity,
                        "APK download failed: ${err.localizedMessage}",
                        Toast.LENGTH_LONG
                    ).show()
                }
            } catch (ex: kotlinx.coroutines.CancellationException) {
                throw ex
            } catch (ex: Exception) {
                Log.e("SettingsActivity", "APK download or install failed unexpectedly", ex)
                if (!isFinishing && !isDestroyed) {
                    binding.tvDownloadProgress.text = "Update failed. Please try again."
                    Toast.makeText(this@SettingsActivity, "Update failed. Please try again.", Toast.LENGTH_LONG).show()
                }
            } finally {
                if (!isFinishing && !isDestroyed) {
                    binding.btnDownloadInstallApk.isEnabled = true
                    binding.btnCheckUpdates.isEnabled = true
                    binding.btnDownloadInstallApk.text = getString(R.string.btn_download_install_apk)
                }
            }
        }
    }

    private fun styleSegmentedGroup(
        buttons: List<MaterialButton>,
        checkedId: Int,
        idleBg: Int,
        cardStroke: Int,
        textPrimary: Int,
        accentBg: Int,
        accentFg: Int
    ) {
        buttons.forEach { btn ->
            val selected = btn.id == checkedId
            btn.backgroundTintList = ColorStateList.valueOf(if (selected) accentBg else idleBg)
            btn.setTextColor(if (selected) accentFg else textPrimary)
            btn.strokeColor = ColorStateList.valueOf(if (selected) accentBg else cardStroke)
        }
    }

    private fun applyCurrentThemePalette() {
        val themeKey = AppPreferences.getResolvedThemeKey(this)
        val dark = AppPreferences.isDarkThemeActive(this)
        val customAccentHex = AppPreferences.getCustomAccentHex(this)
        val customAccent = if (customAccentHex.isNotBlank()) runCatching { Color.parseColor(customAccentHex) }.getOrNull() else null

        val bg = when (themeKey) {
            "amoled", "forest" -> Color.BLACK
            "cyber", "high-contrast" -> Color.parseColor("#050505")
            "midnight", "navy" -> Color.parseColor("#0B1120")
            "sepia" -> Color.parseColor("#F4ECD8")
            "editorial" -> Color.parseColor("#FAF8F5")
            else -> Color.parseColor("#FFFFFF")
        }
        val cardBg = when (themeKey) {
            "cyber", "high-contrast" -> Color.parseColor("#0B0B0F")
            "amoled", "forest" -> Color.parseColor("#0C0C0E")
            "midnight", "navy" -> Color.parseColor("#131C31")
            "sepia" -> Color.parseColor("#FBF6EA")
            "editorial" -> Color.parseColor("#FFFFFF")
            else -> Color.parseColor("#F8FAFC")
        }
        val cardStroke = when (themeKey) {
            "cyber", "high-contrast" -> Color.parseColor("#FACC15")
            "amoled", "forest" -> Color.parseColor("#1F1F23")
            "midnight", "navy" -> Color.parseColor("#1E293B")
            "sepia" -> Color.parseColor("#DFD1B4")
            "editorial" -> Color.parseColor("#E7E5E4")
            else -> Color.parseColor("#E2E8F0")
        }
        val topBarBg = when (themeKey) {
            "cyber", "high-contrast" -> Color.parseColor("#050505")
            "amoled", "forest" -> Color.BLACK
            "midnight", "navy" -> Color.parseColor("#0B1120")
            "sepia" -> customAccent ?: Color.parseColor("#F4ECD8")
            "editorial" -> customAccent ?: Color.parseColor("#FAF8F5")
            else -> customAccent ?: Color.parseColor("#FFFFFF")
        }
        val textPrimary = when (themeKey) {
            "amoled", "forest", "cyber", "high-contrast" -> Color.WHITE
            "midnight", "navy" -> Color.parseColor("#F8FAFC")
            "sepia" -> Color.parseColor("#3B2F2F")
            "editorial" -> Color.parseColor("#1C1917")
            else -> Color.parseColor("#0F172A")
        }
        val textSecondary = when (themeKey) {
            "cyber", "high-contrast" -> Color.parseColor("#E5E7EB")
            "amoled", "forest" -> Color.parseColor("#A1A1AA")
            "midnight", "navy" -> Color.parseColor("#94A3B8")
            "sepia" -> Color.parseColor("#6B5748")
            "editorial" -> Color.parseColor("#57534E")
            else -> Color.parseColor("#475569")
        }
        val defaultAccent = when (themeKey) {
            "cyber", "high-contrast" -> Color.parseColor("#FACC15")
            "amoled", "forest" -> Color.parseColor("#10B981")
            "midnight", "navy" -> Color.parseColor("#38BDF8")
            "sepia" -> Color.parseColor("#B45309")
            "editorial" -> Color.parseColor("#0F4C5C")
            else -> Color.parseColor("#2563EB")
        }
        val accentText = customAccent ?: defaultAccent
        val accentSolidBg = customAccent ?: when (themeKey) {
            "cyber", "high-contrast" -> Color.parseColor("#DC2626")
            "amoled", "forest" -> Color.parseColor("#059669")
            "midnight", "navy" -> Color.parseColor("#2563EB")
            "sepia" -> Color.parseColor("#B45309")
            "editorial" -> Color.parseColor("#0F4C5C")
            else -> Color.parseColor("#2563EB")
        }
        val releaseBoxBg = when (themeKey) {
            "cyber", "high-contrast" -> Color.parseColor("#141419")
            "amoled", "forest" -> Color.parseColor("#14161A")
            "midnight", "navy" -> Color.parseColor("#1B2742")
            "sepia" -> Color.parseColor("#EBE0C7")
            "editorial" -> Color.parseColor("#F3EFE8")
            else -> Color.parseColor("#F1F5F9")
        }

        val topBarLum = (0.299 * Color.red(topBarBg) + 0.587 * Color.green(topBarBg) + 0.114 * Color.blue(topBarBg)) / 255.0
        val isLightTopBar = topBarLum > 0.62
        val topBarInk = if (isLightTopBar) textPrimary else Color.WHITE

        @Suppress("DEPRECATION")
        run {
            window.statusBarColor = topBarBg
            window.navigationBarColor = bg
        }
        WindowInsetsControllerCompat(window, binding.settingsRoot).apply {
            isAppearanceLightStatusBars = isLightTopBar
            isAppearanceLightNavigationBars = !dark
        }

        binding.settingsRoot.setBackgroundColor(bg)
        binding.settingsTopBar.setBackgroundColor(topBarBg)
        binding.btnSettingsBack.setTextColor(topBarInk)
        binding.tvSettingsTopTitle.setTextColor(topBarInk)

        listOf(
            binding.cardAppearance,
            binding.cardStudyPrefs,
            binding.cardReadingPrefs,
            binding.cardOfflineAiModel,
            binding.cardFocusShield,
            binding.cardBackupStorage,
            binding.cardUpdates
        ).forEach { card ->
            card.setCardBackgroundColor(cardBg)
            card.strokeColor = cardStroke
        }

        listOf(
            binding.tvAppearanceHeading,
            binding.tvStudyHeading,
            binding.tvReadingPrefsHeading,
            binding.tvAiModelHeading,
            binding.tvFocusShieldHeading,
            binding.tvBackupHeading,
            binding.tvUpdatesHeading,
            binding.tvReleaseTitle
        ).forEach { it.setTextColor(textPrimary) }

        listOf(
            binding.tvTextScaleLbl,
            binding.tvStudentNameLbl,
            binding.tvStudyMediumLbl,
            binding.tvActiveSubjectsLbl,
            binding.tvEvaluatorLbl,
            binding.tvAiModelDesc,
            binding.tvFocusShieldDesc,
            binding.tvStorageUsage,
            binding.tvOtaBundleVersion,
            binding.tvOtaLastSynced,
            binding.tvOtaStatus,
            binding.tvUpdateStatus,
            binding.tvReleaseNotes,
            binding.tvDownloadProgress
        ).forEach { it.setTextColor(textSecondary) }

        binding.tvAiModelStatusBadge.setTextColor(accentText)
        binding.tvFocusShieldStatus.setTextColor(accentText)
        binding.tvInstalledVersion.setTextColor(accentText)
        binding.tvReleaseSize.setTextColor(accentText)
        binding.tvUpdateStatusBadge.setTextColor(accentText)
        binding.layoutVersionSummary.setCardBackgroundColor(releaseBoxBg)
        binding.layoutVersionSummary.strokeColor = cardStroke
        binding.layoutReleaseDetails.setCardBackgroundColor(releaseBoxBg)
        binding.layoutReleaseDetails.strokeColor = cardStroke

        listOf(
            binding.switchKeepScreenAwake,
            binding.switchHapticFeedback,
            binding.switchFloatingAiBubble,
            binding.switchFocusShieldMaster,
            binding.switchBlockInstaReels,
            binding.switchBlockYtShorts,
            binding.switchFocusShieldAutoTimer
        ).forEach { toggle ->
            toggle.setTextColor(textPrimary)
            toggle.thumbTintList = ColorStateList.valueOf(accentText)
            toggle.trackTintList = ColorStateList.valueOf(
                Color.argb(64, Color.red(accentText), Color.green(accentText), Color.blue(accentText))
            )
        }

        listOf(
            binding.btnSelectTheme,
            binding.btnSelectAccent,
            binding.btnEditStudentName,
            binding.btnSelectMedium,
            binding.btnSelectSubjects,
            binding.btnSelectEvaluator,
            binding.btnRestoreBackup,
            binding.btnClearPdfCache
        ).forEach { btn ->
            btn.backgroundTintList = ColorStateList.valueOf(releaseBoxBg)
            btn.setTextColor(textPrimary)
            btn.strokeColor = ColorStateList.valueOf(cardStroke)
        }

        styleSegmentedGroup(
            listOf(binding.btnScale90, binding.btnScale100, binding.btnScale112, binding.btnScale125),
            binding.scaleToggleGroup.checkedButtonId,
            releaseBoxBg,
            cardStroke,
            textPrimary,
            accentSolidBg,
            Color.WHITE
        )

        styleSegmentedGroup(
            listOf(binding.btnAiTierLite, binding.btnAiTierStandard),
            binding.aiTierToggleGroup.checkedButtonId,
            releaseBoxBg,
            cardStroke,
            textPrimary,
            accentSolidBg,
            Color.WHITE
        )

        binding.btnDownloadAiModel.backgroundTintList = ColorStateList.valueOf(accentSolidBg)
        binding.btnEnableFocusShieldAccessibility.backgroundTintList = ColorStateList.valueOf(accentSolidBg)
        binding.btnPinCountdownWidgetSettings.backgroundTintList = ColorStateList.valueOf(releaseBoxBg)
        binding.btnPinCountdownWidgetSettings.setTextColor(accentText)
        binding.btnPinCountdownWidgetSettings.strokeColor = ColorStateList.valueOf(accentText)
        binding.btnLaunchFloatingTutor.backgroundTintList = ColorStateList.valueOf(releaseBoxBg)
        binding.btnLaunchFloatingTutor.setTextColor(accentText)
        binding.btnLaunchFloatingTutor.strokeColor = ColorStateList.valueOf(accentText)
        binding.btnExportBackup.backgroundTintList = ColorStateList.valueOf(accentSolidBg)
        binding.btnResetAnalytics.backgroundTintList = ColorStateList.valueOf(releaseBoxBg)
        binding.btnRemoveAiModel.backgroundTintList = ColorStateList.valueOf(releaseBoxBg)
        binding.btnCheckUpdates.backgroundTintList = ColorStateList.valueOf(accentSolidBg)
        binding.btnCheckOtaUpdates.backgroundTintList = ColorStateList.valueOf(releaseBoxBg)
        binding.btnCheckOtaUpdates.setTextColor(accentText)
        binding.btnCheckOtaUpdates.strokeColor = ColorStateList.valueOf(accentText)
        binding.btnViewCrashLog.backgroundTintList = ColorStateList.valueOf(releaseBoxBg)
        binding.btnViewCrashLog.setTextColor(accentText)
        binding.btnViewCrashLog.strokeColor = ColorStateList.valueOf(accentText)
        FloatingAiTutorService.refreshThemeIfRunning(this)
    }

    private fun promptMasterOwnerPinAndOpenPanel() {
        val hasPin = SupabaseSyncManager.hasOwnerPinConfigured(this)
        val pad = (16 * resources.displayMetrics.density).toInt()
        val input = EditText(this).apply {
            inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_VARIATION_PASSWORD
            hint = if (hasPin) "Enter Master Owner PIN" else "Set new 4–12 digit Master Owner PIN"
            setPadding(pad, pad, pad, pad)
        }
        MaterialAlertDialogBuilder(this)
            .setTitle(if (hasPin) "👑 Master Owner Verification" else "👑 Setup Master Owner PIN")
            .setMessage(
                if (hasPin) "Enter your Master Owner PIN to open Live Mega Test & Moderation Controls."
                else "No Owner PIN is set yet. Choose a 4–12 digit PIN to protect Master Owner Controls on this device."
            )
            .setView(input)
            .setNegativeButton("Cancel", null)
            .setPositiveButton(if (hasPin) "Unlock" else "Save & Open") { _, _ ->
                val pin = input.text?.toString().orEmpty().trim()
                if (pin.length < 4) {
                    Toast.makeText(this, "PIN must be at least 4 digits.", Toast.LENGTH_SHORT).show()
                    return@setPositiveButton
                }
                if (!hasPin) {
                    SupabaseSyncManager.setLocalOwnerPin(this, pin)
                    showMasterOwnerControlPanel()
                } else if (SupabaseSyncManager.verifyOwnerPin(this, pin)) {
                    showMasterOwnerControlPanel()
                } else {
                    Toast.makeText(this, "Invalid Master Owner PIN.", Toast.LENGTH_SHORT).show()
                }
            }
            .show()
    }

    private fun showMasterOwnerControlPanel() {
        val dp = resources.displayMetrics.density
        val pad = (14 * dp).toInt()
        val scroll = android.widget.ScrollView(this)
        val root = android.widget.LinearLayout(this).apply {
            orientation = android.widget.LinearLayout.VERTICAL
            setPadding(pad, pad, pad, pad)
        }
        scroll.addView(root)

        fun addSectionTitle(title: String) {
            root.addView(android.widget.TextView(this).apply {
                text = title
                textSize = 14.5f
                setTypeface(null, android.graphics.Typeface.BOLD)
                setPadding(0, (12 * dp).toInt(), 0, (4 * dp).toInt())
            })
        }

        val statusLabel = android.widget.TextView(this).apply {
            text = if (SupabaseSyncManager.isConfigured(this@SettingsActivity)) {
                "🟢 Supabase Connected (${SupabaseSyncManager.resolveSupabaseUrl(this@SettingsActivity)})"
            } else {
                "🟡 Local Offline Mode (Configure Supabase URL & Anon Key below for all-Bihar sync)"
            }
            textSize = 11.5f
        }
        root.addView(statusLabel)

        // 1. Live Mega Test Launcher
        addSectionTitle("1. 🔴 Launch Simultaneous Live Mega Test")
        val subjects = subjectCatalog.map { it.first }
        val spMegaSubject = android.widget.Spinner(this).apply {
            adapter = android.widget.ArrayAdapter(this@SettingsActivity, android.R.layout.simple_spinner_dropdown_item, subjects)
        }
        root.addView(spMegaSubject)

        val patterns = listOf("70M BSEB Pattern (70 MCQs / 35 Cap)", "100M BSEB Pattern (100 MCQs / 50 Cap)", "Chapter Sprint (25 MCQs)")
        val spMegaPattern = android.widget.Spinner(this).apply {
            adapter = android.widget.ArrayAdapter(this@SettingsActivity, android.R.layout.simple_spinner_dropdown_item, patterns)
        }
        root.addView(spMegaPattern)

        val etMegaTitle = EditText(this).apply { hint = "Event Title (e.g., Sunday All-Bihar Mega Test)" }
        val etMegaChapters = EditText(this).apply { hint = "Chapters CSV (blank = Full Paper, e.g. 1,2,3)" }
        val etMegaDuration = EditText(this).apply {
            inputType = InputType.TYPE_CLASS_NUMBER
            hint = "Duration in minutes (default 60)"
            setText("60")
        }
        val etMegaWindowMins = EditText(this).apply {
            inputType = InputType.TYPE_CLASS_NUMBER
            hint = "Active window minutes from now (default 120)"
            setText("120")
        }
        root.addView(etMegaTitle)
        root.addView(etMegaChapters)
        root.addView(etMegaDuration)
        root.addView(etMegaWindowMins)

        val btnLaunchMega = MaterialButton(this).apply {
            text = "🚀 Launch Live Mega Test Now"
            isAllCaps = false
            setOnClickListener {
                val sid = subjects.getOrElse(spMegaSubject.selectedItemPosition) { "biology" }
                val patIdx = spMegaPattern.selectedItemPosition
                val pattern = when (patIdx) {
                    1 -> "100m"
                    2 -> "chapter_sprint"
                    else -> "70m"
                }
                val dur = etMegaDuration.text?.toString()?.toIntOrNull()?.coerceIn(10, 195) ?: 60
                val winMins = etMegaWindowMins.text?.toString()?.toIntOrNull()?.coerceIn(15, 1440) ?: 120
                val nowMs = System.currentTimeMillis()
                val fmt = java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", java.util.Locale.US).apply {
                    timeZone = java.util.TimeZone.getTimeZone("UTC")
                }
                val payload = org.json.JSONObject().apply {
                    put("title", etMegaTitle.text?.toString()?.trim().orEmpty().ifBlank { "BSEB All-Bihar Live Mega Test (${sid.uppercase()})" })
                    put("subject_id", sid)
                    put("pattern", pattern)
                    put("chapters_csv", etMegaChapters.text?.toString()?.trim().orEmpty())
                    put("duration_minutes", dur)
                    put("starts_at", fmt.format(java.util.Date(nowMs)))
                    put("ends_at", fmt.format(java.util.Date(nowMs + winMins * 60_000L)))
                }
                lifecycleScope.launch {
                    val res = SupabaseSyncManager.publishLiveMegaTest(this@SettingsActivity, payload)
                    Toast.makeText(
                        this@SettingsActivity,
                        if (res.isSuccess) "🔴 Live Mega Test launched!" else "Failed: ${res.exceptionOrNull()?.message}",
                        Toast.LENGTH_LONG
                    ).show()
                }
            }
        }
        val btnCloseMega = MaterialButton(this).apply {
            text = "⏹ End Active Live Mega Test"
            isAllCaps = false
            setOnClickListener {
                lifecycleScope.launch {
                    val res = SupabaseSyncManager.closeActiveLiveMegaTest(this@SettingsActivity)
                    Toast.makeText(
                        this@SettingsActivity,
                        if (res.isSuccess) "Live Mega Test closed." else "Failed: ${res.exceptionOrNull()?.message}",
                        Toast.LENGTH_SHORT
                    ).show()
                }
            }
        }
        root.addView(btnLaunchMega)
        root.addView(btnCloseMega)

        // 2. Schedule Modular / Subject Tests
        addSectionTitle("2. 📅 Schedule Modular / Subject Test")
        val etModTitle = EditText(this).apply { hint = "Modular Test Title (e.g., Electrostatics Unit Test)" }
        val spModSubject = android.widget.Spinner(this).apply {
            adapter = android.widget.ArrayAdapter(this@SettingsActivity, android.R.layout.simple_spinner_dropdown_item, subjects)
        }
        val etModChapters = EditText(this).apply { hint = "Chapters CSV (e.g., 1,2)" }
        val etModQCount = EditText(this).apply {
            inputType = InputType.TYPE_CLASS_NUMBER
            hint = "Question count (e.g., 35)"
            setText("35")
        }
        val etModDur = EditText(this).apply {
            inputType = InputType.TYPE_CLASS_NUMBER
            hint = "Duration minutes (e.g., 45)"
            setText("45")
        }
        root.addView(etModTitle)
        root.addView(spModSubject)
        root.addView(etModChapters)
        root.addView(etModQCount)
        root.addView(etModDur)

        val btnPublishMod = MaterialButton(this).apply {
            text = "📢 Publish Modular Test"
            isAllCaps = false
            setOnClickListener {
                val sid = subjects.getOrElse(spModSubject.selectedItemPosition) { "physics" }
                val payload = org.json.JSONObject().apply {
                    put("title", etModTitle.text?.toString()?.trim().orEmpty().ifBlank { "${sid.uppercase()} Modular Test" })
                    put("subject_id", sid)
                    put("chapters_csv", etModChapters.text?.toString()?.trim().orEmpty())
                    put("question_count", etModQCount.text?.toString()?.toIntOrNull()?.coerceIn(10, 100) ?: 35)
                    put("duration_minutes", etModDur.text?.toString()?.toIntOrNull()?.coerceIn(10, 195) ?: 45)
                }
                lifecycleScope.launch {
                    val res = SupabaseSyncManager.publishModularTest(this@SettingsActivity, payload)
                    Toast.makeText(
                        this@SettingsActivity,
                        if (res.isSuccess) "✓ Modular test published!" else "Failed: ${res.exceptionOrNull()?.message}",
                        Toast.LENGTH_LONG
                    ).show()
                }
            }
        }
        root.addView(btnPublishMod)

        // 3. Broadcast Notice & Leaderboard Moderation
        addSectionTitle("3. 📢 Broadcast Notice & 🛡️ Moderation")
        val etBcTitle = EditText(this).apply { hint = "Announcement Title (e.g., Mega Test Tonight 8 PM!)" }
        val etBcMsg = EditText(this).apply { hint = "Announcement Message" }
        val btnPushBc = MaterialButton(this).apply {
            text = "📢 Push Dashboard Announcement"
            isAllCaps = false
            setOnClickListener {
                val t = etBcTitle.text?.toString()?.trim().orEmpty()
                val m = etBcMsg.text?.toString()?.trim().orEmpty()
                if (t.isBlank() && m.isBlank()) return@setOnClickListener
                lifecycleScope.launch {
                    val res = SupabaseSyncManager.publishBroadcastNotice(this@SettingsActivity, t.ifBlank { "BSEB Topper Studio Notice" }, m, true)
                    Toast.makeText(
                        this@SettingsActivity,
                        if (res.isSuccess) "📢 Broadcast sent to all dashboards!" else "Failed: ${res.exceptionOrNull()?.message}",
                        Toast.LENGTH_SHORT
                    ).show()
                }
            }
        }
        val btnClearBc = MaterialButton(this).apply {
            text = "✕ Clear Broadcast Banner"
            isAllCaps = false
            setOnClickListener {
                lifecycleScope.launch {
                    SupabaseSyncManager.publishBroadcastNotice(this@SettingsActivity, "", "", false)
                    Toast.makeText(this@SettingsActivity, "Broadcast banner cleared.", Toast.LENGTH_SHORT).show()
                }
            }
        }
        val btnModerateLb = MaterialButton(this).apply {
            text = "🛡️ Moderate Leaderboard Entries"
            isAllCaps = false
            setOnClickListener { showLeaderboardModerationDialog() }
        }
        root.addView(etBcTitle)
        root.addView(etBcMsg)
        root.addView(btnPushBc)
        root.addView(btnClearBc)
        root.addView(btnModerateLb)

        // 4. Optional Supabase Configuration
        addSectionTitle("4. ⚙️ Supabase REST Config (Optional)")
        val etSupUrl = EditText(this).apply {
            hint = "https://your-project.supabase.co"
            setText(SupabaseSyncManager.resolveSupabaseUrl(this@SettingsActivity))
        }
        val etSupKey = EditText(this).apply {
            hint = "Supabase Anon Key"
            setText(SupabaseSyncManager.resolveSupabaseAnonKey(this@SettingsActivity))
        }
        val btnSaveSup = MaterialButton(this).apply {
            text = "Save Supabase Config"
            isAllCaps = false
            setOnClickListener {
                val u = SupabaseSyncManager.normalizeSupabaseBaseUrl(etSupUrl.text?.toString().orEmpty())
                val k = etSupKey.text?.toString()?.trim().orEmpty()
                if (u.isNotBlank() && !SupabaseSyncManager.isValidSupabaseHttpsUrl(u)) {
                    Toast.makeText(this@SettingsActivity, "URL must start with https://", Toast.LENGTH_SHORT).show()
                    return@setOnClickListener
                }
                etSupUrl.setText(u)
                AppPreferences.setSupabaseUrlOverride(this@SettingsActivity, u)
                AppPreferences.setSupabaseAnonKeyOverride(this@SettingsActivity, k)
                statusLabel.text = if (SupabaseSyncManager.isConfigured(this@SettingsActivity)) {
                    "🟢 Supabase Connected (${SupabaseSyncManager.resolveSupabaseUrl(this@SettingsActivity)})"
                } else {
                    "🟡 Local Offline Mode (Configure Supabase URL & Anon Key below for all-Bihar sync)"
                }
                Toast.makeText(this@SettingsActivity, "Supabase config saved.", Toast.LENGTH_SHORT).show()
            }
        }
        root.addView(etSupUrl)
        root.addView(etSupKey)
        root.addView(btnSaveSup)

        MaterialAlertDialogBuilder(this)
            .setTitle("👑 Master Owner Control Panel")
            .setView(scroll)
            .setPositiveButton("Done", null)
            .show()
    }

    private fun showLeaderboardModerationDialog() {
        lifecycleScope.launch {
            val lb = SupabaseSyncManager.fetchLeaderboard(this@SettingsActivity, scope = "all")
            val entries = lb.optJSONArray("entries") ?: org.json.JSONArray()
            if (entries.length() == 0) {
                Toast.makeText(this@SettingsActivity, "No leaderboard entries to moderate.", Toast.LENGTH_SHORT).show()
                return@launch
            }
            val labels = Array(minOf(entries.length(), 40)) { idx ->
                val item = entries.optJSONObject(idx)
                val rank = item?.optInt("rank", idx + 1) ?: (idx + 1)
                val name = item?.optString("student_name", "Student") ?: "Student"
                val dist = item?.optString("district", "") ?: ""
                val score = item?.optDouble("score", 0.0) ?: 0.0
                val acc = item?.optInt("accuracy_pct", 0) ?: 0
                "#$rank · $name ($dist) · ${score.toInt()}M · $acc% [Tap to Remove]"
            }
            MaterialAlertDialogBuilder(this@SettingsActivity)
                .setTitle("🛡️ Tap an Entry to Remove")
                .setItems(labels) { _, which ->
                    val entry = entries.optJSONObject(which) ?: return@setItems
                    val id = entry.optString("id")
                    lifecycleScope.launch {
                        SupabaseSyncManager.deleteLeaderboardEntry(this@SettingsActivity, id)
                        Toast.makeText(this@SettingsActivity, "Entry removed.", Toast.LENGTH_SHORT).show()
                    }
                }
                .setNegativeButton("Close", null)
                .show()
        }
    }
}
