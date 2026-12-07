package com.bseb.revisionnotes

import android.content.res.ColorStateList
import android.content.res.Configuration
import android.content.Intent
import android.content.ContentValues
import android.graphics.Color
import android.util.Log
import android.os.Bundle
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.view.View
import android.widget.AdapterView
import android.widget.ArrayAdapter
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.annotation.RequiresApi
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.lifecycle.lifecycleScope
import com.bseb.revisionnotes.databinding.ActivitySettingsBinding
import com.google.android.material.dialog.MaterialAlertDialogBuilder
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.coroutines.launch
import java.io.File
import java.io.InputStreamReader
import java.io.OutputStreamWriter

/**
 * Dedicated Settings screen for BSEB Notes Studio:
 * 1. Appearance & Theme Selector (Pure Pitch-Black AMOLED #000000, Crisp Pure White #FFFFFF, Follow System)
 * 2. Study & Test Preferences (Default Subject, Default Print Preset, Reset Analytics / Clear Cache)
 * 3. Manual-only GitHub Releases APK Updater (zero automatic popups on app launch)
 */
class SettingsActivity : AppCompatActivity() {

    private lateinit var binding: ActivitySettingsBinding
    private var latestRelease: GitHubReleaseInfo? = null
    private var pendingInstallApkFile: File? = null
    private var isUpdatingThemeUi: Boolean = false
    private var isBindingPreferenceSpinners: Boolean = true

    private val subjectOptionsHi = listOf(
        "biology" to "जीव विज्ञान (Biology)",
        "physics" to "भौतिकी (Physics)",
        "chemistry" to "रसायन विज्ञान (Chemistry)",
        "mathematics" to "गणित (Mathematics)",
        "hindi" to "हिंदी (Hindi)",
        "english" to "अंग्रेजी (English)",
        "urdu" to "اردو (Urdu)"
    )

    private val subjectOptionsEn = listOf(
        "biology" to "Biology (जीव विज्ञान)",
        "physics" to "Physics (भौतिकी)",
        "chemistry" to "Chemistry (रसायन विज्ञान)",
        "mathematics" to "Mathematics (गणित)",
        "hindi" to "Hindi (हिंदी)",
        "english" to "English",
        "urdu" to "Urdu (اردو)"
    )

