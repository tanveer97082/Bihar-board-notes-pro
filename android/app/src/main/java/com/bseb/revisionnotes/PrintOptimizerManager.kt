package com.bseb.revisionnotes

import java.util.Locale
import kotlin.math.ceil
import kotlin.math.max
import kotlin.math.roundToInt

/**
 * Manages Print Optimizer presets, readability labels, live cost/page estimation,
 * hardware-DPI calibrated 1:1 physical A4 rulers (top + left), Portrait/Landscape
 * orientation with continuous 1/2/3-column packing (zero right-column whitespace
 * before PYQs and balanced two-sided 2-Mark / 5-Mark PYQ flow).
 */
object PrintOptimizerManager {

    private const val STD_PX_PER_MM = 96.0f / 25.4f // 3.7795276 CSS px per mm at 96 DPI
    private val FORMULA_SIGNAL = Regex(
        "[=≠≤≥≈≡∝→⇒⇌±×÷√∫∑∏∆Δλμθπ²³⁴₀₁₂₃₄₅₆₇₈₉]|\\b[A-Za-z][A-Za-z0-9₀-₉]*\\s*/\\s*[A-Za-z][A-Za-z0-9₀-₉]*\\b"
    )
    private val DIMENSION_EXPRESSION = Regex("\\[[^\\]\\r\\n]{1,48}]")
    private val UNIT_SIGNAL = Regex(
        "\\b(?:m\\s*/\\s*s(?:\\^?2)?|kg|g|N|J|W|C|V|A|Ω|ohm|F|H|T|Pa|mol|Hz|eV|dyne|erg|cm|mm|km|s|min)\\b",
        RegexOption.IGNORE_CASE
    )
    private val EQUATION_EXPRESSION = Regex(
        """(?<![A-Za-z0-9])([A-Za-zΑ-Ωα-ω][A-Za-zΑ-Ωα-ω0-9₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺⃗→]*\s*=\s*(?:\([^()]{1,48}\)|[A-Za-zΑ-Ωα-ω0-9₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺±∞.]+)(?:\s*(?:·|×|/|\*|\+|−|-|÷|√|\^)\s*(?:\([^()]{1,48}\)|[A-Za-zΑ-Ωα-ω0-9₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺±∞.]+)){0,8})"""
    )
    private val UNIT_LABEL_EXPRESSION = Regex(
        """(?:SI\s+)?मात्रक\s*[:=]\s*([^|;।,]{1,55})""",
        RegexOption.IGNORE_CASE
    )
    private val CONSTANT_UNIT_EXPRESSION = Regex(
        """([A-Za-zΑ-Ωα-ωεμ][A-Za-zΑ-Ωα-ω0-9₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹_]*\s*=\s*[-+]?\d+(?:\.\d+)?\s*(?:[×x]\s*10\s*[⁻−-]?\s*\d+)?\s*[A-Za-zΑ-Ωα-ω]+[A-Za-zΑ-Ωα-ω0-9₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹]*(?:\s*/\s*\([^)]{1,32}\))?)"""
    )
    private val DIMENSION_LABEL_EXPRESSION = Regex(
        """(?:विमा|विमीय(?:\s+सूत्र)?|dimension(?:al)?(?:\s+formula)?)\s*[:=]\s*(\[[^\]]{1,48}])""",
        RegexOption.IGNORE_CASE
    )

    fun pocketPreset(currentOrientation: PageOrientation = PageOrientation.PORTRAIT): PrintOptimizerState =
        PrintOptimizerState(
            fontSizePx = 9.0f,
            lineHeight = 1.25f,
            marginMm = 4,
            columnCount = if (currentOrientation == PageOrientation.LANDSCAPE) 3 else 2,
            orientation = currentOrientation,
            inkMode = InkMode.PURE_BW,
            hideAnswers = false,
            includeDiagrams = true,
            includeTables = true,
            realPhysicalScale = false
        )

    fun examPreset(currentOrientation: PageOrientation = PageOrientation.PORTRAIT): PrintOptimizerState =
        PrintOptimizerState(
            fontSizePx = 11.0f,
            lineHeight = 1.4f,
            marginMm = 8,
            columnCount = 2,
            orientation = currentOrientation,
            inkMode = InkMode.ECO_COLOR,
            hideAnswers = false,
            includeDiagrams = true,
            includeTables = true,
            realPhysicalScale = false
        )

    fun largePrintPreset(currentOrientation: PageOrientation = PageOrientation.PORTRAIT): PrintOptimizerState =
        PrintOptimizerState(
            fontSizePx = 13.5f,
            lineHeight = 1.6f,
            marginMm = 14,
            columnCount = 1,
            orientation = currentOrientation,
            inkMode = InkMode.FULL_COLOR,
            hideAnswers = false,
            includeDiagrams = true,
            includeTables = true,
            realPhysicalScale = false
        )

    fun getReadabilityLabel(fontSizePx: Float): String {
        val px = String.format(Locale.US, "%.1f", fontSizePx)
        return when {
            fontSizePx <= 9.5f -> "फ़ॉन्ट: ${px}px — Pocket Cheat-Sheet (Small Print)"
            fontSizePx <= 11.5f -> "फ़ॉन्ट: ${px}px — Ideal Exam Print"
            fontSizePx <= 13.5f -> "फ़ॉन्ट: ${px}px — Comfortable Standard Print"
            else -> "फ़ॉन्ट: ${px}px — Large Print (High Readability)"
        }
    }

    fun estimatePrintCost(
        chapters: List<ChapterModel>,
        state: PrintOptimizerState
    ): PrintEstimate {
        val basePerChapter = 3.6f
        val fontFactor = (state.fontSizePx / 11.5f) * (state.fontSizePx / 11.5f)
        val colFactor = when (state.effectiveColumns) {
            3 -> 0.48f
            2 -> 0.62f
            else -> 1.0f
        }
        val marginFactor = 1.0f + ((state.marginMm - 8) * 0.024f)
        val diagramFactor = if (state.includeDiagrams) 1.0f else 0.78f
        val tableFactor = if (state.includeTables) 1.0f else 0.86f
        val tocPage = if (chapters.size > 1) 1 else 0

        val rawPages = chapters.size * basePerChapter * fontFactor * colFactor * marginFactor * diagramFactor * tableFactor
        val pages = max(1, rawPages.roundToInt()) + tocPage
        val duplex = max(1, ceil(pages / 2.0).toInt())
        return PrintEstimate(
            pages = pages,
            duplexSheets = duplex,
            bwCostInr = pages,
            colorCostInr = pages * 5
        )
    }

    fun buildOfflineA4Document(
        subject: SubjectFullModel,
        chapters: List<ChapterModel>,
        scope: ExportScope,
        state: PrintOptimizerState,
        cssPxPerMmX: Float = STD_PX_PER_MM,
        cssPxPerMmY: Float = STD_PX_PER_MM,
        screenXdpi: Float = 96.0f
    ): String {
        val safePxPerMmX = cssPxPerMmX.coerceIn(1.5f, 12.0f)
        val safePxPerMmY = cssPxPerMmY.coerceIn(1.5f, 12.0f)
        val isUrdu = subject.id.equals("urdu", ignoreCase = true)

        val sb = StringBuilder(65536)
        val sheetClasses = buildList {
            add("a4-sheet")
            if (isUrdu) add("rtl-urdu")
            add(if (state.isLandscape) "orient-landscape" else "orient-portrait")
            if (state.effectiveColumns == 3) add("cols-3")
            else if (state.effectiveColumns == 2) add("cols-2")
            if (state.inkMode.cssClass.isNotEmpty()) add(state.inkMode.cssClass)
            if (state.marginMm <= 6) add("tight-mode")
            if (!state.includeTheory) add("hide-theory")
            if (!state.includeTables) add("hide-tables")
            if (!state.includeDiagrams) add("hide-diagrams")
            if (!state.includeVvi) add("hide-vvi")
            if (!state.includeObjectivePyqs) add("hide-objective-pyqs")
            if (!state.includeShortPyqs) add("hide-short-pyqs")
            if (!state.includeLongPyqs) add("hide-long-pyqs")
            if (!state.includePageHeader) add("hide-page-header")
            if (!state.includePageNumbers) add("hide-page-numbers")
            if (state.hideAnswers) add("hide-answers")
            add(if (state.notesFontStyle == NotesFontStyle.HANDWRITTEN) "hindi-font-handwritten" else "hindi-font-textbook")
        }.joinToString(" ")

        val viewportContent = "width=device-width, initial-scale=1.0, maximum-scale=3.0, user-scalable=yes"
        val htmlLangAttr = if (isUrdu) "lang=\"ur\" dir=\"rtl\"" else "lang=\"hi\""

        sb.append("<!DOCTYPE html><html ").append(htmlLangAttr).append("><head><meta charset=\"UTF-8\"/>")
        sb.append("<meta name=\"viewport\" content=\"").append(viewportContent).append("\"/>")
        sb.append("<meta name=\"color-scheme\" content=\"light only\"/>")
        sb.append("<title>").append(escapeHtml(subject.nameHindi)).append(" — BSEB Notes Studio</title>")
        sb.append("<style>").append(buildCss(state, safePxPerMmX, safePxPerMmY, isUrdu)).append("</style></head><body>")

        val modeClass = if (state.realPhysicalScale) "real-1to1" else "fit-width"
        sb.append("<div class=\"viewport-wrap ").append(modeClass).append("\">")

        if (state.realPhysicalScale) {
            sb.append(buildRulerMetaBar(state, screenXdpi, safePxPerMmX))
            sb.append("<div class=\"physical-pages-host\" id=\"physicalPagesHost\" dir=\"ltr\">")
            sb.append("<template id=\"physicalTopRuler\">${buildTopHorizontalRulerSvg(state, safePxPerMmX)}</template>")
            sb.append("<template id=\"physicalLeftRuler\">${buildLeftVerticalRulerSvg(state, safePxPerMmY)}</template>")
        } else {
            sb.append("<div class=\"stage-frame\">")
        }

        if (chapters.size > 1) {
            sb.append(buildTocSheetHtml(subject, chapters, scope, sheetClasses, isUrdu))
        }

        for (chapter in chapters) {
            sb.append(buildChapterSheetHtml(subject, chapter, sheetClasses, state, isUrdu))
        }

        sb.append("</div>")

        sb.append("</div>")
        sb.append("<script>").append(buildInlineScript(state, safePxPerMmX)).append("</script>")
        sb.append("</body></html>")
        return sb.toString()
    }

    private fun isRepeatedQuestion(year: String, variantYears: List<String>): Boolean {
        val years = (listOf(year) + variantYears)
            .flatMap { YEAR_TAG_EXPRESSION.findAll(it).map(MatchResult::value).toList() }
            .toSet()
        return years.size >= 2
    }

    fun countPyqEntries(chapters: List<ChapterModel>): Pair<Int, Int> {
        var all = 0
        var repeated = 0
        chapters.forEach { chapter ->
            val questions = chapter.mcqs.map { it.year to it.variants } +
                chapter.shortQuestions.map { it.year to it.variants } +
                chapter.longQuestions.map { it.year to it.variants }
            questions.forEach { (year, variants) ->
                all++
                if (isRepeatedQuestion(year, variants.map { it.year })) repeated++
            }
        }
        return all to repeated
    }

    private val YEAR_TAG_EXPRESSION = Regex("""(?<!\d)(?:201[1-9]|202[0-6])(?!\d)""")

    private fun buildRulerMetaBar(
        state: PrintOptimizerState,
        screenXdpi: Float,
        cssPxPerMmX: Float
    ): String {
        val wMm = state.orientation.widthMm
        val hMm = state.orientation.heightMm
        val orientLabel = if (state.isLandscape) "Landscape" else "Portrait"
        val usableW = max(100, wMm - state.marginMm * 2)
        val dpiStr = screenXdpi.roundToInt()
        val pxMmStr = String.format(Locale.US, "%.2f", cssPxPerMmX)
        return """
            <div class="ruler-meta no-print">
              <span><strong>1:1 Physical A4 $orientLabel (${wMm}×${hMm}mm)</strong> · Print: ${usableW}mm · ${dpiStr} DPI (${pxMmStr} px/mm)</span>
              <span>↔ ↕ 2D पैन करें — 1 cm = असली 10 mm</span>
            </div>
        """.trimIndent()
    }

    private fun buildTopHorizontalRulerSvg(
        state: PrintOptimizerState,
        cssPxPerMmX: Float
    ): String {
        val wMm = state.orientation.widthMm
        val m = state.marginMm
        val usable = max(100, wMm - m * 2)
        val widthPx = String.format(Locale.US, "%.2f", wMm * cssPxPerMmX)
        val ticks = StringBuilder()
        val labels = StringBuilder()

        for (mm in 0..wMm) {
            val isCm = mm % 10 == 0
            val isHalf = !isCm && mm % 5 == 0
            val h = if (isCm) 12f else if (isHalf) 7.5f else 4.2f
            val col = if (isCm) "#0f172a" else if (isHalf) "#334155" else "#94a3b8"
            val sw = if (isCm) "0.42" else "0.24"
            ticks.append("<line x1=\"$mm\" y1=\"24\" x2=\"$mm\" y2=\"${24f - h}\" stroke=\"$col\" stroke-width=\"$sw\"/>")
            if (isCm) {
                val cm = mm / 10
                val txt = if (cm == 0) "0" else cm.toString()
                val left = String.format(Locale.US, "%.4f", mm * 100f / wMm)
                val alignment = if (mm == 0) "translateX(0)" else if (mm == wMm) "translateX(-100%)" else "translateX(-50%)"
                labels.append("<span class=\"ruler-cm-label\" style=\"left:$left%;transform:$alignment\">$txt</span>")
            }
        }
        if (wMm % 10 != 0) {
            val endpoint = String.format(Locale.US, "%.1f", wMm / 10f)
            labels.append("<span class=\"ruler-cm-label\" style=\"left:100%;transform:translateX(-100%)\">$endpoint</span>")
        }

        val colGuides = StringBuilder()
        val cols = state.effectiveColumns
        if (cols >= 2) {
            for (c in 1 until cols) {
                val gx = m + (usable.toFloat() * c / cols)
                val gxStr = String.format(Locale.US, "%.2f", gx)
                colGuides.append("<line x1=\"$gxStr\" y1=\"0\" x2=\"$gxStr\" y2=\"24\" stroke=\"#4f46e5\" stroke-width=\"0.4\" stroke-dasharray=\"1.5,1\"/>")
            }
        }

        return """
            <div class="a4-ruler-stage-top no-print" style="width:${widthPx}px;">
              <svg viewBox="0 0 $wMm 24" width="${widthPx}" height="24" preserveAspectRatio="none" class="ruler-svg-top">
                <rect x="0" y="0" width="$m" height="24" fill="#fde68a" opacity="0.72"/>
                <rect x="${wMm - m}" y="0" width="$m" height="24" fill="#fde68a" opacity="0.72"/>
                <rect x="$m" y="0" width="$usable" height="24" fill="#fffbeb"/>
                <line x1="$m" y1="0" x2="$m" y2="24" stroke="#0f766e" stroke-width="0.45" stroke-dasharray="1.2,0.8"/>
                <line x1="${wMm - m}" y1="0" x2="${wMm - m}" y2="24" stroke="#0f766e" stroke-width="0.45" stroke-dasharray="1.2,0.8"/>
                $colGuides
                $ticks
              </svg>
              $labels
            </div>
        """.trimIndent()
    }

