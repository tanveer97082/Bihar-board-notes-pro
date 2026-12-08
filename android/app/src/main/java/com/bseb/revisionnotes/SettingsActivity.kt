package com.bseb.revisionnotes

import android.content.ContentValues
import android.content.Intent
import android.content.res.ColorStateList
import android.content.res.Configuration
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.util.Log
import android.view.View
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
import java.io.InputStreamReader
import java.io.OutputStreamWriter

/**
 * Dedicated Settings screen for Bihar Board Notes Pro:
 * 1. Appearance & Theme (3-segment pill: AMOLED Black, Pure White, System)
 * 2. Study Medium (Hindi / English) & Mutually Exclusive Language Subject (Hindi / Urdu)
 * 3. Reading & Exam Experience + Backup/Restore
 * 4. App Share (APK), Silent OTA Update & GitHub Releases Updater
 */
class SettingsActivity : AppCompatActivity() {

    private lateinit var binding: ActivitySettingsBinding
    private var latestRelease: GitHubReleaseInfo? = null
    private var pendingInstallApkFile: File? = null
    private var isUpdatingToggleUi: Boolean = false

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
        isUpdatingToggleUi = true
        binding.themePillToggleGroup.check(
            when (AppPreferences.getThemeMode(this)) {
                AppThemeMode.AMOLED_DARK -> R.id.btnThemeAmoled
                AppThemeMode.SYSTEM -> R.id.btnThemeSystem
                AppThemeMode.LIGHT -> R.id.btnThemeLight
            }
        )
        isUpdatingToggleUi = false

