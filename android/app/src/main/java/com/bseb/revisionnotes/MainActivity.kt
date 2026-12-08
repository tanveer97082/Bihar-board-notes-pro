package com.bseb.revisionnotes

import android.annotation.SuppressLint
import android.content.Intent
import android.content.res.ColorStateList
import android.content.res.Configuration
import android.graphics.Color
import android.graphics.Typeface
import android.net.Uri
import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.util.Base64
import android.util.Log
import android.util.TypedValue
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.CheckBox
import android.widget.CompoundButton
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.SeekBar
import android.widget.TextView
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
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
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.io.File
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

    private lateinit var binding: ActivityMainBinding
    private lateinit var repository: NotesRepository

    private var subjectSummaries: List<SubjectSummaryModel> = emptyList()
    private var activeSubject: SubjectFullModel? = null
    private var activeSubjectSummary: SubjectSummaryModel? = null
    private var activeScope: ExportScope = ExportScope.SINGLE
    private var activeUnitId: String = ""
    private var activeChapterId: Int = 1
    private val customSelectedChapterIds: MutableSet<Int> = linkedSetOf()
    private val expandedUnitIds: MutableSet<String> = linkedSetOf()
    private var notesLevel: NotesLevel = NotesLevel.SUBJECTS
    private var isFullScreenReading: Boolean = false

    private var activeTabId: Int = R.id.nav_dashboard
    private var printState: PrintOptimizerState = PrintOptimizerState()
    private var pendingDiagramSlotId: String? = null
    private var pendingTestLaunchPayload: String? = null
    private var pendingRevisionContext: Pair<String, Int>? = null
    private var testsWebViewReady: Boolean = false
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
                            "Please allow 'Install unknown apps' for BSEB Topper Studio to finish updating.",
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

    override fun onCreate(savedInstanceState: Bundle?) {
        rendererRecoveryAttempts = savedInstanceState?.getInt(KEY_RENDERER_RECOVERY_ATTEMPTS) ?: 0
        AppPreferences.applyNightMode(AppPreferences.getThemeMode(this))
        super.onCreate(savedInstanceState)
        CrashLog.install(this)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)
        SystemBarInsets.apply(window, binding.rootContainer, binding.topAppBar, binding.bottomNav)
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

        showNotesLevel(NotesLevel.SUBJECTS)
        switchTab(R.id.nav_dashboard)
        runUiSafely("Apply app theme") { applyLiveThemeToUi() }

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
        tempPrintWebView = null
        super.onDestroy()
    }

    override fun onResume() {
        super.onResume()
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

    private fun applyLiveThemeToUi() {
        val themeKey = AppPreferences.getResolvedThemeKey(this)
        val dark = AppPreferences.isDarkThemeActive(this)
        val customAccent = resolveCustomAccentOrNull()

        val topBarBg = when (themeKey) {
            "amoled" -> Color.BLACK
            "navy" -> Color.parseColor("#0B1120")
            "forest" -> Color.parseColor("#0A1612")
            "sepia" -> customAccent ?: Color.parseColor("#78350F")
            else -> customAccent ?: ContextCompat.getColor(this, R.color.brand_topbar)
        }
        val surfaceBg = when (themeKey) {
            "amoled" -> Color.BLACK
            "navy" -> Color.parseColor("#0B1120")
            "forest" -> Color.parseColor("#0A1612")
            "sepia" -> Color.parseColor("#F5EFE2")
            else -> ContextCompat.getColor(this, R.color.surface_light_alt)
        }
        val panelBg = when (themeKey) {
            "amoled" -> Color.BLACK
            "navy" -> Color.parseColor("#111A2E")
            "forest" -> Color.parseColor("#10211B")
            "sepia" -> Color.parseColor("#FCF8EE")
            else -> Color.WHITE
        }
        val inputBg = when (themeKey) {
            "amoled" -> Color.parseColor("#111315")
            "navy" -> Color.parseColor("#17233B")
            "forest" -> Color.parseColor("#162C24")
            "sepia" -> Color.parseColor("#EFE6D5")
            else -> ContextCompat.getColor(this, R.color.surface_light_alt)
        }
        val borderColor = when (themeKey) {
            "amoled" -> Color.parseColor("#222222")
            "navy" -> Color.parseColor("#1E304F")
            "forest" -> Color.parseColor("#1F3C32")
            "sepia" -> Color.parseColor("#DDD0B8")
            else -> ContextCompat.getColor(this, R.color.border_light)
        }
        val primaryInk = when (themeKey) {
            "amoled" -> Color.WHITE
            "navy" -> Color.parseColor("#F1F5F9")
            "forest" -> Color.parseColor("#ECFDF5")
            "sepia" -> Color.parseColor("#2C241B")
            else -> ContextCompat.getColor(this, R.color.text_primary_light)
        }
        val secondaryInk = when (themeKey) {
            "amoled" -> Color.parseColor("#9CA3AF")
            "navy" -> Color.parseColor("#94A3B8")
            "forest" -> Color.parseColor("#86EFAC")
            "sepia" -> Color.parseColor("#6B5B4A")
            else -> ContextCompat.getColor(this, R.color.text_secondary_light)
        }
        val defaultAccent = when (themeKey) {
            "amoled" -> Color.parseColor("#5EEAD4")
            "navy" -> Color.parseColor("#38BDF8")
            "forest" -> Color.parseColor("#34D399")
            "sepia" -> Color.parseColor("#9A3412")
            else -> ContextCompat.getColor(this, R.color.brand_topbar)
        }
        val accentColor = customAccent ?: defaultAccent
        val brandSolid = customAccent ?: when (themeKey) {
            "amoled" -> Color.parseColor("#0F4C5C")
            "navy" -> Color.parseColor("#0284C7")
            "forest" -> Color.parseColor("#059669")
            "sepia" -> Color.parseColor("#9A3412")
            else -> ContextCompat.getColor(this, R.color.brand_topbar)
        }

        WindowInsetsControllerCompat(window, binding.rootContainer).apply {
            isAppearanceLightStatusBars = false
            isAppearanceLightNavigationBars = !dark
        }

        binding.topAppBar.setBackgroundColor(topBarBg)
        binding.rootContainer.setBackgroundColor(surfaceBg)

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

        // Notes Level 3: Reader Control Bar
        binding.notesReaderControlBar.setBackgroundColor(panelBg)
        binding.notesControlDivider.setBackgroundColor(borderColor)
        binding.btnNotesBackToUnits.setTextColor(primaryInk)
        binding.btnNotesBackToUnits.strokeColor = ColorStateList.valueOf(borderColor)
        binding.btnToggleFullScreen.setTextColor(primaryInk)
        binding.btnToggleFullScreen.strokeColor = ColorStateList.valueOf(borderColor)
        binding.btnChapterUnitPicker.setBackgroundColor(inputBg)
        binding.tvActiveChapterUnitLabel.setTextColor(primaryInk)
        binding.tvChapterPickerChevron.setTextColor(accentColor)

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
        updateBookmarkButtonUi()
        updateCompleteChapterButtonUi()

        binding.bottomNav.setBackgroundColor(panelBg)
        val navIconColors = ColorStateList(
            arrayOf(intArrayOf(android.R.attr.state_checked), intArrayOf()),
            intArrayOf(accentColor, secondaryInk)
        )
        binding.bottomNav.itemIconTintList = navIconColors
        binding.bottomNav.itemTextColor = navIconColors

        val portalZoom = (AppPreferences.getUiScale(this) * 100f).toInt().coerceIn(85, 130)
        listOf(binding.dashboardWebView, binding.revisionWebView, binding.testsWebView).forEach { wv ->
            wv.setBackgroundColor(surfaceBg)
            runCatching { wv.settings.textZoom = portalZoom }
        }
        // notesWebView ALWAYS stays pure white #FFFFFF and 100% zoom for A4 print fidelity
        binding.notesWebView.setBackgroundColor(Color.WHITE)

        pushNativeStateToWebViews()
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebViews() {
        val bridge = WebAppBridge()

        fun setupCommon(webView: WebView, allowZoom: Boolean, forceLightOnly: Boolean) {
            webView.setBackgroundColor(if (forceLightOnly) Color.WHITE else Color.parseColor("#F4F7F9"))
            val ws = runCatching { webView.settings }.getOrNull() ?: run {
                showActionError("Web content is unavailable on this device.")
                return
            }
            ws.javaScriptEnabled = true
            ws.domStorageEnabled = true
            ws.allowFileAccess = true
            ws.allowContentAccess = true
            ws.builtInZoomControls = allowZoom
            ws.displayZoomControls = false
            ws.useWideViewPort = allowZoom
            ws.loadWithOverviewMode = allowZoom
            ws.textZoom = 100
            ws.cacheMode = WebSettings.LOAD_NO_CACHE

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
        }

        setupCommon(binding.dashboardWebView, allowZoom = false, forceLightOnly = true)
        setupCommon(binding.notesWebView, allowZoom = true, forceLightOnly = true)
        setupCommon(binding.revisionWebView, allowZoom = false, forceLightOnly = true)
        setupCommon(binding.testsWebView, allowZoom = false, forceLightOnly = true)

        binding.dashboardWebView.webViewClient = object : WebViewClient() {
            override fun onRenderProcessGone(view: WebView?, detail: android.webkit.RenderProcessGoneDetail): Boolean =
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
            override fun onRenderProcessGone(view: WebView?, detail: android.webkit.RenderProcessGoneDetail): Boolean =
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
            override fun onRenderProcessGone(view: WebView?, detail: android.webkit.RenderProcessGoneDetail): Boolean =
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
            override fun onRenderProcessGone(view: WebView?, detail: android.webkit.RenderProcessGoneDetail): Boolean =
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
        setSafeClickListener(binding.btnOpenSettings, "Open Settings") {
            openSettingsScreen()
        }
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
        binding.tvTopBarTitle.text = if (isEn) getString(R.string.app_name) else getString(R.string.app_name_hi)
        binding.bottomNav.menu.findItem(R.id.nav_dashboard)?.title = if (isEn) "Dashboard" else "डैशबोर्ड"
        binding.bottomNav.menu.findItem(R.id.nav_notes)?.title = if (isEn) "A4 Notes" else "A4 नोट्स"
        binding.bottomNav.menu.findItem(R.id.nav_revision)?.title = if (isEn) "Revision" else "रिवीज़न"
        binding.bottomNav.menu.findItem(R.id.nav_tests)?.title = if (isEn) "Tests" else "टेस्ट व सेट्स"

        binding.tvNotesLandingTitle.text = if (isEn) "A4 Notes & PDF Studio" else "A4 नोट्स और PDF स्टूडियो"
        binding.tvNotesLandingSub.text = if (isEn) {
            "Choose a subject to explore units and open clean A4 study sheets."
        } else {
            "इकाइयाँ और अध्याय देखने के लिए कोई विषय चुनें।"
        }
        binding.btnNotesBackToSubjects.text = if (isEn) "← Subjects" else "← विषय"
        binding.btnOpenMultiChapterPicker.text = if (isEn) "☑ Multi" else "☑ कई अध्याय"
        binding.btnOpenFullBook.text = if (isEn) "Full Book" else "पूरी पुस्तक"
        binding.btnOpenPrintStudio.text = if (isEn) "🖨️ Print Studio" else "🖨️ प्रिंट स्टूडियो"
        binding.btnQuickDownloadPdf.text = if (isEn) "📥 PDF" else "📥 PDF"
        binding.btnQuickSharePdf.text = if (isEn) "📤 Share" else "📤 शेयर"
        binding.btnBannerInstallUpdate.text = if (isEn) "Install" else "इंस्टॉल"
        binding.btnJumpTheory.text = if (isEn) "Theory" else "थ्योरी"
        binding.btnJumpTables.text = if (isEn) "Tables & SVGs" else "सारणी व चित्र"
        binding.btnJumpPyqs.text = if (isEn) "2011–2026 PYQs" else "2011–2026 PYQ"
        binding.btnToggleChapterSearch.text = if (isEn) "🔍 Search" else "🔍 खोजें"
        binding.etChapterSearchInput.hint = if (isEn) "Search inside chapter..." else "अध्याय में खोजें..."
        binding.btnExitFullScreen.text = if (isEn) "✕ Exit Full Screen" else "✕ फुल स्क्रीन बंद करें"
    }

    private fun showNotesLevel(level: NotesLevel) {
        if (level != NotesLevel.READER && isFullScreenReading) {
            toggleFullScreenReadingMode(false)
        }
        notesLevel = level
        binding.notesSubjectsLanding.visibility = if (level == NotesLevel.SUBJECTS) View.VISIBLE else View.GONE
        binding.notesUnitsBrowser.visibility = if (level == NotesLevel.UNITS) View.VISIBLE else View.GONE
        binding.notesReaderStage.visibility = if (level == NotesLevel.READER) View.VISIBLE else View.GONE

        when (level) {
            NotesLevel.SUBJECTS -> renderNotesSubjectsLanding()
            NotesLevel.UNITS -> renderNotesUnitsBrowser()
            NotesLevel.READER -> {
                updateChapterUnitPickerLabel()
                updateBookmarkButtonUi()
                updateCompleteChapterButtonUi()
            }
        }
    }

    private fun toggleFullScreenReadingMode(enabled: Boolean) {
        isFullScreenReading = enabled
        binding.topAppBar.visibility = if (enabled) View.GONE else View.VISIBLE
        binding.bottomNav.visibility = if (enabled) View.GONE else View.VISIBLE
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
                        isUrdu -> sub.nameHindi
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
            isUrdu -> summary.nameHindi
            useEnglish -> summary.nameEnglish
            else -> summary.nameHindi
        }

        val cardBg = if (dark) Color.parseColor("#0B0C0E") else Color.WHITE
        val cardStroke = if (dark) Color.parseColor("#222222") else ContextCompat.getColor(this, R.color.border_light)
        val dividerCol = if (dark) Color.parseColor("#1F2937") else ContextCompat.getColor(this, R.color.border_light)
        val primaryInk = if (dark) Color.WHITE else ContextCompat.getColor(this, R.color.text_primary_light)
        val secondaryInk = if (dark) Color.parseColor("#9CA3AF") else ContextCompat.getColor(this, R.color.text_secondary_light)
        val accentInk = if (dark) Color.parseColor("#5EEAD4") else ContextCompat.getColor(this, R.color.brand_topbar)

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
                    radius = 12 * dp
                    cardElevation = 0f
                    strokeWidth = (1 * dp).roundToInt().coerceAtLeast(1)
                    setCardBackgroundColor(cardBg)
                    strokeColor = cardStroke
                }

                val cardBody = LinearLayout(this).apply {
                    orientation = LinearLayout.VERTICAL
                }

                // Unit Header Row (tap to expand/collapse chapters)
                val headerRow = LinearLayout(this).apply {
                    orientation = LinearLayout.HORIZONTAL
                    gravity = Gravity.CENTER_VERTICAL
                    val padH = (12 * dp).roundToInt()
                    val padV = (11 * dp).roundToInt()
                    setPadding(padH, padV, padH, padV)
                    isClickable = true
                    isFocusable = true
                    setOnClickListener {
                        if (expandedUnitIds.contains(unit.id)) expandedUnitIds.remove(unit.id)
                        else expandedUnitIds.add(unit.id)
                        renderNotesUnitsBrowser()
                    }
                }

                val chevron = TextView(this).apply {
                    text = if (isExpanded) "▾" else "▸"
                    setTextColor(accentInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
                    setTypeface(null, Typeface.BOLD)
                    setPadding(0, 0, (8 * dp).roundToInt(), 0)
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
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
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
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
                    setPadding(0, (2 * dp).roundToInt(), 0, 0)
                }

                textCol.addView(unitTitle)
                textCol.addView(unitMeta)

                val btnReadUnit = MaterialButton(this, null, com.google.android.material.R.attr.materialButtonOutlinedStyle).apply {
                    text = if (useEnglish) "Read Unit" else "इकाई पढ़ें"
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 10.5f)
                    setTextColor(accentInk)
                    strokeColor = ColorStateList.valueOf(accentInk)
                    cornerRadius = (8 * dp).roundToInt()
                    insetTop = 0
                    insetBottom = 0
                    minWidth = 0
                    minimumWidth = 0
                    val pH = (9 * dp).roundToInt()
                    setPadding(pH, 0, pH, 0)
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.WRAP_CONTENT,
                        (30 * dp).roundToInt()
                    ).apply { marginStart = (8 * dp).roundToInt() }
                    setOnClickListener {
                        runUiSafely("Open unit notes") {
                            activeScope = ExportScope.UNIT
                            activeUnitId = unit.id
                            activeChapterId = unitChapters.firstOrNull()?.id ?: activeChapterId
                            openNotesReaderForCurrentSelection()
                        }
                    }
                }

                headerRow.addView(chevron)
                headerRow.addView(textCol)
                headerRow.addView(btnReadUnit)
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

                    val completeInk = if (dark) Color.parseColor("#34D399") else Color.parseColor("#047857")
                    val completeBadgeBg = if (dark) Color.parseColor("#064E3B") else Color.parseColor("#DCFCE7")
                    val completeRowBg = if (dark) Color.parseColor("#041F17") else Color.parseColor("#F0FDF4")

                    for (ch in unitChapters) {
                        val isChDone = AppPreferences.isChapterCompleted(this, summary.id, ch.id)
                        val chRow = LinearLayout(this).apply {
                            orientation = LinearLayout.HORIZONTAL
                            gravity = Gravity.CENTER_VERTICAL
                            val pH = (14 * dp).roundToInt()
                            val pV = (10 * dp).roundToInt()
                            setPadding(pH, pV, pH, pV)
                            if (isChDone) setBackgroundColor(completeRowBg)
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

                        val chTitle = TextView(this).apply {
                            val prefix = if (isChDone) "✓ " else ""
                            text = when {
                                isUrdu -> "${prefix}سبق ${ch.id}. ${ch.titleHindi}"
                                useEnglish -> "${prefix}Ch ${ch.id}. ${ch.titleEnglish.ifBlank { ch.titleHindi }}"
                                else -> "${prefix}Ch ${ch.id}. ${ch.titleHindi}"
                            }
                            layoutDirection = if (isUrdu) View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR
                            setTextColor(if (isChDone) completeInk else primaryInk)
                            if (isChDone) setTypeface(null, Typeface.BOLD)
                            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
                            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
                        }

                        chRow.addView(chTitle)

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
                                setPadding((7 * dp).roundToInt(), (2 * dp).roundToInt(), (7 * dp).roundToInt(), (2 * dp).roundToInt())
                                layoutParams = LinearLayout.LayoutParams(
                                    LinearLayout.LayoutParams.WRAP_CONTENT,
                                    LinearLayout.LayoutParams.WRAP_CONTENT
                                ).apply { marginStart = (6 * dp).roundToInt() }
                            }
                            chRow.addView(badge)
                        }

                        val chArrow = TextView(this).apply {
                            text = "→"
                            setTextColor(if (isChDone) completeInk else accentInk)
                            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
                            setPadding((8 * dp).roundToInt(), 0, 0, 0)
                        }

                        chRow.addView(chArrow)
                        cardBody.addView(chRow)
                    }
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

        setSafeClickListener(binding.btnOpenMultiChapterPicker, "Open multi-chapter picker") {
            showSearchableChapterUnitPicker()
        }

        setSafeClickListener(binding.btnOpenFullBook, "Open full book") {
            activeScope = ExportScope.BOOK
            openNotesReaderForCurrentSelection()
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
                Toast.makeText(
                    this,
                    if (nowComplete) {
                        if (isEn) "✓ Marked Complete: Ch ${ch.id}" else "✓ पूर्ण चिह्नित: अध्याय ${ch.id}"
                    } else {
                        if (isEn) "Marked incomplete" else "अपूर्ण चिह्नित किया गया"
                    },
                    Toast.LENGTH_SHORT
                ).show()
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
        binding.tvActiveChapterUnitLabel.text = label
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

    private fun showSearchableChapterUnitPicker() {
        val visible = visibleSubjectSummaries()
        if (visible.isEmpty()) return
        var workingSummary = activeSubjectSummary ?: visible.first()
        val workingSelection = linkedSetOf<Int>()
        workingSelection.addAll(selectedChapterIds(workingSummary))
        val sheetExpandedUnits = linkedSetOf<String>()
        if (activeUnitId.isNotBlank()) sheetExpandedUnits.add(activeUnitId)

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

        fun updateSummaryBar() {
            val total = workingSummary.chapterSummaries.size
            val selectedCount = workingSelection.size
            pBind.tvPickerSelectionSummary.text = if (isEn) {
                "$selectedCount / $total selected"
            } else {
                "$selectedCount / $total चयनित"
            }
            pBind.btnPickerApply.text = if (isEn) "Open ($selectedCount)" else "खोलें ($selectedCount)"
            pBind.btnPickerSelectAll.text = if (selectedCount >= total && total > 0) {
                if (isEn) "Clear" else "साफ़ करें"
            } else {
                if (isEn) "Full Book" else "पूरी पुस्तक"
            }
        }

        fun renderPickerItems(rawQuery: String) {
            val query = rawQuery.trim().lowercase()
            val isUrdu = workingSummary.id == "urdu"
            val useEnglish = !isUrdu &&
                (workingSummary.id == "english" || (isEn && AppPreferences.supportsMediumToggle(workingSummary.id)))
            pBind.tvPickerTitle.text = when {
                isUrdu -> "${workingSummary.nameHindi} — ابواب اور اسباق"
                useEnglish -> "${workingSummary.nameEnglish} — Units & Chapters"
                else -> "${workingSummary.nameHindi} — इकाई और अध्याय चुनें"
            }
            pBind.etPickerSearch.hint = when {
                isUrdu -> "🔍 سبق یا باب تلاش کریں..."
                useEnglish -> "🔍 Filter units or chapters..."
                else -> "🔍 इकाई या अध्याय खोजें..."
            }
            pBind.pickerItemsContainer.removeAllViews()

            val chapters = workingSummary.chapterSummaries
            if (workingSummary.units.isNotEmpty()) {
                for (unit in workingSummary.units) {
                    val unitChapters = chapters.filter { ch ->
                        unit.chapterIds.contains(ch.id) && (
                            query.isEmpty() ||
                                ch.titleHindi.lowercase().contains(query) ||
                                ch.titleEnglish.lowercase().contains(query) ||
                                unit.titleHindi.lowercase().contains(query) ||
                                unit.titleEnglish.lowercase().contains(query) ||
                                "ch ${ch.id}".contains(query) ||
                                "${ch.id}".contains(query)
                            )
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
                            if (checked) workingSelection.addAll(allUnitIds)
                            else workingSelection.removeAll(allUnitIds.toSet())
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
                            val isCheckedNow = workingSelection.contains(ch.id)
                            val chRow = LinearLayout(this).apply {
                                orientation = LinearLayout.HORIZONTAL
                                gravity = Gravity.CENTER_VERTICAL
                                setPadding((20 * dp).roundToInt(), (5 * dp).roundToInt(), padH, (5 * dp).roundToInt())
                                setBackgroundColor(if (isCheckedNow) highlightBg else Color.TRANSPARENT)
                            }
                            val chCb = CheckBox(this).apply {
                                isChecked = isCheckedNow
                                buttonTintList = ColorStateList.valueOf(brandInk)
                                setOnCheckedChangeListener { _, checked ->
                                    if (checked) workingSelection.add(ch.id)
                                    else workingSelection.remove(ch.id)
                                    updateSummaryBar()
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
                                    // Single-tap opens this chapter immediately
                                    runUiSafely("Select chapter") {
                                        activeSubjectSummary = workingSummary
                                        activeChapterId = ch.id
                                        activeUnitId = ch.unitId
                                        activeScope = ExportScope.SINGLE
                                        customSelectedChapterIds.clear()
                                        openNotesReaderForCurrentSelection()
                                        dialog.dismiss()
                                    }
                                }
                            }
                            chRow.addView(chCb)
                            chRow.addView(chText)
                            pBind.pickerItemsContainer.addView(chRow)
                        }
                    }
                }
            } else {
                for (ch in chapters) {
                    if (query.isNotEmpty() && !ch.titleHindi.lowercase().contains(query) && !ch.titleEnglish.lowercase().contains(query)) {
                        continue
                    }
                    val isCheckedNow = workingSelection.contains(ch.id)
                    val chRow = LinearLayout(this).apply {
                        orientation = LinearLayout.HORIZONTAL
                        gravity = Gravity.CENTER_VERTICAL
                        setPadding(padH, (6 * dp).roundToInt(), padH, (6 * dp).roundToInt())
                        setBackgroundColor(if (isCheckedNow) highlightBg else Color.TRANSPARENT)
                    }
                    val chCb = CheckBox(this).apply {
                        isChecked = isCheckedNow
                        buttonTintList = ColorStateList.valueOf(brandInk)
                        setOnCheckedChangeListener { _, checked ->
                            if (checked) workingSelection.add(ch.id)
                            else workingSelection.remove(ch.id)
                            updateSummaryBar()
                        }
                    }
                    val chText = TextView(this).apply {
                        text = if (useEnglish) "Ch ${ch.id}. ${ch.titleEnglish.ifBlank { ch.titleHindi }}" else "Ch ${ch.id}. ${ch.titleHindi}"
                        setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
                        setTextColor(if (isCheckedNow) brandInk else primaryInk)
                        layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
                        setOnClickListener {
                            runUiSafely("Select chapter") {
                                activeSubjectSummary = workingSummary
                                activeChapterId = ch.id
                                activeUnitId = ch.unitId
                                activeScope = ExportScope.SINGLE
                                customSelectedChapterIds.clear()
                                openNotesReaderForCurrentSelection()
                                dialog.dismiss()
                            }
                        }
                    }
                    chRow.addView(chCb)
                    chRow.addView(chText)
                    pBind.pickerItemsContainer.addView(chRow)
                }
            }

            if (pBind.pickerItemsContainer.childCount == 0) {
                val empty = TextView(this).apply {
                    text = if (isUrdu) "کوئی سبق نہیں ملا" else if (isEn) "No matching chapters" else "कोई अध्याय नहीं मिला"
                    setTextColor(secondaryInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f)
                    setPadding(padH, padH, padH, padH)
                }
                pBind.pickerItemsContainer.addView(empty)
            }
            updateSummaryBar()
        }

        fun renderSubjectChips() {
            pBind.pickerSubjectChipsRow.removeAllViews()
            for (sub in visible) {
                val selected = sub.id == workingSummary.id
                val chip = MaterialButton(this, null, com.google.android.material.R.attr.materialButtonOutlinedStyle).apply {
                    text = when {
                        sub.id == "urdu" -> sub.nameHindi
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
            openNotesReaderForCurrentSelection()
            dialog.dismiss()
        }

        renderSubjectChips()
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
                    isFullScreenReading -> toggleFullScreenReadingMode(false)
                    binding.chapterSearchBar.visibility == View.VISIBLE -> closeChapterSearchBar()
                    activeTabId == R.id.nav_notes && notesLevel == NotesLevel.READER -> showNotesLevel(NotesLevel.UNITS)
                    activeTabId == R.id.nav_notes && notesLevel == NotesLevel.UNITS -> showNotesLevel(NotesLevel.SUBJECTS)
                    activeTabId != R.id.nav_dashboard -> binding.bottomNav.selectedItemId = R.id.nav_dashboard
                    else -> finish()
                }
            }
        })
    }

    private fun switchTab(tabId: Int) {
        if (tabId !in setOf(R.id.nav_dashboard, R.id.nav_notes, R.id.nav_revision, R.id.nav_tests)) return
        if (isFullScreenReading && tabId != R.id.nav_notes) {
            toggleFullScreenReadingMode(false)
        }
        activeTabId = tabId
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
                if (notesLevel == NotesLevel.SUBJECTS) {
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
            showNotesLevel(NotesLevel.READER)
            switchTab(R.id.nav_notes)
            loadSelectedSubjectChapters()
        } else if (activeTabId == R.id.nav_notes && notesLevel == NotesLevel.READER) {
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
                val html = withContext(Dispatchers.IO) {
                    PrintOptimizerManager.buildOfflineA4Document(
                        subject = sub,
                        chapters = chapters,
                        scope = requestedScope,
                        state = requestedState,
                        cssPxPerMmX = cssPxPerMmX,
                        cssPxPerMmY = cssPxPerMmY,
                        screenXdpi = xdpi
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
                "Saving A4 PDF to Downloads/BSEB_Topper_Studio/…"
            } else {
                "A4 PDF सीधे Downloads/BSEB_Topper_Studio/ में सेव हो रहा है…"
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
                    val mime = contentResolver.getType(uri)
                        ?.takeIf { it.startsWith("image/") }
                        ?: throw IllegalArgumentException("The selected file is not an image.")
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

        @JavascriptInterface
        fun getSubjectJson(subjectId: String, chapterIdsJson: String): String {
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
        fun printCustomHtmlDocument(html: String, jobName: String) {
            runOnUiThread {
                runUiSafely("Print practice paper") {
                    if (html.isBlank()) {
                        showActionError("The practice paper is empty.")
                        return@runUiSafely
                    }
                    val safeName = jobName.takeIf { it.isNotBlank() } ?: "BSEB_Practice_Paper_A4"
                    val printWv = WebView(this@MainActivity).apply {
                        setBackgroundColor(Color.WHITE)
                        val settings = this.settings
                        settings.javaScriptEnabled = false
                        settings.allowFileAccess = true
                        if (WebViewFeature.isFeatureSupported(WebViewFeature.ALGORITHMIC_DARKENING)) {
                            WebSettingsCompat.setAlgorithmicDarkeningAllowed(settings, false)
                        }
                        if (WebViewFeature.isFeatureSupported(WebViewFeature.FORCE_DARK)) {
                            @Suppress("DEPRECATION")
                            WebSettingsCompat.setForceDark(settings, WebSettingsCompat.FORCE_DARK_OFF)
                        }
                        webViewClient = object : WebViewClient() {
                            override fun onRenderProcessGone(
                                view: WebView?,
                                detail: android.webkit.RenderProcessGoneDetail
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
                                if (view != null) {
                                    runUiSafely("Print practice paper") {
                                        PdfExportHelper.printWebView(this@MainActivity, view, safeName, false)
                                    }
                                }
                            }
                        }
                    }
                    tempPrintWebView = printWv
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
                    switchTab(R.id.nav_tests)
                    if (testsWebViewReady) {
                        dispatchTestLaunchJs(configJson)
                    } else {
                        pendingTestLaunchPayload = configJson
                    }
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
        fun getAppVersionInfo(): String {
            return try {
                val installed = getInstalledAppVersion()
                org.json.JSONObject().apply {
                    put("versionName", installed.name)
                    put("versionCode", installed.code)
                    put("otaBundleVersion", OtaBundleManager.getInstalledBundleVersion(this@MainActivity))
                    put("otaLastSyncedMs", AppPreferences.getOtaLastSyncedMs(this@MainActivity))
                    put("readyApkTag", AppPreferences.getReadyApkTag(this@MainActivity))
                    put("isAndroidApp", true)
                }.toString()
            } catch (_: Exception) {
                "{}"
            }
        }
    }

    private fun reloadAllPortalsAfterOtaUpdate(updatedBundleVersion: String, toastMessage: String?) {
        appliedOtaBundleVersion = updatedBundleVersion
        lifecycleScope.launch(Dispatchers.IO) {
            try {
                repository.clearCache()
                val refreshedSummaries = repository.getSubjectSummaries()
                withContext(Dispatchers.Main) {
                    if (isFinishing || isDestroyed) return@withContext
                    subjectSummaries = refreshedSummaries
                    renderNotesSubjectsLanding()
                    if (notesLevel == NotesLevel.UNITS) renderNotesUnitsBrowser()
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
                    "Allow 'Install unknown apps' for BSEB Topper Studio to finish updating.",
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
            .setTitle("BSEB Topper Studio — Update Available")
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

    private companion object {
        const val KEY_RENDERER_RECOVERY_ATTEMPTS = "renderer_recovery_attempts"
        const val MAX_DIAGRAM_IMAGE_BYTES = 8 * 1024 * 1024
    }
}