    private fun buildLeftVerticalRulerSvg(
        state: PrintOptimizerState,
        cssPxPerMmY: Float
    ): String {
        val hMm = state.orientation.heightMm
        val m = state.marginMm
        val usable = max(100, hMm - m * 2)
        val heightPx = String.format(Locale.US, "%.2f", hMm * cssPxPerMmY)
        val ticks = StringBuilder()
        val labels = StringBuilder()

        for (mm in 0..hMm) {
            val isCm = mm % 10 == 0
            val isHalf = !isCm && mm % 5 == 0
            val w = if (isCm) 11f else if (isHalf) 7f else 4f
            val col = if (isCm) "#0f172a" else if (isHalf) "#334155" else "#94a3b8"
            val sw = if (isCm) "0.42" else "0.24"
            ticks.append("<line x1=\"24\" y1=\"$mm\" x2=\"${24f - w}\" y2=\"$mm\" stroke=\"$col\" stroke-width=\"$sw\"/>")
            if (isCm) {
                val cm = mm / 10
                val top = String.format(Locale.US, "%.4f", mm * 100f / hMm)
                val alignment = if (mm == 0) "translateY(0)" else if (mm == hMm) "translateY(-100%)" else "translateY(-50%)"
                labels.append("<span class=\"ruler-cm-label\" style=\"top:$top%;transform:$alignment\">$cm</span>")
            }
        }
        if (hMm % 10 != 0) {
            val endpoint = String.format(Locale.US, "%.1f", hMm / 10f)
            labels.append("<span class=\"ruler-cm-label\" style=\"top:100%;transform:translateY(-100%)\">$endpoint</span>")
        }

        return """
            <div class="a4-ruler-left no-print" style="height:${heightPx}px;">
              <svg viewBox="0 0 24 $hMm" width="24" height="${heightPx}" preserveAspectRatio="none" class="ruler-svg-left">
                <rect x="0" y="0" width="24" height="$m" fill="#fde68a" opacity="0.72"/>
                <rect x="0" y="${hMm - m}" width="24" height="$m" fill="#fde68a" opacity="0.72"/>
                <rect x="0" y="$m" width="24" height="$usable" fill="#fffbeb"/>
                <line x1="0" y1="$m" x2="24" y2="$m" stroke="#0f766e" stroke-width="0.45" stroke-dasharray="1.2,0.8"/>
                <line x1="0" y1="${hMm - m}" x2="24" y2="${hMm - m}" stroke="#0f766e" stroke-width="0.45" stroke-dasharray="1.2,0.8"/>
                $ticks
              </svg>
              $labels
            </div>
        """.trimIndent()
    }

    private fun buildTocSheetHtml(
        subject: SubjectFullModel,
        chapters: List<ChapterModel>,
        scope: ExportScope,
        sheetClasses: String,
        isUrdu: Boolean
    ): String {
        val rows = StringBuilder()
        for (ch in chapters) {
            rows.append(
                "<tr><td><span class=\"toc-chapter-number\">${ch.id}</span></td>" +
                    "<td><strong class=\"toc-title-hi\">${escapeHtml(ch.titleHindi)}</strong>" +
                    "<span class=\"toc-title-en\" dir=\"ltr\">${escapeHtml(ch.titleEnglish)}</span></td>" +
                    "<td class=\"toc-unit\">${escapeHtml(ch.unitLabel)}</td>" +
                    "<td><span class=\"toc-marks-badge\">${escapeHtml(ch.bsebMarksRange)}</span></td></tr>"
            )
        }
        val dirAttr = if (isUrdu) "dir=\"rtl\" lang=\"ur\"" else ""
        val uniqueUnits = chapters.map { it.unitLabel }.filter(String::isNotBlank).distinct()
        val unitPills = uniqueUnits.joinToString("") {
            "<span class=\"toc-unit-pill\">${escapeHtml(it)}</span>"
        }
        val coverTitle = if (isUrdu) "بہار بورڈ جماعت ۱۲ • مکمل نصاب اور نمبرات کی تقسیم"
        else "बिहार बोर्ड कक्षा 12 • संपूर्ण पाठ्यक्रम एवं अंक विभाजन"
        val scopeLabel = if (isUrdu) {
            if (scope == ExportScope.BOOK) "مکمل کتاب · ${chapters.size} اسباق" else "اکائی بُک لیٹ · ${chapters.size} اسباق"
        } else {
            if (scope == ExportScope.BOOK) "संपूर्ण पुस्तक · ${chapters.size} अध्याय" else "इकाई बुकलेट · ${chapters.size} अध्याय"
        }
        val subjectTitle = "${escapeHtml(subject.nameHindi)} (${escapeHtml(subject.nameEnglish)})"
        val theoryMarksLabel = if (isUrdu) "کل نظری نمبر" else "कुल थ्योरी अंक"
        val th1 = if (isUrdu) "نمبر" else "क्र."
        val th2 = if (isUrdu) "سبق کا نام (اردو/انگریزی)" else "अध्याय का नाम (Hindi & English)"
        val th3 = if (isUrdu) "اکائی" else "इकाई (Unit)"
        val th4 = if (isUrdu) "بورڈ نمبر" else "बोर्ड अंक"

        return """
            <article class="$sheetClasses toc-sheet" $dirAttr data-toc-sheet="true">
              <header class="toc-cover-header">
                <div class="toc-cover-kicker">${escapeHtml(coverTitle)}</div>
                <div class="toc-cover-heading">
                  <div><h1>$subjectTitle</h1><div class="toc-cover-scope">${escapeHtml(scopeLabel)}</div></div>
                  <div class="toc-total-marks"><span>$theoryMarksLabel</span><strong>${escapeHtml(subject.totalMarksLabel)}</strong></div>
                </div>
                <div class="toc-unit-pills">$unitPills</div>
              </header>
              <table class="bio-table toc-table">
                <colgroup><col style="width:8%"/><col style="width:56%"/><col style="width:18%"/><col style="width:18%"/></colgroup>
                <thead><tr><th>$th1</th><th>$th2</th><th>$th3</th><th>$th4</th></tr></thead>
                <tbody>$rows</tbody>
              </table>
            </article>
        """.trimIndent()
    }

    private fun buildChapterSheetHtml(
        subject: SubjectFullModel,
        chapter: ChapterModel,
        sheetClasses: String,
        state: PrintOptimizerState,
        isUrdu: Boolean
    ): String {
        val isPhysics = subject.id == "physics"
        val isMath = subject.id == "mathematics"
        val theory = if (isPhysics && chapter.fullNotesHtml.isNotBlank()) {
            chapter.fullNotesHtml + buildPhysicsSupplementHtml(chapter)
        } else if (chapter.fullNotesHtml.isNotBlank()) {
            chapter.fullNotesHtml
        } else {
            buildStructuredChapterHtml(chapter, isUrdu, isPhysics)
        }
        val smartReferenceHtml = buildString {
            if (state.includeFormulas && (isPhysics || isMath)) {
                append(buildFormulaReferenceHtml(chapter, isUrdu))
            }
            if (state.includeUnitsDimensions && isPhysics) {
                append(buildUnitsDimensionsHtml(chapter, isUrdu))
            }
        }
        val notesHtml = "$smartReferenceHtml<div class=\"theory-content\">$theory</div>"

        val pyqHtml = buildPyqHtml(chapter, isUrdu, state)
        val dirAttr = if (isUrdu) "dir=\"rtl\" lang=\"ur\"" else ""
        val studentHeader = if (state.showStudentHeader) {
            listOf(state.studentName, state.schoolName, state.targetExamYear)
                .filter { it.isNotBlank() }
                .joinToString(" · ") { escapeHtml(it) }
                .takeIf { it.isNotBlank() }
                ?.let { """<div class="student-print-header">$it</div>""" }
                .orEmpty()
        } else ""
        val footerLeft = if (isUrdu) "بہار بورڈ جماعت ۱۲ ${escapeHtml(subject.nameHindi)} · سبق ${chapter.id}" else "BSEB कक्षा 12 ${escapeHtml(subject.nameHindi)} · अध्याय ${chapter.id}"
        val footerRight = listOfNotNull(
            state.studentFooterLabel.takeIf { it.isNotBlank() }?.let(::escapeHtml),
            if (isUrdu) "دستیاب سابقہ سوالات · آف لائن A4 پرنٹ" else "Available PYQs · Offline A4 Print Ready"
        ).joinToString(" · ")

        return """
            <article class="$sheetClasses" $dirAttr data-subject-id="${escapeHtml(subject.id)}" data-chapter-id="${chapter.id}">
              <header class="header-banner chapter-banner">
                <div class="chapter-meta-row">
                  <span class="chapter-number-pill">${if (isUrdu) "سبق" else "अध्याय"} ${chapter.id.toString().padStart(2, '0')}</span>
                  <span>${escapeHtml(chapter.unitLabel)}</span>
                  <span>${if (isUrdu) "بورڈ وزن" else "बोर्ड वेटेज"}: ${escapeHtml(chapter.bsebMarksRange)}</span>
                </div>
                <h1>${escapeHtml(chapter.titleHindi)}</h1>
                <div class="chapter-title-en" dir="ltr">${escapeHtml(chapter.titleEnglish)}</div>
                $studentHeader
              </header>
              <div class="notes-body-source is-packed-hidden">
                $notesHtml
                $pyqHtml
              </div>
              <footer class="sheet-footer">
                <span>$footerLeft</span>
                <span>$footerRight</span>
                <span class="sheet-page-number"></span>
              </footer>
            </article>
        """.trimIndent()
    }

    private fun buildFormulaReferenceHtml(chapter: ChapterModel, isUrdu: Boolean): String {
        val formulas = collectStructuredChapterText(chapter)
            .flatMap { text -> EQUATION_EXPRESSION.findAll(plainText(text)).map { it.groupValues[1].trim() }.toList() }
            .filter { isStandaloneEquation(it) && FORMULA_SIGNAL.containsMatchIn(it) }
            .distinctBy { it.lowercase(Locale.ROOT) }
            .take(12)
        if (formulas.isEmpty()) return ""
        val title = if (isUrdu) "فارمولے اور مساوات (Formula & Equation Sheet)" else "सूत्र एवं समीकरण (Formula & Equation Sheet)"
        return buildString {
            append("<section class=\"smart-reference-box formula-reference\" data-pdf-block>")
            append("<h2>").append(escapeHtml(title)).append("</h2><div class=\"formula-strip\">")
            formulas.forEach { append("<code>").append(escapeHtml(it)).append("</code>") }
            append("</div></section>")
        }
    }

    private fun buildUnitsDimensionsHtml(chapter: ChapterModel, isUrdu: Boolean): String {
        val entries = buildList {
            collectStructuredChapterText(chapter).forEach { raw ->
                val text = plainText(raw)
                val dimensions = DIMENSION_LABEL_EXPRESSION.findAll(text).map { it.groupValues[1].trim() }.toList()
                    .ifEmpty { DIMENSION_EXPRESSION.findAll(text).map { it.value.trim() }.toList() }
                UNIT_LABEL_EXPRESSION.findAll(text).forEach { match ->
                    val unit = match.groupValues[1].trim().takeIf { it.length <= 55 } ?: return@forEach
                    add((listOf(unit) + dimensions).distinct().joinToString(" · "))
                }
                CONSTANT_UNIT_EXPRESSION.findAll(text)
                    .map { it.groupValues[1].trim() }
                    .filter { it.length <= 100 && UNIT_SIGNAL.containsMatchIn(it) }
                    .forEach { constant -> add((listOf(constant) + dimensions).distinct().joinToString(" · ")) }
                EQUATION_EXPRESSION.findAll(text)
                    .map { it.groupValues[1].trim() }
                    .filter { isStandaloneEquation(it) && it.length <= 100 && UNIT_SIGNAL.containsMatchIn(it) }
                    .forEach { equation ->
                        add((listOf(equation) + dimensions).distinct().joinToString(" · "))
                    }
                if (UNIT_SIGNAL.containsMatchIn(text)) {
                    dimensions.forEach { dimension -> add(dimension) }
                }
            }
        }.filter { it.length in 2..115 }
            .distinctBy { it.lowercase(Locale.ROOT) }
            .take(10)
        if (entries.isEmpty()) return ""
        val title = if (isUrdu) "اکائیاں، ابعاد اور مستقلات (Units, Dimensions & Constants)" else
            "SI मात्रक, विमा एवं नियतांक (Units, Dimensions & Constants)"
        return buildString {
            append("<section class=\"smart-reference-box units-reference\" data-pdf-block>")
            append("<h2>").append(escapeHtml(title)).append("</h2><div class=\"formula-strip\">")
            entries.forEach { append("<code>").append(escapeHtml(it)).append("</code>") }
            append("</div></section>")
        }
    }

    private fun collectStructuredChapterText(chapter: ChapterModel): List<String> = buildList {
        add(chapter.overview)
        chapter.keyPointGroups.forEach { group ->
            add(group.heading)
            addAll(group.points)
        }
        chapter.definitions.forEach { definition ->
            add(definition.term)
            add(definition.englishTerm)
            add(definition.definition)
        }
        chapter.table?.let { table ->
            add(table.title)
            addAll(table.headers)
            table.rows.forEach { addAll(it) }
        }
        chapter.diagram?.let { diagram ->
            add(diagram.title)
            add(diagram.subtitle)
            add(diagram.caption)
            diagram.labels.forEach { label ->
                add(label.label)
                add(label.detail)
            }
        }
        addAll(chapter.importantFacts)
        addAll(chapter.mcqs.map { it.question })
        addAll(chapter.shortQuestions.map { it.question })
        addAll(chapter.longQuestions.map { it.question })
    }.filter(String::isNotBlank)