        binding.themePillToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked || isUpdatingToggleUi) return@addOnButtonCheckedListener
            runUiSafely("Change app theme") {
                val chosen = when (checkedId) {
                    R.id.btnThemeAmoled -> AppThemeMode.AMOLED_DARK
                    R.id.btnThemeSystem -> AppThemeMode.SYSTEM
                    else -> AppThemeMode.LIGHT
                }
                AppPreferences.setThemeMode(this, chosen)
                applyCurrentThemePalette()
            }
        }
    }

    private fun setupStudyPreferencesCard() {
        isUpdatingToggleUi = true
        val savedMedium = AppPreferences.getStudyMedium(this)
        binding.studyMediumToggleGroup.check(
            if (savedMedium == StudyMedium.ENGLISH) R.id.btnMediumEnglish else R.id.btnMediumHindi
        )
        val savedLangSubject = AppPreferences.getActiveLanguageSubject(this)
        binding.activeLangSubjectToggleGroup.check(
            if (savedLangSubject == ActiveLanguageSubject.URDU) R.id.btnLangUrdu else R.id.btnLangHindi
        )
        isUpdatingToggleUi = false

        binding.studyMediumToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked || isUpdatingToggleUi) return@addOnButtonCheckedListener
            runUiSafely("Change study medium") {
                val nextMedium = if (checkedId == R.id.btnMediumEnglish) StudyMedium.ENGLISH else StudyMedium.HINDI
                AppPreferences.setStudyMedium(this, nextMedium)
                applyMediumLocalization()
                applyCurrentThemePalette()
            }
        }

        binding.activeLangSubjectToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked || isUpdatingToggleUi) return@addOnButtonCheckedListener
            runUiSafely("Change language subject") {
                val nextLang = if (checkedId == R.id.btnLangUrdu) ActiveLanguageSubject.URDU else ActiveLanguageSubject.HINDI
                AppPreferences.setActiveLanguageSubject(this, nextLang)
                applyCurrentThemePalette()
                val label = if (nextLang == ActiveLanguageSubject.URDU) "اردو (Urdu)" else "हिंदी (Hindi)"
                Toast.makeText(this, "Active language subject: $label", Toast.LENGTH_SHORT).show()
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

    private fun setupReadingPreferences() {
        binding.switchKeepScreenAwake.isChecked = AppPreferences.isKeepScreenAwakeEnabled(this)
        binding.switchKeepScreenAwake.setOnCheckedChangeListener { _, checked ->
            AppPreferences.setKeepScreenAwakeEnabled(this, checked)
        }
        binding.switchHapticFeedback.isChecked = AppPreferences.isHapticFeedbackEnabled(this)
        binding.switchHapticFeedback.setOnCheckedChangeListener { _, checked ->
            AppPreferences.setHapticFeedbackEnabled(this, checked)
        }

        isUpdatingToggleUi = true
        binding.practiceModeToggleGroup.check(
            if (AppPreferences.getDefaultPracticeMode(this) == "instant") R.id.btnPracticeInstant else R.id.btnPracticeTimed
        )
        isUpdatingToggleUi = false

        binding.practiceModeToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked || isUpdatingToggleUi) return@addOnButtonCheckedListener
            runUiSafely("Change practice mode") {
                val mode = if (checkedId == R.id.btnPracticeInstant) "instant" else "timed"
                AppPreferences.setDefaultPracticeMode(this, mode)
                applyCurrentThemePalette()
            }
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
        isUpdatingToggleUi = true
        try {
            binding.themePillToggleGroup.check(
                when (AppPreferences.getThemeMode(this)) {
                    AppThemeMode.AMOLED_DARK -> R.id.btnThemeAmoled
                    AppThemeMode.SYSTEM -> R.id.btnThemeSystem
                    AppThemeMode.LIGHT -> R.id.btnThemeLight
                }
            )
            binding.switchKeepScreenAwake.isChecked = AppPreferences.isKeepScreenAwakeEnabled(this)
            binding.switchHapticFeedback.isChecked = AppPreferences.isHapticFeedbackEnabled(this)
            binding.practiceModeToggleGroup.check(
                if (AppPreferences.getDefaultPracticeMode(this) == "instant") R.id.btnPracticeInstant else R.id.btnPracticeTimed
            )
            binding.studyMediumToggleGroup.check(
                if (AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH) R.id.btnMediumEnglish else R.id.btnMediumHindi
            )
            binding.activeLangSubjectToggleGroup.check(
                if (AppPreferences.getActiveLanguageSubject(this) == ActiveLanguageSubject.URDU) R.id.btnLangUrdu else R.id.btnLangHindi
            )
        } finally {
            isUpdatingToggleUi = false
        }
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
        binding.tvUpdateStatusBadge.text =
            if (AppPreferences.getOtaLastSyncedMs(this) > 0L) "SYNCED" else "OFFLINE"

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
        binding.tvSettingsTopTitle.text = if (isEn) "Settings" else "सेटिंग्स (Settings)"
        binding.tvAppearanceHeading.text = if (isEn) "Appearance & Theme" else "थीम और दिखावट (Appearance)"
        binding.tvStudyHeading.text = if (isEn) "Study Medium & Active Language" else "अध्ययन माध्यम एवं सक्रिय भाषा"
        binding.tvStudyMediumLbl.text = if (isEn) {
            "Study Medium (Biology, Physics, Chemistry, Maths)"
        } else {
            "अध्ययन माध्यम (जीव विज्ञान, भौतिकी, रसायन, गणित)"
        }
        binding.tvActiveLangSubjectLbl.text = if (isEn) {
            "Language Subject (Hindi / Urdu — Choose One)"
        } else {
            "भाषा विषय चुनें (हिंदी या उर्दू — कोई एक)"
        }
        binding.tvActiveLangSubjectHint.text = if (isEn) {
            "Only the active language appears in Notes, Dashboard, Revision & Mock Tests alongside English."
        } else {
            "चयनित भाषा विषय ही नोट्स, डैशबोर्ड, रिवीज़न और मॉक टेस्ट में दिखेगा।"
        }
        binding.tvUpdatesHeading.text = if (isEn) "App Share & Live Updates" else "ऐप शेयर एवं लाइव अपडेट"
        binding.btnShareAppApk.text = if (isEn) "📤 Share App (APK)" else "📤 ऐप शेयर करें (APK)"
        binding.btnCheckOtaUpdates.text = if (isEn) "⚡ Apply Instant OTA Update" else "⚡ तुरंत OTA अपडेट लागू करें"
        binding.btnCheckUpdates.text = if (isEn) "📦 App Update Center (APK)" else "📦 ऐप अपडेट सेंटर (APK)"
        binding.tvBackupHeading.text = if (isEn) "Backup & Reset" else "बैकअप और रीसेट"
        binding.btnExportBackup.text = if (isEn) "💾 Export Progress Backup (JSON)" else "💾 प्रगति बैकअप एक्सपोर्ट करें (JSON)"
        binding.btnRestoreBackup.text = if (isEn) "📂 Restore Progress from Backup" else "📂 बैकअप से प्रगति रिस्टोर करें"
        binding.btnClearPdfCache.text = if (isEn) "🧹 Clear Temp PDF Cache" else "🧹 अस्थायी PDF कैश साफ़ करें"
        binding.btnResetAnalytics.text = if (isEn) "🗑 Reset Test Analytics & Progress" else "🗑 टेस्ट एनालिटिक्स व प्रगति रीसेट करें"
        binding.tvReadingPrefsHeading.text = if (isEn) "Reading & Exam Experience" else "पठन और परीक्षा अनुभव"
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
                    binding.btnCheckOtaUpdates.text = if (isEn) "⚡ Apply Instant OTA Update" else "⚡ तुरंत OTA अपडेट लागू करें"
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
                    val isEn = AppPreferences.getStudyMedium(this@SettingsActivity) == StudyMedium.ENGLISH
                    binding.btnCheckUpdates.isEnabled = true
                    binding.btnCheckUpdates.text = if (isEn) "📦 App Update Center (APK)" else "📦 ऐप अपडेट सेंटर (APK)"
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
        dark: Boolean,
        cardStroke: Int,
        textPrimary: Int,
        accentBg: Int,
        accentFg: Int
    ) {
        val idleBg = if (dark) Color.parseColor("#111315") else Color.WHITE
        buttons.forEach { btn ->
            val selected = btn.id == checkedId
            btn.backgroundTintList = ColorStateList.valueOf(if (selected) accentBg else idleBg)
            btn.setTextColor(if (selected) accentFg else textPrimary)
            btn.strokeColor = ColorStateList.valueOf(if (selected) accentBg else cardStroke)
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
        val accentSolidBg = if (dark) Color.parseColor("#0F4C5C") else ContextCompat.getColor(this, R.color.brand_topbar)
        val releaseBoxBg = if (dark) Color.parseColor("#111315") else Color.parseColor("#F4F9FA")
        val badgeBg = if (dark) Color.parseColor("#0F2E34") else ContextCompat.getColor(this, R.color.brand_teal_soft)

        WindowInsetsControllerCompat(window, binding.settingsRoot).apply {
            isAppearanceLightStatusBars = false
            isAppearanceLightNavigationBars = !dark
        }

        binding.settingsRoot.setBackgroundColor(bg)
        binding.settingsTopBar.setBackgroundColor(topBarBg)

        listOf(
            binding.cardAppearance,
            binding.cardStudyPrefs,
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
            binding.tvReadingPrefsHeading,
            binding.tvBackupHeading,
            binding.tvUpdatesHeading,
            binding.tvReleaseTitle
        ).forEach { it.setTextColor(textPrimary) }

        listOf(
            binding.tvAppearanceSub,
            binding.tvStudyMediumLbl,
            binding.tvActiveLangSubjectLbl,
            binding.tvActiveLangSubjectHint,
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
        binding.layoutVersionSummary.setCardBackgroundColor(releaseBoxBg)
        binding.layoutVersionSummary.strokeColor = cardStroke
        binding.layoutReleaseDetails.setCardBackgroundColor(releaseBoxBg)
        binding.layoutReleaseDetails.strokeColor = cardStroke
        binding.cardStatusBadge.setCardBackgroundColor(badgeBg)
        binding.tvUpdateStatusBadge.setTextColor(accentText)

        listOf(
            binding.switchKeepScreenAwake,
            binding.switchHapticFeedback
        ).forEach { toggle ->
            toggle.setTextColor(textPrimary)
            toggle.thumbTintList = ColorStateList.valueOf(accentText)
            toggle.trackTintList = ColorStateList.valueOf(
                if (dark) Color.parseColor("#335EEAD4") else Color.parseColor("#330F4C5C")
            )
        }

        styleSegmentedGroup(
            listOf(binding.btnThemeAmoled, binding.btnThemeLight, binding.btnThemeSystem),
            binding.themePillToggleGroup.checkedButtonId,
            dark,
            cardStroke,
            textPrimary,
            accentSolidBg,
            Color.WHITE
        )
        styleSegmentedGroup(
            listOf(binding.btnMediumHindi, binding.btnMediumEnglish),
            binding.studyMediumToggleGroup.checkedButtonId,
            dark,
            cardStroke,
            textPrimary,
            accentSolidBg,
            Color.WHITE
        )
        styleSegmentedGroup(
            listOf(binding.btnLangHindi, binding.btnLangUrdu),
            binding.activeLangSubjectToggleGroup.checkedButtonId,
            dark,
            cardStroke,
            textPrimary,
            accentSolidBg,
            Color.WHITE
        )
        styleSegmentedGroup(
            listOf(binding.btnPracticeTimed, binding.btnPracticeInstant),
            binding.practiceModeToggleGroup.checkedButtonId,
            dark,
            cardStroke,
            textPrimary,
            accentSolidBg,
            Color.WHITE
        )

        binding.btnCheckOtaUpdates.setTextColor(accentText)
        binding.btnCheckOtaUpdates.strokeColor = ColorStateList.valueOf(accentText)
        binding.btnViewCrashLog.setTextColor(accentText)
        binding.btnViewCrashLog.strokeColor = ColorStateList.valueOf(cardStroke)
        binding.btnRestoreBackup.setTextColor(textPrimary)
        binding.btnRestoreBackup.strokeColor = ColorStateList.valueOf(cardStroke)
        binding.btnClearPdfCache.setTextColor(textPrimary)
        binding.btnClearPdfCache.strokeColor = ColorStateList.valueOf(cardStroke)
    }
}
