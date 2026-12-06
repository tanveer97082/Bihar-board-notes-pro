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
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.ByteArrayOutputStream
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
    private var subjectLoadJob: Job? = null
    private var notesRenderJob: Job? = null
    private var testsPortalLoadJob: Job? = null
    private var pendingNotesAction: (() -> Unit)? = null
    private var renderRequestId: Int = 0
    private var expectedNotesUrl: String? = null
    private var rendererRecoveryAttempts: Int = 0
    private var refreshPrintDefaultsOnResume: Boolean = false
    private var lastPhotoResetVersion: Int = 0
    private var lastProgressResetVersion: Int = 0

    private var activeStudioBinding: DialogPrintStudioBinding? = null
    private var activeStudioDialog: BottomSheetDialog? = null
    private var tempPrintWebView: WebView? = null

    private val imagePickerLauncher = registerForActivityResult(
        ActivityResultContracts.GetContent()
    ) { uri: Uri? ->
        val slotId = pendingDiagramSlotId ?: return@registerForActivityResult
        pendingDiagramSlotId = null
        if (uri != null) {
            injectPickedImageIntoWebView(slotId, uri)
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
        lastPhotoResetVersion = AppPreferences.getPhotoResetVersion(this)
        lastProgressResetVersion = AppPreferences.getProgressResetVersion(this)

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
                val savedDefault = AppPreferences.getDefaultSubjectId(this@MainActivity)
                val initialSubjectId = summaries.firstOrNull { it.id == savedDefault }?.id
                    ?: summaries.firstOrNull()?.id
                if (initialSubjectId != null) {
                    loadSubject(initialSubjectId, initialChapterId = 1, switchToNotes = false)
                }
                loadDashboardPortal()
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
        val printDefaultsChanged = if (refreshPrintDefaultsOnResume) {
            refreshPrintDefaultsOnResume = false
            val refreshedPrintState = printState.copy(
                orientation = AppPreferences.getDefaultPdfOrientation(this),
                columnCount = AppPreferences.getDefaultPdfColumns(this),
                inkMode = AppPreferences.getDefaultInkMode(this),
                fontSizePx = AppPreferences.getDefaultFontSize(this),
                realPhysicalScale = AppPreferences.isDefaultPhysicalRulerEnabled(this),
                studentFooterLabel = AppPreferences.getPdfFooterLabel(this),
                showStudentHeader = AppPreferences.isStudentHeaderEnabled(this),
                studentName = AppPreferences.getStudentName(this),
                schoolName = AppPreferences.getSchoolName(this),
                targetExamYear = AppPreferences.getTargetExamYear(this)
            )
            (refreshedPrintState != printState).also { printState = refreshedPrintState }
        } else false
        val photoResetVersion = AppPreferences.getPhotoResetVersion(this)
        if (photoResetVersion != lastPhotoResetVersion) {
            lastPhotoResetVersion = photoResetVersion
            binding.notesWebView.evaluateJavascript(
                "if (window.restoreAllDiagramSvgs) window.restoreAllDiagramSvgs();",
                null
            )
        }
        val progressResetVersion = AppPreferences.getProgressResetVersion(this)
        val progressReset = progressResetVersion != lastProgressResetVersion
        if (progressReset) lastProgressResetVersion = progressResetVersion
        runUiSafely("Refresh app UI") {
            applyLiveThemeToUi()
            updateKeepScreenAwake()
            if (printDefaultsChanged && activeSubject != null && activeTabId == R.id.nav_notes) {
                renderNotesDocument()
            }
            if (activeSubject != null) updateBookmarkButtonUi()
            if (dashboardWebViewReady) {
                binding.dashboardWebView.evaluateJavascript("if (window.refreshDashboard) window.refreshDashboard();", null)
            }
            if (progressReset && testsWebViewReady) {
                binding.testsWebView.evaluateJavascript("if (window.refreshPracticeData) window.refreshPracticeData();", null)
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
        suppressSpinnerCallbacks = true
        try {
            val subjectLabels = subjectSummaries.map { sub ->
                if (sub.id == "urdu") "${sub.nameHindi} (${sub.nameEnglish})"
                else "${sub.nameHindi} (${sub.shortCode})"
            }
            binding.spinnerSubject.adapter = buildThemedSpinnerAdapter(subjectLabels, dark)
            val activeSubIdx = subjectSummaries.indexOfFirst { it.id == activeSubject?.id }.coerceAtLeast(0)
            if (subjectLabels.isNotEmpty()) {
                binding.spinnerSubject.setSelection(activeSubIdx, false)
            }

            val isUrdu = activeSubject?.id == "urdu"
            val scopeLabels = if (isUrdu) {
                listOf("۱ سبق (Single Chapter)", "مکمل اکائی (Complete Unit)", "مکمل کتاب (Full Book)")
            } else {
                listOf("1 अध्याय (Single Chapter)", "पूर्ण इकाई (Complete Unit)", "पूरी पुस्तक (Full Subject Book)")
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
        binding.btnNotesPrintStudio.backgroundTintList = ColorStateList.valueOf(
            if (dark) Color.parseColor("#0F4C5C") else ContextCompat.getColor(this, R.color.brand_topbar)
        )
        binding.btnNotesExportPdf.backgroundTintList = ColorStateList.valueOf(
            if (dark) Color.parseColor("#059669") else ContextCompat.getColor(this, R.color.accent_emerald)
        )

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

        val jsDark = if (dark) "true" else "false"
        if (dashboardWebViewReady) {
            binding.dashboardWebView.evaluateJavascript("if (window.setAppTheme) window.setAppTheme($jsDark);", null)
        }
        if (testsWebViewReady) {
            binding.testsWebView.evaluateJavascript("if (window.setAppTheme) window.setAppTheme($jsDark);", null)
        }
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
                val jsDark = if (AppPreferences.isDarkThemeActive(this@MainActivity)) "true" else "false"
                view?.evaluateJavascript("if (window.setAppTheme) window.setAppTheme($jsDark);", null)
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
                val jsDark = if (AppPreferences.isDarkThemeActive(this@MainActivity)) "true" else "false"
                view?.evaluateJavascript("if (window.setAppTheme) window.setAppTheme($jsDark);", null)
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
            binding.dashboardWebView.loadUrl("file:///android_asset/exam_portal.html?mode=dashboard")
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
                binding.testsWebView.loadUrl("file:///android_asset/exam_portal.html?mode=tests")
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
        updateTopBarTitleForTab(activeTabId)

        setSafeClickListener(binding.btnOpenSettings, "Open Settings") {
            openSettingsScreen()
        }
    }

    private fun updateTopBarTitleForTab(tabId: Int) {
        binding.tvTopBarTitle.text = when (tabId) {
            R.id.nav_notes -> "A4 Notes & PDF"
            R.id.nav_tests -> "Live Test & Sets"
            else -> "Test Dashboard"
        }
    }

    private fun setupNotesDropdownBarAndUtilities() {
        binding.spinnerSubject.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) {
                if (suppressSpinnerCallbacks) return
                val selected = subjectSummaries.getOrNull(position) ?: return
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

        setSafeClickListener(binding.btnNotesPrintStudio, "Open Print Studio") {
            showPrintStudioModal()
        }

        setSafeClickListener(binding.btnNotesExportPdf, "Export A4 PDF") {
            runWhenNotesReady { triggerPrintManagerExport() }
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
        val label = when (activeScope) {
            ExportScope.BOOK -> if (isUrdu) {
                "${sub.nameHindi} · مکمل کتاب (${chapterSummaries.size} اسباق)"
            } else {
                "${sub.nameHindi} · पूरी पुस्तक (${chapterSummaries.size} Chapters)"
            }
            ExportScope.UNIT -> {
                val u = sub.units.firstOrNull { it.id == activeUnitId } ?: sub.units.firstOrNull()
                if (u != null) {
                    if (isUrdu) "${u.roman}: ${u.titleHindi} (${u.bsebWeightage})"
                    else "इकाई ${u.roman}: ${u.titleHindi} (${u.bsebWeightage})"
                } else {
                    sub.nameHindi
                }
            }
            ExportScope.SINGLE -> {
                val ch = chapterSummaries.firstOrNull { it.id == activeChapterId }
                    ?: chapterSummaries.firstOrNull()
                if (ch != null) {
                    if (isUrdu) "سبق ${ch.id}. ${ch.titleHindi}"
                    else "Ch ${ch.id}. ${ch.titleHindi}"
                } else {
                    sub.nameHindi
                }
            }
        }
        binding.tvActiveChapterUnitLabel.text = label
        binding.tvActiveChapterUnitLabel.layoutDirection =
            if (isUrdu) View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR
    }

    private fun updateBookmarkButtonUi() {
        val sub = activeSubject ?: return
        val bookmarked = AppPreferences.isChapterBookmarked(this, sub.id, activeChapterId)
        val dark = AppPreferences.isDarkThemeActive(this)
        val accent = if (dark) Color.parseColor("#F59E0B") else Color.parseColor("#B45309")
        val primaryInk = if (dark) Color.WHITE else ContextCompat.getColor(this, R.color.text_primary_light)
        val border = if (dark) Color.parseColor("#222222") else ContextCompat.getColor(this, R.color.border_light)

        binding.btnBookmarkChapter.text = if (bookmarked) "★ Bookmarked" else "☆ Bookmark"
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
        AppPreferences.setLastOpenedSubjectId(this, subjectId)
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
            printState = PrintOptimizerManager.pocketPreset(printState.orientation)
            syncStudioModalViews(modalBinding)
            renderNotesDocument()
        }
        setSafeClickListener(modalBinding.btnPresetExam, "Apply Exam Print preset") {
            printState = PrintOptimizerManager.examPreset(printState.orientation)
            syncStudioModalViews(modalBinding)
            renderNotesDocument()
        }
        setSafeClickListener(modalBinding.btnPresetLarge, "Apply Large Print preset") {
            printState = PrintOptimizerManager.largePrintPreset(printState.orientation)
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

        setSafeToggleListener(modalBinding.fontPresetToggleGroup, "Choose exact PDF font size") { checkedId, isChecked ->
            if (!isChecked) return@setSafeToggleListener
            val fontSize = when (checkedId) {
                R.id.btnFontSize85 -> 8.5f
                R.id.btnFontSize95 -> 9.5f
                R.id.btnFontSize105 -> 10.5f
                R.id.btnFontSize115 -> 11.5f
                R.id.btnFontSize13 -> 13.0f
                else -> 14.5f
            }
            if (fontSize != printState.fontSizePx) {
                printState = printState.copy(fontSizePx = fontSize)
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

        setSafeToggleListener(modalBinding.pyqCoverageToggleGroup, "Change PYQ coverage") { checkedId, isChecked ->
            if (!isChecked) return@setSafeToggleListener
            val filter = if (checkedId == R.id.btnPyqRepeated) PyqFilterMode.REPEATED_ONLY else PyqFilterMode.ALL
            if (filter != printState.pyqFilterMode) {
                printState = printState.copy(pyqFilterMode = filter)
                renderNotesDocument()
            }
        }

        setSafeToggleListener(modalBinding.notesFontToggleGroup, "Change Hindi notes font") { checkedId, isChecked ->
            if (!isChecked) return@setSafeToggleListener
            val fontStyle = if (checkedId == R.id.btnFontTextbook) NotesFontStyle.TEXTBOOK else NotesFontStyle.HANDWRITTEN
            if (fontStyle != printState.notesFontStyle) {
                printState = printState.copy(notesFontStyle = fontStyle)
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
        setSafeSwitchListener(modalBinding.switchShowPageHeader, "Toggle chapter title header") { isChecked ->
            printState = printState.copy(includePageHeader = isChecked)
            renderNotesDocument()
        }
        setSafeSwitchListener(modalBinding.switchShowPageNumbers, "Toggle PDF page numbers") { isChecked ->
            printState = printState.copy(includePageNumbers = isChecked)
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
            dialog.dismiss()
            runWhenNotesReady { triggerPrintManagerExport() }
        }

        setSafeClickListener(modalBinding.btnSilentA4Pdf, "Export A4 PDF") {
            dialog.dismiss()
            runWhenNotesReady { triggerA4SaveExport() }
        }

        dialog.setOnDismissListener {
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
            b.fontPresetToggleGroup.clearChecked()
            when (printState.fontSizePx) {
                8.5f -> b.fontPresetToggleGroup.check(R.id.btnFontSize85)
                9.5f -> b.fontPresetToggleGroup.check(R.id.btnFontSize95)
                10.5f -> b.fontPresetToggleGroup.check(R.id.btnFontSize105)
                11.5f -> b.fontPresetToggleGroup.check(R.id.btnFontSize115)
                13.0f -> b.fontPresetToggleGroup.check(R.id.btnFontSize13)
                14.5f -> b.fontPresetToggleGroup.check(R.id.btnFontSize145)
            }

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
            b.pyqCoverageToggleGroup.check(
                if (printState.pyqFilterMode == PyqFilterMode.REPEATED_ONLY) R.id.btnPyqRepeated else R.id.btnPyqAll
            )
            val (allPyqs, repeatedPyqs) = PrintOptimizerManager.countPyqEntries(getSelectedChapters())
            b.btnPyqAll.text = "All Available PYQs ($allPyqs)"
            b.btnPyqRepeated.text = "Repeated VVI Only ($repeatedPyqs)"
            b.notesFontToggleGroup.check(
                if (printState.notesFontStyle == NotesFontStyle.TEXTBOOK) R.id.btnFontTextbook else R.id.btnFontHandwritten
            )

            b.switchHideAnswers.isChecked = printState.hideAnswers
            b.switchShowTheory.isChecked = printState.includeTheory
            b.switchShowDiagrams.isChecked = printState.includeDiagrams
            b.switchShowTables.isChecked = printState.includeTables
            b.switchShowVvi.isChecked = printState.includeVvi
            b.switchShowObjectivePyqs.isChecked = printState.includeObjectivePyqs
            b.switchShowShortPyqs.isChecked = printState.includeShortPyqs
            b.switchShowLongPyqs.isChecked = printState.includeLongPyqs
            b.switchShowPageHeader.isChecked = printState.includePageHeader
            b.switchShowPageNumbers.isChecked = printState.includePageNumbers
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
                    saveCustomDiagramImage(slotId, mime, bytes)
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

    private fun customDiagramImageFile(slotId: String, suffix: String): File {
        require(slotId.matches(Regex("diagram-[a-z]+-\\d+-\\d+"))) { "Invalid diagram photo slot." }
        return File(File(filesDir, "custom_photos"), "$slotId$suffix")
    }

    private fun saveCustomDiagramImage(slotId: String, mimeType: String, bytes: ByteArray) {
        val directory = File(filesDir, "custom_photos")
        if (!directory.exists() && !directory.mkdirs()) {
            throw IllegalStateException("Could not create custom photo storage.")
        }
        val imageFile = customDiagramImageFile(slotId, ".image")
        val mimeFile = customDiagramImageFile(slotId, ".mime")
        val imageTemp = customDiagramImageFile(slotId, ".image.tmp")
        val mimeTemp = customDiagramImageFile(slotId, ".mime.tmp")
        imageTemp.writeBytes(bytes)
        mimeTemp.writeText(mimeType, Charsets.UTF_8)
        if (imageFile.exists() && !imageFile.delete()) throw IllegalStateException("Could not replace the saved diagram photo.")
        if (mimeFile.exists() && !mimeFile.delete()) throw IllegalStateException("Could not update the saved diagram photo type.")
        if (!imageTemp.renameTo(imageFile) || !mimeTemp.renameTo(mimeFile)) {
            imageTemp.delete()
            mimeTemp.delete()
            throw IllegalStateException("Could not save the selected diagram photo.")
        }
    }

    private fun loadCustomDiagramImage(slotId: String): String {
        val imageFile = customDiagramImageFile(slotId, ".image")
        val mimeFile = customDiagramImageFile(slotId, ".mime")
        if (!imageFile.isFile || !mimeFile.isFile || imageFile.length() > MAX_DIAGRAM_IMAGE_BYTES) return ""
        val mimeType = mimeFile.readText(Charsets.UTF_8).trim()
        require(mimeType.startsWith("image/")) { "Saved diagram photo has an invalid image type." }
        return "data:$mimeType;base64,${Base64.encodeToString(imageFile.readBytes(), Base64.NO_WRAP)}"
    }

    private fun removeCustomDiagramImage(slotId: String) {
        listOf(".image", ".mime", ".image.tmp", ".mime.tmp").forEach { suffix ->
            val file = customDiagramImageFile(slotId, suffix)
            if (file.exists() && !file.delete()) throw IllegalStateException("Could not remove the saved diagram photo.")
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
        fun getDefaultPracticeMode(): String = AppPreferences.getDefaultPracticeMode(this@MainActivity)

        @JavascriptInterface
        fun getDefaultTestTimerMinutes(): Int = AppPreferences.getDefaultTestTimerMinutes(this@MainActivity)

        @JavascriptInterface
        fun isAutoShowExplanationEnabled(): Boolean = AppPreferences.isAutoShowExplanationEnabled(this@MainActivity)

        @JavascriptInterface
        fun getCustomDiagramImage(slotId: String): String =
            try {
                loadCustomDiagramImage(slotId)
            } catch (ex: Exception) {
                Log.e("WebAppBridge", "Could not load saved diagram photo", ex)
                ""
            }

        @JavascriptInterface
        fun removeCustomDiagramImage(slotId: String) {
            try {
                this@MainActivity.removeCustomDiagramImage(slotId)
            } catch (ex: Exception) {
                Log.e("WebAppBridge", "Could not remove saved diagram photo", ex)
            }
        }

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
        fun exportA4PdfFromWeb() {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                runUiSafely("Export A4 PDF") {
                    runWhenNotesReady { triggerPrintManagerExport() }
                }
            }
        }
    }

    private companion object {
        const val KEY_RENDERER_RECOVERY_ATTEMPTS = "renderer_recovery_attempts"
        const val MAX_DIAGRAM_IMAGE_BYTES = 8 * 1024 * 1024
    }
}
