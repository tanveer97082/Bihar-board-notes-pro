package com.bseb.revisionnotes

import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.PackageManager
import android.content.res.ColorStateList
import android.content.res.Configuration
import android.graphics.Color
import android.graphics.Typeface
import android.net.Uri
import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.util.Base64
import android.util.TypedValue
import android.view.View
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.WebSettings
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
import androidx.webkit.WebSettingsCompat
import androidx.webkit.WebViewFeature
import com.bseb.revisionnotes.databinding.ActivityMainBinding
import com.bseb.revisionnotes.databinding.DialogPrintStudioBinding
import com.bseb.revisionnotes.databinding.DialogSearchablePickerBinding
import com.google.android.material.bottomsheet.BottomSheetDialog
import org.json.JSONArray
import org.json.JSONObject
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
    private var pendingDiagramSlotId: String? = null
    private var pendingSilentPdfAfterPermission: Boolean = false
    private var pendingTestLaunchPayload: String? = null
    private var testsWebViewReady: Boolean = false
    private var dashboardWebViewReady: Boolean = false
    private var notesRenderedOnce: Boolean = false
    private var suppressSpinnerCallbacks: Boolean = false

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
        AppPreferences.applyNightMode(AppPreferences.getThemeMode(this))
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        repository = NotesRepository(this)
        subjectSummaries = repository.getSubjectSummaries()
        printState = AppPreferences.buildInitialPrintState(this)

        configureWebViews()
        setupTopBar()
        setupNotesDropdownBarAndUtilities()
        setupBottomNavigation()
        setupBackHandler()

        if (subjectSummaries.isNotEmpty()) {
            val savedDefault = AppPreferences.getDefaultSubjectId(this)
            val initialSubjectId = subjectSummaries.firstOrNull { it.id == savedDefault }?.id
                ?: subjectSummaries.first().id
            loadSubject(initialSubjectId, initialChapterId = 1, switchToNotes = false)
        }

        // Load Dashboard (default front tab) and Tests Portal offline assets (NO auto-update popups on launch)
        binding.dashboardWebView.loadUrl("file:///android_asset/exam_portal.html?mode=dashboard")
        binding.testsWebView.loadUrl("file:///android_asset/exam_portal.html?mode=tests")
        switchTab(R.id.nav_dashboard)
        applyLiveThemeToUi()
    }

    override fun onResume() {
        super.onResume()
        applyLiveThemeToUi()
        if (dashboardWebViewReady) {
            binding.dashboardWebView.evaluateJavascript("if (window.refreshDashboard) window.refreshDashboard();", null)
        }
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        applyLiveThemeToUi()
    }

    private fun openSettingsScreen() {
        startActivity(Intent(this, SettingsActivity::class.java))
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

        suppressSpinnerCallbacks = false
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

        window.statusBarColor = topBarBg
        window.navigationBarColor = panelBg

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
            val ws = webView.settings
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
            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                dashboardWebViewReady = true
                val jsDark = if (AppPreferences.isDarkThemeActive(this@MainActivity)) "true" else "false"
                view?.evaluateJavascript("if (window.setAppTheme) window.setAppTheme($jsDark);", null)
            }
        }
        binding.notesWebView.webViewClient = WebViewClient()
        binding.testsWebView.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                testsWebViewReady = true
                val jsDark = if (AppPreferences.isDarkThemeActive(this@MainActivity)) "true" else "false"
                view?.evaluateJavascript("if (window.setAppTheme) window.setAppTheme($jsDark);", null)
                val pending = pendingTestLaunchPayload
                if (pending != null) {
                    pendingTestLaunchPayload = null
                    dispatchTestLaunchJs(pending)
                }
            }
        }
    }

    private fun setupTopBar() {
        updateTopBarTitleForTab(activeTabId)

        binding.btnOpenSettings.setOnClickListener {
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
                    renderNotesDocument()
                }
            }

            override fun onNothingSelected(parent: AdapterView<*>?) = Unit
        }

        binding.btnChapterUnitPicker.setOnClickListener {
            showSearchableChapterUnitPicker()
        }

        binding.btnNotesPrintStudio.setOnClickListener {
            showPrintStudioModal()
        }

        binding.btnNotesExportPdf.setOnClickListener {
            triggerPrintManagerExport()
        }

        binding.btnJumpTheory.setOnClickListener {
            binding.notesWebView.evaluateJavascript("if (window.jumpToNotesSection) window.jumpToNotesSection('theory');", null)
        }
        binding.btnJumpTables.setOnClickListener {
            binding.notesWebView.evaluateJavascript("if (window.jumpToNotesSection) window.jumpToNotesSection('tables');", null)
        }
        binding.btnJumpPyqs.setOnClickListener {
            binding.notesWebView.evaluateJavascript("if (window.jumpToNotesSection) window.jumpToNotesSection('pyqs');", null)
        }

        binding.btnToggleChapterSearch.setOnClickListener {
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

        binding.btnSearchPrev.setOnClickListener {
            runInChapterSearch(binding.etChapterSearchInput.text?.toString().orEmpty(), -1)
        }
        binding.btnSearchNext.setOnClickListener {
            runInChapterSearch(binding.etChapterSearchInput.text?.toString().orEmpty(), 1)
        }
        binding.btnSearchClose.setOnClickListener {
            closeChapterSearchBar()
        }

        binding.btnBookmarkChapter.setOnClickListener {
            val sub = activeSubject ?: return@setOnClickListener
            val ch = sub.chapters.firstOrNull { it.id == activeChapterId } ?: sub.chapters.firstOrNull() ?: return@setOnClickListener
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

    private fun closeChapterSearchBar() {
        binding.chapterSearchBar.visibility = View.GONE
        binding.etChapterSearchInput.setText("")
        binding.tvSearchMatchCount.text = ""
        binding.notesWebView.evaluateJavascript("if (window.clearNotesSearch) window.clearNotesSearch();", null)
    }

    private fun runInChapterSearch(query: String, stepDir: Int) {
        val qJson = JSONObject.quote(query)
        binding.notesWebView.evaluateJavascript(
            "window.searchInNotes ? window.searchInNotes($qJson, $stepDir) : '0/0';"
        ) { raw ->
            val cleaned = raw?.trim('"').orEmpty()
            binding.tvSearchMatchCount.text = if (query.isBlank()) "" else cleaned
        }
    }

    private fun updateChapterUnitPickerLabel() {
        val sub = activeSubject
        if (sub == null) {
            binding.tvActiveChapterUnitLabel.text = "Select Chapter"
            return
        }
        val isUrdu = sub.id == "urdu"
        val label = when (activeScope) {
            ExportScope.BOOK -> if (isUrdu) {
                "${sub.nameHindi} · مکمل کتاب (${sub.chapters.size} اسباق)"
            } else {
                "${sub.nameHindi} · पूरी पुस्तक (${sub.chapters.size} Chapters)"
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
                val ch = sub.chapters.firstOrNull { it.id == activeChapterId } ?: sub.chapters.firstOrNull()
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

        val isUrdu = sub.id == "urdu"
        pBind.pickerRoot.setBackgroundColor(panelBg)
        pBind.tvPickerTitle.text = if (isUrdu) "${sub.nameHindi} — ابواب اور اسباق" else "${sub.nameHindi} — Unit & Chapter Picker"
        pBind.tvPickerTitle.setTextColor(primaryInk)
        pBind.btnClosePicker.setTextColor(secondaryInk)
        pBind.etPickerSearch.setBackgroundColor(inputBg)
        pBind.etPickerSearch.setTextColor(primaryInk)
        pBind.etPickerSearch.setHintTextColor(secondaryInk)
        pBind.etPickerSearch.hint = if (isUrdu) "🔍 سبق یا باب تلاش کریں..." else "🔍 Filter units or chapters..."
        pBind.btnClosePicker.setOnClickListener { dialog.dismiss() }

        val dp = resources.displayMetrics.density
        val padH = (10 * dp).roundToInt()
        val padV = (9 * dp).roundToInt()

        fun renderPickerItems(rawQuery: String) {
            val query = rawQuery.trim().lowercase()
            pBind.pickerItemsContainer.removeAllViews()

            if (sub.units.isNotEmpty()) {
                for (unit in sub.units) {
                    val unitChapters = sub.chapters.filter { ch ->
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
                            activeUnitId = unit.id
                            activeScope = ExportScope.UNIT
                            populateDropdownAdapters()
                            updateChapterUnitPickerLabel()
                            renderNotesDocument()
                            dialog.dismiss()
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
                                activeChapterId = ch.id
                                activeUnitId = ch.unitId
                                activeScope = ExportScope.SINGLE
                                populateDropdownAdapters()
                                updateChapterUnitPickerLabel()
                                updateBookmarkButtonUi()
                                renderNotesDocument()
                                dialog.dismiss()
                            }
                        }
                        pBind.pickerItemsContainer.addView(chRow)
                    }
                }
            } else {
                for (ch in sub.chapters) {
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
                            activeChapterId = ch.id
                            activeScope = ExportScope.SINGLE
                            populateDropdownAdapters()
                            updateChapterUnitPickerLabel()
                            updateBookmarkButtonUi()
                            renderNotesDocument()
                            dialog.dismiss()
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
            switchTab(item.itemId)
            true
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
        activeTabId = tabId
        updateTopBarTitleForTab(tabId)
        binding.dashboardWebView.visibility = if (tabId == R.id.nav_dashboard) View.VISIBLE else View.GONE
        binding.notesTabContainer.visibility = if (tabId == R.id.nav_notes) View.VISIBLE else View.GONE
        binding.testsWebView.visibility = if (tabId == R.id.nav_tests) View.VISIBLE else View.GONE

        if (binding.bottomNav.selectedItemId != tabId) {
            binding.bottomNav.selectedItemId = tabId
        }

        if (tabId == R.id.nav_dashboard && dashboardWebViewReady) {
            binding.dashboardWebView.evaluateJavascript("if (window.refreshDashboard) window.refreshDashboard();", null)
        } else if (tabId == R.id.nav_notes && !notesRenderedOnce) {
            renderNotesDocument()
        }
    }

    private fun loadSubject(subjectId: String, initialChapterId: Int, switchToNotes: Boolean) {
        try {
            val loaded = repository.getSubjectFull(subjectId)
            activeSubject = loaded
            val targetCh = loaded.chapters.firstOrNull { it.id == initialChapterId } ?: loaded.chapters.firstOrNull()
            activeChapterId = targetCh?.id ?: 1
            activeUnitId = targetCh?.unitId ?: loaded.units.firstOrNull()?.id.orEmpty()

            populateDropdownAdapters()
            updateChapterUnitPickerLabel()
            updateBookmarkButtonUi()
            renderNotesDocument()

            if (switchToNotes) {
                switchTab(R.id.nav_notes)
            }
        } catch (ex: Exception) {
            Toast.makeText(this, "डेटा लोड करने में त्रुटि: ${ex.localizedMessage}", Toast.LENGTH_SHORT).show()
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
        val sub = activeSubject ?: return
        val chapters = getSelectedChapters()
        if (chapters.isEmpty()) return

        notesRenderedOnce = true
        updateStudioEstimateBanner()
        binding.tvSearchMatchCount.text = ""

        val dm = resources.displayMetrics
        val density = dm.density.coerceAtLeast(1.0f)
        val xdpi = if (dm.xdpi > 72f) dm.xdpi else (160f * density)
        val ydpi = if (dm.ydpi > 72f) dm.ydpi else (160f * density)
        val cssPxPerMmX = (xdpi / 25.4f) / density
        val cssPxPerMmY = (ydpi / 25.4f) / density

        val html = PrintOptimizerManager.buildOfflineA4Document(
            subject = sub,
            chapters = chapters,
            scope = activeScope,
            state = printState,
            cssPxPerMmX = cssPxPerMmX,
            cssPxPerMmY = cssPxPerMmY,
            screenXdpi = xdpi
        )

        binding.notesWebView.loadDataWithBaseURL(
            "file:///android_asset/",
            html,
            "text/html",
            "UTF-8",
            null
        )
    }

    private fun showPrintStudioModal() {
        val dialog = BottomSheetDialog(this)
        val modalBinding = DialogPrintStudioBinding.inflate(layoutInflater)
        dialog.setContentView(modalBinding.root)
        activeStudioBinding = modalBinding
        activeStudioDialog = dialog

        syncStudioModalViews(modalBinding)

        modalBinding.btnCloseStudioModal.setOnClickListener { dialog.dismiss() }

        modalBinding.btnPresetPocket.setOnClickListener {
            printState = PrintOptimizerManager.pocketPreset(printState.orientation)
            syncStudioModalViews(modalBinding)
            renderNotesDocument()
        }
        modalBinding.btnPresetExam.setOnClickListener {
            printState = PrintOptimizerManager.examPreset(printState.orientation)
            syncStudioModalViews(modalBinding)
            renderNotesDocument()
        }
        modalBinding.btnPresetLarge.setOnClickListener {
            printState = PrintOptimizerManager.largePrintPreset(printState.orientation)
            syncStudioModalViews(modalBinding)
            renderNotesDocument()
        }

        modalBinding.orientationToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked) return@addOnButtonCheckedListener
            val newOrient = if (checkedId == R.id.btnOrientLandscape) PageOrientation.LANDSCAPE else PageOrientation.PORTRAIT
            if (newOrient != printState.orientation) {
                val adjustedCols = if (newOrient == PageOrientation.PORTRAIT && printState.columnCount == 3) 2 else printState.columnCount
                printState = printState.copy(orientation = newOrient, columnCount = adjustedCols)
                syncStudioModalViews(modalBinding)
                renderNotesDocument()
            }
        }

        modalBinding.colToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked) return@addOnButtonCheckedListener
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

        modalBinding.marginToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked) return@addOnButtonCheckedListener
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

        modalBinding.lineSpacingToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked) return@addOnButtonCheckedListener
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

        modalBinding.inkToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked) return@addOnButtonCheckedListener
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

        modalBinding.scaleToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked) return@addOnButtonCheckedListener
            val real = checkedId == R.id.btnScaleReal
            if (real != printState.realPhysicalScale) {
                printState = printState.copy(realPhysicalScale = real)
                renderNotesDocument()
                if (real) {
                    switchTab(R.id.nav_notes)
                }
            }
        }

        modalBinding.btnFontMinus.setOnClickListener {
            val next = (printState.fontSizePx - 0.5f).coerceIn(8.5f, 14.5f)
            printState = printState.copy(fontSizePx = next)
            syncStudioModalViews(modalBinding)
            renderNotesDocument()
        }
        modalBinding.btnFontPlus.setOnClickListener {
            val next = (printState.fontSizePx + 0.5f).coerceIn(8.5f, 14.5f)
            printState = printState.copy(fontSizePx = next)
            syncStudioModalViews(modalBinding)
            renderNotesDocument()
        }
        modalBinding.seekFontSize.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(seekBar: SeekBar?, progress: Int, fromUser: Boolean) {
                if (!fromUser) return
                val nextSize = (8.5f + progress * 0.5f).coerceIn(8.5f, 14.5f)
                printState = printState.copy(fontSizePx = nextSize)
                modalBinding.tvFontSizeValue.text = PrintOptimizerManager.getReadabilityLabel(nextSize)
                updateStudioEstimateBanner()
            }
            override fun onStartTrackingTouch(seekBar: SeekBar?) = Unit
            override fun onStopTrackingTouch(seekBar: SeekBar?) {
                renderNotesDocument()
            }
        })

        modalBinding.switchHideAnswers.setOnCheckedChangeListener { _, isChecked ->
            printState = printState.copy(hideAnswers = isChecked)
            renderNotesDocument()
        }
        modalBinding.switchShowDiagrams.setOnCheckedChangeListener { _, isChecked ->
            printState = printState.copy(includeDiagrams = isChecked)
            renderNotesDocument()
        }
        modalBinding.switchShowTables.setOnCheckedChangeListener { _, isChecked ->
            printState = printState.copy(includeTables = isChecked)
            renderNotesDocument()
        }
        modalBinding.switchShowTheory.setOnCheckedChangeListener { _, isChecked ->
            printState = printState.copy(includeTheory = isChecked)
            renderNotesDocument()
        }
        modalBinding.switchShowVvi.setOnCheckedChangeListener { _, isChecked ->
            printState = printState.copy(includeVvi = isChecked)
            renderNotesDocument()
        }
        modalBinding.switchShowObjectivePyqs.setOnCheckedChangeListener { _, isChecked ->
            printState = printState.copy(includeObjectivePyqs = isChecked)
            renderNotesDocument()
        }
        modalBinding.switchShowShortPyqs.setOnCheckedChangeListener { _, isChecked ->
            printState = printState.copy(includeShortPyqs = isChecked)
            renderNotesDocument()
        }
        modalBinding.switchShowLongPyqs.setOnCheckedChangeListener { _, isChecked ->
            printState = printState.copy(includeLongPyqs = isChecked)
            renderNotesDocument()
        }
        modalBinding.switchShowPageHeader.setOnCheckedChangeListener { _, isChecked ->
            printState = printState.copy(includePageHeader = isChecked)
            renderNotesDocument()
        }

        modalBinding.btnPrintManagerPdf.setOnClickListener {
            dialog.dismiss()
            if (activeTabId != R.id.nav_notes) {
                switchTab(R.id.nav_notes)
                binding.notesWebView.postDelayed({ triggerPrintManagerExport() }, 250L)
            } else {
                triggerPrintManagerExport()
            }
        }

        modalBinding.btnSilentA4Pdf.setOnClickListener {
            dialog.dismiss()
            if (activeTabId != R.id.nav_notes) {
                switchTab(R.id.nav_notes)
                binding.notesWebView.postDelayed({ triggerSilentPdfExport() }, 250L)
            } else {
                triggerSilentPdfExport()
            }
        }

        dialog.setOnDismissListener {
            activeStudioBinding = null
            activeStudioDialog = null
        }

        dialog.show()
    }

    private fun syncStudioModalViews(b: DialogPrintStudioBinding) {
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

        b.switchHideAnswers.isChecked = printState.hideAnswers
        b.switchShowTheory.isChecked = printState.includeTheory
        b.switchShowDiagrams.isChecked = printState.includeDiagrams
        b.switchShowTables.isChecked = printState.includeTables
        b.switchShowVvi.isChecked = printState.includeVvi
        b.switchShowObjectivePyqs.isChecked = printState.includeObjectivePyqs
        b.switchShowShortPyqs.isChecked = printState.includeShortPyqs
        b.switchShowLongPyqs.isChecked = printState.includeLongPyqs
        b.switchShowPageHeader.isChecked = printState.includePageHeader

        updateStudioEstimateBanner()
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
        val jobName = buildExportFileName().removeSuffix(".pdf")
        PdfExportHelper.printWebView(this, binding.notesWebView, jobName, printState.isLandscape)
    }

    private fun triggerSilentPdfExport() {
        if (!StoragePermissionHelper.hasLegacyStoragePermission(this)) {
            pendingSilentPdfAfterPermission = true
            StoragePermissionHelper.requestLegacyStoragePermission(this)
            return
        }
        val fileName = buildExportFileName()
        Toast.makeText(this, "A4 PDF बन रहा है: $fileName...", Toast.LENGTH_SHORT).show()
        PdfExportHelper.exportSilentA4Pdf(
            this,
            binding.notesWebView,
            fileName,
            printState.isLandscape,
            printState.marginMm,
            object : PdfExportHelper.PdfExportCallback {
                override fun onSuccess(savedLocation: String) {
                    runOnUiThread {
                        Toast.makeText(this@MainActivity, "PDF सेव हुआ: $savedLocation", Toast.LENGTH_LONG).show()
                    }
                }

                override fun onError(errorMessage: String) {
                    runOnUiThread {
                        Toast.makeText(this@MainActivity, "PDF त्रुटि: $errorMessage", Toast.LENGTH_LONG).show()
                    }
                }
            }
        )
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == StoragePermissionHelper.REQ_STORAGE_PERMISSION) {
            val granted = grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED
            if (granted && pendingSilentPdfAfterPermission) {
                pendingSilentPdfAfterPermission = false
                triggerSilentPdfExport()
            } else {
                pendingSilentPdfAfterPermission = false
                Toast.makeText(this, "PDF सेव करने हेतु स्टोरेज अनुमति आवश्यक है।", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun injectPickedImageIntoWebView(slotId: String, uri: Uri) {
        try {
            val mime = contentResolver.getType(uri) ?: "image/jpeg"
            val bytes = contentResolver.openInputStream(uri)?.use { input ->
                val buffer = ByteArrayOutputStream()
                val chunk = ByteArray(8192)
                var read: Int
                while (input.read(chunk).also { read = it } != -1) {
                    buffer.write(chunk, 0, read)
                }
                buffer.toByteArray()
            } ?: return
            val b64 = Base64.encodeToString(bytes, Base64.NO_WRAP)
            val dataUrl = "data:$mime;base64,$b64"
            val jsSlot = JSONObject.quote(slotId)
            val jsUrl = JSONObject.quote(dataUrl)
            binding.notesWebView.evaluateJavascript(
                "if (window.replaceDiagramImage) window.replaceDiagramImage($jsSlot, $jsUrl);",
                null
            )
            Toast.makeText(this, "NCERT चित्र सफलतापूर्वक जोड़ा गया।", Toast.LENGTH_SHORT).show()
        } catch (ex: Exception) {
            Toast.makeText(this, "चित्र लोड नहीं हो सका: ${ex.localizedMessage}", Toast.LENGTH_SHORT).show()
        }
    }

    private fun dispatchTestLaunchJs(payloadJson: String) {
        val quoted = JSONObject.quote(payloadJson)
        binding.testsWebView.evaluateJavascript(
            "if (window.startConfiguredTest) window.startConfiguredTest($quoted);",
            null
        )
    }

    inner class WebAppBridge {
        @JavascriptInterface
        fun pickDiagramImage(slotId: String) {
            runOnUiThread {
                pendingDiagramSlotId = slotId
                imagePickerLauncher.launch("image/*")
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
        fun getSubjectsIndexJson(): String {
            return try {
                repository.getSubjectsIndexRawJson()
            } catch (_: Exception) {
                "[]"
            }
        }

        @JavascriptInterface
        fun getSubjectJson(subjectId: String): String {
            return try {
                repository.getSubjectRawJson(subjectId)
            } catch (_: Exception) {
                "{}"
            }
        }

        @JavascriptInterface
        fun getModelPapersJson(): String {
            return try {
                repository.getModelPapersRawJson()
            } catch (_: Exception) {
                "[]"
            }
        }

        @JavascriptInterface
        fun getPracticeBankJson(): String {
            return try {
                repository.getPracticeBankRawJson()
            } catch (_: Exception) {
                "{}"
            }
        }

        @JavascriptInterface
        fun printCustomHtmlDocument(html: String, jobName: String) {
            runOnUiThread {
                val safeName = jobName.ifBlank { "BSEB_Practice_Paper_A4" }
                val printWv = WebView(this@MainActivity).apply {
                    setBackgroundColor(Color.WHITE)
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
                        override fun onPageFinished(view: WebView?, url: String?) {
                            if (view != null) {
                                PdfExportHelper.printWebView(this@MainActivity, view, safeName, false)
                            }
                        }
                    }
                }
                tempPrintWebView = printWv
                printWv.loadDataWithBaseURL("file:///android_asset/", html, "text/html", "UTF-8", null)
            }
        }

        @JavascriptInterface
        fun getAnalyticsJson(): String {
            return AppPreferences.getAnalyticsJson(this@MainActivity)
        }

        @JavascriptInterface
        fun saveAnalyticsJson(json: String) {
            AppPreferences.saveAnalyticsJson(this@MainActivity, json)
            runOnUiThread {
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
                activeScope = ExportScope.SINGLE
                loadSubject(subjectId, initialChapterId = chapterId, switchToNotes = true)
            }
        }

        @JavascriptInterface
        fun launchTestFromDashboard(configJson: String) {
            runOnUiThread {
                switchTab(R.id.nav_tests)
                if (testsWebViewReady) {
                    dispatchTestLaunchJs(configJson)
                } else {
                    pendingTestLaunchPayload = configJson
                }
            }
        }

        @JavascriptInterface
        fun openPrintStudioFromWeb() {
            runOnUiThread { showPrintStudioModal() }
        }

        @JavascriptInterface
        fun openSettingsFromWeb() {
            runOnUiThread { openSettingsScreen() }
        }

        @JavascriptInterface
        fun exportA4PdfFromWeb() {
            runOnUiThread {
                if (activeTabId != R.id.nav_notes) {
                    switchTab(R.id.nav_notes)
                    binding.notesWebView.postDelayed({ triggerPrintManagerExport() }, 250L)
                } else {
                    triggerPrintManagerExport()
                }
            }
        }
    }
}
