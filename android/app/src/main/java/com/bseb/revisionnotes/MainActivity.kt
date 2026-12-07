package com.bseb.revisionnotes

import android.annotation.SuppressLint
import android.content.Intent
import android.content.res.ColorStateList
import android.content.res.Configuration
import android.graphics.Color
import android.graphics.Typeface
import android.net.Uri
import android.os.Bundle
import android.util.Log
import android.text.Editable
import android.text.TextWatcher
import android.util.Base64
import android.util.TypedValue
import android.view.View
import android.view.ViewGroup
import android.view.HapticFeedbackConstants
import android.widget.CompoundButton
import android.webkit.JavascriptInterface
import android.webkit.WebSettings
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.AdapterView
import android.widget.ArrayAdapter
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.SeekBar
import android.widget.TextView
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.lifecycle.lifecycleScope
import androidx.webkit.WebSettingsCompat
import androidx.webkit.WebViewFeature
import com.google.android.material.button.MaterialButtonToggleGroup
import com.bseb.revisionnotes.databinding.ActivityMainBinding
import com.bseb.revisionnotes.databinding.DialogPrintStudioBinding
import com.bseb.revisionnotes.databinding.DialogSearchablePickerBinding
import com.google.android.material.bottomsheet.BottomSheetDialog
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
 * Primary native Android controller for BSEB Notes Studio.
 * Coordinates:
 * - Slim 46dp top app bar with app title on left and Settings + A4 PDF on right (zero slide-out sidebar)
 * - Consolidated Dropdown Selector Bar + Quick-Action Utility Strip inside the A4 Notes & PDF tab
 * - 3-Tab Bottom Navigation (Tab 1: Test Dashboard, Tab 2: A4 Notes & PDF, Tab 3: Live CBT & 2018-2026 Model Sets)
 * - Live AMOLED Pitch-Black (#000000) / Crisp Pure White (#FFFFFF) / System theme switching without state loss
 * - Pure-White (#FFFFFF) BottomSheetDialog Print Optimizer Studio & offline A4 PDF export (always pure white)
 */
class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private lateinit var repository: NotesRepository

    private var subjectSummaries: List<SubjectSummaryModel> = emptyList()
    private var activeSubject: SubjectFullModel? = null
    private var activeScope: ExportScope = ExportScope.SINGLE
    private var activeUnitId: String = ""
    private var activeChapterId: Int = 1

    private var activeTabId: Int = R.id.nav_dashboard
    private var printState: PrintOptimizerState = PrintOptimizerState()
    private var activeSubjectSummary: SubjectSummaryModel? = null
    private var pendingDiagramSlotId: String? = null
    private var pendingTestLaunchPayload: String? = null
    private var testsWebViewReady: Boolean = false
    private var dashboardWebViewReady: Boolean = false
    private var notesRenderedOnce: Boolean = false
    private var notesDocumentReady: Boolean = false
    private var dashboardPortalLoaded: Boolean = false
    private var testsPortalLoaded: Boolean = false
    private var suppressSpinnerCallbacks: Boolean = false
    private var isProgrammaticTabSelect: Boolean = false
    private var isSyncingStudioModal: Boolean = false
    private var isSyncingInlinePrintBar: Boolean = false
    private var activeLanguageSubject: ActiveLanguageSubject = ActiveLanguageSubject.HINDI
    private var subjectLoadJob: Job? = null
    private var notesRenderJob: Job? = null
    private var testsPortalLoadJob: Job? = null
    private var pendingNotesAction: (() -> Unit)? = null
    private var renderRequestId: Int = 0
    private var expectedNotesUrl: String? = null
    private var rendererRecoveryAttempts: Int = 0
    private var refreshPrintDefaultsOnResume: Boolean = false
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
                            "Please allow 'Install unknown apps' for BSEB Notes Studio to finish updating.",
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
        printState = AppPreferences.buildInitialPrintState(this)
        activeLanguageSubject = AppPreferences.getActiveLanguageSubject(this)
        appliedOtaBundleVersion = AppPreferences.getOtaBundleVersion(this)

        runUiSafely("Initialize WebView") { configureWebViews() }
        setupTopBar()
        setupNotesDropdownBarAndUtilities()
        setupBottomNavigation()
        setupBackHandler()

        switchTab(R.id.nav_dashboard)
        runUiSafely("Apply app theme") { applyLiveThemeToUi() }

        lifecycleScope.launch {
            try {
                val summaries = withContext(Dispatchers.IO) {
                    repository.getSubjectSummaries()
                }
                subjectSummaries = summaries
                populateDropdownAdapters()
                val visible = visibleSubjectSummaries()
                val savedDefault = AppPreferences.getDefaultSubjectId(this@MainActivity)
                val initialSubjectId = visible.firstOrNull { it.id == savedDefault }?.id
                    ?: visible.firstOrNull()?.id
                if (initialSubjectId != null) {
                    loadSubject(initialSubjectId, initialChapterId = 1, switchToNotes = false)
                }
                loadDashboardPortal()
                runBackgroundOtaSync()
                runStartupApkUpdateCheck()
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

        val printDefaultsChanged = if (refreshPrintDefaultsOnResume) {
            refreshPrintDefaultsOnResume = false
            val refreshedPrintState = printState.copy(
                orientation = AppPreferences.getDefaultPdfOrientation(this),
                columnCount = AppPreferences.getDefaultPdfColumns(this),
                realPhysicalScale = AppPreferences.isDefaultPhysicalRulerEnabled(this),
                studentFooterLabel = AppPreferences.getPdfFooterLabel(this),
                studyMedium = savedMedium,
                useHandwrittenFont = savedHandwritten,
                pyqFilterMode = savedPyqFilter
            )
            (refreshedPrintState != printState).also { printState = refreshedPrintState }
        } else {
            val refreshedPrintState = printState.copy(
                studyMedium = savedMedium,
                useHandwrittenFont = savedHandwritten,
                pyqFilterMode = savedPyqFilter
            )
            (refreshedPrintState != printState).also { printState = refreshedPrintState }
        }
        runUiSafely("Refresh app UI") {
            applyLiveThemeToUi()
            applyMediumLocalizationToChrome()
            syncInlinePrintBarViews()
            updateChapterUnitPickerLabel()
            updateKeepScreenAwake()
            if (langSubjectChanged) {
                populateDropdownAdapters()
                val curSubId = activeSubject?.id
                if (curSubId != null && !AppPreferences.isSubjectEnabled(this, curSubId)) {
                    loadSubject(savedLangSubject.prefValue, initialChapterId = 1, switchToNotes = false)
                }
            }
            if (mediumChanged || langSubjectChanged) {
                pushNativeStateToWebViews()
            }
            if (printDefaultsChanged && activeSubject != null && activeTabId == R.id.nav_notes) {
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
        }
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        runUiSafely("Refresh app theme") { applyLiveThemeToUi() }
    }

    private fun openSettingsScreen() {
        refreshPrintDefaultsOnResume = true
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

    private fun buildThemedSpinnerAdapter(items: List<String>, dark: Boolean): ArrayAdapter<String> {
        val primaryInk = if (dark) Color.WHITE else ContextCompat.getColor(this, R.color.text_primary_light)
        val dropdownBg = if (dark) Color.parseColor("#0B0C0E") else Color.WHITE
        return object : ArrayAdapter<String>(this, android.R.layout.simple_spinner_item, items) {
            override fun getView(position: Int, convertView: View?, parent: ViewGroup): View {
                val tv = super.getView(position, convertView, parent) as TextView
                tv.setTextColor(primaryInk)
                tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f)
                tv.setTypeface(null, Typeface.BOLD)
                tv.maxLines = 1
                return tv
            }

            override fun getDropDownView(position: Int, convertView: View?, parent: ViewGroup): View {
                val tv = super.getDropDownView(position, convertView, parent) as TextView
                tv.setTextColor(primaryInk)
                tv.setBackgroundColor(dropdownBg)
                tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
                val pad = (12 * resources.displayMetrics.density).roundToInt()
                tv.setPadding(pad, pad, pad, pad)
                return tv
            }
        }
    }

    private fun populateDropdownAdapters() {
        val dark = AppPreferences.isDarkThemeActive(this)
        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        val visible = visibleSubjectSummaries()
        suppressSpinnerCallbacks = true
        try {
            val subjectLabels = visible.map { sub ->
                when {
                    sub.id == "urdu" -> if (isEn) "Urdu (${sub.nameHindi})" else "${sub.nameHindi} (${sub.nameEnglish})"
                    isEn -> "${sub.nameEnglish} (${sub.shortCode})"
                    else -> "${sub.nameHindi} (${sub.shortCode})"
                }
            }
            binding.spinnerSubject.adapter = buildThemedSpinnerAdapter(subjectLabels, dark)
            val activeSubIdx = visible.indexOfFirst { it.id == activeSubject?.id }.coerceAtLeast(0)
            if (subjectLabels.isNotEmpty()) {
                binding.spinnerSubject.setSelection(activeSubIdx, false)
            }

            val isUrdu = activeSubject?.id == "urdu"
            val scopeLabels = when {
                isUrdu -> listOf("۱ سبق (Single Chapter)", "مکمل اکائی (Complete Unit)", "مکمل کتاب (Full Book)")
                isEn -> listOf("Single Chapter", "Complete Unit", "Full Subject Book")
                else -> listOf("1 अध्याय (Single Chapter)", "पूर्ण इकाई (Complete Unit)", "पूरी पुस्तक (Full Subject Book)")
            }
            binding.spinnerScope.adapter = buildThemedSpinnerAdapter(scopeLabels, dark)
            val scopeIdx = when (activeScope) {
                ExportScope.SINGLE -> 0
                ExportScope.UNIT -> 1
                ExportScope.BOOK -> 2
            }
            binding.spinnerScope.setSelection(scopeIdx, false)
        } finally {
            suppressSpinnerCallbacks = false
        }
    }

    private fun applyLiveThemeToUi() {
        val dark = AppPreferences.isDarkThemeActive(this)

        val topBarBg = if (dark) Color.BLACK else ContextCompat.getColor(this, R.color.brand_topbar)
        val surfaceBg = if (dark) Color.BLACK else ContextCompat.getColor(this, R.color.surface_light_alt)
        val panelBg = if (dark) Color.BLACK else Color.WHITE
        val inputBg = if (dark) Color.parseColor("#111315") else ContextCompat.getColor(this, R.color.surface_light_alt)
        val borderColor = if (dark) Color.parseColor("#222222") else ContextCompat.getColor(this, R.color.border_light)
        val primaryInk = if (dark) Color.WHITE else ContextCompat.getColor(this, R.color.text_primary_light)
        val secondaryInk = if (dark) Color.parseColor("#9CA3AF") else ContextCompat.getColor(this, R.color.text_secondary_light)
        val accentColor = if (dark) Color.parseColor("#5EEAD4") else ContextCompat.getColor(this, R.color.brand_topbar)

        WindowInsetsControllerCompat(window, binding.rootContainer).apply {
            isAppearanceLightStatusBars = false
            isAppearanceLightNavigationBars = !dark
        }

        binding.topAppBar.setBackgroundColor(topBarBg)
        binding.rootContainer.setBackgroundColor(surfaceBg)

        // Theme-aware Consolidated Dropdown Bar inside A4 Notes Tab
        binding.notesControlStrip.setBackgroundColor(panelBg)
        binding.notesControlDivider.setBackgroundColor(borderColor)
        binding.subjectSpinnerFrame.setBackgroundColor(inputBg)
        binding.scopeSpinnerFrame.setBackgroundColor(inputBg)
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

        val outlinedUtilityButtons = listOf(
            binding.btnJumpTheory,
            binding.btnJumpTables,
            binding.btnJumpPyqs,
            binding.btnToggleChapterSearch,
            binding.btnBookmarkChapter
        )
        outlinedUtilityButtons.forEach { btn ->
            btn.setTextColor(primaryInk)
            btn.strokeColor = ColorStateList.valueOf(borderColor)
        }
        binding.btnToggleInlinePrint.backgroundTintList = ColorStateList.valueOf(
            if (dark) Color.parseColor("#0F4C5C") else ContextCompat.getColor(this, R.color.brand_topbar)
        )
        binding.btnNotesExportPdf.backgroundTintList = ColorStateList.valueOf(
            if (dark) Color.parseColor("#059669") else ContextCompat.getColor(this, R.color.accent_emerald)
        )

        // Theme inline collapsible Print Controls bar
        binding.layoutInlinePrintBar.setBackgroundColor(inputBg)
        binding.tvInlineFontSize.setTextColor(primaryInk)
        listOf(
            binding.btnInlineFontClean,
            binding.btnInlineFontKalam,
            binding.btnInlineCol1,
            binding.btnInlineCol2,
            binding.btnInlineFontMinus,
            binding.btnInlineFontPlus,
            binding.btnInlinePyqAll,
            binding.btnInlinePyqVvi,
            binding.btnInlinePyqUnique,
            binding.btnInlineInkFull,
            binding.btnInlineInkEco,
            binding.btnInlineInkBw
        ).forEach { btn ->
            btn.setTextColor(primaryInk)
            btn.strokeColor = ColorStateList.valueOf(borderColor)
        }
        binding.btnInlineMoreStudio.setTextColor(accentColor)
        syncInlinePrintBarViews()

        populateDropdownAdapters()
        updateBookmarkButtonUi()

        binding.bottomNav.setBackgroundColor(panelBg)
        val navIconColors = ColorStateList(
            arrayOf(intArrayOf(android.R.attr.state_checked), intArrayOf()),
            intArrayOf(accentColor, secondaryInk)
        )
        binding.bottomNav.itemIconTintList = navIconColors
        binding.bottomNav.itemTextColor = navIconColors

        binding.dashboardWebView.setBackgroundColor(surfaceBg)
        binding.testsWebView.setBackgroundColor(surfaceBg)
        // notesWebView ALWAYS stays pure white #FFFFFF for A4 print fidelity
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

    private fun updateInlinePrintToggleButtonLabel() {
        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        val expanded = binding.layoutInlinePrintBar.visibility == View.VISIBLE
        val arrow = if (expanded) "▴" else "▾"
        binding.btnToggleInlinePrint.text = if (isEn) "🎛️ Print Controls $arrow" else "🎛️ प्रिंट कंट्रोल $arrow"
    }

    private fun applyMediumLocalizationToChrome() {
        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        updateTopBarTitleForTab(activeTabId)
        binding.bottomNav.menu.findItem(R.id.nav_dashboard)?.title = if (isEn) "Dashboard" else "डैशबोर्ड"
        binding.bottomNav.menu.findItem(R.id.nav_notes)?.title = if (isEn) "A4 Notes" else "A4 नोट्स"
        binding.bottomNav.menu.findItem(R.id.nav_tests)?.title = if (isEn) "Tests & Sets" else "टेस्ट व सेट्स"
        updateInlinePrintToggleButtonLabel()
        binding.btnNotesExportPdf.text = if (isEn) "📄 A4 PDF" else "📄 A4 पीडीएफ"
        binding.btnJumpTheory.text = if (isEn) "Theory & Facts" else "थ्योरी व नोट्स"
        binding.btnJumpTables.text = if (isEn) "Tables & SVGs" else "सारणी व चित्र"
        binding.btnJumpPyqs.text = if (isEn) "2011–2026 PYQs" else "2011–2026 PYQ"
        binding.btnToggleChapterSearch.text = if (isEn) "🔍 Search" else "🔍 खोजें"
        binding.etChapterSearchInput.hint = if (isEn) "Search inside chapter..." else "अध्याय में खोजें..."
        syncInlinePrintBarViews()
    }

    private fun updateTopBarTitleForTab(tabId: Int) {
        val isEn = printState.studyMedium == StudyMedium.ENGLISH
        binding.tvTopBarTitle.text = when (tabId) {
            R.id.nav_notes -> if (isEn) "A4 Notes & PDF" else "A4 नोट्स और PDF"
            R.id.nav_tests -> if (isEn) "Live Test & Sets" else "लाइव टेस्ट और मॉडल सेट्स"
            else -> if (isEn) "Test Dashboard" else "टेस्ट डैशबोर्ड"
        }
    }

    private fun persistAndRenderPrintState() {
        AppPreferences.savePrintState(this, printState)
        syncInlinePrintBarViews()
        activeStudioBinding?.let { syncStudioModalViews(it) }
        if (activeSubject != null && activeTabId == R.id.nav_notes) {
            renderNotesDocument()
        }
    }

    private fun syncInlinePrintBarViews() {
        isSyncingInlinePrintBar = true
        try {
            binding.inlineFontToggleGroup.check(
                if (printState.useHandwrittenFont) R.id.btnInlineFontKalam else R.id.btnInlineFontClean
            )
            binding.inlineColToggleGroup.check(
                if (printState.columnCount == 1) R.id.btnInlineCol1 else R.id.btnInlineCol2
            )
            binding.tvInlineFontSize.text = "${printState.fontSizePx.roundToInt()}px"
            binding.inlinePyqToggleGroup.check(
                when (printState.pyqFilterMode) {
                    PyqFilterMode.REPEATED_VVI -> R.id.btnInlinePyqVvi
                    PyqFilterMode.UNIQUE_ONLY -> R.id.btnInlinePyqUnique
                    PyqFilterMode.ALL -> R.id.btnInlinePyqAll
                }
            )
            binding.inlineInkToggleGroup.check(
                when (printState.inkMode) {
                    InkMode.ECO_COLOR -> R.id.btnInlineInkEco
                    InkMode.PURE_BW -> R.id.btnInlineInkBw
                    InkMode.FULL_COLOR -> R.id.btnInlineInkFull
                }
            )

            val dark = AppPreferences.isDarkThemeActive(this)
            val activeAccent = if (dark) Color.parseColor("#5EEAD4") else ContextCompat.getColor(this, R.color.brand_topbar)
            val mutedInk = if (dark) Color.parseColor("#9CA3AF") else ContextCompat.getColor(this, R.color.text_secondary_light)
            val borderColor = if (dark) Color.parseColor("#222222") else ContextCompat.getColor(this, R.color.border_light)

            fun styleToggleBtn(btn: com.google.android.material.button.MaterialButton, on: Boolean, label: String) {
                btn.text = if (on) "✓ $label" else label
                btn.setTextColor(if (on) activeAccent else mutedInk)
                btn.strokeColor = ColorStateList.valueOf(if (on) activeAccent else borderColor)
            }

            val pyqsOn = printState.includeObjectivePyqs || printState.includeShortPyqs || printState.includeLongPyqs
            val isEn = printState.studyMedium == StudyMedium.ENGLISH
            styleToggleBtn(binding.btnInlineToggleTheory, printState.includeTheory, if (isEn) "Theory" else "थ्योरी")
            styleToggleBtn(binding.btnInlineToggleDiagrams, printState.includeDiagrams, if (isEn) "Diagrams" else "चित्र/ग्राफ़")
            styleToggleBtn(binding.btnInlineTogglePyqs, pyqsOn, "PYQs")
            styleToggleBtn(binding.btnInlineToggleHideAns, printState.hideAnswers, if (isEn) "Hide Ans" else "उत्तर छिपाएँ")
            binding.btnInlineMoreStudio.text = if (isEn) "More ⚙" else "अधिक ⚙"
        } finally {
            isSyncingInlinePrintBar = false
        }
    }

    private fun setupNotesDropdownBarAndUtilities() {
        binding.spinnerSubject.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) {
                if (suppressSpinnerCallbacks) return
                val selected = visibleSubjectSummaries().getOrNull(position) ?: return
                if (selected.id != activeSubject?.id) {
                    loadSubject(selected.id, initialChapterId = 1, switchToNotes = false)
                }
            }

            override fun onNothingSelected(parent: AdapterView<*>?) = Unit
        }

        binding.spinnerScope.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) {
                if (suppressSpinnerCallbacks) return
                val nextScope = when (position) {
                    1 -> ExportScope.UNIT
                    2 -> ExportScope.BOOK
                    else -> ExportScope.SINGLE
                }
                if (nextScope != activeScope) {
                    activeScope = nextScope
                    updateChapterUnitPickerLabel()
                    loadSelectedSubjectChapters()
                }
            }

            override fun onNothingSelected(parent: AdapterView<*>?) = Unit
        }

        setSafeClickListener(binding.btnChapterUnitPicker, "Open chapter selector") {
            showSearchableChapterUnitPicker()
        }

        setSafeClickListener(binding.btnToggleInlinePrint, "Toggle inline print controls") {
            val showing = binding.layoutInlinePrintBar.visibility == View.VISIBLE
            binding.layoutInlinePrintBar.visibility = if (showing) View.GONE else View.VISIBLE
            updateInlinePrintToggleButtonLabel()
            if (!showing) syncInlinePrintBarViews()
        }

        setSafeClickListener(binding.btnNotesExportPdf, "Export A4 PDF") {
            runWhenNotesReady { triggerPrintManagerExport() }
        }

        binding.inlineFontToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked || isSyncingInlinePrintBar) return@addOnButtonCheckedListener
            runUiSafely("Change font style") {
                val handwritten = checkedId == R.id.btnInlineFontKalam
                if (handwritten != printState.useHandwrittenFont) {
                    printState = printState.copy(useHandwrittenFont = handwritten)
                    persistAndRenderPrintState()
                }
            }
        }

        binding.inlineColToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked || isSyncingInlinePrintBar) return@addOnButtonCheckedListener
            runUiSafely("Change column layout") {
                val cols = if (checkedId == R.id.btnInlineCol1) 1 else 2
                if (cols != printState.columnCount) {
                    printState = printState.copy(columnCount = cols)
                    persistAndRenderPrintState()
                }
            }
        }

        setSafeClickListener(binding.btnInlineFontMinus, "Decrease font size") {
            val next = (printState.fontSizePx - 0.5f).coerceIn(8.5f, 14.5f)
            printState = printState.copy(fontSizePx = next)
            persistAndRenderPrintState()
        }

        setSafeClickListener(binding.btnInlineFontPlus, "Increase font size") {
            val next = (printState.fontSizePx + 0.5f).coerceIn(8.5f, 14.5f)
            printState = printState.copy(fontSizePx = next)
            persistAndRenderPrintState()
        }

        binding.inlinePyqToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked || isSyncingInlinePrintBar) return@addOnButtonCheckedListener
            runUiSafely("Change PYQ filter") {
                val mode = when (checkedId) {
                    R.id.btnInlinePyqVvi -> PyqFilterMode.REPEATED_VVI
                    R.id.btnInlinePyqUnique -> PyqFilterMode.UNIQUE_ONLY
                    else -> PyqFilterMode.ALL
                }
                if (mode != printState.pyqFilterMode) {
                    printState = printState.copy(pyqFilterMode = mode)
                    persistAndRenderPrintState()
                }
            }
        }

        binding.inlineInkToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked || isSyncingInlinePrintBar) return@addOnButtonCheckedListener
            runUiSafely("Change PDF color mode") {
                val mode = when (checkedId) {
                    R.id.btnInlineInkEco -> InkMode.ECO_COLOR
                    R.id.btnInlineInkBw -> InkMode.PURE_BW
                    else -> InkMode.FULL_COLOR
                }
                if (mode != printState.inkMode) {
                    printState = printState.copy(inkMode = mode)
                    persistAndRenderPrintState()
                }
            }
        }

        setSafeClickListener(binding.btnInlineToggleTheory, "Toggle Theory section") {
            printState = printState.copy(includeTheory = !printState.includeTheory)
            persistAndRenderPrintState()
        }
        setSafeClickListener(binding.btnInlineToggleDiagrams, "Toggle Diagrams section") {
            printState = printState.copy(includeDiagrams = !printState.includeDiagrams)
            persistAndRenderPrintState()
        }
        setSafeClickListener(binding.btnInlineTogglePyqs, "Toggle PYQs section") {
            val currentlyOn = printState.includeObjectivePyqs || printState.includeShortPyqs || printState.includeLongPyqs
            val nextOn = !currentlyOn
            printState = printState.copy(
                includeObjectivePyqs = nextOn,
                includeShortPyqs = nextOn,
                includeLongPyqs = nextOn
            )
            persistAndRenderPrintState()
        }
        setSafeClickListener(binding.btnInlineToggleHideAns, "Toggle Hide Answers") {
            printState = printState.copy(hideAnswers = !printState.hideAnswers)
            persistAndRenderPrintState()
        }
        setSafeClickListener(binding.btnInlineMoreStudio, "Open full Print Studio") {
            showPrintStudioModal()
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
        val sub = activeSubject
        if (sub == null) {
            binding.tvActiveChapterUnitLabel.text = "Select Chapter"
            return
        }
        val chapterSummaries = activeSubjectSummary?.chapterSummaries.orEmpty()
        val isUrdu = sub.id == "urdu"
        val useEnglish = printState.studyMedium == StudyMedium.ENGLISH && AppPreferences.supportsMediumToggle(sub.id)
        val label = when (activeScope) {
            ExportScope.BOOK -> when {
                isUrdu -> "${sub.nameHindi} · مکمل کتاب (${chapterSummaries.size} اسباق)"
                useEnglish -> "${sub.nameEnglish} · Complete Book (${chapterSummaries.size} Chapters)"
                else -> "${sub.nameHindi} · पूरी पुस्तक (${chapterSummaries.size} Chapters)"
            }
            ExportScope.UNIT -> {
                val u = sub.units.firstOrNull { it.id == activeUnitId } ?: sub.units.firstOrNull()
                if (u != null) {
                    when {
                        isUrdu -> "${u.roman}: ${u.titleHindi} (${u.bsebWeightage})"
                        useEnglish -> "Unit ${u.roman}: ${u.titleEnglish.ifBlank { u.titleHindi }} (${u.bsebWeightage})"
                        else -> "इकाई ${u.roman}: ${u.titleHindi} (${u.bsebWeightage})"
                    }
                } else {
                    if (useEnglish) sub.nameEnglish else sub.nameHindi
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
                    if (useEnglish) sub.nameEnglish else sub.nameHindi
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
            put("studyMedium", printState.studyMedium.prefValue)
            put("activeLanguageSubject", AppPreferences.getActiveLanguageSubject(this@MainActivity).prefValue)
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
        if (dashboardWebViewReady) {
            pushNativeStateToWebView(binding.dashboardWebView)
        }
        if (testsWebViewReady) {
            pushNativeStateToWebView(binding.testsWebView)
        }
    }

    private fun updateBookmarkButtonUi() {
        val sub = activeSubject ?: return
        val bookmarked = AppPreferences.isChapterBookmarked(this, sub.id, activeChapterId)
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

    private fun showSearchableChapterUnitPicker() {
        val sub = activeSubject ?: return
        val summary = activeSubjectSummary ?: return
        val chapters = summary.chapterSummaries
        val dialog = BottomSheetDialog(this)
        val pBind = DialogSearchablePickerBinding.inflate(layoutInflater)
        dialog.setContentView(pBind.root)

        val dark = AppPreferences.isDarkThemeActive(this)
        val panelBg = if (dark) Color.BLACK else Color.WHITE
        val inputBg = if (dark) Color.parseColor("#111315") else ContextCompat.getColor(this, R.color.surface_light_alt)
        val primaryInk = if (dark) Color.WHITE else ContextCompat.getColor(this, R.color.text_primary_light)
        val secondaryInk = if (dark) Color.parseColor("#9CA3AF") else ContextCompat.getColor(this, R.color.text_secondary_light)
        val brandInk = if (dark) Color.parseColor("#5EEAD4") else ContextCompat.getColor(this, R.color.brand_topbar)
        val highlightBg = if (dark) Color.parseColor("#0B262B") else Color.parseColor("#E6F2F5")

        val isUrdu = summary.id == "urdu"
        pBind.pickerRoot.setBackgroundColor(panelBg)
        pBind.tvPickerTitle.text = if (isUrdu) "${summary.nameHindi} — ابواب اور اسباق" else "${summary.nameHindi} — Unit & Chapter Picker"
        pBind.tvPickerTitle.setTextColor(primaryInk)
        pBind.btnClosePicker.setTextColor(secondaryInk)
        pBind.etPickerSearch.setBackgroundColor(inputBg)
        pBind.etPickerSearch.setTextColor(primaryInk)
        pBind.etPickerSearch.setHintTextColor(secondaryInk)
        pBind.etPickerSearch.hint = if (isUrdu) "🔍 سبق یا باب تلاش کریں..." else "🔍 Filter units or chapters..."
        setSafeClickListener(pBind.btnClosePicker, "Close chapter selector") { dialog.dismiss() }

        val dp = resources.displayMetrics.density
        val padH = (10 * dp).roundToInt()
        val padV = (9 * dp).roundToInt()

        fun renderPickerItems(rawQuery: String) {
            val query = rawQuery.trim().lowercase()
            pBind.pickerItemsContainer.removeAllViews()

            if (summary.units.isNotEmpty()) {
                for (unit in summary.units) {
                    val unitChapters = chapters.filter { ch ->
                        unit.chapterIds.contains(ch.id) && (
                            query.isEmpty() ||
                                ch.titleHindi.lowercase().contains(query) ||
                                ch.titleEnglish.lowercase().contains(query) ||
                                unit.titleHindi.lowercase().contains(query) ||
                                "ch ${ch.id}".contains(query) ||
                                "${ch.id}".contains(query)
                            )
                    }
                    if (query.isNotEmpty() && unitChapters.isEmpty()) continue

                    val isUnitSelected = activeScope == ExportScope.UNIT && activeUnitId == unit.id
                    val unitRow = TextView(this).apply {
                        text = if (isUrdu) {
                            "${unit.roman}: ${unit.titleHindi} (${unit.bsebWeightage})"
                        } else {
                            "इकाई ${unit.roman}: ${unit.titleHindi} (${unit.bsebWeightage})"
                        }
                        layoutDirection = if (isUrdu) View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR
                        setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
                        setTypeface(null, Typeface.BOLD)
                        setTextColor(brandInk)
                        setPadding(padH, (10 * dp).roundToInt(), padH, (5 * dp).roundToInt())
                        setBackgroundColor(if (isUnitSelected) highlightBg else Color.TRANSPARENT)
                        setOnClickListener {
                            runUiSafely("Select unit") {
                                activeUnitId = unit.id
                                activeScope = ExportScope.UNIT
                                populateDropdownAdapters()
                                updateChapterUnitPickerLabel()
                                loadSelectedSubjectChapters()
                                dialog.dismiss()
                            }
                        }
                    }
                    pBind.pickerItemsContainer.addView(unitRow)

                    for (ch in unitChapters) {
                        val isSelected = activeScope == ExportScope.SINGLE && activeChapterId == ch.id
                        val chRow = TextView(this).apply {
                            text = if (isUrdu) "سبق ${ch.id}. ${ch.titleHindi}" else "Ch ${ch.id}. ${ch.titleHindi}"
                            layoutDirection = if (isUrdu) View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR
                            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
                            setTypeface(null, if (isSelected) Typeface.BOLD else Typeface.NORMAL)
                            setTextColor(if (isSelected) brandInk else primaryInk)
                            setPadding((16 * dp).roundToInt(), padV, padH, padV)
                            setBackgroundColor(if (isSelected) highlightBg else Color.TRANSPARENT)
                            setOnClickListener {
                                runUiSafely("Select chapter") {
                                    activeChapterId = ch.id
                                    activeUnitId = ch.unitId
                                    activeScope = ExportScope.SINGLE
                                    populateDropdownAdapters()
                                    updateChapterUnitPickerLabel()
                                    updateBookmarkButtonUi()
                                    loadSelectedSubjectChapters()
                                    dialog.dismiss()
                                }
                            }
                        }
                        pBind.pickerItemsContainer.addView(chRow)
                    }
                }
            } else {
                for (ch in chapters) {
                    if (query.isNotEmpty() && !ch.titleHindi.lowercase().contains(query) && !ch.titleEnglish.lowercase().contains(query)) {
                        continue
                    }
                    val isSelected = activeScope == ExportScope.SINGLE && activeChapterId == ch.id
                    val chRow = TextView(this).apply {
                        text = if (isUrdu) "سبق ${ch.id}. ${ch.titleHindi}" else "Ch ${ch.id}. ${ch.titleHindi}"
                        setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
                        setTextColor(if (isSelected) brandInk else primaryInk)
                        setPadding(padH, padV, padH, padV)
                        setBackgroundColor(if (isSelected) highlightBg else Color.TRANSPARENT)
                        setOnClickListener {
                            runUiSafely("Select chapter") {
                                activeChapterId = ch.id
                                activeUnitId = ch.unitId
                                activeScope = ExportScope.SINGLE
                                populateDropdownAdapters()
                                updateChapterUnitPickerLabel()
                                updateBookmarkButtonUi()
                                loadSelectedSubjectChapters()
                                dialog.dismiss()
                            }
                        }
                    }
                    pBind.pickerItemsContainer.addView(chRow)
                }
            }

            if (pBind.pickerItemsContainer.childCount == 0) {
                val empty = TextView(this).apply {
                    text = if (isUrdu) "کوئی سبق نہیں ملا" else "कोई अध्याय नहीं मिला"
                    setTextColor(secondaryInk)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f)
                    setPadding(padH, padH, padH, padH)
                }
                pBind.pickerItemsContainer.addView(empty)
            }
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
                if (binding.chapterSearchBar.visibility == View.VISIBLE) {
                    closeChapterSearchBar()
                } else if (activeTabId != R.id.nav_dashboard) {
                    binding.bottomNav.selectedItemId = R.id.nav_dashboard
                } else {
                    finish()
                }
            }
        })
    }

    private fun switchTab(tabId: Int) {
        if (tabId !in setOf(R.id.nav_dashboard, R.id.nav_notes, R.id.nav_tests)) return
        activeTabId = tabId
        updateKeepScreenAwake()
        updateTopBarTitleForTab(tabId)
        binding.dashboardWebView.visibility = if (tabId == R.id.nav_dashboard) View.VISIBLE else View.GONE
        binding.notesTabContainer.visibility = if (tabId == R.id.nav_notes) View.VISIBLE else View.GONE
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
                if (activeSubjectSummary == null) {
                    if (subjectSummaries.isEmpty()) showNotesUnavailableMessage()
                } else if (activeSubject?.chapters.isNullOrEmpty()) {
                    if (subjectLoadJob?.isActive != true) loadSelectedSubjectChapters()
                } else if (!notesRenderedOnce) {
                    renderNotesDocument()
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
        val targetChapter = summary.chapterSummaries.firstOrNull { it.id == initialChapterId }
            ?: summary.chapterSummaries.firstOrNull()
        activeChapterId = targetChapter?.id ?: 1
        activeUnitId = targetChapter?.unitId ?: summary.units.firstOrNull()?.id.orEmpty()
        notesRenderedOnce = false
        notesDocumentReady = false

        populateDropdownAdapters()
        syncInlinePrintBarViews()
        updateChapterUnitPickerLabel()
        updateBookmarkButtonUi()

        if (switchToNotes) {
            switchTab(R.id.nav_notes)
        } else if (activeTabId == R.id.nav_notes) {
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

        updateStudioEstimateBanner()
        binding.tvSearchMatchCount.text = ""

        val dm = resources.displayMetrics
        val density = dm.density.takeIf { it.isFinite() && it > 0f } ?: 1.0f
        val xdpi = dm.xdpi.takeIf { it.isFinite() && it > 72f } ?: (160f * density)
        val ydpi = dm.ydpi.takeIf { it.isFinite() && it > 72f } ?: (160f * density)
        val cssPxPerMmX = (xdpi / 25.4f) / density
        val cssPxPerMmY = (ydpi / 25.4f) / density
        val requestedState = printState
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

    private fun showPrintStudioModal() {
        if (activeSubject?.chapters.isNullOrEmpty()) {
            showActionError("Wait for the selected chapter to finish loading before opening Print Studio.")
            return
        }
        val dialog = BottomSheetDialog(this)
        val modalBinding = DialogPrintStudioBinding.inflate(layoutInflater)
        dialog.setContentView(modalBinding.root)
        dialog.setOnShowListener {
            val actions = modalBinding.studioExportActions
            val originalBottomPadding = actions.paddingBottom
            ViewCompat.setOnApplyWindowInsetsListener(actions) { view, insets ->
                val bottomInset = insets.getInsets(WindowInsetsCompat.Type.systemBars()).bottom
                val extraPadding = (16 * resources.displayMetrics.density).roundToInt()
                view.setPadding(
                    view.paddingLeft,
                    view.paddingTop,
                    view.paddingRight,
                    originalBottomPadding + bottomInset + extraPadding
                )
                insets
            }
            dialog.window?.decorView?.let { ViewCompat.requestApplyInsets(it) }
        }
        activeStudioBinding = modalBinding
        activeStudioDialog = dialog

        syncStudioModalViews(modalBinding)
        refreshSubjectSmartToolsVisibility()

        setSafeClickListener(modalBinding.btnCloseStudioModal, "Close Print Studio") { dialog.dismiss() }

        setSafeClickListener(modalBinding.btnPresetPocket, "Apply Pocket preset") {
            printState = PrintOptimizerManager.pocketPreset(printState.orientation).copy(
                studentFooterLabel = printState.studentFooterLabel,
                studyMedium = printState.studyMedium,
                useHandwrittenFont = printState.useHandwrittenFont,
                pyqFilterMode = printState.pyqFilterMode,
                includeExpected2027 = printState.includeExpected2027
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
                includeExpected2027 = printState.includeExpected2027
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
                includeExpected2027 = printState.includeExpected2027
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
                updateStudioEstimateBanner()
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

        setSafeToggleListener(modalBinding.scaleToggleGroup, "Change ruler scale") { checkedId, isChecked ->
            if (!isChecked) return@setSafeToggleListener
            val real = checkedId == R.id.btnScaleReal
            if (real != printState.realPhysicalScale) {
                printState = printState.copy(realPhysicalScale = real)
                renderNotesDocument()
                if (real) {
                    switchTab(R.id.nav_notes)
                }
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
                updateStudioEstimateBanner()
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
                    updateStudioEstimateBanner()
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
            syncInlinePrintBarViews()
            dialog.dismiss()
            runWhenNotesReady { triggerPrintManagerExport() }
        }

        setSafeClickListener(modalBinding.btnSilentA4Pdf, "Export A4 PDF") {
            AppPreferences.savePrintState(this, printState)
            syncInlinePrintBarViews()
            dialog.dismiss()
            runWhenNotesReady { triggerA4SaveExport() }
        }

        dialog.setOnDismissListener {
            AppPreferences.savePrintState(this, printState)
            syncInlinePrintBarViews()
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
            b.scaleToggleGroup.check(
                if (printState.realPhysicalScale) R.id.btnScaleReal else R.id.btnScaleFit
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

        updateStudioEstimateBanner()
    }

    private fun refreshSubjectSmartToolsVisibility() {
        val tools = activeStudioBinding ?: return
        val subjectId = activeSubjectSummary?.id
        val showPhysicsOrMath = subjectId == "physics" || subjectId == "mathematics"
        tools.layoutPhysicsMathTools.visibility = if (showPhysicsOrMath) View.VISIBLE else View.GONE
        tools.cbIncludeFormulas.visibility = if (showPhysicsOrMath) View.VISIBLE else View.GONE
        tools.cbIncludeUnitsDimensions.visibility = if (subjectId == "physics") View.VISIBLE else View.GONE
    }

    private fun updateStudioEstimateBanner() {
        val chapters = getSelectedChapters()
        val est = PrintOptimizerManager.estimatePrintCost(chapters, printState)
        val orientTag = if (printState.isLandscape) "Landscape" else "Portrait"
        activeStudioBinding?.tvModalPrintEstimate?.text =
            "~${est.pages} A4 Pages ($orientTag) | ₹${est.bwCostInr} B&W / ₹${est.colorCostInr} Color · ${est.duplexSheets} Sheets"
    }

    private fun buildExportFileName(): String {
        val sub = activeSubject ?: return "BSEB_Notes_A4.pdf"
        val orient = if (printState.isLandscape) "Landscape" else "Portrait"
        return when (activeScope) {
            ExportScope.SINGLE -> "BSEB_${sub.shortCode}_Ch${activeChapterId}_${orient}_A4.pdf"
            ExportScope.UNIT -> "BSEB_${sub.shortCode}_${activeUnitId}_${orient}_A4.pdf"
            ExportScope.BOOK -> "BSEB_${sub.shortCode}_FullBook_${orient}_A4.pdf"
        }
    }

    private fun triggerPrintManagerExport() {
        if (!notesDocumentReady || activeSubject?.chapters.isNullOrEmpty()) {
            showActionError("Select an available subject before printing.")
            return
        }
        runUiSafely("Open A4 print dialog") {
            val jobName = buildExportFileName().removeSuffix(".pdf")
            PdfExportHelper.printWebView(this, binding.notesWebView, jobName, printState.isLandscape)
        }
    }

    private fun triggerA4SaveExport() {
        if (!notesDocumentReady || activeSubject?.chapters.isNullOrEmpty()) {
            showActionError("Select an available subject before exporting.")
            return
        }
        Toast.makeText(
            this,
            "Choose “Save as PDF” in the Android print dialog to save this A4 document.",
            Toast.LENGTH_LONG
        ).show()
        triggerPrintManagerExport()
    }

    private fun runWhenNotesReady(action: () -> Unit) {
        if (activeTabId != R.id.nav_notes) switchTab(R.id.nav_notes)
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
                populateDropdownAdapters()
                syncInlinePrintBarViews()
                updateChapterUnitPickerLabel()
                updateBookmarkButtonUi()
                pushNativeStateToWebViews()
                if (activeSubject != null && activeTabId == R.id.nav_notes) {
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
                populateDropdownAdapters()
                val curSubId = activeSubject?.id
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
                printState = updated.copy(studyMedium = AppPreferences.getStudyMedium(this@MainActivity))
                syncInlinePrintBarViews()
                if (activeSubject != null && activeTabId == R.id.nav_notes) {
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
        fun openChapterNotes(subjectId: String, chapterId: Int) {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                activeScope = ExportScope.SINGLE
                loadSubject(subjectId, initialChapterId = chapterId, switchToNotes = true)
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
                runUiSafely("Export A4 PDF") {
                    runWhenNotesReady { triggerPrintManagerExport() }
                }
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
                    populateDropdownAdapters()
                    if (activeSubjectSummary != null) {
                        loadSelectedSubjectChapters()
                    }
                    // Immediately reload Dashboard WebView with updated OTA exam_portal.html & JSONs
                    dashboardPortalLoaded = false
                    dashboardWebViewReady = false
                    loadDashboardPortal()
                    // Reload Tests WebView if it was already initialized so updated model papers & UI appear immediately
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

    private fun runBackgroundOtaSync() {
        lifecycleScope.launch(Dispatchers.IO) {
            try {
                val result = OtaBundleManager.checkAndSyncOtaBundle(this@MainActivity)
                if (result.status == OtaSyncResult.Status.UPDATED) {
                    withContext(Dispatchers.Main) {
                        if (isFinishing || isDestroyed) return@withContext
                        reloadAllPortalsAfterOtaUpdate(
                            updatedBundleVersion = result.bundleVersion,
                            toastMessage = "Updated notes & study UI (${result.updatedFileCount} files synced)."
                        )
                    }
                }
            } catch (ex: Exception) {
                Log.d("MainActivity", "Silent OTA sync skipped: ${ex.message}")
            }
        }
    }

    private fun runStartupApkUpdateCheck() {
        if (!GitHubUpdater.shouldRunStartupCheck(this)) return
        lifecycleScope.launch {
            try {
                AppPreferences.setLastApkAutoCheckMs(this@MainActivity, System.currentTimeMillis())
                val result = GitHubUpdater.checkLatestRelease(this@MainActivity)
                if (isFinishing || isDestroyed) return@launch
                if (result is UpdateCheckResult.UpdateAvailable) {
                    val dismissedTag = AppPreferences.getDismissedApkTag(this@MainActivity)
                    if (dismissedTag.equals(result.release.tagName, ignoreCase = true)) return@launch
                    showStartupApkUpdateDialog(result.release)
                }
            } catch (ex: Exception) {
                Log.d("MainActivity", "Startup APK update check skipped: ${ex.message}")
            }
        }
    }

    private fun showStartupApkUpdateDialog(release: GitHubReleaseInfo) {
        if (isFinishing || isDestroyed) return
        val sizeMb = if (release.apkSizeBytes > 0L) {
            String.format(java.util.Locale.US, "%.1f MB", release.apkSizeBytes / (1024.0 * 1024.0))
        } else {
            "APK"
        }
        val notesPreview = release.releaseNotes.take(360)
        MaterialAlertDialogBuilder(this)
            .setTitle("Update Available (${release.tagName})")
            .setMessage(
                "A newer version of BSEB Notes Studio is ready ($sizeMb).\n\n" +
                    notesPreview +
                    "\n\nTap Update Now to download and install directly in-app."
            )
            .setNegativeButton("Later") { _, _ ->
                AppPreferences.setDismissedApkTag(this, release.tagName)
            }
            .setPositiveButton("Update Now") { _, _ ->
                startInAppApkDownloadAndInstall(release)
            }
            .show()
    }

    private fun startInAppApkDownloadAndInstall(release: GitHubReleaseInfo) {
        if (isFinishing || isDestroyed) return
        val dp = resources.displayMetrics.density
        val pad = (20 * dp).roundToInt()
        val progressBar = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
            isIndeterminate = false
            max = 100
            progress = 0
        }
        val statusText = TextView(this).apply {
            text = "Downloading ${release.apkName}…"
            setPadding(0, 0, 0, (10 * dp).roundToInt())
        }
        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(pad, pad, pad, pad)
            addView(statusText)
            addView(progressBar)
        }

        val progressDialog = MaterialAlertDialogBuilder(this)
            .setTitle("Downloading Update (${release.tagName})")
            .setView(container)
            .setCancelable(false)
            .create()
        progressDialog.show()

        lifecycleScope.launch {
            val result = GitHubUpdater.downloadApk(this@MainActivity, release) { percent, downloaded, total ->
                runOnUiThread {
                    if (isFinishing || isDestroyed) return@runOnUiThread
                    if (percent >= 0) {
                        progressBar.isIndeterminate = false
                        progressBar.progress = percent
                        val dlMb = String.format(java.util.Locale.US, "%.1f", downloaded / (1024.0 * 1024.0))
                        val totMb = String.format(java.util.Locale.US, "%.1f", total / (1024.0 * 1024.0))
                        statusText.text = "Downloading ${release.tagName}: $percent% ($dlMb / $totMb MB)"
                    } else {
                        progressBar.isIndeterminate = true
                        val dlMb = String.format(java.util.Locale.US, "%.1f", downloaded / (1024.0 * 1024.0))
                        statusText.text = "Downloading ${release.tagName}: $dlMb MB…"
                    }
                }
            }
            if (isFinishing || isDestroyed) return@launch
            progressDialog.dismiss()

            result.onSuccess { apkFile ->
                pendingInstallApkFile = apkFile
                when (val installRes = GitHubUpdater.installApk(this@MainActivity, apkFile)) {
                    ApkInstallResult.InstallerLaunched -> {
                        pendingInstallApkFile = null
                    }
                    is ApkInstallResult.NeedsUnknownSourcesPermission -> {
                        Toast.makeText(
                            this@MainActivity,
                            "Allow 'Install unknown apps' to finish updating.",
                            Toast.LENGTH_LONG
                        ).show()
                        unknownSourcesLauncher.launch(installRes.settingsIntent)
                    }
                    is ApkInstallResult.Error -> {
                        showActionError(installRes.message)
                    }
                }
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
