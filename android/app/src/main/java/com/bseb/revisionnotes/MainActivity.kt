package com.bseb.revisionnotes

import android.annotation.SuppressLint
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Bundle
import android.util.Base64
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.AdapterView
import android.widget.ArrayAdapter
import android.widget.SeekBar
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.appcompat.app.AppCompatDelegate
import com.bseb.revisionnotes.databinding.ActivityMainBinding
import com.google.android.material.chip.Chip
import java.io.ByteArrayOutputStream
import java.util.concurrent.Executors

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private lateinit var repository: NotesRepository

    private var subjectsIndex: List<SubjectSummaryModel> = emptyList()
    private lateinit var activeSubject: SubjectFullModel
    private var activeScope: ExportScope = ExportScope.SINGLE
    private var activeChapterId: Int = 1
    private var activeUnitId: String = "unit-6"
    private var printState: PrintOptimizerState = PrintOptimizerState()
    private var pendingDiagramSlotId: String? = null
    private var isUpdatingSpinner = false
    private var isApplyingPreset = false

    private val ioExecutor = Executors.newSingleThreadExecutor()

    private val pickDiagramImageLauncher =
        registerForActivityResult(ActivityResultContracts.GetContent()) { uri: Uri? ->
            val slotId = pendingDiagramSlotId ?: return@registerForActivityResult
            if (uri == null) return@registerForActivityResult
            injectGalleryImageIntoDiagram(slotId, uri)
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        repository = NotesRepository(this)
        subjectsIndex = repository.getSubjectSummaries()

        val restoredSubjectId = savedInstanceState?.getString(KEY_SUBJECT_ID)
            ?: subjectsIndex.firstOrNull()?.id
            ?: "biology"
        activeSubject = repository.getSubjectFull(restoredSubjectId)
        activeChapterId = savedInstanceState?.getInt(KEY_CHAPTER_ID, activeSubject.chapters.firstOrNull()?.id ?: 1)
            ?: (activeSubject.chapters.firstOrNull()?.id ?: 1)
        activeUnitId = savedInstanceState?.getString(KEY_UNIT_ID)
            ?: activeSubject.units.firstOrNull()?.id
            ?: "unit-6"
        activeScope = ExportScope.entries.getOrElse(savedInstanceState?.getInt(KEY_SCOPE_ORDINAL, 0) ?: 0) {
            ExportScope.SINGLE
        }
        if (savedInstanceState != null) {
            printState = PrintOptimizerState(
                fontSizePx = savedInstanceState.getFloat(KEY_FONT_SIZE, 12.0f),
                lineHeight = savedInstanceState.getFloat(KEY_LINE_HEIGHT, 1.45f),
                marginMm = savedInstanceState.getInt(KEY_MARGIN_MM, 8),
                isTwoColumn = savedInstanceState.getBoolean(KEY_TWO_COL, false),
                inkMode = InkMode.entries.getOrElse(savedInstanceState.getInt(KEY_INK_ORDINAL, 0)) { InkMode.FULL_COLOR },
                hideAnswers = savedInstanceState.getBoolean(KEY_HIDE_ANS, false),
                includeDiagrams = savedInstanceState.getBoolean(KEY_SHOW_DIAG, true),
                includeTables = savedInstanceState.getBoolean(KEY_SHOW_TABLES, true),
                realPhysicalScale = savedInstanceState.getBoolean(KEY_REAL_SCALE, false)
            )
        }

        setupWebView()
        setupSubjectChips()
        setupTopControls()
        setupStudioControls()
        syncStudioWidgetsFromState()
        refreshSpinnerAndRender()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        outState.putString(KEY_SUBJECT_ID, activeSubject.id)
        outState.putInt(KEY_CHAPTER_ID, activeChapterId)
        outState.putString(KEY_UNIT_ID, activeUnitId)
        outState.putInt(KEY_SCOPE_ORDINAL, activeScope.ordinal)
        outState.putFloat(KEY_FONT_SIZE, printState.fontSizePx)
        outState.putFloat(KEY_LINE_HEIGHT, printState.lineHeight)
        outState.putInt(KEY_MARGIN_MM, printState.marginMm)
        outState.putBoolean(KEY_TWO_COL, printState.isTwoColumn)
        outState.putInt(KEY_INK_ORDINAL, printState.inkMode.ordinal)
        outState.putBoolean(KEY_HIDE_ANS, printState.hideAnswers)
        outState.putBoolean(KEY_SHOW_DIAG, printState.includeDiagrams)
        outState.putBoolean(KEY_SHOW_TABLES, printState.includeTables)
        outState.putBoolean(KEY_REAL_SCALE, printState.realPhysicalScale)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        val ws: WebSettings = binding.notesWebView.settings
        ws.javaScriptEnabled = true
        ws.domStorageEnabled = true
        ws.allowFileAccess = true
        ws.allowContentAccess = true
        ws.builtInZoomControls = true
        ws.displayZoomControls = false
        ws.useWideViewPort = true
        ws.loadWithOverviewMode = true

        binding.notesWebView.webViewClient = WebViewClient()
        binding.notesWebView.addJavascriptInterface(WebAppBridge(), "AndroidBridge")
    }

    private fun setupSubjectChips() {
        binding.subjectChipGroup.removeAllViews()
        for ((index, subjectSummary) in subjectsIndex.withIndex()) {
            val chip = Chip(this).apply {
                id = View.generateViewId()
                text = subjectSummary.nameHindi
                isCheckable = true
                isChecked = subjectSummary.id == activeSubject.id
                setOnClickListener {
                    if (activeSubject.id != subjectSummary.id) {
                        activeSubject = repository.getSubjectFull(subjectSummary.id)
                        activeChapterId = activeSubject.chapters.firstOrNull()?.id ?: 1
                        activeUnitId = activeSubject.units.firstOrNull()?.id ?: ""
                        activeScope = ExportScope.SINGLE
                        binding.scopeToggleGroup.check(R.id.btnScopeSingle)
                        refreshSpinnerAndRender()
                    }
                }
            }
            binding.subjectChipGroup.addView(chip)
        }
    }

    private fun setupTopControls() {
        binding.btnToggleStudio.setOnClickListener {
            val showing = binding.studioPanelContainer.visibility == View.VISIBLE
            binding.studioPanelContainer.visibility = if (showing) View.GONE else View.VISIBLE
        }

        binding.btnToggleTheme.setOnClickListener {
            val isNight = AppCompatDelegate.getDefaultNightMode() == AppCompatDelegate.MODE_NIGHT_YES
            AppCompatDelegate.setDefaultNightMode(
                if (isNight) AppCompatDelegate.MODE_NIGHT_NO else AppCompatDelegate.MODE_NIGHT_YES
            )
        }

        binding.btnQuickPrint.setOnClickListener { triggerSystemPrintPdf() }
        binding.btnPrintManagerPdf.setOnClickListener { triggerSystemPrintPdf() }
        binding.btnSilentA4Pdf.setOnClickListener { triggerSilentA4PdfExport() }

        binding.scopeToggleGroup.check(
            when (activeScope) {
                ExportScope.UNIT -> R.id.btnScopeUnit
                ExportScope.BOOK -> R.id.btnScopeBook
                ExportScope.SINGLE -> R.id.btnScopeSingle
            }
        )
        binding.scopeToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked) return@addOnButtonCheckedListener
            activeScope = when (checkedId) {
                R.id.btnScopeUnit -> ExportScope.UNIT
                R.id.btnScopeBook -> ExportScope.BOOK
                else -> ExportScope.SINGLE
            }
            refreshSpinnerAndRender()
        }

        binding.btnPrevChapter.setOnClickListener {
            val idx = activeSubject.chapters.indexOfFirst { it.id == activeChapterId }
            if (idx > 0) {
                activeChapterId = activeSubject.chapters[idx - 1].id
                refreshSpinnerAndRender()
            }
        }

        binding.btnNextChapter.setOnClickListener {
            val idx = activeSubject.chapters.indexOfFirst { it.id == activeChapterId }
            if (idx in 0 until activeSubject.chapters.lastIndex) {
                activeChapterId = activeSubject.chapters[idx + 1].id
                refreshSpinnerAndRender()
            }
        }

        binding.chapterUnitSpinner.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) {
                if (isUpdatingSpinner) return
                when (activeScope) {
                    ExportScope.SINGLE -> {
                        val ch = activeSubject.chapters.getOrNull(position) ?: return
                        if (ch.id != activeChapterId) {
                            activeChapterId = ch.id
                            activeUnitId = ch.unitId
                            renderActiveDocument()
                        }
                    }
                    ExportScope.UNIT -> {
                        val unit = activeSubject.units.getOrNull(position) ?: return
                        if (unit.id != activeUnitId) {
                            activeUnitId = unit.id
                            renderActiveDocument()
                        }
                    }
                    ExportScope.BOOK -> Unit
                }
            }

            override fun onNothingSelected(parent: AdapterView<*>?) = Unit
        }
    }

    private fun setupStudioControls() {
        binding.colToggleGroup.check(R.id.btnCol1)
        binding.inkToggleGroup.check(R.id.btnInkFull)

        binding.btnPresetPocket.setOnClickListener {
            applyStudioState(PrintOptimizerManager.pocketPreset().copy(realPhysicalScale = printState.realPhysicalScale))
        }
        binding.btnPresetExam.setOnClickListener {
            applyStudioState(PrintOptimizerManager.examPreset().copy(realPhysicalScale = printState.realPhysicalScale))
        }
        binding.btnPresetLarge.setOnClickListener {
            applyStudioState(PrintOptimizerManager.largePrintPreset().copy(realPhysicalScale = printState.realPhysicalScale))
        }

        binding.btnFontMinus.setOnClickListener {
            val next = (printState.fontSizePx - 0.5f).coerceAtLeast(8.5f)
            applyStudioState(printState.copy(fontSizePx = next))
        }
        binding.btnFontPlus.setOnClickListener {
            val next = (printState.fontSizePx + 0.5f).coerceAtMost(16.0f)
            applyStudioState(printState.copy(fontSizePx = next))
        }

        binding.seekFontSize.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(seekBar: SeekBar?, progress: Int, fromUser: Boolean) {
                if (!fromUser) return
                val px = 8.5f + progress * 0.5f
                printState = printState.copy(fontSizePx = px)
                binding.tvFontSizeValue.text = PrintOptimizerManager.getReadabilityLabel(px)
                updateCostEstimateBadge()
            }
            override fun onStartTrackingTouch(seekBar: SeekBar?) = Unit
            override fun onStopTrackingTouch(seekBar: SeekBar?) {
                renderActiveDocument()
            }
        })

        binding.seekMarginMm.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(seekBar: SeekBar?, progress: Int, fromUser: Boolean) {
                if (!fromUser) return
                val mm = 4 + progress
                printState = printState.copy(marginMm = mm)
                binding.tvMarginValue.text = "मार्जिन: ${mm}mm"
                updateCostEstimateBadge()
            }
            override fun onStartTrackingTouch(seekBar: SeekBar?) = Unit
            override fun onStopTrackingTouch(seekBar: SeekBar?) {
                renderActiveDocument()
            }
        })

        binding.colToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked || isApplyingPreset) return@addOnButtonCheckedListener
            printState = printState.copy(isTwoColumn = checkedId == R.id.btnCol2)
            renderActiveDocument()
        }

        binding.inkToggleGroup.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked || isApplyingPreset) return@addOnButtonCheckedListener
            val mode = when (checkedId) {
                R.id.btnInkEco -> InkMode.ECO_COLOR
                R.id.btnInkBw -> InkMode.PURE_BW
                else -> InkMode.FULL_COLOR
            }
            printState = printState.copy(inkMode = mode)
            renderActiveDocument()
        }

        binding.switchRealA4Scale.setOnCheckedChangeListener { _, isChecked ->
            if (isApplyingPreset) return@setOnCheckedChangeListener
            printState = printState.copy(realPhysicalScale = isChecked)
            renderActiveDocument()
        }

        binding.switchHideAnswers.setOnCheckedChangeListener { _, isChecked ->
            if (isApplyingPreset) return@setOnCheckedChangeListener
            printState = printState.copy(hideAnswers = isChecked)
            renderActiveDocument()
        }

        binding.switchShowDiagrams.setOnCheckedChangeListener { _, isChecked ->
            if (isApplyingPreset) return@setOnCheckedChangeListener
            printState = printState.copy(includeDiagrams = isChecked)
            renderActiveDocument()
        }

        binding.switchShowTables.setOnCheckedChangeListener { _, isChecked ->
            if (isApplyingPreset) return@setOnCheckedChangeListener
            printState = printState.copy(includeTables = isChecked)
            renderActiveDocument()
        }
    }

    private fun syncStudioWidgetsFromState() {
        isApplyingPreset = true
        val fontProgress = ((printState.fontSizePx - 8.5f) / 0.5f).toInt().coerceIn(0, 15)
        binding.seekFontSize.progress = fontProgress
        binding.tvFontSizeValue.text = PrintOptimizerManager.getReadabilityLabel(printState.fontSizePx)
        binding.seekMarginMm.progress = (printState.marginMm - 4).coerceIn(0, 11)
        binding.tvMarginValue.text = "मार्जिन: ${printState.marginMm}mm"
        binding.colToggleGroup.check(if (printState.isTwoColumn) R.id.btnCol2 else R.id.btnCol1)
        binding.inkToggleGroup.check(
            when (printState.inkMode) {
                InkMode.ECO_COLOR -> R.id.btnInkEco
                InkMode.PURE_BW -> R.id.btnInkBw
                InkMode.FULL_COLOR -> R.id.btnInkFull
            }
        )
        binding.switchRealA4Scale.isChecked = printState.realPhysicalScale
        binding.switchHideAnswers.isChecked = printState.hideAnswers
        binding.switchShowDiagrams.isChecked = printState.includeDiagrams
        binding.switchShowTables.isChecked = printState.includeTables
        isApplyingPreset = false
    }

    private fun applyStudioState(newState: PrintOptimizerState) {
        printState = newState
        syncStudioWidgetsFromState()
        renderActiveDocument()
    }

    private fun getActiveChapters(): List<ChapterModel> {
        return when (activeScope) {
            ExportScope.SINGLE -> {
                val ch = activeSubject.chapters.firstOrNull { it.id == activeChapterId }
                    ?: activeSubject.chapters.first()
                listOf(ch)
            }
            ExportScope.UNIT -> {
                val unit = activeSubject.units.firstOrNull { it.id == activeUnitId }
                    ?: activeSubject.units.firstOrNull()
                if (unit != null) {
                    activeSubject.chapters.filter { it.unitId == unit.id }
                } else {
                    activeSubject.chapters
                }
            }
            ExportScope.BOOK -> activeSubject.chapters
        }
    }

    private fun refreshSpinnerAndRender() {
        isUpdatingSpinner = true
        val labels: List<String>
        val selectedIndex: Int

        when (activeScope) {
            ExportScope.SINGLE -> {
                labels = activeSubject.chapters.map { "अध्याय ${it.id}: ${it.titleHindi}" }
                selectedIndex = activeSubject.chapters.indexOfFirst { it.id == activeChapterId }.coerceAtLeast(0)
                binding.btnPrevChapter.isEnabled = true
                binding.btnNextChapter.isEnabled = true
            }
            ExportScope.UNIT -> {
                labels = activeSubject.units.map { "${it.roman}: ${it.titleHindi}" }
                selectedIndex = activeSubject.units.indexOfFirst { it.id == activeUnitId }.coerceAtLeast(0)
                binding.btnPrevChapter.isEnabled = false
                binding.btnNextChapter.isEnabled = false
            }
            ExportScope.BOOK -> {
                labels = listOf("संपूर्ण पुस्तक — ${activeSubject.nameHindi} (${activeSubject.chapters.size} अध्याय)")
                selectedIndex = 0
                binding.btnPrevChapter.isEnabled = false
                binding.btnNextChapter.isEnabled = false
            }
        }

        val adapter = ArrayAdapter(this, android.R.layout.simple_spinner_item, labels)
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)
        binding.chapterUnitSpinner.adapter = adapter
        binding.chapterUnitSpinner.setSelection(selectedIndex, false)
        isUpdatingSpinner = false

        renderActiveDocument()
    }

    private fun updateCostEstimateBadge() {
        val chapters = getActiveChapters()
        val est = PrintOptimizerManager.estimatePrintCost(chapters, printState)
        binding.tvPrintEstimate.text =
            "~${est.pages} A4 Pages | ₹${est.bwCostInr} B&W / ₹${est.colorCostInr} Color · ${est.duplexSheets} Double-Sided Sheets"
    }

    private fun renderActiveDocument() {
        val chapters = getActiveChapters()
        updateCostEstimateBadge()
        binding.tvFontSizeValue.text = PrintOptimizerManager.getReadabilityLabel(printState.fontSizePx)
        val html = PrintOptimizerManager.buildOfflineA4Document(
            subject = activeSubject,
            chapters = chapters,
            scope = activeScope,
            state = printState
        )
        binding.notesWebView.loadDataWithBaseURL(
            "file:///android_asset/",
            html,
            "text/html",
            "UTF-8",
            null
        )
    }

    private fun buildExportFileName(): String {
        val subCode = activeSubject.shortCode
        return when (activeScope) {
            ExportScope.SINGLE -> "BSEB_Class12_${subCode}_Ch${activeChapterId}.pdf"
            ExportScope.UNIT -> "BSEB_Class12_${subCode}_${activeUnitId}.pdf"
            ExportScope.BOOK -> "BSEB_Class12_${subCode}_Complete_Book.pdf"
        }
    }

    private fun triggerSystemPrintPdf() {
        val jobName = buildExportFileName().removeSuffix(".pdf")
        PdfExportHelper.printWebView(this, binding.notesWebView, jobName)
    }

    private fun triggerSilentA4PdfExport() {
        if (!StoragePermissionHelper.hasLegacyStoragePermission(this)) {
            StoragePermissionHelper.requestLegacyStoragePermission(this)
            Toast.makeText(this, "कृपया स्टोरेज अनुमति दें और पुनः प्रयास करें", Toast.LENGTH_SHORT).show()
            return
        }
        val fileName = buildExportFileName()
        Toast.makeText(this, "A4 PDF तैयार किया जा रहा है...", Toast.LENGTH_SHORT).show()
        PdfExportHelper.exportSilentA4Pdf(
            this,
            binding.notesWebView,
            fileName,
            object : PdfExportHelper.PdfExportCallback {
                override fun onSuccess(savedLocation: String) {
                    runOnUiThread {
                        Toast.makeText(
                            this@MainActivity,
                            "A4 PDF सेव हुआ: $savedLocation",
                            Toast.LENGTH_LONG
                        ).show()
                    }
                }

                override fun onError(errorMessage: String) {
                    runOnUiThread {
                        Toast.makeText(
                            this@MainActivity,
                            "PDF त्रुटि: $errorMessage",
                            Toast.LENGTH_LONG
                        ).show()
                    }
                }
            }
        )
    }

    private fun injectGalleryImageIntoDiagram(slotId: String, uri: Uri) {
        ioExecutor.execute {
            try {
                val inputStream = contentResolver.openInputStream(uri) ?: return@execute
                val bitmap = BitmapFactory.decodeStream(inputStream)
                inputStream.close()
                if (bitmap == null) return@execute

                val maxDim = 1200
                val scaled = if (bitmap.width > maxDim || bitmap.height > maxDim) {
                    val ratio = minOf(maxDim.toFloat() / bitmap.width, maxDim.toFloat() / bitmap.height)
                    Bitmap.createScaledBitmap(
                        bitmap,
                        (bitmap.width * ratio).toInt().coerceAtLeast(1),
                        (bitmap.height * ratio).toInt().coerceAtLeast(1),
                        true
                    )
                } else {
                    bitmap
                }

                val baos = ByteArrayOutputStream()
                scaled.compress(Bitmap.CompressFormat.JPEG, 86, baos)
                val base64 = Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP)
                val dataUrl = "data:image/jpeg;base64,$base64"

                runOnUiThread {
                    val safeSlot = slotId.replace("'", "")
                    binding.notesWebView.evaluateJavascript(
                        "applyDiagramPhoto('$safeSlot', '$dataUrl');",
                        null
                    )
                    Toast.makeText(this, "NCERT फोटो आरेख में लग गई!", Toast.LENGTH_SHORT).show()
                }
            } catch (e: Exception) {
                runOnUiThread {
                    Toast.makeText(this, "फोटो लोड नहीं हो सकी: ${e.localizedMessage}", Toast.LENGTH_SHORT).show()
                }
            }
        }
    }

    inner class WebAppBridge {
        @JavascriptInterface
        fun pickDiagramPhoto(slotId: String) {
            runOnUiThread {
                pendingDiagramSlotId = slotId
                pickDiagramImageLauncher.launch("image/*")
            }
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        ioExecutor.shutdown()
    }

    companion object {
        private const val KEY_SUBJECT_ID = "subject_id"
        private const val KEY_CHAPTER_ID = "chapter_id"
        private const val KEY_UNIT_ID = "unit_id"
        private const val KEY_SCOPE_ORDINAL = "scope_ordinal"
        private const val KEY_FONT_SIZE = "font_size"
        private const val KEY_LINE_HEIGHT = "line_height"
        private const val KEY_MARGIN_MM = "margin_mm"
        private const val KEY_TWO_COL = "two_col"
        private const val KEY_INK_ORDINAL = "ink_ordinal"
        private const val KEY_HIDE_ANS = "hide_ans"
        private const val KEY_SHOW_DIAG = "show_diag"
        private const val KEY_SHOW_TABLES = "show_tables"
        private const val KEY_REAL_SCALE = "real_scale"
    }
}
