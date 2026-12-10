package com.bseb.revisionnotes

import android.Manifest
import android.annotation.SuppressLint
import android.app.Dialog
import android.app.DownloadManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.content.res.ColorStateList
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.ColorMatrix
import android.graphics.ColorMatrixColorFilter
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.graphics.drawable.ColorDrawable
import android.graphics.drawable.GradientDrawable
import android.graphics.pdf.PdfRenderer
import android.app.ActivityManager
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.graphics.BitmapFactory
import java.io.ByteArrayOutputStream
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.ParcelFileDescriptor
import android.provider.MediaStore
import android.provider.Settings
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.text.Editable
import android.text.InputType
import android.text.TextWatcher
import android.util.Base64
import android.util.Log
import android.util.TypedValue
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.view.Window
import android.view.WindowManager
import android.view.animation.OvershootInterpolator
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.CheckBox
import android.widget.CompoundButton
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.HorizontalScrollView
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.ScrollView
import android.widget.SeekBar
import android.widget.TextView
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.lifecycle.lifecycleScope
import androidx.webkit.WebSettingsCompat
import androidx.webkit.WebViewFeature
import com.bseb.revisionnotes.databinding.ActivityMainBinding
import com.bseb.revisionnotes.databinding.DialogPrintStudioBinding
import com.bseb.revisionnotes.databinding.DialogSearchablePickerBinding
import com.google.android.material.bottomsheet.BottomSheetDialog
import com.google.android.material.button.MaterialButton
import com.google.android.material.button.MaterialButtonToggleGroup
import com.google.android.material.card.MaterialCardView
import com.google.android.material.dialog.MaterialAlertDialogBuilder
import com.google.android.material.switchmaterial.SwitchMaterial
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedInputStream
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale
import kotlin.math.roundToInt

/**
 * Primary native Android controller for Bihar Board Notes Pro.
 * Coordinates:
 * - Slim 46dp top app bar displaying "Bihar Board Notes Pro" / "बिहार बोर्ड नोट्स प्रो" and Settings
 * - 4-Tab Bottom Navigation: Dashboard, A4 Notes, Quick Revision, Tests & Sets
 * - Progressive 3-Level A4 Notes (Subject Cards -> Expandable Unit Accordions -> Full-Screen Reader)
 * - Theme-aware Hierarchical Bottom-Sheet Picker (Subject -> Unit -> Multi-Chapter)
 * - Streamlined Print Studio with top-bar Print & Save A4 PDF buttons (strictly Pure White A4 output)
 */
class MainActivity : AppCompatActivity() {

    private enum class NotesLevel {
        SUBJECTS,
        UNITS,
        READER
    }

    private enum class NotesMode {
        A4_NOTES,
        EBOOKS
    }

    private lateinit var binding: ActivityMainBinding
    private lateinit var repository: NotesRepository

    private var subjectSummaries: List<SubjectSummaryModel> = emptyList()
    private var activeSubject: SubjectFullModel? = null
    private var activeSubjectSummary: SubjectSummaryModel? = null
    private var activeScope: ExportScope = ExportScope.SINGLE
    private var activeUnitId: String = ""
    private var activeChapterId: Int = 1
    private val customSelectedChapterIds: MutableSet<Int> = linkedSetOf()
    private val selectedNotesTopicIds: MutableSet<String> = linkedSetOf()
    private var activeFocusedTopicsByChapter: Map<Int, List<String>> = emptyMap()
    private var cachedTopicTaxonomyJson: JSONObject? = null
    private var activeCompletionPopView: View? = null
    private val expandedUnitIds: MutableSet<String> = linkedSetOf()
    private var notesLevel: NotesLevel = NotesLevel.SUBJECTS
    private var notesMode: NotesMode = NotesMode.A4_NOTES
    private var activeEbookSubjectId: String? = null
    private var officialEbooksCatalogJson: JSONObject? = null
    private var cachedNoticesJson: JSONArray? = null
    private var lastStatusBarTopInset: Int = 0
    private val activeEbookDownloadIds = HashMap<Long, Pair<String, String>>()
    private val downloadingEbookIds = HashSet<String>()
    private var ebookDownloadReceiverRegistered: Boolean = false
    private var isFullScreenReading: Boolean = false
    private var isExamModeActive: Boolean = false
    private var isExamLockActive: Boolean = false
    private var dndModifiedForExam: Boolean = false
    private var previousDndFilter: Int = NotificationManager.INTERRUPTION_FILTER_ALL
    private var suppressExamFocusViolationForPicker: Boolean = false
    private var floatingAiPausedForExam: Boolean = false
    private var speechRecognizer: SpeechRecognizer? = null
    private var activeVoiceCallbackId: String = ""
    private var pendingVoiceCallbackId: String = ""
    private var pendingVoiceLangCode: String = "hi-IN"
    private var isVoiceListening: Boolean = false
    private var pendingOpenTestHistoryHub: Boolean = false
    private var cachedCompletedTestsCount: Int = 0
    private var liveExamStatusBarOverride: Int? = null
    private var liveExamLightBarsOverride: Boolean? = null
    private val activePdfLock = Any()
    private var activePdfDescriptor: ParcelFileDescriptor? = null
    private var activePdfRenderer: PdfRenderer? = null
    private var activePdfEbookId: String? = null
    private var activeInAppPdfDialog: Dialog? = null

    private fun isLightColorInt(color: Int): Boolean {
        val lum = (0.299 * Color.red(color) + 0.587 * Color.green(color) + 0.114 * Color.blue(color)) / 255.0
        return lum > 0.62
    }

    private data class NativeThemePalette(
        val topBarBg: Int,
        val surfaceBg: Int,
        val panelBg: Int,
        val inputBg: Int,
        val borderColor: Int,
        val primaryInk: Int,
        val secondaryInk: Int,
        val accentColor: Int,
        val brandSolid: Int,
        val isDark: Boolean
    )

    private fun resolveNativeThemePalette(): NativeThemePalette {
        val themeKey = AppPreferences.getResolvedThemeKey(this)
        val dark = AppPreferences.isDarkThemeActive(this)
        val customAccent = resolveCustomAccentOrNull()
        val topBarBg = when (themeKey) {
            "abhyas-dark", "amoled", "cyber", "forest", "high-contrast" -> Color.parseColor("#09090B")
            "midnight", "navy" -> Color.parseColor("#0B1120")
            "sepia" -> customAccent ?: Color.parseColor("#F4ECD8")
            "editorial" -> customAccent ?: Color.parseColor("#FAF8F5")
            else -> customAccent ?: Color.parseColor("#FFFFFF")
        }
        val surfaceBg = when (themeKey) {
            "abhyas-dark", "amoled", "cyber", "forest", "high-contrast" -> Color.parseColor("#09090B")
            "midnight", "navy" -> Color.parseColor("#0B1120")
            "sepia" -> Color.parseColor("#F4ECD8")
            "editorial" -> Color.parseColor("#FAF8F5")
            else -> Color.parseColor("#F8FAFC")
        }
        val panelBg = when (themeKey) {
            "abhyas-dark", "amoled", "cyber", "forest", "high-contrast" -> Color.parseColor("#111318")
            "midnight", "navy" -> Color.parseColor("#131C31")
            "sepia" -> Color.parseColor("#FBF6EA")
            "editorial" -> Color.parseColor("#FFFFFF")
            else -> Color.parseColor("#FFFFFF")
        }
        val inputBg = when (themeKey) {
            "abhyas-dark", "amoled", "cyber", "forest", "high-contrast" -> Color.parseColor("#181B22")
            "midnight", "navy" -> Color.parseColor("#1B2742")
            "sepia" -> Color.parseColor("#EBE0C7")
            "editorial" -> Color.parseColor("#F3EFE8")
            else -> Color.parseColor("#F1F5F9")
        }
        val borderColor = when (themeKey) {
            "abhyas-dark", "amoled", "cyber", "forest", "high-contrast" -> Color.parseColor("#1E2430")
            "midnight", "navy" -> Color.parseColor("#1E293B")
            "sepia" -> Color.parseColor("#DFD1B4")
            "editorial" -> Color.parseColor("#E7E5E4")
            else -> Color.parseColor("#E2E8F0")
        }
        val primaryInk = when (themeKey) {
            "abhyas-dark", "amoled", "cyber", "forest", "high-contrast", "midnight", "navy" -> Color.parseColor("#F8FAFC")
            "sepia" -> Color.parseColor("#3B2F2F")
            "editorial" -> Color.parseColor("#1C1917")
            else -> Color.parseColor("#0F172A")
        }
        val secondaryInk = when (themeKey) {
            "abhyas-dark", "amoled", "cyber", "forest", "high-contrast", "midnight", "navy" -> Color.parseColor("#94A3B8")
            "sepia" -> Color.parseColor("#6B5748")
            "editorial" -> Color.parseColor("#57534E")
            else -> Color.parseColor("#475569")
        }
        val defaultAccent = when (themeKey) {
            "abhyas-dark", "amoled", "cyber", "forest", "high-contrast" -> Color.parseColor("#2563EB")
            "midnight", "navy" -> Color.parseColor("#3B82F6")
            "sepia" -> Color.parseColor("#1D4ED8")
            "editorial" -> Color.parseColor("#2563EB")
            else -> Color.parseColor("#2563EB")
        }
        val accentColor = customAccent ?: defaultAccent
        val brandSolid = customAccent ?: Color.parseColor("#2563EB")
        return NativeThemePalette(topBarBg, surfaceBg, panelBg, inputBg, borderColor, primaryInk, secondaryInk, accentColor, brandSolid, dark)
    }

    private val ebookDownloadReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action != DownloadManager.ACTION_DOWNLOAD_COMPLETE) return
            val downloadId = intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1L)
            if (downloadId <= 0L) return
            val entry = activeEbookDownloadIds.remove(downloadId) ?: return
            val (ebookId, title) = entry
            downloadingEbookIds.remove(ebookId)

            val dm = getSystemService(Context.DOWNLOAD_SERVICE) as? DownloadManager
            lifecycleScope.launch(Dispatchers.IO) {
                var succeeded = isOfficialEbookDownloaded(ebookId)
                var reasonText = "Download failed"
                if (dm != null) {
                    runCatching {
                        dm.query(DownloadManager.Query().setFilterById(downloadId))?.use { cursor ->
                            if (cursor.moveToFirst()) {
                                val statusCol = cursor.getColumnIndex(DownloadManager.COLUMN_STATUS)
                                val localUriCol = cursor.getColumnIndex(DownloadManager.COLUMN_LOCAL_URI)
                                if (statusCol >= 0) {
                                    val st = cursor.getInt(statusCol)
                                    if (st == DownloadManager.STATUS_SUCCESSFUL) {
                                        succeeded = true
                                        if (!isOfficialEbookDownloaded(ebookId) && localUriCol >= 0) {
                                            val localUriStr = cursor.getString(localUriCol).orEmpty()
                                            if (localUriStr.isNotBlank()) {
                                                copyDownloadedEbookUriToPrivate(ebookId, Uri.parse(localUriStr))
                                            }
                                        }
                                    } else if (st == DownloadManager.STATUS_FAILED) {
                                        succeeded = false
                                        reasonText = "Download failed"
                                    }
                                }
                            }
                        }
                    }
                }

                withContext(Dispatchers.Main) {
                    if (isFinishing || isDestroyed) return@withContext
                    val stStr = if (succeeded) "downloaded" else "error"
                    val detailStr = if (succeeded) "" else reasonText
                    broadcastJsEvent("if (window.onOfficialEbookStatus) window.onOfficialEbookStatus(${JSONObject.quote(ebookId)}, ${JSONObject.quote(stStr)}, ${JSONObject.quote(detailStr)});")
                    if (notesMode == NotesMode.EBOOKS && activeEbookSubjectId != null) {
                        renderEbooksChaptersSubpage()
                    }
                    Toast.makeText(
                        this@MainActivity,
                        if (succeeded) "✓ Ready: ${title.ifBlank { ebookId }}" else "E-Book download failed. Please retry.",
                        Toast.LENGTH_SHORT
                    ).show()
                }
            }
        }
    }

    private var activeTabId: Int = R.id.nav_dashboard
    private var printState: PrintOptimizerState = PrintOptimizerState()
    private var pendingDiagramSlotId: String? = null
    private var pendingTestLaunchPayload: String? = null
    private var pendingRevisionContext: Pair<String, Int>? = null
    private var pendingOpenFormulaSheet: Boolean = false
    private var testsWebViewReady: Boolean = false
    private var isDirectExamFromDashboard: Boolean = false
    private var revisionWebViewReady: Boolean = false
    private var dashboardWebViewReady: Boolean = false
    private var notesRenderedOnce: Boolean = false
    private var notesDocumentReady: Boolean = false
    private var dashboardPortalLoaded: Boolean = false
    private var revisionPortalLoaded: Boolean = false
    private var testsPortalLoaded: Boolean = false
    private var isProgrammaticTabSelect: Boolean = false
    private var isSyncingStudioModal: Boolean = false
    private var activeLanguageSubject: ActiveLanguageSubject = ActiveLanguageSubject.HINDI
    private var subjectLoadJob: Job? = null
    private var notesRenderJob: Job? = null
    private var revisionPortalLoadJob: Job? = null
    private var testsPortalLoadJob: Job? = null
    private var pendingNotesAction: (() -> Unit)? = null
    private var renderRequestId: Int = 0
    private var expectedNotesUrl: String? = null
    private var rendererRecoveryAttempts: Int = 0
    private var appliedOtaBundleVersion: String = ""

    private var activeStudioBinding: DialogPrintStudioBinding? = null
    private var activeStudioDialog: BottomSheetDialog? = null
    private var tempPrintWebView: WebView? = null
    private var pendingInstallApkFile: File? = null
    private var pendingOcrPhotoUri: Uri? = null
    private var pendingOcrCallbackId: String = ""
    private var pendingOcrUseUrdu: Boolean = false
    private var lastOcrImageDataUrl: String = ""
    private var lastExamFocusLostMs: Long = 0L
    private var pendingFloatingTutorText: String = ""
    private var inAppTutorDialog: BottomSheetDialog? = null
    private var inAppTutorInput: EditText? = null
    private var inAppTutorOutput: TextView? = null
    private var inAppTutorBadge: TextView? = null
    private var navDrawerDialog: Dialog? = null
    private var screenCropDialog: Dialog? = null

    private fun visibleSubjectSummaries(): List<SubjectSummaryModel> {
        return subjectSummaries.filter { AppPreferences.isSubjectEnabled(this, it.id) }
    }

    private val imagePickerLauncher = registerForActivityResult(
        ActivityResultContracts.GetContent()
    ) { uri: Uri? ->
        val slotId = pendingDiagramSlotId ?: return@registerForActivityResult
        pendingDiagramSlotId = null
        if (uri != null) {
            injectPickedImageIntoWebView(slotId, uri)
        }
    }

    private val ocrGalleryPickerLauncher = registerForActivityResult(
        ActivityResultContracts.GetContent()
    ) { uri: Uri? ->
        if (uri != null) {
            runSelectedOcrOnUri(uri)
        }
    }

    private val ocrCameraLauncher = registerForActivityResult(
        ActivityResultContracts.TakePicture()
    ) { success: Boolean ->
        val photoUri = pendingOcrPhotoUri
        pendingOcrPhotoUri = null
        if (success && photoUri != null) {
            runSelectedOcrOnUri(photoUri)
        }
    }

    private val cameraPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted: Boolean ->
        if (granted) {
            launchCameraOcrCapture()
        } else {
            Toast.makeText(
                this,
                "Camera permission denied — choose an image or scan screen instead.",
                Toast.LENGTH_SHORT
            ).show()
            ocrGalleryPickerLauncher.launch("image/*")
        }
    }

    private val audioPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted: Boolean ->
        val cbId = pendingVoiceCallbackId
        val lang = pendingVoiceLangCode
        pendingVoiceCallbackId = ""
        if (granted && cbId.isNotBlank()) {
            launchNativeSpeechRecognizer(cbId, lang)
        } else if (cbId.isNotBlank()) {
            broadcastJsEvent(
                "if (window.onNativeVoiceDictationState) window.onNativeVoiceDictationState(${JSONObject.quote(cbId)}, 'error', 'Microphone permission denied');"
            )
            Toast.makeText(this, "Microphone permission is required for voice dictation.", Toast.LENGTH_SHORT).show()
        }
    }

    private val overlayPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M || Settings.canDrawOverlays(this)) {
            AppPreferences.setFloatingAiBubbleEnabled(this, true)
            FloatingAiTutorService.start(this, pendingFloatingTutorText)
            pendingFloatingTutorText = ""
            pushNativeStateToWebViews()
            Toast.makeText(this, "🤖 System Floating AI Tutor active!", Toast.LENGTH_SHORT).show()
        } else {
            AppPreferences.setFloatingAiBubbleEnabled(this, false)
            pushNativeStateToWebViews()
        }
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
                            "Please allow 'Install unknown apps' for BSEB Saarthi to finish updating.",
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

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        if (intent.action == ACTION_TRIGGER_TUTOR_OCR) {
            showOcrSourcePicker(callbackId = "floating_tutor")
        }
        if (intent.action == ACTION_SELECT_SCREEN_AREA) {
            binding.root.post { showScreenAreaCropOverlay() }
        }
        if (intent.getBooleanExtra("open_notices_drawer", false)) {
            intent.removeExtra("open_notices_drawer")
            binding.root.post { showOfficialBsebNoticesDrawer() }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        rendererRecoveryAttempts = savedInstanceState?.getInt(KEY_RENDERER_RECOVERY_ATTEMPTS) ?: 0
        AppPreferences.applyNightMode(AppPreferences.getThemeMode(this))
        super.onCreate(savedInstanceState)
        CrashLog.install(this)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)
        SystemBarInsets.apply(window, binding.rootContainer, binding.topAppBar, binding.bottomNav) { topInset ->
            lastStatusBarTopInset = topInset
            updateTopBarVisibility()
        }
        CrashLog.showPreviousCrashNotice(this)

        repository = NotesRepository(this)
        printState = AppPreferences.buildInitialPrintState(this).copy(realPhysicalScale = false)
        activeLanguageSubject = AppPreferences.getActiveLanguageSubject(this)
        appliedOtaBundleVersion = AppPreferences.getOtaBundleVersion(this)

        runUiSafely("Initialize WebView") { configureWebViews() }
        setupTopBar()
        setupNotesNavigationAndUtilities()
        setupBottomNavigation()
        setupBackHandler()
        registerEbookDownloadReceiver()
        refreshOfficialNoticesBadgeAsync()

        showNotesLevel(NotesLevel.SUBJECTS)
        switchTab(R.id.nav_dashboard)
        runUiSafely("Apply app theme") { applyLiveThemeToUi() }
        if (intent?.getBooleanExtra("open_notices_drawer", false) == true) {
            intent.removeExtra("open_notices_drawer")
            binding.root.post { showOfficialBsebNoticesDrawer() }
        }

        lifecycleScope.launch {
            try {
                val summaries = withContext(Dispatchers.IO) {
                    repository.getSubjectSummaries()
                }
                subjectSummaries = summaries
                renderNotesSubjectsLanding()
                val visible = visibleSubjectSummaries()
                val savedDefault = AppPreferences.getDefaultSubjectId(this@MainActivity)
                val initialSummary = visible.firstOrNull { it.id == savedDefault } ?: visible.firstOrNull()
                if (initialSummary != null) {
                    activeSubjectSummary = initialSummary
                    activeSubject = initialSummary.toFullModel(emptyList())
                    activeChapterId = initialSummary.chapterSummaries.firstOrNull()?.id ?: 1
                    activeUnitId = initialSummary.units.firstOrNull()?.id.orEmpty()
                }
                loadDashboardPortal()
                refreshUpdateReadyBanner()
                runUnifiedStartupUpdateCheck()
                lifecycleScope.launch(Dispatchers.IO) {
                    val stateJson = FirebaseCommunityStore.fetchLiveCommunityState(this@MainActivity).toString()
                    broadcastJsEvent(
                        "if (window.onNativeCommunityStateResult) window.onNativeCommunityStateResult('startup', ${JSONObject.quote(stateJson)});"
                    )
                }
                if (intent?.action == ACTION_TRIGGER_TUTOR_OCR) {
                    showOcrSourcePicker(callbackId = "floating_tutor")
                }
                if (intent?.action == ACTION_SELECT_SCREEN_AREA) {
                    binding.root.post { showScreenAreaCropOverlay() }
                }
            } catch (ex: kotlinx.coroutines.CancellationException) {
                throw ex
            } catch (ex: Exception) {
                Log.e("MainActivity", "Unable to initialize offline study data", ex)
                showActionError("Study data is unavailable. Please reopen the app.")
                showNotesUnavailableMessage()
            }
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        outState.putInt(KEY_RENDERER_RECOVERY_ATTEMPTS, rendererRecoveryAttempts)
        super.onSaveInstanceState(outState)
    }

    override fun onDestroy() {
        subjectLoadJob?.cancel()
        notesRenderJob?.cancel()
        revisionPortalLoadJob?.cancel()
        testsPortalLoadJob?.cancel()
        tempPrintWebView?.let { webView ->
            runCatching {
                (webView.parent as? ViewGroup)?.removeView(webView)
                webView.stopLoading()
                webView.destroy()
            }.onFailure { Log.w("MainActivity", "Could not release temporary print WebView", it) }
        }
        if (ebookDownloadReceiverRegistered) {
            runCatching { unregisterReceiver(ebookDownloadReceiver) }
            ebookDownloadReceiverRegistered = false
        }
        stopNativeVoiceDictation(notifyJs = false)
        exitNativeExamLockMode()
        closeActivePdfRendererSession()
        runCatching { activeInAppPdfDialog?.dismiss() }
        activeInAppPdfDialog = null
        OfflineTtsManager.stop()
        tempPrintWebView = null
        super.onDestroy()
    }

    private fun notifyExamFocusLostIfActive(reason: String) {
        if (!isExamModeActive || suppressExamFocusViolationForPicker || isChangingConfigurations) return
        val now = android.os.SystemClock.elapsedRealtime()
        if (now - lastExamFocusLostMs < 500L) return
        lastExamFocusLostMs = now
        val safeReason = reason.ifBlank { "app_switched" }
        broadcastJsEvent(
            "if (typeof window.onNativeExamFocusLost === 'function') window.onNativeExamFocusLost(${JSONObject.quote(safeReason)});"
        )
        val payload = JSONObject().apply { put("reason", safeReason) }.toString()
        dispatchNativeBridgeEvent("EXAM_FOCUS_LOST", payload)
    }

    override fun onPause() {
        super.onPause()
        notifyExamFocusLostIfActive("app_switched")
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (!hasFocus) {
            notifyExamFocusLostIfActive("window_focus_lost")
        } else if (isExamLockActive) {
            applyImmersiveExamSystemBars(true)
        }
    }

    override fun onResume() {
        super.onResume()
        suppressExamFocusViolationForPicker = false
        if (isExamLockActive) {
            applyImmersiveExamSystemBars(true)
        }
        val envJson = buildExamEnvironmentStatusJson()
        broadcastJsEvent(
            "if (typeof window.onNativeExamEnvStatus === 'function') window.onNativeExamEnvStatus(${JSONObject.quote(envJson)});"
        )
        dispatchNativeBridgeEvent("PROTECTION_STATE_CHANGED", envJson)
        val savedMedium = AppPreferences.getStudyMedium(this)
        val savedLangSubject = AppPreferences.getActiveLanguageSubject(this)
        val savedHandwritten = AppPreferences.isHandwrittenFontEnabled(this)
        val savedPyqFilter = AppPreferences.getPyqFilterMode(this)
        val mediumChanged = savedMedium != printState.studyMedium
        val langSubjectChanged = savedLangSubject != activeLanguageSubject
        activeLanguageSubject = savedLangSubject

        val refreshedPrintState = printState.copy(
            studyMedium = savedMedium,
            useHandwrittenFont = savedHandwritten,
            pyqFilterMode = savedPyqFilter,
            realPhysicalScale = false
        )
        val printDefaultsChanged = refreshedPrintState != printState
        printState = refreshedPrintState

        runUiSafely("Refresh app UI") {
            reconcileActiveEbookDownloads()
            if (notesMode == NotesMode.EBOOKS && activeEbookSubjectId != null) {
                renderEbooksChaptersSubpage()
            }
            ExamCountdownWidgetProvider.updateAllWidgets(this)
            applyLiveThemeToUi()
            applyMediumLocalizationToChrome()
            updateChapterUnitPickerLabel()
            updateKeepScreenAwake()
            renderNotesSubjectsLanding()
            if (notesLevel == NotesLevel.UNITS) {
                renderNotesUnitsBrowser()
            }
            val curSubId = activeSubjectSummary?.id
            if (curSubId != null && !AppPreferences.isSubjectEnabled(this, curSubId)) {
                val replacement = visibleSubjectSummaries().firstOrNull { it.id == savedLangSubject.prefValue }
                    ?: visibleSubjectSummaries().firstOrNull()
                if (replacement != null) {
                    activeSubjectSummary = replacement
                    activeSubject = replacement.toFullModel(emptyList())
                    if (notesLevel != NotesLevel.SUBJECTS) {
                        showNotesLevel(NotesLevel.SUBJECTS)
                    }
                }
            }
            if (mediumChanged || langSubjectChanged) {
                pushNativeStateToWebViews()
            }
            if (printDefaultsChanged && activeSubject != null && activeTabId == R.id.nav_notes && notesLevel == NotesLevel.READER) {
                renderNotesDocument()
            }
            val latestOtaVersion = AppPreferences.getOtaBundleVersion(this)
            if (latestOtaVersion != appliedOtaBundleVersion) {
                reloadAllPortalsAfterOtaUpdate(
                    updatedBundleVersion = latestOtaVersion,
                    toastMessage = null
                )
            } else if (dashboardWebViewReady) {
                binding.dashboardWebView.evaluateJavascript("if (window.refreshDashboard) window.refreshDashboard();", null)
            }
            lifecycleScope.launch(Dispatchers.IO) {
                val commJson = FirebaseCommunityStore.fetchLiveCommunityState(this@MainActivity).toString()
                broadcastJsEvent(
                    "if (window.onNativeCommunityStateResult) window.onNativeCommunityStateResult('resume_sync', ${JSONObject.quote(commJson)});"
                )
            }
            refreshUpdateReadyBanner()
        }
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        runUiSafely("Refresh app theme") { applyLiveThemeToUi() }
    }

    private fun openSettingsScreen() {
        startActivity(Intent(this, SettingsActivity::class.java))
    }

    private fun runUiSafely(action: String, block: () -> Unit) {
        try {
            block()
        } catch (ex: Exception) {
            Log.e("MainActivity", "$action failed", ex)
            showActionError("$action could not be completed. Please try again.")
        }
    }

    private fun showActionError(message: String) {
        Toast.makeText(this, message, Toast.LENGTH_LONG).show()
    }

    private fun setSafeClickListener(view: View, action: String, block: () -> Unit) {
        view.setOnClickListener { runUiSafely(action, block) }
    }

    private fun setSafeToggleListener(
        group: MaterialButtonToggleGroup,
        action: String,
        onChange: (checkedId: Int, isChecked: Boolean) -> Unit
    ) {
        group.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (isSyncingStudioModal) return@addOnButtonCheckedListener
            runUiSafely(action) { onChange(checkedId, isChecked) }
        }
    }

    private fun setSafeSwitchListener(
        button: CompoundButton,
        action: String,
        onChange: (isChecked: Boolean) -> Unit
    ) {
        button.setOnCheckedChangeListener { _, isChecked ->
            if (isSyncingStudioModal) return@setOnCheckedChangeListener
            runUiSafely(action) { onChange(isChecked) }
        }
    }

    private fun resolveCustomAccentOrNull(): Int? {
        val hex = AppPreferences.getCustomAccentHex(this)
        if (hex.isBlank()) return null
        return runCatching { Color.parseColor(hex) }.getOrNull()
    }

    private fun applyLiveThemeToUi(pushToWebViews: Boolean = true) {
        val themeKey = AppPreferences.getResolvedThemeKey(this)
        val pal = resolveNativeThemePalette()
        val topBarBg = pal.topBarBg
        val surfaceBg = pal.surfaceBg
        val panelBg = pal.panelBg
        val inputBg = pal.inputBg
        val borderColor = pal.borderColor
        val primaryInk = pal.primaryInk
        val secondaryInk = pal.secondaryInk
        val accentColor = pal.accentColor
        val brandSolid = pal.brandSolid

        binding.btnQuickThemeToggle.text = when (themeKey) {
            "editorial" -> "📜"
            "sepia" -> "📖"
            "midnight", "navy" -> "🌑"
            "abhyas-dark", "amoled", "cyber", "forest", "high-contrast" -> "✦"
            else -> "☀️"
        }

        val isLightTopBar = isLightColorInt(topBarBg)
        val topBarInk = if (isLightTopBar) primaryInk else Color.WHITE
        val chipBg = if (isLightTopBar) inputBg else Color.parseColor("#28FFFFFF")
        val chipBorder = if (isLightTopBar) borderColor else Color.parseColor("#66FFFFFF")
        val xpBg = if (isLightTopBar) Color.parseColor("#FEF3C7") else Color.parseColor("#40F59E0B")
        val xpInk = if (isLightTopBar) Color.parseColor("#92400E") else Color.WHITE
        val xpBorder = if (isLightTopBar) Color.parseColor("#FCD34D") else Color.parseColor("#99FACC15")

        binding.topAppBar.setBackgroundColor(topBarBg)
        binding.btnOpenNavDrawer.setTextColor(topBarInk)
        binding.tvTopBarTitle.setTextColor(topBarInk)
        listOf(binding.btnTopBarTarget, binding.btnTopBarStreak, binding.btnTopBarLeaderboard).forEach { chip ->
            chip.backgroundTintList = ColorStateList.valueOf(chipBg)
            chip.setTextColor(topBarInk)
            chip.strokeColor = ColorStateList.valueOf(chipBorder)
        }
        binding.btnTopBarXp.backgroundTintList = ColorStateList.valueOf(xpBg)
        binding.btnTopBarXp.setTextColor(xpInk)
        binding.btnTopBarXp.strokeColor = ColorStateList.valueOf(xpBorder)

        binding.rootContainer.setBackgroundColor(surfaceBg)

        // Notes / E-Books Mode Switch Bar & E-Books Views
        binding.notesModeSwitchBar.setBackgroundColor(panelBg)
        binding.notesModeSwitchDivider.setBackgroundColor(borderColor)
        styleNotesModeSwitchButtons(brandSolid, primaryInk, borderColor)
        listOf(
            binding.btnNotesQuickNotices,
            binding.btnNotesQuickSettings,
            binding.btnUnitsQuickNotices,
            binding.btnUnitsQuickSettings,
            binding.btnEbooksQuickNotices,
            binding.btnEbooksQuickSettings
        ).forEach { btn ->
            btn.setTextColor(primaryInk)
            btn.strokeColor = ColorStateList.valueOf(borderColor)
        }
        binding.ebooksSubjectsView.setBackgroundColor(surfaceBg)
        binding.tvEbooksLandingTitle.setTextColor(primaryInk)
        binding.tvEbooksLandingSub.setTextColor(secondaryInk)
        binding.ebooksSubpageView.setBackgroundColor(surfaceBg)
        binding.ebooksSubpageHeader.setBackgroundColor(panelBg)
        binding.ebooksSubpageDivider.setBackgroundColor(borderColor)
        binding.btnEbooksSubpageBack.setTextColor(primaryInk)
        binding.btnEbooksSubpageBack.strokeColor = ColorStateList.valueOf(borderColor)
        binding.tvEbooksSubpageTitle.setTextColor(primaryInk)

        // Notes Level 1: Subjects Landing
        binding.notesSubjectsLanding.setBackgroundColor(surfaceBg)
        binding.tvNotesLandingTitle.setTextColor(primaryInk)
        binding.tvNotesLandingSub.setTextColor(secondaryInk)

        // Notes Level 2: Units Browser
        binding.notesUnitsBrowser.setBackgroundColor(surfaceBg)
        binding.notesUnitsTopBar.setBackgroundColor(panelBg)
        binding.notesUnitsDivider.setBackgroundColor(borderColor)
        binding.tvNotesUnitsSubjectTitle.setTextColor(primaryInk)
        binding.btnNotesBackToSubjects.setTextColor(primaryInk)
        binding.btnNotesBackToSubjects.strokeColor = ColorStateList.valueOf(borderColor)
        binding.btnOpenMultiChapterPicker.setTextColor(accentColor)
        binding.btnOpenMultiChapterPicker.strokeColor = ColorStateList.valueOf(accentColor)
        binding.btnOpenFullBook.backgroundTintList = ColorStateList.valueOf(brandSolid)

        // Notes Level 3: Reader Control Bar & Reading Controls
        binding.notesReaderControlBar.setBackgroundColor(panelBg)
        binding.notesControlDivider.setBackgroundColor(borderColor)
        binding.btnNotesBackToUnits.setTextColor(primaryInk)
        binding.btnNotesBackToUnits.strokeColor = ColorStateList.valueOf(borderColor)
        binding.btnToggleFullScreen.setTextColor(primaryInk)
        binding.btnToggleFullScreen.strokeColor = ColorStateList.valueOf(borderColor)
        binding.btnChapterUnitPicker.setBackgroundColor(inputBg)
        binding.tvActiveChapterUnitLabel.setTextColor(primaryInk)
        binding.tvChapterPickerChevron.setTextColor(accentColor)

        binding.notesReadingControlsBar.setBackgroundColor(inputBg)
        binding.tvQuickFontVal.setTextColor(primaryInk)
        listOf(
            binding.btnQuickFontMinus,
            binding.btnQuickFontPlus,
            binding.btnQuickFontStyle,
            binding.btnQuickLineSpacing,
            binding.btnQuickPyqFilter,
            binding.btnQuickSections
        ).forEach { btn ->
            btn.setTextColor(primaryInk)
            btn.strokeColor = ColorStateList.valueOf(borderColor)
        }
        binding.btnToggleReadingControls.setTextColor(accentColor)
        binding.btnToggleReadingControls.strokeColor = ColorStateList.valueOf(accentColor)

        binding.chapterSearchBar.setBackgroundColor(inputBg)
        binding.etChapterSearchInput.setTextColor(primaryInk)
        binding.etChapterSearchInput.setHintTextColor(secondaryInk)
        binding.tvSearchMatchCount.setTextColor(secondaryInk)
        listOf(binding.btnSearchPrev, binding.btnSearchNext, binding.btnSearchClose).forEach {
            it.setTextColor(primaryInk)
        }

        listOf(
            binding.btnJumpTheory,
            binding.btnJumpTables,
            binding.btnJumpPyqs,
            binding.btnToggleChapterSearch,
            binding.btnCompleteChapter,
            binding.btnBookmarkChapter
        ).forEach { btn ->
            btn.setTextColor(primaryInk)
            btn.strokeColor = ColorStateList.valueOf(borderColor)
        }
        binding.btnOpenPrintStudio.backgroundTintList = ColorStateList.valueOf(brandSolid)
        binding.btnQuickSharePdf.setTextColor(accentColor)
        binding.btnQuickSharePdf.strokeColor = ColorStateList.valueOf(accentColor)
        binding.btnExitFullScreen.backgroundTintList = ColorStateList.valueOf(brandSolid)

        renderNotesSubjectsLanding()
        if (notesLevel == NotesLevel.UNITS) {
            renderNotesUnitsBrowser()
        }
        if (notesMode == NotesMode.EBOOKS) {
            if (activeEbookSubjectId != null) renderEbooksChaptersSubpage()
            else renderEbooksSubjectsLanding()
        }
        updateBookmarkButtonUi()
        updateCompleteChapterButtonUi()
        updateTopBarVisibility()

        binding.bottomNav.setBackgroundColor(panelBg)
        val navIconColors = ColorStateList(
            arrayOf(intArrayOf(android.R.attr.state_checked), intArrayOf()),
            intArrayOf(accentColor, secondaryInk)
        )
        binding.bottomNav.itemIconTintList = navIconColors
        binding.bottomNav.itemTextColor = navIconColors

        // Instant system bars synchronization across all 6 themes (no Activity recreate flicker)
        if (liveExamStatusBarOverride == null) {
            @Suppress("DEPRECATION")
            run {
                window.statusBarColor = topBarBg
                window.navigationBarColor = panelBg
            }
            WindowInsetsControllerCompat(window, binding.rootContainer).apply {
                isAppearanceLightStatusBars = isLightTopBar
                isAppearanceLightNavigationBars = isLightColorInt(panelBg)
            }
        }

        val portalZoom = (AppPreferences.getUiScale(this) * 100f).toInt().coerceIn(85, 130)
        listOf(binding.dashboardWebView, binding.revisionWebView, binding.testsWebView).forEach { wv ->
            wv.setBackgroundColor(surfaceBg)
            runCatching { wv.settings.textZoom = portalZoom }
        }
        // notesWebView ALWAYS stays pure white #FFFFFF and 100% zoom for A4 print fidelity
        binding.notesWebView.setBackgroundColor(Color.WHITE)

        if (pushToWebViews) {
            pushNativeStateToWebViews()
        }
        FloatingAiTutorService.refreshThemeIfRunning(this)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebViews() {
        val bridge = WebAppBridge()
        val initialSurfaceBg = resolveNativeThemePalette().surfaceBg

        fun setupCommon(webView: WebView, allowZoom: Boolean, forceLightOnly: Boolean) {
            webView.setBackgroundColor(if (forceLightOnly) Color.WHITE else initialSurfaceBg)
            val ws = runCatching { webView.settings }.getOrNull() ?: run {
                showActionError("Web content is unavailable on this device.")
                return
            }
            ws.javaScriptEnabled = true
            ws.domStorageEnabled = true
            ws.allowFileAccess = true
            ws.allowContentAccess = false
            @Suppress("DEPRECATION")
            ws.allowFileAccessFromFileURLs = false
            @Suppress("DEPRECATION")
            ws.allowUniversalAccessFromFileURLs = false
            ws.setGeolocationEnabled(false)
            @Suppress("DEPRECATION")
            ws.savePassword = false
            @Suppress("DEPRECATION")
            ws.saveFormData = false
            ws.builtInZoomControls = allowZoom
            ws.displayZoomControls = false
            ws.useWideViewPort = allowZoom
            ws.loadWithOverviewMode = allowZoom
            ws.textZoom = 100
            ws.cacheMode = WebSettings.LOAD_NO_CACHE
            ws.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW

            if (forceLightOnly) {
                if (WebViewFeature.isFeatureSupported(WebViewFeature.ALGORITHMIC_DARKENING)) {
                    WebSettingsCompat.setAlgorithmicDarkeningAllowed(ws, false)
                }
                if (WebViewFeature.isFeatureSupported(WebViewFeature.FORCE_DARK)) {
                    @Suppress("DEPRECATION")
                    WebSettingsCompat.setForceDark(ws, WebSettingsCompat.FORCE_DARK_OFF)
                }
            }
            webView.addJavascriptInterface(bridge, "AndroidBridge")
            webView.addJavascriptInterface(bridge, "NativeBridge")
        }

        fun isAllowedLocalWebViewUrl(rawUrl: String): Boolean {
            if (rawUrl == "about:blank") return true
            val decoded = runCatching { Uri.decode(rawUrl) }.getOrDefault(rawUrl)
            if (rawUrl.contains("..") || rawUrl.contains("\\") || rawUrl.contains("\u0000") ||
                decoded.contains("..") || decoded.contains("\\") || decoded.contains("\u0000")
            ) {
                return false
            }
            val parsed = runCatching { Uri.parse(rawUrl) }.getOrNull() ?: return false
            if (!parsed.scheme.equals("file", ignoreCase = true)) return false
            val uriPath = parsed.path ?: return false
            if (uriPath == "/android_asset/" || uriPath.startsWith("/android_asset/")) {
                return true
            }
            return runCatching {
                val otaDir = File(filesDir, "ota_bundle").canonicalFile
                val target = File(uriPath).canonicalFile
                target.path.startsWith(otaDir.path + File.separator)
            }.getOrDefault(false)
        }

        fun isSafeInlineImageDataUrl(rawUrl: String): Boolean {
            val lower = rawUrl.trim().lowercase(Locale.US)
            return lower.startsWith("data:image/png;base64,") ||
                lower.startsWith("data:image/jpeg;base64,") ||
                lower.startsWith("data:image/jpg;base64,") ||
                lower.startsWith("data:image/webp;base64,")
        }

        fun shouldInterceptSafeWebViewRequest(request: WebResourceRequest?): WebResourceResponse? {
            val rawUrl = request?.url?.toString()?.trim().orEmpty()
            if (rawUrl.isEmpty() || isAllowedLocalWebViewUrl(rawUrl) || isSafeInlineImageDataUrl(rawUrl)) {
                return null
            }
            return WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(ByteArray(0)))
        }

        fun handleSafeWebViewOverride(request: WebResourceRequest?): Boolean {
            val rawUrl = request?.url?.toString()?.trim().orEmpty()
            if (rawUrl.isEmpty()) return true
            if (isAllowedLocalWebViewUrl(rawUrl)) return false
            if (rawUrl.startsWith("https://")) {
                runOnUiThread {
                    if (!isFinishing && !isDestroyed) {
                        runCatching {
                            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(rawUrl)))
                        }
                    }
                }
            }
            // Block javascript:, data:, content:, http:, and unauthorized file:// navigations inside WebView
            return true
        }

        setupCommon(binding.dashboardWebView, allowZoom = false, forceLightOnly = true)
        setupCommon(binding.notesWebView, allowZoom = true, forceLightOnly = true)
        setupCommon(binding.revisionWebView, allowZoom = false, forceLightOnly = true)
        setupCommon(binding.testsWebView, allowZoom = false, forceLightOnly = true)

        binding.dashboardWebView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean =
                handleSafeWebViewOverride(request)

            override fun shouldInterceptRequest(view: WebView?, request: WebResourceRequest?): WebResourceResponse? =
                shouldInterceptSafeWebViewRequest(request)

            override fun onRenderProcessGone(view: WebView?, detail: android.webkit.RenderProcessGoneDetail?): Boolean =
                handleWebViewRendererGone(view, "Dashboard")

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                if (isFinishing || isDestroyed) return
                dashboardWebViewReady = true
                pushNativeStateToWebView(view)
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: android.webkit.WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame == true) showWebViewError(view, "Dashboard")
            }
        }

        binding.notesWebView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean =
                handleSafeWebViewOverride(request)

            override fun shouldInterceptRequest(view: WebView?, request: WebResourceRequest?): WebResourceResponse? =
                shouldInterceptSafeWebViewRequest(request)

            override fun onRenderProcessGone(view: WebView?, detail: android.webkit.RenderProcessGoneDetail?): Boolean =
                handleWebViewRendererGone(view, "Notes")

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                if (isFinishing || isDestroyed) return
                if (url != expectedNotesUrl) return
                notesDocumentReady = true
                notesRenderedOnce = true
                binding.notesLoadingIndicator.visibility = View.GONE
                pendingNotesAction?.also { action ->
                    pendingNotesAction = null
                    runUiSafely("Continue PDF action") { action() }
                }
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: android.webkit.WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame == true) {
                    binding.notesLoadingIndicator.visibility = View.GONE
                    notesDocumentReady = false
                    showWebViewError(view, "Notes")
                }
            }
        }

        binding.revisionWebView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean =
                handleSafeWebViewOverride(request)

            override fun shouldInterceptRequest(view: WebView?, request: WebResourceRequest?): WebResourceResponse? =
                shouldInterceptSafeWebViewRequest(request)

            override fun onRenderProcessGone(view: WebView?, detail: android.webkit.RenderProcessGoneDetail?): Boolean =
                handleWebViewRendererGone(view, "Revision")

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                if (isFinishing || isDestroyed) return
                revisionWebViewReady = true
                binding.revisionLoadingIndicator.visibility = View.GONE
                pushNativeStateToWebView(view)
                val pending = pendingRevisionContext
                if (pending != null) {
                    pendingRevisionContext = null
                    dispatchRevisionContextJs(pending.first, pending.second)
                }
                if (pendingOpenFormulaSheet) {
                    pendingOpenFormulaSheet = false
                    view?.evaluateJavascript(
                        "if (typeof window.openFormulaPocketSheet === 'function') window.openFormulaPocketSheet();",
                        null
                    )
                }
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: android.webkit.WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame == true) {
                    revisionWebViewReady = false
                    binding.revisionLoadingIndicator.visibility = View.GONE
                    showWebViewError(view, "Quick Revision")
                }
            }
        }

        binding.testsWebView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean =
                handleSafeWebViewOverride(request)

            override fun shouldInterceptRequest(view: WebView?, request: WebResourceRequest?): WebResourceResponse? =
                shouldInterceptSafeWebViewRequest(request)

            override fun onRenderProcessGone(view: WebView?, detail: android.webkit.RenderProcessGoneDetail?): Boolean =
                handleWebViewRendererGone(view, "Practice sets")

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                if (isFinishing || isDestroyed) return
                testsWebViewReady = true
                binding.testsLoadingIndicator.visibility = View.GONE
                pushNativeStateToWebView(view)
                val pending = pendingTestLaunchPayload
                if (pending != null) {
                    pendingTestLaunchPayload = null
                    dispatchTestLaunchJs(pending)
                }
                binding.testsWebView.visibility = View.VISIBLE
                if (pendingOpenTestHistoryHub) {
                    pendingOpenTestHistoryHub = false
                    view?.evaluateJavascript(
                        "if (typeof window.openTestHistoryHub === 'function') window.openTestHistoryHub();",
                        null
                    )
                }
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: android.webkit.WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame == true) {
                    testsWebViewReady = false
                    binding.testsLoadingIndicator.visibility = View.GONE
                    showWebViewError(view, "Practice sets")
                }
            }
        }
    }

    private fun loadDashboardPortal() {
        if (dashboardPortalLoaded || isFinishing || isDestroyed) return
        try {
            dashboardPortalLoaded = true
            binding.dashboardWebView.loadUrl(OtaBundleManager.resolveExamPortalUrl(this, "dashboard"))
        } catch (ex: Exception) {
            dashboardPortalLoaded = false
            Log.e("MainActivity", "Unable to load the dashboard portal", ex)
            showActionError("Dashboard could not be loaded.")
        }
    }

    private fun loadRevisionPortal() {
        if (revisionPortalLoaded || revisionPortalLoadJob?.isActive == true || isFinishing || isDestroyed) return
        binding.revisionLoadingIndicator.visibility = View.VISIBLE
        revisionPortalLoadJob = lifecycleScope.launch {
            try {
                withContext(Dispatchers.IO) {
                    repository.getSubjectsIndexRawJson()
                }
                if (isFinishing || isDestroyed) return@launch
                revisionPortalLoaded = true
                binding.revisionWebView.loadUrl(OtaBundleManager.resolveExamPortalUrl(this@MainActivity, "revision"))
            } catch (ex: kotlinx.coroutines.CancellationException) {
                throw ex
            } catch (ex: Exception) {
                revisionPortalLoaded = false
                binding.revisionLoadingIndicator.visibility = View.GONE
                Log.e("MainActivity", "Unable to load Quick Revision portal", ex)
                showActionError("Quick Revision could not be loaded.")
            }
        }
    }

    private fun loadTestsPortal() {
        if (testsPortalLoaded || testsPortalLoadJob?.isActive == true || isFinishing || isDestroyed) return
        binding.testsLoadingIndicator.visibility = View.VISIBLE
        testsPortalLoadJob = lifecycleScope.launch {
            try {
                withContext(Dispatchers.IO) {
                    repository.getSubjectsIndexRawJson()
                }
                if (isFinishing || isDestroyed) return@launch
                testsPortalLoaded = true
                binding.testsWebView.loadUrl(OtaBundleManager.resolveExamPortalUrl(this@MainActivity, "tests"))
            } catch (ex: kotlinx.coroutines.CancellationException) {
                throw ex
            } catch (ex: Exception) {
                testsPortalLoaded = false
                binding.testsLoadingIndicator.visibility = View.GONE
                Log.e("MainActivity", "Unable to prepare practice data", ex)
                showActionError("Practice sets could not be loaded.")
            }
        }
    }

    private fun handleWebViewRendererGone(view: WebView?, section: String): Boolean {
        Log.e("MainActivity", "$section WebView renderer exited")
        when (section) {
            "Dashboard" -> dashboardWebViewReady = false
            "Revision" -> {
                revisionWebViewReady = false
                revisionPortalLoaded = false
                binding.revisionLoadingIndicator.visibility = View.GONE
            }
            "Notes" -> {
                notesDocumentReady = false
                notesRenderedOnce = false
                binding.notesLoadingIndicator.visibility = View.GONE
            }
            else -> {
                testsWebViewReady = false
                testsPortalLoaded = false
                binding.testsLoadingIndicator.visibility = View.GONE
            }
        }
        if (view == null) return true

        val parent = view.parent as? ViewGroup
        parent?.removeView(view)
        runCatching { view.destroy() }
            .onFailure { Log.w("MainActivity", "Could not destroy failed $section WebView", it) }

        if (!isFinishing && !isDestroyed && rendererRecoveryAttempts == 0) {
            rendererRecoveryAttempts = 1
            recreate()
        } else if (parent != null) {
            val fallback = TextView(this).apply {
                text = "$section content stopped unexpectedly. Reopen this section to try again."
                setPadding(24, 24, 24, 24)
            }
            parent.addView(
                fallback,
                ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
            )
            showActionError("$section content stopped. The app is still running.")
        }
        return true
    }

    private fun showWebViewError(view: WebView?, section: String) {
        Log.e("MainActivity", "$section page failed to load")
        val safeView = view ?: return
        val html = "<!doctype html><meta charset=\"utf-8\"><body style=\"font:16px sans-serif;padding:24px;color:#334155\">$section could not be loaded. Please close and reopen this section.</body>"
        runCatching {
            safeView.loadDataWithBaseURL("file:///android_asset/", html, "text/html", "UTF-8", null)
        }.onFailure { Log.e("MainActivity", "Unable to display WebView fallback", it) }
    }

    private fun setupTopBar() {
        applyMediumLocalizationToChrome()
        setSafeClickListener(binding.btnOpenNavDrawer, "Open Navigation Drawer") {
            showNavigationDrawerDialog()
        }
        setSafeClickListener(binding.btnOpenNotices, "Open Official BSEB 2027 Notices") {
            showOfficialBsebNoticesDrawer()
        }
        setSafeClickListener(binding.btnQuickThemeToggle, "Switch Reading Theme") {
            val next = AppPreferences.cycleStudyReadingTheme(this)
            applyLiveThemeToUi()
            val isEn = printState.studyMedium == StudyMedium.ENGLISH
            val msg = when (next) {
                AppThemeMode.EDITORIAL -> if (isEn) "📜 Editorial Paper" else "📜 एडिटोरियल पेपर थीम"
                AppThemeMode.SEPIA -> if (isEn) "📖 Warm Sepia" else "📖 वॉर्म सेपिया थीम"
                AppThemeMode.MIDNIGHT -> if (isEn) "🌑 Midnight Slate" else "🌑 मिडनाइट स्लेट थीम"
                AppThemeMode.AMOLED_DARK, AppThemeMode.CYBER -> if (isEn) "✦ AbhyasOS Obsidian Dark" else "✦ AbhyasOS ऑब्सीडियन डार्क"
                else -> if (isEn) "☀️ AbhyasOS Studio Light" else "☀️ AbhyasOS स्टूडियो लाइट"
            }
            Toast.makeText(this, msg, Toast.LENGTH_SHORT).show()
        }
        setSafeClickListener(binding.btnToggleFloatingAi, "Toggle Floating AI Explainer") {
            handleToggleFloatingAiTutor("")
        }
        setSafeClickListener(binding.btnTopBarTarget, "Open Daily Target Setup") {
            if (binding.bottomNav.selectedItemId != R.id.nav_dashboard) {
                binding.bottomNav.selectedItemId = R.id.nav_dashboard
            }
            if (dashboardWebViewReady) {
                binding.dashboardWebView.evaluateJavascript(
                    "if (window.openTargetSetupModal) window.openTargetSetupModal();",
                    null
                )
            }
        }
        setSafeClickListener(binding.btnTopBarStreak, "Open Study Streak Breakdown") {
            if (binding.bottomNav.selectedItemId != R.id.nav_dashboard) {
                binding.bottomNav.selectedItemId = R.id.nav_dashboard
            }
            if (dashboardWebViewReady) {
                binding.dashboardWebView.evaluateJavascript(
                    "if (window.openStreakBreakdownModal) window.openStreakBreakdownModal();",
                    null
                )
            }
        }
        setSafeClickListener(binding.btnTopBarXp, "Open Study XP Breakdown") {
            if (binding.bottomNav.selectedItemId != R.id.nav_dashboard) {
                binding.bottomNav.selectedItemId = R.id.nav_dashboard
            }
            if (dashboardWebViewReady) {
                binding.dashboardWebView.evaluateJavascript(
                    "if (window.openXpBreakdownModal) window.openXpBreakdownModal();",
                    null
                )
            }
        }
        setSafeClickListener(binding.btnTopBarLeaderboard, "Open All-Bihar Leaderboard") {
            if (binding.bottomNav.selectedItemId != R.id.nav_dashboard) {
                binding.bottomNav.selectedItemId = R.id.nav_dashboard
            }
            if (dashboardWebViewReady) {
                binding.dashboardWebView.evaluateJavascript(
                    "if (window.openLeaderboardModal) window.openLeaderboardModal();",
                    null
                )
            }
        }
        setSafeClickListener(binding.btnOpenSettings, "Open Settings") {
            openSettingsScreen()
        }
        refreshTopBarStreakBadge()
        refreshTopBarTargetBadge(0, 3)
        binding.btnTopBarXp.text = "⭐ 0 XP"
        val installBannerClick: () -> Unit = {
            val ready = GitHubUpdater.getDownloadedReadyApk(this)
            if (ready != null) {
                launchReadyApkInstall(ready.first)
            } else {
                refreshUpdateReadyBanner()
            }
        }
        setSafeClickListener(binding.btnBannerInstallUpdate, "Install ready update", installBannerClick)
        setSafeClickListener(binding.updateReadyBanner, "Install ready update", installBannerClick)
        refreshUpdateReadyBanner()
    }

    private fun refreshTopBarStreakBadge() {
        val streak = try {
            val obj = JSONObject(AppPreferences.getAnalyticsJson(this))
            obj.optInt("streakDays", 1).coerceAtLeast(1)
        } catch (_: Exception) {
            1
        }
        binding.btnTopBarStreak.text = "🔥 ${streak}d"
    }

    private fun refreshTopBarTargetBadge(done: Int, total: Int) {
        val safeTotal = total.coerceAtLeast(1)
        val safeDone = done.coerceIn(0, safeTotal)
        binding.btnTopBarTarget.text = if (safeDone >= safeTotal) "🎯 ✓" else "🎯 ${safeDone}/${safeTotal}"
    }

    private fun shareInstalledApkFromMain() {
        Toast.makeText(
            this,
            if (printState.studyMedium == StudyMedium.ENGLISH) "Preparing APK to share..." else "शेयर करने के लिए APK तैयार हो रहा है...",
            Toast.LENGTH_SHORT
        ).show()
        lifecycleScope.launch {
            try {
                val apkFile = ApkShareHelper.prepareInstalledApk(this@MainActivity)
                if (!isFinishing && !isDestroyed) {
                    ApkShareHelper.launchApkShareChooser(this@MainActivity, apkFile)
                }
            } catch (ex: kotlinx.coroutines.CancellationException) {
                throw ex
            } catch (ex: Exception) {
                Log.e("MainActivity", "Could not share installed APK", ex)
                if (!isFinishing && !isDestroyed) {
                    showActionError("Could not share APK: ${ex.localizedMessage ?: "Unknown error"}")
                }
            }
        }
    }

    private fun applyMediumLocalizationToChrome() {
        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        val displayUserName = AppPreferences.getStudentName(this).trim()
            .ifBlank { "Tanveer" }
        val firstName = displayUserName.split(Regex("\\s+")).firstOrNull()?.takeIf { it.isNotBlank() } ?: "Tanveer"
        val hour = java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY)
        val greeting = if (isEn) {
            when {
                hour < 12 -> "Good Morning"
                hour < 17 -> "Good Afternoon"
                else -> "Good Evening"
            }
        } else {
            when {
                hour < 12 -> "सुप्रभात"
                hour < 17 -> "नमस्कार"
                else -> "शुभ संध्या"
            }
        }
        binding.tvTopBarTitle.text = "$greeting, $firstName"
        binding.bottomNav.menu.findItem(R.id.nav_dashboard)?.title = if (isEn) "Dashboard" else "डैशबोर्ड"
        binding.bottomNav.menu.findItem(R.id.nav_notes)?.title = if (isEn) "Notes & E-Books" else "नोट्स व ई-बुक"
        binding.bottomNav.menu.findItem(R.id.nav_revision)?.title = if (isEn) "Revision" else "रिवीज़न"
        binding.bottomNav.menu.findItem(R.id.nav_tests)?.title = if (isEn) "Tests" else "टेस्ट व सेट्स"

        binding.btnNotesModeA4.text = if (isEn) "📝 A4 Chapter Notes" else "📝 A4 चैप्टर नोट्स"
        binding.btnNotesModeEbooks.text = if (isEn) "📚 NCERT / BSEB E-Books" else "📚 NCERT / BSEB ई-बुक"
        binding.tvEbooksLandingTitle.text = if (isEn) "NCERT / BSEB E-Books" else "NCERT / BSEB ई-बुक"
        binding.tvEbooksLandingSub.text = if (isEn) {
            "Official NCERT chapters + BSEB rationalized syllabus chapters saved offline."
        } else {
            "आधिकारिक NCERT अध्याय + बिहार बोर्ड पाठ्यक्रम के सभी अध्याय (ऑफ़लाइन PDF)।"
        }

        binding.tvNotesLandingTitle.text = if (isEn) "A4 Notes & PDF Studio" else "A4 नोट्स और PDF स्टूडियो"
        binding.tvNotesLandingSub.text = if (isEn) {
            "Choose a subject to explore units and open clean A4 study sheets."
        } else {
            "इकाइयाँ और अध्याय देखने के लिए कोई विषय चुनें।"
        }
        binding.btnNotesBackToSubjects.text = "‹"
        binding.btnOpenMultiChapterPicker.text = if (isEn) "🎯 Custom Study" else "🎯 कस्टम अध्ययन"
        binding.btnOpenFullBook.text = if (isEn) "📄 PDF Builder" else "📄 PDF स्टूडियो"
        binding.btnToggleReadingControls.text = if (isEn) "📖 Reading Controls" else "📖 पठन नियंत्रण"
        binding.btnOpenPrintStudio.text = if (isEn) "🖨️ Print Studio" else "🖨️ प्रिंट स्टूडियो"
        binding.btnQuickDownloadPdf.text = if (isEn) "📥 PDF" else "📥 PDF"
        binding.btnQuickSharePdf.text = if (isEn) "📤 Share" else "📤 शेयर"
        binding.btnBannerInstallUpdate.text = if (isEn) "Install" else "इंस्टॉल"
        binding.btnJumpTheory.text = if (isEn) "Theory" else "थ्योरी"
        binding.btnJumpTables.text = if (isEn) "Tables & SVGs" else "सारणी व चित्र"
        binding.btnJumpPyqs.text = if (isEn) "2011–2026 PYQs" else "2011–2026 PYQ"
        binding.btnToggleChapterSearch.text = if (isEn) "🔍 Search" else "🔍 खोजें"
        binding.btnNotesBackToUnits.text = "‹"
        binding.btnToggleFullScreen.text = if (isEn) "⛶ Full Screen" else "⛶ फ़ुल स्क्रीन"
        binding.btnToggleNotesToolsDrawer.visibility = View.GONE
        binding.notesToolsDrawer.visibility = View.GONE
        refreshTopBarStreakBadge()
        binding.etChapterSearchInput.hint = if (isEn) "Search inside chapter..." else "अध्याय में खोजें..."
        binding.btnExitFullScreen.text = if (isEn) "✕ Exit Full Screen" else "✕ फुल स्क्रीन बंद करें"
        syncQuickReadingControlsUi()
    }

    private fun updateNotesTabModeVisibility() {
        val isEbooks = notesMode == NotesMode.EBOOKS
        val showModeBar = (!isEbooks && notesLevel == NotesLevel.SUBJECTS) || (isEbooks && activeEbookSubjectId == null)
        binding.notesModeSwitchBar.visibility = if (showModeBar) View.VISIBLE else View.GONE
        binding.notesModeSwitchDivider.visibility = if (showModeBar) View.VISIBLE else View.GONE

        binding.notesSubjectsLanding.visibility = if (!isEbooks && notesLevel == NotesLevel.SUBJECTS) View.VISIBLE else View.GONE
        binding.notesUnitsBrowser.visibility = if (!isEbooks && notesLevel == NotesLevel.UNITS) View.VISIBLE else View.GONE
        binding.notesReaderStage.visibility = if (!isEbooks && notesLevel == NotesLevel.READER) View.VISIBLE else View.GONE
        binding.ebooksSubjectsView.visibility = if (isEbooks && activeEbookSubjectId == null) View.VISIBLE else View.GONE
        binding.ebooksSubpageView.visibility = if (isEbooks && activeEbookSubjectId != null) View.VISIBLE else View.GONE
    }

    private fun setNotesMode(mode: NotesMode) {
        notesMode = mode
        if (mode == NotesMode.EBOOKS) {
            activeEbookSubjectId = null
            renderEbooksSubjectsLanding()
        } else {
            showNotesLevel(notesLevel)
        }
        updateNotesTabModeVisibility()
        applyLiveThemeToUi()
    }

    private fun openEbooksSubjectSubpage(subjectId: String?) {
        activeEbookSubjectId = subjectId
        updateNotesTabModeVisibility()
        if (subjectId != null) {
            renderEbooksChaptersSubpage()
        } else {
            renderEbooksSubjectsLanding()
        }
    }

    private fun showNotesLevel(level: NotesLevel) {
        if (level != NotesLevel.READER && isFullScreenReading) {
            toggleFullScreenReadingMode(false)
        }
        notesLevel = level
        updateNotesTabModeVisibility()

        when (level) {
            NotesLevel.SUBJECTS -> renderNotesSubjectsLanding()
            NotesLevel.UNITS -> renderNotesUnitsBrowser()
            NotesLevel.READER -> {
                updateChapterUnitPickerLabel()
                updateBookmarkButtonUi()
                updateCompleteChapterButtonUi()
                syncQuickReadingControlsUi()
            }
        }
    }

    private fun updateTopBarVisibility() {
        val showTopBar = activeTabId == R.id.nav_dashboard && !isFullScreenReading && !isExamModeActive
        binding.topAppBar.visibility = if (showTopBar) View.VISIBLE else View.GONE
        val minExamTopPad = if (isExamModeActive) (8 * resources.displayMetrics.density).roundToInt() else 0
        val topPad = if (showTopBar || isFullScreenReading) 0 else maxOf(lastStatusBarTopInset, minExamTopPad)
        binding.tabContentContainer.setPadding(0, topPad, 0, 0)
        val pal = resolveNativeThemePalette()
        val isNotesReaderPaper = activeTabId == R.id.nav_notes && notesMode == NotesMode.A4_NOTES && notesLevel == NotesLevel.READER
        val defaultStatusColor = when {
            isNotesReaderPaper -> Color.WHITE
            showTopBar -> pal.topBarBg
            else -> pal.surfaceBg
        }
        val statusBarColor = if (isExamModeActive) (liveExamStatusBarOverride ?: defaultStatusColor) else defaultStatusColor
        val navBarColor = if (isExamModeActive) (liveExamStatusBarOverride ?: pal.surfaceBg) else pal.surfaceBg
        val lightStatus = if (isExamModeActive) {
            liveExamLightBarsOverride ?: isLightColorInt(statusBarColor)
        } else {
            isLightColorInt(statusBarColor)
        }
        val lightNav = if (isExamModeActive) {
            liveExamLightBarsOverride ?: !pal.isDark
        } else {
            !pal.isDark
        }
        @Suppress("DEPRECATION")
        run {
            window.statusBarColor = statusBarColor
            window.navigationBarColor = navBarColor
        }
        WindowInsetsControllerCompat(window, binding.rootContainer).apply {
            isAppearanceLightStatusBars = lightStatus
            isAppearanceLightNavigationBars = lightNav
        }
    }

    private fun applyImmersiveExamSystemBars(hide: Boolean) {
        val controller = WindowInsetsControllerCompat(window, window.decorView)
        if (hide) {
            controller.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            controller.hide(WindowInsetsCompat.Type.systemBars())
        } else {
            controller.show(WindowInsetsCompat.Type.systemBars())
        }
    }

    private fun buildExamEnvironmentStatusJson(): String {
        var isOnline = false
        var networkType = "none"
        runCatching {
            val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager
            if (cm != null) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    val net = cm.activeNetwork
                    val caps = if (net != null) cm.getNetworkCapabilities(net) else null
                    if (caps != null && caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)) {
                        isOnline = true
                        networkType = when {
                            caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) -> "wifi"
                            caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) -> "cellular"
                            else -> "other"
                        }
                    }
                } else {
                    @Suppress("DEPRECATION")
                    val info = cm.activeNetworkInfo
                    if (info != null && info.isConnected) {
                        isOnline = true
                        networkType = info.typeName.orEmpty().lowercase(Locale.ROOT)
                    }
                }
            }
        }
        val dndGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            runCatching {
                val nm = getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                nm?.isNotificationPolicyAccessGranted == true
            }.getOrDefault(false)
        } else {
            true
        }
        val dndActive = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            runCatching {
                val nm = getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                val f = nm?.currentInterruptionFilter ?: NotificationManager.INTERRUPTION_FILTER_ALL
                f != NotificationManager.INTERRUPTION_FILTER_ALL && f != NotificationManager.INTERRUPTION_FILTER_UNKNOWN
            }.getOrDefault(false)
        } else {
            false
        }
        val screenPinned = runCatching {
            val am = getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                am?.lockTaskModeState != ActivityManager.LOCK_TASK_MODE_NONE
            } else {
                @Suppress("DEPRECATION")
                am?.isInLockTaskMode == true
            }
        }.getOrDefault(false)
        return JSONObject().apply {
            put("isOnline", isOnline)
            put("isOffline", !isOnline)
            put("networkType", networkType)
            put("dndGranted", dndGranted)
            put("dndActive", dndActive)
            put("isDndEnabled", dndActive)
            put("screenPinned", screenPinned)
            put("isScreenPinned", screenPinned)
            put("fullscreenActive", isExamLockActive)
            put("isImmersive", isExamLockActive)
            put("isLocked", isExamLockActive)
            put("isNativeAndroid", true)
        }.toString()
    }

    private fun enterNativeExamLockMode(enableScreenPinning: Boolean, enableDnd: Boolean) {
        isExamLockActive = true
        applyExamModeUi(true)
        applyImmersiveExamSystemBars(true)
        if (enableDnd && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            runCatching {
                val nm = getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                if (nm != null && nm.isNotificationPolicyAccessGranted) {
                    if (!dndModifiedForExam) {
                        previousDndFilter = nm.currentInterruptionFilter
                    }
                    nm.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_ALARMS)
                    dndModifiedForExam = true
                }
            }
        }
        if (enableScreenPinning) {
            runCatching {
                val am = getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
                val alreadyPinned = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    am?.lockTaskModeState != ActivityManager.LOCK_TASK_MODE_NONE
                } else {
                    @Suppress("DEPRECATION")
                    am?.isInLockTaskMode == true
                }
                if (!alreadyPinned) {
                    startLockTask()
                }
            }
        }
        val envJson = buildExamEnvironmentStatusJson()
        broadcastJsEvent(
            "if (typeof window.onNativeExamEnvStatus === 'function') window.onNativeExamEnvStatus(${JSONObject.quote(envJson)});"
        )
        dispatchNativeBridgeEvent("PROTECTION_STATE_CHANGED", envJson)
    }

    private fun exitNativeExamLockMode() {
        val wasLocked = isExamLockActive
        isExamLockActive = false
        applyImmersiveExamSystemBars(false)
        runCatching {
            val am = getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
            val isPinned = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                am?.lockTaskModeState != ActivityManager.LOCK_TASK_MODE_NONE
            } else {
                @Suppress("DEPRECATION")
                am?.isInLockTaskMode == true
            }
            if (isPinned) {
                stopLockTask()
            }
        }
        if (dndModifiedForExam && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            runCatching {
                val nm = getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                if (nm != null && nm.isNotificationPolicyAccessGranted) {
                    nm.setInterruptionFilter(previousDndFilter)
                }
            }
            dndModifiedForExam = false
        }
        if (wasLocked) {
            applyExamModeUi(false)
        }
        val envJson = buildExamEnvironmentStatusJson()
        broadcastJsEvent(
            "if (typeof window.onNativeExamEnvStatus === 'function') window.onNativeExamEnvStatus(${JSONObject.quote(envJson)});"
        )
        dispatchNativeBridgeEvent("PROTECTION_STATE_CHANGED", envJson)
    }

    private fun applyExamModeUi(active: Boolean) {
        isExamModeActive = active
        updateTopBarVisibility()
        binding.bottomNav.visibility = if (active || isFullScreenReading) View.GONE else View.VISIBLE
        if (active) {
            window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
            applyImmersiveExamSystemBars(true)
            if (FloatingAiTutorService.isRunning) {
                floatingAiPausedForExam = true
                FloatingAiTutorService.stop(this)
            }
            inAppTutorDialog?.dismiss()
        } else {
            liveExamStatusBarOverride = null
            liveExamLightBarsOverride = null
            window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
            stopNativeVoiceDictation(notifyJs = false)
            if (isExamLockActive) {
                exitNativeExamLockMode()
            } else {
                applyImmersiveExamSystemBars(false)
            }
            updateTopBarVisibility()
            updateKeepScreenAwake()
            if (floatingAiPausedForExam) {
                floatingAiPausedForExam = false
                if (AppPreferences.isFloatingAiBubbleEnabled(this) &&
                    (Build.VERSION.SDK_INT < Build.VERSION_CODES.M || Settings.canDrawOverlays(this))
                ) {
                    FloatingAiTutorService.start(this, "")
                }
            }
        }
    }

    private fun startNativeVoiceDictation(callbackId: String, langCode: String) {
        val safeLang = langCode.trim().ifBlank { "hi-IN" }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            broadcastJsEvent(
                "if (window.onNativeVoiceDictationState) window.onNativeVoiceDictationState(${JSONObject.quote(callbackId)}, 'error', 'Speech recognition not available on this device');"
            )
            return
        }
        val granted = ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
        if (!granted) {
            pendingVoiceCallbackId = callbackId
            pendingVoiceLangCode = safeLang
            audioPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
            return
        }
        launchNativeSpeechRecognizer(callbackId, safeLang)
    }

    private fun launchNativeSpeechRecognizer(callbackId: String, langCode: String) {
        stopNativeVoiceDictation(notifyJs = false)
        activeVoiceCallbackId = callbackId
        isVoiceListening = true
        try {
            val recognizer = SpeechRecognizer.createSpeechRecognizer(this)
            speechRecognizer = recognizer
            recognizer.setRecognitionListener(object : RecognitionListener {
                override fun onReadyForSpeech(params: Bundle?) {
                    broadcastJsEvent(
                        "if (window.onNativeVoiceDictationState) window.onNativeVoiceDictationState(${JSONObject.quote(callbackId)}, 'listening', '');"
                    )
                }

                override fun onBeginningOfSpeech() {}
                override fun onRmsChanged(rmsdB: Float) {}
                override fun onBufferReceived(buffer: ByteArray?) {}
                override fun onEndOfSpeech() {}

                override fun onError(error: Int) {
                    val msg = when (error) {
                        SpeechRecognizer.ERROR_AUDIO -> "Audio recording error"
                        SpeechRecognizer.ERROR_NO_MATCH -> "No speech recognized — try speaking clearly"
                        SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> "No speech heard"
                        SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "Microphone permission required"
                        SpeechRecognizer.ERROR_NETWORK, SpeechRecognizer.ERROR_NETWORK_TIMEOUT -> "Voice engine needs network or offline language pack"
                        else -> "Voice dictation stopped"
                    }
                    isVoiceListening = false
                    broadcastJsEvent(
                        "if (window.onNativeVoiceDictationState) window.onNativeVoiceDictationState(${JSONObject.quote(callbackId)}, 'error', ${JSONObject.quote(msg)});"
                    )
                }

                override fun onResults(results: Bundle?) {
                    val matches = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                    val best = matches?.firstOrNull()?.trim().orEmpty()
                    isVoiceListening = false
                    if (best.isNotEmpty()) {
                        broadcastJsEvent(
                            "if (window.onNativeVoiceDictationResult) window.onNativeVoiceDictationResult(${JSONObject.quote(callbackId)}, ${JSONObject.quote(best)}, true);"
                        )
                        val payload = JSONObject().apply {
                            put("callbackId", callbackId)
                            put("transcript", best)
                            put("isFinal", true)
                        }.toString()
                        dispatchNativeBridgeEvent("VOICE_RESULT", payload)
                    }
                    broadcastJsEvent(
                        "if (window.onNativeVoiceDictationState) window.onNativeVoiceDictationState(${JSONObject.quote(callbackId)}, 'stopped', '');"
                    )
                }

                override fun onPartialResults(partialResults: Bundle?) {
                    val matches = partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                    val partial = matches?.firstOrNull()?.trim().orEmpty()
                    if (partial.isNotEmpty()) {
                        broadcastJsEvent(
                            "if (window.onNativeVoiceDictationResult) window.onNativeVoiceDictationResult(${JSONObject.quote(callbackId)}, ${JSONObject.quote(partial)}, false);"
                        )
                        val payload = JSONObject().apply {
                            put("callbackId", callbackId)
                            put("transcript", partial)
                            put("isFinal", false)
                        }.toString()
                        dispatchNativeBridgeEvent("VOICE_PARTIAL", payload)
                    }
                }

                override fun onEvent(eventType: Int, params: Bundle?) {}
            })

            val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, langCode)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, langCode)
                putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
                putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, packageName)
            }
            recognizer.startListening(intent)
        } catch (ex: Exception) {
            Log.w("MainActivity", "SpeechRecognizer failed", ex)
            isVoiceListening = false
            broadcastJsEvent(
                "if (window.onNativeVoiceDictationState) window.onNativeVoiceDictationState(${JSONObject.quote(callbackId)}, 'error', 'Unable to start voice dictation');"
            )
        }
    }

    private fun stopNativeVoiceDictation(notifyJs: Boolean = true) {
        val prevCb = activeVoiceCallbackId
        isVoiceListening = false
        activeVoiceCallbackId = ""
        speechRecognizer?.let { rec ->
            runCatching { rec.stopListening() }
            runCatching { rec.cancel() }
            runCatching { rec.destroy() }
        }
        speechRecognizer = null
        if (notifyJs && prevCb.isNotBlank()) {
            broadcastJsEvent(
                "if (window.onNativeVoiceDictationState) window.onNativeVoiceDictationState(${JSONObject.quote(prevCb)}, 'stopped', '');"
            )
        }
    }

    private fun toggleFullScreenReadingMode(enabled: Boolean) {
        isFullScreenReading = enabled
        updateTopBarVisibility()
        binding.bottomNav.visibility = if (enabled || isExamModeActive) View.GONE else View.VISIBLE
        binding.notesReaderControlBar.visibility = if (enabled) View.GONE else View.VISIBLE
        binding.notesControlDivider.visibility = if (enabled) View.GONE else View.VISIBLE
        binding.btnExitFullScreen.visibility = if (enabled) View.VISIBLE else View.GONE
    }

    private fun renderNotesSubjectsLanding() {
        val container = binding.notesSubjectsGrid
        container.removeAllViews()
        val visible = visibleSubjectSummaries()
        if (visible.isEmpty()) return

        val dark = AppPreferences.isDarkThemeActive(this)
        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        val cardBg = if (dark) Color.parseColor("#0B0C0E") else Color.WHITE
        val cardStroke = if (dark) Color.parseColor("#222222") else ContextCompat.getColor(this, R.color.border_light)
        val primaryInk = if (dark) Color.WHITE else ContextCompat.getColor(this, R.color.text_primary_light)
        val secondaryInk = if (dark) Color.parseColor("#9CA3AF") else ContextCompat.getColor(this, R.color.text_secondary_light)
        val accentInk = if (dark) Color.parseColor("#5EEAD4") else ContextCompat.getColor(this, R.color.brand_topbar)
        val badgeBg = if (dark) Color.parseColor("#0F2E34") else ContextCompat.getColor(this, R.color.brand_teal_soft)

        val dp = resources.displayMetrics.density
        val gap = (10 * dp).roundToInt()

        var i = 0
        while (i < visible.size) {
            val row = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply { bottomMargin = gap }
            }

            for (col in 0..1) {
                val sub = visible.getOrNull(i + col)
                if (sub == null) {
                    val spacer = View(this).apply {
                        layoutParams = LinearLayout.LayoutParams(0, 1, 1f).apply {
                            if (col == 1) marginStart = gap
                        }
                    }
                    row.addView(spacer)
                    continue
                }

                val card = MaterialCardView(this).apply {
                    layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply {
                        if (col == 1) marginStart = gap
                    }
                    radius = 12 * dp
                    cardElevation = 0f
                    strokeWidth = (1 * dp).roundToInt().coerceAtLeast(1)
                    setCardBackgroundColor(cardBg)
                    strokeColor = cardStroke
                    isClickable = true
                    isFocusable = true
                    setOnClickListener {
                        runUiSafely("Open subject units") {
                            openSubjectUnitsBrowser(sub)
                        }
                    }
                }

                val inner = LinearLayout(this).apply {
                    orientation = LinearLayout.VERTICAL
                    val pad = (13 * dp).roundToInt()
                    setPadding(pad, pad, pad, pad)
                }

                val codePill = TextView(this).apply {
                    text = sub.shortCode
                    setTextColor(accentInk)
                    setBackgroundColor(badgeBg)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 10.5f)
                    setTypeface(null, Typeface.BOLD)
                    setPadding((7 * dp).roundToInt(), (2 * dp).roundToInt(), (7 * dp).roundToInt(), (2 * dp).roundToInt())
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.WRAP_CONTENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    )
                }

                val isUrdu = sub.id == "urdu"
                val titleView = TextView(this).apply {
                    text = when {
                        isUrdu -> if (isEn) "Urdu" else "उर्दू"
                        isEn -> sub.nameEnglish
                        else -> sub.nameHindi
                    }
                    setTextColor(primaryInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
                    setTypeface(null, Typeface.BOLD)
                    maxLines = 2
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply { topMargin = (8 * dp).roundToInt() }
                }

                val metaView = TextView(this).apply {
                    val unitCount = sub.units.size
                    val chCount = sub.chapterSummaries.size
                    text = if (isEn) {
                        "$unitCount Units · $chCount Chapters"
                    } else {
                        "$unitCount इकाइयाँ · $chCount अध्याय"
                    }
                    setTextColor(secondaryInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply { topMargin = (4 * dp).roundToInt() }
                }

                val completedCount = AppPreferences.getCompletedChapterCountForSubject(
                    this,
                    sub.id,
                    sub.chapterSummaries.map { it.id }.toSet()
                )
                val marksView = TextView(this).apply {
                    val completeText = when {
                        completedCount <= 0 -> sub.totalMarksLabel
                        isUrdu -> "✓ $completedCount/${sub.chapterSummaries.size} مکمل"
                        isEn -> "✓ $completedCount/${sub.chapterSummaries.size} Complete"
                        else -> "✓ $completedCount/${sub.chapterSummaries.size} पूर्ण"
                    }
                    text = completeText
                    setTextColor(
                        if (completedCount > 0) {
                            if (dark) Color.parseColor("#34D399") else Color.parseColor("#059669")
                        } else {
                            accentInk
                        }
                    )
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f)
                    setTypeface(null, Typeface.BOLD)
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply { topMargin = (4 * dp).roundToInt() }
                }

                inner.addView(codePill)
                inner.addView(titleView)
                inner.addView(metaView)
                inner.addView(marksView)
                card.addView(inner)
                row.addView(card)
            }
            container.addView(row)
            i += 2
        }
    }

    private fun openSubjectUnitsBrowser(summary: SubjectSummaryModel) {
        activeSubjectSummary = summary
        if (activeSubject?.id != summary.id) {
            activeSubject = summary.toFullModel(emptyList())
        }
        expandedUnitIds.clear()
        customSelectedChapterIds.clear()
        selectedNotesTopicIds.clear()
        activeFocusedTopicsByChapter = emptyMap()
        showNotesLevel(NotesLevel.UNITS)
    }

    private fun renderNotesUnitsBrowser() {
        val summary = activeSubjectSummary ?: return
        val container = binding.notesUnitsContainer
        container.removeAllViews()

        val dark = AppPreferences.isDarkThemeActive(this)
        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        val isUrdu = summary.id == "urdu"
        val useEnglish = !isUrdu && (summary.id == "english" || (isEn && AppPreferences.supportsMediumToggle(summary.id)))

        binding.tvNotesUnitsSubjectTitle.text = when {
            isUrdu -> if (isEn) "Urdu" else "उर्दू"
            useEnglish -> summary.nameEnglish
            else -> summary.nameHindi
        }

        val cardBg = if (dark) Color.parseColor("#0B0C0E") else Color.WHITE
        val cardStroke = if (dark) Color.parseColor("#222222") else ContextCompat.getColor(this, R.color.border_light)
        val dividerCol = if (dark) Color.parseColor("#1F2937") else ContextCompat.getColor(this, R.color.border_light)
        val primaryInk = if (dark) Color.WHITE else ContextCompat.getColor(this, R.color.text_primary_light)
        val secondaryInk = if (dark) Color.parseColor("#9CA3AF") else ContextCompat.getColor(this, R.color.text_secondary_light)
        val accentInk = if (dark) Color.parseColor("#5EEAD4") else ContextCompat.getColor(this, R.color.brand_topbar)
        val accentSoftBg = if (dark) Color.parseColor("#072227") else Color.parseColor("#E8F3F6")
        val bodySurfaceBg = if (dark) Color.parseColor("#050608") else Color.parseColor("#F5F7F9")
        val pillBg = if (dark) Color.parseColor("#111827") else Color.parseColor("#F1F5F9")
        val brandSolid = if (dark) Color.parseColor("#14B8A6") else ContextCompat.getColor(this, R.color.brand_topbar)

        val dp = resources.displayMetrics.density

        if (summary.units.isNotEmpty()) {
            for (unit in summary.units) {
                val unitChapters = summary.chapterSummaries.filter { unit.chapterIds.contains(it.id) }
                val isExpanded = expandedUnitIds.contains(unit.id)

                val unitCard = MaterialCardView(this).apply {
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply { bottomMargin = (10 * dp).roundToInt() }
                    radius = 14 * dp
                    cardElevation = 0f
                    strokeWidth = (1 * dp).roundToInt().coerceAtLeast(1)
                    setCardBackgroundColor(cardBg)
                    strokeColor = if (isExpanded) accentInk else cardStroke
                }

                val cardBody = LinearLayout(this).apply {
                    orientation = LinearLayout.VERTICAL
                }

                // Unit Header Row (balanced 14dp 16dp padding, tap to expand/collapse)
                val headerRow = LinearLayout(this).apply {
                    orientation = LinearLayout.HORIZONTAL
                    gravity = Gravity.CENTER_VERTICAL
                    val padH = (16 * dp).roundToInt()
                    val padV = (14 * dp).roundToInt()
                    setPadding(padH, padV, padH, padV)
                    isClickable = true
                    isFocusable = true
                    setOnClickListener {
                        if (expandedUnitIds.contains(unit.id)) expandedUnitIds.remove(unit.id)
                        else expandedUnitIds.add(unit.id)
                        renderNotesUnitsBrowser()
                    }
                }

                val textCol = LinearLayout(this).apply {
                    orientation = LinearLayout.VERTICAL
                    layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
                }

                val unitTitle = TextView(this).apply {
                    text = when {
                        isUrdu -> "${unit.roman}: ${unit.titleHindi}"
                        useEnglish -> "Unit ${unit.roman}: ${unit.titleEnglish.ifBlank { unit.titleHindi }}"
                        else -> "इकाई ${unit.roman}: ${unit.titleHindi}"
                    }
                    layoutDirection = if (isUrdu) View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR
                    setTextColor(primaryInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
                    setTypeface(null, Typeface.BOLD)
                }

                val unitDoneCount = unitChapters.count { AppPreferences.isChapterCompleted(this, summary.id, it.id) }
                val unitMeta = TextView(this).apply {
                    val doneSuffix = if (unitDoneCount > 0) {
                        when {
                            isUrdu -> " · ✓ $unitDoneCount/${unitChapters.size} مکمل"
                            useEnglish -> " · ✓ $unitDoneCount/${unitChapters.size} Complete"
                            else -> " · ✓ $unitDoneCount/${unitChapters.size} पूर्ण"
                        }
                    } else ""
                    text = if (useEnglish) {
                        "${unitChapters.size} Chapters · ${unit.bsebWeightage}$doneSuffix"
                    } else {
                        "${unitChapters.size} अध्याय · ${unit.bsebWeightage}$doneSuffix"
                    }
                    setTextColor(secondaryInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.6f)
                    setPadding(0, (3 * dp).roundToInt(), 0, 0)
                }

                textCol.addView(unitTitle)
                textCol.addView(unitMeta)

                val chevron = TextView(this).apply {
                    text = if (isExpanded) "▴" else "▾"
                    setTextColor(accentInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
                    setTypeface(null, Typeface.BOLD)
                    gravity = Gravity.CENTER
                    setBackgroundColor(accentSoftBg)
                    layoutParams = LinearLayout.LayoutParams(
                        (28 * dp).roundToInt(),
                        (28 * dp).roundToInt()
                    ).apply { marginStart = (10 * dp).roundToInt() }
                }

                headerRow.addView(textCol)
                headerRow.addView(chevron)
                cardBody.addView(headerRow)

                if (isExpanded) {
                    val divider = View(this).apply {
                        layoutParams = LinearLayout.LayoutParams(
                            LinearLayout.LayoutParams.MATCH_PARENT,
                            (1 * dp).roundToInt().coerceAtLeast(1)
                        )
                        setBackgroundColor(dividerCol)
                    }
                    cardBody.addView(divider)

                    val expandedBody = LinearLayout(this).apply {
                        orientation = LinearLayout.VERTICAL
                        setBackgroundColor(bodySurfaceBg)
                        val pH = (12 * dp).roundToInt()
                        val pV = (12 * dp).roundToInt()
                        setPadding(pH, pV, pH, pV)
                    }

                    // Right-aligned 📖 Full Unit pill inside expanded body
                    val fullUnitRow = LinearLayout(this).apply {
                        orientation = LinearLayout.HORIZONTAL
                        gravity = Gravity.END
                        layoutParams = LinearLayout.LayoutParams(
                            LinearLayout.LayoutParams.MATCH_PARENT,
                            LinearLayout.LayoutParams.WRAP_CONTENT
                        ).apply { bottomMargin = (10 * dp).roundToInt() }
                    }
                    val btnFullUnit = MaterialButton(this, null, com.google.android.material.R.attr.materialButtonOutlinedStyle).apply {
                        text = if (useEnglish) "📖 Full Unit" else "📖 पूरी इकाई"
                        setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.8f)
                        setTextColor(accentInk)
                        backgroundTintList = ColorStateList.valueOf(accentSoftBg)
                        strokeColor = ColorStateList.valueOf(accentInk)
                        cornerRadius = (20 * dp).roundToInt()
                        insetTop = 0
                        insetBottom = 0
                        minWidth = 0
                        minimumWidth = 0
                        val pH = (13 * dp).roundToInt()
                        setPadding(pH, 0, pH, 0)
                        layoutParams = LinearLayout.LayoutParams(
                            LinearLayout.LayoutParams.WRAP_CONTENT,
                            (36 * dp).roundToInt()
                        )
                        setOnClickListener {
                            runUiSafely("Open unit notes") {
                                activeScope = ExportScope.UNIT
                                activeUnitId = unit.id
                                activeChapterId = unitChapters.firstOrNull()?.id ?: activeChapterId
                                openNotesReaderForCurrentSelection()
                            }
                        }
                    }
                    fullUnitRow.addView(btnFullUnit)
                    expandedBody.addView(fullUnitRow)

                    val completeInk = if (dark) Color.parseColor("#34D399") else Color.parseColor("#047857")
                    val completeBadgeBg = if (dark) Color.parseColor("#064E3B") else Color.parseColor("#DCFCE7")
                    val completeRowBg = if (dark) Color.parseColor("#041F17") else Color.parseColor("#F0FDF4")

                    for ((idx, ch) in unitChapters.withIndex()) {
                        val isChDone = AppPreferences.isChapterCompleted(this, summary.id, ch.id)

                        // Clean 2-Tier Chapter Card with smooth staggered enter animation
                        val chCard = MaterialCardView(this).apply {
                            layoutParams = LinearLayout.LayoutParams(
                                LinearLayout.LayoutParams.MATCH_PARENT,
                                LinearLayout.LayoutParams.WRAP_CONTENT
                            ).apply {
                                if (idx < unitChapters.lastIndex) bottomMargin = (10 * dp).roundToInt()
                            }
                            radius = 14 * dp
                            cardElevation = 0f
                            strokeWidth = (1 * dp).roundToInt().coerceAtLeast(1)
                            setCardBackgroundColor(if (isChDone) completeRowBg else cardBg)
                            strokeColor = if (isChDone) completeInk else cardStroke
                            alpha = 0f
                            translationY = 10 * dp
                            animate()
                                .alpha(1f)
                                .translationY(0f)
                                .setStartDelay((idx.coerceAtMost(8) * 28L))
                                .setDuration(220L)
                                .start()
                        }

                        val chCardInner = LinearLayout(this).apply {
                            orientation = LinearLayout.VERTICAL
                            val pH = (13 * dp).roundToInt()
                            val pV = (12 * dp).roundToInt()
                            setPadding(pH, pV, pH, pV)
                        }

                        // TOP ROW: Full-width, unobstructed chapter title
                        val chTitle = TextView(this).apply {
                            val prefix = if (isChDone) "✓ " else ""
                            text = when {
                                isUrdu -> "${prefix}سبق ${ch.id}. ${ch.titleHindi}"
                                useEnglish -> "${prefix}Ch ${ch.id}. ${ch.titleEnglish.ifBlank { ch.titleHindi }}"
                                else -> "${prefix}अध्याय ${ch.id}. ${ch.titleHindi}"
                            }
                            layoutDirection = if (isUrdu) View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR
                            setTextColor(if (isChDone) completeInk else primaryInk)
                            setTypeface(null, Typeface.BOLD)
                            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.8f)
                            setLineSpacing(2 * dp, 1.0f)
                            isClickable = true
                            isFocusable = true
                            setOnClickListener {
                                runUiSafely("Open chapter notes") {
                                    activeScope = ExportScope.SINGLE
                                    activeUnitId = unit.id
                                    activeChapterId = ch.id
                                    openNotesReaderForCurrentSelection()
                                }
                            }
                        }
                        chCardInner.addView(chTitle)

                        if (isChDone) {
                            val badge = TextView(this).apply {
                                text = when {
                                    isUrdu -> "✓ مکمل"
                                    useEnglish -> "✓ Complete"
                                    else -> "✓ पूर्ण"
                                }
                                setTextColor(completeInk)
                                setBackgroundColor(completeBadgeBg)
                                setTextSize(TypedValue.COMPLEX_UNIT_SP, 10.5f)
                                setTypeface(null, Typeface.BOLD)
                                setPadding((8 * dp).roundToInt(), (2 * dp).roundToInt(), (8 * dp).roundToInt(), (2 * dp).roundToInt())
                                layoutParams = LinearLayout.LayoutParams(
                                    LinearLayout.LayoutParams.WRAP_CONTENT,
                                    LinearLayout.LayoutParams.WRAP_CONTENT
                                ).apply { topMargin = (6 * dp).roundToInt() }
                            }
                            chCardInner.addView(badge)
                        }

                        // Subtle divider between top row & bottom row
                        val chDivider = View(this).apply {
                            layoutParams = LinearLayout.LayoutParams(
                                LinearLayout.LayoutParams.MATCH_PARENT,
                                (1 * dp).roundToInt().coerceAtLeast(1)
                            ).apply {
                                topMargin = (10 * dp).roundToInt()
                                bottomMargin = (9 * dp).roundToInt()
                            }
                            setBackgroundColor(dividerCol)
                        }
                        chCardInner.addView(chDivider)

                        // Subject indicator badge + Marks/weightage metadata row
                        val metaRow = LinearLayout(this).apply {
                            orientation = LinearLayout.HORIZONTAL
                            gravity = Gravity.CENTER_VERTICAL
                            layoutParams = LinearLayout.LayoutParams(
                                LinearLayout.LayoutParams.MATCH_PARENT,
                                LinearLayout.LayoutParams.WRAP_CONTENT
                            ).apply { bottomMargin = (8 * dp).roundToInt() }
                        }

                        val (subBadgeLabel, subBadgeBg, subBadgeInk) = when (summary.id.lowercase()) {
                            "physics" -> Triple(
                                if (useEnglish) "● PHY" else "● भौतिकी",
                                Color.parseColor(if (dark) "#0C2D48" else "#E0F2FE"),
                                Color.parseColor(if (dark) "#7DD3FC" else "#0369A1")
                            )
                            "chemistry" -> Triple(
                                if (useEnglish) "● CHEM" else "● रसायन",
                                Color.parseColor(if (dark) "#241645" else "#EDE9FE"),
                                Color.parseColor(if (dark) "#DDD6FE" else "#6D28D9")
                            )
                            "biology" -> Triple(
                                if (useEnglish) "● BIO" else "● जीव",
                                Color.parseColor(if (dark) "#063529" else "#D1FAE5"),
                                Color.parseColor(if (dark) "#6EE7B7" else "#047857")
                            )
                            "mathematics" -> Triple(
                                if (useEnglish) "● MATH" else "● गणित",
                                Color.parseColor(if (dark) "#3B2606" else "#FEF3C7"),
                                Color.parseColor(if (dark) "#FDE68A" else "#B45309")
                            )
                            "english" -> Triple(
                                "● ENG",
                                Color.parseColor(if (dark) "#3F0D1D" else "#FFE4E6"),
                                Color.parseColor(if (dark) "#FECDD3" else "#BE123C")
                            )
                            "hindi" -> Triple(
                                if (useEnglish) "● HIN" else "● हिंदी",
                                Color.parseColor(if (dark) "#3D1808" else "#FFEDD5"),
                                Color.parseColor(if (dark) "#FED7AA" else "#C2410C")
                            )
                            "urdu" -> Triple(
                                "● اردو",
                                Color.parseColor(if (dark) "#062F2C" else "#CCFBF1"),
                                Color.parseColor(if (dark) "#99F6E4" else "#0F766E")
                            )
                            else -> Triple(
                                "● ${summary.shortCode}",
                                accentSoftBg,
                                accentInk
                            )
                        }

                        val subBadgeView = TextView(this).apply {
                            text = subBadgeLabel
                            setTextColor(subBadgeInk)
                            background = android.graphics.drawable.GradientDrawable().apply {
                                setColor(subBadgeBg)
                                cornerRadius = 6 * dp
                                setStroke((1 * dp).roundToInt().coerceAtLeast(1), subBadgeInk)
                            }
                            setTextSize(TypedValue.COMPLEX_UNIT_SP, 10.4f)
                            setTypeface(null, Typeface.BOLD)
                            setPadding((7 * dp).roundToInt(), (2 * dp).roundToInt(), (7 * dp).roundToInt(), (2 * dp).roundToInt())
                            layoutParams = LinearLayout.LayoutParams(
                                LinearLayout.LayoutParams.WRAP_CONTENT,
                                LinearLayout.LayoutParams.WRAP_CONTENT
                            ).apply { marginEnd = (8 * dp).roundToInt() }
                        }
                        metaRow.addView(subBadgeView)

                        val marksText = if (ch.bsebMarksRange.isNotBlank()) "${ch.bsebMarksRange} · NCERT" else "NCERT"
                        val marksPill = TextView(this).apply {
                            text = marksText
                            setTextColor(secondaryInk)
                            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.2f)
                            setTypeface(null, Typeface.BOLD)
                        }
                        metaRow.addView(marksPill)
                        chCardInner.addView(metaRow)

                        // BOTTOM ROW ACTIONS: equal-width ⚡ 10-Q Quiz + 📖 Read → (40dp+ touch targets)
                        val actionRow = LinearLayout(this).apply {
                            orientation = LinearLayout.HORIZONTAL
                            layoutParams = LinearLayout.LayoutParams(
                                LinearLayout.LayoutParams.MATCH_PARENT,
                                LinearLayout.LayoutParams.WRAP_CONTENT
                            )
                        }

                        val btnQuiz = MaterialButton(this, null, com.google.android.material.R.attr.materialButtonOutlinedStyle).apply {
                            text = if (useEnglish) "⚡ 10-Q Quiz" else "⚡ 10-Q क्विज़"
                            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.8f)
                            setTextColor(accentInk)
                            strokeColor = ColorStateList.valueOf(cardStroke)
                            cornerRadius = (10 * dp).roundToInt()
                            insetTop = 0
                            insetBottom = 0
                            minWidth = 0
                            minimumWidth = 0
                            layoutParams = LinearLayout.LayoutParams(0, (40 * dp).roundToInt(), 1f).apply {
                                marginEnd = (4 * dp).roundToInt()
                            }
                            setOnClickListener {
                                runUiSafely("Start 10-Q chapter quiz") {
                                    val payload = JSONObject()
                                        .put("type", "custom")
                                        .put("subjectId", summary.id)
                                        .put("chapterIds", JSONArray().put(ch.id))
                                        .put("mcqCount", 10)
                                        .put("shortCount", 0)
                                        .put("longCount", 0)
                                        .put("durationMin", 15)
                                        .put("practiceMode", "instant")
                                        .toString()
                                    switchTab(R.id.nav_tests)
                                    if (testsWebViewReady) {
                                        dispatchTestLaunchJs(payload)
                                    } else {
                                        pendingTestLaunchPayload = payload
                                    }
                                }
                            }
                        }

                        val btnRead = MaterialButton(this).apply {
                            text = if (useEnglish) "📖 Read →" else "📖 पढ़ें →"
                            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.8f)
                            setTextColor(Color.WHITE)
                            backgroundTintList = ColorStateList.valueOf(brandSolid)
                            cornerRadius = (10 * dp).roundToInt()
                            insetTop = 0
                            insetBottom = 0
                            minWidth = 0
                            minimumWidth = 0
                            layoutParams = LinearLayout.LayoutParams(0, (40 * dp).roundToInt(), 1f).apply {
                                marginStart = (4 * dp).roundToInt()
                            }
                            setOnClickListener {
                                runUiSafely("Open chapter notes") {
                                    activeScope = ExportScope.SINGLE
                                    activeUnitId = unit.id
                                    activeChapterId = ch.id
                                    openNotesReaderForCurrentSelection()
                                }
                            }
                        }

                        actionRow.addView(btnQuiz)
                        actionRow.addView(btnRead)
                        chCardInner.addView(actionRow)

                        chCard.addView(chCardInner)
                        expandedBody.addView(chCard)
                    }

                    cardBody.addView(expandedBody)
                }

                unitCard.addView(cardBody)
                container.addView(unitCard)
            }
        } else {
            val completeInk = if (dark) Color.parseColor("#34D399") else Color.parseColor("#047857")
            val completeRowBg = if (dark) Color.parseColor("#041F17") else Color.parseColor("#F0FDF4")
            for (ch in summary.chapterSummaries) {
                val isChDone = AppPreferences.isChapterCompleted(this, summary.id, ch.id)
                val card = MaterialCardView(this).apply {
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply { bottomMargin = (8 * dp).roundToInt() }
                    radius = 10 * dp
                    cardElevation = 0f
                    strokeWidth = (1 * dp).roundToInt().coerceAtLeast(1)
                    setCardBackgroundColor(if (isChDone) completeRowBg else cardBg)
                    strokeColor = if (isChDone) completeInk else cardStroke
                    setOnClickListener {
                        runUiSafely("Open chapter notes") {
                            activeScope = ExportScope.SINGLE
                            activeChapterId = ch.id
                            activeUnitId = ch.unitId
                            openNotesReaderForCurrentSelection()
                        }
                    }
                }
                val tv = TextView(this).apply {
                    val doneSuffix = if (isChDone) {
                        when {
                            isUrdu -> "  ✓ مکمل"
                            useEnglish -> "  ✓ Complete"
                            else -> "  ✓ पूर्ण"
                        }
                    } else ""
                    text = when {
                        isUrdu -> "سبق ${ch.id}. ${ch.titleHindi}$doneSuffix"
                        useEnglish -> "Ch ${ch.id}. ${ch.titleEnglish.ifBlank { ch.titleHindi }}$doneSuffix"
                        else -> "Ch ${ch.id}. ${ch.titleHindi}$doneSuffix"
                    }
                    setTextColor(if (isChDone) completeInk else primaryInk)
                    if (isChDone) setTypeface(null, Typeface.BOLD)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
                    val p = (12 * dp).roundToInt()
                    setPadding(p, p, p, p)
                }
                card.addView(tv)
                container.addView(card)
            }
        }
    }

    private fun openNotesReaderForCurrentSelection() {
        showNotesLevel(NotesLevel.READER)
        loadSelectedSubjectChapters()
    }

    private fun setupNotesNavigationAndUtilities() {
        setSafeClickListener(binding.btnNotesBackToSubjects, "Back to subjects") {
            showNotesLevel(NotesLevel.SUBJECTS)
        }

        setSafeClickListener(binding.btnOpenMultiChapterPicker, "Open Custom Study picker") {
            showSearchableChapterUnitPicker(lockedSubject = true)
        }

        setSafeClickListener(binding.btnOpenFullBook, "Open Custom A4 PDF Builder") {
            showCustomPdfBuilderDialog()
        }

        setSafeClickListener(binding.btnNotesBackToUnits, "Back to units") {
            closeChapterSearchBar()
            showNotesLevel(NotesLevel.UNITS)
        }

        setSafeClickListener(binding.btnChapterUnitPicker, "Open chapter selector") {
            showSearchableChapterUnitPicker()
        }

        setSafeClickListener(binding.btnToggleFullScreen, "Toggle full-screen reading") {
            toggleFullScreenReadingMode(!isFullScreenReading)
        }

        setSafeClickListener(binding.btnExitFullScreen, "Exit full-screen reading") {
            toggleFullScreenReadingMode(false)
        }

        setSafeClickListener(binding.btnNotesModeA4, "Switch to A4 Chapter Notes") {
            setNotesMode(NotesMode.A4_NOTES)
        }

        setSafeClickListener(binding.btnNotesModeEbooks, "Switch to NCERT / BSEB E-Books") {
            setNotesMode(NotesMode.EBOOKS)
        }

        setSafeClickListener(binding.btnEbooksSubpageBack, "Back to E-Book subjects") {
            openEbooksSubjectSubpage(null)
        }

        listOf(
            binding.btnNotesQuickNotices,
            binding.btnUnitsQuickNotices,
            binding.btnEbooksQuickNotices
        ).forEach { btn ->
            setSafeClickListener(btn, "Open Official BSEB 2027 Notices") {
                showOfficialBsebNoticesDrawer()
            }
        }
        listOf(
            binding.btnNotesQuickSettings,
            binding.btnEbooksQuickSettings
        ).forEach { btn ->
            setSafeClickListener(btn, "Open Settings") {
                openSettingsScreen()
            }
        }
        setSafeClickListener(binding.btnUnitsQuickSettings, "Open Navigation Menu") {
            showNavigationDrawerDialog()
        }

        setSafeClickListener(binding.btnToggleReadingControls, "Toggle reading controls") {
            val showing = binding.notesReadingControlsBar.visibility == View.VISIBLE
            binding.notesReadingControlsBar.visibility = if (showing) View.GONE else View.VISIBLE
            syncQuickReadingControlsUi()
        }

        setSafeClickListener(binding.btnQuickFontMinus, "Decrease reading font size") {
            val next = (printState.fontSizePx - 0.5f).coerceIn(8.5f, 14.5f)
            printState = printState.copy(fontSizePx = next)
            AppPreferences.savePrintState(this, printState)
            syncQuickReadingControlsUi()
            renderNotesDocument()
        }

        setSafeClickListener(binding.btnQuickFontPlus, "Increase reading font size") {
            val next = (printState.fontSizePx + 0.5f).coerceIn(8.5f, 14.5f)
            printState = printState.copy(fontSizePx = next)
            AppPreferences.savePrintState(this, printState)
            syncQuickReadingControlsUi()
            renderNotesDocument()
        }

        setSafeClickListener(binding.btnQuickFontStyle, "Toggle Textbook or Kalam style") {
            val nextHand = !printState.useHandwrittenFont
            AppPreferences.setHandwrittenFontEnabled(this, nextHand)
            printState = printState.copy(useHandwrittenFont = nextHand)
            AppPreferences.savePrintState(this, printState)
            syncQuickReadingControlsUi()
            renderNotesDocument()
        }

        setSafeClickListener(binding.btnQuickLineSpacing, "Cycle line spacing") {
            val nextLine = when {
                printState.lineHeight <= 1.3f -> 1.4f
                printState.lineHeight <= 1.5f -> 1.6f
                else -> 1.25f
            }
            printState = printState.copy(lineHeight = nextLine)
            AppPreferences.savePrintState(this, printState)
            syncQuickReadingControlsUi()
            renderNotesDocument()
        }

        setSafeClickListener(binding.btnQuickPyqFilter, "Cycle PYQ filter") {
            val nextFilter = when (printState.pyqFilterMode) {
                PyqFilterMode.ALL -> PyqFilterMode.REPEATED_VVI
                PyqFilterMode.REPEATED_VVI -> PyqFilterMode.UNIQUE_ONLY
                PyqFilterMode.UNIQUE_ONLY -> PyqFilterMode.ALL
            }
            AppPreferences.setPyqFilterMode(this, nextFilter)
            printState = printState.copy(pyqFilterMode = nextFilter)
            AppPreferences.savePrintState(this, printState)
            syncQuickReadingControlsUi()
            renderNotesDocument()
        }

        setSafeClickListener(binding.btnQuickSections, "Toggle reading sections") {
            showQuickSectionsPickerDialog()
        }

        setSafeClickListener(binding.btnOpenPrintStudio, "Open Print Studio") {
            showPrintStudioModal()
        }

        setSafeClickListener(binding.btnQuickDownloadPdf, "Download A4 PDF") {
            runWhenNotesReady { triggerA4SaveExport() }
        }

        setSafeClickListener(binding.btnQuickSharePdf, "Share Notes PDF") {
            runWhenNotesReady { triggerA4ShareExport() }
        }

        setSafeClickListener(binding.btnJumpTheory, "Open theory") {
            binding.notesWebView.evaluateJavascript("if (window.jumpToNotesSection) window.jumpToNotesSection('theory');", null)
        }
        setSafeClickListener(binding.btnJumpTables, "Open tables and diagrams") {
            binding.notesWebView.evaluateJavascript("if (window.jumpToNotesSection) window.jumpToNotesSection('tables');", null)
        }
        setSafeClickListener(binding.btnJumpPyqs, "Open previous questions") {
            binding.notesWebView.evaluateJavascript("if (window.jumpToNotesSection) window.jumpToNotesSection('pyqs');", null)
        }

        setSafeClickListener(binding.btnToggleChapterSearch, "Search chapter") {
            val showing = binding.chapterSearchBar.visibility == View.VISIBLE
            if (showing) {
                closeChapterSearchBar()
            } else {
                binding.chapterSearchBar.visibility = View.VISIBLE
                binding.etChapterSearchInput.requestFocus()
            }
        }

        binding.btnToggleNotesToolsDrawer.visibility = View.GONE
        binding.notesToolsDrawer.visibility = View.GONE

        binding.etChapterSearchInput.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                runInChapterSearch(s?.toString().orEmpty(), 0)
            }
            override fun afterTextChanged(s: Editable?) = Unit
        })

        setSafeClickListener(binding.btnSearchPrev, "Find previous match") {
            runInChapterSearch(binding.etChapterSearchInput.text?.toString().orEmpty(), -1)
        }
        setSafeClickListener(binding.btnSearchNext, "Find next match") {
            runInChapterSearch(binding.etChapterSearchInput.text?.toString().orEmpty(), 1)
        }
        setSafeClickListener(binding.btnSearchClose, "Close chapter search") {
            closeChapterSearchBar()
        }

        binding.btnCompleteChapter.setOnClickListener {
            runUiSafely("Toggle chapter complete") {
                val sub = activeSubject ?: return@runUiSafely
                val ch = sub.chapters.firstOrNull { it.id == activeChapterId }
                    ?: sub.chapters.firstOrNull()
                    ?: return@runUiSafely
                val nowComplete = AppPreferences.toggleChapterCompleted(this, sub.id, ch.id)
                updateCompleteChapterButtonUi()
                if (dashboardWebViewReady) {
                    binding.dashboardWebView.evaluateJavascript("if (window.refreshDashboard) window.refreshDashboard();", null)
                }
                val isEn = printState.studyMedium == StudyMedium.ENGLISH
                if (nowComplete) {
                    showNativeCompletionPop(
                        label = if (isEn) "Chapter ${ch.id} Completed!" else "अध्याय ${ch.id} पूर्ण हुआ!",
                        anchorView = binding.btnCompleteChapter
                    )
                } else {
                    Toast.makeText(
                        this,
                        if (isEn) "Marked incomplete" else "अपूर्ण चिह्नित किया गया",
                        Toast.LENGTH_SHORT
                    ).show()
                }
            }
        }

        binding.btnBookmarkChapter.setOnClickListener {
            runUiSafely("Bookmark chapter") {
                val sub = activeSubject ?: return@runUiSafely
                val ch = sub.chapters.firstOrNull { it.id == activeChapterId }
                    ?: sub.chapters.firstOrNull()
                    ?: return@runUiSafely
                val saved = AppPreferences.toggleChapterBookmark(
                    context = this,
                    subjectId = sub.id,
                    subjectHindi = sub.nameHindi,
                    chapterId = ch.id,
                    chapterTitle = ch.titleHindi
                )
                updateBookmarkButtonUi()
                if (dashboardWebViewReady) {
                    binding.dashboardWebView.evaluateJavascript("if (window.refreshDashboard) window.refreshDashboard();", null)
                }
                Toast.makeText(
                    this,
                    if (saved) "Bookmarked: ${ch.titleHindi}" else "Bookmark removed",
                    Toast.LENGTH_SHORT
                ).show()
            }
        }
    }

    private fun closeChapterSearchBar() {
        runUiSafely("Close chapter search") {
            binding.chapterSearchBar.visibility = View.GONE
            binding.etChapterSearchInput.setText("")
            binding.tvSearchMatchCount.text = ""
            binding.notesWebView.evaluateJavascript("if (window.clearNotesSearch) window.clearNotesSearch();", null)
        }
    }

    private fun runInChapterSearch(query: String, stepDir: Int) {
        runUiSafely("Search chapter") {
            val qJson = JSONObject.quote(query)
            binding.notesWebView.evaluateJavascript(
                "window.searchInNotes ? window.searchInNotes($qJson, $stepDir) : '0/0';"
            ) { raw ->
                val cleaned = raw?.trim('"').orEmpty()
                binding.tvSearchMatchCount.text = if (query.isBlank()) "" else cleaned
            }
        }
    }

    private fun updateChapterUnitPickerLabel() {
        val summary = activeSubjectSummary
        if (summary == null) {
            binding.tvActiveChapterUnitLabel.text = "Select Chapter"
            return
        }
        val chapterSummaries = summary.chapterSummaries
        val isUrdu = summary.id == "urdu"
        val useEnglish = !isUrdu &&
            (summary.id == "english" || (printState.studyMedium == StudyMedium.ENGLISH && AppPreferences.supportsMediumToggle(summary.id)))
        val label = when (activeScope) {
            ExportScope.BOOK -> when {
                isUrdu -> "${summary.nameHindi} · مکمل کتاب (${chapterSummaries.size})"
                useEnglish -> "${summary.nameEnglish} · Full Book (${chapterSummaries.size} Ch)"
                else -> "${summary.nameHindi} · पूरी पुस्तक (${chapterSummaries.size} अध्याय)"
            }
            ExportScope.CUSTOM -> {
                val count = customSelectedChapterIds.size.coerceAtLeast(1)
                when {
                    isUrdu -> "${summary.nameHindi} · $count منتخب اسباق"
                    useEnglish -> "${summary.nameEnglish} · $count Selected Chapters"
                    else -> "${summary.nameHindi} · $count चयनित अध्याय"
                }
            }
            ExportScope.UNIT -> {
                val u = summary.units.firstOrNull { it.id == activeUnitId } ?: summary.units.firstOrNull()
                if (u != null) {
                    when {
                        isUrdu -> "${u.roman}: ${u.titleHindi}"
                        useEnglish -> "Unit ${u.roman}: ${u.titleEnglish.ifBlank { u.titleHindi }}"
                        else -> "इकाई ${u.roman}: ${u.titleHindi}"
                    }
                } else {
                    if (useEnglish) summary.nameEnglish else summary.nameHindi
                }
            }
            ExportScope.SINGLE -> {
                val ch = chapterSummaries.firstOrNull { it.id == activeChapterId }
                    ?: chapterSummaries.firstOrNull()
                if (ch != null) {
                    when {
                        isUrdu -> "سبق ${ch.id}. ${ch.titleHindi}"
                        useEnglish -> "Ch ${ch.id}. ${ch.titleEnglish.ifBlank { ch.titleHindi }}"
                        else -> "Ch ${ch.id}. ${ch.titleHindi}"
                    }
                } else {
                    if (useEnglish) summary.nameEnglish else summary.nameHindi
                }
            }
        }
        val topicCount = activeFocusedTopicsByChapter.values.sumOf { it.size }
        val finalLabel = if (topicCount > 0) "$label · 🎯 $topicCount" else label
        binding.tvActiveChapterUnitLabel.text = finalLabel
        binding.tvActiveChapterUnitLabel.layoutDirection =
            if (isUrdu) View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR
    }

    private fun buildNativeSyncPayloadJson(): String {
        val payload = JSONObject().apply {
            put("dark", AppPreferences.isDarkThemeActive(this@MainActivity))
            put("themeMode", AppPreferences.getResolvedThemeKey(this@MainActivity))
            put("accentColor", AppPreferences.getCustomAccentHex(this@MainActivity))
            put("uiScale", AppPreferences.getUiScale(this@MainActivity).toDouble())
            put("studyMedium", printState.studyMedium.prefValue)
            put("activeLanguageSubject", AppPreferences.getActiveLanguageSubject(this@MainActivity).prefValue)
            put("enabledSubjects", org.json.JSONArray(AppPreferences.getEnabledSubjectsJson(this@MainActivity)))
            put("floatingAiBubbleEnabled", AppPreferences.isFloatingAiBubbleEnabled(this@MainActivity))
            put("ttsSpeechRate", AppPreferences.getTtsSpeechRate(this@MainActivity).toDouble())
            put("deviceUuid", AppPreferences.getOrCreateDeviceUuid(this@MainActivity))
            put("studentName", AppPreferences.getStudentName(this@MainActivity))
            put("studentDistrict", AppPreferences.getStudentDistrict(this@MainActivity))
            put("firebaseConfigured", FirebaseCommunityStore.isConfigured(this@MainActivity))
        }
        return payload.toString()
    }

    private fun pushNativeStateToWebView(view: WebView?) {
        if (view == null) return
        val jsDark = if (AppPreferences.isDarkThemeActive(this)) "true" else "false"
        val jsMed = JSONObject.quote(printState.studyMedium.prefValue)
        val jsLang = JSONObject.quote(AppPreferences.getActiveLanguageSubject(this).prefValue)
        val jsPayload = JSONObject.quote(buildNativeSyncPayloadJson())
        view.evaluateJavascript(
            "if (window.syncFromNative) { window.syncFromNative($jsPayload); } else { if (window.setAppTheme) window.setAppTheme($jsDark); if (window.setStudyMedium) window.setStudyMedium($jsMed); if (window.setActiveLanguageSubject) window.setActiveLanguageSubject($jsLang); }",
            null
        )
    }

    private fun pushNativeStateToWebViews() {
        if (dashboardWebViewReady) pushNativeStateToWebView(binding.dashboardWebView)
        if (revisionWebViewReady) pushNativeStateToWebView(binding.revisionWebView)
        if (testsWebViewReady) pushNativeStateToWebView(binding.testsWebView)
    }

    private fun updateBookmarkButtonUi() {
        val summary = activeSubjectSummary ?: return
        val bookmarked = AppPreferences.isChapterBookmarked(this, summary.id, activeChapterId)
        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        val dark = AppPreferences.isDarkThemeActive(this)
        val accent = if (dark) Color.parseColor("#F59E0B") else Color.parseColor("#B45309")
        val primaryInk = if (dark) Color.WHITE else ContextCompat.getColor(this, R.color.text_primary_light)
        val border = if (dark) Color.parseColor("#222222") else ContextCompat.getColor(this, R.color.border_light)

        binding.btnBookmarkChapter.text = when {
            bookmarked && isEn -> "★ Bookmarked"
            bookmarked -> "★ सेव किया गया"
            isEn -> "☆ Bookmark"
            else -> "☆ बुकमार्क"
        }
        binding.btnBookmarkChapter.setTextColor(if (bookmarked) accent else primaryInk)
        binding.btnBookmarkChapter.strokeColor = ColorStateList.valueOf(if (bookmarked) accent else border)
    }

    private fun updateCompleteChapterButtonUi() {
        val summary = activeSubjectSummary ?: return
        val completed = AppPreferences.isChapterCompleted(this, summary.id, activeChapterId)
        val isUrdu = summary.id == "urdu"
        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        val dark = AppPreferences.isDarkThemeActive(this)
        val completeInk = if (dark) Color.parseColor("#6EE7B7") else Color.parseColor("#047857")
        val completeStroke = Color.parseColor("#10B981")
        val completeBg = if (dark) Color.parseColor("#064E3B") else Color.parseColor("#ECFDF5")
        val primaryInk = if (dark) Color.WHITE else ContextCompat.getColor(this, R.color.text_primary_light)
        val border = if (dark) Color.parseColor("#222222") else ContextCompat.getColor(this, R.color.border_light)

        binding.btnCompleteChapter.text = when {
            completed && isUrdu -> "✓ مکمل"
            completed && isEn -> "✓ Complete"
            completed -> "✓ पूर्ण"
            isUrdu -> "○ مکمل کریں"
            isEn -> "○ Mark Complete"
            else -> "○ पूर्ण करें"
        }
        binding.btnCompleteChapter.setTextColor(if (completed) completeInk else primaryInk)
        binding.btnCompleteChapter.strokeColor = ColorStateList.valueOf(if (completed) completeStroke else border)
        binding.btnCompleteChapter.backgroundTintList = ColorStateList.valueOf(
            if (completed) completeBg else Color.TRANSPARENT
        )
    }

    private fun showNativeCompletionPop(label: String, anchorView: View? = null) {
        runUiSafely("Completion animation") {
            val dp = resources.displayMetrics.density
            anchorView?.let { v ->
                v.performHapticFeedback(HapticFeedbackConstants.CONFIRM)
                v.animate().cancel()
                v.scaleX = 0.86f
                v.scaleY = 0.86f
                v.animate()
                    .scaleX(1.08f)
                    .scaleY(1.08f)
                    .setDuration(150L)
                    .setInterpolator(OvershootInterpolator(2.4f))
                    .withEndAction {
                        v.animate().scaleX(1f).scaleY(1f).setDuration(130L).start()
                    }
                    .start()
            }

            val rootGroup = window.decorView as? ViewGroup ?: return@runUiSafely
            activeCompletionPopView?.let { old ->
                rootGroup.removeView(old)
                activeCompletionPopView = null
            }

            val card = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                val pH = (16 * dp).roundToInt()
                val pV = (10 * dp).roundToInt()
                setPadding(pH, pV, pH, pV)
                elevation = 10 * dp
                background = GradientDrawable().apply {
                    shape = GradientDrawable.RECTANGLE
                    cornerRadius = 999 * dp
                    setColor(Color.parseColor("#065F46"))
                    setStroke((1.5f * dp).roundToInt().coerceAtLeast(1), Color.parseColor("#34D399"))
                }
            }

            val badge = TextView(this).apply {
                text = "✓"
                gravity = Gravity.CENTER
                setTextColor(Color.WHITE)
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
                setTypeface(null, Typeface.BOLD)
                val size = (26 * dp).roundToInt()
                layoutParams = LinearLayout.LayoutParams(size, size).apply {
                    marginEnd = (10 * dp).roundToInt()
                }
                background = GradientDrawable().apply {
                    shape = GradientDrawable.OVAL
                    setColor(Color.parseColor("#10B981"))
                }
                scaleX = 0.4f
                scaleY = 0.4f
            }

            val textView = TextView(this).apply {
                text = label
                setTextColor(Color.WHITE)
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
                setTypeface(null, Typeface.BOLD)
            }

            card.addView(badge)
            card.addView(textView)

            val lp = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.WRAP_CONTENT,
                FrameLayout.LayoutParams.WRAP_CONTENT,
                Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL
            ).apply {
                bottomMargin = (92 * dp).roundToInt()
            }

            card.alpha = 0f
            card.scaleX = 0.72f
            card.scaleY = 0.72f
            card.translationY = 24 * dp
            rootGroup.addView(card, lp)
            activeCompletionPopView = card

            card.animate()
                .alpha(1f)
                .scaleX(1f)
                .scaleY(1f)
                .translationY(0f)
                .setDuration(260L)
                .setInterpolator(OvershootInterpolator(2.0f))
                .start()

            badge.animate()
                .scaleX(1f)
                .scaleY(1f)
                .setStartDelay(70L)
                .setDuration(240L)
                .setInterpolator(OvershootInterpolator(2.6f))
                .start()

            card.postDelayed({
                if (activeCompletionPopView === card && !isFinishing && !isDestroyed) {
                    card.animate()
                        .alpha(0f)
                        .scaleX(0.9f)
                        .scaleY(0.9f)
                        .translationY(14 * dp)
                        .setDuration(220L)
                        .withEndAction {
                            rootGroup.removeView(card)
                            if (activeCompletionPopView === card) activeCompletionPopView = null
                        }
                        .start()
                }
            }, 1350L)
        }
    }

    private fun loadTopicTaxonomyJson(): JSONObject? {
        cachedTopicTaxonomyJson?.let { return it }
        return runCatching {
            val raw = OtaBundleManager.readTextFromOtaOrAssets(this, "notes_data/topic_taxonomy.json")
            JSONObject(raw).also { cachedTopicTaxonomyJson = it }
        }.getOrNull()
    }

    private fun getTopicsForChapter(subjectId: String, chapterId: Int): List<JSONObject> {
        val root = loadTopicTaxonomyJson() ?: return emptyList()
        val subObj = root.optJSONObject(subjectId) ?: return emptyList()
        val arr = subObj.optJSONArray(chapterId.toString()) ?: return emptyList()
        val out = ArrayList<JSONObject>(arr.length())
        for (i in 0 until arr.length()) {
            arr.optJSONObject(i)?.let { out.add(it) }
        }
        return out
    }

    private fun showCustomPdfBuilderDialog(initialScopeMode: String = "book") {
        val summary = activeSubjectSummary ?: return
        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        val isUrdu = summary.id == "urdu"
        val useEnSub = !isUrdu && (summary.id == "english" || (isEn && AppPreferences.supportsMediumToggle(summary.id)))
        val subName = when {
            isUrdu -> summary.nameHindi
            useEnSub -> summary.nameEnglish
            else -> summary.nameHindi
        }

        val dark = AppPreferences.isDarkThemeActive(this)
        val panelBg = if (dark) Color.BLACK else Color.WHITE
        val cardBg = if (dark) Color.parseColor("#111315") else ContextCompat.getColor(this, R.color.surface_light_alt)
        val primaryInk = if (dark) Color.WHITE else ContextCompat.getColor(this, R.color.text_primary_light)
        val secondaryInk = if (dark) Color.parseColor("#9CA3AF") else ContextCompat.getColor(this, R.color.text_secondary_light)
        val brandInk = if (dark) Color.parseColor("#5EEAD4") else ContextCompat.getColor(this, R.color.brand_topbar)
        val brandSolid = if (dark) Color.parseColor("#0F4C5C") else ContextCompat.getColor(this, R.color.brand_topbar)
        val borderCol = if (dark) Color.parseColor("#262A30") else ContextCompat.getColor(this, R.color.border_light)
        val softBg = if (dark) Color.parseColor("#0B262B") else Color.parseColor("#E6F2F5")
        val dp = resources.displayMetrics.density
        fun d(v: Int): Int = (v * dp).roundToInt()

        var scopeMode = initialScopeMode
        val selectedUnitIds = linkedSetOf<String>()
        summary.units.firstOrNull()?.id?.let { selectedUnitIds.add(it) }

        var incTheory = printState.includeTheory
        var incTables = printState.includeTables
        var incDiagrams = printState.includeDiagrams
        var incSolved = printState.includeSolvedExamples
        var incBoardVvi = printState.includeVvi || printState.includeShortPyqs || printState.includeLongPyqs
        var incMcqs = printState.includeObjectivePyqs
        var incAnswerKeyAtEnd = !printState.hideAnswers
        var orientLandscape = printState.isLandscape
        var colCount = if (printState.columnCount >= 2) 2 else 1
        var inkBw = printState.inkMode == InkMode.PURE_BW

        val dialog = BottomSheetDialog(this)

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(panelBg)
        }

        // Header
        val header = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(d(16), d(14), d(12), d(10))
        }
        val titleCol = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }
        val tvTitle = TextView(this).apply {
            text = if (isEn) "📄 Custom A4 PDF Builder" else "📄 कस्टम A4 PDF स्टूडियो"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
            setTypeface(null, Typeface.BOLD)
            setTextColor(primaryInk)
        }
        val tvSub = TextView(this).apply {
            text = "$subName · ${summary.chapterSummaries.size} ${if (isEn) "Chapters" else "अध्याय"}"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
            setTextColor(secondaryInk)
        }
        titleCol.addView(tvTitle)
        titleCol.addView(tvSub)
        val btnClose = TextView(this).apply {
            text = "✕"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 17f)
            setTypeface(null, Typeface.BOLD)
            setTextColor(secondaryInk)
            gravity = Gravity.CENTER
            layoutParams = LinearLayout.LayoutParams(d(36), d(36))
            setOnClickListener { dialog.dismiss() }
        }
        header.addView(titleCol)
        header.addView(btnClose)
        root.addView(header)

        root.addView(View(this).apply {
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, d(1))
            setBackgroundColor(borderCol)
        })

        // Scrollable Body
        val scrollView = ScrollView(this).apply {
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, d(420))
            isFillViewport = true
        }
        val body = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(d(16), d(12), d(16), d(14))
        }
        scrollView.addView(body)
        root.addView(scrollView)

        root.addView(View(this).apply {
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, d(1))
            setBackgroundColor(borderCol)
        })

        // Footer Actions
        val footer = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(d(14), d(10), d(14), d(14))
        }
        val btnGenerateDownload = MaterialButton(this).apply {
            text = if (isEn) "📥 Generate & Download A4 PDF" else "📥 A4 PDF बनाएँ व डाउनलोड करें"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.8f)
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.WHITE)
            backgroundTintList = ColorStateList.valueOf(brandSolid)
            cornerRadius = d(10)
            insetTop = 0
            insetBottom = 0
            minWidth = 0
            setPadding(d(10), 0, d(10), 0)
            maxLines = 1
            layoutParams = LinearLayout.LayoutParams(0, d(42), 1.45f).apply { marginEnd = d(8) }
        }
        val btnSharePdf = MaterialButton(this, null, com.google.android.material.R.attr.materialButtonOutlinedStyle).apply {
            text = if (isEn) "📤 Share PDF" else "📤 PDF शेयर"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.8f)
            setTypeface(null, Typeface.BOLD)
            setTextColor(brandInk)
            strokeColor = ColorStateList.valueOf(brandInk)
            cornerRadius = d(10)
            insetTop = 0
            insetBottom = 0
            minWidth = 0
            setPadding(d(10), 0, d(10), 0)
            maxLines = 1
            layoutParams = LinearLayout.LayoutParams(0, d(42), 0.9f)
        }
        footer.addView(btnGenerateDownload)
        footer.addView(btnSharePdf)
        root.addView(footer)

        fun makeCardBg(selected: Boolean): GradientDrawable = GradientDrawable().apply {
            cornerRadius = d(10).toFloat()
            setColor(if (selected) softBg else cardBg)
            setStroke(d(1), if (selected) brandInk else borderCol)
        }

        fun makeTogglePill(label: String, active: Boolean, weight: Float, onClick: () -> Unit): MaterialButton =
            MaterialButton(this, null, com.google.android.material.R.attr.materialButtonOutlinedStyle).apply {
                text = label
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.2f)
                setTypeface(null, Typeface.BOLD)
                setTextColor(if (active) Color.WHITE else primaryInk)
                backgroundTintList = ColorStateList.valueOf(if (active) brandSolid else cardBg)
                strokeColor = ColorStateList.valueOf(if (active) brandSolid else borderCol)
                cornerRadius = d(9)
                insetTop = 0
                insetBottom = 0
                minWidth = 0
                minimumWidth = 0
                maxLines = 1
                setPadding(d(8), 0, d(8), 0)
                layoutParams = LinearLayout.LayoutParams(0, d(36), weight).apply { marginEnd = d(6) }
                setOnClickListener { onClick() }
            }

        fun addSectionHeading(label: String, badgeText: String? = null) {
            val row = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply { topMargin = d(10); bottomMargin = d(6) }
            }
            val tv = TextView(this).apply {
                text = label
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.2f)
                setTypeface(null, Typeface.BOLD)
                setTextColor(secondaryInk)
                layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
            }
            row.addView(tv)
            if (!badgeText.isNullOrBlank()) {
                val badge = TextView(this).apply {
                    text = badgeText
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f)
                    setTypeface(null, Typeface.BOLD)
                    setTextColor(brandInk)
                    background = GradientDrawable().apply {
                        cornerRadius = d(99).toFloat()
                        setColor(softBg)
                    }
                    setPadding(d(8), d(2), d(8), d(2))
                }
                row.addView(badge)
            }
            body.addView(row)
        }

        fun renderBuilderBody() {
            val prevY = scrollView.scrollY
            body.removeAllViews()

            // 1. Content Scope
            addSectionHeading(if (isEn) "1. Content Scope" else "1. सामग्री का दायरा")
            val scopeRow = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT)
            }
            scopeRow.addView(makeTogglePill(if (isEn) "📚 Full Book" else "📚 पूरी पुस्तक", scopeMode == "book", 1f) {
                scopeMode = "book"
                renderBuilderBody()
            })
            scopeRow.addView(makeTogglePill(if (isEn) "📑 Unit(s)" else "📑 इकाई", scopeMode == "units", 0.9f) {
                scopeMode = "units"
                if (selectedUnitIds.isEmpty()) summary.units.firstOrNull()?.id?.let { selectedUnitIds.add(it) }
                renderBuilderBody()
            })
            scopeRow.addView(makeTogglePill(if (isEn) "🎯 Chapters" else "🎯 अध्याय", scopeMode == "custom", 1f) {
                scopeMode = "custom"
                renderBuilderBody()
            }.apply {
                (layoutParams as LinearLayout.LayoutParams).marginEnd = 0
            })
            body.addView(scopeRow)

            if (scopeMode == "units") {
                val unitBox = LinearLayout(this).apply {
                    orientation = LinearLayout.VERTICAL
                    background = makeCardBg(false)
                    setPadding(d(8), d(6), d(8), d(6))
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply { topMargin = d(8) }
                }
                for (u in summary.units) {
                    val isCheckedU = selectedUnitIds.contains(u.id)
                    val uTitle = when {
                        isUrdu -> "${u.roman}: ${u.titleHindi}"
                        useEnSub -> "Unit ${u.roman}: ${u.titleEnglish.ifBlank { u.titleHindi }}"
                        else -> "इकाई ${u.roman}: ${u.titleHindi}"
                    }
                    val uRow = LinearLayout(this).apply {
                        orientation = LinearLayout.HORIZONTAL
                        gravity = Gravity.CENTER_VERTICAL
                        setPadding(d(4), d(3), d(4), d(3))
                    }
                    val cb = CheckBox(this).apply {
                        isChecked = isCheckedU
                        buttonTintList = ColorStateList.valueOf(brandInk)
                        setOnCheckedChangeListener { _, checked ->
                            if (checked) selectedUnitIds.add(u.id) else selectedUnitIds.remove(u.id)
                            renderBuilderBody()
                        }
                    }
                    val lbl = TextView(this).apply {
                        text = "$uTitle (${u.chapterIds.size} ${if (isEn) "Ch" else "अध्याय"})"
                        setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
                        setTextColor(if (isCheckedU) brandInk else primaryInk)
                        setTypeface(null, if (isCheckedU) Typeface.BOLD else Typeface.NORMAL)
                        layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
                        setOnClickListener { cb.isChecked = !cb.isChecked }
                    }
                    uRow.addView(cb)
                    uRow.addView(lbl)
                    unitBox.addView(uRow)
                }
                body.addView(unitBox)
            } else if (scopeMode == "custom") {
                val curPickedCh = selectedChapterIds(summary).size
                val curPickedTopics = selectedNotesTopicIds.count { it.startsWith("${summary.id}:") }
                val customCard = LinearLayout(this).apply {
                    orientation = LinearLayout.HORIZONTAL
                    gravity = Gravity.CENTER_VERTICAL
                    background = makeCardBg(true)
                    setPadding(d(12), d(10), d(10), d(10))
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply { topMargin = d(8) }
                }
                val infoTv = TextView(this).apply {
                    val topicPart = if (curPickedTopics > 0) " · $curPickedTopics ${if (isEn) "Topics" else "टॉपिक"}" else ""
                    text = "$curPickedCh ${if (isEn) "Chapters" else "अध्याय"}$topicPart\n$subName"
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
                    setTextColor(primaryInk)
                    layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
                }
                val pickBtn = MaterialButton(this, null, com.google.android.material.R.attr.materialButtonOutlinedStyle).apply {
                    text = if (isEn) "✏️ Pick Topics" else "✏️ अध्याय चुनें"
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.2f)
                    setTextColor(brandInk)
                    strokeColor = ColorStateList.valueOf(brandInk)
                    cornerRadius = d(8)
                    insetTop = 0
                    insetBottom = 0
                    minWidth = 0
                    setPadding(d(10), 0, d(10), 0)
                    layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, d(34))
                    setOnClickListener {
                        dialog.dismiss()
                        showSearchableChapterUnitPicker(lockedSubject = true) {
                            showCustomPdfBuilderDialog(initialScopeMode = "custom")
                        }
                    }
                }
                customCard.addView(infoTv)
                customCard.addView(pickBtn)
                body.addView(customCard)
            }

            // 2. Required Sections Checklist
            val selectedSecCount = listOf(incTheory, incTables, incDiagrams, incSolved, incBoardVvi, incMcqs).count { it }
            addSectionHeading(
                if (isEn) "2. Required Sections Checklist" else "2. PDF में शामिल करने वाले भाग",
                "$selectedSecCount/6"
            )

            fun addSectionCheck(label: String, checkedNow: Boolean, indent: Boolean = false, onToggle: (Boolean) -> Unit) {
                val row = LinearLayout(this).apply {
                    orientation = LinearLayout.HORIZONTAL
                    gravity = Gravity.CENTER_VERTICAL
                    background = makeCardBg(checkedNow)
                    setPadding(d(10), d(6), d(10), d(6))
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply {
                        topMargin = d(5)
                        if (indent) marginStart = d(22)
                    }
                }
                val cb = CheckBox(this).apply {
                    isChecked = checkedNow
                    buttonTintList = ColorStateList.valueOf(brandInk)
                    setOnCheckedChangeListener { _, checked ->
                        onToggle(checked)
                        renderBuilderBody()
                    }
                }
                val tv = TextView(this).apply {
                    text = label
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, if (indent) 11.6f else 12.4f)
                    setTextColor(primaryInk)
                    setTypeface(null, if (checkedNow) Typeface.BOLD else Typeface.NORMAL)
                    layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
                    setOnClickListener { cb.isChecked = !cb.isChecked }
                }
                row.addView(cb)
                row.addView(tv)
                body.addView(row)
            }

            addSectionCheck(if (isEn) "NCERT Core Theory & Definitions" else "NCERT मुख्य थ्योरी व परिभाषाएँ", incTheory) { incTheory = it }
            addSectionCheck(if (isEn) "Key Formulas, Laws & Summary Tables" else "प्रमुख सूत्र, नियम व सारांश तालिकाएँ", incTables) { incTables = it }
            addSectionCheck(if (isEn) "Labeled SVG Diagrams" else "नामांकित SVG चित्र (Diagrams)", incDiagrams) { incDiagrams = it }
            addSectionCheck(if (isEn) "NCERT Solved Examples & In-Text Questions" else "NCERT हल उदाहरण व पाठ्यनिहित प्रश्न", incSolved) { incSolved = it }
            addSectionCheck(if (isEn) "Board VVI Short (2M) & Long (5M) Answers" else "बोर्ड VVI लघु (2M) व दीर्घ (5M) उत्तर", incBoardVvi) { incBoardVvi = it }
            addSectionCheck(if (isEn) "Chapter MCQs & PYQs" else "अध्याय वस्तुनिष्ठ (MCQs) व PYQs", incMcqs) { incMcqs = it }
            if (incMcqs) {
                addSectionCheck(
                    if (isEn) "Include Answer Key at End" else "अंत में उत्तर कुंजी (Answer Key) शामिल करें",
                    incAnswerKeyAtEnd,
                    indent = true
                ) { incAnswerKeyAtEnd = it }
            }

            // 3. Print Layout
            addSectionHeading(if (isEn) "3. Print Layout" else "3. प्रिंट लेआउट")
            val orientRow = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { bottomMargin = d(6) }
            }
            orientRow.addView(makeTogglePill(if (isEn) "📄 Portrait" else "📄 पोर्ट्रेट", !orientLandscape, 1f) {
                orientLandscape = false
                renderBuilderBody()
            })
            orientRow.addView(makeTogglePill(if (isEn) "🖼️ Landscape" else "🖼️ लैंडस्केप", orientLandscape, 1f) {
                orientLandscape = true
                renderBuilderBody()
            }.apply { (layoutParams as LinearLayout.LayoutParams).marginEnd = 0 })
            body.addView(orientRow)

            val colsRow = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { bottomMargin = d(6) }
            }
            colsRow.addView(makeTogglePill(if (isEn) "1 Column" else "1 कॉलम", colCount == 1, 1f) {
                colCount = 1
                renderBuilderBody()
            })
            colsRow.addView(makeTogglePill(if (isEn) "2 Columns" else "2 कॉलम", colCount >= 2, 1f) {
                colCount = 2
                renderBuilderBody()
            }.apply { (layoutParams as LinearLayout.LayoutParams).marginEnd = 0 })
            body.addView(colsRow)

            val inkRow = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT)
            }
            inkRow.addView(makeTogglePill(if (isEn) "🎨 Full Color" else "🎨 पूर्ण रंग", !inkBw, 1f) {
                inkBw = false
                renderBuilderBody()
            })
            inkRow.addView(makeTogglePill(if (isEn) "🖨️ Ink-Saver B&W" else "🖨️ इंक-सेवर B&W", inkBw, 1f) {
                inkBw = true
                renderBuilderBody()
            }.apply { (layoutParams as LinearLayout.LayoutParams).marginEnd = 0 })
            body.addView(inkRow)

            val canExport = selectedSecCount > 0 && (scopeMode != "units" || selectedUnitIds.isNotEmpty())
            btnGenerateDownload.isEnabled = canExport
            btnGenerateDownload.alpha = if (canExport) 1f else 0.45f
            btnSharePdf.isEnabled = canExport
            btnSharePdf.alpha = if (canExport) 1f else 0.45f

            scrollView.post { scrollView.scrollY = prevY }
        }

        fun executeBuildAndExport(shareMode: Boolean) {
            val selectedSecCount = listOf(incTheory, incTables, incDiagrams, incSolved, incBoardVvi, incMcqs).count { it }
            if (selectedSecCount == 0) {
                Toast.makeText(
                    this,
                    if (isEn) "Select at least 1 section to build your A4 PDF." else "A4 PDF बनाने के लिए कम से कम 1 भाग चुनें।",
                    Toast.LENGTH_SHORT
                ).show()
                return
            }
            when (scopeMode) {
                "book" -> {
                    activeScope = ExportScope.BOOK
                    customSelectedChapterIds.clear()
                    selectedNotesTopicIds.clear()
                    activeFocusedTopicsByChapter = emptyMap()
                }
                "units" -> {
                    val unitChIds = summary.units
                        .filter { selectedUnitIds.contains(it.id) }
                        .flatMap { it.chapterIds }
                        .distinct()
                    if (unitChIds.isEmpty()) {
                        Toast.makeText(this, if (isEn) "Select at least 1 unit." else "कम से कम 1 इकाई चुनें।", Toast.LENGTH_SHORT).show()
                        return
                    }
                    activeScope = ExportScope.CUSTOM
                    customSelectedChapterIds.clear()
                    customSelectedChapterIds.addAll(unitChIds)
                    activeChapterId = unitChIds.first()
                    selectedNotesTopicIds.clear()
                    activeFocusedTopicsByChapter = emptyMap()
                }
                else -> {
                    val picked = selectedChapterIds(summary)
                    if (picked.size == 1) {
                        activeScope = ExportScope.SINGLE
                        activeChapterId = picked.first()
                    } else if (picked.size >= summary.chapterSummaries.size) {
                        activeScope = ExportScope.BOOK
                    } else {
                        activeScope = ExportScope.CUSTOM
                        customSelectedChapterIds.clear()
                        customSelectedChapterIds.addAll(picked)
                        activeChapterId = picked.first()
                    }
                }
            }
            printState = printState.copy(
                includeTheory = incTheory,
                includeTables = incTables,
                includeDiagrams = incDiagrams,
                includeSolvedExamples = incSolved,
                includeVvi = incBoardVvi,
                includeShortPyqs = incBoardVvi,
                includeLongPyqs = incBoardVvi,
                includeExpected2027 = incBoardVvi,
                includeObjectivePyqs = incMcqs,
                hideAnswers = !incAnswerKeyAtEnd,
                orientation = if (orientLandscape) PageOrientation.LANDSCAPE else PageOrientation.PORTRAIT,
                columnCount = colCount,
                inkMode = if (inkBw) InkMode.PURE_BW else InkMode.FULL_COLOR
            )
            AppPreferences.savePrintState(this, printState)
            dialog.dismiss()
            openNotesReaderForCurrentSelection()
            runWhenNotesReady {
                val safeName = buildExportFileName()
                if (shareMode) {
                    PdfExportHelper.shareWebViewPdf(
                        this@MainActivity,
                        binding.notesWebView,
                        safeName,
                        printState.isLandscape,
                        { err -> showActionError(err) }
                    )
                } else {
                    PdfExportHelper.downloadWebViewPdfSilently(
                        this@MainActivity,
                        binding.notesWebView,
                        safeName,
                        printState.isLandscape,
                        { savedPath ->
                            Toast.makeText(this@MainActivity, "✓ Saved: $savedPath", Toast.LENGTH_LONG).show()
                        },
                        { err -> showActionError(err) }
                    )
                }
            }
        }

        setSafeClickListener(btnGenerateDownload, "Generate and download custom A4 PDF") {
            executeBuildAndExport(shareMode = false)
        }
        setSafeClickListener(btnSharePdf, "Share custom A4 PDF") {
            executeBuildAndExport(shareMode = true)
        }

        renderBuilderBody()
        dialog.setContentView(root)
        dialog.show()
    }

    private fun showSearchableChapterUnitPicker(
        lockedSubject: Boolean = false,
        onApplyForPdf: (() -> Unit)? = null
    ) {
        val visible = visibleSubjectSummaries()
        if (visible.isEmpty()) return
        var workingSummary = activeSubjectSummary ?: visible.first()
        val workingSelection = linkedSetOf<Int>()
        workingSelection.addAll(selectedChapterIds(workingSummary))
        val workingTopics = linkedSetOf<String>()
        if (workingSummary.id == activeSubjectSummary?.id) {
            val prefix = "${workingSummary.id}:"
            workingTopics.addAll(selectedNotesTopicIds.filter { it.startsWith(prefix) })
        }
        val sheetExpandedUnits = linkedSetOf<String>()
        val sheetExpandedTopicChapters = linkedSetOf<Int>()
        if (activeUnitId.isNotBlank()) sheetExpandedUnits.add(activeUnitId)
        else workingSummary.units.firstOrNull()?.id?.let { sheetExpandedUnits.add(it) }

        val dialog = BottomSheetDialog(this)
        val pBind = DialogSearchablePickerBinding.inflate(layoutInflater)
        dialog.setContentView(pBind.root)

        val dark = AppPreferences.isDarkThemeActive(this)
        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        val panelBg = if (dark) Color.BLACK else Color.WHITE
        val inputBg = if (dark) Color.parseColor("#111315") else ContextCompat.getColor(this, R.color.surface_light_alt)
        val primaryInk = if (dark) Color.WHITE else ContextCompat.getColor(this, R.color.text_primary_light)
        val secondaryInk = if (dark) Color.parseColor("#9CA3AF") else ContextCompat.getColor(this, R.color.text_secondary_light)
        val brandInk = if (dark) Color.parseColor("#5EEAD4") else ContextCompat.getColor(this, R.color.brand_topbar)
        val brandSolid = if (dark) Color.parseColor("#0F4C5C") else ContextCompat.getColor(this, R.color.brand_topbar)
        val borderCol = if (dark) Color.parseColor("#222222") else ContextCompat.getColor(this, R.color.border_light)
        val highlightBg = if (dark) Color.parseColor("#0B262B") else Color.parseColor("#E6F2F5")

        pBind.pickerRoot.setBackgroundColor(panelBg)
        pBind.tvPickerTitle.setTextColor(primaryInk)
        pBind.btnClosePicker.setTextColor(secondaryInk)
        pBind.etPickerSearch.setBackgroundColor(inputBg)
        pBind.etPickerSearch.setTextColor(primaryInk)
        pBind.etPickerSearch.setHintTextColor(secondaryInk)
        pBind.pickerFooterDivider.setBackgroundColor(borderCol)
        pBind.tvPickerSelectionSummary.setTextColor(secondaryInk)
        pBind.btnPickerSelectAll.setTextColor(brandInk)
        pBind.btnPickerSelectAll.strokeColor = ColorStateList.valueOf(brandInk)
        pBind.btnPickerApply.backgroundTintList = ColorStateList.valueOf(brandSolid)
        setSafeClickListener(pBind.btnClosePicker, "Close chapter selector") { dialog.dismiss() }

        val dp = resources.displayMetrics.density
        val padH = (8 * dp).roundToInt()

        pBind.pickerLockedSubjectBar.background = GradientDrawable().apply {
            cornerRadius = (10 * dp)
            setColor(inputBg)
            setStroke((1 * dp).roundToInt(), borderCol)
        }
        pBind.tvPickerLockedSubName.setTextColor(primaryInk)
        pBind.tvPickerLiveTopicsPill.setTextColor(brandInk)
        pBind.tvPickerLiveTopicsPill.background = GradientDrawable().apply {
            cornerRadius = (99 * dp)
            setColor(highlightBg)
            setStroke((1 * dp).roundToInt(), brandInk)
        }

        fun updateSummaryBar() {
            val total = workingSummary.chapterSummaries.size
            val selectedCount = workingSelection.size
            var effectiveTopicsCount = 0
            for (cid in workingSelection) {
                val chTopics = getTopicsForChapter(workingSummary.id, cid)
                val pickedInCh = chTopics.count { workingTopics.contains(it.optString("id")) }
                effectiveTopicsCount += if (pickedInCh > 0) pickedInCh else maxOf(1, chTopics.size)
            }
            pBind.tvPickerLiveTopicsPill.text = if (isEn) {
                "$effectiveTopicsCount Topics Selected"
            } else {
                "$effectiveTopicsCount टॉपिक चुने गए"
            }
            pBind.tvPickerSelectionSummary.text = if (isEn) {
                "$selectedCount / $total ch · $effectiveTopicsCount topics"
            } else {
                "$selectedCount / $total अध्याय · $effectiveTopicsCount टॉपिक"
            }
            pBind.btnPickerApply.text = when {
                onApplyForPdf != null -> if (isEn) "✓ Use in PDF Builder ($selectedCount)" else "✓ PDF में लागू ($selectedCount)"
                lockedSubject -> if (isEn) "📖 Start Focused Reading" else "📖 फोकस्ड रीडिंग शुरू करें"
                else -> if (isEn) "Open ($selectedCount)" else "खोलें ($selectedCount)"
            }
            pBind.btnPickerSelectAll.text = if (selectedCount >= total && total > 0) {
                if (isEn) "Clear" else "साफ़ करें"
            } else {
                if (isEn) "Full Book" else "पूरी पुस्तक"
            }
        }

        fun buildFocusedTopicsMapForSelection(summary: SubjectSummaryModel, chIds: Set<Int>, topicIds: Set<String>, useEn: Boolean): Map<Int, List<String>> {
            if (topicIds.isEmpty()) return emptyMap()
            val out = LinkedHashMap<Int, List<String>>()
            for (chId in chIds) {
                val topics = getTopicsForChapter(summary.id, chId)
                val matched = topics.mapNotNull { t ->
                    val tid = t.optString("id")
                    if (tid !in topicIds) return@mapNotNull null
                    val code = t.optString("code")
                    val title = if (useEn) t.optString("titleEn").ifBlank { t.optString("titleHi") }
                    else t.optString("titleHi").ifBlank { t.optString("titleEn") }
                    if (code.isNotBlank()) "$code $title" else title
                }
                if (matched.isNotEmpty()) out[chId] = matched
            }
            return out
        }

        fun appendChapterAndTopicsRows(
            ch: ChapterSummaryModel,
            query: String,
            isUrdu: Boolean,
            useEnglish: Boolean,
            indentDp: Int,
            rerender: () -> Unit
        ) {
            val isCheckedNow = workingSelection.contains(ch.id)
            val chTopics = getTopicsForChapter(workingSummary.id, ch.id)
            val matchingTopics = if (query.isEmpty()) chTopics else chTopics.filter { t ->
                t.optString("titleHi").lowercase().contains(query) ||
                    t.optString("titleEn").lowercase().contains(query) ||
                    t.optString("code").lowercase().contains(query)
            }
            val selectedTopicsForCh = chTopics.count { workingTopics.contains(it.optString("id")) }
            val isTopicsExpanded = sheetExpandedTopicChapters.contains(ch.id) || (query.isNotEmpty() && matchingTopics.isNotEmpty())

            val chRow = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setPadding((indentDp * dp).roundToInt(), (5 * dp).roundToInt(), padH, (5 * dp).roundToInt())
                setBackgroundColor(if (isCheckedNow) highlightBg else Color.TRANSPARENT)
            }
            val chCb = CheckBox(this).apply {
                isChecked = isCheckedNow
                buttonTintList = ColorStateList.valueOf(brandInk)
                setOnCheckedChangeListener { _, checked ->
                    if (checked) {
                        workingSelection.add(ch.id)
                    } else {
                        workingSelection.remove(ch.id)
                        chTopics.forEach { workingTopics.remove(it.optString("id")) }
                    }
                    updateSummaryBar()
                    rerender()
                }
            }
            val chText = TextView(this).apply {
                text = when {
                    isUrdu -> "سبق ${ch.id}. ${ch.titleHindi}"
                    useEnglish -> "Ch ${ch.id}. ${ch.titleEnglish.ifBlank { ch.titleHindi }}"
                    else -> "Ch ${ch.id}. ${ch.titleHindi}"
                }
                layoutDirection = if (isUrdu) View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
                setTextColor(if (isCheckedNow) brandInk else primaryInk)
                setTypeface(null, if (isCheckedNow) Typeface.BOLD else Typeface.NORMAL)
                layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
                setOnClickListener {
                    runUiSafely("Select chapter") {
                        activeSubjectSummary = workingSummary
                        activeChapterId = ch.id
                        activeUnitId = ch.unitId
                        activeScope = ExportScope.SINGLE
                        customSelectedChapterIds.clear()
                        val chTopicIdSet = chTopics.map { it.optString("id") }.toSet()
                        val keptTopics = workingTopics.filterTo(linkedSetOf()) { it in chTopicIdSet }
                        selectedNotesTopicIds.clear()
                        selectedNotesTopicIds.addAll(keptTopics)
                        activeFocusedTopicsByChapter = buildFocusedTopicsMapForSelection(
                            workingSummary,
                            setOf(ch.id),
                            selectedNotesTopicIds,
                            useEnglish
                        )
                        openNotesReaderForCurrentSelection()
                        dialog.dismiss()
                    }
                }
            }
            chRow.addView(chCb)
            chRow.addView(chText)

            if (chTopics.isNotEmpty()) {
                val topicToggle = MaterialButton(this, null, com.google.android.material.R.attr.materialButtonOutlinedStyle).apply {
                    text = if (selectedTopicsForCh > 0) {
                        "${if (isTopicsExpanded) "▾" else "▸"} 🎯$selectedTopicsForCh"
                    } else {
                        "${if (isTopicsExpanded) "▾" else "▸"} ${if (useEnglish) "Topics" else "टॉपिक"}(${chTopics.size})"
                    }
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 10.5f)
                    setTextColor(if (selectedTopicsForCh > 0) brandInk else secondaryInk)
                    strokeColor = ColorStateList.valueOf(if (selectedTopicsForCh > 0) brandInk else borderCol)
                    cornerRadius = (8 * dp).roundToInt()
                    insetTop = 0
                    insetBottom = 0
                    minWidth = 0
                    minimumWidth = 0
                    val pHBtn = (7 * dp).roundToInt()
                    setPadding(pHBtn, 0, pHBtn, 0)
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.WRAP_CONTENT,
                        (28 * dp).roundToInt()
                    ).apply { marginStart = (4 * dp).roundToInt() }
                    setOnClickListener {
                        if (sheetExpandedTopicChapters.contains(ch.id)) sheetExpandedTopicChapters.remove(ch.id)
                        else sheetExpandedTopicChapters.add(ch.id)
                        rerender()
                    }
                }
                chRow.addView(topicToggle)
            }
            pBind.pickerItemsContainer.addView(chRow)

            if (isTopicsExpanded && chTopics.isNotEmpty()) {
                val topicsToShow = if (matchingTopics.isNotEmpty()) matchingTopics else chTopics
                for (t in topicsToShow) {
                    val tid = t.optString("id")
                    val code = t.optString("code")
                    val tTitle = if (useEnglish) t.optString("titleEn").ifBlank { t.optString("titleHi") }
                    else t.optString("titleHi").ifBlank { t.optString("titleEn") }
                    val tChecked = workingTopics.contains(tid)
                    val tRow = LinearLayout(this).apply {
                        orientation = LinearLayout.HORIZONTAL
                        gravity = Gravity.CENTER_VERTICAL
                        setPadding(((indentDp + 20) * dp).roundToInt(), (2 * dp).roundToInt(), padH, (2 * dp).roundToInt())
                        setBackgroundColor(if (tChecked) highlightBg else Color.TRANSPARENT)
                    }
                    val tCb = CheckBox(this).apply {
                        isChecked = tChecked
                        buttonTintList = ColorStateList.valueOf(brandInk)
                        scaleX = 0.88f
                        scaleY = 0.88f
                        setOnCheckedChangeListener { _, checked ->
                            if (checked) {
                                workingTopics.add(tid)
                                workingSelection.add(ch.id)
                            } else {
                                workingTopics.remove(tid)
                            }
                            updateSummaryBar()
                            rerender()
                        }
                    }
                    val tLabel = TextView(this).apply {
                        text = if (code.isNotBlank()) "$code $tTitle" else tTitle
                        setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
                        setTextColor(if (tChecked) brandInk else secondaryInk)
                        setTypeface(null, if (tChecked) Typeface.BOLD else Typeface.NORMAL)
                        layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
                        setOnClickListener { tCb.isChecked = !tCb.isChecked }
                    }
                    tRow.addView(tCb)
                    tRow.addView(tLabel)
                    pBind.pickerItemsContainer.addView(tRow)
                }
            }
        }

        fun renderPickerItems(rawQuery: String) {
            val prevScrollY = pBind.pickerItemsScroll.scrollY
            val query = rawQuery.trim().lowercase()
            val isUrdu = workingSummary.id == "urdu"
            val useEnglish = !isUrdu &&
                (workingSummary.id == "english" || (isEn && AppPreferences.supportsMediumToggle(workingSummary.id)))
            val lockedTitleName = when {
                isUrdu -> workingSummary.nameHindi
                useEnglish -> workingSummary.nameEnglish
                else -> workingSummary.nameHindi
            }
            pBind.tvPickerLockedSubName.text = lockedTitleName
            pBind.tvPickerTitle.text = when {
                onApplyForPdf != null -> "$lockedTitleName — ${if (isEn) "Select Chapters / Topics for PDF" else "PDF हेतु अध्याय / टॉपिक चुनें"}"
                lockedSubject -> "$lockedTitleName — ${if (isEn) "Custom Study" else "कस्टम अध्ययन"}"
                isUrdu -> "${workingSummary.nameHindi} — ابواب، اسباق اور موضوعات"
                useEnglish -> "${workingSummary.nameEnglish} — Units, Chapters & Topics"
                else -> "${workingSummary.nameHindi} — इकाई, अध्याय व NCERT टॉपिक"
            }
            pBind.etPickerSearch.hint = when {
                isUrdu -> "🔍 سبق، باب یا موضوع تلاش کریں..."
                useEnglish -> "🔍 Filter units, chapters, or NCERT topics..."
                else -> "🔍 इकाई, अध्याय या NCERT टॉपिक खोजें..."
            }
            pBind.pickerItemsContainer.removeAllViews()

            val chapters = workingSummary.chapterSummaries
            if (workingSummary.units.isNotEmpty()) {
                for (unit in workingSummary.units) {
                    val unitChapters = chapters.filter { ch ->
                        if (!unit.chapterIds.contains(ch.id)) return@filter false
                        if (query.isEmpty()) return@filter true
                        val topicMatch = getTopicsForChapter(workingSummary.id, ch.id).any { t ->
                            t.optString("titleHi").lowercase().contains(query) ||
                                t.optString("titleEn").lowercase().contains(query) ||
                                t.optString("code").lowercase().contains(query)
                        }
                        topicMatch ||
                            ch.titleHindi.lowercase().contains(query) ||
                            ch.titleEnglish.lowercase().contains(query) ||
                            unit.titleHindi.lowercase().contains(query) ||
                            unit.titleEnglish.lowercase().contains(query) ||
                            "ch ${ch.id}".contains(query) ||
                            "${ch.id}".contains(query)
                    }
                    if (query.isNotEmpty() && unitChapters.isEmpty()) continue

                    val allUnitIds = unit.chapterIds.filter { id -> chapters.any { it.id == id } }
                    val allUnitSelected = allUnitIds.isNotEmpty() && allUnitIds.all { workingSelection.contains(it) }
                    val isUnitExpanded = query.isNotEmpty() || sheetExpandedUnits.contains(unit.id)

                    val unitRow = LinearLayout(this).apply {
                        orientation = LinearLayout.HORIZONTAL
                        gravity = Gravity.CENTER_VERTICAL
                        setPadding(padH, (8 * dp).roundToInt(), padH, (8 * dp).roundToInt())
                        setBackgroundColor(if (allUnitSelected) highlightBg else Color.TRANSPARENT)
                    }

                    val unitCb = CheckBox(this).apply {
                        isChecked = allUnitSelected
                        buttonTintList = ColorStateList.valueOf(brandInk)
                        setOnCheckedChangeListener { _, checked ->
                            if (checked) {
                                workingSelection.addAll(allUnitIds)
                            } else {
                                workingSelection.removeAll(allUnitIds.toSet())
                                allUnitIds.forEach { cid ->
                                    getTopicsForChapter(workingSummary.id, cid).forEach {
                                        workingTopics.remove(it.optString("id"))
                                    }
                                }
                            }
                            updateSummaryBar()
                            renderPickerItems(pBind.etPickerSearch.text?.toString().orEmpty())
                        }
                    }

                    val unitLabel = TextView(this).apply {
                        text = when {
                            isUrdu -> "${if (isUnitExpanded) "▾" else "▸"} ${unit.roman}: ${unit.titleHindi} (${unit.bsebWeightage})"
                            useEnglish -> "${if (isUnitExpanded) "▾" else "▸"} Unit ${unit.roman}: ${unit.titleEnglish.ifBlank { unit.titleHindi }}"
                            else -> "${if (isUnitExpanded) "▾" else "▸"} इकाई ${unit.roman}: ${unit.titleHindi}"
                        }
                        layoutDirection = if (isUrdu) View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR
                        setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f)
                        setTypeface(null, Typeface.BOLD)
                        setTextColor(brandInk)
                        layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
                        setOnClickListener {
                            if (sheetExpandedUnits.contains(unit.id)) sheetExpandedUnits.remove(unit.id)
                            else sheetExpandedUnits.add(unit.id)
                            renderPickerItems(pBind.etPickerSearch.text?.toString().orEmpty())
                        }
                    }

                    unitRow.addView(unitCb)
                    unitRow.addView(unitLabel)
                    pBind.pickerItemsContainer.addView(unitRow)

                    if (isUnitExpanded) {
                        for (ch in unitChapters) {
                            appendChapterAndTopicsRows(ch, query, isUrdu, useEnglish, 20) {
                                renderPickerItems(pBind.etPickerSearch.text?.toString().orEmpty())
                            }
                        }
                    }
                }
            } else {
                for (ch in chapters) {
                    val topicMatch = query.isNotEmpty() && getTopicsForChapter(workingSummary.id, ch.id).any { t ->
                        t.optString("titleHi").lowercase().contains(query) ||
                            t.optString("titleEn").lowercase().contains(query) ||
                            t.optString("code").lowercase().contains(query)
                    }
                    if (query.isNotEmpty() && !topicMatch && !ch.titleHindi.lowercase().contains(query) && !ch.titleEnglish.lowercase().contains(query)) {
                        continue
                    }
                    appendChapterAndTopicsRows(ch, query, isUrdu, useEnglish, 8) {
                        renderPickerItems(pBind.etPickerSearch.text?.toString().orEmpty())
                    }
                }
            }

            if (pBind.pickerItemsContainer.childCount == 0) {
                val empty = TextView(this).apply {
                    text = if (isUrdu) "کوئی سبق نہیں ملا" else if (isEn) "No matching chapters or topics" else "कोई अध्याय या टॉपिक नहीं मिला"
                    setTextColor(secondaryInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f)
                    setPadding(padH, padH, padH, padH)
                }
                pBind.pickerItemsContainer.addView(empty)
            }
            updateSummaryBar()
            if (prevScrollY > 0) {
                pBind.pickerItemsScroll.post { pBind.pickerItemsScroll.scrollY = prevScrollY }
            }
        }

        fun renderSubjectChips() {
            pBind.pickerSubjectChipsRow.removeAllViews()
            for (sub in visible) {
                val selected = sub.id == workingSummary.id
                val chip = MaterialButton(this, null, com.google.android.material.R.attr.materialButtonOutlinedStyle).apply {
                    text = when {
                        sub.id == "urdu" -> if (isEn) "Urdu" else "उर्दू"
                        isEn -> sub.nameEnglish
                        else -> sub.nameHindi
                    }
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
                    setTextColor(if (selected) Color.WHITE else primaryInk)
                    backgroundTintList = ColorStateList.valueOf(if (selected) brandSolid else inputBg)
                    strokeColor = ColorStateList.valueOf(if (selected) brandSolid else borderCol)
                    cornerRadius = (16 * dp).roundToInt()
                    insetTop = 0
                    insetBottom = 0
                    minWidth = 0
                    minimumWidth = 0
                    val pH = (11 * dp).roundToInt()
                    setPadding(pH, 0, pH, 0)
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.WRAP_CONTENT,
                        (32 * dp).roundToInt()
                    ).apply { marginEnd = (6 * dp).roundToInt() }
                    setOnClickListener {
                        if (sub.id != workingSummary.id) {
                            workingSummary = sub
                            workingSelection.clear()
                            workingTopics.clear()
                            sheetExpandedTopicChapters.clear()
                            sub.chapterSummaries.firstOrNull()?.id?.let { workingSelection.add(it) }
                            sheetExpandedUnits.clear()
                            sub.units.firstOrNull()?.id?.let { sheetExpandedUnits.add(it) }
                            renderSubjectChips()
                            renderPickerItems(pBind.etPickerSearch.text?.toString().orEmpty())
                        }
                    }
                }
                pBind.pickerSubjectChipsRow.addView(chip)
            }
        }

        setSafeClickListener(pBind.btnPickerSelectAll, "Select all or clear") {
            val allIds = workingSummary.chapterSummaries.map { it.id }
            if (workingSelection.size >= allIds.size && allIds.isNotEmpty()) {
                workingSelection.clear()
                workingTopics.clear()
            } else {
                workingSelection.clear()
                workingSelection.addAll(allIds)
            }
            renderPickerItems(pBind.etPickerSearch.text?.toString().orEmpty())
        }

        setSafeClickListener(pBind.btnPickerApply, "Apply chapter selection") {
            if (workingSelection.isEmpty()) {
                Toast.makeText(
                    this,
                    if (isEn) "Select at least one chapter." else "कम से कम एक अध्याय चुनें।",
                    Toast.LENGTH_SHORT
                ).show()
                return@setSafeClickListener
            }
            activeSubjectSummary = workingSummary
            val allIds = workingSummary.chapterSummaries.map { it.id }
            when {
                workingSelection.size == 1 -> {
                    val onlyId = workingSelection.first()
                    val chSummary = workingSummary.chapterSummaries.firstOrNull { it.id == onlyId }
                    activeScope = ExportScope.SINGLE
                    activeChapterId = onlyId
                    activeUnitId = chSummary?.unitId.orEmpty()
                    customSelectedChapterIds.clear()
                }
                workingSelection.size >= allIds.size -> {
                    activeScope = ExportScope.BOOK
                    activeChapterId = allIds.firstOrNull() ?: 1
                    customSelectedChapterIds.clear()
                }
                else -> {
                    activeScope = ExportScope.CUSTOM
                    customSelectedChapterIds.clear()
                    customSelectedChapterIds.addAll(workingSelection)
                    activeChapterId = workingSelection.first()
                }
            }
            val useEnglish = workingSummary.id != "urdu" &&
                (workingSummary.id == "english" || (isEn && AppPreferences.supportsMediumToggle(workingSummary.id)))
            selectedNotesTopicIds.clear()
            selectedNotesTopicIds.addAll(workingTopics)
            activeFocusedTopicsByChapter = buildFocusedTopicsMapForSelection(
                workingSummary,
                workingSelection,
                selectedNotesTopicIds,
                useEnglish
            )
            dialog.dismiss()
            if (onApplyForPdf != null) {
                onApplyForPdf.invoke()
            } else {
                openNotesReaderForCurrentSelection()
            }
        }

        if (lockedSubject) {
            pBind.pickerSubjectChipsScroll.visibility = View.GONE
            pBind.pickerLockedSubjectBar.visibility = View.VISIBLE
        } else {
            pBind.pickerLockedSubjectBar.visibility = View.GONE
            pBind.pickerSubjectChipsScroll.visibility = View.VISIBLE
            renderSubjectChips()
        }
        renderPickerItems("")
        pBind.etPickerSearch.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                renderPickerItems(s?.toString().orEmpty())
            }
            override fun afterTextChanged(s: Editable?) = Unit
        })

        dialog.show()
    }

    private fun setupBottomNavigation() {
        binding.bottomNav.isItemActiveIndicatorEnabled = false
        binding.bottomNav.selectedItemId = R.id.nav_dashboard
        binding.bottomNav.setOnItemSelectedListener { item ->
            if (isProgrammaticTabSelect || item.itemId == activeTabId) return@setOnItemSelectedListener true
            try {
                switchTab(item.itemId)
                true
            } catch (ex: Exception) {
                Log.e("MainActivity", "Unable to switch tabs", ex)
                showActionError("This section could not be opened.")
                false
            }
        }
    }

    private fun setupBackHandler() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                when {
                    isExamModeActive -> {
                        binding.testsWebView.evaluateJavascript(
                            "if (window.onNativeExamBackPressed) window.onNativeExamBackPressed();",
                            null
                        )
                    }
                    isFullScreenReading -> toggleFullScreenReadingMode(false)
                    binding.chapterSearchBar.visibility == View.VISIBLE -> closeChapterSearchBar()
                    activeTabId == R.id.nav_notes && notesMode == NotesMode.EBOOKS && activeEbookSubjectId != null -> openEbooksSubjectSubpage(null)
                    activeTabId == R.id.nav_notes && notesMode == NotesMode.A4_NOTES && notesLevel == NotesLevel.READER -> showNotesLevel(NotesLevel.UNITS)
                    activeTabId == R.id.nav_notes && notesMode == NotesMode.A4_NOTES && notesLevel == NotesLevel.UNITS -> showNotesLevel(NotesLevel.SUBJECTS)
                    activeTabId == R.id.nav_tests && isDirectExamFromDashboard -> {
                        isDirectExamFromDashboard = false
                        binding.testsWebView.evaluateJavascript(
                            "if (window.onNativeDirectExamExit) window.onNativeDirectExamExit();",
                            null
                        )
                        binding.bottomNav.selectedItemId = R.id.nav_dashboard
                    }
                    activeTabId != R.id.nav_dashboard -> binding.bottomNav.selectedItemId = R.id.nav_dashboard
                    else -> finish()
                }
            }
        })
    }

    private fun switchTab(tabId: Int) {
        if (tabId !in setOf(R.id.nav_dashboard, R.id.nav_notes, R.id.nav_revision, R.id.nav_tests)) return
        isDirectExamFromDashboard = false
        if (isFullScreenReading && tabId != R.id.nav_notes) {
            toggleFullScreenReadingMode(false)
        }
        activeTabId = tabId
        updateTopBarVisibility()
        updateKeepScreenAwake()
        binding.dashboardWebView.visibility = if (tabId == R.id.nav_dashboard) View.VISIBLE else View.GONE
        binding.notesTabContainer.visibility = if (tabId == R.id.nav_notes) View.VISIBLE else View.GONE
        binding.revisionTabContainer.visibility = if (tabId == R.id.nav_revision) View.VISIBLE else View.GONE
        binding.testsTabContainer.visibility = if (tabId == R.id.nav_tests) View.VISIBLE else View.GONE

        if (binding.bottomNav.selectedItemId != tabId) {
            isProgrammaticTabSelect = true
            try {
                binding.bottomNav.selectedItemId = tabId
            } finally {
                isProgrammaticTabSelect = false
            }
        }

        when (tabId) {
            R.id.nav_dashboard -> {
                if (dashboardWebViewReady) {
                    binding.dashboardWebView.evaluateJavascript("if (window.refreshDashboard) window.refreshDashboard();", null)
                }
            }
            R.id.nav_notes -> {
                updateNotesTabModeVisibility()
                if (notesMode == NotesMode.EBOOKS) {
                    if (activeEbookSubjectId != null) renderEbooksChaptersSubpage()
                    else renderEbooksSubjectsLanding()
                } else if (notesLevel == NotesLevel.SUBJECTS) {
                    renderNotesSubjectsLanding()
                } else if (notesLevel == NotesLevel.UNITS) {
                    renderNotesUnitsBrowser()
                } else if (activeSubject?.chapters.isNullOrEmpty() && subjectLoadJob?.isActive != true) {
                    loadSelectedSubjectChapters()
                } else if (!notesRenderedOnce) {
                    renderNotesDocument()
                }
            }
            R.id.nav_revision -> {
                loadRevisionPortal()
                if (revisionWebViewReady) {
                    binding.revisionWebView.evaluateJavascript("if (window.refreshDashboard) window.refreshDashboard();", null)
                }
            }
            R.id.nav_tests -> loadTestsPortal()
        }
    }

    private fun updateKeepScreenAwake() {
        val shouldKeepAwake = activeTabId != R.id.nav_dashboard &&
            AppPreferences.isKeepScreenAwakeEnabled(this)
        if (shouldKeepAwake) window.addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        else window.clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    }

    private fun performOptionHapticFeedback() {
        if (!AppPreferences.isHapticFeedbackEnabled(this) || isFinishing || isDestroyed) return
        runOnUiThread {
            if (!isFinishing && !isDestroyed) {
                binding.root.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP)
            }
        }
    }

    private fun loadSubject(subjectId: String, initialChapterId: Int, switchToNotes: Boolean) {
        val summary = subjectSummaries.firstOrNull { it.id == subjectId }
        if (summary == null) {
            showActionError("The selected subject is unavailable.")
            return
        }
        subjectLoadJob?.cancel()
        notesRenderJob?.cancel()
        renderRequestId++
        activeSubjectSummary = summary
        activeSubject = summary.toFullModel(emptyList())
        refreshSubjectSmartToolsVisibility()
        activeScope = ExportScope.SINGLE
        customSelectedChapterIds.clear()
        selectedNotesTopicIds.clear()
        activeFocusedTopicsByChapter = emptyMap()
        val targetChapter = summary.chapterSummaries.firstOrNull { it.id == initialChapterId }
            ?: summary.chapterSummaries.firstOrNull()
        activeChapterId = targetChapter?.id ?: 1
        activeUnitId = targetChapter?.unitId ?: summary.units.firstOrNull()?.id.orEmpty()
        notesRenderedOnce = false
        notesDocumentReady = false

        updateChapterUnitPickerLabel()
        updateBookmarkButtonUi()
        updateCompleteChapterButtonUi()

        if (switchToNotes) {
            notesMode = NotesMode.A4_NOTES
            showNotesLevel(NotesLevel.READER)
            switchTab(R.id.nav_notes)
            loadSelectedSubjectChapters()
        } else if (activeTabId == R.id.nav_notes && notesMode == NotesMode.A4_NOTES && notesLevel == NotesLevel.READER) {
            loadSelectedSubjectChapters()
        }
    }

    private fun SubjectSummaryModel.toFullModel(chapters: List<ChapterModel>) = SubjectFullModel(
        id = id,
        nameHindi = nameHindi,
        nameEnglish = nameEnglish,
        shortCode = shortCode,
        totalMarksLabel = totalMarksLabel,
        subtitleHindi = subtitleHindi,
        units = units,
        chapters = chapters
    )

    private fun selectedChapterIds(summary: SubjectSummaryModel): List<Int> = when (activeScope) {
        ExportScope.SINGLE -> listOfNotNull(
            summary.chapterSummaries.firstOrNull { it.id == activeChapterId }?.id
                ?: summary.chapterSummaries.firstOrNull()?.id
        )
        ExportScope.UNIT -> {
            val unitIds = summary.units.firstOrNull { it.id == activeUnitId }?.chapterIds.orEmpty().toSet()
            summary.chapterSummaries.filter { it.id in unitIds }.map { it.id }
                .ifEmpty { listOfNotNull(summary.chapterSummaries.firstOrNull()?.id) }
        }
        ExportScope.CUSTOM -> {
            val valid = summary.chapterSummaries.filter { customSelectedChapterIds.contains(it.id) }.map { it.id }
            valid.ifEmpty { listOfNotNull(summary.chapterSummaries.firstOrNull()?.id) }
        }
        ExportScope.BOOK -> summary.chapterSummaries.map { it.id }
    }

    private fun loadSelectedSubjectChapters() {
        val summary = activeSubjectSummary ?: return
        val requestedChapterIds = selectedChapterIds(summary)
        if (requestedChapterIds.isEmpty()) {
            subjectLoadJob?.cancel()
            notesRenderJob?.cancel()
            activeSubject = summary.toFullModel(emptyList())
            showNotesUnavailableMessage()
            return
        }
        subjectLoadJob?.cancel()
        notesRenderJob?.cancel()
        notesDocumentReady = false
        notesRenderedOnce = false
        binding.notesLoadingIndicator.visibility = View.VISIBLE

        subjectLoadJob = lifecycleScope.launch {
            try {
                val loaded = withContext(Dispatchers.IO) {
                    repository.getSubjectFull(summary.id, requestedChapterIds.toSet())
                }
                if (activeSubjectSummary?.id != summary.id || isFinishing || isDestroyed) return@launch
                activeSubject = loaded
                updateChapterUnitPickerLabel()
                updateBookmarkButtonUi()
                updateCompleteChapterButtonUi()
                renderNotesDocument()
            } catch (ex: kotlinx.coroutines.CancellationException) {
                throw ex
            } catch (ex: Exception) {
                Log.e("MainActivity", "Unable to load selected chapters for ${summary.id}", ex)
                binding.notesLoadingIndicator.visibility = View.GONE
                showNotesUnavailableMessage()
                showActionError("Chapter data could not be loaded.")
            }
        }
    }

    private fun getSelectedChapters(): List<ChapterModel> {
        val sub = activeSubject ?: return emptyList()
        return when (activeScope) {
            ExportScope.SINGLE -> sub.chapters.filter { it.id == activeChapterId }
                .ifEmpty { listOfNotNull(sub.chapters.firstOrNull()) }
            ExportScope.UNIT -> {
                val unit = sub.units.firstOrNull { it.id == activeUnitId }
                if (unit != null) sub.chapters.filter { unit.chapterIds.contains(it.id) }
                else sub.chapters
            }
            ExportScope.CUSTOM -> {
                sub.chapters.filter { customSelectedChapterIds.contains(it.id) }
                    .ifEmpty { sub.chapters }
            }
            ExportScope.BOOK -> sub.chapters
        }
    }

    private fun renderNotesDocument() {
        val sub = activeSubject ?: run {
            showNotesUnavailableMessage()
            return
        }
        val chapters = getSelectedChapters()
        if (chapters.isEmpty()) {
            showNotesUnavailableMessage()
            return
        }

        binding.tvSearchMatchCount.text = ""

        val dm = resources.displayMetrics
        val density = dm.density.takeIf { it.isFinite() && it > 0f } ?: 1.0f
        val xdpi = dm.xdpi.takeIf { it.isFinite() && it > 72f } ?: (160f * density)
        val ydpi = dm.ydpi.takeIf { it.isFinite() && it > 72f } ?: (160f * density)
        val cssPxPerMmX = (xdpi / 25.4f) / density
        val cssPxPerMmY = (ydpi / 25.4f) / density
        val requestedState = printState.copy(realPhysicalScale = false)
        val requestedScope = activeScope
        val requestId = ++renderRequestId
        notesRenderJob?.cancel()
        notesDocumentReady = false
        notesRenderedOnce = false
        expectedNotesUrl = "file:///android_asset/?render=$requestId"
        binding.notesLoadingIndicator.visibility = View.VISIBLE

        notesRenderJob = lifecycleScope.launch {
            try {
                val focusedMapSnapshot = activeFocusedTopicsByChapter
                val html = withContext(Dispatchers.IO) {
                    PrintOptimizerManager.buildOfflineA4Document(
                        subject = sub,
                        chapters = chapters,
                        scope = requestedScope,
                        state = requestedState,
                        cssPxPerMmX = cssPxPerMmX,
                        cssPxPerMmY = cssPxPerMmY,
                        screenXdpi = xdpi,
                        focusedTopicsByChapter = focusedMapSnapshot
                    )
                }
                if (requestId != renderRequestId || isFinishing || isDestroyed) return@launch
                binding.notesWebView.stopLoading()
                binding.notesWebView.loadDataWithBaseURL(
                    expectedNotesUrl,
                    html,
                    "text/html",
                    "UTF-8",
                    null
                )
            } catch (ex: kotlinx.coroutines.CancellationException) {
                throw ex
            } catch (ex: Exception) {
                if (requestId != renderRequestId) return@launch
                Log.e("MainActivity", "Unable to render A4 notes", ex)
                binding.notesLoadingIndicator.visibility = View.GONE
                showNotesUnavailableMessage()
                showActionError("Notes could not be rendered for this selection.")
            }
        }
    }

    private fun showNotesUnavailableMessage() {
        val message = if (subjectSummaries.isEmpty()) {
            "Subject data is unavailable. Please reinstall the app."
        } else {
            "No chapters are available for this subject yet."
        }
        val html = "<!doctype html><meta charset=\"utf-8\"><body style=\"font:16px sans-serif;padding:24px;color:#334155\">${message}</body>"
        runCatching {
            notesDocumentReady = false
            notesRenderedOnce = false
            binding.notesLoadingIndicator.visibility = View.GONE
            expectedNotesUrl = "file:///android_asset/?fallback=${System.currentTimeMillis()}"
            binding.notesWebView.loadDataWithBaseURL(expectedNotesUrl, html, "text/html", "UTF-8", null)
        }.onFailure { Log.e("MainActivity", "Unable to show notes fallback", it) }
    }

    private fun applyThemeToPrintStudioModal(b: DialogPrintStudioBinding) {
        val dark = AppPreferences.isDarkThemeActive(this)
        val panelBg = if (dark) Color.BLACK else Color.WHITE
        val borderCol = if (dark) Color.parseColor("#222222") else ContextCompat.getColor(this, R.color.border_light)
        val primaryInk = if (dark) Color.WHITE else ContextCompat.getColor(this, R.color.text_primary_light)
        val secondaryInk = if (dark) Color.parseColor("#9CA3AF") else ContextCompat.getColor(this, R.color.text_secondary_light)
        val accentInk = if (dark) Color.parseColor("#5EEAD4") else ContextCompat.getColor(this, R.color.brand_topbar)
        val accentSolid = if (dark) Color.parseColor("#0F4C5C") else ContextCompat.getColor(this, R.color.brand_topbar)

        b.printStudioScroll.setBackgroundColor(panelBg)
        b.printStudioRoot.setBackgroundColor(panelBg)
        b.tvStudioModalTitle.setTextColor(primaryInk)
        b.btnCloseStudioModal.setTextColor(secondaryInk)
        b.btnSilentA4Pdf.backgroundTintList = ColorStateList.valueOf(accentSolid)
        b.btnPrintManagerPdf.setTextColor(accentInk)
        b.btnPrintManagerPdf.strokeColor = ColorStateList.valueOf(accentInk)

        listOf(
            b.tvStudioPresetsLbl,
            b.tvStudioOrientLbl,
            b.tvStudioMarginsLbl,
            b.tvStudioLineSpacingLbl,
            b.tvStudioFontStyleLbl,
            b.tvStudioPyqFilterLbl
        ).forEach { it.setTextColor(secondaryInk) }

        b.tvFontSizeValue.setTextColor(accentInk)
        b.tvStudioSmartToolsLbl.setTextColor(accentInk)

        listOf(
            b.btnPresetPocket, b.btnPresetExam, b.btnPresetLarge,
            b.btnOrientPortrait, b.btnOrientLandscape,
            b.btnCol1, b.btnCol2, b.btnCol3,
            b.btnInkFull, b.btnInkEco, b.btnInkBw,
            b.btnFontMinus, b.btnFontPlus,
            b.btnMargin4, b.btnMargin8, b.btnMargin14,
            b.btnLineSpacing125, b.btnLineSpacing14, b.btnLineSpacing16,
            b.btnFontClean, b.btnFontKalam,
            b.btnPyqAll, b.btnPyqRepeatedVvi, b.btnPyqUnique
        ).forEach { btn ->
            btn.setTextColor(primaryInk)
            btn.strokeColor = ColorStateList.valueOf(borderCol)
        }

        listOf(
            b.cbIncludeFormulas, b.cbIncludeUnitsDimensions,
            b.switchShowTheory, b.switchShowTables, b.switchShowDiagrams,
            b.switchShowVvi, b.switchShowObjectivePyqs, b.switchShowShortPyqs,
            b.switchShowLongPyqs, b.switchShowExpected2027, b.switchHideAnswers,
            b.switchShowPageHeader
        ).forEach { cb ->
            cb.setTextColor(primaryInk)
            cb.buttonTintList = ColorStateList.valueOf(accentInk)
        }
    }

    private fun showPrintStudioModal() {
        if (activeSubject?.chapters.isNullOrEmpty()) {
            showActionError("Wait for the selected chapter to finish loading before opening Print Studio.")
            return
        }
        val dialog = BottomSheetDialog(this)
        val modalBinding = DialogPrintStudioBinding.inflate(layoutInflater)
        dialog.setContentView(modalBinding.root)
        activeStudioBinding = modalBinding
        activeStudioDialog = dialog

        applyThemeToPrintStudioModal(modalBinding)
        syncStudioModalViews(modalBinding)
        refreshSubjectSmartToolsVisibility()

        setSafeClickListener(modalBinding.btnCloseStudioModal, "Close Print Studio") { dialog.dismiss() }

        setSafeClickListener(modalBinding.btnPresetPocket, "Apply Pocket preset") {
            printState = PrintOptimizerManager.pocketPreset(printState.orientation).copy(
                studentFooterLabel = printState.studentFooterLabel,
                studyMedium = printState.studyMedium,
                useHandwrittenFont = printState.useHandwrittenFont,
                pyqFilterMode = printState.pyqFilterMode,
                includeExpected2027 = printState.includeExpected2027,
                realPhysicalScale = false
            )
            syncStudioModalViews(modalBinding)
            renderNotesDocument()
        }
        setSafeClickListener(modalBinding.btnPresetExam, "Apply Exam Print preset") {
            printState = PrintOptimizerManager.examPreset(printState.orientation).copy(
                studentFooterLabel = printState.studentFooterLabel,
                studyMedium = printState.studyMedium,
                useHandwrittenFont = printState.useHandwrittenFont,
                pyqFilterMode = printState.pyqFilterMode,
                includeExpected2027 = printState.includeExpected2027,
                realPhysicalScale = false
            )
            syncStudioModalViews(modalBinding)
            renderNotesDocument()
        }
        setSafeClickListener(modalBinding.btnPresetLarge, "Apply Large Print preset") {
            printState = PrintOptimizerManager.largePrintPreset(printState.orientation).copy(
                studentFooterLabel = printState.studentFooterLabel,
                studyMedium = printState.studyMedium,
                useHandwrittenFont = printState.useHandwrittenFont,
                pyqFilterMode = printState.pyqFilterMode,
                includeExpected2027 = printState.includeExpected2027,
                realPhysicalScale = false
            )
            syncStudioModalViews(modalBinding)
            renderNotesDocument()
        }

        setSafeToggleListener(modalBinding.orientationToggleGroup, "Change page orientation") { checkedId, isChecked ->
            if (!isChecked) return@setSafeToggleListener
            val newOrient = if (checkedId == R.id.btnOrientLandscape) PageOrientation.LANDSCAPE else PageOrientation.PORTRAIT
            if (newOrient != printState.orientation) {
                val adjustedCols = if (newOrient == PageOrientation.PORTRAIT && printState.columnCount == 3) 2 else printState.columnCount
                printState = printState.copy(orientation = newOrient, columnCount = adjustedCols)
                syncStudioModalViews(modalBinding)
                renderNotesDocument()
            }
        }

        setSafeToggleListener(modalBinding.colToggleGroup, "Change page columns") { checkedId, isChecked ->
            if (!isChecked) return@setSafeToggleListener
            val cols = when (checkedId) {
                R.id.btnCol1 -> 1
                R.id.btnCol3 -> 3
                else -> 2
            }
            val orient = if (cols == 3 && !printState.isLandscape) PageOrientation.LANDSCAPE else printState.orientation
            if (cols != printState.columnCount || orient != printState.orientation) {
                printState = printState.copy(columnCount = cols, orientation = orient)
                syncStudioModalViews(modalBinding)
                renderNotesDocument()
            }
        }

        setSafeToggleListener(modalBinding.marginToggleGroup, "Change page margins") { checkedId, isChecked ->
            if (!isChecked) return@setSafeToggleListener
            val margin = when (checkedId) {
                R.id.btnMargin4 -> 4
                R.id.btnMargin14 -> 14
                else -> 8
            }
            if (margin != printState.marginMm) {
                printState = printState.copy(marginMm = margin)
                renderNotesDocument()
            }
        }

        setSafeToggleListener(modalBinding.lineSpacingToggleGroup, "Change line spacing") { checkedId, isChecked ->
            if (!isChecked) return@setSafeToggleListener
            val lineHeight = when (checkedId) {
                R.id.btnLineSpacing125 -> 1.25f
                R.id.btnLineSpacing16 -> 1.6f
                else -> 1.4f
            }
            if (lineHeight != printState.lineHeight) {
                printState = printState.copy(lineHeight = lineHeight)
                renderNotesDocument()
            }
        }

        setSafeToggleListener(modalBinding.inkToggleGroup, "Change PDF color mode") { checkedId, isChecked ->
            if (!isChecked) return@setSafeToggleListener
            val mode = when (checkedId) {
                R.id.btnInkEco -> InkMode.ECO_COLOR
                R.id.btnInkBw -> InkMode.PURE_BW
                else -> InkMode.FULL_COLOR
            }
            if (mode != printState.inkMode) {
                printState = printState.copy(inkMode = mode)
                renderNotesDocument()
            }
        }

        setSafeToggleListener(modalBinding.fontStyleToggleGroup, "Change notes typography") { checkedId, isChecked ->
            if (!isChecked) return@setSafeToggleListener
            val handwritten = checkedId == R.id.btnFontKalam
            if (handwritten != printState.useHandwrittenFont) {
                AppPreferences.setHandwrittenFontEnabled(this, handwritten)
                printState = printState.copy(useHandwrittenFont = handwritten)
                renderNotesDocument()
            }
        }

        setSafeToggleListener(modalBinding.pyqFilterToggleGroup, "Change PYQ filter mode") { checkedId, isChecked ->
            if (!isChecked) return@setSafeToggleListener
            val nextMode = when (checkedId) {
                R.id.btnPyqRepeatedVvi -> PyqFilterMode.REPEATED_VVI
                R.id.btnPyqUnique -> PyqFilterMode.UNIQUE_ONLY
                else -> PyqFilterMode.ALL
            }
            if (nextMode != printState.pyqFilterMode) {
                AppPreferences.setPyqFilterMode(this, nextMode)
                printState = printState.copy(pyqFilterMode = nextMode)
                renderNotesDocument()
            }
        }

        setSafeClickListener(modalBinding.btnFontMinus, "Decrease font size") {
            val next = (printState.fontSizePx - 0.5f).coerceIn(8.5f, 14.5f)
            printState = printState.copy(fontSizePx = next)
            syncStudioModalViews(modalBinding)
            renderNotesDocument()
        }
        setSafeClickListener(modalBinding.btnFontPlus, "Increase font size") {
            val next = (printState.fontSizePx + 0.5f).coerceIn(8.5f, 14.5f)
            printState = printState.copy(fontSizePx = next)
            syncStudioModalViews(modalBinding)
            renderNotesDocument()
        }
        modalBinding.seekFontSize.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(seekBar: SeekBar?, progress: Int, fromUser: Boolean) {
                if (!fromUser) return
                runUiSafely("Change PDF font size") {
                    val nextSize = (8.5f + progress * 0.5f).coerceIn(8.5f, 14.5f)
                    printState = printState.copy(fontSizePx = nextSize)
                    modalBinding.tvFontSizeValue.text = PrintOptimizerManager.getReadabilityLabel(nextSize)
                }
            }
            override fun onStartTrackingTouch(seekBar: SeekBar?) = Unit
            override fun onStopTrackingTouch(seekBar: SeekBar?) {
                runUiSafely("Render PDF preview") { renderNotesDocument() }
            }
        })

        setSafeSwitchListener(modalBinding.switchHideAnswers, "Toggle answer visibility") { isChecked ->
            printState = printState.copy(hideAnswers = isChecked)
            renderNotesDocument()
        }
        setSafeSwitchListener(modalBinding.switchShowDiagrams, "Toggle diagrams") { isChecked ->
            printState = printState.copy(includeDiagrams = isChecked)
            renderNotesDocument()
        }
        setSafeSwitchListener(modalBinding.switchShowTables, "Toggle comparison tables") { isChecked ->
            printState = printState.copy(includeTables = isChecked)
            renderNotesDocument()
        }
        setSafeSwitchListener(modalBinding.switchShowTheory, "Toggle theory") { isChecked ->
            printState = printState.copy(includeTheory = isChecked)
            renderNotesDocument()
        }
        setSafeSwitchListener(modalBinding.switchShowVvi, "Toggle VVI callouts") { isChecked ->
            printState = printState.copy(includeVvi = isChecked)
            renderNotesDocument()
        }
        setSafeSwitchListener(modalBinding.switchShowObjectivePyqs, "Toggle objective PYQs") { isChecked ->
            printState = printState.copy(includeObjectivePyqs = isChecked)
            renderNotesDocument()
        }
        setSafeSwitchListener(modalBinding.switchShowShortPyqs, "Toggle short PYQs") { isChecked ->
            printState = printState.copy(includeShortPyqs = isChecked)
            renderNotesDocument()
        }
        setSafeSwitchListener(modalBinding.switchShowLongPyqs, "Toggle long PYQs") { isChecked ->
            printState = printState.copy(includeLongPyqs = isChecked)
            renderNotesDocument()
        }
        setSafeSwitchListener(modalBinding.switchShowExpected2027, "Toggle 2027 expected questions") { isChecked ->
            printState = printState.copy(includeExpected2027 = isChecked)
            renderNotesDocument()
        }
        setSafeSwitchListener(modalBinding.switchShowPageHeader, "Toggle page header and numbers") { isChecked ->
            printState = printState.copy(includePageHeader = isChecked)
            renderNotesDocument()
        }
        setSafeSwitchListener(modalBinding.cbIncludeFormulas, "Toggle formula cheat-sheet") { isChecked ->
            printState = printState.copy(includeFormulas = isChecked)
            renderNotesDocument()
        }
        setSafeSwitchListener(modalBinding.cbIncludeUnitsDimensions, "Toggle Physics units and constants") { isChecked ->
            printState = printState.copy(includeUnitsDimensions = isChecked)
            renderNotesDocument()
        }

        setSafeClickListener(modalBinding.btnPrintManagerPdf, "Open A4 print dialog") {
            AppPreferences.savePrintState(this, printState)
            dialog.dismiss()
            runWhenNotesReady { triggerPrintManagerExport() }
        }

        setSafeClickListener(modalBinding.btnSilentA4Pdf, "Download A4 PDF") {
            AppPreferences.savePrintState(this, printState)
            dialog.dismiss()
            runWhenNotesReady { triggerA4SaveExport() }
        }

        setSafeClickListener(modalBinding.btnShareNotesPdf, "Share Notes PDF") {
            AppPreferences.savePrintState(this, printState)
            dialog.dismiss()
            runWhenNotesReady { triggerA4ShareExport() }
        }

        dialog.setOnDismissListener {
            AppPreferences.savePrintState(this, printState)
            activeStudioBinding = null
            activeStudioDialog = null
        }

        dialog.show()
    }

    private fun syncStudioModalViews(b: DialogPrintStudioBinding) {
        isSyncingStudioModal = true
        try {
            b.orientationToggleGroup.check(
                if (printState.isLandscape) R.id.btnOrientLandscape else R.id.btnOrientPortrait
            )
            b.btnCol3.isEnabled = printState.isLandscape
            b.btnCol3.alpha = if (printState.isLandscape) 1.0f else 0.45f
            b.colToggleGroup.check(
                when (printState.effectiveColumns) {
                    1 -> R.id.btnCol1
                    3 -> R.id.btnCol3
                    else -> R.id.btnCol2
                }
            )
            b.inkToggleGroup.check(
                when (printState.inkMode) {
                    InkMode.ECO_COLOR -> R.id.btnInkEco
                    InkMode.PURE_BW -> R.id.btnInkBw
                    InkMode.FULL_COLOR -> R.id.btnInkFull
                }
            )
            val fontProgress = ((printState.fontSizePx - 8.5f) * 2.0f).roundToInt().coerceIn(0, 12)
            b.seekFontSize.progress = fontProgress
            b.tvFontSizeValue.text = PrintOptimizerManager.getReadabilityLabel(printState.fontSizePx)

            b.marginToggleGroup.check(
                when (printState.marginMm) {
                    4 -> R.id.btnMargin4
                    14 -> R.id.btnMargin14
                    else -> R.id.btnMargin8
                }
            )
            b.lineSpacingToggleGroup.check(
                when (printState.lineHeight) {
                    1.25f -> R.id.btnLineSpacing125
                    1.6f -> R.id.btnLineSpacing16
                    else -> R.id.btnLineSpacing14
                }
            )
            b.fontStyleToggleGroup.check(
                if (printState.useHandwrittenFont) R.id.btnFontKalam else R.id.btnFontClean
            )
            b.pyqFilterToggleGroup.check(
                when (printState.pyqFilterMode) {
                    PyqFilterMode.REPEATED_VVI -> R.id.btnPyqRepeatedVvi
                    PyqFilterMode.UNIQUE_ONLY -> R.id.btnPyqUnique
                    PyqFilterMode.ALL -> R.id.btnPyqAll
                }
            )

            b.switchHideAnswers.isChecked = printState.hideAnswers
            b.switchShowTheory.isChecked = printState.includeTheory
            b.switchShowDiagrams.isChecked = printState.includeDiagrams
            b.switchShowTables.isChecked = printState.includeTables
            b.switchShowVvi.isChecked = printState.includeVvi
            b.switchShowObjectivePyqs.isChecked = printState.includeObjectivePyqs
            b.switchShowShortPyqs.isChecked = printState.includeShortPyqs
            b.switchShowLongPyqs.isChecked = printState.includeLongPyqs
            b.switchShowExpected2027.isChecked = printState.includeExpected2027
            b.switchShowPageHeader.isChecked = printState.includePageHeader
            b.cbIncludeFormulas.isChecked = printState.includeFormulas
            b.cbIncludeUnitsDimensions.isChecked = printState.includeUnitsDimensions
        } finally {
            isSyncingStudioModal = false
        }
    }

    private fun refreshSubjectSmartToolsVisibility() {
        val tools = activeStudioBinding ?: return
        val subjectId = activeSubjectSummary?.id
        val showPhysicsOrMath = subjectId == "physics" || subjectId == "mathematics"
        tools.layoutPhysicsMathTools.visibility = if (showPhysicsOrMath) View.VISIBLE else View.GONE
        tools.cbIncludeFormulas.visibility = if (showPhysicsOrMath) View.VISIBLE else View.GONE
        tools.cbIncludeUnitsDimensions.visibility = if (subjectId == "physics") View.VISIBLE else View.GONE
    }

    private fun buildExportFileName(): String {
        val sub = activeSubject ?: return "BSEB_Notes_A4.pdf"
        val orient = if (printState.isLandscape) "Landscape" else "Portrait"
        return when (activeScope) {
            ExportScope.SINGLE -> "BSEB_${sub.shortCode}_Ch${activeChapterId}_${orient}_A4.pdf"
            ExportScope.UNIT -> "BSEB_${sub.shortCode}_${activeUnitId}_${orient}_A4.pdf"
            ExportScope.CUSTOM -> "BSEB_${sub.shortCode}_Selected_${customSelectedChapterIds.size}Ch_${orient}_A4.pdf"
            ExportScope.BOOK -> "BSEB_${sub.shortCode}_FullBook_${orient}_A4.pdf"
        }
    }

    private fun triggerPrintManagerExport() {
        if (!notesDocumentReady || activeSubject?.chapters.isNullOrEmpty()) {
            showActionError("Select an available chapter before printing.")
            return
        }
        runUiSafely("Open A4 print dialog") {
            val jobName = buildExportFileName().removeSuffix(".pdf")
            PdfExportHelper.printWebView(this, binding.notesWebView, jobName, printState.isLandscape)
        }
    }

    private fun triggerA4SaveExport() {
        if (!notesDocumentReady || activeSubject?.chapters.isNullOrEmpty()) {
            showActionError("Select an available chapter before downloading PDF.")
            return
        }
        val fileName = buildExportFileName()
        Toast.makeText(
            this,
            if (printState.studyMedium == StudyMedium.ENGLISH) {
                "Saving A4 PDF to Downloads/BSEB_Saarthi/…"
            } else {
                "A4 PDF सीधे Downloads/BSEB_Saarthi/ में सेव हो रहा है…"
            },
            Toast.LENGTH_SHORT
        ).show()
        PdfExportHelper.downloadWebViewPdfSilently(
            this,
            binding.notesWebView,
            fileName,
            printState.isLandscape,
            { savedPath ->
                Toast.makeText(
                    this,
                    "✓ Saved: $savedPath",
                    Toast.LENGTH_LONG
                ).show()
            },
            { errorMsg ->
                showActionError(errorMsg)
            }
        )
    }

    private fun triggerA4ShareExport() {
        if (!notesDocumentReady || activeSubject?.chapters.isNullOrEmpty()) {
            showActionError("Select an available chapter before sharing PDF.")
            return
        }
        val fileName = buildExportFileName()
        Toast.makeText(
            this,
            if (printState.studyMedium == StudyMedium.ENGLISH) {
                "Preparing Notes PDF to share…"
            } else {
                "शेयर करने के लिए नोट्स PDF तैयार हो रहा है…"
            },
            Toast.LENGTH_SHORT
        ).show()
        PdfExportHelper.shareWebViewPdf(
            this,
            binding.notesWebView,
            fileName,
            printState.isLandscape
        ) { errorMsg ->
            showActionError(errorMsg)
        }
    }

    private fun runWhenNotesReady(action: () -> Unit) {
        if (activeTabId != R.id.nav_notes) switchTab(R.id.nav_notes)
        if (notesLevel != NotesLevel.READER) {
            showNotesLevel(NotesLevel.READER)
            if (!notesDocumentReady && activeSubjectSummary != null) {
                loadSelectedSubjectChapters()
            }
        }
        if (notesDocumentReady) {
            runUiSafely("Run Notes action", action)
        } else if (activeSubjectSummary == null) {
            showActionError("Notes are still loading. Please try again shortly.")
        } else {
            pendingNotesAction = action
            showActionError("Preparing the selected A4 document…")
        }
    }

    private fun injectPickedImageIntoWebView(slotId: String, uri: Uri) {
        lifecycleScope.launch {
            try {
                val imageData = withContext(Dispatchers.IO) {
                    val mime = contentResolver.getType(uri)?.lowercase(Locale.US)
                        ?.takeIf { it in setOf("image/png", "image/jpeg", "image/jpg", "image/webp") }
                        ?: throw IllegalArgumentException("Only PNG, JPEG, or WebP images are supported.")
                    val bytes = contentResolver.openInputStream(uri)?.use { input ->
                        val buffer = ByteArrayOutputStream()
                        val chunk = ByteArray(8192)
                        var total = 0
                        while (true) {
                            val read = input.read(chunk)
                            if (read == -1) break
                            total += read
                            require(total <= MAX_DIAGRAM_IMAGE_BYTES) { "Image must be 8 MB or smaller." }
                            buffer.write(chunk, 0, read)
                        }
                        buffer.toByteArray()
                    } ?: throw IllegalStateException("The selected image could not be opened.")
                    mime to Base64.encodeToString(bytes, Base64.NO_WRAP)
                }
                if (isFinishing || isDestroyed) return@launch
                val dataUrl = "data:${imageData.first};base64,${imageData.second}"
                val jsSlot = JSONObject.quote(slotId)
                val jsUrl = JSONObject.quote(dataUrl)
                binding.notesWebView.evaluateJavascript(
                    "if (window.replaceDiagramImage) window.replaceDiagramImage($jsSlot, $jsUrl);",
                    null
                )
                Toast.makeText(this@MainActivity, "NCERT चित्र सफलतापूर्वक जोड़ा गया।", Toast.LENGTH_SHORT).show()
            } catch (ex: kotlinx.coroutines.CancellationException) {
                throw ex
            } catch (ex: Exception) {
                Log.e("MainActivity", "Could not load selected diagram image", ex)
                showActionError("Image could not be loaded. Choose an image no larger than 8 MB.")
            }
        }
    }

    private fun dispatchTestLaunchJs(payloadJson: String) {
        runUiSafely("Launch practice test") {
            val quoted = JSONObject.quote(payloadJson)
            binding.testsWebView.evaluateJavascript(
                "if (window.startConfiguredTest) window.startConfiguredTest($quoted);",
                null
            )
        }
    }

    private fun dispatchRevisionContextJs(subjectId: String, chapterId: Int) {
        runUiSafely("Open revision context") {
            val quotedSub = JSONObject.quote(subjectId)
            binding.revisionWebView.evaluateJavascript(
                "if (window.openRevisionContext) window.openRevisionContext($quotedSub, $chapterId);",
                null
            )
        }
    }

    inner class WebAppBridge {
        @JavascriptInterface
        fun pickDiagramImage(slotId: String) {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Choose diagram image") {
                    if (slotId.isBlank()) {
                        showActionError("This diagram slot is unavailable.")
                        return@runUiSafely
                    }
                    pendingDiagramSlotId = slotId
                    imagePickerLauncher.launch("image/*")
                }
            }
        }

        @JavascriptInterface
        fun pickDiagramPhoto(slotId: String) {
            pickDiagramImage(slotId)
        }

        @JavascriptInterface
        fun isDarkThemeActive(): Boolean {
            return AppPreferences.isDarkThemeActive(this@MainActivity)
        }

        @JavascriptInterface
        fun getThemeMode(): String {
            return AppPreferences.getResolvedThemeKey(this@MainActivity)
        }

        @JavascriptInterface
        fun setThemeMode(modeValue: String?): String {
            val chosen = AppThemeMode.fromPref(modeValue)
            runOnUiThread {
                if (AppPreferences.getThemeMode(this@MainActivity) != chosen) {
                    AppPreferences.setThemeMode(this@MainActivity, chosen)
                }
                applyLiveThemeToUi(pushToWebViews = true)
            }
            return chosen.prefValue
        }

        @JavascriptInterface
        fun syncAppTheme(themeId: String?, statusBarHex: String?, isLightTheme: Boolean): String {
            val rawId = themeId?.trim().orEmpty()
            val parsedColor = runCatching {
                val hex = statusBarHex?.trim().orEmpty()
                if (hex.matches(Regex("^#[0-9A-Fa-f]{6}$"))) Color.parseColor(hex) else null
            }.getOrNull()
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                if (rawId.isEmpty()) {
                    liveExamStatusBarOverride = parsedColor ?: if (isLightTheme) Color.WHITE else Color.BLACK
                    liveExamLightBarsOverride = isLightTheme
                    @Suppress("DEPRECATION")
                    run {
                        window.statusBarColor = liveExamStatusBarOverride!!
                        window.navigationBarColor = liveExamStatusBarOverride!!
                    }
                    WindowInsetsControllerCompat(window, binding.rootContainer).apply {
                        isAppearanceLightStatusBars = isLightTheme
                        isAppearanceLightNavigationBars = isLightTheme
                    }
                } else {
                    val chosen = AppThemeMode.fromPref(rawId)
                    if (AppPreferences.getThemeMode(this@MainActivity) != chosen) {
                        AppPreferences.setThemeMode(this@MainActivity, chosen)
                    }
                    applyLiveThemeToUi(pushToWebViews = false)
                    if (parsedColor != null) {
                        @Suppress("DEPRECATION")
                        run {
                            window.statusBarColor = parsedColor
                            window.navigationBarColor = parsedColor
                        }
                        WindowInsetsControllerCompat(window, binding.rootContainer).apply {
                            isAppearanceLightStatusBars = isLightTheme
                            isAppearanceLightNavigationBars = isLightTheme
                        }
                    }
                }
            }
            return if (rawId.isEmpty()) (if (isLightTheme) "light" else "dark") else AppThemeMode.fromPref(rawId).prefValue
        }

        @JavascriptInterface
        fun cycleStudyTheme(): String {
            val next = AppPreferences.cycleStudyReadingTheme(this@MainActivity)
            runOnUiThread {
                applyLiveThemeToUi()
            }
            return next.prefValue
        }

        @JavascriptInterface
        fun getCustomAccentHex(): String {
            return AppPreferences.getCustomAccentHex(this@MainActivity)
        }

        @JavascriptInterface
        fun getUiScale(): Float {
            return AppPreferences.getUiScale(this@MainActivity)
        }

        @JavascriptInterface
        fun getEnabledSubjectsJson(): String {
            return AppPreferences.getEnabledSubjectsJson(this@MainActivity)
        }

        @JavascriptInterface
        fun getStudyMedium(): String {
            return AppPreferences.getStudyMedium(this@MainActivity).prefValue
        }

        @JavascriptInterface
        fun setStudyMedium(mediumCode: String) {
            val next = StudyMedium.fromPref(mediumCode)
            AppPreferences.setStudyMedium(this@MainActivity, next)
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                printState = printState.copy(studyMedium = next)
                applyMediumLocalizationToChrome()
                renderNotesSubjectsLanding()
                if (notesLevel == NotesLevel.UNITS) renderNotesUnitsBrowser()
                updateChapterUnitPickerLabel()
                updateBookmarkButtonUi()
                updateCompleteChapterButtonUi()
                pushNativeStateToWebViews()
                if (activeSubject != null && activeTabId == R.id.nav_notes && notesLevel == NotesLevel.READER) {
                    renderNotesDocument()
                }
            }
        }

        @JavascriptInterface
        fun getActiveLanguageSubject(): String {
            return AppPreferences.getActiveLanguageSubject(this@MainActivity).prefValue
        }

        @JavascriptInterface
        fun setActiveLanguageSubject(langCode: String) {
            val nextLang = ActiveLanguageSubject.fromPref(langCode)
            AppPreferences.setActiveLanguageSubject(this@MainActivity, nextLang)
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                activeLanguageSubject = nextLang
                renderNotesSubjectsLanding()
                val curSubId = activeSubjectSummary?.id
                if (curSubId != null && !AppPreferences.isSubjectEnabled(this@MainActivity, curSubId)) {
                    loadSubject(nextLang.prefValue, initialChapterId = 1, switchToNotes = false)
                }
                pushNativeStateToWebViews()
            }
        }

        @JavascriptInterface
        fun getPrintSettingsJson(): String {
            return AppPreferences.getPrintSettingsJson(this@MainActivity)
        }

        @JavascriptInterface
        fun savePrintSettingsJson(json: String) {
            if (json.length > 100_000) return
            val updated = AppPreferences.savePrintSettingsJson(this@MainActivity, json)
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                printState = updated.copy(
                    studyMedium = AppPreferences.getStudyMedium(this@MainActivity),
                    realPhysicalScale = false
                )
                if (activeSubject != null && activeTabId == R.id.nav_notes && notesLevel == NotesLevel.READER) {
                    renderNotesDocument()
                }
            }
        }

        @JavascriptInterface
        fun shareInstalledApk() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Share App APK") { shareInstalledApkFromMain() }
            }
        }

        @JavascriptInterface
        fun getQuickRevisionJson(): String {
            return AppPreferences.getQuickRevisionJson(this@MainActivity)
        }

        @JavascriptInterface
        fun saveQuickRevisionJson(json: String) {
            if (json.length > 2_000_000) return
            AppPreferences.saveQuickRevisionJson(this@MainActivity, json)
        }

        @JavascriptInterface
        fun getDefaultPracticeMode(): String = AppPreferences.getDefaultPracticeMode(this@MainActivity)

        @JavascriptInterface
        fun performOptionHapticFeedback() {
            this@MainActivity.performOptionHapticFeedback()
        }

        @JavascriptInterface
        fun getSubjectsIndexJson(): String {
            return try {
                runBlocking(Dispatchers.IO) {
                    repository.getSubjectsIndexRawJson()
                }
            } catch (ex: Exception) {
                Log.e("WebAppBridge", "Unable to provide subjects index", ex)
                "[]"
            }
        }

        private fun isSafeBridgeSlug(raw: String?): Boolean {
            if (raw.isNullOrBlank() || raw.length > 64) return false
            if (raw.contains("..") || raw.contains("/") || raw.contains("\\") || raw.contains("\u0000")) return false
            return raw.matches(Regex("^[a-z0-9_-]+$"))
        }

        private fun sanitizeBridgePdfName(raw: String?, fallback: String): String {
            val cleaned = raw.orEmpty()
                .replace("\u0000", "")
                .replace(Regex("[/\\\\]+"), "_")
                .replace(Regex("[^A-Za-z0-9._-]"), "_")
                .replace(Regex("\\.{2,}"), "_")
                .trimStart('.')
                .take(92)
            return if (cleaned.isBlank() || cleaned.equals(".pdf", ignoreCase = true)) fallback else cleaned
        }

        @JavascriptInterface
        fun getSubjectJson(subjectId: String, chapterIdsJson: String): String {
            if (!isSafeBridgeSlug(subjectId)) return "{}"
            return try {
                val chapterIds = runCatching {
                    JSONArray(chapterIdsJson)
                }.getOrNull()?.let { ids ->
                    buildSet {
                        for (i in 0 until ids.length()) {
                            val id = ids.optInt(i, 0)
                            if (id > 0) add(id)
                        }
                    }
                }
                runBlocking(Dispatchers.IO) {
                    repository.getSubjectRawJson(subjectId, chapterIds)
                }
            } catch (ex: Exception) {
                Log.e("WebAppBridge", "Unable to provide subject data for $subjectId", ex)
                "{}"
            }
        }

        @JavascriptInterface
        fun getModelPapersJson(): String {
            return try {
                runBlocking(Dispatchers.IO) {
                    repository.getModelPapersRawJson()
                }
            } catch (ex: Exception) {
                Log.e("WebAppBridge", "Unable to provide model papers", ex)
                "[]"
            }
        }

        @JavascriptInterface
        fun getModelPaperJson(paperId: String): String {
            if (!isSafeBridgeSlug(paperId)) return "{}"
            return try {
                runBlocking(Dispatchers.IO) {
                    repository.getModelPaperRawJson(paperId)
                }
            } catch (ex: Exception) {
                Log.e("WebAppBridge", "Unable to provide model paper $paperId", ex)
                "{}"
            }
        }

        @JavascriptInterface
        fun getPracticeBankJson(subjectId: String): String {
            if (!isSafeBridgeSlug(subjectId)) return "{}"
            return try {
                runBlocking(Dispatchers.IO) {
                    repository.getPracticeBankRawJson(subjectId)
                }
            } catch (ex: Exception) {
                Log.e("WebAppBridge", "Unable to provide practice question bank for $subjectId", ex)
                "{}"
            }
        }

        @JavascriptInterface
        fun getTopicTaxonomyJson(): String {
            return try {
                runBlocking(Dispatchers.IO) {
                    loadTopicTaxonomyJson()?.toString() ?: "{}"
                }
            } catch (ex: Exception) {
                Log.e("WebAppBridge", "Unable to provide topic taxonomy", ex)
                "{}"
            }
        }

        @JavascriptInterface
        fun printCustomHtmlDocument(html: String, jobName: String) {
            if (html.length > 5_000_000) return
            runOnUiThread {
                runUiSafely("Print practice paper") {
                    if (html.isBlank()) {
                        showActionError("The practice paper is empty.")
                        return@runUiSafely
                    }
                    releaseTempPrintWebView()
                    val safeName = sanitizeBridgePdfName(jobName, "BSEB_Practice_Paper_A4")
                    val printWv = WebView(this@MainActivity).apply {
                        setBackgroundColor(Color.WHITE)
                        val settings = this.settings
                        settings.javaScriptEnabled = false
                        settings.allowFileAccess = false
                        settings.allowContentAccess = false
                        @Suppress("DEPRECATION")
                        settings.allowFileAccessFromFileURLs = false
                        @Suppress("DEPRECATION")
                        settings.allowUniversalAccessFromFileURLs = false
                        @Suppress("DEPRECATION")
                        settings.savePassword = false
                        settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                        if (WebViewFeature.isFeatureSupported(WebViewFeature.ALGORITHMIC_DARKENING)) {
                            WebSettingsCompat.setAlgorithmicDarkeningAllowed(settings, false)
                        }
                        if (WebViewFeature.isFeatureSupported(WebViewFeature.FORCE_DARK)) {
                            @Suppress("DEPRECATION")
                            WebSettingsCompat.setForceDark(settings, WebSettingsCompat.FORCE_DARK_OFF)
                        }
                        webViewClient = object : WebViewClient() {
                            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean = true

                            override fun shouldInterceptRequest(view: WebView?, request: WebResourceRequest?): WebResourceResponse? =
                                shouldInterceptOfflinePrintAsset(request)

                            override fun onRenderProcessGone(
                                view: WebView?,
                                detail: android.webkit.RenderProcessGoneDetail?
                            ): Boolean {
                                Log.e("MainActivity", "Practice paper WebView renderer exited")
                                if (view != null) {
                                    (view.parent as? ViewGroup)?.removeView(view)
                                    runCatching { view.destroy() }
                                        .onFailure { Log.w("MainActivity", "Could not destroy print WebView", it) }
                                }
                                if (tempPrintWebView === view) tempPrintWebView = null
                                showActionError("The practice paper preview stopped unexpectedly.")
                                return true
                            }

                            override fun onPageFinished(view: WebView?, url: String?) {
                                if (view != null && !isFinishing && !isDestroyed) {
                                    view.postDelayed({
                                        if (!isFinishing && !isDestroyed && tempPrintWebView === view) {
                                            runUiSafely("Print practice paper") {
                                                PdfExportHelper.printWebView(this@MainActivity, view, safeName, false)
                                            }
                                        }
                                    }, 120L)
                                }
                            }
                        }
                    }
                    tempPrintWebView = printWv
                    attachOffscreenPrintWebView(printWv)
                    printWv.loadDataWithBaseURL("file:///android_asset/", html, "text/html", "UTF-8", null)
                }
            }
        }

        @JavascriptInterface
        fun reportWebError(message: String, stackTrace: String) {
            Log.e("ExamPortal", "$message\n$stackTrace")
        }

        @JavascriptInterface
        fun getAnalyticsJson(): String {
            return AppPreferences.getAnalyticsJson(this@MainActivity)
        }

        @JavascriptInterface
        fun saveAnalyticsJson(json: String) {
            if (json.length > 2_000_000) return
            AppPreferences.saveAnalyticsJson(this@MainActivity, json)
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                if (dashboardWebViewReady) {
                    binding.dashboardWebView.evaluateJavascript(
                        "if (window.refreshDashboard) window.refreshDashboard();",
                        null
                    )
                }
            }
        }

        @JavascriptInterface
        fun getBookmarksJson(): String {
            return AppPreferences.getBookmarksJson(this@MainActivity)
        }

        @JavascriptInterface
        fun saveBookmarksJson(json: String) {
            if (json.length > 1_000_000) return
            AppPreferences.saveBookmarksJson(this@MainActivity, json)
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                updateBookmarkButtonUi()
                if (dashboardWebViewReady) {
                    binding.dashboardWebView.evaluateJavascript(
                        "if (window.refreshDashboard) window.refreshDashboard();",
                        null
                    )
                }
            }
        }

        @JavascriptInterface
        fun removeBookmark(subjectId: String, chapterId: Int) {
            AppPreferences.removeChapterBookmark(this@MainActivity, subjectId, chapterId)
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                updateBookmarkButtonUi()
                if (dashboardWebViewReady) {
                    binding.dashboardWebView.evaluateJavascript(
                        "if (window.refreshDashboard) window.refreshDashboard();",
                        null
                    )
                }
            }
        }

        @JavascriptInterface
        fun getCompletedChaptersJson(): String {
            return AppPreferences.getCompletedChaptersJson(this@MainActivity)
        }

        @JavascriptInterface
        fun saveCompletedChaptersJson(json: String) {
            if (json.length > 500_000) return
            AppPreferences.saveCompletedChaptersJson(this@MainActivity, json)
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                updateCompleteChapterButtonUi()
                if (notesLevel == NotesLevel.SUBJECTS) renderNotesSubjectsLanding()
                if (notesLevel == NotesLevel.UNITS) renderNotesUnitsBrowser()
                if (dashboardWebViewReady) {
                    binding.dashboardWebView.evaluateJavascript(
                        "if (window.refreshDashboard) window.refreshDashboard();",
                        null
                    )
                }
            }
        }

        @JavascriptInterface
        fun getSavedQuestionsJson(): String {
            return AppPreferences.getSavedQuestionsJson(this@MainActivity)
        }

        @JavascriptInterface
        fun saveSavedQuestionsJson(json: String) {
            if (json.length > 2_000_000) return
            AppPreferences.saveSavedQuestionsJson(this@MainActivity, json)
        }

        @JavascriptInterface
        fun openChapterNotes(subjectId: String, chapterId: Int) {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                activeScope = ExportScope.SINGLE
                loadSubject(subjectId, initialChapterId = chapterId, switchToNotes = true)
            }
        }

        @JavascriptInterface
        fun openRevisionTab(subjectId: String, chapterId: Int) {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Open Quick Revision") {
                    switchTab(R.id.nav_revision)
                    if (revisionWebViewReady) {
                        dispatchRevisionContextJs(subjectId, chapterId)
                    } else {
                        pendingRevisionContext = subjectId to chapterId
                    }
                }
            }
        }

        @JavascriptInterface
        fun launchTestFromDashboard(configJson: String) {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Launch practice test") {
                    val isDirect = runCatching {
                        val obj = JSONObject(configJson)
                        obj.optBoolean("directExam", false) || obj.optBoolean("returnToDashboard", false)
                    }.getOrDefault(false)
                    if (isDirect) {
                        isDirectExamFromDashboard = true
                        activeTabId = R.id.nav_tests
                        updateTopBarVisibility()
                        updateKeepScreenAwake()
                        binding.dashboardWebView.visibility = View.GONE
                        binding.notesTabContainer.visibility = View.GONE
                        binding.revisionTabContainer.visibility = View.GONE
                        binding.testsTabContainer.visibility = View.VISIBLE
                        if (!testsWebViewReady) {
                            binding.testsWebView.visibility = View.INVISIBLE
                            binding.testsLoadingIndicator.visibility = View.VISIBLE
                        }
                        loadTestsPortal()
                    } else {
                        switchTab(R.id.nav_tests)
                    }
                    if (testsWebViewReady) {
                        binding.testsWebView.visibility = View.VISIBLE
                        dispatchTestLaunchJs(configJson)
                    } else {
                        pendingTestLaunchPayload = configJson
                    }
                }
            }
        }

        @JavascriptInterface
        fun returnToDashboardFromDirectTest() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Return to Dashboard") {
                    isDirectExamFromDashboard = false
                    switchTab(R.id.nav_dashboard)
                }
            }
        }

        @JavascriptInterface
        fun openPrintStudioFromWeb() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Open Print Studio") { showPrintStudioModal() }
            }
        }

        @JavascriptInterface
        fun openSettingsFromWeb() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Open Settings") { openSettingsScreen() }
            }
        }

        @JavascriptInterface
        fun openSettings() {
            openSettingsFromWeb()
        }

        @JavascriptInterface
        fun openNotices() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Open Official BSEB 2027 Notices") { showOfficialBsebNoticesDrawer() }
            }
        }

        @JavascriptInterface
        fun getUnreadNoticesCount(): Int {
            return runCatching {
                val arr = cachedNoticesJson ?: return@runCatching 0
                val readIds = getSharedPreferences("bseb_notices_prefs", Context.MODE_PRIVATE)
                    .getStringSet("read_ids", emptySet()) ?: emptySet()
                var unread = 0
                for (i in 0 until arr.length()) {
                    val id = arr.optJSONObject(i)?.optString("id").orEmpty()
                    if (id.isNotBlank() && id !in readIds) unread++
                }
                unread
            }.getOrDefault(0)
        }

        @JavascriptInterface
        fun exportPdfReport(title: String?) {
            printActiveWebView(title)
        }

        @JavascriptInterface
        fun printActiveWebView(title: String?) {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Open native PDF Print sheet") {
                    val printManager = getSystemService(Context.PRINT_SERVICE) as? android.print.PrintManager
                    if (printManager == null) {
                        showActionError("Android Print Service is unavailable on this device.")
                        return@runUiSafely
                    }
                    val safeTitle = sanitizeBridgePdfName(title.orEmpty(), "BSEB_Saarthi_A4_Report").removeSuffix(".pdf")
                    val targetWebView = if (binding.notesContainer.visibility == View.VISIBLE && notesDocumentReady) {
                        binding.notesWebView
                    } else {
                        binding.portalWebView
                    }
                    val adapter = targetWebView.createPrintDocumentAdapter(safeTitle)
                    val mediaSize = if (printState.isLandscape && targetWebView == binding.notesWebView) {
                        android.print.PrintAttributes.MediaSize.ISO_A4.asLandscape()
                    } else {
                        android.print.PrintAttributes.MediaSize.ISO_A4
                    }
                    val attrs = android.print.PrintAttributes.Builder()
                        .setMediaSize(mediaSize)
                        .setColorMode(android.print.PrintAttributes.COLOR_MODE_COLOR)
                        .setMinMargins(android.print.PrintAttributes.Margins.NO_MARGINS)
                        .build()
                    printManager.print(safeTitle, adapter, attrs)
                }
            }
        }

        @JavascriptInterface
        fun exportA4PdfFromWeb() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Download A4 PDF") {
                    runWhenNotesReady { triggerA4SaveExport() }
                }
            }
        }

        @JavascriptInterface
        fun downloadA4PdfFromWeb() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Download A4 PDF") {
                    runWhenNotesReady { triggerA4SaveExport() }
                }
            }
        }

        @JavascriptInterface
        fun shareA4PdfFromWeb() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Share Notes PDF") {
                    runWhenNotesReady { triggerA4ShareExport() }
                }
            }
        }

        @JavascriptInterface
        fun saveSilentPdf() {
            downloadA4PdfFromWeb()
        }

        @JavascriptInterface
        fun saveSilentPdf(fileName: String) {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Save silent A4 PDF") {
                    runWhenNotesReady {
                        val safeName = sanitizeBridgePdfName(fileName, buildExportFileName())
                        PdfExportHelper.downloadWebViewPdfSilently(
                            this@MainActivity,
                            binding.notesWebView,
                            safeName,
                            printState.isLandscape,
                            { savedPath ->
                                Toast.makeText(this@MainActivity, "✓ Saved: $savedPath", Toast.LENGTH_LONG).show()
                            },
                            { err -> showActionError(err) }
                        )
                    }
                }
            }
        }

        @JavascriptInterface
        fun saveSilentPdf(html: String, fileName: String) {
            if (html.length > 5_000_000) return
            if (html.isBlank()) {
                saveSilentPdf(fileName)
                return
            }
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Save custom silent A4 PDF") {
                    releaseTempPrintWebView()
                    val safeName = sanitizeBridgePdfName(fileName, "BSEB_Topper_Studio_A4.pdf")
                    val pdfWv = WebView(this@MainActivity).apply {
                        setBackgroundColor(Color.WHITE)
                        settings.javaScriptEnabled = false
                        settings.allowFileAccess = false
                        settings.allowContentAccess = false
                        @Suppress("DEPRECATION")
                        settings.allowFileAccessFromFileURLs = false
                        @Suppress("DEPRECATION")
                        settings.allowUniversalAccessFromFileURLs = false
                        @Suppress("DEPRECATION")
                        settings.savePassword = false
                        settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                        webViewClient = object : WebViewClient() {
                            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean = true

                            override fun shouldInterceptRequest(view: WebView?, request: WebResourceRequest?): WebResourceResponse? =
                                shouldInterceptOfflinePrintAsset(request)

                            override fun onPageFinished(view: WebView?, url: String?) {
                                if (view != null && !isFinishing && !isDestroyed) {
                                    view.postDelayed({
                                        if (!isFinishing && !isDestroyed && tempPrintWebView === view) {
                                            PdfExportHelper.downloadWebViewPdfSilently(
                                                this@MainActivity,
                                                view,
                                                safeName,
                                                false,
                                                { savedPath ->
                                                    if (tempPrintWebView === view) releaseTempPrintWebView()
                                                    Toast.makeText(this@MainActivity, "✓ Saved: $savedPath", Toast.LENGTH_LONG).show()
                                                },
                                                { err ->
                                                    if (tempPrintWebView === view) releaseTempPrintWebView()
                                                    showActionError(err)
                                                }
                                            )
                                        }
                                    }, 120L)
                                }
                            }
                        }
                    }
                    tempPrintWebView = pdfWv
                    attachOffscreenPrintWebView(pdfWv)
                    pdfWv.loadDataWithBaseURL("file:///android_asset/", html, "text/html", "UTF-8", null)
                }
            }
        }

        @JavascriptInterface
        fun sharePdfFile() {
            shareA4PdfFromWeb()
        }

        @JavascriptInterface
        fun sharePdfFile(fileName: String) {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Share Notes PDF") {
                    runWhenNotesReady {
                        val safeName = sanitizeBridgePdfName(fileName, buildExportFileName())
                        PdfExportHelper.shareWebViewPdf(
                            this@MainActivity,
                            binding.notesWebView,
                            safeName,
                            printState.isLandscape
                        ) { err -> showActionError(err) }
                    }
                }
            }
        }

        @JavascriptInterface
        fun downloadOfficialEbook(ebookId: String, url: String) {
            downloadOfficialEbook(ebookId, url, ebookId)
        }

        @JavascriptInterface
        fun downloadOfficialEbook(ebookId: String, url: String, title: String) {
            val cleanId = ebookId.trim()
            if (cleanId.isBlank() || cleanId.contains("..") || cleanId.contains("/") || cleanId.contains("\\") || url.isBlank()) return
            if (!isOfficialEbookUrlAllowed(url.trim())) return
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                enqueueOfficialEbookDownload(cleanId, url.trim(), title.take(120))
            }
        }

        @JavascriptInterface
        fun isEbookDownloaded(ebookId: String?): Boolean {
            val safeId = ebookId.orEmpty().trim()
            if (safeId.isBlank() || safeId.contains("..") || safeId.contains("/") || safeId.contains("\\")) return false
            return isOfficialEbookDownloaded(safeId)
        }

        @JavascriptInterface
        fun openDownloadedEbook(ebookId: String?): Boolean {
            val safeId = ebookId.orEmpty().trim()
            if (safeId.isBlank() || safeId.contains("..") || safeId.contains("/") || safeId.contains("\\")) return false
            return openOfficialEbookPdf(safeId)
        }

        @JavascriptInterface
        fun captureAndRecognizeAnswer() {
            captureAndRecognizeAnswer("answer_ocr")
        }

        @JavascriptInterface
        fun captureAndRecognizeAnswer(callbackId: String?) {
            val safeCallback = callbackId.orEmpty().ifBlank { "answer_ocr" }
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                suppressExamFocusViolationForPicker = true
                runUiSafely("Scan answer with ML Kit OCR") {
                    showOcrSourcePicker(safeCallback)
                }
            }
        }

        @JavascriptInterface
        fun capturePhotoOcr(lang: String?) {
            capturePhotoOcr("answer_ocr", lang)
        }

        @JavascriptInterface
        fun capturePhotoOcr(callbackId: String?, lang: String?) {
            val safeCallback = callbackId.orEmpty().ifBlank { "answer_ocr" }
            val useUrdu = lang.orEmpty().trim().lowercase(Locale.US).startsWith("ur")
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                suppressExamFocusViolationForPicker = true
                pendingOcrCallbackId = safeCallback
                pendingOcrUseUrdu = useUrdu
                requestCameraAndLaunchOcr()
            }
        }

        @JavascriptInterface
        fun pickGalleryOcr(lang: String?) {
            pickGalleryOcr("answer_ocr", lang)
        }

        @JavascriptInterface
        fun pickGalleryOcr(callbackId: String?, lang: String?) {
            val safeCallback = callbackId.orEmpty().ifBlank { "answer_ocr" }
            val useUrdu = lang.orEmpty().trim().lowercase(Locale.US).startsWith("ur")
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                suppressExamFocusViolationForPicker = true
                pendingOcrCallbackId = safeCallback
                pendingOcrUseUrdu = useUrdu
                ocrGalleryPickerLauncher.launch("image/*")
            }
        }

        @JavascriptInterface
        fun setExamMode(active: Boolean) {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                applyExamModeUi(active)
            }
        }

        @JavascriptInterface
        fun enterExamLockMode() {
            enterExamLockMode(true, true)
        }

        @JavascriptInterface
        fun enterExamLockMode(enablePinning: Boolean) {
            enterExamLockMode(enablePinning, true)
        }

        @JavascriptInterface
        fun enterExamLockMode(enableScreenPinning: Boolean, enableDnd: Boolean) {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                enterNativeExamLockMode(enableScreenPinning, enableDnd)
            }
        }

        @JavascriptInterface
        fun exitExamLockMode() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                exitNativeExamLockMode()
            }
        }

        @JavascriptInterface
        fun getExamEnvironmentStatus(): String {
            return buildExamEnvironmentStatusJson()
        }

        @JavascriptInterface
        fun getDeviceProtectionStatus(): String {
            return buildExamEnvironmentStatusJson()
        }

        @JavascriptInterface
        fun getPendingNativeCrashJson(): String {
            return AppPreferences.getPendingNativeCrashJson(this@MainActivity)
        }

        @JavascriptInterface
        fun clearPendingNativeCrash(): Boolean {
            CrashLog.clear(this@MainActivity)
            return true
        }

        @JavascriptInterface
        fun openInternetPanel() {
            openInternetConnectivityPanel()
        }

        @JavascriptInterface
        fun openInternetConnectivityPanel() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                suppressExamFocusViolationForPicker = true
                runCatching {
                    val intent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        Intent(Settings.Panel.ACTION_INTERNET_CONNECTIVITY)
                    } else {
                        Intent(Settings.ACTION_WIRELESS_SETTINGS)
                    }
                    startActivity(intent)
                }.onFailure {
                    runCatching { startActivity(Intent(Settings.ACTION_AIRPLANE_MODE_SETTINGS)) }
                }
            }
        }

        @JavascriptInterface
        fun openAirplaneModeSettings() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                suppressExamFocusViolationForPicker = true
                runCatching {
                    startActivity(Intent(Settings.ACTION_AIRPLANE_MODE_SETTINGS))
                }.onFailure {
                    runCatching { startActivity(Intent(Settings.ACTION_WIRELESS_SETTINGS)) }
                }
            }
        }

        @JavascriptInterface
        fun openDndPermissionSettings() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                suppressExamFocusViolationForPicker = true
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    runCatching {
                        startActivity(Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS))
                    }
                }
            }
        }

        @JavascriptInterface
        fun toggleDndMode() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    val nm = getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                    if (nm != null && nm.isNotificationPolicyAccessGranted) {
                        runCatching {
                            val current = nm.currentInterruptionFilter
                            val isActive = current != NotificationManager.INTERRUPTION_FILTER_ALL &&
                                current != NotificationManager.INTERRUPTION_FILTER_UNKNOWN
                            if (isActive) {
                                nm.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_ALL)
                                dndModifiedForExam = false
                            } else {
                                previousDndFilter = current
                                nm.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_ALARMS)
                                dndModifiedForExam = true
                            }
                        }
                        val envJson = buildExamEnvironmentStatusJson()
                        broadcastJsEvent(
                            "if (typeof window.onNativeExamEnvStatus === 'function') window.onNativeExamEnvStatus(${JSONObject.quote(envJson)});"
                        )
                        dispatchNativeBridgeEvent("PROTECTION_STATE_CHANGED", envJson)
                    } else {
                        suppressExamFocusViolationForPicker = true
                        runCatching {
                            startActivity(Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS))
                        }
                    }
                }
            }
        }

        @JavascriptInterface
        fun enableDndNow() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    val nm = getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                    if (nm != null && nm.isNotificationPolicyAccessGranted) {
                        runCatching {
                            if (!dndModifiedForExam) {
                                previousDndFilter = nm.currentInterruptionFilter
                            }
                            nm.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_ALARMS)
                            dndModifiedForExam = true
                        }
                        val envJson = buildExamEnvironmentStatusJson()
                        broadcastJsEvent(
                            "if (typeof window.onNativeExamEnvStatus === 'function') window.onNativeExamEnvStatus(${JSONObject.quote(envJson)});"
                        )
                        dispatchNativeBridgeEvent("PROTECTION_STATE_CHANGED", envJson)
                    } else {
                        suppressExamFocusViolationForPicker = true
                        runCatching {
                            startActivity(Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS))
                        }
                    }
                }
            }
        }

        @JavascriptInterface
        fun syncCompletedTestsCount(count: Int) {
            cachedCompletedTestsCount = count.coerceAtLeast(0)
        }

        @JavascriptInterface
        fun openTestHistoryHub() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                pendingOpenTestHistoryHub = true
                switchTab(R.id.nav_tests)
                if (testsWebViewReady) {
                    pendingOpenTestHistoryHub = false
                    binding.testsWebView.evaluateJavascript(
                        "if (typeof window.openTestHistoryHub === 'function') window.openTestHistoryHub();",
                        null
                    )
                }
            }
        }

        @JavascriptInterface
        fun startVoiceDictation(langCode: String?) {
            startVoiceDictation("voice_subj", langCode)
        }

        @JavascriptInterface
        fun startVoiceDictation(callbackId: String?, langCode: String?) {
            val safeCb = callbackId.orEmpty().ifBlank { "voice_subj" }
            val safeLang = langCode.orEmpty().ifBlank { "hi-IN" }
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                startNativeVoiceDictation(safeCb, safeLang)
            }
        }

        @JavascriptInterface
        fun stopVoiceDictation() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                stopNativeVoiceDictation(notifyJs = true)
            }
        }

        @JavascriptInterface
        fun evaluateSubjectiveAnswer(
            callbackId: String?,
            questionText: String?,
            studentAnswer: String?,
            modelPointsJson: String?,
            maxMarks: Int
        ) {
            val safeCb = callbackId.orEmpty().ifBlank { "subj_eval" }
            val safeMax = maxMarks.coerceIn(1, 10)
            val pointsList = runCatching {
                val arr = JSONArray(modelPointsJson.orEmpty().ifBlank { "[]" })
                List(arr.length()) { i -> arr.optString(i, "").trim() }.filter { it.isNotEmpty() }
            }.getOrDefault(emptyList())

            lifecycleScope.launch {
                val useSmallAi = OfflineAiTutorEngine.isSmallModelReady(this@MainActivity)
                val resultObj = if (useSmallAi) {
                    OfflineAiTutorEngine.evaluateSubjectiveWithSmallAi(
                        context = this@MainActivity,
                        questionText = questionText.orEmpty(),
                        studentAnswer = studentAnswer.orEmpty(),
                        modelPoints = pointsList,
                        maxMarks = safeMax
                    )
                } else {
                    null
                }
                val payload = (resultObj ?: JSONObject().apply {
                    put("engine", "rubric_fallback")
                }).toString()
                broadcastJsEvent(
                    "if (window.onNativeSubjectiveEvalResult) window.onNativeSubjectiveEvalResult(${JSONObject.quote(safeCb)}, ${JSONObject.quote(payload)});"
                )
            }
        }

        @JavascriptInterface
        fun fetchOfficialBsebNotices(): String {
            return try {
                runBlocking(Dispatchers.IO) {
                    fetchOrFallbackBsebNoticesJson()
                }
            } catch (ex: Exception) {
                Log.w("WebAppBridge", "Falling back to cached BSEB 2027 notices", ex)
                defaultOfficialBsebNoticesJson()
            }
        }

        @JavascriptInterface
        fun applyOtaUpdate() {
            lifecycleScope.launch(Dispatchers.IO) {
                val res = OtaBundleManager.checkAndSyncOtaBundle(this@MainActivity)
                val payload = JSONObject().apply {
                    put("status", res.status.name)
                    put("message", res.message)
                    put("bundleVersion", res.bundleVersion)
                    put("updatedFileCount", res.updatedFileCount)
                }.toString()
                withContext(Dispatchers.Main) {
                    if (isFinishing || isDestroyed) return@withContext
                    if (res.status == OtaSyncResult.Status.UPDATED) {
                        reloadAllPortalsAfterOtaUpdate(res.bundleVersion, res.message)
                    } else {
                        Toast.makeText(this@MainActivity, res.message, Toast.LENGTH_SHORT).show()
                    }
                    broadcastJsEvent("if (window.onNativeOtaResult) window.onNativeOtaResult(${JSONObject.quote(payload)});")
                    dispatchNativeBridgeEvent("OTA_UPDATE_RESULT", payload)
                }
            }
        }

        @JavascriptInterface
        fun toggleFloatingAiTutor() {
            toggleFloatingAiTutor("")
        }

        @JavascriptInterface
        fun toggleFloatingAiTutor(initialText: String?) {
            val raw = initialText.orEmpty().trim()
            val normalizedText = if (raw.equals("toggle", ignoreCase = true) || raw.equals("open", ignoreCase = true)) "" else raw
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Toggle Floating AI Explainer") {
                    handleToggleFloatingAiTutor(normalizedText)
                }
            }
        }

        @JavascriptInterface
        fun getOfflineAiModelStatus(): String {
            return try {
                OfflineAiTutorEngine.getStatusJson(this@MainActivity)
            } catch (_: Exception) {
                "{\"state\":\"RULE_BASED_ACTIVE\",\"statusLabel\":\"Ready · Rule-Based Active\",\"progress\":0}"
            }
        }

        @JavascriptInterface
        fun getAiModelStatus(): String = getOfflineAiModelStatus()

        @JavascriptInterface
        fun downloadAiModel(variant: String?) {
            val cleanVariant = variant.orEmpty().trim().lowercase(Locale.US)
            if (cleanVariant == "pause" || cleanVariant == "remove" || cleanVariant == "status") {
                downloadOfflineAiModel(cleanVariant, AppPreferences.getAiModelTier(this@MainActivity))
            } else {
                val tier = if (cleanVariant.isBlank()) AppPreferences.getAiModelTier(this@MainActivity) else cleanVariant
                downloadOfflineAiModel("download", tier)
            }
        }

        @JavascriptInterface
        fun downloadOfflineAiModel() {
            downloadOfflineAiModel("download", AppPreferences.getAiModelTier(this@MainActivity))
        }

        @JavascriptInterface
        fun downloadOfflineAiModel(action: String?) {
            downloadOfflineAiModel(action, AppPreferences.getAiModelTier(this@MainActivity))
        }

        @JavascriptInterface
        fun downloadOfflineAiModel(action: String?, tierId: String?) {
            val cmd = action.orEmpty().trim().lowercase(Locale.US).ifBlank { "download" }
            val resolvedTier = AiModelTier.fromId(tierId?.takeIf { it.isNotBlank() } ?: AppPreferences.getAiModelTier(this@MainActivity))
            if (!tierId.isNullOrBlank()) {
                OfflineAiTutorEngine.setSelectedTier(this@MainActivity, resolvedTier)
            }
            when (cmd) {
                "pause" -> {
                    OfflineAiTutorEngine.pauseDownload()
                    pushAiModelStatusToWebViews()
                }
                "remove" -> {
                    lifecycleScope.launch(Dispatchers.IO) {
                        OfflineAiTutorEngine.removeModel(this@MainActivity)
                        withContext(Dispatchers.Main) {
                            pushAiModelStatusToWebViews()
                            FloatingAiTutorService.refreshThemeIfRunning(this@MainActivity)
                            Toast.makeText(
                                this@MainActivity,
                                "Offline AI model removed · Rule-Based Tutor active.",
                                Toast.LENGTH_SHORT
                            ).show()
                        }
                    }
                }
                "status" -> {
                    pushAiModelStatusToWebViews()
                }
                else -> {
                    lifecycleScope.launch {
                        val res = OfflineAiTutorEngine.startOrResumeDownload(this@MainActivity, resolvedTier) {
                            runOnUiThread {
                                if (!isFinishing && !isDestroyed) {
                                    pushAiModelStatusToWebViews()
                                }
                            }
                        }
                        if (!isFinishing && !isDestroyed) {
                            pushAiModelStatusToWebViews()
                            FloatingAiTutorService.refreshThemeIfRunning(this@MainActivity)
                            res.onFailure { err ->
                                Toast.makeText(
                                    this@MainActivity,
                                    "AI model download paused/failed: ${err.localizedMessage ?: "Network error"}",
                                    Toast.LENGTH_LONG
                                ).show()
                            }
                        }
                    }
                }
            }
        }

        @JavascriptInterface
        fun getAiModelTier(): String = AppPreferences.getAiModelTier(this@MainActivity)

        @JavascriptInterface
        fun setAiModelTier(tier: String?) {
            val clean = AiModelTier.fromId(tier)
            OfflineAiTutorEngine.setSelectedTier(this@MainActivity, clean)
            pushAiModelStatusToWebViews()
        }

        @JavascriptInterface
        fun generateAiResponse(prompt: String?, contextJson: String?): String {
            val ctxObj = runCatching { JSONObject(contextJson.orEmpty().ifBlank { "{}" }) }.getOrNull()
            val mediumPref = ctxObj?.optString("medium", "").orEmpty().trim().lowercase(Locale.US)
            val resolvedMedium = when (mediumPref) {
                "en", "english" -> StudyMedium.ENGLISH
                "hi", "hindi" -> StudyMedium.HINDI
                else -> AppPreferences.getStudyMedium(this@MainActivity)
            }
            val reqId = ctxObj?.optString("requestId", "ai_prompt").orEmpty().ifBlank { "ai_prompt" }
            val subject = ctxObj?.optString("subject", "").orEmpty().trim()
            val chapter = ctxObj?.optString("chapter", "").orEmpty().trim()
            val enrichedPrompt = buildString {
                if (subject.isNotBlank()) append("Subject: ").append(subject).append('\n')
                if (chapter.isNotBlank()) append("Chapter: ").append(chapter).append('\n')
                append(prompt.orEmpty())
            }.trim()
            return try {
                runBlocking(Dispatchers.IO) {
                    val explanation = OfflineAiTutorEngine.explainInAasanBhasha(
                        context = this@MainActivity,
                        rawText = enrichedPrompt,
                        medium = resolvedMedium
                    )
                    val payload = JSONObject().apply {
                        put("requestId", reqId)
                        put("response", explanation)
                    }.toString()
                    dispatchNativeBridgeEvent("AI_RESPONSE_RESULT", payload)
                    explanation
                }
            } catch (_: Exception) {
                ""
            }
        }

        @JavascriptInterface
        fun explainInAasanBhasha(inputText: String?, requestId: String?) {
            explainInAasanBhasha(inputText, "", requestId)
        }

        @JavascriptInterface
        fun explainInAasanBhasha(inputText: String?, mediumCode: String?, requestId: String?) {
            val resolvedMedium = when (mediumCode.orEmpty().trim().lowercase(Locale.US)) {
                "en", "english" -> StudyMedium.ENGLISH
                "hi", "hindi" -> StudyMedium.HINDI
                else -> AppPreferences.getStudyMedium(this@MainActivity)
            }
            lifecycleScope.launch {
                val explanation = OfflineAiTutorEngine.explainInAasanBhasha(
                    context = this@MainActivity,
                    rawText = inputText.orEmpty(),
                    medium = resolvedMedium
                )
                val quotedId = JSONObject.quote(requestId.orEmpty())
                val quotedAns = JSONObject.quote(explanation)
                broadcastJsEvent("if (window.onAasanBhashaResult) window.onAasanBhashaResult($quotedId, $quotedAns);")
            }
        }

        @JavascriptInterface
        fun speakText(text: String?, langCode: String?) {
            speakText(text, langCode, AppPreferences.getTtsSpeechRate(this@MainActivity))
        }

        @JavascriptInterface
        fun speakText(text: String?, langCode: String?, rate: Float) {
            val safeText = text.orEmpty().trim()
            if (safeText.isBlank()) {
                OfflineTtsManager.stop()
                broadcastJsEvent("if (window.onNativeTtsState) window.onNativeTtsState(false);")
                return
            }
            val safeRate = if (rate in 0.75f..1.75f) rate else AppPreferences.getTtsSpeechRate(this@MainActivity)
            OfflineTtsManager.speak(this@MainActivity, safeText, langCode.orEmpty(), safeRate) { playing ->
                broadcastJsEvent("if (window.onNativeTtsState) window.onNativeTtsState(${if (playing) "true" else "false"});")
            }
        }

        @JavascriptInterface
        fun stopTts() {
            stopSpeaking()
        }

        @JavascriptInterface
        fun stopSpeaking() {
            OfflineTtsManager.stop()
            broadcastJsEvent("if (window.onNativeTtsState) window.onNativeTtsState(false);")
        }

        @JavascriptInterface
        fun isSpeaking(): Boolean = OfflineTtsManager.isSpeaking()

        @JavascriptInterface
        fun isFloatingAiBubbleEnabled(): Boolean {
            return AppPreferences.isFloatingAiBubbleEnabled(this@MainActivity) || FloatingAiTutorService.isRunning
        }

        @JavascriptInterface
        fun setFloatingAiBubbleEnabled(enabled: Boolean) {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Toggle Floating AI Bubble") {
                    if (enabled) {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(this@MainActivity)) {
                            pendingFloatingTutorText = ""
                            Toast.makeText(
                                this@MainActivity,
                                "Allow 'Display over other apps' to show the Floating AI Bubble.",
                                Toast.LENGTH_LONG
                            ).show()
                            val intent = Intent(
                                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                                Uri.parse("package:$packageName")
                            )
                            overlayPermissionLauncher.launch(intent)
                        } else {
                            AppPreferences.setFloatingAiBubbleEnabled(this@MainActivity, true)
                            FloatingAiTutorService.start(this@MainActivity, "")
                            pushNativeStateToWebViews()
                        }
                    } else {
                        AppPreferences.setFloatingAiBubbleEnabled(this@MainActivity, false)
                        FloatingAiTutorService.stop(this@MainActivity)
                        pushNativeStateToWebViews()
                    }
                }
            }
        }

        @JavascriptInterface
        fun getCustomFlashcardsJson(): String = AppPreferences.getCustomFlashcardsJson(this@MainActivity)

        @JavascriptInterface
        fun saveCustomFlashcardsJson(json: String?) {
            if (!json.isNullOrBlank() && json.length <= 2_000_000) {
                AppPreferences.saveCustomFlashcardsJson(this@MainActivity, json)
            }
        }

        @JavascriptInterface
        fun openNavigationDrawer() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Open Navigation Drawer") { showNavigationDrawerDialog() }
            }
        }

        @JavascriptInterface
        fun getStudentName(): String = AppPreferences.getStudentName(this@MainActivity)

        @JavascriptInterface
        fun setStudentName(name: String?) {
            val clean = name?.trim().orEmpty().take(36)
            AppPreferences.setStudentName(this@MainActivity, clean)
            runOnUiThread {
                if (!isFinishing && !isDestroyed) {
                    applyMediumLocalizationToChrome()
                }
            }
        }

        @JavascriptInterface
        fun isOnboardingDone(): Boolean = AppPreferences.isOnboardingDone(this@MainActivity)

        @JavascriptInterface
        fun setOnboardingDone(done: Boolean) {
            AppPreferences.setOnboardingDone(this@MainActivity, done)
        }

        @JavascriptInterface
        fun getDailyTargetGoal(): Int = AppPreferences.getDailyTargetGoal(this@MainActivity)

        @JavascriptInterface
        fun setDailyTargetGoal(goal: Int) {
            AppPreferences.setDailyTargetGoal(this@MainActivity, goal)
        }

        @JavascriptInterface
        fun updateTopBarTargetBadge(done: Int, total: Int) {
            val todayKey = java.text.SimpleDateFormat("yyyy-MM-dd", Locale.US).apply {
                timeZone = java.util.TimeZone.getTimeZone("Asia/Kolkata")
            }.format(java.util.Date())
            AppPreferences.setWidgetTargetDoneCount(this@MainActivity, todayKey, done)
            runOnUiThread {
                if (!isFinishing && !isDestroyed) {
                    refreshTopBarTargetBadge(done, total)
                }
            }
        }

        @JavascriptInterface
        fun updateTopBarStreakBadge(days: Int) {
            runOnUiThread {
                if (!isFinishing && !isDestroyed) {
                    binding.btnTopBarStreak.text = "🔥 ${days.coerceAtLeast(1)}d"
                }
            }
        }

        @JavascriptInterface
        fun updateTopBarXpBadge(totalXp: Int) {
            val cleanXp = totalXp.coerceAtLeast(0)
            runOnUiThread {
                if (!isFinishing && !isDestroyed) {
                    binding.btnTopBarXp.text = "⭐ $cleanXp XP"
                }
            }
        }

        @JavascriptInterface
        fun getStudentAvatar(): String = AppPreferences.getStudentAvatar(this@MainActivity)

        @JavascriptInterface
        fun setStudentAvatar(avatarId: String?) {
            AppPreferences.setStudentAvatar(this@MainActivity, avatarId ?: "scholar")
        }

        @JavascriptInterface
        fun openStudentProfile() {
            runOnUiThread {
                if (!isFinishing && !isDestroyed) {
                    runUiSafely("Open Student Profile") { showStudentProfileDialog() }
                }
            }
        }

        @JavascriptInterface
        fun getTargetBoardScore(): Int = AppPreferences.getTargetBoardScore(this@MainActivity)

        @JavascriptInterface
        fun setTargetBoardScore(score: Int) {
            AppPreferences.setTargetBoardScore(this@MainActivity, score)
        }

        @JavascriptInterface
        fun pinCountdownWidget(): String = pinExamCountdownWidget()

        @JavascriptInterface
        fun pinExamCountdownWidget(): String {
            val pinned = ExamCountdownWidgetProvider.requestPinWidget(this@MainActivity)
            return if (pinned) "pinned" else "fallback"
        }

        @JavascriptInterface
        fun syncCountdownWidget(payloadJson: String?) {
            val todayKey = java.text.SimpleDateFormat("yyyy-MM-dd", Locale.US).apply {
                timeZone = java.util.TimeZone.getTimeZone("Asia/Kolkata")
            }.format(java.util.Date())
            runCatching {
                val obj = JSONObject(payloadJson.orEmpty().ifBlank { "{}" })
                val done = when {
                    obj.has("stepsDone") -> obj.optInt("stepsDone", 0)
                    obj.has("doneCount") -> obj.optInt("doneCount", 0)
                    else -> null
                }
                if (done != null) {
                    AppPreferences.setWidgetTargetDoneCount(this@MainActivity, todayKey, done)
                }
                if (obj.has("targetBoardScore")) {
                    val target = obj.optInt("targetBoardScore", 90)
                    AppPreferences.setTargetBoardScore(this@MainActivity, target)
                }
                val medRaw = obj.optString("studyMedium", "").trim()
                if (medRaw.isNotBlank()) {
                    AppPreferences.setStudyMedium(this@MainActivity, StudyMedium.fromPref(medRaw))
                }
                val subjectOverride = obj.optString("subjectId", obj.optString("nextSubjectId", "")).trim()
                val examDateOverride = obj.optString("examDate", obj.optString("nextExamDate", "")).trim()
                if (obj.has("subjectId") || obj.has("nextSubjectId") || obj.has("examDate") || obj.has("nextExamDate")) {
                    AppPreferences.setWidgetCountdownOverride(this@MainActivity, subjectOverride, examDateOverride)
                }
            }
            ExamCountdownWidgetProvider.updateAllWidgets(this@MainActivity)
            runCatching {
                val mgr = AppWidgetManager.getInstance(this@MainActivity)
                val cn = ComponentName(this@MainActivity, ExamCountdownWidgetProvider::class.java)
                val ids = mgr?.getAppWidgetIds(cn)
                if (ids != null && ids.isNotEmpty()) {
                    val updateIntent = Intent(this@MainActivity, ExamCountdownWidgetProvider::class.java).apply {
                        action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                        putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids)
                    }
                    sendBroadcast(updateIntent)
                }
            }
        }

        @JavascriptInterface
        fun syncWidgetTargetProgress(doneCount: Int) {
            val todayKey = java.text.SimpleDateFormat("yyyy-MM-dd", Locale.US).apply {
                timeZone = java.util.TimeZone.getTimeZone("Asia/Kolkata")
            }.format(java.util.Date())
            AppPreferences.setWidgetTargetDoneCount(this@MainActivity, todayKey, doneCount)
        }

        @JavascriptInterface
        fun getFocusShieldState(): String = getFocusShieldConfigJson()

        @JavascriptInterface
        fun getFocusShieldConfigJson(): String = AppPreferences.getFocusShieldConfigJson(this@MainActivity)

        @JavascriptInterface
        fun setFocusShieldConfig(
            enabled: Boolean,
            blockInsta: Boolean,
            blockYt: Boolean,
            autoTimer: Boolean
        ): String {
            AppPreferences.setFocusShieldEnabled(this@MainActivity, enabled)
            AppPreferences.setBlockInstaReelsEnabled(this@MainActivity, blockInsta)
            AppPreferences.setBlockYtShortsEnabled(this@MainActivity, blockYt)
            AppPreferences.setFocusShieldAutoTimerEnabled(this@MainActivity, autoTimer)
            return AppPreferences.getFocusShieldConfigJson(this@MainActivity)
        }

        @JavascriptInterface
        fun setFocusShieldConfig(configJson: String?) {
            runCatching {
                val obj = JSONObject(configJson ?: "{}")
                if (obj.has("enabled")) AppPreferences.setFocusShieldEnabled(this@MainActivity, obj.optBoolean("enabled"))
                if (obj.has("blockInstaReels")) AppPreferences.setBlockInstaReelsEnabled(this@MainActivity, obj.optBoolean("blockInstaReels", true))
                if (obj.has("blockYtShorts")) AppPreferences.setBlockYtShortsEnabled(this@MainActivity, obj.optBoolean("blockYtShorts", true))
                if (obj.has("blockYtEntertainment")) AppPreferences.setBlockYtEntertainmentEnabled(this@MainActivity, obj.optBoolean("blockYtEntertainment", true))
                if (obj.has("autoDuringFocusTimer")) AppPreferences.setFocusShieldAutoTimerEnabled(this@MainActivity, obj.optBoolean("autoDuringFocusTimer", true))
                if (obj.has("autoTimer")) AppPreferences.setFocusShieldAutoTimerEnabled(this@MainActivity, obj.optBoolean("autoTimer", true))
            }
        }

        @JavascriptInterface
        fun setFocusShieldBlockYtEntertainment(enabled: Boolean): String {
            AppPreferences.setBlockYtEntertainmentEnabled(this@MainActivity, enabled)
            return AppPreferences.getFocusShieldConfigJson(this@MainActivity)
        }

        @JavascriptInterface
        fun setFocusShieldPin(rawPin: String?): Boolean {
            return AppPreferences.setFocusShieldPin(this@MainActivity, rawPin)
        }

        @JavascriptInterface
        fun hasFocusShieldPin(): Boolean {
            return AppPreferences.hasFocusShieldPin(this@MainActivity)
        }

        @JavascriptInterface
        fun openEbookPdfSession(ebookId: String?): String {
            val safeId = ebookId?.trim().orEmpty()
            return openActivePdfRendererSessionJson(safeId)
        }

        @JavascriptInterface
        fun renderEbookPdfPage(ebookId: String?, pageIndex: Int, scale: Double): String {
            val safeId = ebookId?.trim().orEmpty()
            return renderActivePdfPageJson(safeId, pageIndex, scale)
        }

        @JavascriptInterface
        fun closeEbookPdfSession(): Boolean {
            closeActivePdfRendererSession()
            return true
        }

        @JavascriptInterface
        fun openFocusShieldSettings() {
            openFocusShieldAccessibilitySettings()
        }

        @JavascriptInterface
        fun openFocusShieldAccessibilitySettings() {
            runOnUiThread {
                if (!isFinishing && !isDestroyed) {
                    runUiSafely("Open Accessibility Settings") {
                        ReelBlockerAccessibilityService.openAccessibilitySettings(this@MainActivity)
                    }
                }
            }
        }

        @JavascriptInterface
        fun setFocusTimerActive(active: Boolean) {
            AppPreferences.setFocusTimerActive(this@MainActivity, active)
        }

        @JavascriptInterface
        fun getInstalledOtaVersion(): String = getOtaReleaseInfoJson()

        @JavascriptInterface
        fun getOtaReleaseInfoJson(): String {
            return JSONObject().apply {
                put("appVersion", InstalledAppVersion.versionName(this@MainActivity))
                put("otaBundleVersion", OtaBundleManager.getInstalledBundleVersion(this@MainActivity))
                put("otaLastSyncedMs", AppPreferences.getOtaLastSyncedMs(this@MainActivity))
            }.toString()
        }

        @JavascriptInterface
        fun applyOnboardingWizardJson(payloadJson: String?) {
            try {
                val obj = JSONObject(payloadJson ?: "{}")
                val name = obj.optString("studentName", "").trim().take(36)
                if (name.isNotBlank()) AppPreferences.setStudentName(this@MainActivity, name)
                val district = obj.optString("studentDistrict", "").trim().take(48)
                if (district.isNotBlank()) AppPreferences.setStudentDistrict(this@MainActivity, district)
                val avatar = obj.optString("studentAvatar", "").trim().take(24)
                if (avatar.isNotBlank()) AppPreferences.setStudentAvatar(this@MainActivity, avatar)
                val med = obj.optString("studyMedium", "hi")
                val medEnum = StudyMedium.fromPref(med)
                AppPreferences.setStudyMedium(this@MainActivity, medEnum)
                printState = printState.copy(studyMedium = medEnum)
                val themeRaw = obj.optString("themeMode", "")
                if (themeRaw.isNotBlank()) {
                    AppPreferences.setThemeMode(this@MainActivity, AppThemeMode.fromPref(themeRaw))
                }
                val goal = obj.optInt("dailyTargetGoal", 25)
                AppPreferences.setDailyTargetGoal(this@MainActivity, goal)
                val subsArr = obj.optJSONArray("enabledSubjects")
                if (subsArr != null && subsArr.length() > 0) {
                    val set = LinkedHashSet<String>()
                    for (i in 0 until subsArr.length()) {
                        val sid = subsArr.optString(i)
                        if (sid.isNotBlank()) set.add(sid)
                    }
                    if (set.isNotEmpty()) AppPreferences.setEnabledSubjects(this@MainActivity, set)
                }
                AppPreferences.setOnboardingDone(this@MainActivity, true)
                runOnUiThread {
                    if (!isFinishing && !isDestroyed) {
                        applyMediumLocalizationToChrome()
                        applyLiveThemeToUi()
                    }
                }
            } catch (_: Exception) {
                AppPreferences.setOnboardingDone(this@MainActivity, true)
            }
        }

        @JavascriptInterface
        fun captureScreenAreaOcr(leftRatio: Float, topRatio: Float, widthRatio: Float, heightRatio: Float) {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Scan selected screen area") {
                    captureCroppedScreenAreaAndRunOcr(leftRatio, topRatio, widthRatio, heightRatio)
                }
            }
        }

        @JavascriptInterface
        fun getAppVersionInfo(): String {
            return try {
                val installed = getInstalledAppVersion()
                val aiSnap = OfflineAiTutorEngine.getStatus(this@MainActivity)
                org.json.JSONObject().apply {
                    put("versionName", installed.name)
                    put("versionCode", installed.code)
                    put("otaBundleVersion", OtaBundleManager.getInstalledBundleVersion(this@MainActivity))
                    put("otaLastSyncedMs", AppPreferences.getOtaLastSyncedMs(this@MainActivity))
                    put("readyApkTag", AppPreferences.getReadyApkTag(this@MainActivity))
                    put("aiModelStatus", aiSnap.statusLabel)
                    put("aiModelState", aiSnap.state.name)
                    put("floatingTutorActive", FloatingAiTutorService.isRunning)
                    put("floatingAiBubbleEnabled", AppPreferences.isFloatingAiBubbleEnabled(this@MainActivity))
                    put("urduOcrModelReady", UrduOcrHelper.isUrduModelReady(this@MainActivity))
                    put("studentName", AppPreferences.getStudentName(this@MainActivity))
                    put("studentDistrict", AppPreferences.getStudentDistrict(this@MainActivity))
                    put("deviceUuid", AppPreferences.getOrCreateDeviceUuid(this@MainActivity))
                    put("isAndroidApp", true)
                }.toString()
            } catch (_: Exception) {
                "{}"
            }
        }

        @JavascriptInterface
        fun getStudentIdentityJson(): String = FirebaseCommunityStore.getStudentIdentityJson(this@MainActivity)

        @JavascriptInterface
        fun setStudentIdentity(name: String?, district: String?) {
            val cleanName = name.orEmpty().trim().take(36)
            if (cleanName.isNotBlank()) {
                AppPreferences.setStudentName(this@MainActivity, cleanName)
            }
            val cleanDist = district.orEmpty().trim().take(48)
            if (cleanDist.isNotBlank()) {
                AppPreferences.setStudentDistrict(this@MainActivity, cleanDist)
            }
            runOnUiThread {
                if (!isFinishing && !isDestroyed) {
                    applyMediumLocalizationToChrome()
                    pushNativeStateToWebViews()
                }
            }
        }

        @JavascriptInterface
        fun submitLeaderboardResult(resultJson: String?) {
            val raw = resultJson.orEmpty().trim()
            if (raw.isBlank() || raw.length > 50_000) return
            lifecycleScope.launch(Dispatchers.IO) {
                val res = FirebaseCommunityStore.submitOrQueueTestResult(this@MainActivity, raw).toString()
                broadcastJsEvent(
                    "if (window.onNativeLeaderboardSynced) window.onNativeLeaderboardSynced(${JSONObject.quote(res)});"
                )
            }
        }

        @JavascriptInterface
        fun fetchLeaderboard(callbackId: String?, scope: String?, district: String?, eventId: String?) {
            val safeCb = callbackId.orEmpty().trim().take(64).ifBlank { "lb_main" }
            val safeScope = scope.orEmpty().trim().lowercase(Locale.US).ifBlank { "all" }
            val safeDist = district.orEmpty().trim().take(48)
            val safeEvent = eventId.orEmpty().trim().take(64)
            lifecycleScope.launch(Dispatchers.IO) {
                val res = FirebaseCommunityStore.fetchLeaderboard(
                    context = this@MainActivity,
                    scope = safeScope,
                    districtFilter = safeDist,
                    eventId = safeEvent
                ).toString()
                broadcastJsEvent(
                    "if (window.onNativeLeaderboardResult) window.onNativeLeaderboardResult(${JSONObject.quote(safeCb)}, ${JSONObject.quote(res)});"
                )
            }
        }

        @JavascriptInterface
        fun fetchLiveCommunityState(callbackId: String?) {
            val safeCb = callbackId.orEmpty().trim().take(64).ifBlank { "community_main" }
            lifecycleScope.launch(Dispatchers.IO) {
                val res = FirebaseCommunityStore.fetchLiveCommunityState(this@MainActivity).toString()
                broadcastJsEvent(
                    "if (window.onNativeCommunityStateResult) window.onNativeCommunityStateResult(${JSONObject.quote(safeCb)}, ${JSONObject.quote(res)});"
                )
            }
        }

        @JavascriptInterface
        fun publishSectionLiveTest(payloadJson: String?) {
            val raw = payloadJson.orEmpty().trim()
            if (raw.isBlank() || raw.length > 20_000) return
            lifecycleScope.launch(Dispatchers.IO) {
                val obj = runCatching { JSONObject(raw) }.getOrNull() ?: return@launch
                FirebaseCommunityStore.publishLiveMegaTest(this@MainActivity, obj)
                val stateJson = FirebaseCommunityStore.fetchLiveCommunityState(this@MainActivity).toString()
                broadcastJsEvent(
                    "if (window.onNativeCommunityStateResult) window.onNativeCommunityStateResult('section_live', ${JSONObject.quote(stateJson)});"
                )
            }
        }

        @JavascriptInterface
        fun closeActiveLiveTest() {
            lifecycleScope.launch(Dispatchers.IO) {
                FirebaseCommunityStore.closeActiveLiveMegaTest(this@MainActivity)
                val stateJson = FirebaseCommunityStore.fetchLiveCommunityState(this@MainActivity).toString()
                broadcastJsEvent(
                    "if (window.onNativeCommunityStateResult) window.onNativeCommunityStateResult('section_close', ${JSONObject.quote(stateJson)});"
                )
            }
        }
    }

    private fun attachOffscreenPrintWebView(webView: WebView) {
        val density = resources.displayMetrics.density.takeIf { it.isFinite() && it > 0f } ?: 1f
        val a4W = (794f * density).roundToInt().coerceAtLeast(794)
        val a4H = (1123f * density).roundToInt().coerceAtLeast(1123)
        webView.visibility = View.INVISIBLE
        webView.alpha = 0f
        webView.isClickable = false
        webView.isFocusable = false
        val contentHost = findViewById<ViewGroup>(android.R.id.content)
        contentHost?.addView(webView, 0, FrameLayout.LayoutParams(a4W, a4H))
        val wSpec = View.MeasureSpec.makeMeasureSpec(a4W, View.MeasureSpec.EXACTLY)
        val hSpec = View.MeasureSpec.makeMeasureSpec(a4H, View.MeasureSpec.EXACTLY)
        webView.measure(wSpec, hSpec)
        webView.layout(0, 0, a4W, a4H)
    }

    private fun releaseTempPrintWebView() {
        tempPrintWebView?.let { existing ->
            runCatching {
                (existing.parent as? ViewGroup)?.removeView(existing)
                existing.stopLoading()
                existing.destroy()
            }
            tempPrintWebView = null
        }
    }

    private fun shouldInterceptOfflinePrintAsset(request: WebResourceRequest?): WebResourceResponse? {
        val rawUrl = request?.url?.toString()?.trim().orEmpty()
        if (rawUrl.isEmpty() || rawUrl == "about:blank") return null
        val decoded = runCatching { Uri.decode(rawUrl) }.getOrDefault(rawUrl)
        val hasTraversal = rawUrl.contains("..") || rawUrl.contains("\\") || rawUrl.contains("\u0000") ||
            decoded.contains("..") || decoded.contains("\\") || decoded.contains("\u0000")
        if (!hasTraversal && rawUrl.startsWith("file:///android_asset/")) {
            return null
        }
        val lower = rawUrl.lowercase(Locale.US)
        if (lower.startsWith("data:image/png;base64,") ||
            lower.startsWith("data:image/jpeg;base64,") ||
            lower.startsWith("data:image/jpg;base64,") ||
            lower.startsWith("data:image/webp;base64,")
        ) {
            return null
        }
        return WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(ByteArray(0)))
    }

    private fun broadcastJsEvent(script: String) {
        runOnUiThread {
            if (isFinishing || isDestroyed) return@runOnUiThread
            if (dashboardWebViewReady) binding.dashboardWebView.evaluateJavascript(script, null)
            if (revisionWebViewReady) binding.revisionWebView.evaluateJavascript(script, null)
            if (testsWebViewReady) binding.testsWebView.evaluateJavascript(script, null)
            if (notesDocumentReady) binding.notesWebView.evaluateJavascript(script, null)
        }
    }

    private fun dispatchNativeBridgeEvent(eventType: String, payloadJson: String) {
        val quotedType = JSONObject.quote(eventType)
        val quotedPayload = JSONObject.quote(payloadJson)
        broadcastJsEvent("if (typeof window.onNativeBridgeEvent === 'function') window.onNativeBridgeEvent($quotedType, $quotedPayload);")
    }

    private fun pushAiModelStatusToWebViews() {
        val statusJson = OfflineAiTutorEngine.getStatusJson(this)
        val quoted = JSONObject.quote(statusJson)
        broadcastJsEvent("if (window.onOfflineAiModelStatus) window.onOfflineAiModelStatus($quoted);")
        dispatchNativeBridgeEvent("AI_DOWNLOAD_PROGRESS", statusJson)
        inAppTutorBadge?.text = OfflineAiTutorEngine.getStatus(this).statusLabel
    }

    private fun handleToggleFloatingAiTutor(initialText: String) {
        val canOverlay = Build.VERSION.SDK_INT < Build.VERSION_CODES.M || Settings.canDrawOverlays(this)
        if (canOverlay) {
            if (FloatingAiTutorService.isRunning && initialText.isBlank()) {
                FloatingAiTutorService.stop(this)
                Toast.makeText(this, "Floating AI Tutor closed.", Toast.LENGTH_SHORT).show()
            } else {
                FloatingAiTutorService.start(this, initialText)
            }
            return
        }
        // Seamless in-app Floating AI Explainer sheet works immediately even before overlay permission
        showInAppFloatingAiTutor(initialText)
    }

    private fun showInAppFloatingAiTutor(initialText: String) {
        if (isFinishing || isDestroyed) return
        val existing = inAppTutorDialog
        if (existing != null && existing.isShowing) {
            if (initialText.isNotBlank()) inAppTutorInput?.setText(initialText)
            return
        }

        val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
        val dp = resources.displayMetrics.density
        val pad = (14 * dp).roundToInt()

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(pad, pad, pad, (20 * dp).roundToInt())
        }

        val header = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        val titleCol = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }
        val tvTitle = TextView(this).apply {
            text = "✦ Aasan Bhasha AI Tutor"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 15.5f)
            setTypeface(null, Typeface.BOLD)
        }
        val tvBadge = TextView(this).apply {
            text = OfflineAiTutorEngine.getStatus(this@MainActivity).statusLabel
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            setTypeface(null, Typeface.BOLD)
        }
        inAppTutorBadge = tvBadge
        titleCol.addView(tvTitle)
        titleCol.addView(tvBadge)

        val btnSystemFloat = MaterialButton(this, null, com.google.android.material.R.attr.materialButtonOutlinedStyle).apply {
            text = if (isEn) "Float Over Apps" else "फ्लोटिंग ओवरले"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f)
            setOnClickListener {
                pendingFloatingTutorText = inAppTutorInput?.text?.toString().orEmpty()
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(this@MainActivity)) {
                    val intent = Intent(
                        Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                        Uri.parse("package:$packageName")
                    )
                    overlayPermissionLauncher.launch(intent)
                } else {
                    inAppTutorDialog?.dismiss()
                    FloatingAiTutorService.start(this@MainActivity, pendingFloatingTutorText)
                }
            }
        }
        header.addView(titleCol)
        header.addView(btnSystemFloat)

        val etInput = EditText(this).apply {
            hint = if (isEn) "Type a formula, derivation, or tap 📷 Scan / OCR..." else "कोई फॉर्मूला, डेरिवेशन या प्रश्न लिखें या 📷 Scan / OCR करें..."
            setText(initialText)
            minLines = 2
            maxLines = 4
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = (8 * dp).roundToInt() }
        }
        inAppTutorInput = etInput

        val btnSelectArea = MaterialButton(this).apply {
            text = if (isEn) "✂️ Select Screen Area" else "✂️ स्क्रीन एरिया चुनें (Select Area)"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = (8 * dp).roundToInt() }
            setOnClickListener {
                inAppTutorDialog?.dismiss()
                binding.root.postDelayed({ showScreenAreaCropOverlay() }, 120L)
            }
        }

        val btnRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = (6 * dp).roundToInt() }
        }
        val btnScan = MaterialButton(this, null, com.google.android.material.R.attr.materialButtonOutlinedStyle).apply {
            text = "📷 Scan / OCR"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { marginEnd = (8 * dp).roundToInt() }
            setOnClickListener {
                showOcrSourcePicker(callbackId = "floating_tutor")
            }
        }
        val tvOut = TextView(this).apply {
            text = if (isEn) {
                "Tap ✂️ Select Screen Area to crop any question or formula on screen, or 📷 Scan / OCR, then tap 💡 Aasan Bhasha Mein Samjhao."
            } else {
                "स्क्रीन के किसी भी प्रश्न या फॉर्मूला को क्रॉप करने के लिए ✂️ Select Screen Area या 📷 Scan / OCR दबाएँ, फिर 💡 Aasan Bhasha Mein Samjhao दबाएँ।"
            }
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
            setLineSpacing(4f, 1.15f)
            setTextIsSelectable(true)
            setPadding((10 * dp).roundToInt(), (10 * dp).roundToInt(), (10 * dp).roundToInt(), (10 * dp).roundToInt())
        }
        inAppTutorOutput = tvOut

        val btnExplain = MaterialButton(this).apply {
            text = "💡 Aasan Bhasha Mein Samjhao"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
            setOnClickListener {
                val query = etInput.text?.toString().orEmpty()
                isEnabled = false
                tvOut.text = if (isEn) "⏳ Simplifying..." else "⏳ आसान भाषा में तैयार हो रहा है..."
                lifecycleScope.launch {
                    val ans = OfflineAiTutorEngine.explainInAasanBhasha(
                        context = this@MainActivity,
                        rawText = query,
                        medium = AppPreferences.getStudyMedium(this@MainActivity)
                    )
                    if (!isFinishing && !isDestroyed) {
                        tvOut.text = ans
                        isEnabled = true
                    }
                }
            }
        }
        btnRow.addView(btnScan)
        btnRow.addView(btnExplain)

        val ttsRates = floatArrayOf(0.85f, 1.0f, 1.25f)
        var ttsRateIdx = ttsRates.indices.minByOrNull { kotlin.math.abs(ttsRates[it] - AppPreferences.getTtsSpeechRate(this)) } ?: 1
        val ttsRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = (6 * dp).roundToInt() }
        }
        lateinit var btnListenSheet: MaterialButton
        btnListenSheet = MaterialButton(this, null, com.google.android.material.R.attr.materialButtonOutlinedStyle).apply {
            text = if (isEn) "🔊 Listen Offline" else "🔊 Listen / सुनें"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1.4f)
                .apply { marginEnd = (6 * dp).roundToInt() }
            setOnClickListener {
                if (OfflineTtsManager.isSpeaking()) {
                    OfflineTtsManager.stop()
                    text = if (isEn) "🔊 Listen Offline" else "🔊 Listen / सुनें"
                } else {
                    val toRead = tvOut.text?.toString().orEmpty().trim()
                        .ifBlank { etInput.text?.toString().orEmpty().trim() }
                    if (toRead.isNotBlank()) {
                        text = if (isEn) "⏹ Stop Audio" else "⏹ रोकें (Stop)"
                        OfflineTtsManager.speak(this@MainActivity, toRead, "", ttsRates[ttsRateIdx]) { playing ->
                            if (!isFinishing && !isDestroyed) {
                                btnListenSheet.text = if (playing) {
                                    if (isEn) "⏹ Stop Audio" else "⏹ रोकें (Stop)"
                                } else {
                                    if (isEn) "🔊 Listen Offline" else "🔊 Listen / सुनें"
                                }
                            }
                        }
                    }
                }
            }
        }
        val btnSpeedSheet = MaterialButton(this, null, com.google.android.material.R.attr.materialButtonOutlinedStyle).apply {
            text = "⚡ ${ttsRates[ttsRateIdx]}x"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 0.7f)
            setOnClickListener {
                ttsRateIdx = (ttsRateIdx + 1) % ttsRates.size
                val r = ttsRates[ttsRateIdx]
                OfflineTtsManager.setSpeechRate(this@MainActivity, r)
                text = "⚡ ${r}x"
            }
        }
        ttsRow.addView(btnListenSheet)
        ttsRow.addView(btnSpeedSheet)

        val scroll = ScrollView(this).apply {
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                (230 * dp).roundToInt()
            ).apply { topMargin = (8 * dp).roundToInt() }
            addView(tvOut)
        }

        root.addView(header)
        root.addView(etInput)
        root.addView(btnSelectArea)
        root.addView(btnRow)
        root.addView(ttsRow)
        root.addView(scroll)

        val dialog = BottomSheetDialog(this).apply {
            setContentView(root)
            setOnDismissListener {
                OfflineTtsManager.stop()
                inAppTutorDialog = null
                inAppTutorInput = null
                inAppTutorOutput = null
                inAppTutorBadge = null
            }
        }
        inAppTutorDialog = dialog
        dialog.show()
    }

    private fun showOcrSourcePicker(callbackId: String) {
        pendingOcrCallbackId = callbackId
        val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
        val urduReadyTag = if (UrduOcrHelper.isUrduModelReady(this)) "Offline Ready" else "~4.5 MB 1st time"
        val isSubjectiveAnswer = callbackId.startsWith("short_") || callbackId.startsWith("long_") || callbackId.startsWith("snap_flashcard")
        if (isSubjectiveAnswer) {
            val choices = arrayOf(
                if (isEn) "📷 Camera: Hindi + English (ML Kit OCR)" else "📷 कैमरा: हिंदी + इंग्लिश (ML Kit OCR)",
                if (isEn) "🖼 Gallery: Hindi + English (ML Kit OCR)" else "🖼 गैलरी: हिंदी + इंग्लिश (ML Kit OCR)",
                if (isEn) "📷 Camera: Urdu Nastaliq OCR ($urduReadyTag)" else "📷 कैमरा: उर्दू Nastaliq OCR ($urduReadyTag)",
                if (isEn) "🖼 Gallery: Urdu Nastaliq OCR ($urduReadyTag)" else "🖼 गैलरी: उर्दू Nastaliq OCR ($urduReadyTag)"
            )
            MaterialAlertDialogBuilder(this)
                .setTitle(if (isEn) "📷 Scan Handwritten / Printed Text (HI · EN · UR)" else "📷 हस्तलिखित / प्रिंटेड टेक्स्ट स्कैन (HI · EN · UR)")
                .setItems(choices) { _, which ->
                    when (which) {
                        0 -> { pendingOcrUseUrdu = false; requestCameraAndLaunchOcr() }
                        1 -> { pendingOcrUseUrdu = false; ocrGalleryPickerLauncher.launch("image/*") }
                        2 -> { pendingOcrUseUrdu = true; requestCameraAndLaunchOcr() }
                        else -> { pendingOcrUseUrdu = true; ocrGalleryPickerLauncher.launch("image/*") }
                    }
                }
                .setNegativeButton(if (isEn) "Cancel" else "रद्द करें", null)
                .show()
            return
        }
        val choices = arrayOf(
            if (isEn) "📷 Camera: Hindi + English (ML Kit OCR)" else "📷 कैमरा: हिंदी + इंग्लिश (ML Kit OCR)",
            if (isEn) "📱 Scan Current Screen / Notes Text" else "📱 वर्तमान स्क्रीन / नोट्स से टेक्स्ट स्कैन करें",
            if (isEn) "🖼 Gallery: Hindi + English (ML Kit OCR)" else "🖼 गैलरी: हिंदी + इंग्लिश (ML Kit OCR)",
            if (isEn) "📷 Camera: Urdu Nastaliq OCR ($urduReadyTag)" else "📷 कैमरा: उर्दू Nastaliq OCR ($urduReadyTag)",
            if (isEn) "🖼 Gallery: Urdu Nastaliq OCR ($urduReadyTag)" else "🖼 गैलरी: उर्दू Nastaliq OCR ($urduReadyTag)"
        )
        MaterialAlertDialogBuilder(this)
            .setTitle(if (isEn) "Scan Text (Hindi · English · Urdu OCR)" else "टेक्स्ट स्कैन करें (हिंदी · इंग्लिश · उर्दू OCR)")
            .setItems(choices) { _, which ->
                when (which) {
                    0 -> { pendingOcrUseUrdu = false; requestCameraAndLaunchOcr() }
                    1 -> { pendingOcrUseUrdu = false; captureActiveScreenForOcr() }
                    2 -> { pendingOcrUseUrdu = false; ocrGalleryPickerLauncher.launch("image/*") }
                    3 -> { pendingOcrUseUrdu = true; requestCameraAndLaunchOcr() }
                    else -> { pendingOcrUseUrdu = true; ocrGalleryPickerLauncher.launch("image/*") }
                }
            }
            .setNegativeButton(if (isEn) "Cancel" else "रद्द करें", null)
            .show()
    }

    private fun requestCameraAndLaunchOcr() {
        val hasPerm = ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) ==
            PackageManager.PERMISSION_GRANTED
        if (hasPerm) {
            launchCameraOcrCapture()
        } else {
            cameraPermissionLauncher.launch(Manifest.permission.CAMERA)
        }
    }

    private fun launchCameraOcrCapture() {
        runUiSafely("Open camera for OCR") {
            val dir = File(cacheDir, "ocr_captures").apply { mkdirs() }
            val outFile = File(dir, "ocr_${System.currentTimeMillis()}.jpg")
            val uri = FileProvider.getUriForFile(this, "$packageName.fileprovider", outFile)
            pendingOcrPhotoUri = uri
            ocrCameraLauncher.launch(uri)
        }
    }

    private fun captureActiveScreenForOcr() {
        val targetView: View = when (activeTabId) {
            R.id.nav_notes -> binding.notesWebView
            R.id.nav_revision -> binding.revisionWebView
            R.id.nav_tests -> binding.testsWebView
            else -> binding.dashboardWebView
        }
        val w = targetView.width
        val h = targetView.height
        if (w <= 0 || h <= 0) {
            Toast.makeText(this, "Current view is empty. Try Camera OCR instead.", Toast.LENGTH_SHORT).show()
            return
        }
        Toast.makeText(this, "🔍 Scanning current screen with ML Kit OCR...", Toast.LENGTH_SHORT).show()
        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        targetView.draw(canvas)
        lastOcrImageDataUrl = encodeBitmapPreviewDataUrl(bmp)
        lifecycleScope.launch {
            try {
                val text = MlKitOcrHelper.recognizeFromBitmap(bmp)
                deliverOcrRecognizedText(text)
            } catch (ex: Exception) {
                Log.e("MainActivity", "Screen OCR failed", ex)
                showActionError("Could not recognize text on screen.")
            } finally {
                if (!bmp.isRecycled) bmp.recycle()
            }
        }
    }

    private fun encodeBitmapPreviewDataUrl(bitmap: Bitmap): String {
        return runCatching {
            val maxDim = 480f
            val scale = minOf(maxDim / bitmap.width.coerceAtLeast(1), maxDim / bitmap.height.coerceAtLeast(1), 1f)
            val targetW = (bitmap.width * scale).roundToInt().coerceAtLeast(1)
            val targetH = (bitmap.height * scale).roundToInt().coerceAtLeast(1)
            val scaled = if (scale < 1f) Bitmap.createScaledBitmap(bitmap, targetW, targetH, true) else bitmap
            try {
                val out = ByteArrayOutputStream()
                scaled.compress(Bitmap.CompressFormat.JPEG, 70, out)
                val b64 = Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
                "data:image/jpeg;base64,$b64"
            } finally {
                if (scaled !== bitmap && !scaled.isRecycled) scaled.recycle()
            }
        }.getOrDefault("")
    }

    private fun encodeUriPreviewDataUrl(uri: Uri): String {
        return runCatching {
            val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, bounds) }
            var sample = 1
            while (bounds.outWidth / sample > 480 || bounds.outHeight / sample > 480) sample *= 2
            val opts = BitmapFactory.Options().apply { inSampleSize = sample }
            val bmp = contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, opts) }
                ?: return@runCatching ""
            try {
                encodeBitmapPreviewDataUrl(bmp)
            } finally {
                if (!bmp.isRecycled) bmp.recycle()
            }
        }.getOrDefault("")
    }

    private fun runSelectedOcrOnUri(uri: Uri) {
        if (pendingOcrUseUrdu) {
            runUrduOcrOnUri(uri)
        } else {
            runMlKitOcrOnUri(uri)
        }
    }

    private fun runUrduOcrOnUri(uri: Uri) {
        val modelReady = UrduOcrHelper.isUrduModelReady(this)
        Toast.makeText(
            this,
            if (modelReady) "🔍 Scanning Urdu (Nastaliq) text offline..." else "⬇️ Downloading Urdu OCR model (urd.traineddata ~4.5 MB)...",
            Toast.LENGTH_LONG
        ).show()
        lifecycleScope.launch {
            try {
                lastOcrImageDataUrl = withContext(Dispatchers.IO) { encodeUriPreviewDataUrl(uri) }
                val text = UrduOcrHelper.recognizeUrduFromUri(this@MainActivity, uri) { statusMsg ->
                    runOnUiThread {
                        if (!isFinishing && !isDestroyed) {
                            Toast.makeText(this@MainActivity, statusMsg, Toast.LENGTH_SHORT).show()
                        }
                    }
                }
                deliverOcrRecognizedText(text)
            } catch (ex: Exception) {
                Log.e("MainActivity", "Urdu OCR failed for uri $uri", ex)
                showActionError("Urdu OCR failed: ${ex.localizedMessage ?: "Check internet on first Urdu scan or try a clearer photo."}")
            }
        }
    }

    private fun runMlKitOcrOnUri(uri: Uri) {
        Toast.makeText(this, "🔍 Reading Hindi/English text with ML Kit OCR...", Toast.LENGTH_SHORT).show()
        lifecycleScope.launch {
            try {
                lastOcrImageDataUrl = withContext(Dispatchers.IO) { encodeUriPreviewDataUrl(uri) }
                val text = MlKitOcrHelper.recognizeFromUri(this@MainActivity, uri)
                deliverOcrRecognizedText(text)
            } catch (ex: Exception) {
                Log.e("MainActivity", "ML Kit OCR failed for uri $uri", ex)
                showActionError("OCR could not read text from the image. Try a clearer photo.")
            }
        }
    }

    private fun deliverOcrRecognizedText(recognized: String) {
        if (isFinishing || isDestroyed) return
        val clean = recognized.trim()
        val cbId = pendingOcrCallbackId
        val imageDataUrl = lastOcrImageDataUrl
        lastOcrImageDataUrl = ""
        if (clean.isEmpty()) {
            Toast.makeText(this, "No readable text detected. Try closer framing.", Toast.LENGTH_LONG).show()
            return
        }
        val isCustomTargetScan = cbId.startsWith("short_") || cbId.startsWith("long_") || cbId.startsWith("snap_flashcard")
        if (!isCustomTargetScan) {
            if (FloatingAiTutorService.isRunning) {
                FloatingAiTutorService.pushOcrText(this, clean)
            }
            if (inAppTutorDialog?.isShowing == true) {
                inAppTutorInput?.setText(clean)
                lifecycleScope.launch {
                    val ans = OfflineAiTutorEngine.explainInAasanBhasha(
                        context = this@MainActivity,
                        rawText = clean,
                        medium = AppPreferences.getStudyMedium(this@MainActivity)
                    )
                    if (!isFinishing && !isDestroyed) {
                        inAppTutorOutput?.text = ans
                    }
                }
            } else if ((cbId == "floating_tutor" || cbId == "screen_crop_tutor") && !FloatingAiTutorService.isRunning) {
                showInAppFloatingAiTutor(clean)
                if (cbId == "screen_crop_tutor") {
                    inAppTutorOutput?.text = if (AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH) {
                        "⏳ Explaining selected screen area..."
                    } else {
                        "⏳ चुने गए स्क्रीन हिस्से को आसान भाषा में समझाया जा रहा है..."
                    }
                    lifecycleScope.launch {
                        val ans = OfflineAiTutorEngine.explainInAasanBhasha(
                            context = this@MainActivity,
                            rawText = clean,
                            medium = AppPreferences.getStudyMedium(this@MainActivity)
                        )
                        if (!isFinishing && !isDestroyed) {
                            inAppTutorOutput?.text = ans
                        }
                    }
                }
            }
        }
        val jsCb = JSONObject.quote(cbId)
        val jsText = JSONObject.quote(clean)
        broadcastJsEvent("if (window.onNativeOcrResult) window.onNativeOcrResult($jsCb, $jsText);")
        val ocrPayload = JSONObject().apply {
            put("callbackId", cbId)
            put("text", clean)
            put("imageDataUrl", imageDataUrl)
        }.toString()
        dispatchNativeBridgeEvent("OCR_RESULT", ocrPayload)
    }

    private fun countUnreadOfficialNotices(): Int {
        val arr = cachedNoticesJson ?: return 0
        val readIds = getSharedPreferences("bseb_notices_prefs", Context.MODE_PRIVATE)
            .getStringSet("read_ids", emptySet()) ?: emptySet()
        var unread = 0
        for (i in 0 until arr.length()) {
            val id = arr.optJSONObject(i)?.optString("id").orEmpty()
            if (id.isNotBlank() && id !in readIds) unread++
        }
        return unread
    }

    private fun showNavigationDrawerDialog() {
        if (isFinishing || isDestroyed) return
        navDrawerDialog?.takeIf { it.isShowing }?.dismiss()

        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        val pal = resolveNoticeDrawerPalette()
        val panelBg = pal[0]
        val cardBg = pal[1]
        val primaryInk = pal[3]
        val secondaryInk = pal[4]
        val accentInk = pal[5]
        val borderCol = pal[6]
        val dp = resources.displayMetrics.density
        val userName = AppPreferences.getStudentName(this).trim()
            .ifBlank { if (isEn) "Student" else "विद्यार्थी" }
        val unreadNotices = countUnreadOfficialNotices()
        val themeKey = AppPreferences.getResolvedThemeKey(this)
        val themeName = when (themeKey) {
            "editorial" -> if (isEn) "Editorial Paper" else "एडिटोरियल पेपर"
            "sepia" -> if (isEn) "Warm Sepia" else "वॉर्म सेपिया"
            "midnight", "navy" -> if (isEn) "Midnight Slate" else "मिडनाइट स्लेट"
            "amoled", "forest" -> if (isEn) "Pitch-Black AMOLED" else "पिच-ब्लैक AMOLED"
            "cyber", "high-contrast" -> if (isEn) "Cyber High-Contrast" else "साइबर हाई-कंट्रास्ट"
            else -> if (isEn) "Studio Light" else "स्टूडियो लाइट"
        }

        val dialog = Dialog(this, android.R.style.Theme_Translucent_NoTitleBar)
        dialog.requestWindowFeature(Window.FEATURE_NO_TITLE)

        val backdrop = FrameLayout(this).apply {
            setBackgroundColor(Color.argb(140, 2, 6, 23))
            setOnClickListener { dialog.dismiss() }
        }

        val drawerWidth = (resources.displayMetrics.widthPixels * 0.84f)
            .roundToInt()
            .coerceIn((270 * dp).roundToInt(), (336 * dp).roundToInt())

        val drawerPanel = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(panelBg)
            isClickable = true
            isFocusable = true
            layoutParams = FrameLayout.LayoutParams(
                drawerWidth,
                FrameLayout.LayoutParams.MATCH_PARENT,
                Gravity.START
            )
            elevation = 18 * dp
        }

        val topPad = (lastStatusBarTopInset + (14 * dp).roundToInt()).coerceAtLeast((20 * dp).roundToInt())
        val padH = (16 * dp).roundToInt()
        val header = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(padH, topPad, (10 * dp).roundToInt(), (14 * dp).roundToInt())
            setBackgroundColor(cardBg)
        }
        val avatar = TextView(this).apply {
            text = userName.firstOrNull()?.uppercaseChar()?.toString() ?: "S"
            setTextColor(Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 17f)
            setTypeface(null, Typeface.BOLD)
            gravity = Gravity.CENTER
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(accentInk)
            }
            layoutParams = LinearLayout.LayoutParams((42 * dp).roundToInt(), (42 * dp).roundToInt()).apply {
                marginEnd = (12 * dp).roundToInt()
            }
        }
        val titleCol = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }
        titleCol.addView(TextView(this).apply {
            text = userName
            setTextColor(primaryInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 17f)
            setTypeface(null, Typeface.BOLD)
            maxLines = 1
        })
        titleCol.addView(TextView(this).apply {
            text = if (isEn) "Class 12 · Bihar Board 2027" else "कक्षा 12 · बिहार बोर्ड 2027"
            setTextColor(secondaryInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            maxLines = 1
        })
        val btnClose = TextView(this).apply {
            text = "✕"
            setTextColor(secondaryInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 18f)
            gravity = Gravity.CENTER
            layoutParams = LinearLayout.LayoutParams((36 * dp).roundToInt(), (36 * dp).roundToInt())
            setOnClickListener { dialog.dismiss() }
        }
        header.addView(avatar)
        header.addView(titleCol)
        header.addView(btnClose)
        header.isClickable = true
        header.isFocusable = true
        header.setOnClickListener {
            dialog.dismiss()
            showStudentProfileDialog()
        }
        drawerPanel.addView(header)

        val divider = View(this).apply {
            setBackgroundColor(borderCol)
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, (1 * dp).roundToInt().coerceAtLeast(1))
        }
        drawerPanel.addView(divider)

        val scroll = ScrollView(this).apply {
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f)
        }
        val list = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding((12 * dp).roundToInt(), (10 * dp).roundToInt(), (12 * dp).roundToInt(), (24 * dp).roundToInt())
        }

        fun makeItemCard(
            icon: String,
            title: String,
            subtitle: String? = null,
            badgeText: String? = null,
            onClick: () -> Unit
        ): LinearLayout {
            return LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setPadding((12 * dp).roundToInt(), (11 * dp).roundToInt(), (12 * dp).roundToInt(), (11 * dp).roundToInt())
                background = GradientDrawable().apply {
                    cornerRadius = 11 * dp
                    setColor(cardBg)
                    setStroke((1 * dp).roundToInt().coerceAtLeast(1), borderCol)
                }
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply { bottomMargin = (8 * dp).roundToInt() }

                addView(TextView(this@MainActivity).apply {
                    text = icon
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 17f)
                    layoutParams = LinearLayout.LayoutParams((28 * dp).roundToInt(), LinearLayout.LayoutParams.WRAP_CONTENT).apply {
                        marginEnd = (10 * dp).roundToInt()
                    }
                    gravity = Gravity.CENTER
                })
                val col = LinearLayout(this@MainActivity).apply {
                    orientation = LinearLayout.VERTICAL
                    layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
                }
                col.addView(TextView(this@MainActivity).apply {
                    text = title
                    setTextColor(primaryInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
                    setTypeface(null, Typeface.BOLD)
                })
                if (!subtitle.isNullOrBlank()) {
                    col.addView(TextView(this@MainActivity).apply {
                        text = subtitle
                        setTextColor(secondaryInk)
                        setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.2f)
                    })
                }
                addView(col)
                if (!badgeText.isNullOrBlank()) {
                    addView(TextView(this@MainActivity).apply {
                        text = badgeText
                        setTextColor(Color.WHITE)
                        setTextSize(TypedValue.COMPLEX_UNIT_SP, 10.5f)
                        setTypeface(null, Typeface.BOLD)
                        setPadding((7 * dp).roundToInt(), (2 * dp).roundToInt(), (7 * dp).roundToInt(), (2 * dp).roundToInt())
                        background = GradientDrawable().apply {
                            cornerRadius = 12 * dp
                            setColor(Color.parseColor("#DC2626"))
                        }
                    })
                }
                setOnClickListener { onClick() }
            }
        }

        // 1. Official BSEB 2027 Notices & System Updates
        list.addView(
            makeItemCard(
                icon = "🔔",
                title = if (isEn) "Notices & System Updates" else "सूचनाएँ व सिस्टम अपडेट्स",
                subtitle = if (isEn) "BSEB 2027 circulars & OTA feature releases" else "BSEB 2027 परिपत्र व OTA फ़ीचर अपडेट्स",
                badgeText = if (unreadNotices > 0) (if (unreadNotices > 9) "9+" else unreadNotices.toString()) else null
            ) {
                dialog.dismiss()
                showOfficialBsebNoticesDrawer()
            }
        )

        // 2. Floating AI Tutor Switch + Open Tutor
        val aiCard = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding((12 * dp).roundToInt(), (10 * dp).roundToInt(), (12 * dp).roundToInt(), (10 * dp).roundToInt())
            background = GradientDrawable().apply {
                cornerRadius = 11 * dp
                setColor(cardBg)
                setStroke((1 * dp).roundToInt().coerceAtLeast(1), borderCol)
            }
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { bottomMargin = (8 * dp).roundToInt() }
        }
        val aiToggleRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        val aiLabelCol = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }
        aiLabelCol.addView(TextView(this).apply {
            text = if (isEn) "✦ Floating AI Tutor Bubble" else "✦ फ्लोटिंग AI ट्यूटर बबल"
            setTextColor(primaryInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
            setTypeface(null, Typeface.BOLD)
        })
        aiLabelCol.addView(TextView(this).apply {
            text = if (isEn) "Screen-area crop & Aasan Bhasha AI" else "स्क्रीन क्रॉप व आसान भाषा AI व्याख्या"
            setTextColor(secondaryInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.2f)
        })
        val swAi = SwitchMaterial(this).apply {
            isChecked = AppPreferences.isFloatingAiBubbleEnabled(this@MainActivity) || FloatingAiTutorService.isRunning
            thumbTintList = ColorStateList.valueOf(accentInk)
            trackTintList = ColorStateList.valueOf(Color.argb(72, Color.red(accentInk), Color.green(accentInk), Color.blue(accentInk)))
            setOnCheckedChangeListener { _, checked ->
                if (checked) {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(this@MainActivity)) {
                        pendingFloatingTutorText = ""
                        val intent = Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:$packageName"))
                        overlayPermissionLauncher.launch(intent)
                        dialog.dismiss()
                    } else {
                        AppPreferences.setFloatingAiBubbleEnabled(this@MainActivity, true)
                        FloatingAiTutorService.start(this@MainActivity, "")
                        pushNativeStateToWebViews()
                    }
                } else {
                    AppPreferences.setFloatingAiBubbleEnabled(this@MainActivity, false)
                    FloatingAiTutorService.stop(this@MainActivity)
                    pushNativeStateToWebViews()
                }
            }
        }
        aiToggleRow.addView(aiLabelCol)
        aiToggleRow.addView(swAi)
        aiCard.addView(aiToggleRow)

        val aiActionRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = (8 * dp).roundToInt() }
        }
        val btnCropFromDrawer = MaterialButton(this, null, com.google.android.material.R.attr.materialButtonOutlinedStyle).apply {
            text = if (isEn) "✂️ Select Area" else "✂️ एरिया चुनें"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            setTextColor(accentInk)
            strokeColor = ColorStateList.valueOf(accentInk)
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
                .apply { marginEnd = (6 * dp).roundToInt() }
            setOnClickListener {
                dialog.dismiss()
                binding.root.postDelayed({ showScreenAreaCropOverlay() }, 120L)
            }
        }
        val btnOpenAiTutor = MaterialButton(this, null, com.google.android.material.R.attr.materialButtonOutlinedStyle).apply {
            text = if (isEn) "💬 Open Tutor" else "💬 ट्यूटर खोलें"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            setTextColor(primaryInk)
            strokeColor = ColorStateList.valueOf(borderCol)
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
            setOnClickListener {
                dialog.dismiss()
                handleToggleFloatingAiTutor("")
            }
        }
        aiActionRow.addView(btnCropFromDrawer)
        aiActionRow.addView(btnOpenAiTutor)
        aiCard.addView(aiActionRow)
        list.addView(aiCard)

        // 3. Test History & Performance Analytics Hub
        val testsBadgeText = if (cachedCompletedTestsCount == 1) {
            if (isEn) "1 Test" else "1 टेस्ट"
        } else {
            if (isEn) "$cachedCompletedTestsCount Tests" else "$cachedCompletedTestsCount टेस्ट"
        }
        list.addView(
            makeItemCard(
                icon = "📊",
                title = if (isEn) "Test History & Analytics" else "टेस्ट इतिहास व विश्लेषण",
                subtitle = if (isEn) "Scores, trends, weak chapters & AI review · $testsBadgeText" else "स्कोर, ट्रेंड, कमज़ोर अध्याय व AI समीक्षा · $testsBadgeText"
            ) {
                dialog.dismiss()
                pendingOpenTestHistoryHub = true
                switchTab(R.id.nav_tests)
                if (testsWebViewReady) {
                    pendingOpenTestHistoryHub = false
                    binding.testsWebView.evaluateJavascript(
                        "if (typeof window.openTestHistoryHub === 'function') window.openTestHistoryHub();",
                        null
                    )
                }
            }
        )

        // 4. Saved Bookmarks (Expandable quick-jump list)
        val bookmarksArr = runCatching { JSONArray(AppPreferences.getBookmarksJson(this)) }.getOrElse { JSONArray() }
        val bmBox = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            visibility = View.GONE
            setPadding((10 * dp).roundToInt(), (4 * dp).roundToInt(), (10 * dp).roundToInt(), (8 * dp).roundToInt())
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { bottomMargin = (8 * dp).roundToInt() }
        }
        if (bookmarksArr.length() == 0) {
            bmBox.addView(TextView(this).apply {
                text = if (isEn) "No chapters bookmarked yet. Tap ★ while reading any chapter." else "अभी कोई अध्याय बुकमार्क नहीं है। नोट्स पढ़ते समय ★ दबाएँ।"
                setTextColor(secondaryInk)
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.8f)
                setPadding((4 * dp).roundToInt(), (4 * dp).roundToInt(), (4 * dp).roundToInt(), (4 * dp).roundToInt())
            })
        } else {
            val maxItems = bookmarksArr.length().coerceAtMost(15)
            for (i in 0 until maxItems) {
                val obj = bookmarksArr.optJSONObject(i) ?: continue
                val subId = obj.optString("subjectId").ifBlank { obj.optString("subject").ifBlank { "biology" } }
                val chId = obj.optInt("chapterId", obj.optInt("id", 1))
                val title = obj.optString("title").ifBlank { "$subId · Ch $chId" }
                bmBox.addView(TextView(this).apply {
                    text = "★  $title"
                    setTextColor(primaryInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.2f)
                    setPadding((10 * dp).roundToInt(), (8 * dp).roundToInt(), (10 * dp).roundToInt(), (8 * dp).roundToInt())
                    background = GradientDrawable().apply {
                        cornerRadius = 8 * dp
                        setColor(cardBg)
                        setStroke((1 * dp).roundToInt().coerceAtLeast(1), borderCol)
                    }
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply { bottomMargin = (5 * dp).roundToInt() }
                    setOnClickListener {
                        dialog.dismiss()
                        activeScope = ExportScope.SINGLE
                        loadSubject(subId, initialChapterId = chId, switchToNotes = true)
                    }
                })
            }
        }
        list.addView(
            makeItemCard(
                icon = "🔖",
                title = if (isEn) "Saved Bookmarks (${bookmarksArr.length()})" else "बुकमार्क किए गए अध्याय (${bookmarksArr.length()})",
                subtitle = if (isEn) "Tap to expand & jump to chapter" else "अध्याय पर जाने के लिए टैप करें"
            ) {
                bmBox.visibility = if (bmBox.visibility == View.VISIBLE) View.GONE else View.VISIBLE
            }
        )
        list.addView(bmBox)

        // 5. Visual 6-Theme Swatch Picker Card
        data class DrawerThemeSwatch(
            val mode: AppThemeMode,
            val labelEn: String,
            val labelHi: String,
            val bgHex: String,
            val accentHex: String
        )
        val themeSwatches = listOf(
            DrawerThemeSwatch(AppThemeMode.AMOLED_DARK, "AbhyasOS Dark", "ऑब्सीडियन डार्क", "#09090B", "#2563EB"),
            DrawerThemeSwatch(AppThemeMode.LIGHT, "AbhyasOS Light", "स्टूडियो लाइट", "#FFFFFF", "#2563EB"),
            DrawerThemeSwatch(AppThemeMode.EDITORIAL, "Editorial", "एडिटोरियल", "#FAF8F5", "#2563EB"),
            DrawerThemeSwatch(AppThemeMode.SEPIA, "Sepia", "सेपिया", "#F4ECD8", "#1D4ED8"),
            DrawerThemeSwatch(AppThemeMode.MIDNIGHT, "Midnight", "मिडनाइट", "#0B1120", "#10B981")
        )
        val themeBox = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding((12 * dp).roundToInt(), (11 * dp).roundToInt(), (12 * dp).roundToInt(), (11 * dp).roundToInt())
            background = GradientDrawable().apply {
                cornerRadius = 11 * dp
                setColor(cardBg)
                setStroke((1 * dp).roundToInt().coerceAtLeast(1), borderCol)
            }
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                bottomMargin = (8 * dp).roundToInt()
            }
        }
        val themeHdr = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                bottomMargin = (9 * dp).roundToInt()
            }
        }
        themeHdr.addView(TextView(this).apply {
            text = if (isEn) "🎨 Reading Theme" else "🎨 पठन थीम"
            setTextColor(primaryInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
            setTypeface(null, Typeface.BOLD)
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        })
        themeHdr.addView(TextView(this).apply {
            text = themeName
            setTextColor(accentInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            setTypeface(null, Typeface.BOLD)
        })
        themeBox.addView(themeHdr)

        val currentNormTheme = AppThemeMode.fromPref(themeKey)
        for (rowIdx in 0..1) {
            val rowLayout = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply {
                    if (rowIdx == 0) bottomMargin = (6 * dp).roundToInt()
                }
            }
            for (colIdx in 0..2) {
                val sw = themeSwatches[rowIdx * 3 + colIdx]
                val isSelected = currentNormTheme == sw.mode
                val pill = LinearLayout(this).apply {
                    orientation = LinearLayout.HORIZONTAL
                    gravity = Gravity.CENTER_VERTICAL
                    setPadding((7 * dp).roundToInt(), (7 * dp).roundToInt(), (7 * dp).roundToInt(), (7 * dp).roundToInt())
                    background = GradientDrawable().apply {
                        cornerRadius = 9 * dp
                        setColor(if (isSelected) pal[2] else panelBg)
                        setStroke(
                            ((if (isSelected) 2f else 1f) * dp).roundToInt().coerceAtLeast(1),
                            if (isSelected) accentInk else borderCol
                        )
                    }
                    layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply {
                        if (colIdx < 2) marginEnd = (6 * dp).roundToInt()
                    }
                    isClickable = true
                    isFocusable = true
                    setOnClickListener {
                        AppPreferences.setThemeMode(this@MainActivity, sw.mode)
                        applyLiveThemeToUi()
                        dialog.dismiss()
                        showNavigationDrawerDialog()
                    }
                }
                val dotSize = (13 * dp).roundToInt()
                val bgDot = View(this).apply {
                    background = GradientDrawable().apply {
                        shape = GradientDrawable.OVAL
                        setColor(Color.parseColor(sw.bgHex))
                        setStroke((1 * dp).roundToInt().coerceAtLeast(1), Color.parseColor("#64748B"))
                    }
                    layoutParams = LinearLayout.LayoutParams(dotSize, dotSize)
                }
                val accDot = View(this).apply {
                    background = GradientDrawable().apply {
                        shape = GradientDrawable.OVAL
                        setColor(Color.parseColor(sw.accentHex))
                        setStroke((1.5f * dp).roundToInt().coerceAtLeast(1), panelBg)
                    }
                    layoutParams = LinearLayout.LayoutParams(dotSize, dotSize).apply {
                        marginStart = (-5 * dp).roundToInt()
                        marginEnd = (5 * dp).roundToInt()
                    }
                }
                val swLbl = TextView(this).apply {
                    text = if (isEn) sw.labelEn else sw.labelHi
                    setTextColor(if (isSelected) accentInk else primaryInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f)
                    setTypeface(null, if (isSelected) Typeface.BOLD else Typeface.NORMAL)
                    maxLines = 1
                }
                pill.addView(bgDot)
                pill.addView(accDot)
                pill.addView(swLbl)
                rowLayout.addView(pill)
            }
            themeBox.addView(rowLayout)
        }
        list.addView(themeBox)

        // 6. Settings (Purely App Preferences, Focus Shield, AI & Updates)
        list.addView(
            makeItemCard(
                icon = "⚙️",
                title = if (isEn) "Settings" else "सेटिंग्स",
                subtitle = if (isEn) "Theme, Focus Shield, offline AI & backup" else "थीम, फोकस शील्ड, ऑफ़लाइन AI और बैकअप"
            ) {
                dialog.dismiss()
                openSettingsScreen()
            }
        )

        scroll.addView(list)
        drawerPanel.addView(scroll)
        backdrop.addView(drawerPanel)

        dialog.setContentView(backdrop)
        dialog.window?.apply {
            setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.MATCH_PARENT)
            setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))
            statusBarColor = Color.TRANSPARENT
        }
        // Smooth 60fps compositor slide-in from left
        drawerPanel.translationX = -drawerWidth.toFloat()
        backdrop.alpha = 0f
        dialog.setOnShowListener {
            backdrop.animate().alpha(1f).setDuration(180L).start()
            drawerPanel.animate().translationX(0f).setDuration(220L).start()
        }
        dialog.setOnDismissListener {
            navDrawerDialog = null
        }
        navDrawerDialog = dialog
        dialog.show()
    }

    private fun resolveActiveScreenCaptureView(): View {
        return when (activeTabId) {
            R.id.nav_notes -> {
                if (notesMode == NotesMode.A4_NOTES && notesLevel == NotesLevel.READER) {
                    binding.notesWebView
                } else {
                    binding.rootContainer
                }
            }
            R.id.nav_revision -> binding.revisionWebView
            R.id.nav_tests -> binding.testsWebView
            else -> binding.dashboardWebView
        }
    }

    private fun showScreenAreaCropOverlay() {
        if (isFinishing || isDestroyed) return
        screenCropDialog?.takeIf { it.isShowing }?.dismiss()

        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        val dp = resources.displayMetrics.density
        val dialog = Dialog(this, android.R.style.Theme_Translucent_NoTitleBar)
        dialog.requestWindowFeature(Window.FEATURE_NO_TITLE)

        val overlayRoot = FrameLayout(this)
        val cropView = ScreenCropOverlayView(this).apply {
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        }
        overlayRoot.addView(cropView)

        val hintText = TextView(this).apply {
            text = if (isEn) {
                "✂️ Drag box or corner handles over any question, formula or paragraph"
            } else {
                "✂️ प्रश्न, फॉर्मूला या पैराग्राफ़ पर बॉक्स को खींचें और आकार बदलें"
            }
            setTextColor(Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.2f)
            setTypeface(null, Typeface.BOLD)
            gravity = Gravity.CENTER
            setPadding((14 * dp).roundToInt(), (8 * dp).roundToInt(), (14 * dp).roundToInt(), (8 * dp).roundToInt())
            background = GradientDrawable().apply {
                cornerRadius = 10 * dp
                setColor(Color.argb(225, 15, 23, 42))
                setStroke((1 * dp).roundToInt().coerceAtLeast(1), Color.argb(120, 255, 255, 255))
            }
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.WRAP_CONTENT,
                FrameLayout.LayoutParams.WRAP_CONTENT,
                Gravity.TOP or Gravity.CENTER_HORIZONTAL
            ).apply {
                topMargin = (lastStatusBarTopInset + (12 * dp).roundToInt()).coerceAtLeast((22 * dp).roundToInt())
                marginStart = (16 * dp).roundToInt()
                marginEnd = (16 * dp).roundToInt()
            }
        }
        overlayRoot.addView(hintText)

        val actionBar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding((10 * dp).roundToInt(), (8 * dp).roundToInt(), (10 * dp).roundToInt(), (8 * dp).roundToInt())
            background = GradientDrawable().apply {
                cornerRadius = 14 * dp
                setColor(Color.argb(235, 15, 23, 42))
                setStroke((1 * dp).roundToInt().coerceAtLeast(1), Color.argb(90, 255, 255, 255))
            }
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.WRAP_CONTENT,
                FrameLayout.LayoutParams.WRAP_CONTENT,
                Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL
            ).apply {
                bottomMargin = (26 * dp).roundToInt()
            }
        }

        val btnCancel = MaterialButton(this, null, com.google.android.material.R.attr.materialButtonOutlinedStyle).apply {
            text = if (isEn) "Cancel" else "रद्द करें"
            setTextColor(Color.WHITE)
            strokeColor = ColorStateList.valueOf(Color.argb(140, 255, 255, 255))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f)
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { marginEnd = (8 * dp).roundToInt() }
            setOnClickListener { dialog.dismiss() }
        }
        val btnConfirm = MaterialButton(this).apply {
            text = if (isEn) "✓ Ask AI About Selection" else "✓ चयनित हिस्से को समझाएँ"
            setTextColor(Color.WHITE)
            backgroundTintList = ColorStateList.valueOf(Color.parseColor("#0F766E"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f)
            setOnClickListener {
                val rect = cropView.getNormalizedSelection()
                dialog.dismiss()
                binding.root.postDelayed({
                    captureCroppedScreenAreaAndRunOcr(rect.left, rect.top, rect.width(), rect.height())
                }, 90L)
            }
        }
        actionBar.addView(btnCancel)
        actionBar.addView(btnConfirm)
        overlayRoot.addView(actionBar)

        dialog.setContentView(overlayRoot)
        dialog.window?.apply {
            setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.MATCH_PARENT)
            setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))
            statusBarColor = Color.TRANSPARENT
        }
        dialog.setOnDismissListener { screenCropDialog = null }
        screenCropDialog = dialog
        dialog.show()
    }

    private fun captureCroppedScreenAreaAndRunOcr(
        leftRatio: Float,
        topRatio: Float,
        widthRatio: Float,
        heightRatio: Float
    ) {
        val rootView = binding.rootContainer
        val fullW = rootView.width
        val fullH = rootView.height
        if (fullW <= 0 || fullH <= 0) {
            Toast.makeText(this, "Screen view is not ready yet.", Toast.LENGTH_SHORT).show()
            return
        }

        val l = (leftRatio.coerceIn(0f, 0.95f) * fullW).roundToInt().coerceIn(0, fullW - 2)
        val t = (topRatio.coerceIn(0f, 0.95f) * fullH).roundToInt().coerceIn(0, fullH - 2)
        val cw = (widthRatio.coerceIn(0.05f, 1f) * fullW).roundToInt().coerceIn(24, fullW - l)
        val ch = (heightRatio.coerceIn(0.05f, 1f) * fullH).roundToInt().coerceIn(24, fullH - t)

        Toast.makeText(
            this,
            if (printState.studyMedium == StudyMedium.ENGLISH) "✂️ Reading selected area with OCR..." else "✂️ चुने गए हिस्से का OCR हो रहा है...",
            Toast.LENGTH_SHORT
        ).show()

        val fullBmp = Bitmap.createBitmap(fullW, fullH, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(fullBmp)
        rootView.draw(canvas)
        val cropped = try {
            Bitmap.createBitmap(fullBmp, l, t, cw, ch)
        } catch (ex: Exception) {
            Log.e("MainActivity", "Crop bitmap creation failed", ex)
            if (!fullBmp.isRecycled) fullBmp.recycle()
            showActionError("Could not crop selected screen area.")
            return
        }
        if (!fullBmp.isRecycled) fullBmp.recycle()

        val preferUrdu = (activeSubjectSummary?.id == "urdu" || activeLanguageSubject.prefValue == "urdu") &&
            UrduOcrHelper.isUrduModelReady(this)
        pendingOcrCallbackId = "screen_crop_tutor"

        lifecycleScope.launch {
            try {
                val text = if (preferUrdu) {
                    UrduOcrHelper.recognizeUrduFromBitmap(this@MainActivity, cropped)
                } else {
                    MlKitOcrHelper.recognizeFromBitmap(cropped)
                }
                deliverOcrRecognizedText(text)
            } catch (ex: Exception) {
                Log.e("MainActivity", "Cropped screen area OCR failed", ex)
                showActionError("Could not read text from the selected screen area.")
            } finally {
                if (!cropped.isRecycled) cropped.recycle()
            }
        }
    }

    private inner class ScreenCropOverlayView(context: Context) : View(context) {
        private val dp = context.resources.displayMetrics.density
        private val minBoxPx = 88f * dp
        private val touchSlopHandle = 26f * dp
        private val cropRect = RectF()
        private var initialized = false
        private var activeHandle = 0 // 0=none, 1=move, 2=tl, 3=tr, 4=bl, 5=br, 6=top, 7=bottom, 8=left, 9=right
        private var lastX = 0f
        private var lastY = 0f

        private val shadePaint = Paint().apply {
            color = Color.argb(155, 2, 6, 23)
            style = Paint.Style.FILL
        }
        private val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#38BDF8")
            style = Paint.Style.STROKE
            strokeWidth = 2.5f * dp
        }
        private val gridPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.argb(95, 255, 255, 255)
            style = Paint.Style.STROKE
            strokeWidth = 1f * dp
        }
        private val handleFillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.WHITE
            style = Paint.Style.FILL
        }
        private val handleStrokePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#0F766E")
            style = Paint.Style.STROKE
            strokeWidth = 2.2f * dp
        }

        override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
            super.onSizeChanged(w, h, oldw, oldh)
            if (!initialized && w > 0 && h > 0) {
                cropRect.set(w * 0.12f, h * 0.24f, w * 0.88f, h * 0.56f)
                initialized = true
            }
        }

        fun getNormalizedSelection(): RectF {
            val w = width.coerceAtLeast(1).toFloat()
            val h = height.coerceAtLeast(1).toFloat()
            return RectF(
                (cropRect.left / w).coerceIn(0f, 1f),
                (cropRect.top / h).coerceIn(0f, 1f),
                (cropRect.right / w).coerceIn(0f, 1f),
                (cropRect.bottom / h).coerceIn(0f, 1f)
            )
        }

        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas)
            val w = width.toFloat()
            val h = height.toFloat()
            if (w <= 0f || h <= 0f) return

            // 4 dimmed regions around the clear crop selection
            canvas.drawRect(0f, 0f, w, cropRect.top, shadePaint)
            canvas.drawRect(0f, cropRect.bottom, w, h, shadePaint)
            canvas.drawRect(0f, cropRect.top, cropRect.left, cropRect.bottom, shadePaint)
            canvas.drawRect(cropRect.right, cropRect.top, w, cropRect.bottom, shadePaint)

            // Subtle rule-of-thirds guides inside selection
            val thirdW = cropRect.width() / 3f
            val thirdH = cropRect.height() / 3f
            canvas.drawLine(cropRect.left + thirdW, cropRect.top, cropRect.left + thirdW, cropRect.bottom, gridPaint)
            canvas.drawLine(cropRect.left + thirdW * 2f, cropRect.top, cropRect.left + thirdW * 2f, cropRect.bottom, gridPaint)
            canvas.drawLine(cropRect.left, cropRect.top + thirdH, cropRect.right, cropRect.top + thirdH, gridPaint)
            canvas.drawLine(cropRect.left, cropRect.top + thirdH * 2f, cropRect.right, cropRect.top + thirdH * 2f, gridPaint)

            // Crisp border
            canvas.drawRect(cropRect, borderPaint)

            // 8 drag handles (4 corners + 4 mid-edges)
            val rCorner = 9f * dp
            val rEdge = 6.5f * dp
            val cx = cropRect.centerX()
            val cy = cropRect.centerY()
            val corners = arrayOf(
                cropRect.left to cropRect.top,
                cropRect.right to cropRect.top,
                cropRect.left to cropRect.bottom,
                cropRect.right to cropRect.bottom
            )
            corners.forEach { (px, py) ->
                canvas.drawCircle(px, py, rCorner, handleFillPaint)
                canvas.drawCircle(px, py, rCorner, handleStrokePaint)
            }
            val edges = arrayOf(
                cx to cropRect.top,
                cx to cropRect.bottom,
                cropRect.left to cy,
                cropRect.right to cy
            )
            edges.forEach { (px, py) ->
                canvas.drawCircle(px, py, rEdge, handleFillPaint)
                canvas.drawCircle(px, py, rEdge, handleStrokePaint)
            }
        }

        @SuppressLint("ClickableViewAccessibility")
        override fun onTouchEvent(event: MotionEvent): Boolean {
            val x = event.x
            val y = event.y
            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    lastX = x
                    lastY = y
                    activeHandle = hitTestHandle(x, y)
                    return activeHandle != 0
                }
                MotionEvent.ACTION_MOVE -> {
                    if (activeHandle == 0) return false
                    val dx = x - lastX
                    val dy = y - lastY
                    lastX = x
                    lastY = y
                    applyDrag(dx, dy)
                    invalidate()
                    return true
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                    activeHandle = 0
                    return true
                }
            }
            return super.onTouchEvent(event)
        }

        private fun dist(ax: Float, ay: Float, bx: Float, by: Float): Float {
            return kotlin.math.hypot((ax - bx).toDouble(), (ay - by).toDouble()).toFloat()
        }

        private fun hitTestHandle(x: Float, y: Float): Int {
            val cx = cropRect.centerX()
            val cy = cropRect.centerY()
            if (dist(x, y, cropRect.left, cropRect.top) <= touchSlopHandle) return 2
            if (dist(x, y, cropRect.right, cropRect.top) <= touchSlopHandle) return 3
            if (dist(x, y, cropRect.left, cropRect.bottom) <= touchSlopHandle) return 4
            if (dist(x, y, cropRect.right, cropRect.bottom) <= touchSlopHandle) return 5
            if (dist(x, y, cx, cropRect.top) <= touchSlopHandle) return 6
            if (dist(x, y, cx, cropRect.bottom) <= touchSlopHandle) return 7
            if (dist(x, y, cropRect.left, cy) <= touchSlopHandle) return 8
            if (dist(x, y, cropRect.right, cy) <= touchSlopHandle) return 9
            if (cropRect.contains(x, y)) return 1
            return 0
        }

        private fun applyDrag(dx: Float, dy: Float) {
            val maxW = width.toFloat()
            val maxH = height.toFloat()
            when (activeHandle) {
                1 -> {
                    val rw = cropRect.width()
                    val rh = cropRect.height()
                    val nl = (cropRect.left + dx).coerceIn(0f, (maxW - rw).coerceAtLeast(0f))
                    val nt = (cropRect.top + dy).coerceIn(0f, (maxH - rh).coerceAtLeast(0f))
                    cropRect.set(nl, nt, nl + rw, nt + rh)
                }
                2 -> {
                    cropRect.left = (cropRect.left + dx).coerceIn(0f, cropRect.right - minBoxPx)
                    cropRect.top = (cropRect.top + dy).coerceIn(0f, cropRect.bottom - minBoxPx)
                }
                3 -> {
                    cropRect.right = (cropRect.right + dx).coerceIn(cropRect.left + minBoxPx, maxW)
                    cropRect.top = (cropRect.top + dy).coerceIn(0f, cropRect.bottom - minBoxPx)
                }
                4 -> {
                    cropRect.left = (cropRect.left + dx).coerceIn(0f, cropRect.right - minBoxPx)
                    cropRect.bottom = (cropRect.bottom + dy).coerceIn(cropRect.top + minBoxPx, maxH)
                }
                5 -> {
                    cropRect.right = (cropRect.right + dx).coerceIn(cropRect.left + minBoxPx, maxW)
                    cropRect.bottom = (cropRect.bottom + dy).coerceIn(cropRect.top + minBoxPx, maxH)
                }
                6 -> cropRect.top = (cropRect.top + dy).coerceIn(0f, cropRect.bottom - minBoxPx)
                7 -> cropRect.bottom = (cropRect.bottom + dy).coerceIn(cropRect.top + minBoxPx, maxH)
                8 -> cropRect.left = (cropRect.left + dx).coerceIn(0f, cropRect.right - minBoxPx)
                9 -> cropRect.right = (cropRect.right + dx).coerceIn(cropRect.left + minBoxPx, maxW)
            }
        }
    }

    private fun registerEbookDownloadReceiver() {
        if (ebookDownloadReceiverRegistered) return
        runCatching {
            ContextCompat.registerReceiver(
                this,
                ebookDownloadReceiver,
                IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE),
                ContextCompat.RECEIVER_EXPORTED
            )
            ebookDownloadReceiverRegistered = true
        }.onFailure { Log.w("MainActivity", "Could not register DownloadManager receiver", it) }
    }

    private fun styleNotesModeSwitchButtons(brandSolid: Int, primaryInk: Int, borderColor: Int) {
        val isA4 = notesMode == NotesMode.A4_NOTES
        binding.btnNotesModeA4.apply {
            backgroundTintList = ColorStateList.valueOf(if (isA4) brandSolid else Color.TRANSPARENT)
            setTextColor(if (isA4) Color.WHITE else primaryInk)
            strokeColor = ColorStateList.valueOf(if (isA4) brandSolid else borderColor)
            strokeWidth = if (isA4) 0 else (1 * resources.displayMetrics.density).roundToInt().coerceAtLeast(1)
        }
        binding.btnNotesModeEbooks.apply {
            backgroundTintList = ColorStateList.valueOf(if (!isA4) brandSolid else Color.TRANSPARENT)
            setTextColor(if (!isA4) Color.WHITE else primaryInk)
            strokeColor = ColorStateList.valueOf(if (!isA4) brandSolid else borderColor)
            strokeWidth = if (!isA4) 0 else (1 * resources.displayMetrics.density).roundToInt().coerceAtLeast(1)
        }
    }

    private fun syncQuickReadingControlsUi() {
        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        binding.tvQuickFontVal.text = String.format(Locale.US, "%.1fpx", printState.fontSizePx)
        binding.btnQuickFontStyle.text = if (printState.useHandwrittenFont) {
            if (isEn) "Kalam Hand" else "कलम शैली"
        } else {
            if (isEn) "Textbook" else "टेक्स्टबुक"
        }
        binding.btnQuickLineSpacing.text = String.format(Locale.US, "%s %.2g", if (isEn) "Line" else "लाइन", printState.lineHeight)
        binding.btnQuickPyqFilter.text = when (printState.pyqFilterMode) {
            PyqFilterMode.REPEATED_VVI -> if (isEn) "PYQ: VVI ≥2" else "PYQ: VVI ≥2"
            PyqFilterMode.UNIQUE_ONLY -> if (isEn) "PYQ: Unique" else "PYQ: यूनिक"
            PyqFilterMode.ALL -> if (isEn) "PYQ: All" else "PYQ: सभी"
        }
        binding.btnQuickSections.text = if (isEn) "Sections ▾" else "अनुभाग ▾"
    }

    private fun showQuickSectionsPickerDialog() {
        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        val labels = arrayOf(
            if (isEn) "Theory & NCERT Key Facts" else "थ्योरी व NCERT तथ्य",
            if (isEn) "Comparison & Data Tables" else "सारणियाँ (Tables)",
            if (isEn) "SVG Diagrams & Graphs" else "SVG आरेख व ग्राफ़",
            if (isEn) "VVI Board Alerts" else "VVI बोर्ड अलर्ट",
            if (isEn) "1-Mark Objective PYQs" else "1-अंक वस्तुनिष्ठ PYQ",
            if (isEn) "2-Mark Short PYQs" else "2-अंक लघु उत्तरीय PYQ",
            if (isEn) "5-Mark Long PYQs" else "5-अंक दीर्घ उत्तरीय PYQ",
            if (isEn) "2027 Expected Questions" else "2027 संभावित प्रश्न",
            if (isEn) "Hide Answers (Practice Mode)" else "उत्तर छुपाएँ (अभ्यास मोड)"
        )
        val checked = booleanArrayOf(
            printState.includeTheory,
            printState.includeTables,
            printState.includeDiagrams,
            printState.includeVvi,
            printState.includeObjectivePyqs,
            printState.includeShortPyqs,
            printState.includeLongPyqs,
            printState.includeExpected2027,
            printState.hideAnswers
        )
        MaterialAlertDialogBuilder(this)
            .setTitle(if (isEn) "Reading Sections" else "पठन अनुभाग चुनें")
            .setMultiChoiceItems(labels, checked) { _, which, isChecked ->
                checked[which] = isChecked
            }
            .setNegativeButton(if (isEn) "Cancel" else "रद्द करें", null)
            .setPositiveButton(if (isEn) "Apply" else "लागू करें") { _, _ ->
                printState = printState.copy(
                    includeTheory = checked[0],
                    includeTables = checked[1],
                    includeDiagrams = checked[2],
                    includeVvi = checked[3],
                    includeObjectivePyqs = checked[4],
                    includeShortPyqs = checked[5],
                    includeLongPyqs = checked[6],
                    includeExpected2027 = checked[7],
                    hideAnswers = checked[8]
                )
                AppPreferences.savePrintState(this, printState)
                renderNotesDocument()
            }
            .show()
    }

    private fun loadOfficialEbooksCatalog(): JSONObject? {
        officialEbooksCatalogJson?.let { return it }
        val raw = runCatching {
            val otaFile = File(File(filesDir, "ota_bundle"), "notes_data/official_ebooks.json")
            if (otaFile.isFile && otaFile.length() > 20L) otaFile.readText(Charsets.UTF_8)
            else assets.open("notes_data/official_ebooks.json").bufferedReader(Charsets.UTF_8).use { it.readText() }
        }.getOrNull() ?: return null
        return runCatching { JSONObject(raw) }.getOrNull()?.also { officialEbooksCatalogJson = it }
    }

    private fun buildOfficialEbookId(subjectId: String, chNum: Int): String {
        val effMed = when {
            subjectId == "hindi" || subjectId == "urdu" -> "hi"
            subjectId == "english" -> "en"
            printState.studyMedium == StudyMedium.ENGLISH -> "en"
            else -> "hi"
        }
        return "ncert_${subjectId}_ch${chNum}_${effMed}"
    }

    private fun ebookSubjectDisplayName(sid: String, isEn: Boolean): String {
        val matched = subjectSummaries.firstOrNull { it.id == sid }
        return when (sid) {
            "urdu" -> if (isEn) "Urdu" else "उर्दू"
            "biology" -> if (isEn) "Biology" else "जीव विज्ञान"
            "physics" -> if (isEn) "Physics" else "भौतिकी"
            "chemistry" -> if (isEn) "Chemistry" else "रसायन विज्ञान"
            "mathematics" -> if (isEn) "Mathematics" else "गणित"
            "hindi" -> if (isEn) "Hindi" else "हिंदी"
            "english" -> if (isEn) "English" else "अंग्रेजी"
            else -> matched?.let { if (isEn) it.nameEnglish else it.nameHindi } ?: sid
        }
    }

    private fun renderEbooksSubjectsLanding() {
        val container = binding.ebooksSubjectsGrid
        container.removeAllViews()
        val catalog = loadOfficialEbooksCatalog() ?: return
        val subjectsObj = catalog.optJSONObject("subjects") ?: return
        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        val dark = AppPreferences.isDarkThemeActive(this)
        val cardBg = if (dark) Color.parseColor("#0B0C0E") else Color.WHITE
        val cardStroke = if (dark) Color.parseColor("#222222") else ContextCompat.getColor(this, R.color.border_light)
        val primaryInk = if (dark) Color.WHITE else ContextCompat.getColor(this, R.color.text_primary_light)
        val secondaryInk = if (dark) Color.parseColor("#9CA3AF") else ContextCompat.getColor(this, R.color.text_secondary_light)
        val accentInk = if (dark) Color.parseColor("#5EEAD4") else ContextCompat.getColor(this, R.color.brand_topbar)
        val dp = resources.displayMetrics.density
        val gap = (10 * dp).roundToInt()

        val canonicalOrder = listOf("biology", "physics", "chemistry", "mathematics", "hindi", "english", "urdu")
        val filtered = ArrayList<Pair<String, JSONObject>>()
        for (sid in canonicalOrder) {
            val sObj = subjectsObj.optJSONObject(sid) ?: continue
            if (AppPreferences.isSubjectEnabled(this, sid)) {
                filtered.add(sid to sObj)
            }
        }

        var i = 0
        while (i < filtered.size) {
            val row = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply { bottomMargin = gap }
            }
            for (col in 0..1) {
                val entry = filtered.getOrNull(i + col)
                if (entry == null) {
                    row.addView(View(this).apply {
                        layoutParams = LinearLayout.LayoutParams(0, 1, 1f).apply { if (col == 1) marginStart = gap }
                    })
                    continue
                }
                val (sid, sub) = entry
                val chaptersArr = sub.optJSONArray("chapters") ?: JSONArray()
                val titleText = ebookSubjectDisplayName(sid, isEn)
                var downloadedCount = 0
                for (cIdx in 0 until chaptersArr.length()) {
                    val ch = chaptersArr.optJSONObject(cIdx) ?: continue
                    val chNum = ch.optInt("ch", cIdx + 1)
                    if (isOfficialEbookDownloaded(buildOfficialEbookId(sid, chNum))) downloadedCount++
                }

                val card = MaterialCardView(this).apply {
                    layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply {
                        if (col == 1) marginStart = gap
                    }
                    radius = 12 * dp
                    cardElevation = 0f
                    strokeWidth = (1 * dp).roundToInt().coerceAtLeast(1)
                    setCardBackgroundColor(cardBg)
                    strokeColor = cardStroke
                    isClickable = true
                    isFocusable = true
                    setOnClickListener { openEbooksSubjectSubpage(sid) }
                }
                val inner = LinearLayout(this).apply {
                    orientation = LinearLayout.VERTICAL
                    val pad = (13 * dp).roundToInt()
                    setPadding(pad, pad, pad, pad)
                }
                inner.addView(TextView(this).apply {
                    text = "📚 NCERT / BSEB"
                    setTextColor(accentInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 10.5f)
                    setTypeface(null, Typeface.BOLD)
                })
                inner.addView(TextView(this).apply {
                    text = titleText
                    setTextColor(primaryInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
                    setTypeface(null, Typeface.BOLD)
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply { topMargin = (6 * dp).roundToInt() }
                })
                inner.addView(TextView(this).apply {
                    text = if (isEn) {
                        "${chaptersArr.length()} Chapters · $downloadedCount Saved"
                    } else {
                        "${chaptersArr.length()} अध्याय · $downloadedCount सेव"
                    }
                    setTextColor(secondaryInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply { topMargin = (4 * dp).roundToInt() }
                })
                card.addView(inner)
                row.addView(card)
            }
            container.addView(row)
            i += 2
        }
    }

    private fun renderEbooksChaptersSubpage() {
        reconcileActiveEbookDownloads()
        val sid = activeEbookSubjectId ?: return
        val catalog = loadOfficialEbooksCatalog() ?: return
        val subjectsObj = catalog.optJSONObject("subjects") ?: return
        val sub = subjectsObj.optJSONObject(sid) ?: return
        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        val useEnPdf = (sid == "english") || (isEn && sid != "hindi" && sid != "urdu")
        val dark = AppPreferences.isDarkThemeActive(this)
        val cardBg = if (dark) Color.parseColor("#0B0C0E") else Color.WHITE
        val cardStroke = if (dark) Color.parseColor("#222222") else ContextCompat.getColor(this, R.color.border_light)
        val primaryInk = if (dark) Color.WHITE else ContextCompat.getColor(this, R.color.text_primary_light)
        val secondaryInk = if (dark) Color.parseColor("#9CA3AF") else ContextCompat.getColor(this, R.color.text_secondary_light)
        val brandSolid = resolveCustomAccentOrNull() ?: ContextCompat.getColor(this, R.color.brand_topbar)
        val viewPdfBg = Color.parseColor("#059669")
        val dp = resources.displayMetrics.density

        binding.btnEbooksSubpageBack.text = if (isEn) "← All Subjects (सभी विषय)" else "← सभी विषय (All Subjects)"
        binding.tvEbooksSubpageTitle.text = ebookSubjectDisplayName(sid, isEn)

        val container = binding.ebooksChaptersContainer
        container.removeAllViews()
        val chaptersArr = sub.optJSONArray("chapters") ?: JSONArray()

        for (idx in 0 until chaptersArr.length()) {
            val ch = chaptersArr.optJSONObject(idx) ?: continue
            val chNum = ch.optInt("ch", idx + 1)
            val ebookId = buildOfficialEbookId(sid, chNum)
            val chTitle = if (useEnPdf) {
                ch.optString("titleEn").ifBlank { ch.optString("titleHi") }
            } else {
                ch.optString("titleHi").ifBlank { ch.optString("titleEn") }
            }
            val pdfUrl = if (useEnPdf) {
                ch.optString("urlEn").ifBlank { ch.optString("urlHi") }
            } else {
                ch.optString("urlHi").ifBlank { ch.optString("urlEn") }
            }
            if (pdfUrl.isBlank()) continue
            val isRationalized = ch.optBoolean("bsebRationalized", false)
            val isDownloaded = isOfficialEbookDownloaded(ebookId)
            val isDownloading = ebookId in downloadingEbookIds

            val card = MaterialCardView(this).apply {
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply { bottomMargin = (8 * dp).roundToInt() }
                radius = 10 * dp
                cardElevation = 0f
                strokeWidth = (1 * dp).roundToInt().coerceAtLeast(1)
                setCardBackgroundColor(cardBg)
                strokeColor = cardStroke
            }
            val row = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                val p = (12 * dp).roundToInt()
                setPadding(p, p, p, p)
            }
            val textCol = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply {
                    marginEnd = (10 * dp).roundToInt()
                }
            }
            textCol.addView(TextView(this).apply {
                text = "Ch $chNum. $chTitle"
                setTextColor(primaryInk)
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
                setTypeface(null, Typeface.BOLD)
            })
            val metaParts = ArrayList<String>()
            metaParts.add(if (useEnPdf) "English Medium" else if (sid == "urdu") "Urdu / BSEB" else "हिंदी माध्यम")
            if (isRationalized) {
                metaParts.add(if (isEn) "BSEB Syllabus (NCERT Deleted)" else "BSEB पाठ्यक्रम (NCERT से हटाया)")
            }
            textCol.addView(TextView(this).apply {
                text = metaParts.joinToString(" · ")
                setTextColor(if (isRationalized) Color.parseColor("#D97706") else secondaryInk)
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f)
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply { topMargin = (3 * dp).roundToInt() }
            })

            val actionBtn = MaterialButton(this).apply {
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.WRAP_CONTENT,
                    (34 * dp).roundToInt()
                )
                insetTop = 0
                insetBottom = 0
                minWidth = 0
                minimumWidth = 0
                val pH = (11 * dp).roundToInt()
                setPadding(pH, 0, pH, 0)
                cornerRadius = (8 * dp).roundToInt()
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
                setTypeface(null, Typeface.BOLD)
                setTextColor(Color.WHITE)
                when {
                    isDownloaded -> {
                        text = "👁️ Open PDF"
                        backgroundTintList = ColorStateList.valueOf(viewPdfBg)
                        setOnClickListener { openOfficialEbookPdf(ebookId) }
                    }
                    isDownloading -> {
                        text = if (isEn) "Downloading..." else "डाउनलोड..."
                        backgroundTintList = ColorStateList.valueOf(secondaryInk)
                        isEnabled = false
                    }
                    else -> {
                        text = if (isEn) "⬇️ Download" else "⬇️ डाउनलोड"
                        backgroundTintList = ColorStateList.valueOf(brandSolid)
                        setOnClickListener {
                            enqueueOfficialEbookDownload(ebookId, pdfUrl, chTitle)
                            renderEbooksChaptersSubpage()
                        }
                    }
                }
            }
            row.addView(textCol)
            row.addView(actionBtn)
            card.addView(row)
            container.addView(card)
        }
    }

    private fun sanitizeEbookSlug(ebookId: String): String {
        val clean = ebookId.trim()
            .replace("\u0000", "")
            .replace(Regex("[/\\\\]+"), "_")
            .replace(Regex("[^A-Za-z0-9._-]"), "_")
            .replace(Regex("\\.{2,}"), "_")
            .trimStart('.')
            .take(92)
        return clean.ifBlank { "ebook" }
    }

    private fun resolvePublicEbookFile(ebookId: String): File {
        val safeId = sanitizeEbookSlug(ebookId)
        val downloadsDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
        val dir = File(downloadsDir, "BSEB_Topper_Studio/NCERT")
        val canonicalDir = dir.canonicalFile
        val target = File(canonicalDir, "$safeId.pdf").canonicalFile
        require(target.parentFile == canonicalDir) { "Invalid public ebook path" }
        return target
    }

    private fun resolveOfficialEbookFile(ebookId: String): File {
        val safeId = sanitizeEbookSlug(ebookId)
        val dir = File(filesDir, "ebooks").apply { mkdirs() }
        val canonicalDir = dir.canonicalFile
        val target = File(canonicalDir, "$safeId.pdf").canonicalFile
        require(target.parentFile == canonicalDir) { "Invalid ebook path" }
        return target
    }

    private fun copyDownloadedEbookUriToPrivate(ebookId: String, localUri: Uri) {
        runCatching {
            val dest = resolveOfficialEbookFile(ebookId)
            dest.parentFile?.mkdirs()
            val tmp = File(dest.parentFile, "${dest.name}.tmp")
            contentResolver.openInputStream(localUri)?.use { input ->
                FileOutputStream(tmp).use { output ->
                    input.copyTo(output, bufferSize = 32768)
                    output.flush()
                }
            }
            if (tmp.isFile && tmp.length() > 1024L) {
                if (dest.exists()) dest.delete()
                if (!tmp.renameTo(dest)) {
                    tmp.copyTo(dest, overwrite = true)
                    tmp.delete()
                }
            } else {
                tmp.delete()
            }
        }.onFailure { Log.w("MainActivity", "Could not copy downloaded ebook $ebookId", it) }
    }

    private fun reconcileActiveEbookDownloads() {
        if (activeEbookDownloadIds.isEmpty()) return
        val dm = getSystemService(Context.DOWNLOAD_SERVICE) as? DownloadManager ?: return
        val finishedIds = ArrayList<Long>()
        for ((dlId, entry) in activeEbookDownloadIds) {
            val (ebookId, _) = entry
            var stillActive = false
            runCatching {
                dm.query(DownloadManager.Query().setFilterById(dlId))?.use { cursor ->
                    if (cursor.moveToFirst()) {
                        val stCol = cursor.getColumnIndex(DownloadManager.COLUMN_STATUS)
                        val st = if (stCol >= 0) cursor.getInt(stCol) else DownloadManager.STATUS_FAILED
                        if (st == DownloadManager.STATUS_PENDING ||
                            st == DownloadManager.STATUS_RUNNING ||
                            st == DownloadManager.STATUS_PAUSED
                        ) {
                            stillActive = true
                        } else if (st == DownloadManager.STATUS_SUCCESSFUL && !isOfficialEbookDownloaded(ebookId)) {
                            val uriCol = cursor.getColumnIndex(DownloadManager.COLUMN_LOCAL_URI)
                            val uriStr = if (uriCol >= 0) cursor.getString(uriCol).orEmpty() else ""
                            if (uriStr.isNotBlank()) {
                                lifecycleScope.launch(Dispatchers.IO) {
                                    copyDownloadedEbookUriToPrivate(ebookId, Uri.parse(uriStr))
                                }
                            }
                        }
                    }
                }
            }
            if (!stillActive) {
                finishedIds.add(dlId)
                downloadingEbookIds.remove(ebookId)
            }
        }
        finishedIds.forEach { activeEbookDownloadIds.remove(it) }
    }

    private fun isValidPdfFile(file: File): Boolean {
        if (!file.isFile || file.length() <= 1024L) return false
        return runCatching {
            file.inputStream().use { input ->
                val head = ByteArray(16)
                val n = input.read(head)
                if (n < 5) return@runCatching false
                String(head, 0, n, Charsets.US_ASCII).trimStart().startsWith("%PDF-")
            }
        }.getOrDefault(false)
    }

    private fun isOfficialEbookDownloaded(ebookId: String): Boolean {
        return runCatching {
            val priv = resolveOfficialEbookFile(ebookId)
            if (isValidPdfFile(priv)) return true
            val pub = resolvePublicEbookFile(ebookId)
            isValidPdfFile(pub)
        }.getOrDefault(false)
    }

    private fun isOfficialEbookUrlAllowed(rawUrl: String): Boolean {
        val allowedHosts = setOf(
            "ncert.nic.in",
            "epathshala.nic.in",
            "biharboardonline.bihar.gov.in",
            "biharboardonline.com",
            "secondary.biharboardonline.com",
            "scert.bihar.gov.in",
            "bstbpc.gov.in",
            "raw.githubusercontent.com",
            "github.com",
            "archive.org"
        )
        return runCatching {
            val parsed = URL(rawUrl)
            val host = parsed.host.lowercase(Locale.US)
            parsed.protocol.equals("https", ignoreCase = true) &&
                allowedHosts.any { h -> host == h || host.endsWith(".$h") }
        }.getOrDefault(false)
    }

    private fun exportVerifiedEbookToPublicDownloads(ebookId: String, privFile: File) {
        if (!privFile.isFile) return
        val safeId = sanitizeEbookSlug(ebookId)
        val displayName = "$safeId.pdf"
        runCatching {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val values = ContentValues().apply {
                    put(MediaStore.Downloads.DISPLAY_NAME, displayName)
                    put(MediaStore.Downloads.MIME_TYPE, "application/pdf")
                    put(
                        MediaStore.Downloads.RELATIVE_PATH,
                        Environment.DIRECTORY_DOWNLOADS + File.separator + "BSEB_Topper_Studio/NCERT"
                    )
                    put(MediaStore.Downloads.IS_PENDING, 1)
                }
                val uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values) ?: return
                try {
                    contentResolver.openOutputStream(uri)?.use { out ->
                        privFile.inputStream().use { input -> input.copyTo(out, bufferSize = 32768) }
                        out.flush()
                    }
                    val done = ContentValues().apply { put(MediaStore.Downloads.IS_PENDING, 0) }
                    contentResolver.update(uri, done, null, null)
                } catch (ex: Exception) {
                    contentResolver.delete(uri, null, null)
                    throw ex
                }
            } else {
                val pubFile = resolvePublicEbookFile(ebookId)
                pubFile.parentFile?.mkdirs()
                privFile.copyTo(pubFile, overwrite = true)
            }
        }
    }

    private fun enqueueOfficialEbookDownload(ebookId: String, rawUrl: String, title: String) {
        if (!isOfficialEbookUrlAllowed(rawUrl)) {
            Toast.makeText(this, "Only official NCERT/BSEB HTTPS PDFs are permitted.", Toast.LENGTH_SHORT).show()
            return
        }
        if (!downloadingEbookIds.add(ebookId)) return
        Toast.makeText(this, "⬇️ Downloading ${title.ifBlank { ebookId }}...", Toast.LENGTH_SHORT).show()

        lifecycleScope.launch(Dispatchers.IO) {
            try {
                val file = resolveOfficialEbookFile(ebookId)
                downloadVerifiedOfficialPdf(rawUrl, file)
                exportVerifiedEbookToPublicDownloads(ebookId, file)
                withContext(Dispatchers.Main) {
                    downloadingEbookIds.remove(ebookId)
                    if (isFinishing || isDestroyed) return@withContext
                    broadcastJsEvent("if (window.onOfficialEbookStatus) window.onOfficialEbookStatus(${JSONObject.quote(ebookId)}, \"downloaded\", ${JSONObject.quote(file.absolutePath)});")
                    if (notesMode == NotesMode.EBOOKS && activeEbookSubjectId != null) renderEbooksChaptersSubpage()
                    Toast.makeText(this@MainActivity, "✓ Ready: ${title.ifBlank { ebookId }}", Toast.LENGTH_SHORT).show()
                }
            } catch (ex: Exception) {
                val errMsg = ex.localizedMessage ?: "Download failed"
                withContext(Dispatchers.Main) {
                    downloadingEbookIds.remove(ebookId)
                    if (isFinishing || isDestroyed) return@withContext
                    broadcastJsEvent("if (window.onOfficialEbookStatus) window.onOfficialEbookStatus(${JSONObject.quote(ebookId)}, \"error\", ${JSONObject.quote(errMsg)});")
                    if (notesMode == NotesMode.EBOOKS && activeEbookSubjectId != null) renderEbooksChaptersSubpage()
                    Toast.makeText(this@MainActivity, "E-Book download failed: $errMsg", Toast.LENGTH_LONG).show()
                }
            }
        }
    }

    private fun resolveVerifiedEbookFile(ebookId: String): File? {
        val privFile = resolveOfficialEbookFile(ebookId)
        if (isValidPdfFile(privFile)) return privFile
        val pubFile = resolvePublicEbookFile(ebookId)
        if (isValidPdfFile(pubFile)) return pubFile
        return null
    }

    private fun closeActivePdfRendererSession() {
        synchronized(activePdfLock) {
            runCatching { activePdfRenderer?.close() }
            runCatching { activePdfDescriptor?.close() }
            activePdfRenderer = null
            activePdfDescriptor = null
            activePdfEbookId = null
        }
    }

    private fun openActivePdfRendererSessionJson(ebookId: String): String {
        if (ebookId.isBlank()) {
            return JSONObject().put("ok", false).put("error", "Missing ebookId").toString()
        }
        val file = resolveVerifiedEbookFile(ebookId)
            ?: return JSONObject().put("ok", false).put("error", "PDF not downloaded yet").toString()
        return synchronized(activePdfLock) {
            try {
                if (activePdfEbookId != ebookId || activePdfRenderer == null) {
                    closeActivePdfRendererSession()
                    val pfd = ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY)
                    val renderer = PdfRenderer(pfd)
                    activePdfDescriptor = pfd
                    activePdfRenderer = renderer
                    activePdfEbookId = ebookId
                }
                val pageCount = activePdfRenderer?.pageCount ?: 0
                JSONObject()
                    .put("ok", true)
                    .put("ebookId", ebookId)
                    .put("pageCount", pageCount)
                    .put("fileName", file.name)
                    .toString()
            } catch (ex: Exception) {
                Log.e("MainActivity", "Failed to open PdfRenderer for $ebookId", ex)
                closeActivePdfRendererSession()
                JSONObject().put("ok", false).put("error", ex.localizedMessage ?: "PDF open failed").toString()
            }
        }
    }

    private fun renderActivePdfPageJson(ebookId: String, pageIndex: Int, scale: Double): String {
        return synchronized(activePdfLock) {
            try {
                if (activePdfEbookId != ebookId || activePdfRenderer == null) {
                    val file = resolveVerifiedEbookFile(ebookId)
                        ?: return@synchronized JSONObject().put("ok", false).put("error", "PDF not found").toString()
                    closeActivePdfRendererSession()
                    val pfd = ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY)
                    activePdfDescriptor = pfd
                    activePdfRenderer = PdfRenderer(pfd)
                    activePdfEbookId = ebookId
                }
                val renderer = activePdfRenderer
                    ?: return@synchronized JSONObject().put("ok", false).put("error", "Renderer closed").toString()
                val total = renderer.pageCount
                if (total <= 0) {
                    return@synchronized JSONObject().put("ok", false).put("error", "Empty PDF").toString()
                }
                val safeIndex = pageIndex.coerceIn(0, total - 1)
                val safeScale = scale.coerceIn(0.75, 2.5)
                renderer.openPage(safeIndex).use { page ->
                    val rawW = (page.width * safeScale * 1.5).toInt().coerceAtLeast(320)
                    val cappedW = rawW.coerceAtMost(1500)
                    val ratio = cappedW.toDouble() / page.width.coerceAtLeast(1).toDouble()
                    val cappedH = (page.height * ratio).toInt().coerceIn(320, 2400)
                    val bmp = Bitmap.createBitmap(cappedW, cappedH, Bitmap.Config.ARGB_8888)
                    val canvas = Canvas(bmp)
                    canvas.drawColor(Color.WHITE)
                    page.render(bmp, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                    val baos = ByteArrayOutputStream()
                    bmp.compress(Bitmap.CompressFormat.JPEG, 88, baos)
                    bmp.recycle()
                    val b64 = Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP)
                    JSONObject()
                        .put("ok", true)
                        .put("pageIndex", safeIndex)
                        .put("pageCount", total)
                        .put("width", cappedW)
                        .put("height", cappedH)
                        .put("dataUrl", "data:image/jpeg;base64,$b64")
                        .toString()
                }
            } catch (ex: Exception) {
                Log.e("MainActivity", "Failed to render PDF page $pageIndex for $ebookId", ex)
                JSONObject().put("ok", false).put("error", ex.localizedMessage ?: "Page render failed").toString()
            }
        }
    }

    /**
     * Strictly opens downloaded NCERT PDFs INSIDE our built-in In-App PDF Reader (PdfRenderer).
     * NEVER invokes Intent.ACTION_VIEW or Intent.createChooser.
     */
    private fun openOfficialEbookPdf(ebookId: String): Boolean {
        return try {
            val file = resolveVerifiedEbookFile(ebookId) ?: return false
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Open In-App E-Book PDF Reader") {
                    showInAppNativePdfDialog(ebookId, file)
                }
            }
            true
        } catch (ex: Exception) {
            Log.e("MainActivity", "Could not open in-app ebook reader for $ebookId", ex)
            false
        }
    }

    private fun showInAppNativePdfDialog(ebookId: String, file: File) {
        runCatching { activeInAppPdfDialog?.dismiss() }
        val pfd = ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY)
        val renderer = PdfRenderer(pfd)
        val totalPages = renderer.pageCount.coerceAtLeast(1)
        var currentPage = 0
        var zoomFactor = 1.0f
        var nightInvert = AppPreferences.isDarkThemeActive(this)

        val pal = resolveNativeThemePalette()
        val dialog = Dialog(this, android.R.style.Theme_Black_NoTitleBar_Fullscreen)
        activeInAppPdfDialog = dialog

        fun dp(v: Int): Int = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), resources.displayMetrics).toInt()

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(pal.surfaceBg)
            layoutParams = ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        }

        // Top toolbar
        val header = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setBackgroundColor(pal.panelBg)
            setPadding(dp(12), dp(10), dp(12), dp(10))
        }
        val titleTv = TextView(this).apply {
            text = "📘 ${ebookId.replace('_', ' ').uppercase()}"
            setTextColor(pal.primaryInk)
            textSize = 14f
            typeface = Typeface.DEFAULT_BOLD
            maxLines = 1
            ellipsize = android.text.TextUtils.TruncateAt.END
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }
        val btnNight = MaterialButton(this).apply {
            text = if (nightInvert) "☀️ Day" else "🌙 Night"
            textSize = 11.5f
            isAllCaps = false
            setTextColor(pal.primaryInk)
            backgroundTintList = ColorStateList.valueOf(pal.inputBg)
            setPadding(dp(10), dp(4), dp(10), dp(4))
        }
        val btnClose = MaterialButton(this).apply {
            text = "✕"
            textSize = 14f
            setTextColor(Color.WHITE)
            backgroundTintList = ColorStateList.valueOf(Color.parseColor("#DC2626"))
            setPadding(dp(12), dp(4), dp(12), dp(4))
            setOnClickListener { dialog.dismiss() }
        }
        header.addView(titleTv)
        header.addView(btnNight, LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { marginEnd = dp(6) })
        header.addView(btnClose, LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT))
        root.addView(header)

        // Scrollable PDF canvas stage
        val scrollV = ScrollView(this).apply {
            isFillViewport = true
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f)
            setBackgroundColor(if (nightInvert) Color.parseColor("#0B0B0E") else Color.parseColor("#E2E8F0"))
        }
        val scrollH = HorizontalScrollView(this).apply {
            isFillViewport = true
        }
        val pageImage = ImageView(this).apply {
            scaleType = ImageView.ScaleType.FIT_CENTER
            adjustViewBounds = true
            setPadding(dp(8), dp(10), dp(8), dp(10))
        }
        scrollH.addView(pageImage, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.WRAP_CONTENT))
        scrollV.addView(scrollH, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.WRAP_CONTENT))
        root.addView(scrollV)

        // Bottom controls bar (Prev, Page Jump, Next, Zoom - / 100% / +)
        val controls = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setBackgroundColor(pal.panelBg)
            setPadding(dp(10), dp(8), dp(10), dp(10))
        }
        val btnPrev = MaterialButton(this).apply {
            text = "◀"
            textSize = 13f
            setTextColor(pal.primaryInk)
            backgroundTintList = ColorStateList.valueOf(pal.inputBg)
        }
        val pageJumpInput = EditText(this).apply {
            setText("1")
            inputType = InputType.TYPE_CLASS_NUMBER
            gravity = Gravity.CENTER
            textSize = 13f
            setTextColor(pal.primaryInk)
            setBackgroundColor(pal.inputBg)
            setPadding(dp(6), dp(4), dp(6), dp(4))
        }
        val pageTotalTv = TextView(this).apply {
            text = " / $totalPages"
            setTextColor(pal.secondaryInk)
            textSize = 12.5f
            typeface = Typeface.DEFAULT_BOLD
            setPadding(dp(4), 0, dp(6), 0)
        }
        val btnNext = MaterialButton(this).apply {
            text = "▶"
            textSize = 13f
            setTextColor(pal.primaryInk)
            backgroundTintList = ColorStateList.valueOf(pal.inputBg)
        }
        val btnZoomOut = MaterialButton(this).apply {
            text = "−"
            textSize = 15f
            setTextColor(pal.primaryInk)
            backgroundTintList = ColorStateList.valueOf(pal.inputBg)
        }
        val zoomPctTv = TextView(this).apply {
            text = "100%"
            setTextColor(pal.primaryInk)
            textSize = 11.5f
            typeface = Typeface.DEFAULT_BOLD
            gravity = Gravity.CENTER
            setPadding(dp(4), 0, dp(4), 0)
        }
        val btnZoomIn = MaterialButton(this).apply {
            text = "+"
            textSize = 15f
            setTextColor(pal.primaryInk)
            backgroundTintList = ColorStateList.valueOf(pal.inputBg)
        }

        controls.addView(btnPrev, LinearLayout.LayoutParams(dp(44), dp(40)).apply { marginEnd = dp(4) })
        controls.addView(pageJumpInput, LinearLayout.LayoutParams(dp(46), dp(38)))
        controls.addView(pageTotalTv)
        controls.addView(btnNext, LinearLayout.LayoutParams(dp(44), dp(40)).apply { marginEnd = dp(10) })
        controls.addView(btnZoomOut, LinearLayout.LayoutParams(dp(40), dp(40)))
        controls.addView(zoomPctTv, LinearLayout.LayoutParams(dp(48), LinearLayout.LayoutParams.WRAP_CONTENT))
        controls.addView(btnZoomIn, LinearLayout.LayoutParams(dp(40), dp(40)))
        root.addView(controls)

        var currentBmp: Bitmap? = null
        val invertFilter = ColorMatrixColorFilter(
            ColorMatrix(
                floatArrayOf(
                    -1f, 0f, 0f, 0f, 255f,
                    0f, -1f, 0f, 0f, 255f,
                    0f, 0f, -1f, 0f, 255f,
                    0f, 0f, 0f, 1f, 0f
                )
            )
        )

        fun renderCurrentPage() {
            val safePage = currentPage.coerceIn(0, totalPages - 1)
            currentPage = safePage
            pageJumpInput.setText("${safePage + 1}")
            zoomPctTv.text = "${(zoomFactor * 100).toInt()}%"
            btnPrev.isEnabled = safePage > 0
            btnNext.isEnabled = safePage < totalPages - 1
            pageImage.colorFilter = if (nightInvert) invertFilter else null
            scrollV.setBackgroundColor(if (nightInvert) Color.parseColor("#0B0B0E") else Color.parseColor("#E2E8F0"))

            runCatching {
                renderer.openPage(safePage).use { page ->
                    val screenW = resources.displayMetrics.widthPixels.coerceAtLeast(720)
                    val targetW = (screenW * zoomFactor).toInt().coerceIn(480, 2200)
                    val scale = targetW.toFloat() / page.width.coerceAtLeast(1).toFloat()
                    val targetH = (page.height * scale).toInt().coerceIn(480, 3200)
                    val bmp = Bitmap.createBitmap(targetW, targetH, Bitmap.Config.ARGB_8888)
                    val canvas = Canvas(bmp)
                    canvas.drawColor(Color.WHITE)
                    page.render(bmp, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                    val old = currentBmp
                    currentBmp = bmp
                    pageImage.setImageBitmap(bmp)
                    pageImage.layoutParams = FrameLayout.LayoutParams(targetW, FrameLayout.LayoutParams.WRAP_CONTENT)
                    if (old != null && !old.isRecycled) old.recycle()
                }
            }
            scrollV.scrollTo(0, 0)
        }

        btnPrev.setOnClickListener {
            if (currentPage > 0) {
                currentPage--
                renderCurrentPage()
            }
        }
        btnNext.setOnClickListener {
            if (currentPage < totalPages - 1) {
                currentPage++
                renderCurrentPage()
            }
        }
        btnZoomOut.setOnClickListener {
            zoomFactor = (zoomFactor - 0.25f).coerceAtLeast(0.75f)
            renderCurrentPage()
        }
        btnZoomIn.setOnClickListener {
            zoomFactor = (zoomFactor + 0.25f).coerceAtMost(2.25f)
            renderCurrentPage()
        }
        btnNight.setOnClickListener {
            nightInvert = !nightInvert
            btnNight.text = if (nightInvert) "☀️ Day" else "🌙 Night"
            pageImage.colorFilter = if (nightInvert) invertFilter else null
            scrollV.setBackgroundColor(if (nightInvert) Color.parseColor("#0B0B0E") else Color.parseColor("#E2E8F0"))
        }
        pageJumpInput.setOnEditorActionListener { _, _, _ ->
            val target = (pageJumpInput.text.toString().toIntOrNull() ?: 1) - 1
            currentPage = target.coerceIn(0, totalPages - 1)
            renderCurrentPage()
            true
        }

        dialog.setOnDismissListener {
            runCatching { currentBmp?.recycle() }
            currentBmp = null
            runCatching { renderer.close() }
            runCatching { pfd.close() }
            if (activeInAppPdfDialog === dialog) activeInAppPdfDialog = null
        }

        dialog.setContentView(root)
        dialog.show()
        renderCurrentPage()
    }

    private fun openHttpsWithAllowlistRedirects(
        startUrl: String,
        connectTimeoutMs: Int,
        readTimeoutMs: Int,
        userAgent: String = "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 BSEBTopperStudio/2.0",
        acceptHeader: String = "*/*",
        isAllowed: (String) -> Boolean
    ): HttpURLConnection {
        var currentUrl = startUrl
        var redirects = 0
        while (redirects < 6) {
            require(isAllowed(currentUrl)) { "Blocked redirect to unapproved host." }
            val parsed = URL(currentUrl)
            val conn = (parsed.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = connectTimeoutMs
                readTimeout = readTimeoutMs
                instanceFollowRedirects = false
                setRequestProperty("User-Agent", userAgent)
                setRequestProperty("Accept", acceptHeader)
                setRequestProperty("Cache-Control", "no-cache")
            }
            val code = conn.responseCode
            if (code in 301..308) {
                val location = conn.getHeaderField("Location").orEmpty()
                conn.disconnect()
                if (location.isBlank()) throw IllegalStateException("Empty redirect location.")
                currentUrl = URL(parsed, location).toString()
                redirects++
            } else {
                return conn
            }
        }
        throw IllegalStateException("Too many HTTP redirects.")
    }

    private fun readBoundedUtf8Text(conn: HttpURLConnection, maxChars: Int): String {
        conn.inputStream.bufferedReader(Charsets.UTF_8).use { reader ->
            val sb = StringBuilder()
            val buf = CharArray(4096)
            while (sb.length < maxChars) {
                val toRead = minOf(buf.size, maxChars - sb.length)
                val n = reader.read(buf, 0, toRead)
                if (n <= 0) break
                sb.append(buf, 0, n)
            }
            return sb.toString()
        }
    }

    private fun downloadVerifiedOfficialPdf(rawUrl: String, targetFile: File) {
        require(isOfficialEbookUrlAllowed(rawUrl)) { "Only official NCERT/BSEB HTTPS PDFs are permitted." }
        targetFile.parentFile?.mkdirs()
        val tmpFile = File(targetFile.parentFile, "${targetFile.name}.tmp")
        val conn = openHttpsWithAllowlistRedirects(
            startUrl = rawUrl,
            connectTimeoutMs = 20000,
            readTimeoutMs = 45000,
            acceptHeader = "application/pdf,application/octet-stream;q=0.9,*/*;q=0.8",
            isAllowed = ::isOfficialEbookUrlAllowed
        )
        try {
            val status = conn.responseCode
            if (status !in 200..299) {
                throw IllegalStateException("Server returned HTTP $status for this chapter PDF.")
            }
            require(isOfficialEbookUrlAllowed(conn.url.toString())) { "Redirected to unapproved non-official host." }
            val ctype = conn.contentType.orEmpty().lowercase(Locale.US)
            if (ctype.contains("text/html")) {
                throw IllegalStateException("Official PDF is not hosted on NCERT for this chapter yet — please use Offline A4 Notes.")
            }
            BufferedInputStream(conn.inputStream).use { input ->
                FileOutputStream(tmpFile).use { output ->
                    val buf = ByteArray(16 * 1024)
                    var read: Int
                    var total = 0L
                    var checkedHeader = false
                    while (input.read(buf).also { read = it } != -1) {
                        if (!checkedHeader && read > 0) {
                            checkedHeader = true
                            val head = String(buf, 0, minOf(read, 32), Charsets.US_ASCII).trimStart()
                            if (!head.startsWith("%PDF-")) {
                                throw IllegalStateException("Official PDF is not available on server — please use Offline A4 Notes.")
                            }
                        }
                        total += read
                        require(total <= 80L * 1024L * 1024L) { "PDF exceeds 80 MB limit" }
                        output.write(buf, 0, read)
                    }
                    require(total > 1024L) { "Downloaded PDF is empty or incomplete." }
                    output.flush()
                }
            }
            if (targetFile.exists()) targetFile.delete()
            if (!tmpFile.renameTo(targetFile)) {
                tmpFile.copyTo(targetFile, overwrite = true)
                tmpFile.delete()
            }
        } finally {
            conn.disconnect()
            if (tmpFile.exists()) tmpFile.delete()
        }
    }

    private fun normalizeNoticeCategoryKey(item: JSONObject): String {
        val explicit = item.optString("categoryKey").trim().lowercase(Locale.US)
        if (explicit in setOf("exam_form", "admit_card", "sentup_practical", "model_datesheet")) {
            return explicit
        }
        val hay = (
            item.optString("category") + " " +
                item.optString("tag") + " " +
                item.optString("titleEn") + " " +
                item.optString("titleHi")
            ).lowercase(Locale.US)
        return when {
            hay.contains("admit") || hay.contains("एडमिट") || hay.contains("प्रवेश") -> "admit_card"
            hay.contains("sent-up") || hay.contains("sentup") || hay.contains("सेंट-अप") ||
                hay.contains("practical") || hay.contains("प्रैक्टिकल") || hay.contains("प्रायोगिक") -> "sentup_practical"
            hay.contains("model") || hay.contains("मॉडल") || hay.contains("timetable") ||
                hay.contains("date sheet") || hay.contains("datesheet") || hay.contains("कार्यक्रम") -> "model_datesheet"
            else -> "exam_form"
        }
    }

    private fun isOfficialBsebDomain(rawUrl: String): Boolean {
        val clean = rawUrl.trim()
        if (clean.isBlank()) return true
        return runCatching {
            val uri = Uri.parse(clean)
            val scheme = uri.scheme?.lowercase(Locale.US).orEmpty()
            val host = uri.host?.lowercase(Locale.US).orEmpty()
            scheme == "https" && (
                host == "biharboardonline.bihar.gov.in" ||
                    host == "seniorsecondary.biharboardonline.com" ||
                    host == "secondary.biharboardonline.com" ||
                    host == "biharboardonline.com" ||
                    host.endsWith(".biharboardonline.com") ||
                    host.endsWith(".bihar.gov.in")
                )
        }.getOrDefault(false)
    }

    private fun filterSep2026OnwardNotices(rawJson: String): JSONArray {
        val out = JSONArray()
        val parsed = runCatching {
            val trimmed = rawJson.trim()
            if (trimmed.startsWith("[")) JSONArray(trimmed)
            else JSONObject(trimmed).optJSONArray("notices") ?: JSONArray()
        }.getOrNull() ?: return out

        val relevanceTokens = listOf(
            "2027", "2025–27", "2025-27", "inter", "intermediate", "class 12", "इंटर", "कक्षा 12",
            "sent-up", "सेंट-अप", "admit", "एडमिट", "model", "मॉडल", "practical", "प्रैक्टिकल",
            "registration", "पंजीयन", "परीक्षा फॉर्म", "timetable", "date sheet"
        )
        val spamTokens = listOf("rumor", "unofficial", "leaked", "viral paper", "clickbait", "2024 result", "2025 result")

        val list = ArrayList<JSONObject>()
        val seenIds = HashSet<String>()
        val seenCirculars = HashSet<String>()
        val seenTitles = HashSet<String>()

        for (i in 0 until parsed.length()) {
            val obj = parsed.optJSONObject(i) ?: continue
            val dt = obj.optString("issuedDate").ifBlank { obj.optString("date") }.trim().take(10)
            if (dt.length < 10 || dt < "2026-09-01") continue
            val url = obj.optString("url").ifBlank { "https://biharboardonline.bihar.gov.in/" }
            if (!isOfficialBsebDomain(url)) continue
            val titleEn = obj.optString("titleEn").trim()
            val titleHi = obj.optString("titleHi").trim()
            if (titleEn.isBlank() && titleHi.isBlank()) continue
            val combined = "$titleEn $titleHi ${obj.optString("summaryEn")} ${obj.optString("summaryHi")} ${obj.optString("category")}".lowercase(Locale.US)
            if (spamTokens.any { combined.contains(it) }) continue
            if (relevanceTokens.none { combined.contains(it) }) continue

            val idKey = obj.optString("id").trim().lowercase(Locale.US)
            val circKey = obj.optString("circularNo").trim().lowercase(Locale.US)
            val titleKey = titleEn.ifBlank { titleHi }.lowercase(Locale.US).replace(Regex("\\s+"), " ").take(76)
            if ((idKey.isNotBlank() && idKey in seenIds) ||
                (circKey.isNotBlank() && circKey in seenCirculars) ||
                (titleKey.isNotBlank() && titleKey in seenTitles)
            ) {
                continue
            }
            if (idKey.isNotBlank()) seenIds.add(idKey)
            if (circKey.isNotBlank()) seenCirculars.add(circKey)
            if (titleKey.isNotBlank()) seenTitles.add(titleKey)

            val copy = JSONObject(obj.toString())
            copy.put("issuedDate", dt)
            copy.put("categoryKey", normalizeNoticeCategoryKey(copy))
            if (copy.optString("officialSource").isBlank()) {
                copy.put("officialSource", Uri.parse(url).host ?: "biharboardonline.bihar.gov.in")
            }
            list.add(copy)
        }
        list.sortByDescending { it.optString("issuedDate").ifBlank { it.optString("date") } }
        list.forEach { out.put(it) }
        return out
    }

    private fun maybePostNewNoticeNotification(notices: JSONArray) {
        if (notices.length() == 0) return
        val prefs = getSharedPreferences("bseb_notices_prefs", Context.MODE_PRIVATE)
        val notifiedSet = HashSet(prefs.getStringSet("notified_ids", emptySet()) ?: emptySet())
        val firstSeedDone = prefs.getBoolean("notified_seed_done", false)

        if (!firstSeedDone) {
            for (i in 0 until notices.length()) {
                val id = notices.optJSONObject(i)?.optString("id").orEmpty()
                if (id.isNotBlank()) notifiedSet.add(id)
            }
            prefs.edit()
                .putStringSet("notified_ids", notifiedSet)
                .putBoolean("notified_seed_done", true)
                .apply()
            return
        }

        var newestUnnotified: JSONObject? = null
        for (i in 0 until notices.length()) {
            val item = notices.optJSONObject(i) ?: continue
            val id = item.optString("id").orEmpty()
            if (id.isNotBlank() && id !in notifiedSet) {
                if (newestUnnotified == null) newestUnnotified = item
                notifiedSet.add(id)
            }
        }
        if (newestUnnotified == null) return
        prefs.edit().putStringSet("notified_ids", notifiedSet).apply()

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            return
        }

        runCatching {
            val channelId = "bseb_2027_official_notices"
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                val channel = NotificationChannel(
                    channelId,
                    "Official BSEB 2027 Notices",
                    NotificationManager.IMPORTANCE_DEFAULT
                ).apply {
                    description = "Verified Bihar Board Class 12 (2027 Exam) official circulars"
                }
                nm.createNotificationChannel(channel)
            }
            val openIntent = Intent(this, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
                putExtra("open_notices_drawer", true)
            }
            val pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT or
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0
            val pendingIntent = PendingIntent.getActivity(this, 2027, openIntent, pendingFlags)

            val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
            val title = if (isEn) {
                "BSEB 2027 Official Notice (${newestUnnotified.optString("circularNo")})"
            } else {
                "आधिकारिक BSEB 2027 सूचना (${newestUnnotified.optString("circularNo")})"
            }
            val bodyText = if (isEn) {
                newestUnnotified.optString("titleEn").ifBlank { newestUnnotified.optString("titleHi") }
            } else {
                newestUnnotified.optString("titleHi").ifBlank { newestUnnotified.optString("titleEn") }
            }

            val notification = NotificationCompat.Builder(this, channelId)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(title)
                .setContentText(bodyText)
                .setStyle(NotificationCompat.BigTextStyle().bigText(bodyText))
                .setPriority(NotificationCompat.PRIORITY_DEFAULT)
                .setAutoCancel(true)
                .setContentIntent(pendingIntent)
                .build()

            NotificationManagerCompat.from(this).notify(20271, notification)
        }
    }

    private fun updateNoticeBadgeFromPrefs(arr: JSONArray) {
        val readIds = getSharedPreferences("bseb_notices_prefs", Context.MODE_PRIVATE)
            .getStringSet("read_ids", emptySet()) ?: emptySet()
        var unread = 0
        for (i in 0 until arr.length()) {
            val id = arr.optJSONObject(i)?.optString("id").orEmpty()
            if (id.isNotBlank() && id !in readIds) unread++
        }
        if (unread > 0) {
            binding.tvNoticeBadge.text = if (unread > 9) "9+" else unread.toString()
            binding.tvNoticeBadge.visibility = View.VISIBLE
        } else {
            binding.tvNoticeBadge.visibility = View.GONE
        }
    }

    private fun refreshOfficialNoticesBadgeAsync() {
        lifecycleScope.launch(Dispatchers.IO) {
            val raw = fetchOrFallbackBsebNoticesJson()
            val arr = filterSep2026OnwardNotices(raw)
            cachedNoticesJson = arr
            maybePostNewNoticeNotification(arr)
            withContext(Dispatchers.Main) {
                if (isFinishing || isDestroyed) return@withContext
                updateNoticeBadgeFromPrefs(arr)
            }
        }
    }

    private fun resolveNoticeDrawerPalette(): IntArray {
        val mode = AppPreferences.getThemeMode(this)
        val sysDark = (resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES
        val effective = if (mode == AppThemeMode.SYSTEM) {
            if (sysDark) AppThemeMode.AMOLED_DARK else AppThemeMode.LIGHT
        } else {
            mode
        }
        val customHex = AppPreferences.getCustomAccentHex(this)
        val customColor = runCatching {
            if (customHex.matches(Regex("^#[0-9A-Fa-f]{6}$"))) Color.parseColor(customHex) else null
        }.getOrNull()

        // Returns [panelBg, cardBg, unreadBg, primaryInk, secondaryInk, accentInk, borderCol]
        return when (effective) {
            AppThemeMode.AMOLED_DARK, AppThemeMode.CYBER -> intArrayOf(
                Color.parseColor("#09090B"),
                Color.parseColor("#111318"),
                Color.parseColor("#181B22"),
                Color.parseColor("#F8FAFC"),
                Color.parseColor("#94A3B8"),
                customColor ?: Color.parseColor("#2563EB"),
                Color.parseColor("#1E2430")
            )
            AppThemeMode.MIDNIGHT -> intArrayOf(
                Color.parseColor("#0B1120"),
                Color.parseColor("#131C31"),
                Color.parseColor("#1B2742"),
                Color.parseColor("#F8FAFC"),
                Color.parseColor("#94A3B8"),
                customColor ?: Color.parseColor("#3B82F6"),
                Color.parseColor("#1E293B")
            )
            AppThemeMode.SEPIA -> intArrayOf(
                Color.parseColor("#F4ECD8"),
                Color.parseColor("#FBF6EA"),
                Color.parseColor("#EBE0C7"),
                Color.parseColor("#3B2F2F"),
                Color.parseColor("#6B5748"),
                customColor ?: Color.parseColor("#1D4ED8"),
                Color.parseColor("#DFD1B4")
            )
            AppThemeMode.EDITORIAL -> intArrayOf(
                Color.parseColor("#FAF8F5"),
                Color.parseColor("#FFFFFF"),
                Color.parseColor("#F3EFE8"),
                Color.parseColor("#1C1917"),
                Color.parseColor("#57534E"),
                customColor ?: Color.parseColor("#2563EB"),
                Color.parseColor("#E7E5E4")
            )
            else -> intArrayOf(
                Color.parseColor("#F8FAFC"),
                Color.parseColor("#FFFFFF"),
                Color.parseColor("#EFF6FF"),
                Color.parseColor("#0F172A"),
                Color.parseColor("#475569"),
                customColor ?: Color.parseColor("#2563EB"),
                Color.parseColor("#E2E8F0")
            )
        }
    }

    private fun showOfficialBsebNoticesDrawer() {
        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        val pal = resolveNoticeDrawerPalette()
        val panelBg = pal[0]
        val cardBg = pal[1]
        val unreadBg = pal[2]
        val primaryInk = pal[3]
        val secondaryInk = pal[4]
        val accentInk = pal[5]
        val borderCol = pal[6]
        val accentBtnText = if (
            (Color.red(accentInk) * 0.299 + Color.green(accentInk) * 0.587 + Color.blue(accentInk) * 0.114) > 165
        ) Color.parseColor("#0F172A") else Color.WHITE
        val dp = resources.displayMetrics.density
        val prefs = getSharedPreferences("bseb_notices_prefs", Context.MODE_PRIVATE)

        val dialog = BottomSheetDialog(this)
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(panelBg)
            val p = (14 * dp).roundToInt()
            setPadding(p, p, p, p)
        }

        val header = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        val titleCol = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }
        val tvDrawerTitle = TextView(this).apply {
            text = if (isEn) "🔔 Notifications & Updates" else "🔔 सूचनाएँ व अपडेट्स"
            setTextColor(primaryInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 15.5f)
            setTypeface(null, Typeface.BOLD)
        }
        val tvDrawerSub = TextView(this).apply {
            text = if (isEn) "BSEB 2027 Official Circulars & System Releases" else "BSEB 2027 आधिकारिक परिपत्र व सिस्टम अपडेट्स"
            setTextColor(secondaryInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f)
        }
        titleCol.addView(tvDrawerTitle)
        titleCol.addView(tvDrawerSub)
        header.addView(titleCol)

        val btnMarkAll = MaterialButton(this, null, android.R.attr.borderlessButtonStyle).apply {
            text = if (isEn) "✓ Mark Read" else "✓ सब पढ़ा"
            setTextColor(accentInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            minWidth = 0
            minimumWidth = 0
            setPadding((6 * dp).roundToInt(), 0, (6 * dp).roundToInt(), 0)
        }
        header.addView(btnMarkAll)

        val btnRefresh = MaterialButton(this, null, android.R.attr.borderlessButtonStyle).apply {
            text = "🔄"
            setTextColor(primaryInk)
            minWidth = 0
            minimumWidth = 0
            setPadding((6 * dp).roundToInt(), 0, (6 * dp).roundToInt(), 0)
        }
        header.addView(btnRefresh)

        header.addView(MaterialButton(this, null, android.R.attr.borderlessButtonStyle).apply {
            text = "✕"
            setTextColor(secondaryInk)
            minWidth = 0
            minimumWidth = 0
            setPadding((6 * dp).roundToInt(), 0, (4 * dp).roundToInt(), 0)
            setOnClickListener { dialog.dismiss() }
        })
        root.addView(header)

        // Two Clean Top Tabs: BSEB Board Notices | System & Feature Updates
        var activeNotifTab = "notices"
        val topTabsRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding((4 * dp).roundToInt(), (4 * dp).roundToInt(), (4 * dp).roundToInt(), (4 * dp).roundToInt())
            background = GradientDrawable().apply {
                cornerRadius = 11 * dp
                setColor(cardBg)
                setStroke((1 * dp).roundToInt().coerceAtLeast(1), borderCol)
            }
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = (8 * dp).roundToInt() }
        }
        val btnTabNotices = MaterialButton(this).apply {
            text = if (isEn) "📋 BSEB Board Notices" else "📋 BSEB बोर्ड सूचनाएँ"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            isAllCaps = false
            cornerRadius = (8 * dp).roundToInt()
            insetTop = 0
            insetBottom = 0
            minHeight = (36 * dp).roundToInt()
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply {
                marginEnd = (4 * dp).roundToInt()
            }
        }
        val btnTabSystem = MaterialButton(this).apply {
            text = if (isEn) "🚀 System & Updates" else "🚀 सिस्टम व अपडेट्स"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            isAllCaps = false
            cornerRadius = (8 * dp).roundToInt()
            insetTop = 0
            insetBottom = 0
            minHeight = (36 * dp).roundToInt()
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }
        topTabsRow.addView(btnTabNotices)
        topTabsRow.addView(btnTabSystem)
        root.addView(topTabsRow)

        // Category Filter Bar (visible on BSEB Board Notices tab)
        val categories = listOf(
            "all" to if (isEn) "All Notices" else "सभी सूचनाएँ",
            "exam_form" to if (isEn) "Exam Form & Registration" else "परीक्षा फॉर्म व पंजीयन",
            "admit_card" to if (isEn) "Dummy / Admit Card" else "डमी / एडमिट कार्ड",
            "sentup_practical" to if (isEn) "Sent-Up & Practical" else "सेंट-अप व प्रैक्टिकल",
            "model_datesheet" to if (isEn) "Model Paper & Date Sheet" else "मॉडल पेपर व डेट शीट"
        )
        var selectedCat = "all"
        var latestArr = cachedNoticesJson ?: JSONArray()

        val filterScroll = HorizontalScrollView(this).apply {
            isHorizontalScrollBarEnabled = false
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = (8 * dp).roundToInt() }
        }
        val filterRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
        }
        filterScroll.addView(filterRow)
        root.addView(filterScroll)

        val scroll = ScrollView(this).apply {
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                (410 * dp).roundToInt()
            ).apply { topMargin = (8 * dp).roundToInt() }
        }
        val listLayout = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        scroll.addView(listLayout)
        root.addView(scroll)

        fun styleNotifTopTabs() {
            val noticesOn = activeNotifTab == "notices"
            btnTabNotices.backgroundTintList = ColorStateList.valueOf(if (noticesOn) accentInk else Color.TRANSPARENT)
            btnTabNotices.setTextColor(if (noticesOn) accentBtnText else secondaryInk)
            btnTabSystem.backgroundTintList = ColorStateList.valueOf(if (!noticesOn) accentInk else Color.TRANSPARENT)
            btnTabSystem.setTextColor(if (!noticesOn) accentBtnText else secondaryInk)
            filterScroll.visibility = if (noticesOn) View.VISIBLE else View.GONE
            btnMarkAll.visibility = if (noticesOn) View.VISIBLE else View.GONE
            btnRefresh.visibility = if (noticesOn) View.VISIBLE else View.GONE
        }

        fun renderSystemUpdatesTab() {
            listLayout.removeAllViews()
            val appVer = InstalledAppVersion.versionName(this@MainActivity)
            val otaVer = OtaBundleManager.getInstalledBundleVersion(this@MainActivity)

            val verCard = MaterialCardView(this@MainActivity).apply {
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply { bottomMargin = (10 * dp).roundToInt() }
                radius = 12 * dp
                cardElevation = 0f
                strokeWidth = (1 * dp).roundToInt()
                strokeColor = accentInk
                setCardBackgroundColor(unreadBg)
            }
            val verBody = LinearLayout(this@MainActivity).apply {
                orientation = LinearLayout.VERTICAL
                val p = (12 * dp).roundToInt()
                setPadding(p, p, p, p)
            }
            verBody.addView(TextView(this@MainActivity).apply {
                text = if (isEn) "🚀 Installed Version & Live OTA Status" else "🚀 इंस्टॉल वर्ज़न व लाइव OTA स्थिति"
                setTextColor(accentInk)
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
                setTypeface(null, Typeface.BOLD)
            })
            verBody.addView(TextView(this@MainActivity).apply {
                text = "App APK: v$appVer  ·  OTA: $otaVer"
                setTextColor(primaryInk)
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
                setTypeface(null, Typeface.BOLD)
                setPadding(0, (4 * dp).roundToInt(), 0, (4 * dp).roundToInt())
            })
            val tvOtaMsg = TextView(this@MainActivity).apply {
                text = if (isEn) "Tap below to check GitHub ota_manifest.json and apply silent content & UI updates."
                else "नए नोट्स, मॉडल पेपर और UI अपडेट तुरंत पाने के लिए नीचे बटन दबाएँ।"
                setTextColor(secondaryInk)
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.8f)
            }
            verBody.addView(tvOtaMsg)

            val otaProgress = ProgressBar(this@MainActivity, null, android.R.attr.progressBarStyleHorizontal).apply {
                max = 100
                visibility = View.GONE
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    (7 * dp).roundToInt()
                ).apply { topMargin = (8 * dp).roundToInt() }
            }
            verBody.addView(otaProgress)

            val btnCheckOta = MaterialButton(this@MainActivity).apply {
                text = if (isEn) "🔄 Check & Apply OTA Update" else "🔄 OTA अपडेट जाँचें व लागू करें"
                isAllCaps = false
                cornerRadius = (10 * dp).roundToInt()
                backgroundTintList = ColorStateList.valueOf(accentInk)
                setTextColor(accentBtnText)
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply { topMargin = (10 * dp).roundToInt() }
            }
            btnCheckOta.setOnClickListener {
                btnCheckOta.isEnabled = false
                btnCheckOta.text = if (isEn) "⏳ Checking ota_manifest.json..." else "⏳ OTA अपडेट जाँच हो रही..."
                otaProgress.visibility = View.VISIBLE
                otaProgress.isIndeterminate = true
                lifecycleScope.launch(Dispatchers.IO) {
                    val res = OtaBundleManager.checkAndSyncOtaBundle(this@MainActivity) { done, total, label ->
                        runOnUiThread {
                            if (!isFinishing && !isDestroyed) {
                                otaProgress.isIndeterminate = false
                                otaProgress.progress = if (total > 0) ((done * 100) / total).coerceIn(5, 100) else 25
                                tvOtaMsg.text = label
                            }
                        }
                    }
                    withContext(Dispatchers.Main) {
                        if (isFinishing || isDestroyed) return@withContext
                        btnCheckOta.isEnabled = true
                        btnCheckOta.text = if (isEn) "🔄 Check & Apply OTA Update" else "🔄 OTA अपडेट जाँचें व लागू करें"
                        otaProgress.isIndeterminate = false
                        otaProgress.progress = if (res.status == OtaSyncResult.Status.FAILED) 0 else 100
                        tvOtaMsg.text = res.message
                        if (res.status == OtaSyncResult.Status.UPDATED) {
                            reloadAllPortalsAfterOtaUpdate(res.bundleVersion, res.message)
                        } else {
                            Toast.makeText(this@MainActivity, res.message, Toast.LENGTH_SHORT).show()
                        }
                    }
                }
            }
            verBody.addView(btnCheckOta)
            verCard.addView(verBody)
            listLayout.addView(verCard)

            val releases = listOf(
                Triple(
                    if (isEn) "v2027.5 · Student Profile, Focus Shield & Countdown Widget" else "v2027.5 · प्रोफ़ाइल, फोकस शील्ड और होम स्क्रीन विजेट",
                    "New Release",
                    listOf(
                        if (isEn) "👤 Dedicated Student Profile section with Target Board Score, Avatar, Lifetime Badges & Streak summary" else "👤 अलग विद्यार्थी प्रोफ़ाइल सेक्शन: लक्ष्य बोर्ड स्कोर, अवतार, बैज व स्ट्रीक",
                        if (isEn) "⚡ Ultra-Fast Lite On-Device AI Model (~180 MB) + Standard (~350 MB) downloader right inside Setup Wizard" else "⚡ सेटअप विज़ार्ड में अल्ट्रा-फ़ास्ट लाइट AI मॉडल (~180 MB) और स्टैंडर्ड (~350 MB) डाउनलोडर",
                        if (isEn) "📌 Native Android Home Screen BSEB 2027 Exam Countdown Widget with live Days/Hours/Mins & 3-Step Target" else "📌 Android होम स्क्रीन BSEB 2027 काउंटडाउन विजेट (दिन/घंटे/मिनट व 3-स्टेप लक्ष्य)",
                        if (isEn) "🛡️ Focus Shield: Instagram Reels & YouTube Shorts Blocker + 1-Tap Quick Settings Control Panel Tile" else "🛡️ फोकस शील्ड: Instagram Reels व YouTube Shorts ब्लॉकर + क्विक सेटिंग्स टाइल"
                    )
                ),
                Triple(
                    if (isEn) "v2027.4 · Interactive NCERT Diagram Lab & Smart Test Builder" else "v2027.4 · इंटरैक्टिव NCERT डायग्राम लैब व स्मार्ट टेस्ट बिल्डर",
                    "Installed",
                    listOf(
                        if (isEn) "🧬 3-Mode NCERT Diagram Lab (Explore Parts, Match Labels & Diagram Quiz) with instant color feedback" else "🧬 3-मोड NCERT डायग्राम लैब (भाग खोजें, मिलान व डायग्राम क्विज़)",
                        if (isEn) "🎯 Decluttered Tests Hub with Smart Presets, 4-Layer Difficulty Blend & Unseen Question Counter" else "🎯 स्मार्ट टेस्ट बिल्डर, 4-स्तरीय कठिनाई ब्लेंड और नए प्रश्नों की गिनती"
                    )
                )
            )
            releases.forEach { (title, tag, notes) ->
                val relCard = MaterialCardView(this@MainActivity).apply {
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply { bottomMargin = (8 * dp).roundToInt() }
                    radius = 12 * dp
                    cardElevation = 0f
                    strokeWidth = (1 * dp).roundToInt()
                    strokeColor = borderCol
                    setCardBackgroundColor(cardBg)
                }
                val relBody = LinearLayout(this@MainActivity).apply {
                    orientation = LinearLayout.VERTICAL
                    val p = (12 * dp).roundToInt()
                    setPadding(p, p, p, p)
                }
                relBody.addView(TextView(this@MainActivity).apply {
                    text = "$tag · $title"
                    setTextColor(primaryInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
                    setTypeface(null, Typeface.BOLD)
                })
                notes.forEach { bullet ->
                    relBody.addView(TextView(this@MainActivity).apply {
                        text = "• $bullet"
                        setTextColor(secondaryInk)
                        setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.8f)
                        setPadding(0, (4 * dp).roundToInt(), 0, 0)
                    })
                }
                relCard.addView(relBody)
                listLayout.addView(relCard)
            }
        }

        fun renderList() {
            val readIds = HashSet(prefs.getStringSet("read_ids", emptySet()) ?: emptySet())
            filterRow.removeAllViews()
            categories.forEach { (catKey, catLabel) ->
                var cnt = 0
                for (i in 0 until latestArr.length()) {
                    val item = latestArr.optJSONObject(i) ?: continue
                    if (catKey == "all" || normalizeNoticeCategoryKey(item) == catKey) cnt++
                }
                val active = selectedCat == catKey
                val btn = MaterialButton(this@MainActivity).apply {
                    text = "$catLabel ($cnt)"
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f)
                    isAllCaps = false
                    cornerRadius = (8 * dp).roundToInt()
                    strokeWidth = (1 * dp).roundToInt()
                    strokeColor = ColorStateList.valueOf(if (active) accentInk else borderCol)
                    backgroundTintList = ColorStateList.valueOf(if (active) accentInk else cardBg)
                    setTextColor(if (active) accentBtnText else secondaryInk)
                    minHeight = (34 * dp).roundToInt()
                    insetTop = 0
                    insetBottom = 0
                    setPadding((10 * dp).roundToInt(), (4 * dp).roundToInt(), (10 * dp).roundToInt(), (4 * dp).roundToInt())
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.WRAP_CONTENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply { marginEnd = (6 * dp).roundToInt() }
                    setOnClickListener {
                        selectedCat = catKey
                        renderList()
                    }
                }
                filterRow.addView(btn)
            }

            listLayout.removeAllViews()
            var shown = 0
            for (i in 0 until latestArr.length()) {
                val item = latestArr.optJSONObject(i) ?: continue
                if (selectedCat != "all" && normalizeNoticeCategoryKey(item) != selectedCat) continue
                shown++
                val noticeId = item.optString("id")
                val isUnread = noticeId.isNotBlank() && noticeId !in readIds

                val card = MaterialCardView(this@MainActivity).apply {
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply { bottomMargin = (8 * dp).roundToInt() }
                    radius = 12 * dp
                    cardElevation = 0f
                    strokeWidth = (1 * dp).roundToInt()
                    strokeColor = if (isUnread) accentInk else borderCol
                    setCardBackgroundColor(if (isUnread) unreadBg else cardBg)
                    setOnClickListener {
                        if (noticeId.isNotBlank() && noticeId !in readIds) {
                            readIds.add(noticeId)
                            prefs.edit().putStringSet("read_ids", readIds).apply()
                            updateNoticeBadgeFromPrefs(latestArr)
                            renderList()
                        }
                    }
                }
                val body = LinearLayout(this@MainActivity).apply {
                    orientation = LinearLayout.VERTICAL
                    val pad = (12 * dp).roundToInt()
                    setPadding(pad, pad, pad, pad)
                }
                val dt = item.optString("issuedDate").ifBlank { item.optString("date") }
                val refNo = item.optString("circularNo")
                val cat = item.optString("category").ifBlank { item.optString("tag") }
                body.addView(TextView(this@MainActivity).apply {
                    val parts = mutableListOf(refNo, cat, dt)
                    if (isUnread) parts.add(if (isEn) "NEW" else "नया")
                    text = parts.filter { it.isNotBlank() }.joinToString(" · ")
                    setTextColor(accentInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 10.5f)
                    setTypeface(null, Typeface.BOLD)
                })
                body.addView(TextView(this@MainActivity).apply {
                    text = if (isEn) item.optString("titleEn").ifBlank { item.optString("titleHi") }
                    else item.optString("titleHi").ifBlank { item.optString("titleEn") }
                    setTextColor(primaryInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
                    setTypeface(null, Typeface.BOLD)
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply { topMargin = (4 * dp).roundToInt() }
                })
                val summary = if (isEn) item.optString("summaryEn") else item.optString("summaryHi")
                if (summary.isNotBlank()) {
                    body.addView(TextView(this@MainActivity).apply {
                        text = summary
                        setTextColor(secondaryInk)
                        setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
                        layoutParams = LinearLayout.LayoutParams(
                            LinearLayout.LayoutParams.MATCH_PARENT,
                            LinearLayout.LayoutParams.WRAP_CONTENT
                        ).apply { topMargin = (4 * dp).roundToInt() }
                    })
                }
                val targetUrl = item.optString("pdfUrl").ifBlank { item.optString("url") }
                    .ifBlank { "https://biharboardonline.bihar.gov.in/" }
                val sourceHost = item.optString("officialSource").ifBlank { "biharboardonline.bihar.gov.in" }
                val footRow = LinearLayout(this@MainActivity).apply {
                    orientation = LinearLayout.HORIZONTAL
                    gravity = Gravity.CENTER_VERTICAL
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply { topMargin = (8 * dp).roundToInt() }
                }
                footRow.addView(TextView(this@MainActivity).apply {
                    text = sourceHost
                    setTextColor(secondaryInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 10.5f)
                    layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
                })
                footRow.addView(MaterialButton(this@MainActivity).apply {
                    text = if (isEn) "🔗 Official Portal / PDF" else "🔗 आधिकारिक पोर्टल / PDF"
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f)
                    isAllCaps = false
                    cornerRadius = (8 * dp).roundToInt()
                    strokeWidth = (1 * dp).roundToInt()
                    strokeColor = ColorStateList.valueOf(borderCol)
                    backgroundTintList = ColorStateList.valueOf(panelBg)
                    setTextColor(primaryInk)
                    minHeight = (32 * dp).roundToInt()
                    insetTop = 0
                    insetBottom = 0
                    setPadding((10 * dp).roundToInt(), (3 * dp).roundToInt(), (10 * dp).roundToInt(), (3 * dp).roundToInt())
                    setOnClickListener {
                        if (noticeId.isNotBlank()) {
                            readIds.add(noticeId)
                            prefs.edit().putStringSet("read_ids", readIds).apply()
                            updateNoticeBadgeFromPrefs(latestArr)
                        }
                        runCatching {
                            val safeTarget = if (isOfficialBsebDomain(targetUrl)) targetUrl else "https://biharboardonline.bihar.gov.in/"
                            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(safeTarget)))
                        }.onFailure {
                            Toast.makeText(this@MainActivity, targetUrl, Toast.LENGTH_SHORT).show()
                        }
                    }
                })
                body.addView(footRow)
                card.addView(body)
                listLayout.addView(card)
            }
            if (shown == 0) {
                listLayout.addView(TextView(this@MainActivity).apply {
                    text = if (isEn) "No official BSEB 2027 circulars in this category yet." else "इस श्रेणी में अभी कोई आधिकारिक BSEB 2027 परिपत्र नहीं है।"
                    setTextColor(secondaryInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f)
                    setPadding((8 * dp).roundToInt(), (16 * dp).roundToInt(), (8 * dp).roundToInt(), (16 * dp).roundToInt())
                })
            }
        }

        fun syncNow() {
            btnRefresh.isEnabled = false
            btnRefresh.text = "⏳"
            lifecycleScope.launch(Dispatchers.IO) {
                val raw = fetchOrFallbackBsebNoticesJson()
                val arr = filterSep2026OnwardNotices(raw)
                cachedNoticesJson = arr
                maybePostNewNoticeNotification(arr)
                withContext(Dispatchers.Main) {
                    if (isFinishing || isDestroyed) return@withContext
                    latestArr = arr
                    btnRefresh.isEnabled = true
                    btnRefresh.text = "🔄"
                    updateNoticeBadgeFromPrefs(arr)
                    renderList()
                }
            }
        }

        btnTabNotices.setOnClickListener {
            activeNotifTab = "notices"
            styleNotifTopTabs()
            renderList()
        }
        btnTabSystem.setOnClickListener {
            activeNotifTab = "system"
            styleNotifTopTabs()
            renderSystemUpdatesTab()
        }
        btnMarkAll.setOnClickListener {
            val readIds = HashSet(prefs.getStringSet("read_ids", emptySet()) ?: emptySet())
            for (i in 0 until latestArr.length()) {
                val id = latestArr.optJSONObject(i)?.optString("id").orEmpty()
                if (id.isNotBlank()) readIds.add(id)
            }
            prefs.edit().putStringSet("read_ids", readIds).apply()
            updateNoticeBadgeFromPrefs(latestArr)
            renderList()
        }
        btnRefresh.setOnClickListener { syncNow() }

        dialog.setContentView(root)
        styleNotifTopTabs()
        renderList()
        dialog.show()
        syncNow()
    }

    /**
     * Dedicated Native Student Profile View (separated from Settings):
     * Edit Name, Target Board Score (90%+), Study Medium, Active Subjects, Daily Goal,
     * inspect Lifetime Study Badges & Streak, and pin the BSEB 2027 Home Screen Countdown Widget.
     */
    private fun showStudentProfileDialog() {
        if (isFinishing || isDestroyed) return
        val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
        val pal = resolveNoticeDrawerPalette()
        val panelBg = pal[0]
        val cardBg = pal[1]
        val unreadBg = pal[2]
        val primaryInk = pal[3]
        val secondaryInk = pal[4]
        val accentInk = pal[5]
        val borderCol = pal[6]
        val accentBtnText = if (
            (Color.red(accentInk) * 0.299 + Color.green(accentInk) * 0.587 + Color.blue(accentInk) * 0.114) > 165
        ) Color.parseColor("#0F172A") else Color.WHITE
        val dp = resources.displayMetrics.density

        val dialog = BottomSheetDialog(this)
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(panelBg)
            val p = (16 * dp).roundToInt()
            setPadding(p, p, p, (22 * dp).roundToInt())
        }

        val topRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        topRow.addView(TextView(this).apply {
            text = if (isEn) "👤 Student Profile" else "👤 विद्यार्थी प्रोफ़ाइल"
            setTextColor(primaryInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 17f)
            setTypeface(null, Typeface.BOLD)
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        })
        topRow.addView(MaterialButton(this, null, android.R.attr.borderlessButtonStyle).apply {
            text = "✕"
            setTextColor(secondaryInk)
            minWidth = 0
            minimumWidth = 0
            setOnClickListener { dialog.dismiss() }
        })
        root.addView(topRow)

        val scroll = ScrollView(this).apply {
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                (470 * dp).roundToInt()
            ).apply { topMargin = (10 * dp).roundToInt() }
        }
        val body = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        scroll.addView(body)
        root.addView(scroll)

        // Editable Student Name
        body.addView(TextView(this).apply {
            text = if (isEn) "Student Name" else "विद्यार्थी का नाम"
            setTextColor(secondaryInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            setTypeface(null, Typeface.BOLD)
        })
        val etName = EditText(this).apply {
            setText(AppPreferences.getStudentName(this@MainActivity))
            hint = "Tanveer"
            setTextColor(primaryInk)
            setHintTextColor(secondaryInk)
            background = GradientDrawable().apply {
                cornerRadius = 10 * dp
                setColor(cardBg)
                setStroke((1 * dp).roundToInt().coerceAtLeast(1), borderCol)
            }
            setPadding((12 * dp).roundToInt(), (10 * dp).roundToInt(), (12 * dp).roundToInt(), (10 * dp).roundToInt())
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                topMargin = (4 * dp).roundToInt()
                bottomMargin = (12 * dp).roundToInt()
            }
        }
        body.addView(etName)

        // Target Board Score (75% / 85% / 90%+ / 95%+)
        var selectedTargetScore = AppPreferences.getTargetBoardScore(this)
        body.addView(TextView(this).apply {
            text = if (isEn) "Target BSEB 2027 Board Score" else "लक्ष्य BSEB 2027 बोर्ड स्कोर"
            setTextColor(secondaryInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            setTypeface(null, Typeface.BOLD)
        })
        val scoreRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                topMargin = (5 * dp).roundToInt()
                bottomMargin = (12 * dp).roundToInt()
            }
        }
        val scoreBtns = mutableListOf<Pair<Int, MaterialButton>>()
        fun styleScoreBtns() {
            scoreBtns.forEach { (sc, btn) ->
                val active = sc == selectedTargetScore
                btn.backgroundTintList = ColorStateList.valueOf(if (active) accentInk else cardBg)
                btn.setTextColor(if (active) accentBtnText else primaryInk)
                btn.strokeColor = ColorStateList.valueOf(if (active) accentInk else borderCol)
            }
        }
        listOf(75, 85, 90, 95).forEach { sc ->
            val b = MaterialButton(this).apply {
                text = "${sc}%+"
                isAllCaps = false
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
                cornerRadius = (9 * dp).roundToInt()
                strokeWidth = (1 * dp).roundToInt()
                insetTop = 0
                insetBottom = 0
                minHeight = (38 * dp).roundToInt()
                layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply {
                    marginEnd = if (sc != 95) (5 * dp).roundToInt() else 0
                }
                setOnClickListener {
                    selectedTargetScore = sc
                    styleScoreBtns()
                }
            }
            scoreBtns.add(sc to b)
            scoreRow.addView(b)
        }
        styleScoreBtns()
        body.addView(scoreRow)

        // Study Medium Selector
        var selectedMedium = AppPreferences.getStudyMedium(this)
        body.addView(TextView(this).apply {
            text = if (isEn) "Study Medium" else "अध्ययन माध्यम"
            setTextColor(secondaryInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            setTypeface(null, Typeface.BOLD)
        })
        val medRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                topMargin = (5 * dp).roundToInt()
                bottomMargin = (12 * dp).roundToInt()
            }
        }
        val btnMedHi = MaterialButton(this).apply {
            text = "हिंदी माध्यम"
            isAllCaps = false
            cornerRadius = (9 * dp).roundToInt()
            strokeWidth = (1 * dp).roundToInt()
            insetTop = 0
            insetBottom = 0
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply {
                marginEnd = (6 * dp).roundToInt()
            }
        }
        val btnMedEn = MaterialButton(this).apply {
            text = "English Medium"
            isAllCaps = false
            cornerRadius = (9 * dp).roundToInt()
            strokeWidth = (1 * dp).roundToInt()
            insetTop = 0
            insetBottom = 0
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }
        fun styleMedBtns() {
            val hiOn = selectedMedium == StudyMedium.HINDI
            btnMedHi.backgroundTintList = ColorStateList.valueOf(if (hiOn) accentInk else cardBg)
            btnMedHi.setTextColor(if (hiOn) accentBtnText else primaryInk)
            btnMedHi.strokeColor = ColorStateList.valueOf(if (hiOn) accentInk else borderCol)
            btnMedEn.backgroundTintList = ColorStateList.valueOf(if (!hiOn) accentInk else cardBg)
            btnMedEn.setTextColor(if (!hiOn) accentBtnText else primaryInk)
            btnMedEn.strokeColor = ColorStateList.valueOf(if (!hiOn) accentInk else borderCol)
        }
        btnMedHi.setOnClickListener { selectedMedium = StudyMedium.HINDI; styleMedBtns() }
        btnMedEn.setOnClickListener { selectedMedium = StudyMedium.ENGLISH; styleMedBtns() }
        styleMedBtns()
        medRow.addView(btnMedHi)
        medRow.addView(btnMedEn)
        body.addView(medRow)

        // Daily Study Goal (Questions / day)
        var selectedDailyGoal = AppPreferences.getDailyTargetGoal(this)
        body.addView(TextView(this).apply {
            text = if (isEn) "Daily Practice Goal (Questions / Day)" else "दैनिक अभ्यास लक्ष्य (प्रश्न / दिन)"
            setTextColor(secondaryInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            setTypeface(null, Typeface.BOLD)
        })
        val goalRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                topMargin = (5 * dp).roundToInt()
                bottomMargin = (12 * dp).roundToInt()
            }
        }
        val goalBtns = mutableListOf<Pair<Int, MaterialButton>>()
        fun styleGoalBtns() {
            goalBtns.forEach { (g, btn) ->
                val active = g == selectedDailyGoal
                btn.backgroundTintList = ColorStateList.valueOf(if (active) accentInk else cardBg)
                btn.setTextColor(if (active) accentBtnText else primaryInk)
                btn.strokeColor = ColorStateList.valueOf(if (active) accentInk else borderCol)
            }
        }
        listOf(15, 25, 40, 60).forEach { g ->
            val b = MaterialButton(this).apply {
                text = "${g}Q"
                isAllCaps = false
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
                cornerRadius = (9 * dp).roundToInt()
                strokeWidth = (1 * dp).roundToInt()
                insetTop = 0
                insetBottom = 0
                minHeight = (38 * dp).roundToInt()
                layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply {
                    marginEnd = if (g != 60) (5 * dp).roundToInt() else 0
                }
                setOnClickListener { selectedDailyGoal = g; styleGoalBtns() }
            }
            goalBtns.add(g to b)
            goalRow.addView(b)
        }
        styleGoalBtns()
        body.addView(goalRow)

        // Active Subjects multi-select checkboxes
        val selectedSubs = AppPreferences.getEnabledSubjects(this).toMutableSet()
        body.addView(TextView(this).apply {
            text = if (isEn) "Active Class 12 Subjects" else "सक्रिय कक्षा 12 विषय"
            setTextColor(secondaryInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            setTypeface(null, Typeface.BOLD)
        })
        val subBox = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding((10 * dp).roundToInt(), (6 * dp).roundToInt(), (10 * dp).roundToInt(), (6 * dp).roundToInt())
            background = GradientDrawable().apply {
                cornerRadius = 10 * dp
                setColor(cardBg)
                setStroke((1 * dp).roundToInt().coerceAtLeast(1), borderCol)
            }
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                topMargin = (5 * dp).roundToInt()
                bottomMargin = (12 * dp).roundToInt()
            }
        }
        val subjectChoices = listOf(
            "biology" to if (isEn) "Biology (जीव विज्ञान)" else "जीव विज्ञान (Biology)",
            "physics" to if (isEn) "Physics (भौतिकी)" else "भौतिकी (Physics)",
            "chemistry" to if (isEn) "Chemistry (रसायन विज्ञान)" else "रसायन विज्ञान (Chemistry)",
            "mathematics" to if (isEn) "Mathematics (गणित)" else "गणित (Mathematics)",
            "english" to if (isEn) "English (अंग्रेज़ी)" else "अंग्रेज़ी (English)",
            "hindi" to if (isEn) "Hindi (हिंदी)" else "हिंदी (Hindi)",
            "urdu" to if (isEn) "Urdu (उर्दू)" else "उर्दू (Urdu)"
        )
        subjectChoices.forEach { (sid, lbl) ->
            val cb = CheckBox(this).apply {
                text = lbl
                isChecked = sid in selectedSubs
                setTextColor(primaryInk)
                buttonTintList = ColorStateList.valueOf(accentInk)
                setOnCheckedChangeListener { _, checked ->
                    if (checked) {
                        selectedSubs.add(sid)
                    } else if (selectedSubs.size > 1) {
                        selectedSubs.remove(sid)
                    } else {
                        isChecked = true
                    }
                }
            }
            subBox.addView(cb)
        }
        body.addView(subBox)

        // Lifetime Study Badges & Streak Summary
        val analyticsObj = runCatching { JSONObject(AppPreferences.getAnalyticsJson(this).ifBlank { "{}" }) }.getOrElse { JSONObject() }
        val histLen = analyticsObj.optJSONArray("history")?.length() ?: 0
        val completedCount = runCatching { JSONObject(AppPreferences.getCompletedChaptersJson(this)).length() }.getOrDefault(0)
        val badgeCard = MaterialCardView(this).apply {
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { bottomMargin = (12 * dp).roundToInt() }
            radius = 12 * dp
            cardElevation = 0f
            strokeWidth = (1 * dp).roundToInt()
            strokeColor = borderCol
            setCardBackgroundColor(unreadBg)
        }
        val badgeBody = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            val p = (12 * dp).roundToInt()
            setPadding(p, p, p, p)
        }
        badgeBody.addView(TextView(this).apply {
            text = if (isEn) "🏆 Lifetime Study Badges & Streak" else "🏆 लाइफटाइम स्टडी बैज व स्ट्रीक"
            setTextColor(primaryInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
            setTypeface(null, Typeface.BOLD)
        })
        val badgeSummary = buildList {
            add("🔥 ${binding.btnTopBarStreak.text} Streak")
            add("📖 $completedCount ${if (isEn) "Chapters Done" else "अध्याय पूर्ण"}")
            add("📝 $histLen ${if (isEn) "Tests Taken" else "टेस्ट पूर्ण"}")
            if (completedCount >= 5) add("🏅 NCERT Finisher")
            if (histLen >= 3) add("⚡ Mock Warrior")
        }.joinToString(" · ")
        badgeBody.addView(TextView(this).apply {
            text = badgeSummary
            setTextColor(secondaryInk)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
            setPadding(0, (4 * dp).roundToInt(), 0, 0)
        })
        badgeCard.addView(badgeBody)
        body.addView(badgeCard)

        // Pin Countdown Widget to Home Screen
        val btnPinWidget = MaterialButton(this, null, com.google.android.material.R.attr.materialButtonOutlinedStyle).apply {
            text = if (isEn) "📌 Add Countdown Widget to Home Screen" else "📌 होम स्क्रीन पर काउंटडाउन विजेट जोड़ें"
            isAllCaps = false
            cornerRadius = (10 * dp).roundToInt()
            strokeColor = ColorStateList.valueOf(accentInk)
            setTextColor(accentInk)
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { bottomMargin = (10 * dp).roundToInt() }
            setOnClickListener {
                val ok = ExamCountdownWidgetProvider.requestPinWidget(this@MainActivity)
                if (ok) {
                    Toast.makeText(
                        this@MainActivity,
                        if (isEn) "📌 Confirm on your Home Screen to place the BSEB 2027 Countdown Widget!"
                        else "📌 विजेट जोड़ने के लिए अपने होम स्क्रीन पर पुष्टि करें!",
                        Toast.LENGTH_LONG
                    ).show()
                } else {
                    MaterialAlertDialogBuilder(this@MainActivity)
                        .setTitle(if (isEn) "Add Countdown Widget" else "काउंटडाउन विजेट जोड़ें")
                        .setMessage(
                            if (isEn) "Long-press an empty space on your phone Home Screen → tap 'Widgets' → search 'BSEB Saarthi' → drag 'BSEB 2027 Exam Countdown' onto your screen."
                            else "अपने फोन के होम स्क्रीन पर खाली जगह को देर तक दबाएँ → 'Widgets' चुनें → 'BSEB Saarthi' खोजें → 'BSEB 2027 Exam Countdown' को स्क्रीन पर रखें।"
                        )
                        .setPositiveButton("OK", null)
                        .show()
                }
            }
        }
        body.addView(btnPinWidget)

        // Save Profile Button
        val btnSaveProfile = MaterialButton(this).apply {
            text = if (isEn) "✓ Save Student Profile" else "✓ प्रोफ़ाइल सहेजें"
            isAllCaps = false
            cornerRadius = (10 * dp).roundToInt()
            backgroundTintList = ColorStateList.valueOf(accentInk)
            setTextColor(accentBtnText)
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
            setOnClickListener {
                val cleanName = etName.text?.toString()?.trim().orEmpty().take(36).ifBlank { "Tanveer" }
                AppPreferences.setStudentName(this@MainActivity, cleanName)
                AppPreferences.setTargetBoardScore(this@MainActivity, selectedTargetScore)
                AppPreferences.setStudyMedium(this@MainActivity, selectedMedium)
                printState = printState.copy(studyMedium = selectedMedium)
                AppPreferences.setDailyTargetGoal(this@MainActivity, selectedDailyGoal)
                AppPreferences.setEnabledSubjects(this@MainActivity, selectedSubs)
                ExamCountdownWidgetProvider.updateAllWidgets(this@MainActivity)
                applyMediumLocalizationToChrome()
                pushNativeStateToWebViews()
                dialog.dismiss()
                Toast.makeText(
                    this@MainActivity,
                    if (selectedMedium == StudyMedium.ENGLISH) "✓ Student Profile saved!" else "✓ विद्यार्थी प्रोफ़ाइल सहेजी गई!",
                    Toast.LENGTH_SHORT
                ).show()
            }
        }
        body.addView(btnSaveProfile)

        dialog.setContentView(root)
        dialog.show()
    }

    private fun fetchOrFallbackBsebNoticesJson(): String {
        val cacheFile = File(filesDir, "bseb_notices_cache.json")
        val combined = JSONArray()

        // 1. Live verified BSEB 2027 official repository feed (CORS-free native HTTPS)
        val remoteFeedUrl =
            "https://raw.githubusercontent.com/tanveer97082/Bihar-board-notes-pro/main/public/notes_data/bseb_2027_notices.json"
        val fetched = runCatching {
            val conn = openHttpsWithAllowlistRedirects(
                startUrl = remoteFeedUrl,
                connectTimeoutMs = 5000,
                readTimeoutMs = 5000,
                isAllowed = { candidate ->
                    runCatching {
                        val u = URL(candidate)
                        u.protocol.equals("https", ignoreCase = true) &&
                            u.host.lowercase(Locale.US) in setOf("raw.githubusercontent.com", "github.com", "objects.githubusercontent.com")
                    }.getOrDefault(false)
                }
            )
            try {
                if (conn.responseCode in 200..299) {
                    readBoundedUtf8Text(conn, 512_000)
                } else null
            } finally {
                conn.disconnect()
            }
        }.getOrNull()

        if (!fetched.isNullOrBlank()) {
            val parsedRemote = filterSep2026OnwardNotices(fetched)
            for (i in 0 until parsedRemote.length()) {
                parsedRemote.optJSONObject(i)?.let { combined.put(it) }
            }
        }

        // 2. Check official BSEB portal headlines for any brand-new 2027 Intermediate circulars
        runCatching {
            val portalUrl = "https://biharboardonline.bihar.gov.in/"
            val conn = openHttpsWithAllowlistRedirects(
                startUrl = portalUrl,
                connectTimeoutMs = 3500,
                readTimeoutMs = 4000,
                isAllowed = ::isOfficialBsebDomain
            )
            try {
                if (conn.responseCode in 200..299 && isOfficialBsebDomain(conn.url.toString())) {
                    val html = readBoundedUtf8Text(conn, 90_000)
                    val anchorRegex = Regex("<a[^>]+href=[\"']([^\"']+)[\"'][^>]*>([^<]{18,220})</a>", RegexOption.IGNORE_CASE)
                    var found = 0
                    for (m in anchorRegex.findAll(html)) {
                        if (found >= 4) break
                        val href = m.groupValues[1].trim()
                        val text = m.groupValues[2].replace(Regex("\\s+"), " ").trim()
                        val low = text.lowercase(Locale.US)
                        if (low.contains("2027") && (low.contains("inter") || low.contains("intermediate") || low.contains("class 12") || low.contains("इंटर"))) {
                            val fullUrl = when {
                                href.startsWith("https://") -> href
                                href.startsWith("http://") -> "https://" + href.removePrefix("http://")
                                href.startsWith("/") -> "https://biharboardonline.bihar.gov.in$href"
                                else -> "https://biharboardonline.bihar.gov.in/$href"
                            }
                            if (isOfficialBsebDomain(fullUrl)) {
                                val todayIso = java.text.SimpleDateFormat("yyyy-MM-dd", Locale.US).format(java.util.Date())
                                combined.put(JSONObject().apply {
                                    put("id", "bseb-live-${text.hashCode()}")
                                    put("issuedDate", if (todayIso >= "2026-09-01") todayIso else "2026-12-08")
                                    put("circularNo", "BSEB-LIVE/2026")
                                    put("category", "Official Portal Notice")
                                    put("officialSource", "biharboardonline.bihar.gov.in")
                                    put("titleEn", text)
                                    put("titleHi", text)
                                    put("summaryEn", "Fetched live from the official Bihar School Examination Board portal.")
                                    put("summaryHi", "बिहार विद्यालय परीक्षा समिति के आधिकारिक पोर्टल से लाइव प्राप्त सूचना।")
                                    put("url", fullUrl)
                                    put("pdfUrl", fullUrl)
                                })
                                found++
                            }
                        }
                    }
                }
            } finally {
                conn.disconnect()
            }
        }

        // 3. Merge with OTA / bundled verified archive (`notes_data/bseb_2027_notices.json`)
        runCatching {
            val otaFile = File(File(filesDir, "ota_bundle"), "notes_data/bseb_2027_notices.json")
            val raw = if (otaFile.isFile && otaFile.length() > 20L) otaFile.readText(Charsets.UTF_8)
            else assets.open("notes_data/bseb_2027_notices.json").bufferedReader(Charsets.UTF_8).use { it.readText() }
            val bundledArr = filterSep2026OnwardNotices(raw)
            for (i in 0 until bundledArr.length()) {
                bundledArr.optJSONObject(i)?.let { combined.put(it) }
            }
        }

        // 4. Merge local offline cache
        if (cacheFile.isFile && cacheFile.length() > 10L) {
            runCatching {
                val cachedArr = filterSep2026OnwardNotices(cacheFile.readText(Charsets.UTF_8))
                for (i in 0 until cachedArr.length()) {
                    cachedArr.optJSONObject(i)?.let { combined.put(it) }
                }
            }
        }

        val finalFiltered = filterSep2026OnwardNotices(combined.toString())
        if (finalFiltered.length() > 0) {
            val normalized = finalFiltered.toString()
            runCatching { cacheFile.writeText(normalized, Charsets.UTF_8) }
            return normalized
        }
        return defaultOfficialBsebNoticesJson()
    }

    private fun defaultOfficialBsebNoticesJson(): String {
        val arr = JSONArray()
        fun add(
            id: String,
            date: String,
            categoryKey: String,
            tag: String,
            circularNo: String,
            titleHi: String,
            titleEn: String,
            summaryHi: String,
            summaryEn: String,
            url: String
        ) {
            arr.put(JSONObject().apply {
                put("id", id)
                put("issuedDate", date)
                put("date", date)
                put("categoryKey", categoryKey)
                put("category", tag)
                put("tag", tag)
                put("circularNo", circularNo)
                put("officialSource", Uri.parse(url).host ?: "biharboardonline.bihar.gov.in")
                put("titleHi", titleHi)
                put("titleEn", titleEn)
                put("summaryHi", summaryHi)
                put("summaryEn", summaryEn)
                put("url", url)
                put("pdfUrl", url)
            })
        }
        add(
            "bseb-2027-timetable-dec2026",
            "2026-12-07",
            "model_datesheet",
            "Model Paper & Date Sheet",
            "PR-412/2026",
            "बिहार बोर्ड इंटरमीडिएट (कक्षा 12) वार्षिक परीक्षा 2027 का आधिकारिक कार्यक्रम जारी — 2 से 9 फरवरी 2027",
            "Official BSEB Intermediate (Class 12) Annual Exam 2027 Date Sheet Released — Feb 2 to Feb 9, 2027",
            "विज्ञान एवं भाषा विषयों की वार्षिक सैद्धांतिक परीक्षा 2 फरवरी से 9 फरवरी 2027 तक आयोजित होगी।",
            "Class 12 Annual Theory Exams run Feb 2–9, 2027 with the 50% objective double-choice rule confirmed.",
            "https://biharboardonline.bihar.gov.in/"
        )
        add(
            "bseb-2027-model-papers-dec2026",
            "2026-12-03",
            "model_datesheet",
            "Model Paper & Date Sheet",
            "PR-398/2026",
            "इंटरमीडिएट वार्षिक परीक्षा 2027 के आधिकारिक मॉडल प्रश्न-पत्र (सभी 7 विषय) जारी",
            "Official BSEB Class 12 Model Question Papers 2027 Published for All 7 Subjects",
            "70 अंकों के विषयों में 70→35 MCQ तथा 100 अंकों के विषयों में 100→50 MCQ का पैटर्न तय है।",
            "Official 2027 model papers confirm 70→35 MCQs for Science and 100→50 MCQs for Maths & Languages.",
            "https://biharboardonline.bihar.gov.in/"
        )
        add(
            "bseb-2027-practical-nov2026",
            "2026-11-28",
            "sentup_practical",
            "Sent-Up & Practical",
            "PR-376/2026",
            "इंटर प्रैक्टिकल परीक्षा 2027 (30 अंक) 10 से 20 जनवरी 2027 तक होम सेंटर पर",
            "Class 12 Practical Exam 2027 (30 Marks) Scheduled Jan 10–20, 2027 at Home Centers",
            "भौतिकी, रसायन और जीव विज्ञान की 30-30 अंकों की प्रायोगिक परीक्षा जनवरी 2027 में होगी।",
            "30-mark practical exams for Physics, Chemistry, and Biology run Jan 10–20, 2027 at +2 schools.",
            "https://biharboardonline.bihar.gov.in/"
        )
        return arr.toString()
    }

    private fun reloadAllPortalsAfterOtaUpdate(updatedBundleVersion: String, toastMessage: String?) {
        appliedOtaBundleVersion = updatedBundleVersion
        lifecycleScope.launch(Dispatchers.IO) {
            try {
                repository.clearCache()
                officialEbooksCatalogJson = null
                cachedTopicTaxonomyJson = null
                cachedNoticesJson = null
                val refreshedSummaries = repository.getSubjectSummaries()
                withContext(Dispatchers.Main) {
                    if (isFinishing || isDestroyed) return@withContext
                    subjectSummaries = refreshedSummaries
                    renderNotesSubjectsLanding()
                    if (notesLevel == NotesLevel.UNITS) renderNotesUnitsBrowser()
                    if (notesMode == NotesMode.EBOOKS) {
                        if (activeEbookSubjectId != null) renderEbooksChaptersSubpage()
                        else renderEbooksSubjectsLanding()
                    }
                    refreshOfficialNoticesBadgeAsync()
                    if (activeSubjectSummary != null && notesLevel == NotesLevel.READER) {
                        loadSelectedSubjectChapters()
                    }
                    dashboardPortalLoaded = false
                    dashboardWebViewReady = false
                    loadDashboardPortal()
                    if (revisionPortalLoaded) {
                        revisionPortalLoaded = false
                        revisionWebViewReady = false
                        loadRevisionPortal()
                    }
                    if (testsPortalLoaded) {
                        testsPortalLoaded = false
                        testsWebViewReady = false
                        loadTestsPortal()
                    }
                    if (!toastMessage.isNullOrBlank()) {
                        Toast.makeText(this@MainActivity, toastMessage, Toast.LENGTH_SHORT).show()
                    }
                }
            } catch (ex: Exception) {
                Log.w("MainActivity", "Could not reload portals after OTA update", ex)
            }
        }
    }

    private fun refreshUpdateReadyBanner() {
        val ready = GitHubUpdater.getDownloadedReadyApk(this)
        if (ready != null) {
            val isEn = printState.studyMedium == StudyMedium.ENGLISH
            binding.tvUpdateReadyLabel.text = if (isEn) {
                "📦 Install Update Ready (${ready.second})"
            } else {
                "📦 नया अपडेट इंस्टॉल के लिए तैयार (${ready.second})"
            }
            binding.updateReadyBanner.visibility = View.VISIBLE
        } else {
            binding.updateReadyBanner.visibility = View.GONE
        }
    }

    private fun launchReadyApkInstall(apkFile: File) {
        pendingInstallApkFile = apkFile
        when (val installRes = GitHubUpdater.installApk(this, apkFile)) {
            ApkInstallResult.InstallerLaunched -> {
                pendingInstallApkFile = null
            }
            is ApkInstallResult.NeedsUnknownSourcesPermission -> {
                Toast.makeText(
                    this,
                    "Allow 'Install unknown apps' for BSEB Saarthi to finish updating.",
                    Toast.LENGTH_LONG
                ).show()
                unknownSourcesLauncher.launch(installRes.settingsIntent)
            }
            is ApkInstallResult.Error -> {
                showActionError(installRes.message)
            }
        }
    }

    private fun runUnifiedStartupUpdateCheck() {
        lifecycleScope.launch {
            var otaSummary = "Notes & UI bundle checked"
            try {
                val otaResult = withContext(Dispatchers.IO) {
                    OtaBundleManager.checkAndSyncOtaBundle(this@MainActivity)
                }
                if (otaResult.status == OtaSyncResult.Status.UPDATED) {
                    otaSummary = "✓ Silent OTA updated (${otaResult.updatedFileCount} files synced to ${otaResult.bundleVersion})"
                    if (!isFinishing && !isDestroyed) {
                        reloadAllPortalsAfterOtaUpdate(
                            updatedBundleVersion = otaResult.bundleVersion,
                            toastMessage = "Silent OTA applied (${otaResult.updatedFileCount} files synced)."
                        )
                    }
                } else if (otaResult.status == OtaSyncResult.Status.UP_TO_DATE) {
                    otaSummary = "✓ Notes & UI bundle is up to date (${otaResult.bundleVersion})"
                }
            } catch (ex: Exception) {
                Log.d("MainActivity", "Silent OTA sync skipped: ${ex.message}")
            }

            if (!GitHubUpdater.shouldRunStartupCheck(this@MainActivity)) return@launch
            try {
                AppPreferences.setLastApkAutoCheckMs(this@MainActivity, System.currentTimeMillis())
                val apkResult = GitHubUpdater.checkLatestRelease(this@MainActivity)
                if (isFinishing || isDestroyed) return@launch
                if (apkResult is UpdateCheckResult.UpdateAvailable) {
                    val readyExisting = GitHubUpdater.getDownloadedReadyApk(this@MainActivity)
                    if (readyExisting != null && readyExisting.second.equals(apkResult.release.tagName, ignoreCase = true)) {
                        refreshUpdateReadyBanner()
                        return@launch
                    }
                    val dismissedTag = AppPreferences.getDismissedApkTag(this@MainActivity)
                    if (dismissedTag.equals(apkResult.release.tagName, ignoreCase = true)) return@launch
                    showUnifiedUpdatePopup(apkResult.release, otaSummary)
                }
            } catch (ex: Exception) {
                Log.d("MainActivity", "Startup APK update check skipped: ${ex.message}")
            }
        }
    }

    private fun showUnifiedUpdatePopup(release: GitHubReleaseInfo, otaSummary: String) {
        if (isFinishing || isDestroyed) return
        val sizeMb = if (release.apkSizeBytes > 0L) {
            String.format(java.util.Locale.US, "%.1f MB", release.apkSizeBytes / (1024.0 * 1024.0))
        } else {
            "APK"
        }
        val notesPreview = release.releaseNotes.take(320)
        val message = buildString {
            append("1. Silent OTA (Notes & UI):\n")
            append(otaSummary)
            append("\n\n2. App APK Update (${release.tagName} · $sizeMb):\n")
            append(notesPreview)
            append("\n\nDownload runs in the background so you can keep studying. Once ready, an “Install Update Ready” banner will appear across all screens.")
        }
        MaterialAlertDialogBuilder(this)
            .setTitle("BSEB Saarthi — Update Available")
            .setMessage(message)
            .setNeutralButton("Hide") { dialog, _ ->
                AppPreferences.setDismissedApkTag(this, release.tagName)
                dialog.dismiss()
            }
            .setNegativeButton("Sync OTA") { _, _ ->
                lifecycleScope.launch(Dispatchers.IO) {
                    val res = OtaBundleManager.checkAndSyncOtaBundle(this@MainActivity)
                    withContext(Dispatchers.Main) {
                        if (isFinishing || isDestroyed) return@withContext
                        if (res.status == OtaSyncResult.Status.UPDATED) {
                            reloadAllPortalsAfterOtaUpdate(res.bundleVersion, "OTA synced (${res.updatedFileCount} files).")
                        } else {
                            Toast.makeText(this@MainActivity, res.message, Toast.LENGTH_SHORT).show()
                        }
                    }
                }
            }
            .setPositiveButton("Download APK") { _, _ ->
                startBackgroundApkDownload(release)
            }
            .show()
    }

    private fun startBackgroundApkDownload(release: GitHubReleaseInfo) {
        if (isFinishing || isDestroyed) return
        Toast.makeText(
            this,
            "Downloading ${release.tagName} in background… Keep studying!",
            Toast.LENGTH_SHORT
        ).show()

        lifecycleScope.launch {
            val result = GitHubUpdater.downloadApk(this@MainActivity, release) { _, _, _ ->
                // Silent background download so study screen is never blocked
            }
            if (isFinishing || isDestroyed) return@launch
            result.onSuccess { apkFile ->
                AppPreferences.setReadyApkInfo(this@MainActivity, apkFile.absolutePath, release.tagName)
                refreshUpdateReadyBanner()
                Toast.makeText(
                    this@MainActivity,
                    "📦 Update ${release.tagName} downloaded! Tap the top banner to install anytime.",
                    Toast.LENGTH_LONG
                ).show()
            }.onFailure { err ->
                showActionError(err.localizedMessage ?: "APK download failed. Please try again.")
            }
        }
    }

    companion object {
        const val ACTION_TRIGGER_TUTOR_OCR = "com.bseb.revisionnotes.action.TRIGGER_TUTOR_OCR"
        const val ACTION_SELECT_SCREEN_AREA = "com.bseb.revisionnotes.action.SELECT_SCREEN_AREA"
        private const val KEY_RENDERER_RECOVERY_ATTEMPTS = "renderer_recovery_attempts"
        private const val MAX_DIAGRAM_IMAGE_BYTES = 8 * 1024 * 1024
    }
}