    private fun plainText(raw: String): String = raw
        .replace(Regex("<[^>]*>"), " ")
        .replace("&nbsp;", " ", ignoreCase = true)
        .replace("&amp;", "&", ignoreCase = true)
        .replace("&lt;", "<", ignoreCase = true)
        .replace("&gt;", ">", ignoreCase = true)
        .replace(Regex("\\s+"), " ")
        .trim()

    private fun formatInlineEquations(raw: String): String {
        val matches = EQUATION_EXPRESSION.findAll(raw).filter { isStandaloneEquation(it.groupValues[1]) }.toList()
        if (matches.isEmpty()) return escapeHtml(raw)
        return buildString {
            var cursor = 0
            matches.forEach { match ->
                append(escapeHtml(raw.substring(cursor, match.range.first)))
                val equation = match.groupValues[1]
                val compactClass = if (equation.length <= 56) " formula-inline-short" else ""
                append("<span class=\"formula-inline$compactClass\">")
                append(escapeHtml(equation))
                append("</span>")
                cursor = match.range.last + 1
            }
            append(escapeHtml(raw.substring(cursor)))
        }
    }

    private fun isStandaloneEquation(expression: String): Boolean {
        if (expression.length !in 5..120) return false
        val rhs = expression.substringAfter('=').trim()
        val hasOperator = rhs.any { it in "·×/*+−-÷√^±∫∑" }
        val hasIndexedTerm = rhs.any { it in "₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺" }
        val hasGreekSymbol = rhs.any { it in "αβγδεζηθικλμνξοπρστυφχψωΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ" }
        val compactProduct = rhs.count(Char::isLetter) >= 2 && rhs.none(Char::isWhitespace)
        return hasOperator || hasIndexedTerm || hasGreekSymbol || compactProduct
    }

    private fun buildStructuredChapterHtml(ch: ChapterModel, isUrdu: Boolean, isPhysics: Boolean): String {
        fun text(value: String) = if (isPhysics) formatInlineEquations(value) else escapeHtml(value)
        val sb = StringBuilder()
        if (ch.overview.isNotBlank()) {
            val overviewLbl = if (isUrdu) "سبق کا خلاصہ: " else "अध्याय सारांश: "
            sb.append("<div class=\"box-ncert theory-block\" data-pdf-block><strong>").append(overviewLbl).append("</strong>")
                .append(text(ch.overview)).append("</div>")
        }
        for ((idx, grp) in ch.keyPointGroups.withIndex()) {
            val heading = grp.heading.trim().replace(Regex("^(?:${idx + 1}\\s*[.)-]\\s*)+"), "")
            val isDerivation = Regex("व्युत्पत्ति|व्युत्पादन|स्थापित|derive|derivation", RegexOption.IGNORE_CASE)
                .containsMatchIn(heading)
            if (isDerivation) {
                sb.append("<section class=\"derivation-box theory-block\" data-pdf-block>")
                sb.append("<h2 class=\"sec-banner\" data-pdf-keep-with-next=\"true\">")
                    .append("${idx + 1}. ${text(heading)}</h2>")
                sb.append("<ol class=\"note-list derivation-steps\">")
            } else {
                sb.append("<h2 class=\"sec-banner theory-block\" data-pdf-block data-pdf-keep-with-next=\"true\">")
                    .append("${idx + 1}. ${text(heading)}</h2>")
                sb.append("<ul class=\"note-list theory-block\">")
            }
            for (pt in grp.points) {
                sb.append("<li data-pdf-block>").append(text(pt)).append("</li>")
            }
            sb.append(if (isDerivation) "</ol></section>" else "</ul>")
        }
        if (ch.definitions.isNotEmpty()) {
            val defTitle = if (isUrdu) "اہم تعریفات اور ادبی اصطلاحات" else "प्रमुख परिभाषाएँ एवं सूत्र"
            sb.append("<h2 class=\"sec-banner theory-block\" data-pdf-block data-pdf-keep-with-next=\"true\">$defTitle</h2>")
            for (d in ch.definitions) {
                sb.append("<div class=\"box-flow theory-block\" data-pdf-block><strong>")
                    .append(text(d.term))
                    if (!isUrdu && d.englishTerm.isNotBlank()) sb.append(" (${text(d.englishTerm)})")
                    sb.append(":</strong> ").append(text(d.definition)).append("</div>")
            }
        }
        ch.table?.let { tbl ->
            if (tbl.headers.isNotEmpty() && tbl.rows.isNotEmpty()) {
                sb.append("<div class=\"table-wrapper-block table-container\" data-pdf-block data-pdf-table=\"true\">")
                sb.append("<div class=\"table-cap\">").append(text(tbl.title)).append("</div>")
                sb.append("<table class=\"bio-table\"><thead><tr>")
                for (h in tbl.headers) sb.append("<th>").append(text(h)).append("</th>")
                sb.append("</tr></thead><tbody>")
                for (r in tbl.rows) {
                    sb.append("<tr>")
                    for (cell in r) sb.append("<td>").append(text(cell)).append("</td>")
                    sb.append("</tr>")
                }
                sb.append("</tbody></table></div>")
            }
        }
        ch.diagram?.let { diagram ->
            val diagramSvg = diagram.svg.ifBlank { if (isPhysics) physicsDiagramFallbackSvg(ch.id) else "" }
            if (diagramSvg.isNotBlank() || diagram.title.isNotBlank() || diagram.labels.isNotEmpty()) {
                sb.append("<figure class=\"diagram-slot\" data-pdf-block>")
                if (diagramSvg.isNotBlank()) {
                    sb.append("<div class=\"diagram-svg-wrap\">").append(diagramSvg).append("</div>")
                }
                if (diagram.title.isNotBlank()) {
                    sb.append("<div class=\"diagram-title\">").append(text(diagram.title)).append("</div>")
                }
                if (diagram.subtitle.isNotBlank()) {
                    sb.append("<div class=\"diagram-subtitle\">").append(text(diagram.subtitle)).append("</div>")
                }
                if (diagram.labels.isNotEmpty()) {
                    sb.append("<ul class=\"note-list\">")
                    diagram.labels.forEach { label ->
                        sb.append("<li><strong>").append(text(label.label)).append("</strong>")
                        if (label.detail.isNotBlank()) {
                            sb.append(": ").append(text(label.detail))
                        }
                        sb.append("</li>")
                    }
                    sb.append("</ul>")
                }
                if (diagram.caption.isNotBlank()) {
                    sb.append("<figcaption class=\"diagram-caption\">")
                        .append(text(diagram.caption))
                        .append("</figcaption>")
                }
                sb.append("</figure>")
            }
        }
        if (ch.importantFacts.isNotEmpty()) {
            val factTitle = if (isUrdu) "بورڈ امتحان کے انتہائی اہم نکات" else "बोर्ड परीक्षा VVI तथ्य"
            sb.append("<div class=\"box-vvi vvi-box\" data-pdf-block><span class=\"box-title\">$factTitle</span><ul class=\"note-list\">")
            for (f in ch.importantFacts) {
                sb.append("<li>").append(text(f)).append("</li>")
            }
            sb.append("</ul></div>")
        }
        return sb.toString()
    }

    private fun buildPhysicsSupplementHtml(chapter: ChapterModel): String {
        val supplements = chapter.keyPointGroups.filter { it.heading.startsWith("पूरक:") }
        if (supplements.isEmpty()) return ""
        val supplementChapter = chapter.copy(
            overview = "",
            keyPointGroups = supplements,
            definitions = emptyList(),
            table = null,
            diagram = null,
            importantFacts = emptyList(),
            mcqs = emptyList(),
            shortQuestions = emptyList(),
            longQuestions = emptyList(),
            fullNotesHtml = ""
        )
        return "<section class=\"physics-supplements\">" +
            buildStructuredChapterHtml(supplementChapter, isUrdu = false, isPhysics = true) +
            "</section>"
    }

    private fun physicsDiagramFallbackSvg(chapterId: Int): String = when (chapterId) {
        12 -> """
            <svg viewBox="0 0 520 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hydrogen atom energy levels">
              <rect width="520" height="230" fill="#ffffff"/>
              <text x="22" y="24" font-size="15" font-weight="700" fill="#0f172a">Hydrogen energy levels</text>
              <line x1="75" y1="48" x2="490" y2="48" stroke="#64748b" stroke-dasharray="5 4"/>
              <text x="20" y="52" font-size="12" fill="#334155">0 eV</text>
              <line x1="75" y1="91" x2="490" y2="91" stroke="#0f766e" stroke-width="2"/>
              <line x1="75" y1="128" x2="490" y2="128" stroke="#0f766e" stroke-width="2"/>
              <line x1="75" y1="166" x2="490" y2="166" stroke="#0f766e" stroke-width="2"/>
              <line x1="75" y1="202" x2="490" y2="202" stroke="#0f766e" stroke-width="2"/>
              <text x="28" y="95" font-size="12" fill="#334155">n = 4</text>
              <text x="28" y="132" font-size="12" fill="#334155">n = 3</text>
              <text x="28" y="170" font-size="12" fill="#334155">n = 2</text>
              <text x="28" y="206" font-size="12" fill="#334155">n = 1</text>
              <path d="M170 94 L170 122 M164 116 L170 123 L176 116" fill="none" stroke="#dc2626" stroke-width="2"/>
              <path d="M290 131 L290 159 M284 153 L290 160 L296 153" fill="none" stroke="#dc2626" stroke-width="2"/>
              <path d="M410 169 L410 195 M404 189 L410 196 L416 189" fill="none" stroke="#dc2626" stroke-width="2"/>
              <text x="185" y="113" font-size="11" fill="#991b1b">ΔE = hν</text>
              <text x="305" y="151" font-size="11" fill="#991b1b">emission</text>
            </svg>
        """.trimIndent()
        13 -> """
            <svg viewBox="0 0 520 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Nuclear binding energy per nucleon curve">
              <rect width="520" height="230" fill="#ffffff"/>
              <text x="22" y="24" font-size="15" font-weight="700" fill="#0f172a">Binding energy per nucleon</text>
              <line x1="65" y1="190" x2="490" y2="190" stroke="#334155" stroke-width="1.5"/>
              <line x1="65" y1="190" x2="65" y2="45" stroke="#334155" stroke-width="1.5"/>
              <text x="250" y="218" font-size="12" fill="#334155">Mass number A</text>
              <text x="16" y="115" font-size="12" fill="#334155" transform="rotate(-90 16 115)">BE / A (MeV)</text>
              <text x="42" y="58" font-size="10" fill="#475569">9</text>
              <text x="42" y="192" font-size="10" fill="#475569">0</text>
              <polyline points="68,183 91,145 117,115 151,92 190,75 229,64 269,58 304,56 339,59 375,65 414,73 450,81 482,88"
                fill="none" stroke="#0f766e" stroke-width="3" stroke-linejoin="round"/>
              <line x1="304" y1="56" x2="304" y2="190" stroke="#94a3b8" stroke-dasharray="4 4"/>
              <circle cx="304" cy="56" r="4" fill="#dc2626"/>
              <text x="278" y="45" font-size="11" font-weight="700" fill="#991b1b">Fe-56</text>
              <text x="75" y="205" font-size="10" fill="#475569">1</text>
              <text x="294" y="205" font-size="10" fill="#475569">56</text>
              <text x="462" y="205" font-size="10" fill="#475569">A</text>
            </svg>
        """.trimIndent()
        14 -> """
            <svg viewBox="0 0 600 245" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Rectifier and logic gate overview">
              <rect width="600" height="245" fill="#ffffff"/>
              <text x="20" y="23" font-size="15" font-weight="700" fill="#0f172a">Full-wave rectifier and logic gates</text>
              <rect x="22" y="47" width="116" height="52" rx="4" fill="#f0fdfa" stroke="#0f766e"/>
              <text x="40" y="69" font-size="12" font-weight="700" fill="#0f172a">AC input</text>
              <text x="42" y="87" font-size="10" fill="#334155">~ sinusoidal</text>
              <path d="M142 73 H184 M176 67 L184 73 L176 79" fill="none" stroke="#334155" stroke-width="2"/>
              <rect x="190" y="47" width="162" height="52" rx="4" fill="#eff6ff" stroke="#2563eb"/>
              <text x="211" y="69" font-size="12" font-weight="700" fill="#0f172a">Diode bridge</text>
              <text x="218" y="87" font-size="10" fill="#334155">four diodes</text>
              <path d="M356 73 H398 M390 67 L398 73 L390 79" fill="none" stroke="#334155" stroke-width="2"/>
              <rect x="404" y="47" width="160" height="52" rx="4" fill="#fff7ed" stroke="#ea580c"/>
              <text x="434" y="69" font-size="12" font-weight="700" fill="#0f172a">Pulsating DC</text>
              <text x="432" y="87" font-size="10" fill="#334155">load / output</text>
              <line x1="20" y1="124" x2="580" y2="124" stroke="#cbd5e1"/>
              <text x="20" y="146" font-size="12" font-weight="700" fill="#334155">Basic logic gate symbols (inputs → output)</text>
              <g font-size="11" font-weight="700" fill="#0f172a" text-anchor="middle" stroke="#0f766e" stroke-width="1.5">
                <rect x="20" y="160" width="96" height="54" rx="3" fill="#f8fafc"/><text x="68" y="191" stroke="none">AND</text>
                <rect x="134" y="160" width="96" height="54" rx="3" fill="#f8fafc"/><text x="182" y="191" stroke="none">OR</text>
                <rect x="248" y="160" width="96" height="54" rx="3" fill="#f8fafc"/><text x="296" y="191" stroke="none">NOT</text>
                <rect x="362" y="160" width="96" height="54" rx="3" fill="#f8fafc"/><text x="410" y="191" stroke="none">NAND</text>
                <rect x="476" y="160" width="96" height="54" rx="3" fill="#f8fafc"/><text x="524" y="191" stroke="none">NOR</text>
              </g>
            </svg>
        """.trimIndent()
        15 -> """
            <svg viewBox="0 0 620 180" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Communication system block diagram">
              <rect width="620" height="180" fill="#ffffff"/>
              <text x="20" y="25" font-size="15" font-weight="700" fill="#0f172a">Communication system</text>
              <g fill="#f8fafc" stroke="#0f766e" stroke-width="1.5">
                <rect x="18" y="62" width="92" height="58" rx="4"/>
                <rect x="135" y="62" width="92" height="58" rx="4"/>
                <rect x="252" y="62" width="92" height="58" rx="4"/>
                <rect x="369" y="62" width="92" height="58" rx="4"/>
                <rect x="486" y="62" width="112" height="58" rx="4"/>
              </g>
              <g fill="#0f172a" font-size="11" font-weight="700" text-anchor="middle">
                <text x="64" y="86">Information</text><text x="64" y="103">source</text>
                <text x="181" y="86">Transmitter</text><text x="181" y="103">modulator</text>
                <text x="298" y="86">Communication</text><text x="298" y="103">channel</text>
                <text x="415" y="86">Receiver</text><text x="415" y="103">demodulator</text>
                <text x="542" y="86">Destination</text><text x="542" y="103">output</text>
              </g>
              <g fill="none" stroke="#334155" stroke-width="2">
                <path d="M112 91 H130 M124 85 L130 91 L124 97"/>
                <path d="M229 91 H247 M241 85 L247 91 L241 97"/>
                <path d="M346 91 H364 M358 85 L364 91 L358 97"/>
                <path d="M463 91 H481 M475 85 L481 91 L475 97"/>
              </g>
              <text x="300" y="148" font-size="11" text-anchor="middle" fill="#475569">Noise may enter the channel; amplification and filtering support reliable reception.</text>
            </svg>
        """.trimIndent()
        else -> ""
    }

