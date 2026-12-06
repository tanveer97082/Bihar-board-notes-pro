package com.bseb.revisionnotes

import android.content.res.ColorStateList
import android.content.res.Configuration
import android.content.Intent
import android.graphics.Color
import android.util.Log
import android.os.Bundle
import android.view.View
import android.widget.AdapterView
import android.widget.ArrayAdapter
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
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
 * 2. Study, print, and live-test defaults with progress backup and storage controls
 * 3. Manual-only GitHub Releases APK Updater (zero automatic popups on app launch)
 */
class SettingsActivity : AppCompatActivity() {

    private lateinit var binding: ActivitySettingsBinding
    private var latestRelease: GitHubReleaseInfo? = null
    private var pendingInstallApkFile: File? = null
    private var isUpdatingThemeUi: Boolean = false
    private var isBindingPreferenceSpinners: Boolean = true

    private val subjectOptions = listOf(
        "biology" to "जीव विज्ञान (Biology)",
        "physics" to "भौतिकी (Physics)",
        "chemistry" to "रसायन विज्ञान (Chemistry)",
        "mathematics" to "गणित (Mathematics)",
        "english" to "अंग्रेजी (English)",
        "urdu" to "اردو (Urdu)"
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
        SystemBarInsets.apply(window, binding.settingsRoot, binding.settingsTopBar, binding.settingsContent, includeIme = true)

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
        val labels = listOf("Remember Last Opened") + subjectOptions.map { it.second }
        val adapter = ArrayAdapter(this, android.R.layout.simple_spinner_item, labels).apply {
            setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)
        }

        binding.spinnerDefaultSubject.adapter = adapter

        val savedSubject = AppPreferences.getDefaultSubjectId(this)
        val initialIdx = if (AppPreferences.isRememberLastSubjectEnabled(this)) 0 else
            subjectOptions.indexOfFirst { it.first == savedSubject }.coerceAtLeast(0) + 1
        binding.spinnerDefaultSubject.setSelection(initialIdx, false)