    private fun currentSubjectOptions(): List<Pair<String, String>> {
        val base = if (AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH) subjectOptionsEn else subjectOptionsHi
        return base.filter { AppPreferences.isSubjectEnabled(this, it.first) }
    }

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
                            "Please allow 'Install unknown apps' for BSEB Notes Studio to complete the update.",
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
                        InputStreamReader(input, Charsets.UTF_8).readText()
                    } ?: throw IllegalStateException("Could not read the selected backup.")
                }
                withContext(Dispatchers.IO) {
                    AppPreferences.restoreBackupJson(this@SettingsActivity, raw)
                }
                AppPreferences.applyNightMode(AppPreferences.getThemeMode(this@SettingsActivity))
                applyCurrentThemePalette()
                refreshPreferenceControls()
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
        setupPdfPreferences()
        setupReadingPreferences()
        setupBackupStorageCard()
        setupGitHubUpdaterCard()
        runUiSafely("Apply settings localization") { applyMediumLocalization() }
        runUiSafely("Apply settings theme") { applyCurrentThemePalette() }
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        runUiSafely("Refresh settings theme") { applyCurrentThemePalette() }
    }

    private fun setupAppearanceCard() {
        isUpdatingThemeUi = true
        when (AppPreferences.getThemeMode(this)) {
            AppThemeMode.AMOLED_DARK -> binding.rbThemeAmoled.isChecked = true
            AppThemeMode.LIGHT -> binding.rbThemeLight.isChecked = true
            AppThemeMode.SYSTEM -> binding.rbThemeSystem.isChecked = true
        }
        isUpdatingThemeUi = false

        binding.radioGroupTheme.setOnCheckedChangeListener { _, checkedId ->
            if (isUpdatingThemeUi) return@setOnCheckedChangeListener
            runUiSafely("Change app theme") {
                val chosen = when (checkedId) {
                    R.id.rbThemeAmoled -> AppThemeMode.AMOLED_DARK
                    R.id.rbThemeSystem -> AppThemeMode.SYSTEM
                    else -> AppThemeMode.LIGHT
                }
                AppPreferences.setThemeMode(this, chosen)
                applyCurrentThemePalette()
            }
        }
    }

    private fun setupStudyPreferencesCard() {
        refreshSubjectSpinner()

        binding.spinnerDefaultSubject.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) {
                val selectedId = currentSubjectOptions().getOrNull(position)?.first ?: return
                AppPreferences.setDefaultSubjectId(this@SettingsActivity, selectedId)
            }

            override fun onNothingSelected(parent: AdapterView<*>?) = Unit
        }

        val savedMedium = AppPreferences.getStudyMedium(this)
        binding.studyMediumToggleGroup.check(
            if (savedMedium == StudyMedium.ENGLISH) R.id.btnMediumEnglish else R.id.btnMediumHindi
        )
        binding.studyMediumToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked) return@addOnButtonCheckedListener
            runUiSafely("Change study medium") {
                val nextMedium = if (checkedId == R.id.btnMediumEnglish) StudyMedium.ENGLISH else StudyMedium.HINDI
                AppPreferences.setStudyMedium(this, nextMedium)
                applyMediumLocalization()
            }
        }

        val savedLangSubject = AppPreferences.getActiveLanguageSubject(this)
        binding.activeLangSubjectToggleGroup.check(
            if (savedLangSubject == ActiveLanguageSubject.URDU) R.id.btnLangUrdu else R.id.btnLangHindi
        )
        binding.activeLangSubjectToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked) return@addOnButtonCheckedListener
            runUiSafely("Change language subject") {
                val nextLang = if (checkedId == R.id.btnLangUrdu) ActiveLanguageSubject.URDU else ActiveLanguageSubject.HINDI
                AppPreferences.setActiveLanguageSubject(this, nextLang)
                refreshSubjectSpinner()
                val label = if (nextLang == ActiveLanguageSubject.URDU) "اردو (Urdu)" else "हिंदी (Hindi)"
                Toast.makeText(this, "Active language subject: $label", Toast.LENGTH_SHORT).show()
            }
        }

        val savedPreset = AppPreferences.getDefaultPrintPreset(this)
        binding.defaultPresetToggleGroup.check(
            when (savedPreset) {
                DefaultPrintPreset.POCKET -> R.id.btnDefaultPresetPocket
                DefaultPrintPreset.LARGE -> R.id.btnDefaultPresetLarge
                DefaultPrintPreset.EXAM -> R.id.btnDefaultPresetExam
            }
        )

        binding.defaultPresetToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked) return@addOnButtonCheckedListener
            runUiSafely("Change default print preset") {
                val preset = when (checkedId) {
                    R.id.btnDefaultPresetPocket -> DefaultPrintPreset.POCKET
                    R.id.btnDefaultPresetLarge -> DefaultPrintPreset.LARGE
                    else -> DefaultPrintPreset.EXAM
                }
                AppPreferences.setDefaultPrintPreset(this, preset)
            }
        }

        binding.btnResetAnalytics.setOnClickListener {
            runUiSafely("Reset analytics") {
                MaterialAlertDialogBuilder(this)
                    .setTitle("Reset Analytics & Cache?")
                    .setMessage("This will clear your test history, streak, chapter mastery stats, and downloaded temporary cache. Your offline notes & model papers stay intact.")
                    .setNegativeButton("Cancel", null)
                    .setPositiveButton("Reset") { _, _ ->
                        lifecycleScope.launch {
                            try {
                                AppPreferences.resetTestAnalytics(this@SettingsActivity)
                                withContext(Dispatchers.IO) { clearOfflineCaches() }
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
    }

    private fun setupPdfPreferences() {
        binding.etPdfFooterLabel.setText(AppPreferences.getPdfFooterLabel(this))
        binding.btnSavePdfFooter.setOnClickListener {
            runUiSafely("Save PDF footer label") {
                AppPreferences.setPdfFooterLabel(this, binding.etPdfFooterLabel.text?.toString().orEmpty())
                Toast.makeText(this, "PDF footer label saved.", Toast.LENGTH_SHORT).show()
            }
        }

        binding.switchDefaultRuler.isChecked = AppPreferences.isDefaultPhysicalRulerEnabled(this)
        binding.switchDefaultRuler.setOnCheckedChangeListener { _, checked ->
            AppPreferences.setDefaultPhysicalRulerEnabled(this, checked)
        }

        val orientations = listOf("Portrait", "Landscape")
        binding.spinnerPdfOrientation.adapter = spinnerAdapter(orientations)
        binding.spinnerPdfOrientation.setSelection(
            if (AppPreferences.getDefaultPdfOrientation(this) == PageOrientation.LANDSCAPE) 1 else 0,
            false
        )
        binding.spinnerPdfOrientation.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) {
                if (!isBindingPreferenceSpinners) {
                    AppPreferences.setDefaultPdfOrientation(
                        this@SettingsActivity,
                        if (position == 1) PageOrientation.LANDSCAPE else PageOrientation.PORTRAIT
                    )
                }
            }
            override fun onNothingSelected(parent: AdapterView<*>?) = Unit
        }

        binding.spinnerPdfColumns.adapter = spinnerAdapter(listOf("1 Column", "2 Columns", "3 Columns"))
        binding.spinnerPdfColumns.setSelection(AppPreferences.getDefaultPdfColumns(this) - 1, false)
        binding.spinnerPdfColumns.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) {
                if (!isBindingPreferenceSpinners) AppPreferences.setDefaultPdfColumns(this@SettingsActivity, position + 1)
            }
            override fun onNothingSelected(parent: AdapterView<*>?) = Unit
        }
        isBindingPreferenceSpinners = false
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

        binding.spinnerPracticeMode.adapter = spinnerAdapter(
            listOf("Timed Exam Simulation", "Instant Feedback Practice")
        )
        binding.spinnerPracticeMode.setSelection(
            if (AppPreferences.getDefaultPracticeMode(this) == "instant") 1 else 0,
            false
        )
        binding.spinnerPracticeMode.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) {
                AppPreferences.setDefaultPracticeMode(this@SettingsActivity, if (position == 1) "instant" else "timed")
            }
            override fun onNothingSelected(parent: AdapterView<*>?) = Unit
        }
    }

    private fun spinnerAdapter(labels: List<String>) =
        ArrayAdapter(this, android.R.layout.simple_spinner_item, labels).apply {
            setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)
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
        binding.etPdfFooterLabel.setText(AppPreferences.getPdfFooterLabel(this))
        binding.switchDefaultRuler.isChecked = AppPreferences.isDefaultPhysicalRulerEnabled(this)
        binding.switchKeepScreenAwake.isChecked = AppPreferences.isKeepScreenAwakeEnabled(this)
        binding.switchHapticFeedback.isChecked = AppPreferences.isHapticFeedbackEnabled(this)
        binding.spinnerPdfOrientation.setSelection(
            if (AppPreferences.getDefaultPdfOrientation(this) == PageOrientation.LANDSCAPE) 1 else 0
        )
        binding.spinnerPdfColumns.setSelection(AppPreferences.getDefaultPdfColumns(this) - 1)
        binding.spinnerPracticeMode.setSelection(
            if (AppPreferences.getDefaultPracticeMode(this) == "instant") 1 else 0
        )
        binding.studyMediumToggleGroup.check(
            if (AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH) R.id.btnMediumEnglish else R.id.btnMediumHindi
        )
        binding.activeLangSubjectToggleGroup.check(
            if (AppPreferences.getActiveLanguageSubject(this) == ActiveLanguageSubject.URDU) R.id.btnLangUrdu else R.id.btnLangHindi
        )
        refreshSubjectSpinner()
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
        if (ms <= 0L) return "Last OTA Sync: Never (Using Bundled Offline Assets)"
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

    private fun refreshSubjectSpinner() {
        val opts = currentSubjectOptions()
        val adapter = ArrayAdapter(this, android.R.layout.simple_spinner_item, opts.map { it.second }).apply {
            setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)
        }
        binding.spinnerDefaultSubject.adapter = adapter
        val savedSubject = AppPreferences.getDefaultSubjectId(this)
        val initialIdx = opts.indexOfFirst { it.first == savedSubject }.coerceAtLeast(0)
        binding.spinnerDefaultSubject.setSelection(initialIdx, false)
    }

    private fun applyMediumLocalization() {
        val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
        binding.tvSettingsTopTitle.text = if (isEn) "Settings" else "सेटिंग्स (Settings)"
        binding.tvAppearanceHeading.text = if (isEn) "Appearance & Theme" else "थीम और दिखावट (Appearance)"
        binding.tvStudyHeading.text = if (isEn) "Study & Medium Preferences" else "अध्ययन और माध्यम (Study Preferences)"
        binding.tvDefaultSubjectLbl.text = if (isEn) "Default Subject on Startup" else "ऐप खुलने पर डिफ़ॉल्ट विषय"
        binding.tvStudyMediumLbl.text = if (isEn) {
            "Interface & Science/Maths Medium"
        } else {
            "ऐप भाषा व विज्ञान/गणित माध्यम"
        }
        binding.tvActiveLangSubjectLbl.text = if (isEn) {
            "Language Subject (Hindi / Urdu — Choose One)"
        } else {
            "भाषा विषय चुनें (हिंदी या उर्दू — कोई एक)"
        }
        binding.tvActiveLangSubjectHint.text = if (isEn) {
            "Only the active language appears in Notes, Dashboard, Flashcards & Mock Tests alongside English."
        } else {
            "चयनित भाषा विषय ही नोट्स, डैशबोर्ड, फ्लैशकार्ड और मॉक टेस्ट में दिखेगा।"
        }
        binding.tvDefaultPresetLbl.text = if (isEn) "Default A4 Print Preset" else "डिफ़ॉल्ट A4 प्रिंट प्रीसेट"
        binding.tvPdfPrefsHeading.text = if (isEn) "PDF & Export Preferences" else "PDF और एक्सपोर्ट सेटिंग्स"
        binding.tvReadingPrefsHeading.text = if (isEn) "Reading & Exam Experience" else "पठन और परीक्षा अनुभव"
        binding.tvBackupHeading.text = if (isEn) "Backup, Restore & Storage" else "बैकअप, रिस्टोर और स्टोरेज"
        binding.tvUpdatesHeading.text = if (isEn) "Share App & Updates (GitHub)" else "ऐप शेयर करें और अपडेट (GitHub)"
        binding.btnShareAppApk.text = if (isEn) "📤 Share App (APK)" else "📤 ऐप शेयर करें (APK)"
        refreshSubjectSpinner()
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
        binding.btnCheckOtaUpdates.text = "Syncing OTA Bundle..."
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
                    binding.tvOtaStatus.text = "OTA sync failed. Please try again."
                }
            } finally {
                if (!isFinishing && !isDestroyed) {
                    binding.btnCheckOtaUpdates.isEnabled = true
                    binding.btnCheckOtaUpdates.text = "Check & Apply OTA Update"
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
        binding.btnCheckUpdates.text = "Checking GitHub Releases..."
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
                        binding.tvUpdateStatus.text =
                            "You are up to date! Installed v${result.currentVersion} matches latest GitHub release (${result.latestTag})."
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
                    binding.btnCheckUpdates.isEnabled = true
                    binding.btnCheckUpdates.text = getString(R.string.btn_check_github_updates)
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
                    binding.progressDownload.progress = 100
                    binding.tvDownloadProgress.text = "Download complete. Opening Android installer..."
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

    private fun applyCurrentThemePalette() {
        val dark = AppPreferences.isDarkThemeActive(this)

        val bg = if (dark) Color.BLACK else ContextCompat.getColor(this, R.color.surface_light_alt)
        val cardBg = if (dark) Color.parseColor("#0B0C0E") else Color.WHITE
        val cardStroke = if (dark) Color.parseColor("#222222") else ContextCompat.getColor(this, R.color.border_light)
        val topBarBg = if (dark) Color.BLACK else ContextCompat.getColor(this, R.color.brand_topbar)
        val textPrimary = if (dark) Color.WHITE else ContextCompat.getColor(this, R.color.text_primary_light)
        val textSecondary = if (dark) Color.parseColor("#9CA3AF") else ContextCompat.getColor(this, R.color.text_secondary_light)
        val accentText = if (dark) Color.parseColor("#5EEAD4") else ContextCompat.getColor(this, R.color.brand_topbar)
        val releaseBoxBg = if (dark) Color.parseColor("#111315") else Color.parseColor("#F4F9FA")

        WindowInsetsControllerCompat(window, binding.settingsRoot).apply {
            isAppearanceLightStatusBars = false
            isAppearanceLightNavigationBars = !dark
        }

        binding.settingsRoot.setBackgroundColor(bg)
        binding.settingsTopBar.setBackgroundColor(topBarBg)

        listOf(
            binding.cardAppearance,
            binding.cardStudyPrefs,
            binding.cardPdfPrefs,
            binding.cardReadingPrefs,
            binding.cardBackupStorage,
            binding.cardUpdates
        ).forEach { card ->
            card.setCardBackgroundColor(cardBg)
            card.strokeColor = cardStroke
        }

        listOf(
            binding.tvAppearanceHeading,
            binding.tvStudyHeading,
            binding.tvPdfPrefsHeading,
            binding.tvReadingPrefsHeading,
            binding.tvBackupHeading,
            binding.tvUpdatesHeading,
            binding.tvReleaseTitle
        ).forEach { it.setTextColor(textPrimary) }

        listOf(
            binding.tvAppearanceSub,
            binding.tvDefaultSubjectLbl,
            binding.tvStudyMediumLbl,
            binding.tvActiveLangSubjectLbl,
            binding.tvActiveLangSubjectHint,
            binding.tvDefaultPresetLbl,
            binding.tvDefaultOrientationLabel,
            binding.tvDefaultColumnsLabel,
            binding.tvPracticeModeLabel,
            binding.tvStorageUsage,
            binding.tvOtaBundleVersion,
            binding.tvOtaLastSynced,
            binding.tvOtaStatus,
            binding.tvUpdatesPolicy,
            binding.tvUpdateStatus,
            binding.tvReleaseNotes,
            binding.tvDownloadProgress
        ).forEach { it.setTextColor(textSecondary) }

        binding.tvInstalledVersion.setTextColor(accentText)
        binding.tvReleaseSize.setTextColor(accentText)
        binding.layoutReleaseDetails.setBackgroundColor(releaseBoxBg)
        binding.etPdfFooterLabel.setTextColor(textPrimary)
        binding.etPdfFooterLabel.setHintTextColor(textSecondary)
        listOf(
            binding.switchDefaultRuler,
            binding.switchKeepScreenAwake,
            binding.switchHapticFeedback
        ).forEach { toggle ->
            toggle.setTextColor(textPrimary)
            toggle.thumbTintList = ColorStateList.valueOf(accentText)
            toggle.trackTintList = ColorStateList.valueOf(if (dark) Color.parseColor("#335EEAD4") else Color.parseColor("#330F4C5C"))
        }

        listOf(binding.rbThemeAmoled, binding.rbThemeLight, binding.rbThemeSystem).forEach { rb ->
            rb.setTextColor(textPrimary)
            rb.buttonTintList = ColorStateList.valueOf(accentText)
        }

        listOf(
            binding.btnMediumHindi,
            binding.btnMediumEnglish,
            binding.btnLangHindi,
            binding.btnLangUrdu,
            binding.btnDefaultPresetPocket,
            binding.btnDefaultPresetExam,
            binding.btnDefaultPresetLarge
        ).forEach { btn ->
            btn.setTextColor(textPrimary)
            btn.strokeColor = ColorStateList.valueOf(cardStroke)
        }
        binding.btnCheckOtaUpdates.setTextColor(accentText)
        binding.btnCheckOtaUpdates.strokeColor = ColorStateList.valueOf(accentText)
        binding.btnViewCrashLog.setTextColor(accentText)
        binding.btnViewCrashLog.strokeColor = ColorStateList.valueOf(cardStroke)
    }
}