    private fun formatYearBadge(rawYear: String): String {
        val clean = rawYear.trim()
        if (clean.isEmpty()) return ""
        return if (clean.contains("BSEB", ignoreCase = true)) {
            "[${escapeHtml(clean)}]"
        } else {
            "[BSEB ${escapeHtml(clean)}]"
        }
    }

    private fun buildPyqHtml(ch: ChapterModel, isUrdu: Boolean, state: PrintOptimizerState): String {
        val mcqs = ch.mcqs.filter { state.pyqFilterMode == PyqFilterMode.ALL || isRepeatedQuestion(it.year, it.variants.map { variant -> variant.year }) }
        val shorts = ch.shortQuestions.filter { state.pyqFilterMode == PyqFilterMode.ALL || isRepeatedQuestion(it.year, it.variants.map { variant -> variant.year }) }
        val longs = ch.longQuestions.filter { state.pyqFilterMode == PyqFilterMode.ALL || isRepeatedQuestion(it.year, it.variants.map { variant -> variant.year }) }
        val includedMcqs = if (state.includeObjectivePyqs) mcqs else emptyList()
        val includedShorts = if (state.includeShortPyqs) shorts else emptyList()
        val includedLongs = if (state.includeLongPyqs) longs else emptyList()
        val hasMcqs = includedMcqs.isNotEmpty()
        val hasShorts = includedShorts.isNotEmpty()
        val hasLongs = includedLongs.isNotEmpty()
        val totalCount = includedMcqs.size + includedShorts.size + includedLongs.size
        if (totalCount == 0) {
            return if (state.pyqFilterMode == PyqFilterMode.REPEATED_ONLY) {
                "<div class=\"pyq-count-summary\">No entries with two or more distinct recorded exam years are available for this chapter.</div>"
            } else {
                ""
            }
        }
        val sb = StringBuilder()
        val pyqBanner = if (isUrdu) "دستیاب سابقہ سوالات (درج شدہ سالوں کے مطابق)" else "उपलब्ध PYQ प्रश्न (वर्ष टैग जैसा दर्ज है)"
        val orPrefix = if (isUrdu) "یا:" else "↳ या:"
        val ansPrefix = if (isUrdu) "جواب:" else "उत्तर:"

        sb.append("<h2 class=\"sec-banner pyq-banner\" data-pdf-block data-pdf-keep-with-next=\"true\">$pyqBanner</h2>")
        val countSummary = if (isUrdu) {
            "دستیاب اندراجات: ${includedMcqs.size} معروضی · ${includedShorts.size} مختصر · ${includedLongs.size} طویل · $totalCount کل؛ متبادل سوالات الگ شمار نہیں ہوئے۔"
        } else {
            "उपलब्ध प्रश्न: ${includedMcqs.size} वस्तुनिष्ठ · ${includedShorts.size} लघु · ${includedLongs.size} दीर्घ · कुल $totalCount; वैकल्पिक रूप अलग प्रश्न नहीं गिने गए हैं।"
        }
        sb.append("<div class=\"pyq-count-summary\">$countSummary</div>")

        if (hasMcqs) {
            val mcqTitle = if (isUrdu) "۱-نمبر معروضی سوالات (Objective MCQs)" else "1-अंक वस्तुनिष्ठ प्रश्न (Objective MCQs)"
            sb.append("<h3 class=\"sub-heading pyq-mcq\" data-pdf-block data-pdf-keep-with-next=\"true\">$mcqTitle</h3>")
            val labels = if (isUrdu) listOf("(الف)", "(ب)", "(ج)", "(د)") else listOf("(A)", "(B)", "(C)", "(D)")
            val qTag = if (isUrdu) "سوال" else "Q"
            for ((idx, m) in includedMcqs.withIndex()) {
                sb.append("<div class=\"pyq-item pyq-mcq\" data-pdf-block>")
                sb.append("<div class=\"pyq-q\"><strong>$qTag ${idx + 1}.</strong> ${escapeHtml(m.question)} <span class=\"yr-tag\" dir=\"ltr\">${formatYearBadge(m.year)}</span></div>")
                for (v in m.variants) {
                    sb.append("<div class=\"pyq-variant\">$orPrefix ${escapeHtml(v.question)} <span class=\"yr-tag\" dir=\"ltr\">${formatYearBadge(v.year)}</span></div>")
                }
                sb.append("<div class=\"pyq-opts\">")
                for ((oIdx, opt) in m.options.withIndex()) {
                    val lbl = labels.getOrElse(oIdx) { "(${oIdx + 1})" }
                    sb.append("<span><strong>$lbl</strong> ${escapeHtml(opt)}</span>")
                }
                sb.append("</div>")
                val ansLbl = labels.getOrElse(m.correctIndex) { labels.firstOrNull() ?: "" }
                val ansTxt = m.options.getOrElse(m.correctIndex) { "" }
                sb.append("<div class=\"pyq-direct-ans\"><strong>$ansPrefix $ansLbl ${escapeHtml(ansTxt)}</strong>")
                if (m.explanation.isNotBlank()) sb.append(" — ${escapeHtml(m.explanation)}")
                sb.append("</div>")
                sb.append("<div class=\"pyq-blank-ans\">$ansPrefix __________</div>")
                sb.append("</div>")
            }
        }

        if (hasShorts) {
            val shortTitle = if (isUrdu) "۲-نمبر مختصر سوالات (Short Answer PYQs)" else "2-अंक लघु उत्तरीय प्रश्न (Short Answer PYQs)"
            val sTag = if (isUrdu) "مختصر" else "S"
            sb.append("<h3 class=\"sub-heading pyq-short\" data-pdf-block data-pdf-keep-with-next=\"true\">$shortTitle</h3>")
            for ((idx, s) in includedShorts.withIndex()) {
                sb.append("<div class=\"pyq-subj-item pyq-short\" data-pdf-block>")
                sb.append("<div class=\"pyq-q\"><strong>$sTag ${idx + 1}.</strong> ${escapeHtml(s.question)} <span class=\"yr-tag\" dir=\"ltr\">${formatYearBadge(s.year)}</span></div>")
                for (v in s.variants) {
                    sb.append("<div class=\"pyq-variant\">$orPrefix ${escapeHtml(v.question)} <span class=\"yr-tag\" dir=\"ltr\">${formatYearBadge(v.year)}</span></div>")
                }
                sb.append("<div class=\"pyq-direct-ans\"><ul class=\"pyq-ans-list\">")
                for (pt in s.answerPoints) sb.append("<li>${escapeHtml(pt)}</li>")
                sb.append("</ul></div>")
                sb.append("<div class=\"pyq-blank-ans\">$ansPrefix ____________________________________</div>")
                sb.append("</div>")
            }
        }

        if (hasLongs) {
            val longTitle = if (isUrdu) "۵-نمبر طویل سوالات (Long Answer PYQs)" else "5-अंक दीर्घ उत्तरीय प्रश्न (Long Answer PYQs)"
            val lTag = if (isUrdu) "طویل" else "L"
            sb.append("<h3 class=\"sub-heading pyq-long\" data-pdf-block data-pdf-keep-with-next=\"true\">$longTitle</h3>")
            for ((idx, l) in includedLongs.withIndex()) {
                sb.append("<div class=\"pyq-subj-item pyq-long\" data-pdf-block>")
                sb.append("<div class=\"pyq-q\"><strong>$lTag ${idx + 1}.</strong> ${escapeHtml(l.question)} <span class=\"yr-tag\" dir=\"ltr\">${formatYearBadge(l.year)}</span></div>")
                for (v in l.variants) {
                    sb.append("<div class=\"pyq-variant\">$orPrefix ${escapeHtml(v.question)} <span class=\"yr-tag\" dir=\"ltr\">${formatYearBadge(v.year)}</span></div>")
                }
                sb.append("<div class=\"pyq-direct-ans\"><ul class=\"pyq-ans-list\">")
                for (pt in l.answerPoints) sb.append("<li>${escapeHtml(pt)}</li>")
                sb.append("</ul></div>")
                sb.append("<div class=\"pyq-blank-ans\">$ansPrefix ________________________________</div>")
                sb.append("</div>")
            }
        }

        return sb.toString()
    }