        binding.spinnerDefaultSubject.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) {
                if (position == 0) {
                    AppPreferences.setRememberLastSubjectEnabled(this@SettingsActivity, true)
                } else {
                    val selectedId = subjectOptions.getOrNull(position - 1)?.first ?: return
                    AppPreferences.setDefaultSubjectId(this@SettingsActivity, selectedId)
                }
            }

            override fun onNothingSelected(parent: AdapterView<*>?) = Unit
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
                    .setTitle("Reset Test Progress & Bookmarks?")
                    .setMessage("This clears test history, streaks, chapter mastery, and saved bookmarks. Offline notes, model papers, and custom photos remain intact.")
                    .setNegativeButton("Cancel", null)
                    .setPositiveButton("Reset") { _, _ ->
                        lifecycleScope.launch {
                            try {
                                AppPreferences.resetTestProgressAndBookmarks(this@SettingsActivity)
                                updateStorageUsage()
                                if (!isFinishing && !isDestroyed) {
                                    Toast.makeText(this@SettingsActivity, "Test progress and bookmarks cleared.", Toast.LENGTH_SHORT).show()
                                }
                            } catch (ex: kotlinx.coroutines.CancellationException) {
                                throw ex
                            } catch (ex: Exception) {
                                Log.e("SettingsActivity", "Could not reset test progress and bookmarks", ex)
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

        binding.etStudentName.setText(AppPreferences.getStudentName(this))
        binding.etSchoolName.setText(AppPreferences.getSchoolName(this))
        binding.etTargetExamYear.setText(AppPreferences.getTargetExamYear(this))
        binding.switchStudentHeader.isChecked = AppPreferences.isStudentHeaderEnabled(this)
        binding.switchStudentHeader.setOnCheckedChangeListener { _, checked ->
        AppPreferences.setStudentHeaderEnabled(this, checked)
        }
        binding.btnSaveStudentHeader.setOnClickListener {
            runUiSafely("Save student print header") {
                AppPreferences.setStudentName(this, binding.etStudentName.text?.toString().orEmpty())
                AppPreferences.setSchoolName(this, binding.etSchoolName.text?.toString().orEmpty())
                AppPreferences.setTargetExamYear(this, binding.etTargetExamYear.text?.toString().orEmpty())
                Toast.makeText(this, "Student / exam header saved.", Toast.LENGTH_SHORT).show()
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

        binding.spinnerDefaultInkMode.adapter = spinnerAdapter(
            listOf("Full Color", "Eco-Color", "Pure B&W")
        )
        binding.spinnerDefaultInkMode.setSelection(
            when (AppPreferences.getDefaultInkMode(this)) {
                InkMode.FULL_COLOR -> 0
                InkMode.ECO_COLOR -> 1
                InkMode.PURE_BW -> 2
            },
            false
        )
        binding.spinnerDefaultInkMode.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) {
                if (!isBindingPreferenceSpinners) {
                    AppPreferences.setDefaultInkMode(
                        this@SettingsActivity,
                        when (position) {
                            0 -> InkMode.FULL_COLOR
                            2 -> InkMode.PURE_BW
                            else -> InkMode.ECO_COLOR
                        }
                    )
                }
            }
            override fun onNothingSelected(parent: AdapterView<*>?) = Unit
        }

        val fontSizes = listOf(10f, 11f, 11.5f, 12f, 13f, 14f)
        binding.spinnerDefaultFontSize.adapter = spinnerAdapter(fontSizes.map { "${it} px" })
        binding.spinnerDefaultFontSize.setSelection(
            fontSizes.indices.minByOrNull { kotlin.math.abs(fontSizes[it] - AppPreferences.getDefaultFontSize(this)) } ?: 2,
            false
        )
        binding.spinnerDefaultFontSize.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) {
                if (!isBindingPreferenceSpinners) {
                    AppPreferences.setDefaultFontSize(this@SettingsActivity, fontSizes.getOrElse(position) { 11.5f })
                }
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

        val timers = listOf(15, 30, 45, 0)
        binding.spinnerDefaultTestTimer.adapter = spinnerAdapter(listOf("15 minutes", "30 minutes", "45 minutes", "No Timer"))
        binding.spinnerDefaultTestTimer.setSelection(timers.indexOf(AppPreferences.getDefaultTestTimerMinutes(this)).coerceAtLeast(0), false)
        binding.spinnerDefaultTestTimer.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) {
                AppPreferences.setDefaultTestTimerMinutes(this@SettingsActivity, timers.getOrElse(position) { 45 })
            }
            override fun onNothingSelected(parent: AdapterView<*>?) = Unit
        }
        binding.switchAutoShowExplanation.isChecked = AppPreferences.isAutoShowExplanationEnabled(this)
        binding.switchAutoShowExplanation.setOnCheckedChangeListener { _, checked ->
            AppPreferences.setAutoShowExplanationEnabled(this, checked)
        }
    }

    private fun spinnerAdapter(labels: List<String>) =
        ArrayAdapter(this, android.R.layout.simple_spinner_item, labels).apply {
            setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)
        }

    private fun setupBackupStorageCard() {
        binding.btnExportBackup.setOnClickListener {
            runUiSafely("Export progress backup") {
                backupExportLauncher.launch("BSEB_Notes_Backup.json")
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
        binding.btnResetCustomPhotos.setOnClickListener {
            runUiSafely("Reset custom attached photos") {
                MaterialAlertDialogBuilder(this)
                    .setTitle("Reset Custom Attached Photos?")
                    .setMessage("All custom diagram photos will be removed and the original SVG diagrams restored.")
                    .setNegativeButton("Cancel", null)
                    .setPositiveButton("Reset Photos") { _, _ ->
                        lifecycleScope.launch {
                            try {
                                val deletedBytes = withContext(Dispatchers.IO) {
                                    val photos = File(filesDir, "custom_photos")
                                    val size = directorySize(photos)
                                    if (photos.exists() && !photos.deleteRecursively()) {
                                        throw IllegalStateException("Could not remove custom photos.")
                                    }
                                    size
                                }
                                AppPreferences.requestCustomPhotoReset(this@SettingsActivity)
                                updateStorageUsage()
                                Toast.makeText(
                                    this@SettingsActivity,
                                    "Custom photos reset (${formatStorageSize(deletedBytes)} removed).",
                                    Toast.LENGTH_LONG
                                ).show()
                            } catch (ex: Exception) {
                                Log.e("SettingsActivity", "Could not reset custom photos", ex)
                                Toast.makeText(this@SettingsActivity, "Custom photos could not be reset.", Toast.LENGTH_LONG).show()
                            }
                        }
                    }
                    .show()
            }
        }
        updateStorageUsage()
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
        binding.switchStudentHeader.isChecked = AppPreferences.isStudentHeaderEnabled(this)
        binding.switchAutoShowExplanation.isChecked = AppPreferences.isAutoShowExplanationEnabled(this)
        binding.etStudentName.setText(AppPreferences.getStudentName(this))
        binding.etSchoolName.setText(AppPreferences.getSchoolName(this))
        binding.etTargetExamYear.setText(AppPreferences.getTargetExamYear(this))
        binding.spinnerPdfOrientation.setSelection(
            if (AppPreferences.getDefaultPdfOrientation(this) == PageOrientation.LANDSCAPE) 1 else 0
        )
        binding.spinnerPdfColumns.setSelection(AppPreferences.getDefaultPdfColumns(this) - 1)
        binding.spinnerPracticeMode.setSelection(
            if (AppPreferences.getDefaultPracticeMode(this) == "instant") 1 else 0
        )
        binding.spinnerDefaultSubject.setSelection(
            if (AppPreferences.isRememberLastSubjectEnabled(this)) 0 else
                (subjectOptions.indexOfFirst { it.first == AppPreferences.getDefaultSubjectId(this) }.coerceAtLeast(0) + 1)
        )
        binding.spinnerDefaultInkMode.setSelection(
            when (AppPreferences.getDefaultInkMode(this)) {
                InkMode.FULL_COLOR -> 0
                InkMode.ECO_COLOR -> 1
                InkMode.PURE_BW -> 2
            }
        )
        val fontSizes = listOf(10f, 11f, 11.5f, 12f, 13f, 14f)
        binding.spinnerDefaultFontSize.setSelection(
            fontSizes.indices.minByOrNull { kotlin.math.abs(fontSizes[it] - AppPreferences.getDefaultFontSize(this)) } ?: 2
        )
        binding.spinnerDefaultTestTimer.setSelection(listOf(15, 30, 45, 0).indexOf(AppPreferences.getDefaultTestTimerMinutes(this)).coerceAtLeast(0))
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
                val cacheBytes = directorySize(File(cacheDir, "pdf"))
                val customPhotos = File(filesDir, "custom_photos")
                val progressBytes = AppPreferences.getAnalyticsJson(this@SettingsActivity).toByteArray(Charsets.UTF_8).size.toLong()
                val bookmarkBytes = AppPreferences.getBookmarksJson(this@SettingsActivity).toByteArray(Charsets.UTF_8).size.toLong()
                Triple(cacheBytes, directorySize(customPhotos), progressBytes + bookmarkBytes)
            }
            if (!isFinishing && !isDestroyed) {
                binding.tvStorageUsage.text =
                    "Temp PDF cache: ${formatStorageSize(usage.first)} · Custom photos: ${formatStorageSize(usage.second)} · Progress & bookmarks: ${formatStorageSize(usage.third)}"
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


    private fun setupGitHubUpdaterCard() {
        binding.tvInstalledVersion.text = "v${BuildConfig.VERSION_NAME} (Build ${BuildConfig.VERSION_CODE})"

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
            binding.tvDefaultSubjectHelp,
            binding.tvDefaultPresetLbl,
            binding.tvDefaultOrientationLabel,
            binding.tvDefaultColumnsLabel,
            binding.tvPracticeModeLabel,
            binding.tvStorageUsage,
            binding.tvUpdatesPolicy,
            binding.tvUpdateStatus,
            binding.tvReleaseNotes,
            binding.tvDownloadProgress
        ).forEach { it.setTextColor(textSecondary) }

        binding.tvInstalledVersion.setTextColor(accentText)
        binding.tvOfflineSyllabusStatus.setTextColor(textSecondary)
        binding.tvReleaseSize.setTextColor(accentText)
        binding.layoutReleaseDetails.setBackgroundColor(releaseBoxBg)
        listOf(
            binding.etPdfFooterLabel,
            binding.etStudentName,
            binding.etSchoolName,
            binding.etTargetExamYear
        ).forEach { editText ->
            editText.setTextColor(textPrimary)
            editText.setHintTextColor(textSecondary)
        }
        listOf(
            binding.switchDefaultRuler,
            binding.switchKeepScreenAwake,
            binding.switchHapticFeedback,
            binding.switchStudentHeader,
            binding.switchAutoShowExplanation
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
            binding.btnDefaultPresetPocket,
            binding.btnDefaultPresetExam,
            binding.btnDefaultPresetLarge,
            binding.btnSavePdfFooter,
            binding.btnSaveStudentHeader,
            binding.btnClearPdfCache,
            binding.btnResetCustomPhotos,
            binding.btnRestoreBackup
        ).forEach { btn ->
            btn.setTextColor(textPrimary)
            btn.strokeColor = ColorStateList.valueOf(cardStroke)
        }
        binding.btnViewCrashLog.setTextColor(accentText)
        binding.btnViewCrashLog.strokeColor = ColorStateList.valueOf(cardStroke)
    }
}