    private fun buildCss(
        state: PrintOptimizerState,
        cssPxPerMmX: Float,
        cssPxPerMmY: Float,
        isUrdu: Boolean
    ): String {
        val m = state.marginMm
        val px = state.fontSizePx
        val lh = state.lineHeight
        val wMm = state.orientation.widthMm
        val hMm = state.orientation.heightMm
        val pageSizeCss = state.orientation.cssSize
        val cols = state.effectiveColumns

        val logicalWidthPx = String.format(Locale.US, "%.2f", wMm * STD_PX_PER_MM)
        val logicalHeightPx = String.format(Locale.US, "%.2f", hMm * STD_PX_PER_MM)
        val physicalWidthPx = String.format(Locale.US, "%.2f", wMm * cssPxPerMmX)
        val physicalMinHeightPx = String.format(Locale.US, "%.2f", hMm * cssPxPerMmY)
        val physicalScaleX = String.format(Locale.US, "%.5f", cssPxPerMmX / STD_PX_PER_MM)
        val physicalScaleY = String.format(Locale.US, "%.5f", cssPxPerMmY / STD_PX_PER_MM)
        val columnGapPx = if (cols == 3) 10 else 14

        return """
            @font-face {
              font-family: 'Noto Nastaliq Urdu';
              src: url('file:///android_asset/fonts/NotoNastaliqUrdu.ttf') format('truetype');
              font-weight: 400 700;
              font-style: normal;
              font-display: swap;
            }
            @font-face {
              font-family: 'HindiHandwritten';
              src: url('file:///android_asset/fonts/Kalam-Regular.ttf') format('truetype');
              font-weight: 400;
              font-style: normal;
              font-display: block;
            }
            @font-face {
              font-family: 'HindiHandwritten';
              src: url('file:///android_asset/fonts/Kalam-Bold.ttf') format('truetype');
              font-weight: 700;
              font-style: normal;
              font-display: block;
            }
            @page { size: $pageSizeCss; margin: 0mm; }
            * { box-sizing: border-box; }
            .hindi-font-handwritten:not(.rtl-urdu) {
              font-family: 'HindiHandwritten', 'Noto Sans Devanagari', 'Kohinoor Devanagari', sans-serif;
            }
            .hindi-font-handwritten:not(.rtl-urdu) .chapter-title-en,
            .hindi-font-handwritten:not(.rtl-urdu) [dir="ltr"]:not(.formula-inline):not(code) {
              font-family: 'Noto Sans Devanagari', 'Kohinoor Devanagari', Arial, sans-serif;
            }
            .hindi-font-textbook:not(.rtl-urdu) {
              font-family: 'Noto Sans Devanagari', 'Kohinoor Devanagari', Arial, sans-serif;
            }
            html, body {
              margin: 0; padding: 0;
              background: #eef2f6 !important;
              color: #111111 !important;
              color-scheme: light only !important;
              font-family: ${if (isUrdu) "'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif" else if (state.notesFontStyle == NotesFontStyle.HANDWRITTEN) "'HindiHandwritten', 'Noto Sans Devanagari', 'Kohinoor Devanagari', sans-serif" else "'Noto Sans Devanagari', 'Kohinoor Devanagari', sans-serif"};
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .a4-sheet.rtl-urdu {
              direction: rtl !important;
              text-align: right !important;
              font-family: 'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif !important;
              line-height: $lh !important;
            }
            .a4-sheet.rtl-urdu h1,
            .a4-sheet.rtl-urdu h2,
            .a4-sheet.rtl-urdu h3,
            .a4-sheet.rtl-urdu p,
            .a4-sheet.rtl-urdu li,
            .a4-sheet.rtl-urdu th,
            .a4-sheet.rtl-urdu td {
              text-align: right;
              line-height: $lh;
            }
            .a4-sheet.rtl-urdu .header-banner h1 {
              line-height: $lh;
              padding: 2px 0 4px;
            }
            .a4-sheet.rtl-urdu .sec-banner,
            .a4-sheet.rtl-urdu .sub-heading,
            .a4-sheet.rtl-urdu .box-ncert,
            .a4-sheet.rtl-urdu .box-flow,
            .a4-sheet.rtl-urdu .box-vvi {
              border-left: none;
              border-right: 3px solid #0f4c5c;
              padding: 4px 8px;
            }
            .a4-sheet.rtl-urdu .note-list,
            .a4-sheet.rtl-urdu .pyq-ans-list {
              margin: 3px 16px 5px 0;
              padding: 0;
            }
            .a4-sheet.rtl-urdu .pyq-variant {
              padding-left: 0;
              padding-right: 10px;
              border-left: none;
              border-right: 2px solid #cbd5e1;
            }
            .a4-sheet.rtl-urdu .bio-table th,
            .a4-sheet.rtl-urdu .bio-table td {
              padding: 5px 6px;
            }
            .a4-sheet.rtl-urdu .pyq-q,
            .a4-sheet.rtl-urdu .pyq-opts-grid,
            .a4-sheet.rtl-urdu .pyq-opts-grid div {
              font-family: 'Noto Naskh Arabic', 'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', serif !important;
              font-weight: 600;
              line-height: $lh;
              letter-spacing: 0;
              color: #0f172a;
            }
            mark.notes-search-mark {
              background: #fef08a;
              color: #111827;
              padding: 0 1px;
              border-radius: 2px;
            }
            mark.notes-search-mark.current {
              background: #f59e0b;
              color: #ffffff;
            }
            body.pdf-export-capture mark.notes-search-mark {
              background: transparent !important;
              color: inherit !important;
              padding: 0 !important;
            }
            @media print {
              mark.notes-search-mark {
                background: transparent !important;
                color: inherit !important;
                padding: 0 !important;
              }
            }
            .viewport-wrap.fit-width { width: 100%; padding: 6px; }
            .viewport-wrap.fit-width .stage-frame { width: 100%; max-width: ${logicalWidthPx}px; margin: 0 auto; }
            .preview-page-card {
              position: relative;
              width: 100%;
              margin: 0 auto 16px;
              overflow: visible;
            }
            .fit-page-scaler {
              width: ${logicalWidthPx}px;
              height: ${logicalHeightPx}px;
              transform-origin: top left;
            }
            .a4-sheet.preview-page {
              display: flex;
              flex-direction: column;
              width: ${logicalWidthPx}px;
              max-width: 100%;
              height: ${physicalMinHeightPx}px;
              min-height: ${physicalMinHeightPx}px;
              padding-top: ${m}mm;
              padding-bottom: ${m}mm;
              padding-left: ${m}mm;
              padding-right: ${m}mm;
              margin: 0;
              border: 1px solid #cbd5e1;
              border-radius: 2px;
              background: #ffffff !important;
              color: #111111 !important;
              font-size: ${px}px;
              line-height: $lh;
              box-sizing: border-box;
              overflow: hidden;
              break-inside: avoid;
              page-break-inside: avoid;
            }
            .preview-page-columns {
              box-sizing: border-box;
              width: 100%;
              max-width: 100%;
              column-count: $cols;
              column-gap: ${columnGapPx}px;
              column-rule: 1px solid #E2E8F0;
              column-fill: balance;
              min-height: 0;
              flex: 1 1 auto;
              overflow-wrap: anywhere;
              overflow: hidden;
            }
            .preview-page-columns > * {
              box-sizing: border-box;
              min-width: 0;
              max-width: 100%;
              overflow-wrap: anywhere;
              break-inside: avoid;
              page-break-inside: avoid;
              -webkit-column-break-inside: avoid;
            }
            .preview-page-columns .pyq-banner {
              column-span: all;
              width: 100%;
              margin-top: 12px;
              margin-bottom: 8px;
            }
            .preview-page-columns svg,
            .preview-page-columns .svg-box,
            .preview-page-columns img,
            .preview-page-columns table,
            .preview-page-columns .vvi-box,
            .preview-page-columns .box-vvi,
            .preview-page-columns .diagram-slot,
            .preview-page-columns .table-container,
            .preview-page-columns .table-wrapper-block {
              display: block;
              max-width: 100% !important;
              width: 100% !important;
              height: auto !important;
              box-sizing: border-box;
              break-inside: avoid;
              page-break-inside: avoid;
              -webkit-column-break-inside: avoid;
              overflow: hidden;
            }
            .preview-page-columns table {
              box-sizing: border-box;
              font-size: 0.85em;
              table-layout: fixed;
              max-width: 100% !important;
              width: 100% !important;
            }
            .preview-page-columns table th,
            .preview-page-columns table td,
            .preview-page-columns th,
            .preview-page-columns td {
              box-sizing: border-box;
              word-wrap: break-word;
              overflow-wrap: anywhere;
              white-space: normal;
            }
            .preview-page-columns table {
              height: auto !important;
              break-inside: avoid;
              page-break-inside: avoid;
              -webkit-column-break-inside: avoid;
              overflow: hidden;
            }
            .preview-page-badge {
              height: 16px;
              padding-top: 2px;
              color: #334155;
              font: 10px/14px sans-serif;
              text-align: center;
              white-space: nowrap;
            }

            /* Hardware DPI-Calibrated A4 sheets with an individual ruler on every page */
            .viewport-wrap.real-1to1 {
              width: 100%;
              height: 100vh;
              overflow: auto;
              -webkit-overflow-scrolling: touch;
              padding: 0;
              background: #cbd5e1 !important;
            }
            .physical-pages-host {
              display: flex;
              flex-direction: column;
              align-items: center;
              width: max-content;
              min-width: 100%;
              padding: 12px 16px 16px;
              background: #cbd5e1;
            }
            .ruler-meta {
              position: sticky;
              top: 0;
              left: 0;
              z-index: 30;
              background: #0f4c5c;
              color: #ffffff;
              font-size: 10.5px;
              padding: 4px 10px;
              display: flex;
              justify-content: space-between;
              gap: 10px;
              white-space: nowrap;
              border-bottom: 1px solid #0d3b47;
            }
            .physical-page-card {
              display: grid;
              grid-template-columns: 24px ${physicalWidthPx}px;
              grid-template-rows: 24px ${physicalMinHeightPx}px 16px;
              width: max-content;
              margin-bottom: 16px;
              background: transparent;
            }
            .physical-page-scaler {
              width: ${logicalWidthPx}px;
              height: ${logicalHeightPx}px;
              transform-origin: top left;
              transform: scale($physicalScaleX, $physicalScaleY);
            }
            .physical-page-scaler .preview-page {
              width: ${logicalWidthPx}px !important;
              min-width: ${logicalWidthPx}px !important;
              max-width: ${logicalWidthPx}px !important;
              height: ${logicalHeightPx}px !important;
              min-height: ${logicalHeightPx}px !important;
            }
            .physical-page-badge {
              grid-column: 2;
              grid-row: 3;
              color: #334155;
              font: 10px/16px sans-serif;
              text-align: center;
              white-space: nowrap;
            }
            .physical-page-corner {
              grid-column: 1;
              grid-row: 1;
              width: 24px;
              height: 24px;
              background: #0f4c5c;
              color: #ffffff;
              font: 9px/24px monospace;
              text-align: center;
            }
            .physical-page-card > .a4-ruler-stage-top {
              grid-column: 2;
              grid-row: 1;
              position: static;
            }
            .physical-page-card > .a4-ruler-left {
              grid-column: 1;
              grid-row: 2;
              position: static;
            }
            .physical-page-card > .physical-page-scaler {
              grid-column: 2;
              grid-row: 2;
            }
            .ruler-grid-shell {
              display: grid;
              display: none;
            }
            .ruler-corner {
              position: sticky;
              top: 23px;
              left: 0;
              z-index: 25;
              width: 24px;
              height: 24px;
              background: #0f4c5c;
              color: #ffffff;
              font-size: 9px;
              font-weight: 700;
              font-family: monospace;
              display: flex;
              align-items: center;
              justify-content: center;
              border-right: 1px solid #475569;
              border-bottom: 1px solid #475569;
            }
            .a4-ruler-stage-top {
              position: sticky;
              top: 23px;
              z-index: 20;
              height: 24px;
              background: #fffbeb;
              border-bottom: 1px solid #475569;
              overflow: hidden;
            }
            .a4-ruler-left {
              position: sticky;
              left: 0;
              z-index: 18;
              width: 24px;
              background: #fffbeb;
              border-right: 1px solid #475569;
              overflow: hidden;
            }
            .a4-ruler-stage-top,
            .a4-ruler-left {
              position: relative;
            }
            .physical-page-card > .a4-ruler-stage-top,
            .physical-page-card > .a4-ruler-left {
              position: relative;
            }
            .ruler-cm-label {
              position: absolute;
              z-index: 1;
              color: #1E293B;
              background: #fffbeb;
              font: 8px/9px monospace;
              font-weight: 700;
              white-space: nowrap;
              pointer-events: none;
            }
            .a4-ruler-stage-top .ruler-cm-label { top: 0; }
            .a4-ruler-left .ruler-cm-label {
              right: 1px;
              text-align: right;
            }
            .ruler-svg-top, .ruler-svg-left { display: block; }
            /* Pure White A4 Sheet */
            .a4-sheet {
              width: 100%;
              max-width: 100%;
              box-sizing: border-box;
              background: #ffffff !important;
              color: #111111 !important;
              font-size: ${px}px;
              line-height: $lh;
              padding: ${m}mm;
              margin-bottom: 10px;
              border: 1px solid #cbd5e1;
              border-radius: 2px;
              overflow-wrap: break-word;
              word-wrap: break-word;
            }
            .a4-sheet .theory-content,
            .a4-sheet .theory-content > *,
            .a4-sheet .theory-content .box-ncert,
            .a4-sheet .theory-content .box-flow,
            .a4-sheet .theory-content .box-vvi,
            .a4-sheet .theory-content .table-wrapper-block,
            .a4-sheet .theory-content .diagram-slot,
            .a4-sheet .theory-content .svg-box,
            .a4-sheet .theory-content table,
            .a4-sheet .theory-content th,
            .a4-sheet .theory-content td {
              box-sizing: border-box;
              max-width: 100%;
              overflow-wrap: break-word;
              word-wrap: break-word;
            }
            .a4-sheet .theory-content { width: 100%; min-width: 0; }
            .a4-sheet .theory-content table {
              width: 100%;
              table-layout: fixed;
            }
            .a4-sheet .theory-content svg,
            .a4-sheet .theory-content .svg-box,
            .a4-sheet .theory-content .diagram-svg-wrap {
              box-sizing: border-box;
              width: 100%;
              max-width: 100%;
              overflow: hidden;
            }
            .a4-sheet .theory-content svg {
              height: auto;
              display: block;
            }

            /* Clean Academic Typography */
            .header-banner {
              background: #0f4c5c;
              color: #ffffff;
              padding: 7px 10px;
              border-radius: 3px;
              margin-bottom: 7px;
            }
            .student-print-header {
              margin-top: 4px;
              font-size: 0.88em;
              line-height: 1.25;
              font-weight: 600;
              overflow-wrap: anywhere;
            }
            .header-banner h1 { margin: 0; font-size: 1.24em; line-height: 1.32; color: #ffffff; padding-top: 1px; }
            .header-sub { font-size: 0.84em; opacity: 0.94; margin-top: 2px; color: #ccfbf1; }
            .chapter-banner {
              box-sizing: border-box;
              width: 100%;
              max-width: 100%;
              column-span: all;
              margin: 0 0 10px;
              padding: 10px 14px;
              border: 1.5px solid #0f172a;
              border-left: 6px solid #0f172a;
              border-radius: 6px;
              background: #f1f5f9 !important;
              color: #0f172a !important;
              overflow-wrap: anywhere;
            }
            .chapter-meta-row {
              display: flex;
              flex-wrap: wrap;
              align-items: center;
              gap: 4px 10px;
              margin-bottom: 5px;
              color: #334155;
              font-size: 0.78em;
              font-weight: 700;
              line-height: 1.45;
            }
            .chapter-number-pill {
              display: inline-block;
              padding: 2px 7px;
              border-radius: 999px;
              background: #0f172a;
              color: #ffffff;
              white-space: nowrap;
            }
            .chapter-banner h1 {
              margin: 0;
              padding: 0;
              color: #0f172a !important;
              font-size: 19px;
              font-weight: 800;
              line-height: 1.45;
              overflow-wrap: anywhere;
            }
            .chapter-title-en {
              margin-top: 1px;
              color: #475569;
              font-size: 0.88em;
              font-weight: 600;
              line-height: 1.45;
              overflow-wrap: anywhere;
            }
            .chapter-banner .student-print-header {
              color: #334155;
            }
            .toc-cover-header {
              box-sizing: border-box;
              width: 100%;
              max-width: 100%;
              margin-bottom: 10px;
              padding: 10px 12px;
              border: 1.5px solid #0f172a;
              border-left: 6px solid #0f172a;
              border-radius: 6px;
              background: #f1f5f9;
              color: #0f172a;
              overflow: hidden;
            }
            .toc-cover-kicker {
              font-size: 0.93em;
              font-weight: 800;
              line-height: 1.45;
              overflow-wrap: anywhere;
            }
            .toc-cover-heading {
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 8px;
              margin-top: 5px;
            }
            .toc-cover-heading h1 {
              margin: 0;
              color: #0f172a;
              font-size: 19px;
              font-weight: 800;
              line-height: 1.4;
              overflow-wrap: anywhere;
            }
            .toc-cover-scope {
              margin-top: 1px;
              color: #475569;
              font-size: 0.82em;
              line-height: 1.4;
            }
            .toc-total-marks {
              flex: 0 0 auto;
              display: flex;
              flex-direction: column;
              align-items: center;
              padding: 4px 8px;
              border: 1px solid #94a3b8;
              border-radius: 5px;
              background: #ffffff;
              text-align: center;
              line-height: 1.4;
            }
            .toc-total-marks span { color: #475569; font-size: 0.72em; font-weight: 700; }
            .toc-total-marks strong { color: #0f172a; font-size: 0.95em; white-space: nowrap; }
            .toc-unit-pills {
              display: flex;
              flex-wrap: wrap;
              gap: 4px;
              margin-top: 7px;
            }
            .toc-unit-pill {
              max-width: 100%;
              padding: 2px 7px;
              border: 1px solid #cbd5e1;
              border-radius: 999px;
              background: #ffffff;
              color: #334155;
              font-size: 0.74em;
              font-weight: 700;
              line-height: 1.4;
              overflow-wrap: anywhere;
            }
            .toc-table {
              box-sizing: border-box;
              width: 100% !important;
              max-width: 100% !important;
              table-layout: fixed !important;
              border-collapse: collapse;
              border: 1px solid #cbd5e1;
              font-size: 0.82em !important;
            }
            .toc-table th,
            .toc-table td {
              box-sizing: border-box;
              max-width: 100%;
              padding: 6px 8px !important;
              border: 1px solid #cbd5e1 !important;
              vertical-align: middle;
              overflow-wrap: anywhere;
              word-wrap: break-word;
              white-space: normal;
            }
            .toc-table th { background: #e2e8f0 !important; color: #0f172a !important; }
            .toc-table tbody tr:nth-child(even) td { background: #f8fafc; }
            .toc-table td:first-child,
            .toc-table td:last-child { text-align: center; }
            .toc-chapter-number {
              display: inline-block;
              min-width: 1.6em;
              padding: 2px 4px;
              border-radius: 999px;
              background: #e2e8f0;
              color: #0f172a;
              font-weight: 800;
              text-align: center;
            }
            .toc-title-hi { display: block; color: #0f172a; font-weight: 800; line-height: 1.45; }
            .toc-title-en { display: block; margin-top: 1px; color: #64748b; font-size: 0.88em; line-height: 1.4; }
            .toc-unit { color: #334155; font-size: 0.9em; line-height: 1.4; }
            .toc-marks-badge {
              display: inline-block;
              max-width: 100%;
              padding: 2px 5px;
              border: 1px solid #cbd5e1;
              border-radius: 999px;
              background: #ffffff;
              color: #0f172a;
              font-weight: 800;
              line-height: 1.4;
              overflow-wrap: anywhere;
            }

            .sec-banner {
              background: #f0fdfa;
              color: #0f4c5c;
              border: 1px solid #99f6e4;
              border-radius: 3px;
              padding: 3.5px 7px;
              margin: 7px 0 4px;
              font-size: 1.02em;
              font-weight: 800;
              line-height: 1.35;
              break-after: avoid;
              page-break-after: avoid;
            }
            .pyq-count-summary {
              margin: 3px 0 5px;
              padding: 4px 7px;
              border: 1px solid #cbd5e1;
              border-radius: 3px;
              background: #f8fafc;
              color: #334155;
              font-size: 0.84em;
              line-height: 1.4;
            }
            .sub-heading {
              color: #1e3a8a;
              font-size: 0.94em;
              font-weight: 800;
              margin: 6px 0 3px;
              border-bottom: 1px solid #cbd5e1;
              padding-bottom: 2px;
              line-height: 1.35;
              break-after: avoid;
              page-break-after: avoid;
            }
            .box-ncert, .box-vvi, .box-flow, .box-overview {
              padding: 5px 8px;
              margin: 5px 0;
              border-radius: 3px;
              border: 1px solid #cbd5e1;
              break-inside: avoid;
              page-break-inside: avoid;
            }
            .derivation-box {
              box-sizing: border-box;
              max-width: 100%;
              margin: 6px 0;
              padding: 7px 9px;
              border: 1px solid #94a3b8;
              border-left: 3px solid #0f4c5c;
              border-radius: 4px;
              background: #f8fafc !important;
              color: #0f172a;
              line-height: 1.55;
              overflow-wrap: anywhere;
              break-inside: avoid;
              page-break-inside: avoid;
            }
            .derivation-box h3,
            .derivation-box strong.derivation-title {
              display: block;
              margin: 0 0 4px;
              color: #0f172a;
              font-size: 1em;
              line-height: 1.45;
            }
            .derivation-box p {
              margin: 3px 0;
              line-height: 1.55;
              overflow-wrap: anywhere;
            }
            .derivation-step {
              display: block;
              margin: 2px 0;
              line-height: 1.55;
            }
            .derivation-equation {
              display: block;
              margin: 3px 0;
              padding: 2px 6px;
              border-radius: 3px;
              background: #ffffff;
              font-family: "DejaVu Sans Mono", "Noto Sans Devanagari", monospace;
              line-height: 1.6;
              overflow-wrap: anywhere;
            }
            .box-ncert { background: #fefce8; border-color: #fde047; }
            .box-vvi { background: #fff1f2; border-color: #fecdd3; }
            .box-flow { background: #f8fafc; border-color: #cbd5e1; }
            .box-title { display: block; font-weight: 800; margin-bottom: 2px; color: #0f172a; }
            ul, ol, .note-list { margin: 2px 0 5px; padding-left: 16px; }
            li { margin-bottom: 2.5px; line-height: $lh; }
            code { background: #f1f5f9; padding: 1px 4px; border-radius: 3px; font-family: monospace; font-size: 0.9em; color: #0f172a; }

            /* Tables — Unbroken, Crisp, Multi-Column Safe */
            .table-wrapper-block {
              width: 100%;
              margin: 5px 0;
              overflow-x: auto;
              break-inside: avoid;
              page-break-inside: avoid;
            }
            .table-cap { font-weight: 700; color: #1e3a8a; font-size: 0.9em; margin-bottom: 2px; line-height: 1.35; }
            table, .bio-table {
              width: 100%;
              border-collapse: collapse;
              margin: 3px 0;
              font-size: 0.89em;
              line-height: 1.35;
              background: #ffffff !important;
              break-inside: avoid;
              page-break-inside: avoid;
            }
            .bio-table th, .bio-table td {
              border: 0.75px solid #94a3b8;
              padding: 3.5px 5px;
              text-align: left;
              vertical-align: top;
              color: #111111;
              overflow-wrap: break-word;
            }
            .bio-table th { background: #e0f2fe; color: #0c4a6e; font-weight: 700; }
            .bio-table tbody tr:nth-child(even) td { background: #f8fafc; }

            /* Inline SVG Diagrams — Zero Clipping in 1/2/3-Col */
            .diagram-slot {
              margin: 5px 0;
              padding: 8px 8px 10px;
              border: 0.75px solid #cbd5e1;
              border-radius: 3px;
              background: #ffffff !important;
              overflow: visible;
              height: auto;
              break-inside: avoid;
              page-break-inside: avoid;
            }
            .svg-box, .diagram-card {
              box-sizing: border-box;
              max-width: 100%;
              padding: 8px 8px 10px;
              height: auto;
              overflow: visible;
            }
            .svg-box,
            .diagram-svg-wrap,
            svg,
            .pyq-q,
            .pyq-variant,
            .pyq-opts {
              break-inside: avoid;
              page-break-inside: avoid;
            }
            .diagram-svg-wrap { width: 100%; max-width: 100%; overflow: visible; }
            .diagram-slot svg text,
            .svg-box svg text,
            .diagram-card svg text {
              line-height: 1.45;
              overflow: visible;
            }
            .diagram-slot svg {
              width: 100% !important;
              max-width: 100% !important;
              height: auto !important;
              display: block;
              background: #ffffff !important;
            }
            .diagram-slot img.ncert-custom-img {
              width: 100%;
              max-height: 240px;
              object-fit: contain;
              display: block;
              margin: 0 auto;
            }
            .diagram-caption {
              margin-top: 3px;
              padding-top: 4px;
              padding-bottom: 4px;
              font-size: 0.84em;
              font-weight: 700;
              color: #334155;
              display: block;
              line-height: 1.45 !important;
              white-space: normal;
              word-wrap: break-word;
              overflow-wrap: anywhere;
            }
            .diagram-slot figcaption,
            .svg-box figcaption,
            .diagram-card figcaption {
              box-sizing: border-box;
              max-width: 100%;
              height: auto;
              padding-top: 4px;
              padding-bottom: 4px;
              line-height: 1.45 !important;
              white-space: normal;
              word-wrap: break-word;
              overflow-wrap: anywhere;
            }
            .preview-page-columns .diagram-slot,
            .preview-page-columns .svg-box,
            .preview-page-columns .diagram-card {
              height: auto;
              padding: 8px 8px 10px;
              overflow: visible !important;
            }
            .diagram-controls,
            .btn-img-load,
            .btn-img-reset,
            [data-ncert-load-btn],
            [data-ncert-reset-btn],
            .diagram-icon,
            .image-badge,
            [data-image-badge] {
              display: none !important;
            }
            .btn-img-load, .btn-img-reset {
              font-size: 10px;
              padding: 2px 6px;
              border-radius: 3px;
              border: 1px solid #0f4c5c;
              background: #f0fdfa;
              color: #0f4c5c;
              font-weight: 700;
              cursor: pointer;
            }

            /* Compact Exam-Book PYQ Items (Continuous 2-Col/3-Col Flow — Zero Empty Gaps) */
            .pyq-item, .pyq-subj-item {
              padding: 3px 0 3.5px;
              border-bottom: 0.6px solid #e2e8f0;
              background: transparent !important;
              break-inside: avoid;
              page-break-inside: avoid;
            }
            .pyq-q {
              font-weight: 600;
              color: #0f172a;
              line-height: 1.36;
            }
            .yr-tag {
              font-size: 0.82em;
              font-weight: 700;
              color: #991b1b;
              white-space: nowrap;
            }
            .pyq-variant {
              font-size: 0.87em;
              color: #334155;
              margin: 1px 0 1px 10px;
              line-height: 1.34;
            }
            .pyq-opts {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 1px 8px;
              margin: 2px 0 1.5px 10px;
              font-size: 0.92em;
              line-height: 1.32;
            }
            .pyq-direct-ans {
              margin: 1.5px 0 0 10px;
              padding: 0;
              background: none !important;
              border: none !important;
              color: #111111;
              font-size: 0.91em;
              line-height: 1.35;
            }
            .pyq-ans-list {
              margin: 2px 0 1px;
              padding-left: 16px;
            }
            .pyq-ans-list li {
              margin-bottom: 1.5px;
              line-height: 1.35;
            }
            .pyq-blank-ans {
              display: none;
              margin: 2px 0 0 10px;
              font-size: 0.86em;
              color: #64748b;
            }
            .sheet-footer {
              margin-top: 7px;
              padding-top: 4px;
              border-top: 0.75px solid #cbd5e1;
              display: flex;
              justify-content: space-between;
              font-size: 0.8em;
              color: #475569;
            }
            .sheet-page-number { font-weight: 700; white-space: nowrap; }

            /* Paginated chapter content uses CSS multicolumn flow */
            .notes-body-source.is-packed-hidden {
              position: absolute;
              left: -99999px;
              visibility: hidden;
              width: ${logicalWidthPx}px;
            }
            /* Filter Modes */
            .hide-theory .theory-content .theory-block,
            .hide-theory .theory-content section > p,
            .hide-theory .theory-content section > ul,
            .hide-theory .theory-content .box-ncert,
            .hide-theory .theory-content .box-flow { display: none !important; }
            .hide-tables .theory-content table,
            .hide-tables .theory-content .table-container,
            .hide-tables .theory-content .table-wrapper-block,
            .hide-tables .theory-content .table-wrap { display: none !important; }
            .hide-diagrams .theory-content .diagram-slot,
            .hide-diagrams .theory-content .svg-box,
            .hide-diagrams .theory-content .diagram-figure,
            .hide-diagrams .theory-content figure.diagram,
            .hide-diagrams .theory-content svg { display: none !important; }
            .hide-vvi .theory-content .box-vvi,
            .hide-vvi .theory-content .vvi-box,
            .hide-vvi .theory-content .vvi-callout,
            .hide-vvi .theory-content .vvi-alert { display: none !important; }
            .content-filter-empty { display: none !important; }
            .smart-reference-box {
              box-sizing: border-box;
              width: 100%;
              max-width: 100%;
              margin: 0 0 8px;
              padding: 6px 8px;
              border: 1px solid #94a3b8;
              border-left: 3px solid #0f4c5c;
              border-radius: 4px;
              background: #f8fafc;
              color: #0f172a;
              break-inside: avoid;
              page-break-inside: avoid;
              overflow: hidden;
              overflow-wrap: anywhere;
            }
            .smart-reference-box h2 {
              margin: 0 0 4px;
              font-size: 1.05em;
              line-height: 1.35;
            }
            .smart-reference-box ul {
              margin: 0;
              padding-inline-start: 16px;
            }
            .smart-reference-box li {
              margin: 1px 0;
              font-family: "Noto Sans Devanagari", "Noto Naskh Arabic", sans-serif;
              font-variant-numeric: tabular-nums;
              overflow-wrap: anywhere;
              word-break: break-word;
            }
            .formula-strip {
              display: flex;
              flex-wrap: wrap;
              align-items: flex-start;
              gap: 4px 6px;
              max-width: 100%;
            }
            .formula-strip code,
            .formula-inline {
              box-sizing: border-box;
              max-width: 100%;
              color: #0f172a;
              font-family: "DejaVu Sans Mono", "Noto Sans Devanagari", monospace;
              font-size: 0.94em;
              font-variant-numeric: tabular-nums;
            }
            .formula-strip code {
              display: inline-block;
              padding: 2px 4px;
              white-space: nowrap;
              overflow-x: auto;
              background: #ffffff;
              border: 1px solid #e2e8f0;
              border-radius: 3px;
            }
            .formula-inline-short {
              white-space: nowrap;
              overflow-wrap: normal;
              background: #f8fafc;
              padding: 0 1px;
            }
            .formula-reference li,
            .units-reference li {
              font-family: "Noto Sans Devanagari", "Noto Naskh Arabic", "DejaVu Sans Mono", monospace;
            }
            .hide-page-header .header-banner { display: none !important; }
            .hide-page-numbers .sheet-page-number { display: none !important; }
            .hide-objective-pyqs .pyq-mcq,
            .hide-short-pyqs .pyq-short,
            .hide-long-pyqs .pyq-long { display: none !important; }
            .hide-answers .pyq-direct-ans { display: none !important; }
            .hide-answers .pyq-blank-ans { display: block !important; }

            /* Eco-Color Ink Saver */
            .eco-color-mode .header-banner { background: #f8fafc !important; color: #0f172a !important; border: 1.5px solid #0f4c5c; }
            .eco-color-mode .header-banner h1, .eco-color-mode .header-sub { color: #0f172a !important; }
            .eco-color-mode .sec-banner { background: #ffffff !important; color: #0f172a !important; border-color: #0f4c5c; }

            /* Pure B&W Ink Saver */
            .bw-mode, .bw-mode * { color: #000000 !important; background-color: #ffffff !important; border-color: #222222 !important; }
            .bw-mode .header-banner { border: 1.5px solid #000000 !important; }
            .bw-mode svg { filter: grayscale(100%) contrast(1.25); }

            /* Silent PDF Capture Mode */
            body.pdf-export-capture,
            body.pdf-export-capture html {
              background: #ffffff !important;
            }
            body.pdf-export-capture .no-print,
            body.pdf-export-capture .ruler-meta,
            body.pdf-export-capture .physical-page-corner,
            body.pdf-export-capture .a4-ruler-stage-top,
            body.pdf-export-capture .a4-ruler-left,
            body.pdf-export-capture .physical-page-badge,
            body.pdf-export-capture .diagram-controls,
            body.pdf-export-capture .btn-img-load,
            body.pdf-export-capture .btn-img-reset {
              display: none !important;
            }
            body.pdf-export-capture .viewport-wrap,
            body.pdf-export-capture .physical-pages-host,
            body.pdf-export-capture .physical-page-card,
            body.pdf-export-capture .physical-page-scaler,
            body.pdf-export-capture .fit-page-scaler,
            body.pdf-export-capture .preview-page-card,
            body.pdf-export-capture .stage-frame {
              display: block !important;
              width: auto !important;
              min-width: 0 !important;
              max-width: none !important;
              height: auto !important;
              min-height: 0 !important;
              margin: 0 !important;
              overflow: visible !important;
              transform: none !important;
              background: #ffffff !important;
            }

            @media print {
              @page { size: $pageSizeCss; margin: 0mm; }
              html, body { background: #ffffff !important; }
              .no-print,
              .ruler-meta,
              .physical-page-corner,
              .a4-ruler-stage-top,
              .a4-ruler-left,
              .physical-page-badge,
              .diagram-controls,
              .btn-img-load,
              .btn-img-reset {
                display: none !important;
              }
              .viewport-wrap,
              .physical-pages-host,
              .physical-page-card,
              .physical-page-scaler,
              .fit-page-scaler,
              .preview-page-card,
              .stage-frame {
                display: block !important;
                width: auto !important;
                min-width: 0 !important;
                max-width: none !important;
                height: auto !important;
                min-height: 0 !important;
                margin: 0 !important;
                overflow: visible !important;
                transform: none !important;
                background: #ffffff !important;
              }
              .preview-page {
                display: flex !important;
                box-sizing: border-box !important;
                width: ${wMm}mm !important;
                min-width: 0 !important;
                max-width: ${wMm}mm !important;
                height: ${hMm}mm !important;
                min-height: ${hMm}mm !important;
                margin: 0 !important;
                padding-top: ${m}mm !important;
                padding-bottom: ${m}mm !important;
                padding-left: ${m}mm !important;
                padding-right: ${m}mm !important;
                border: none !important;
                box-shadow: none !important;
                overflow: hidden !important;
                transform: none !important;
                break-inside: avoid;
                page-break-inside: avoid;
                break-after: page;
                page-break-after: always;
              }
              .viewport-wrap.real-1to1 .physical-page-scaler .preview-page {
                width: ${wMm}mm !important;
                min-width: ${wMm}mm !important;
                max-width: ${wMm}mm !important;
                height: ${hMm}mm !important;
                min-height: ${hMm}mm !important;
              }
              .preview-page-columns {
                display: block !important;
                box-sizing: border-box !important;
                width: 100% !important;
                max-width: 100% !important;
                flex: 1 1 auto !important;
                column-count: $cols !important;
                column-gap: ${columnGapPx}px !important;
                column-rule: 1px solid #E2E8F0 !important;
                column-fill: balance !important;
                overflow: hidden !important;
              }
              .preview-page-columns .pyq-banner {
                column-span: all !important;
                width: 100% !important;
                margin-top: 12px !important;
                margin-bottom: 8px !important;
              }
              .preview-page-columns svg,
              .preview-page-columns .svg-box,
              .preview-page-columns img,
              .preview-page-columns table,
              .preview-page-columns .vvi-box,
              .preview-page-columns .box-vvi,
              .preview-page-columns .diagram-slot,
              .preview-page-columns .table-container,
              .preview-page-columns .table-wrapper-block {
                box-sizing: border-box !important;
                max-width: 100% !important;
                width: 100% !important;
                height: auto !important;
                break-inside: avoid !important;
                page-break-inside: avoid !important;
                -webkit-column-break-inside: avoid !important;
                overflow: hidden !important;
              }
              .preview-page-columns table {
                table-layout: fixed !important;
                font-size: 0.85em !important;
              }
              .preview-page-columns table th,
              .preview-page-columns table td,
              .preview-page-columns th,
              .preview-page-columns td {
                box-sizing: border-box !important;
                word-wrap: break-word !important;
                overflow-wrap: anywhere !important;
                white-space: normal !important;
              }
              .preview-page-columns svg,
              .preview-page-columns .svg-box,
              .preview-page-columns img,
              .preview-page-columns table,
              .preview-page-columns .vvi-box,
              .preview-page-columns .box-vvi,
              .preview-page-columns .diagram-slot,
              .preview-page-columns .table-container,
              .preview-page-columns .table-wrapper-block {
                display: block !important;
                max-width: 100% !important;
                width: 100% !important;
                height: auto !important;
                box-sizing: border-box !important;
                break-inside: avoid !important;
                page-break-inside: avoid !important;
                -webkit-column-break-inside: avoid !important;
                overflow: hidden !important;
              }
              .preview-page-columns .diagram-slot,
              .preview-page-columns .svg-box,
              .preview-page-columns .diagram-card {
                height: auto !important;
                padding: 8px 8px 10px !important;
                overflow: visible !important;
              }
              .preview-page-columns .diagram-slot figcaption,
              .preview-page-columns .svg-box figcaption,
              .preview-page-columns .diagram-card figcaption,
              .preview-page-columns .diagram-caption {
                box-sizing: border-box !important;
                max-width: 100% !important;
                height: auto !important;
                padding-top: 4px !important;
                padding-bottom: 4px !important;
                line-height: 1.45 !important;
                white-space: normal !important;
                word-wrap: break-word !important;
                overflow-wrap: anywhere !important;
              }
              .preview-page-columns > * {
                break-inside: avoid !important;
                page-break-inside: avoid !important;
                -webkit-column-break-inside: avoid !important;
              }
              .preview-page[data-last-page="true"] { break-after: auto; page-break-after: auto; }
            }
        """.trimIndent()
    }

    private fun buildInlineScript(state: PrintOptimizerState, cssPxPerMmX: Float): String {
        val wMm = state.orientation.widthMm
        val hMm = state.orientation.heightMm
        val cols = state.effectiveColumns
        val logicalWidthPx = String.format(Locale.US, "%.2f", wMm * STD_PX_PER_MM)
        val logicalHeightPx = String.format(Locale.US, "%.2f", hMm * STD_PX_PER_MM)
        val isRealScale = if (state.realPhysicalScale) "true" else "false"

        return """
            window.notesPaginationReady = false;
            window.notesPaginationPageCount = 0;
            function openNativePhotoPicker(btn) {
              var slot = btn.closest('.diagram-slot');
              if (!slot) return;
              if (!slot.id) slot.id = 'slot-' + Math.random().toString(36).slice(2, 9);
              if (window.AndroidBridge && window.AndroidBridge.pickDiagramImage) {
                window.AndroidBridge.pickDiagramImage(slot.id);
              } else if (window.AndroidBridge && window.AndroidBridge.pickDiagramPhoto) {
                window.AndroidBridge.pickDiagramPhoto(slot.id);
              }
            }
            function applyDiagramPhoto(slotId, dataUrl) {
              var imageValue = String(dataUrl || '').trim();
              var isValidImage = /^data:image\/[a-z0-9.+-]+(?:;[^,]*)?,[\s\S]+$/i.test(imageValue) ||
                /^file:\/\/\/[^?#]+/i.test(imageValue);
              if (!isValidImage) return false;
              document.querySelectorAll('.diagram-slot').forEach(function(slot) {
                if (slot.id === slotId || slot.getAttribute('data-origin-id') === slotId) {
                  var svgWrap = slot.querySelector('.diagram-svg-wrap');
                  var img = slot.querySelector('img.ncert-custom-img');
                  if (!img) {
                    img = document.createElement('img');
                    img.className = 'ncert-custom-img';
                    if (svgWrap && svgWrap.nextSibling) slot.insertBefore(img, svgWrap.nextSibling);
                    else if (svgWrap) slot.appendChild(img);
                    else slot.insertBefore(img, slot.firstChild);
                  }
                  var resetBtn = slot.querySelector('.btn-img-reset');
                  if (img) { img.src = imageValue; img.style.display = 'block'; }
                  if (svgWrap) svgWrap.style.display = 'none';
                  if (resetBtn) resetBtn.style.display = 'inline-block';
                }
              });
              return true;
            }
            window.replaceDiagramImage = applyDiagramPhoto;
            function restoreDiagramSvg(btn) {
              var slot = btn.closest('.diagram-slot');
              if (!slot) return;
              var targetId = slot.id || slot.getAttribute('data-origin-id');
              if (window.AndroidBridge && window.AndroidBridge.removeCustomDiagramImage) {
                window.AndroidBridge.removeCustomDiagramImage(slot.getAttribute('data-photo-key') || targetId);
              }
              document.querySelectorAll('.diagram-slot').forEach(function(s) {
                if (s.id === targetId || s.getAttribute('data-origin-id') === targetId) {
                  var svgWrap = s.querySelector('.diagram-svg-wrap');
                  var img = s.querySelector('img.ncert-custom-img');
                  var resetBtn = s.querySelector('.btn-img-reset');
                  if (img) { img.removeAttribute('src'); img.style.display = 'none'; }
                  if (svgWrap) svgWrap.style.display = 'block';
                  if (resetBtn) resetBtn.style.display = 'none';
                }
                window.restoreAllDiagramSvgs = function() {
                  document.querySelectorAll('.diagram-slot').forEach(function(slot) {
                    var svgWrap = slot.querySelector('.diagram-svg-wrap');
                    var img = slot.querySelector('img.ncert-custom-img');
                    var resetBtn = slot.querySelector('.btn-img-reset');
                    if (img) { img.removeAttribute('src'); img.style.display = 'none'; }
                    if (svgWrap) svgWrap.style.display = 'block';
                    if (resetBtn) resetBtn.style.display = 'none';
                  });
                };
              });
            }
            function isVisibleEl(el) {
              return !!(el && el.offsetParent !== null && !el.closest('.is-packed-hidden'));
            }
            window.jumpToNotesSection = function(target) {
              var selector = '.header-banner, .box-ncert, .sec-banner';
              if (target === 'tables') {
                selector = '.table-wrapper-block, table, .diagram-slot, svg';
              } else if (target === 'pyqs') {
                selector = '.pyq-banner, .pyq-item, .pyq-subj-item';
              }
              var all = Array.from(document.querySelectorAll(selector));
              var found = all.find(isVisibleEl) || all[0];
              if (found) {
                found.scrollIntoView({ behavior: 'smooth', block: 'start' });
                return 'ok';
              }
              return 'none';
            };
            var __searchHits = [];
            var __searchIdx = -1;
            var __lastSearchTerm = '';
            window.clearNotesSearch = function() {
              document.querySelectorAll('mark.notes-search-mark').forEach(function(m) {
                var parent = m.parentNode;
                if (!parent) return;
                parent.replaceChild(document.createTextNode(m.textContent || ''), m);
                parent.normalize();
              });
              __searchHits = [];
              __searchIdx = -1;
              __lastSearchTerm = '';
              return '0/0';
            };
            window.searchInNotes = function(rawQuery, stepDir) {
              var q = (rawQuery || '').trim();
              if (!q) return window.clearNotesSearch();
              if (q !== __lastSearchTerm) {
                window.clearNotesSearch();
                __lastSearchTerm = q;
                var lowerQ = q.toLowerCase();
                var roots = Array.from(document.querySelectorAll('.a4-sheet'));
                roots.forEach(function(root) {
                  var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
                  var nodes = [];
                  var n;
                  while ((n = walker.nextNode())) {
                    if (!n.nodeValue || !n.parentElement) continue;
                    var p = n.parentElement;
                    if (p.closest('script, style, svg, .no-print, .is-packed-hidden')) continue;
                    if (n.nodeValue.toLowerCase().indexOf(lowerQ) !== -1) nodes.push(n);
                  }
                  nodes.forEach(function(txtNode) {
                    var val = txtNode.nodeValue;
                    var low = val.toLowerCase();
                    var frag = document.createDocumentFragment();
                    var cursor = 0;
                    var pos = low.indexOf(lowerQ, cursor);
                    while (pos !== -1) {
                      if (pos > cursor) frag.appendChild(document.createTextNode(val.slice(cursor, pos)));
                      var mark = document.createElement('mark');
                      mark.className = 'notes-search-mark';
                      mark.textContent = val.slice(pos, pos + q.length);
                      frag.appendChild(mark);
                      __searchHits.push(mark);
                      cursor = pos + q.length;
                      pos = low.indexOf(lowerQ, cursor);
                    }
                    if (cursor < val.length) frag.appendChild(document.createTextNode(val.slice(cursor)));
                    if (txtNode.parentNode) txtNode.parentNode.replaceChild(frag, txtNode);
                  });
                });
                __searchIdx = __searchHits.length > 0 ? 0 : -1;
              } else if (__searchHits.length > 0) {
                var dir = Number(stepDir || 1);
                __searchIdx = (__searchIdx + dir + __searchHits.length) % __searchHits.length;
              }
              __searchHits.forEach(function(m, idx) {
                if (idx === __searchIdx) {
                  m.classList.add('current');
                  m.scrollIntoView({ behavior: 'smooth', block: 'center' });
                } else {
                  m.classList.remove('current');
                }
              });
              return __searchHits.length > 0 ? ((__searchIdx + 1) + '/' + __searchHits.length) : '0/0';
            };
            window.setPdfCaptureMode = function(active) {
              if (active) {
                document.body.classList.add('pdf-export-capture');
              } else {
                document.body.classList.remove('pdf-export-capture');
              }
            };
            var logicalPageWidth = Number($logicalWidthPx);
            var logicalPageHeight = Number($logicalHeightPx);
            var physicalRulerMode = $isRealScale;
            function normalizeInlineSvg(root) {
              var svgs = Array.from(root.querySelectorAll('svg'));
              root.querySelectorAll('template').forEach(function(template) {
                svgs = svgs.concat(Array.from(template.content.querySelectorAll('svg')));
              });
              svgs.forEach(function(svg) {
                var viewBox = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
                if (viewBox.length !== 4 || !viewBox.every(Number.isFinite) || viewBox[2] <= 0 || viewBox[3] <= 0) {
                  var width = parseFloat(svg.getAttribute('width')) || 100;
                  var height = parseFloat(svg.getAttribute('height')) || 100;
                  svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
                }
                svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
              });
            }
            function normalizeDiagramPresentation(root) {
              function normalizeText(value) {
                return value
                  .replace(/E\|\|/g, '𝐄⃗')
                  .replace(/p\|\|/g, '𝐩⃗')
                  .replace(/B\[\|/g, '𝐁⃗')
                  .replace(/E\[/g, '𝐄⃗');
              }
              var textWalker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
              var textNode;
              while ((textNode = textWalker.nextNode())) {
                if (!textNode.parentElement || /^(SCRIPT|STYLE)$/i.test(textNode.parentElement.tagName)) continue;
                var normalized = normalizeText(textNode.nodeValue || '');
                if (textNode.parentElement.closest('svg')) {
                  if (normalized !== textNode.nodeValue) textNode.nodeValue = normalized;
                  continue;
                }
                var notationPattern = /([A-Za-zΑ-Ωα-ω0-9])_(?:\{([^}]+)\}|([A-Za-z0-9]+))|([A-Za-zΑ-Ωα-ω0-9])\^(?:\{([^}]+)\}|([+-]?\d+))/g;
                var fragment = document.createDocumentFragment();
                var cursor = 0;
                var match;
                while ((match = notationPattern.exec(normalized)) !== null) {
                  if (match.index > cursor) fragment.appendChild(document.createTextNode(normalized.slice(cursor, match.index)));
                  var base = match[1] || match[4];
                  var subscript = match[2] || match[3];
                  var superscript = match[5] || match[6];
                  fragment.appendChild(document.createTextNode(base));
                  var scriptTag = document.createElement(match[1] ? 'sub' : 'sup');
                  scriptTag.textContent = match[1] ? subscript : superscript;
                  fragment.appendChild(scriptTag);
                  cursor = notationPattern.lastIndex;
                }
                if (cursor < normalized.length) fragment.appendChild(document.createTextNode(normalized.slice(cursor)));
                if (cursor > 0) textNode.parentNode.replaceChild(fragment, textNode);
                else if (normalized !== textNode.nodeValue) textNode.nodeValue = normalized;
              }
              root.querySelectorAll('h2, h3, .sec-banner, .section-heading').forEach(function(heading) {
                var text = (heading.textContent || '').trim();
                text = text.replace(/^(\d+)\.\s+\1\.\s+/, '$1. ');
                if (heading.textContent !== text) heading.textContent = text;
              });
              root.querySelectorAll('p, .theory-block, .box-flow').forEach(function(block) {
                if (/व्युत्पत्ति|व्युत्पन्न|स्थापित करें|derive|derivation/i.test(block.textContent || '')) {
                  block.classList.add('derivation-box');
                }
              });
              function isAllowedDiagramImage(src) {
                return /^data:image\/[a-z0-9.+-]+(?:;[^,]*)?,[\s\S]+$/i.test(src) ||
                  /^file:\/\/\/[^?#]+/i.test(src);
              }
              root.querySelectorAll('img').forEach(function(img) {
                var src = (img.getAttribute('src') || '').trim();
                if (!isAllowedDiagramImage(src)) img.remove();
              });
              root.querySelectorAll('.a4-sheet[data-chapter-id]').forEach(function(sheet) {
                var subjectId = sheet.getAttribute('data-subject-id') || 'subject';
                var chapterId = sheet.getAttribute('data-chapter-id') || '0';
                Array.from(sheet.querySelectorAll('.diagram-slot')).forEach(function(slot, index) {
                  var photoKey = 'diagram-' + subjectId + '-' + chapterId + '-' + (index + 1);
                  slot.id = photoKey;
                  slot.setAttribute('data-photo-key', photoKey);
                });
              });
              root.querySelectorAll('.diagram-slot').forEach(function(slot) {
                slot.querySelectorAll(
                  '.diagram-controls, .btn-img-load, .btn-img-reset, [data-ncert-load-btn], ' +
                  '[data-ncert-reset-btn], .diagram-icon, .image-badge, [data-image-badge]'
                ).forEach(function(control) {
                  control.remove();
                });
                var seenCaptions = new Set();
                slot.querySelectorAll('figcaption, .diagram-caption').forEach(function(caption) {
                  caption.classList.add('diagram-caption');
                  caption.textContent = caption.textContent
                    .replace(/🖼️|📷/g, '')
                    .replace(/\s+/g, ' ')
                    .trim();
                  var text = caption.textContent;
                  if (!text || seenCaptions.has(text)) {
                    caption.remove();
                  } else {
                    seenCaptions.add(text);
                  }
                });
                var photoKey = slot.getAttribute('data-photo-key');
                if (photoKey && window.AndroidBridge && window.AndroidBridge.getCustomDiagramImage) {
                  var savedImage = window.AndroidBridge.getCustomDiagramImage(photoKey);
                  if (savedImage) applyDiagramPhoto(photoKey, savedImage);
                }
              });
            }
            window.prepareNotesForPrint = function() {
              if (document.fonts && !document.fonts.check('12px HindiHandwritten') &&
                  document.querySelector('.hindi-font-handwritten')) return false;
              normalizeInlineSvg(document);
              normalizeDiagramPresentation(document);
              return true;
            };
            function selectedAtomicBlocks(source) {
              var selector = '[data-pdf-block], [data-pdf-table], .diagram-slot, .table-wrapper-block, .overflow-x-auto, .svg-box, .box-vvi, .vvi-box, svg';
              var candidates = Array.from(source.querySelectorAll(selector));
              var blocks = candidates.filter(function(node) {
                return !node.parentElement.closest(selector);
              });
              if (blocks.length) return blocks;
              var root = source.querySelector('.theory-content') || source;
              if (root.children.length === 1 && /^(SECTION|DIV)$/.test(root.firstElementChild.tagName)) {
                root = root.firstElementChild;
              }
              return Array.from(root.children);
            }
            var sectionHeadingSelector = 'h2, h3, .topic-title, .section-heading';
            function hasVisibleContent(node) {
              if (node.nodeType === Node.TEXT_NODE) return !!node.nodeValue.trim();
              if (node.nodeType !== Node.ELEMENT_NODE) return false;
              if (window.getComputedStyle(node).display === 'none') return false;
              if (node.matches(sectionHeadingSelector)) return false;
              if (node.matches('img, svg, table')) return true;
              return Array.from(node.childNodes).some(hasVisibleContent);
            }
            function headingLevel(heading) {
              return heading.tagName === 'H2' ? 2 : 3;
            }
            function hasVisibleFollowingContent(heading) {
              var level = headingLevel(heading);
              var sibling = heading.nextElementSibling;
              while (sibling) {
                if (sibling.matches(sectionHeadingSelector)) {
                  if (headingLevel(sibling) <= level) return false;
                  if (hasVisibleFollowingContent(sibling)) return true;
                } else if (hasVisibleContent(sibling)) {
                  return true;
                }
                sibling = sibling.nextElementSibling;
              }
              return false;
            }
            function hideEmptySectionHeadings(root) {
              Array.from(root.querySelectorAll(sectionHeadingSelector)).forEach(function(heading) {
                heading.classList.toggle('content-filter-empty', !hasVisibleFollowingContent(heading));
              });
            }
            function makeMeasuredPage(sheet, header, footer, measurementHost, firstPage) {
              var page = document.createElement('article');
              page.className = sheet.className + ' preview-page';
              if (sheet.getAttribute('dir')) page.setAttribute('dir', sheet.getAttribute('dir'));
              if (sheet.getAttribute('lang')) page.setAttribute('lang', sheet.getAttribute('lang'));
              page.style.width = logicalPageWidth + 'px';
              page.style.height = logicalPageHeight + 'px';
              page.style.minHeight = logicalPageHeight + 'px';
              if (firstPage && header) page.appendChild(header.cloneNode(true));
              var flow = document.createElement('div');
              flow.className = 'preview-page-columns';
              page.appendChild(flow);
              if (footer) page.appendChild(footer.cloneNode(true));
              measurementHost.appendChild(page);
              var headerHeight = firstPage && header ? header.offsetHeight : 0;
              var footerHeight = footer ? footer.offsetHeight : 0;
              var style = window.getComputedStyle(page);
              var verticalPadding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
              var gap = 12;
              flow.style.height = Math.max(
                160,
                logicalPageHeight - verticalPadding - headerHeight - footerHeight - gap
              ) + 'px';
              return { page: page, flow: flow };
            }
            function overflowsColumns(flow, block) {
              var flowBounds = flow.getBoundingClientRect();
              var blockBounds = block.getBoundingClientRect();
              return blockBounds.left < flowBounds.left - 1 || blockBounds.right > flowBounds.right + 1;
            }
            function paginateChapter(sheet, measurementHost) {
              var source = sheet.querySelector('.notes-body-source');
              if (!source) return [];
              var header = sheet.querySelector(':scope > .header-banner');
              var footer = sheet.querySelector(':scope > .sheet-footer');
              var atomic = selectedAtomicBlocks(source);
              var pages = [];
              var pageState;
              function newPage(firstPage) {
                pageState = makeMeasuredPage(sheet, header, footer, measurementHost, firstPage);
                pages.push(pageState.page);
              }
              newPage(true);
              atomic.forEach(function(node) {
                var clone = node.cloneNode(true);
                if (clone.classList && clone.classList.contains('diagram-slot') && node.id) {
                  clone.setAttribute('data-origin-id', node.id);
                }
                if (clone.tagName && clone.tagName.toLowerCase() === 'li') {
                  var list = document.createElement('ul');
                  list.className = 'note-list';
                  list.appendChild(clone);
                  clone = list;
                }
                var flow = pageState.flow;
                flow.appendChild(clone);
                if (overflowsColumns(flow, clone) && flow.children.length > 1) {
                  flow.removeChild(clone);
                  newPage(false);
                  pageState.flow.appendChild(clone);
                }
              });
              return pages;
            }
            function decoratePage(page, index, total) {
              page.setAttribute('data-page-number', index + 1);
              page.setAttribute('data-page-total', total);
              if (index === total - 1) page.setAttribute('data-last-page', 'true');
              var footerNumber = page.querySelector('.sheet-page-number');
              if (footerNumber) footerNumber.textContent = 'Page ' + (index + 1) + ' of ' + total;
              var badge = document.createElement('div');
              badge.className = 'physical-page-badge';
              badge.textContent = 'Page ' + (index + 1) + ' of ' + total;
              if (page.classList.contains('hide-page-numbers')) badge.style.display = 'none';
              return badge;
            }
            function makePhysicalCard(page, index, total, host, topRuler, leftRuler) {
              var card = document.createElement('div');
              card.className = 'physical-page-card';
              var corner = document.createElement('div');
              corner.className = 'physical-page-corner no-print';
              corner.textContent = 'mm';
              var top = topRuler ? topRuler.cloneNode(true) : null;
              var left = leftRuler ? leftRuler.cloneNode(true) : null;
              var scaler = document.createElement('div');
              scaler.className = 'physical-page-scaler';
              scaler.appendChild(page);
              card.appendChild(corner);
              if (top) card.appendChild(top);
              if (left) card.appendChild(left);
              card.appendChild(scaler);
              card.appendChild(decoratePage(page, index, total));
              host.appendChild(card);
            }
            function makeFitCard(page, index, total, host) {
              var card = document.createElement('div');
              card.className = 'preview-page-card';
              var scaler = document.createElement('div');
              scaler.className = 'fit-page-scaler';
              scaler.appendChild(page);
              card.appendChild(scaler);
              card.appendChild(decoratePage(page, index, total));
              host.appendChild(card);
            }
            function updateFitPageScale() {
              if (physicalRulerMode) return;
              var stage = document.querySelector('.stage-frame');
              if (!stage) return;
              var scale = Math.min(1, stage.clientWidth / logicalPageWidth);
              document.querySelectorAll('.preview-page-card').forEach(function(card) {
                var scaler = card.querySelector('.fit-page-scaler');
                if (!scaler) return;
                scaler.style.transform = 'scale(' + scale + ')';
                scaler.style.height = (logicalPageHeight * scale) + 'px';
                card.style.width = (logicalPageWidth * scale) + 'px';
              });
            }
            function paginateDocument() {
              normalizeInlineSvg(document);
              normalizeDiagramPresentation(document);
              Array.from(document.querySelectorAll('.a4-sheet')).forEach(hideEmptySectionHeadings);
              var measurementHost = document.createElement('div');
              measurementHost.style.cssText = 'position:absolute;left:-100000px;top:0;visibility:hidden;width:' +
                logicalPageWidth + 'px;pointer-events:none;';
              document.body.appendChild(measurementHost);
              var pages = [];
              Array.from(document.querySelectorAll('.a4-sheet')).forEach(function(sheet) {
                if (sheet.getAttribute('data-toc-sheet') === 'true') {
                  sheet.classList.add('preview-page');
                  sheet.style.width = logicalPageWidth + 'px';
                  sheet.style.height = logicalPageHeight + 'px';
                  sheet.style.minHeight = logicalPageHeight + 'px';
                  pages.push(sheet);
                  return;
                }
                pages = pages.concat(paginateChapter(sheet, measurementHost));
                sheet.remove();
              });
              pages.forEach(function(page) {
                if (page.parentNode) page.parentNode.removeChild(page);
              });
              measurementHost.remove();
              var displayHost = physicalRulerMode
                ? document.getElementById('physicalPagesHost')
                : document.querySelector('.stage-frame');
              if (!displayHost) return;
              var topTemplate = document.getElementById('physicalTopRuler');
              var leftTemplate = document.getElementById('physicalLeftRuler');
              var topRuler = topTemplate && topTemplate.content.firstElementChild
                ? topTemplate.content.firstElementChild.cloneNode(true) : null;
              var leftRuler = leftTemplate && leftTemplate.content.firstElementChild
                ? leftTemplate.content.firstElementChild.cloneNode(true) : null;
              displayHost.innerHTML = '';
              pages.forEach(function(page, index) {
                if (physicalRulerMode) {
                  makePhysicalCard(page, index, pages.length, displayHost, topRuler, leftRuler);
                }
                else makeFitCard(page, index, pages.length, displayHost);
              });
              updateFitPageScale();
              window.notesPaginationPageCount = pages.length;
              window.notesPaginationReady = true;
            }
            window.addEventListener('resize', updateFitPageScale);
            window.addEventListener('load', function() {
              var run = function() { setTimeout(paginateDocument, 80); };
              if (document.fonts && document.fonts.ready) document.fonts.ready.then(run, run);
              else run();
            });
        """.trimIndent()
    }

    private fun escapeHtml(text: String): String {
        return text
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace("\"", "&quot;")
    }
}
