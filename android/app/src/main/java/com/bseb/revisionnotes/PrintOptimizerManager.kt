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
    private val THEOREM_SIGNAL = Regex(
        "\\b(?:theorem|law|principle|formula|equation|identity|relation)\\b|प्रमेय|नियम|सिद्धांत|सूत्र|समीकरण",
        RegexOption.IGNORE_CASE
    )
    private val DIMENSION_EXPRESSION = Regex("\\[[^\\]\\r\\n]{1,48}]")
    private val UNIT_SIGNAL = Regex(
        "\\b(?:m\\s*/\\s*s(?:\\^?2)?|kg|g|N|J|W|C|V|A|Ω|ohm|F|H|T|Pa|mol|Hz|eV|dyne|erg|cm|mm|km|s|min)\\b",
        RegexOption.IGNORE_CASE
    )
    private val CONSTANT_SIGNAL = Regex(
        "(?:\\b(?:c|G|h|k_B|R|N_A|e|ε₀|μ₀|g)\\b\\s*=|\\d+(?:\\.\\d+)?\\s*[×x]\\s*10\\s*[-−]?\\s*\\d+)",
        RegexOption.IGNORE_CASE
    )
    private val YEAR_FOUR_DIGIT = Regex("\\b(?:19|20)\\d{2}\\b")

    fun countDistinctYears(primaryYear: String, variants: List<QuestionVariantModel>): Int {
        val years = HashSet<String>()
        YEAR_FOUR_DIGIT.findAll(primaryYear).forEach { years.add(it.value) }
        variants.forEach { v ->
            YEAR_FOUR_DIGIT.findAll(v.year).forEach { years.add(it.value) }
        }
        return years.size
    }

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
        screenXdpi: Float = 96.0f,
        focusedTopicsByChapter: Map<Int, List<String>> = emptyMap()
    ): String {
        val safePxPerMmX = cssPxPerMmX.coerceIn(1.5f, 12.0f)
        val safePxPerMmY = cssPxPerMmY.coerceIn(1.5f, 12.0f)
        val isUrdu = subject.id.equals("urdu", ignoreCase = true)
        val useEnglish = !isUrdu &&
            (subject.id.equals("english", ignoreCase = true) ||
                (AppPreferences.supportsMediumToggle(subject.id) && state.studyMedium == StudyMedium.ENGLISH))
        val useHandwritten = state.useHandwrittenFont && !isUrdu

        val sb = StringBuilder(65536)
        val sheetClasses = buildList {
            add("a4-sheet")
            if (isUrdu) add("rtl-urdu")
            if (useHandwritten) add("handwritten-kalam")
            add(if (state.isLandscape) "orient-landscape" else "orient-portrait")
            if (state.effectiveColumns == 3) add("cols-3")
            else if (state.effectiveColumns == 2) add("cols-2")
            if (state.inkMode.cssClass.isNotEmpty()) add(state.inkMode.cssClass)
            if (state.marginMm <= 6) add("tight-mode")
            if (!state.includeTheory) add("hide-theory")
            if (!state.includeTables) add("hide-tables")
            if (!state.includeDiagrams) add("hide-diagrams")
            if (!state.includeVvi) add("hide-vvi")
            if (!state.includeSolvedExamples) add("hide-solved-examples")
            if (!state.includeObjectivePyqs) add("hide-objective-pyqs")
            if (!state.includeShortPyqs) add("hide-short-pyqs")
            if (!state.includeLongPyqs) add("hide-long-pyqs")
            if (!state.includePageHeader) add("hide-page-header")
            if (state.hideAnswers) add("hide-answers")
        }.joinToString(" ")

        val viewportContent = "width=device-width, initial-scale=1.0, maximum-scale=3.0, user-scalable=yes"
        val htmlLangAttr = when {
            isUrdu -> "lang=\"ur\" dir=\"rtl\""
            useEnglish -> "lang=\"en\""
            else -> "lang=\"hi\""
        }

        sb.append("<!DOCTYPE html><html ").append(htmlLangAttr).append("><head><meta charset=\"UTF-8\"/>")
        sb.append("<meta name=\"viewport\" content=\"").append(viewportContent).append("\"/>")
        sb.append("<meta name=\"color-scheme\" content=\"light only\"/>")
        val docSubjectTitle = if (useEnglish) subject.nameEnglish else subject.nameHindi
        sb.append("<title>").append(escapeHtml(docSubjectTitle)).append(" — BSEB Topper Studio</title>")
        sb.append("<style>").append(buildCss(state, safePxPerMmX, safePxPerMmY, isUrdu, useHandwritten)).append("</style></head><body>")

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
            sb.append(buildTocSheetHtml(subject, chapters, scope, sheetClasses, isUrdu, useEnglish))
        }

        for (chapter in chapters) {
            val chTopics = focusedTopicsByChapter[chapter.id].orEmpty()
            sb.append(buildChapterSheetHtml(subject, chapter, sheetClasses, state, isUrdu, useEnglish, chTopics))
        }

        sb.append("</div>")

        sb.append("</div>")
        if (chapters.size == 1 && !state.realPhysicalScale) {
            sb.append(buildMobileTopicRecallDataTag(subject, chapters.first(), isUrdu, useEnglish))
        }
        sb.append("<script>").append(buildInlineScript(state, safePxPerMmX, chapters.size == 1 && !state.realPhysicalScale)).append("</script>")
        sb.append("</body></html>")
        return sb.toString()
    }

    private fun jsonEscape(value: String): String {
        val out = StringBuilder(value.length + 12)
        for (ch in value) {
            when (ch) {
                '\\' -> out.append("\\\\")
                '"' -> out.append("\\\"")
                '\n' -> out.append("\\n")
                '\r' -> out.append("\\r")
                '\t' -> out.append("\\t")
                '<' -> out.append("\\u003C")
                '>' -> out.append("\\u003E")
                else -> out.append(ch)
            }
        }
        return out.toString()
    }

    private fun buildMobileTopicRecallDataTag(
        subject: SubjectFullModel,
        chapter: ChapterModel,
        isUrdu: Boolean,
        useEnglish: Boolean
    ): String {
        val sb = StringBuilder(4096)
        sb.append("<script id=\"mobileTopicRecallData\" type=\"application/json\">{\"subjectId\":\"")
            .append(jsonEscape(subject.id))
            .append("\",\"chapterId\":").append(chapter.id)
            .append(",\"isUrdu\":").append(isUrdu)
            .append(",\"useEnglish\":").append(useEnglish)
            .append(",\"mcqs\":[")
        val mcqs = chapter.mcqs.take(40)
        mcqs.forEachIndexed { idx, m ->
            if (idx > 0) sb.append(',')
            val qText = if (useEnglish && m.questionEn.isNotBlank()) m.questionEn else m.question
            val opts = if (useEnglish && m.optionsEn.size == 4) m.optionsEn else m.options
            val expl = if (useEnglish && m.explanationEn.isNotBlank()) m.explanationEn else m.explanation
            sb.append("{\"q\":\"").append(jsonEscape(escapeHtml(qText)))
                .append("\",\"opts\":[")
            opts.forEachIndexed { oi, o ->
                if (oi > 0) sb.append(',')
                sb.append('"').append(jsonEscape(escapeHtml(o))).append('"')
            }
            sb.append("],\"ans\":").append(m.correctIndex.coerceIn(0, 3))
                .append(",\"expl\":\"").append(jsonEscape(escapeHtml(expl)))
                .append("\",\"year\":\"").append(jsonEscape(m.year))
                .append("\"}");
        }
        sb.append("]}</script>")
        return sb.toString()
    }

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
        isUrdu: Boolean,
        useEnglish: Boolean
    ): String {
        val rows = StringBuilder()
        for (ch in chapters) {
            val primaryTitle = if (useEnglish && ch.titleEnglish.isNotBlank()) ch.titleEnglish else ch.titleHindi
            val secondaryTitle = if (useEnglish) ch.titleHindi else ch.titleEnglish
            rows.append(
                "<tr><td style=\"text-align:center;font-weight:700;\">${ch.id}</td>" +
                    "<td><strong>${escapeHtml(primaryTitle)}</strong><br/><span style=\"font-size:0.84em;color:#475569;\" dir=\"ltr\">${escapeHtml(secondaryTitle)}</span></td>" +
                    "<td style=\"text-align:center;\">${escapeHtml(ch.bsebMarksRange)}</td></tr>"
            )
        }
        val dirAttr = if (isUrdu) "dir=\"rtl\" lang=\"ur\"" else if (useEnglish) "lang=\"en\"" else ""
        val headerTitle = when {
            isUrdu -> "بہار بورڈ جماعت ۱۲ — ${escapeHtml(subject.nameHindi)} (${escapeHtml(subject.nameEnglish)})"
            useEnglish -> "Bihar Board Class 12 — ${escapeHtml(subject.nameEnglish)} (English Medium)"
            else -> "बिहार बोर्ड कक्षा 12 — ${escapeHtml(subject.nameHindi)} (${escapeHtml(subject.nameEnglish)})"
        }
        val label = when {
            isUrdu -> when (scope) {
                ExportScope.BOOK -> "مکمل کتاب (${chapters.size} ابواب)"
                ExportScope.CUSTOM -> "منتخب اسباق (${chapters.size} ابواب)"
                else -> "مکمل حصہ (${chapters.size} ابواب)"
            }
            useEnglish -> when (scope) {
                ExportScope.BOOK -> "Complete Book (${chapters.size} Chapters)"
                ExportScope.CUSTOM -> "Selected Chapters (${chapters.size} Chapters)"
                else -> "Unit Booklet (${chapters.size} Chapters)"
            }
            else -> when (scope) {
                ExportScope.BOOK -> "संपूर्ण पुस्तक (${chapters.size} अध्याय)"
                ExportScope.CUSTOM -> "चयनित अध्याय (${chapters.size} अध्याय)"
                else -> "इकाई बुकलेट (${chapters.size} अध्याय)"
            }
        }
        val th1 = when {
            isUrdu -> "سبق"
            useEnglish -> "Ch."
            else -> "अध्याय"
        }
        val th2 = when {
            isUrdu -> "عنوانِ سبق"
            useEnglish -> "Chapter Title"
            else -> "अध्याय का नाम"
        }
        val th3 = when {
            isUrdu -> "نمبرات"
            useEnglish -> "Board Marks"
            else -> "बोर्ड अंक"
        }

        return """
            <article class="$sheetClasses" $dirAttr data-toc-sheet="true">
              <header class="header-banner">
                <h1>$headerTitle</h1>
                <div class="header-sub">$label · ${escapeHtml(subject.totalMarksLabel)}</div>
              </header>
              <table class="bio-table">
                <thead><tr><th style="width:12%">$th1</th><th style="width:68%">$th2</th><th style="width:20%">$th3</th></tr></thead>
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
        isUrdu: Boolean,
        useEnglish: Boolean,
        focusedTopics: List<String> = emptyList()
    ): String {
        val rawTheory = if (useEnglish) {
            if (chapter.fullNotesHtmlEn.isNotBlank()) {
                chapter.fullNotesHtmlEn
            } else {
                buildStructuredChapterHtml(chapter, isUrdu = false, useEnglish = true, focusedTopics = focusedTopics)
            }
        } else {
            if (chapter.fullNotesHtml.isNotBlank()) {
                chapter.fullNotesHtml
            } else {
                buildStructuredChapterHtml(chapter, isUrdu = isUrdu, useEnglish = false, focusedTopics = focusedTopics)
            }
        }
        val theory = sanitizeMathHtml(rawTheory).replace(
            Regex("""(<div\b[^>]*class="[^"]*table-scroll-wrap[^"]*"[^>]*>[\s\S]*?</div>)|(<table\b[\s\S]*?</table>)""", RegexOption.IGNORE_CASE)
        ) { mr ->
            if (mr.groupValues[1].isNotEmpty()) mr.groupValues[1]
            else """<div class="table-scroll-wrap" data-section="tables">${mr.groupValues[2]}</div>"""
        }
        val topicFocusHtml = buildTopicFocusBannerAndSpotlightHtml(chapter, focusedTopics, isUrdu, useEnglish)
        val isPhysics = subject.id == "physics"
        val isMath = subject.id == "mathematics"
        val smartReferenceHtml = buildString {
            if (state.includeFormulas && (isPhysics || isMath)) {
                append(buildFormulaReferenceHtml(chapter, isUrdu, useEnglish))
            }
            if (state.includeUnitsDimensions && isPhysics) {
                append(buildUnitsDimensionsHtml(chapter, isUrdu, useEnglish))
            }
        }
        val notesHtml = "$topicFocusHtml$smartReferenceHtml<div class=\"theory-content\">$theory</div>"

        val pyqHtml = buildPyqHtml(chapter, isUrdu, useEnglish, state)
        val expected2027Html = buildExpected2027Html(chapter, isUrdu, useEnglish, state)
        val dirAttr = if (isUrdu) "dir=\"rtl\" lang=\"ur\"" else if (useEnglish) "lang=\"en\"" else ""
        val chTitle = when {
            isUrdu -> "سبق ${chapter.id}: ${escapeHtml(chapter.titleHindi)}"
            useEnglish -> "Chapter ${chapter.id}: ${escapeHtml(chapter.titleEnglish.ifBlank { chapter.titleHindi })}"
            else -> "अध्याय ${chapter.id}: ${escapeHtml(chapter.titleHindi)}"
        }
        val subLine = if (useEnglish) {
            "${escapeHtml(subject.nameEnglish)} · ${escapeHtml(chapter.unitLabelEn.ifBlank { chapter.unitLabel })} · ${escapeHtml(chapter.bsebMarksRange)}"
        } else {
            "${escapeHtml(subject.nameHindi)} · ${escapeHtml(chapter.unitLabel)} · ${escapeHtml(chapter.bsebMarksRange)}"
        }
        val footerLeft = when {
            isUrdu -> "BSEB Topper Studio · ${escapeHtml(subject.nameHindi)} · سبق ${chapter.id}"
            useEnglish -> "BSEB Topper Studio · Class 12 ${escapeHtml(subject.nameEnglish)} · Ch ${chapter.id}"
            else -> "BSEB Topper Studio · कक्षा 12 ${escapeHtml(subject.nameHindi)} · अध्याय ${chapter.id}"
        }
        val footerRight = listOfNotNull(
            state.studentFooterLabel.takeIf { it.isNotBlank() }?.let(::escapeHtml),
            if (isUrdu) "۲۰۱۱ تا ۲۰۲۶ سابقہ سوالات · ۲۰۲۷ متوقع · آف لائن A4" else "2011–2026 PYQs · 2027 Expected · A4 Print"
        ).joinToString(" · ")

        return """
            <article class="$sheetClasses" $dirAttr data-chapter-id="${chapter.id}">
              <header class="header-banner">
                <h1>$chTitle</h1>
                <div class="header-sub">$subLine</div>
              </header>
              <div class="notes-body-source is-packed-hidden">
                $notesHtml
                $pyqHtml
                $expected2027Html
              </div>
              <footer class="sheet-footer">
                <span>$footerLeft</span>
                <span>$footerRight</span>
                <span class="sheet-page-number"></span>
              </footer>
            </article>
        """.trimIndent()
    }

    private fun buildFormulaReferenceHtml(chapter: ChapterModel, isUrdu: Boolean, useEnglish: Boolean): String {
        val formulas = collectChapterText(chapter, useEnglish)
            .flatMap { it.split(Regex("(?:\\r?\\n|<br\\s*/?>|</p>|[;।])", RegexOption.IGNORE_CASE)) }
            .map(::plainText)
            .map { it.trim().trim('.', '।', ';', ':') }
            .filter { it.length in 3..260 }
            .filter { FORMULA_SIGNAL.containsMatchIn(it) || THEOREM_SIGNAL.containsMatchIn(it) }
            .distinctBy { it.lowercase(Locale.ROOT) }
            .take(40)
        if (formulas.isEmpty()) return ""
        val title = when {
            isUrdu -> "فارمولے اور مساوات (Formula & Equation Sheet)"
            useEnglish -> "Formula & Equation Quick Reference Sheet"
            else -> "सूत्र एवं समीकरण (Formula & Equation Sheet)"
        }
        return buildString {
            append("<section class=\"smart-reference-box formula-reference\" data-pdf-block>")
            append("<h2>").append(escapeHtml(title)).append("</h2><ul>")
            formulas.forEach { append("<li>").append(escapeHtml(it)).append("</li>") }
            append("</ul></section>")
        }
    }

    private fun buildUnitsDimensionsHtml(chapter: ChapterModel, isUrdu: Boolean, useEnglish: Boolean): String {
        val source = collectChapterText(chapter, useEnglish)
        val entries = buildList {
            source.forEach { raw ->
                val text = plainText(raw)
                DIMENSION_EXPRESSION.findAll(text).forEach { match -> add(match.value.trim()) }
                text.split(Regex("(?:\\r?\\n|[;।])"))
                    .map(String::trim)
                    .filter { it.length in 3..220 && (UNIT_SIGNAL.containsMatchIn(it) || CONSTANT_SIGNAL.containsMatchIn(it)) }
                    .forEach(::add)
            }
        }.distinctBy { it.lowercase(Locale.ROOT) }.take(30)
        if (entries.isEmpty()) return ""
        val title = when {
            isUrdu -> "اکائیاں، ابعاد اور مستقلات (Units, Dimensions & Constants)"
            useEnglish -> "SI Units, Dimensions & Constants"
            else -> "SI मात्रक, विमा एवं नियतांक (Units, Dimensions & Constants)"
        }
        return buildString {
            append("<section class=\"smart-reference-box units-reference\" data-pdf-block>")
            append("<h2>").append(escapeHtml(title)).append("</h2><ul>")
            entries.forEach { append("<li>").append(escapeHtml(it)).append("</li>") }
            append("</ul></section>")
        }
    }

    private fun collectChapterText(chapter: ChapterModel, useEnglish: Boolean): List<String> = buildList {
        if (useEnglish && (chapter.overviewEn.isNotBlank() || chapter.keyPointGroupsEn.isNotEmpty())) {
            add(chapter.overviewEn)
            chapter.keyPointGroupsEn.forEach { group ->
                add(group.heading)
                addAll(group.points)
            }
            chapter.tableEn?.let { table ->
                add(table.title)
                addAll(table.headers)
                table.rows.forEach { addAll(it) }
            }
            addAll(chapter.importantFactsEn)
            addAll(chapter.mcqs.map { it.questionEn.ifBlank { it.question } })
        } else {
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
            addAll(chapter.importantFacts)
            addAll(chapter.mcqs.map { it.question })
            addAll(chapter.shortQuestions.map { it.question })
            addAll(chapter.longQuestions.map { it.question })
            if (chapter.fullNotesHtml.isNotBlank()) add(chapter.fullNotesHtml)
        }
    }.filter(String::isNotBlank)

    private fun plainText(raw: String): String = raw
        .replace(Regex("<[^>]*>"), " ")
        .replace("&nbsp;", " ", ignoreCase = true)
        .replace("&amp;", "&", ignoreCase = true)
        .replace("&lt;", "<", ignoreCase = true)
        .replace("&gt;", ">", ignoreCase = true)
        .replace(Regex("\\s+"), " ")
        .trim()

    private fun extractTopicKeywords(focusedTopics: List<String>): List<String> {
        return focusedTopics
            .flatMap { topic ->
                topic.replace(Regex("^[0-9.]+\\s*"), "")
                    .split(Regex("[\\s,;:()—–\\-/]+"))
                    .map { it.trim().lowercase(Locale.ROOT) }
            }
            .filter { it.length >= 3 }
            .distinct()
    }

    private fun textMatchesTopicKeywords(text: String, keywords: List<String>): Boolean {
        if (keywords.isEmpty()) return false
        val hay = text.lowercase(Locale.ROOT)
        return keywords.any { hay.contains(it) }
    }

    private fun buildTopicFocusBannerAndSpotlightHtml(
        ch: ChapterModel,
        focusedTopics: List<String>,
        isUrdu: Boolean,
        useEnglish: Boolean
    ): String {
        if (focusedTopics.isEmpty()) return ""
        val sb = StringBuilder()
        val label = when {
            isUrdu -> "🎯 منتخب NCERT موضوعات (Focused Topics): "
            useEnglish -> "🎯 Focused NCERT Topics: "
            else -> "🎯 चयनित NCERT टॉपिक (Focused Topics): "
        }
        sb.append("<div class=\"notes-topic-focus-box\" data-pdf-block><strong>")
            .append(escapeHtml(label))
            .append("</strong>")
            .append(escapeHtml(focusedTopics.joinToString(" · ")))
            .append("</div>")

        val keywords = extractTopicKeywords(focusedTopics)
        val groups = if (useEnglish && ch.keyPointGroupsEn.isNotEmpty()) ch.keyPointGroupsEn else ch.keyPointGroups
        val matchedGroups = groups.filter { grp ->
            textMatchesTopicKeywords(grp.heading, keywords) ||
                grp.points.any { textMatchesTopicKeywords(it, keywords) }
        }
        if (matchedGroups.isNotEmpty() && ((useEnglish && ch.fullNotesHtmlEn.isNotBlank()) || (!useEnglish && ch.fullNotesHtml.isNotBlank()))) {
            val spotlightTitle = when {
                isUrdu -> "🎯 منتخب موضوعات کا خلاصہ"
                useEnglish -> "🎯 Focused Topic Highlights"
                else -> "🎯 चयनित टॉपिक मुख्य बिंदु"
            }
            sb.append("<div class=\"topic-focused-section\" data-pdf-block>")
            sb.append("<h2 class=\"sec-banner theory-block\" data-pdf-block>").append(escapeHtml(spotlightTitle)).append("</h2>")
            for (grp in matchedGroups) {
                sb.append("<div class=\"box-flow\" data-pdf-block><strong>").append(escapeHtml(grp.heading)).append("</strong><ul class=\"note-list\">")
                for (pt in grp.points.take(6)) {
                    sb.append("<li>").append(escapeHtml(pt)).append("</li>")
                }
                sb.append("</ul></div>")
            }
            sb.append("</div>")
        }
        return sb.toString()
    }

    private fun buildStructuredChapterHtml(
        ch: ChapterModel,
        isUrdu: Boolean,
        useEnglish: Boolean,
        focusedTopics: List<String> = emptyList()
    ): String {
        val sb = StringBuilder()
        val overview = if (useEnglish && ch.overviewEn.isNotBlank()) ch.overviewEn else ch.overview
        val groups = if (useEnglish && ch.keyPointGroupsEn.isNotEmpty()) ch.keyPointGroupsEn else ch.keyPointGroups
        val tbl = if (useEnglish && ch.tableEn != null) ch.tableEn else ch.table
        val facts = if (useEnglish && ch.importantFactsEn.isNotEmpty()) ch.importantFactsEn else ch.importantFacts
        val keywords = extractTopicKeywords(focusedTopics)
        val matchedGroupSet = if (keywords.isNotEmpty()) {
            groups.filter { grp ->
                textMatchesTopicKeywords(grp.heading, keywords) ||
                    grp.points.any { textMatchesTopicKeywords(it, keywords) }
            }
        } else {
            emptyList()
        }
        val activeGroups = if (matchedGroupSet.isNotEmpty()) matchedGroupSet else groups

        if (overview.isNotBlank()) {
            val overviewLbl = when {
                isUrdu -> "سبق کا خلاصہ: "
                useEnglish -> "Chapter Overview: "
                else -> "अध्याय सारांश: "
            }
            sb.append("<div class=\"box-ncert theory-block\" data-section=\"theory\" data-pdf-block><strong>").append(overviewLbl).append("</strong>")
                .append(escapeHtml(overview)).append("</div>")
        }
        for ((idx, grp) in activeGroups.withIndex()) {
            val isFocused = matchedGroupSet.isNotEmpty()
            if (isFocused) sb.append("<div class=\"topic-focused-section\" data-pdf-block>")
            sb.append("<h2 class=\"sec-banner theory-block\" data-section=\"theory\" data-pdf-block data-pdf-keep-with-next=\"true\">")
                .append("${idx + 1}. ${escapeHtml(grp.heading)}</h2>")
            sb.append("<ul class=\"note-list theory-block\" data-section=\"theory\">")
            for (pt in grp.points) {
                sb.append("<li data-pdf-block>").append(escapeHtml(pt)).append("</li>")
            }
            sb.append("</ul>")
            if (isFocused) sb.append("</div>")
        }
        if (!useEnglish && ch.definitions.isNotEmpty()) {
            val defTitle = if (isUrdu) "اہم تعریفات اور ادبی اصطلاحات" else "प्रमुख परिभाषाएँ एवं सूत्र"
            sb.append("<h2 class=\"sec-banner theory-block\" data-section=\"theory\" data-pdf-block data-pdf-keep-with-next=\"true\">$defTitle</h2>")
            for (d in ch.definitions) {
                sb.append("<div class=\"box-flow theory-block\" data-section=\"theory\" data-pdf-block><strong>")
                    .append(escapeHtml(d.term))
                if (!isUrdu && d.englishTerm.isNotBlank()) sb.append(" (${escapeHtml(d.englishTerm)})")
                sb.append(":</strong> ").append(escapeHtml(d.definition)).append("</div>")
            }
        }
        tbl?.let { t ->
            if (t.headers.isNotEmpty() && t.rows.isNotEmpty()) {
                sb.append("<div class=\"table-wrapper-block table-container\" data-section=\"tables\" data-pdf-block data-pdf-table=\"true\">")
                sb.append("<div class=\"table-cap\">").append(escapeHtml(t.title)).append("</div>")
                sb.append("<table class=\"bio-table\"><thead><tr>")
                for (h in t.headers) sb.append("<th>").append(escapeHtml(h)).append("</th>")
                sb.append("</tr></thead><tbody>")
                for (r in t.rows) {
                    sb.append("<tr>")
                    for (cell in r) sb.append("<td>").append(escapeHtml(cell)).append("</td>")
                    sb.append("</tr>")
                }
                sb.append("</tbody></table></div>")
            }
        }
        if (facts.isNotEmpty()) {
            val factTitle = when {
                isUrdu -> "بورڈ امتحان کے انتہائی اہم نکات"
                useEnglish -> "BSEB VVI Board Exam Key Facts"
                else -> "बोर्ड परीक्षा VVI तथ्य"
            }
            sb.append("<div class=\"box-vvi vvi-box\" data-section=\"vvi\" data-pdf-block><span class=\"box-title\">$factTitle</span><ul class=\"note-list\">")
            for (f in facts) {
                sb.append("<li>").append(escapeHtml(f)).append("</li>")
            }
            sb.append("</ul></div>")
        }
        return sb.toString()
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

    private fun buildPyqHtml(ch: ChapterModel, isUrdu: Boolean, useEnglish: Boolean, state: PrintOptimizerState): String {
        val filterMode = state.pyqFilterMode
        val filteredMcqs = when (filterMode) {
            PyqFilterMode.REPEATED_VVI -> ch.mcqs.filter { countDistinctYears(it.year, it.variants) >= 2 }
            PyqFilterMode.UNIQUE_ONLY -> ch.mcqs.filter { countDistinctYears(it.year, it.variants) == 1 }
            PyqFilterMode.ALL -> ch.mcqs
        }
        val filteredShorts = when (filterMode) {
            PyqFilterMode.REPEATED_VVI -> ch.shortQuestions.filter { countDistinctYears(it.year, it.variants) >= 2 }
            PyqFilterMode.UNIQUE_ONLY -> ch.shortQuestions.filter { countDistinctYears(it.year, it.variants) == 1 }
            PyqFilterMode.ALL -> ch.shortQuestions
        }
        val filteredLongs = when (filterMode) {
            PyqFilterMode.REPEATED_VVI -> ch.longQuestions.filter { countDistinctYears(it.year, it.variants) >= 2 }
            PyqFilterMode.UNIQUE_ONLY -> ch.longQuestions.filter { countDistinctYears(it.year, it.variants) == 1 }
            PyqFilterMode.ALL -> ch.longQuestions
        }

        val anySectionRequested = state.includeObjectivePyqs || state.includeShortPyqs || state.includeLongPyqs
        if (!anySectionRequested) return ""

        val hasMcqs = state.includeObjectivePyqs && filteredMcqs.isNotEmpty()
        val hasShorts = state.includeShortPyqs && filteredShorts.isNotEmpty()
        val hasLongs = state.includeLongPyqs && filteredLongs.isNotEmpty()

        val sb = StringBuilder()
        val pyqBanner = when {
            isUrdu -> when (filterMode) {
                PyqFilterMode.REPEATED_VVI -> "بار بار پوچھے گئے VVI سوالات (≥2 برس PYQ)"
                PyqFilterMode.UNIQUE_ONLY -> "ایک سال میں پوچھے گئے منفرد سوالات (Unique Single-Year PYQ)"
                PyqFilterMode.ALL -> "بہار بورڈ گزشتہ برسوں کے سوالات (2011–2026 PYQ)"
            }
            useEnglish -> when (filterMode) {
                PyqFilterMode.REPEATED_VVI -> "BSEB Repeated VVI PYQs (Asked ≥2 Distinct Years)"
                PyqFilterMode.UNIQUE_ONLY -> "BSEB Unique Single-Year PYQs (Asked Once)"
                PyqFilterMode.ALL -> "Bihar Board Previous Year Questions (2011–2026 PYQ Bank)"
            }
            else -> when (filterMode) {
                PyqFilterMode.REPEATED_VVI -> "बिहार बोर्ड बार-बार पूछे गए VVI प्रश्न (≥2 वर्ष PYQ)"
                PyqFilterMode.UNIQUE_ONLY -> "बिहार बोर्ड अद्वितीय एकल-वर्ष प्रश्न (Unique Single-Year PYQ)"
                PyqFilterMode.ALL -> "बिहार बोर्ड विगत वर्षों के प्रश्न (2011–2026 PYQ Bank)"
            }
        }
        val orPrefix = when {
            isUrdu -> "یا:"
            useEnglish -> "↳ Or:"
            else -> "↳ या:"
        }
        val ansPrefix = when {
            isUrdu -> "جواب:"
            useEnglish -> "Ans:"
            else -> "उत्तर:"
        }

        if (!hasMcqs && !hasShorts && !hasLongs) {
            if (filterMode == PyqFilterMode.ALL) return ""
            val emptyMsg = when {
                isUrdu -> "اس فلٹر کے تحت اس سبق میں سوالات موجود نہیں۔ تمام سوالات دیکھنے کے لیے PYQ Filter کو All کریں۔"
                useEnglish -> "No PYQs match the selected filter in this chapter. Switch PYQ Filter to 'All PYQs' in Print Studio to view all questions."
                else -> "इस अध्याय में चयनित फ़िल्टर के अंतर्गत प्रश्न नहीं हैं। सभी प्रश्न देखने हेतु Print Studio में PYQ Filter को All चुनें।"
            }
            sb.append("<h2 class=\"sec-banner pyq-banner\" data-pdf-block>$pyqBanner</h2>")
            sb.append("<div class=\"box-flow\" data-pdf-block>").append(emptyMsg).append("</div>")
            return sb.toString()
        }

        sb.append("<h2 class=\"sec-banner pyq-banner\" data-pdf-block data-pdf-keep-with-next=\"true\">$pyqBanner</h2>")

        if (hasMcqs) {
            val mcqTitle = when {
                isUrdu -> "۱-نمبر معروضی سوالات (Objective MCQs)"
                useEnglish -> "1-Mark Objective Questions (MCQs)"
                else -> "1-अंक वस्तुनिष्ठ प्रश्न (Objective MCQs)"
            }
            sb.append("<h3 class=\"sub-heading pyq-mcq\" data-pdf-block data-pdf-keep-with-next=\"true\">$mcqTitle</h3>")
            val labels = if (isUrdu) listOf("(الف)", "(ب)", "(ج)", "(د)") else listOf("(A)", "(B)", "(C)", "(D)")
            val qTag = if (isUrdu) "سوال" else "Q"
            for ((idx, m) in filteredMcqs.withIndex()) {
                val qText = if (useEnglish && m.questionEn.isNotBlank()) m.questionEn else m.question
                val optsList = if (useEnglish && m.optionsEn.size >= 2) m.optionsEn else m.options
                val expText = if (useEnglish && m.explanationEn.isNotBlank()) m.explanationEn else m.explanation
                sb.append("<div class=\"pyq-item pyq-mcq\" data-pool=\"pyq\" data-correct-idx=\"${m.correctIndex}\" data-pdf-block>")
                sb.append("<div class=\"pyq-q\"><strong>$qTag ${idx + 1}.</strong> ${escapeHtml(qText)} <span class=\"yr-tag\" dir=\"ltr\">${formatYearBadge(m.year)}</span></div>")
                if (!useEnglish) {
                    for (v in m.variants) {
                        sb.append("<div class=\"pyq-variant\">$orPrefix ${escapeHtml(v.question)} <span class=\"yr-tag\" dir=\"ltr\">${formatYearBadge(v.year)}</span></div>")
                    }
                }
                sb.append("<div class=\"pyq-opts\">")
                for ((oIdx, opt) in optsList.withIndex()) {
                    val lbl = labels.getOrElse(oIdx) { "(${oIdx + 1})" }
                    sb.append("<span><strong>$lbl</strong> ${escapeHtml(opt)}</span>")
                }
                sb.append("</div>")
                val ansLbl = labels.getOrElse(m.correctIndex) { labels.firstOrNull() ?: "" }
                val ansTxt = optsList.getOrElse(m.correctIndex) { "" }
                sb.append("<div class=\"pyq-direct-ans\"><strong>$ansPrefix $ansLbl ${escapeHtml(ansTxt)}</strong>")
                if (expText.isNotBlank()) sb.append(" — ${escapeHtml(expText)}")
                sb.append("</div>")
                sb.append("<div class=\"pyq-blank-ans\">$ansPrefix __________</div>")
                sb.append("</div>")
            }
        }

        if (hasShorts) {
            val shortTitle = when {
                isUrdu -> "۲-نمبر مختصر سوالات (Short Answer PYQs)"
                useEnglish -> "2-Mark Short Answer Questions (PYQs)"
                else -> "2-अंक लघु उत्तरीय प्रश्न (Short Answer PYQs)"
            }
            val sTag = if (isUrdu) "مختصر" else "S"
            sb.append("<h3 class=\"sub-heading pyq-short\" data-pdf-block data-pdf-keep-with-next=\"true\">$shortTitle</h3>")
            for ((idx, s) in filteredShorts.withIndex()) {
                val qText = if (useEnglish && s.questionEn.isNotBlank()) s.questionEn else s.question
                val pts = if (useEnglish && s.answerPointsEn.isNotEmpty()) s.answerPointsEn else s.answerPoints
                sb.append("<div class=\"pyq-subj-item pyq-short\" data-pdf-block>")
                sb.append("<div class=\"pyq-q\"><strong>$sTag ${idx + 1}.</strong> ${escapeHtml(qText)} <span class=\"yr-tag\" dir=\"ltr\">${formatYearBadge(s.year)}</span></div>")
                if (!useEnglish) {
                    for (v in s.variants) {
                        sb.append("<div class=\"pyq-variant\">$orPrefix ${escapeHtml(v.question)} <span class=\"yr-tag\" dir=\"ltr\">${formatYearBadge(v.year)}</span></div>")
                    }
                }
                sb.append("<div class=\"pyq-direct-ans\"><ul class=\"pyq-ans-list\">")
                for (pt in pts) sb.append("<li>${escapeHtml(pt)}</li>")
                sb.append("</ul></div>")
                sb.append("<div class=\"pyq-blank-ans\">$ansPrefix ____________________________________</div>")
                sb.append("</div>")
            }
        }

        if (hasLongs) {
            val longTitle = when {
                isUrdu -> "۵-نمبر طویل سوالات (Long Answer PYQs)"
                useEnglish -> "5-Mark Long Answer Questions (PYQs)"
                else -> "5-अंक दीर्घ उत्तरीय प्रश्न (Long Answer PYQs)"
            }
            val lTag = if (isUrdu) "طویل" else "L"
            sb.append("<h3 class=\"sub-heading pyq-long\" data-pdf-block data-pdf-keep-with-next=\"true\">$longTitle</h3>")
            for ((idx, l) in filteredLongs.withIndex()) {
                val qText = if (useEnglish && l.questionEn.isNotBlank()) l.questionEn else l.question
                val pts = if (useEnglish && l.answerPointsEn.isNotEmpty()) l.answerPointsEn else l.answerPoints
                sb.append("<div class=\"pyq-subj-item pyq-long\" data-pdf-block>")
                sb.append("<div class=\"pyq-q\"><strong>$lTag ${idx + 1}.</strong> ${escapeHtml(qText)} <span class=\"yr-tag\" dir=\"ltr\">${formatYearBadge(l.year)}</span></div>")
                if (!useEnglish) {
                    for (v in l.variants) {
                        sb.append("<div class=\"pyq-variant\">$orPrefix ${escapeHtml(v.question)} <span class=\"yr-tag\" dir=\"ltr\">${formatYearBadge(v.year)}</span></div>")
                    }
                }
                sb.append("<div class=\"pyq-direct-ans\"><ul class=\"pyq-ans-list\">")
                for (pt in pts) sb.append("<li>${escapeHtml(pt)}</li>")
                sb.append("</ul></div>")
                sb.append("<div class=\"pyq-blank-ans\">$ansPrefix ________________________________</div>")
                sb.append("</div>")
            }
        }

        return sb.toString()
    }

    private fun buildExpected2027Html(
        ch: ChapterModel,
        isUrdu: Boolean,
        useEnglish: Boolean,
        state: PrintOptimizerState
    ): String {
        if (!state.includeExpected2027) return ""
        val exp = ch.expected2027 ?: return ""
        if (exp.mcqs.isEmpty() && exp.shortQuestions.isEmpty() && exp.longQuestions.isEmpty()) return ""

        val sb = StringBuilder()
        val banner = when {
            isUrdu -> "🎯 2027 بورڈ متوقع / انتہائی اہم سوالات (2027 High-Probability)"
            useEnglish -> "🎯 2027 Board Expected / High-Probability Questions"
            else -> "🎯 2027 बोर्ड संभावित / अति-महत्वपूर्ण प्रश्न (2027 Expected)"
        }
        val ansPrefix = when {
            isUrdu -> "جواب:"
            useEnglish -> "Ans:"
            else -> "उत्तर:"
        }
        val labels = if (isUrdu) listOf("(الف)", "(ب)", "(ج)", "(د)") else listOf("(A)", "(B)", "(C)", "(D)")
        sb.append("<h2 class=\"sec-banner expected-2027-banner\" data-section=\"expected2027\" data-pdf-block data-pdf-keep-with-next=\"true\">$banner</h2>")

        for ((idx, m) in exp.mcqs.withIndex()) {
            val qText = if (useEnglish && m.questionEn.isNotBlank()) m.questionEn else m.question
            val optsList = if (useEnglish && m.optionsEn.size >= 2) m.optionsEn else m.options
            val expText = if (useEnglish && m.explanationEn.isNotBlank()) m.explanationEn else m.explanation
            val tag = if (isUrdu) "متوقع MCQ" else "2027 MCQ"
            sb.append("<div class=\"pyq-item expected-2027-item\" data-pool=\"exp2027\" data-correct-idx=\"${m.correctIndex}\" data-section=\"expected2027\" data-pdf-block>")
            sb.append("<div class=\"pyq-q\"><strong>$tag ${idx + 1}.</strong> ${escapeHtml(qText)} <span class=\"yr-tag\" dir=\"ltr\">[2027 Expected]</span></div>")
            sb.append("<div class=\"pyq-opts\">")
            for ((oIdx, opt) in optsList.withIndex()) {
                val lbl = labels.getOrElse(oIdx) { "(${oIdx + 1})" }
                sb.append("<span><strong>$lbl</strong> ${escapeHtml(opt)}</span>")
            }
            sb.append("</div>")
            val ansLbl = labels.getOrElse(m.correctIndex) { labels.firstOrNull() ?: "" }
            val ansTxt = optsList.getOrElse(m.correctIndex) { "" }
            sb.append("<div class=\"pyq-direct-ans\"><strong>$ansPrefix $ansLbl ${escapeHtml(ansTxt)}</strong>")
            if (expText.isNotBlank()) sb.append(" — ${escapeHtml(expText)}")
            sb.append("</div><div class=\"pyq-blank-ans\">$ansPrefix __________</div></div>")
        }

        for ((idx, s) in exp.shortQuestions.withIndex()) {
            val qText = if (useEnglish && s.questionEn.isNotBlank()) s.questionEn else s.question
            val pts = if (useEnglish && s.answerPointsEn.isNotEmpty()) s.answerPointsEn else s.answerPoints
            val tag = if (isUrdu) "متوقع مختصر (2M)" else "2027 Short (2M)"
            sb.append("<div class=\"pyq-subj-item expected-2027-item\" data-section=\"expected2027\" data-pdf-block>")
            sb.append("<div class=\"pyq-q\"><strong>$tag ${idx + 1}.</strong> ${escapeHtml(qText)} <span class=\"yr-tag\" dir=\"ltr\">[2027 Expected]</span></div>")
            sb.append("<div class=\"pyq-direct-ans\"><ul class=\"pyq-ans-list\">")
            for (pt in pts) sb.append("<li>${escapeHtml(pt)}</li>")
            sb.append("</ul></div><div class=\"pyq-blank-ans\">$ansPrefix ________________________________</div></div>")
        }

        for ((idx, l) in exp.longQuestions.withIndex()) {
            val qText = if (useEnglish && l.questionEn.isNotBlank()) l.questionEn else l.question
            val pts = if (useEnglish && l.answerPointsEn.isNotEmpty()) l.answerPointsEn else l.answerPoints
            val tag = if (isUrdu) "متوقع طویل (5M)" else "2027 Long (5M)"
            sb.append("<div class=\"pyq-subj-item expected-2027-item\" data-section=\"expected2027\" data-pdf-block>")
            sb.append("<div class=\"pyq-q\"><strong>$tag ${idx + 1}.</strong> ${escapeHtml(qText)} <span class=\"yr-tag\" dir=\"ltr\">[2027 Expected]</span></div>")
            sb.append("<div class=\"pyq-direct-ans\"><ul class=\"pyq-ans-list\">")
            for (pt in pts) sb.append("<li>${escapeHtml(pt)}</li>")
            sb.append("</ul></div><div class=\"pyq-blank-ans\">$ansPrefix ________________________________</div></div>")
        }

        return sb.toString()
    }

    private fun buildCss(
        state: PrintOptimizerState,
        cssPxPerMmX: Float,
        cssPxPerMmY: Float,
        isUrdu: Boolean,
        useHandwritten: Boolean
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
        val baseFontStack = when {
            isUrdu -> "'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif"
            useHandwritten -> "'Kalam', 'Segoe Print', 'Bradley Hand', 'Comic Sans MS', 'Noto Sans Devanagari', cursive"
            else -> "'Noto Sans Devanagari', 'Kohinoor Devanagari', sans-serif"
        }

        return """
            @font-face {
              font-family: 'Noto Nastaliq Urdu';
              src: url('file:///android_asset/fonts/NotoNastaliqUrdu.ttf') format('truetype');
              font-weight: 400 700;
              font-style: normal;
              font-display: swap;
            }
            @font-face {
              font-family: 'Kalam';
              src: url('file:///android_asset/fonts/Kalam-Regular.ttf') format('truetype');
              font-weight: 400;
              font-style: normal;
              font-display: swap;
            }
            @font-face {
              font-family: 'Kalam';
              src: url('file:///android_asset/fonts/Kalam-Bold.ttf') format('truetype');
              font-weight: 700;
              font-style: normal;
              font-display: swap;
            }
            @page { size: $pageSizeCss; margin: 0mm; }
            * { box-sizing: border-box; }
            html, body {
              margin: 0; padding: 0;
              background: #eef2f6 !important;
              color: #111111 !important;
              color-scheme: light only !important;
              font-family: $baseFontStack;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .a4-sheet.handwritten-kalam {
              font-family: 'Kalam', 'Segoe Print', 'Bradley Hand', 'Comic Sans MS', 'Noto Sans Devanagari', cursive !important;
              letter-spacing: 0.01em;
            }
            .a4-sheet.handwritten-kalam h1,
            .a4-sheet.handwritten-kalam h2,
            .a4-sheet.handwritten-kalam h3,
            .a4-sheet.handwritten-kalam p,
            .a4-sheet.handwritten-kalam li,
            .a4-sheet.handwritten-kalam td,
            .a4-sheet.handwritten-kalam th {
              font-family: 'Kalam', 'Segoe Print', 'Bradley Hand', 'Comic Sans MS', 'Noto Sans Devanagari', cursive !important;
            }
            .a4-sheet.rtl-urdu,
            .a4-sheet.urdu-text {
              direction: rtl !important;
              text-align: right !important;
              font-family: 'Noto Nastaliq Urdu', 'Noto Naskh Arabic', 'Nafees Web Naskh', serif !important;
              font-size: 17.5px !important;
              line-height: 2.2 !important;
              word-spacing: 2px !important;
            }
            .a4-sheet.rtl-urdu h1,
            .a4-sheet.rtl-urdu h2,
            .a4-sheet.rtl-urdu h3,
            .a4-sheet.rtl-urdu p,
            .a4-sheet.rtl-urdu li,
            .a4-sheet.rtl-urdu th,
            .a4-sheet.rtl-urdu td {
              text-align: right !important;
              line-height: 2.2 !important;
              word-spacing: 2px !important;
            }
            .a4-sheet.rtl-urdu p,
            .a4-sheet.rtl-urdu li {
              margin-bottom: 14px !important;
            }
            .a4-sheet.rtl-urdu .header-banner h1 {
              line-height: 2.2 !important;
              padding: 4px 0 6px;
            }
            .a4-sheet.rtl-urdu .sec-banner,
            .a4-sheet.rtl-urdu .sub-heading,
            .a4-sheet.rtl-urdu .box-ncert,
            .a4-sheet.rtl-urdu .box-flow,
            .a4-sheet.rtl-urdu .box-vvi {
              border-left: none;
              border-right: 3px solid #0f4c5c;
              padding: 14px 16px;
            }
            .a4-sheet.rtl-urdu .note-list,
            .a4-sheet.rtl-urdu .pyq-ans-list {
              margin: 4px 20px 14px 0;
              padding: 0;
            }
            .a4-sheet.rtl-urdu .pyq-variant {
              padding-left: 0;
              padding-right: 12px;
              border-left: none;
              border-right: 2px solid #cbd5e1;
            }
            .a4-sheet.rtl-urdu .bio-table th,
            .a4-sheet.rtl-urdu .bio-table td {
              padding: 8px 10px;
            }
            .a4-sheet.rtl-urdu .pyq-q,
            .a4-sheet.rtl-urdu .pyq-opts-grid,
            .a4-sheet.rtl-urdu .pyq-opts-grid div {
              font-family: 'Noto Nastaliq Urdu', 'Noto Naskh Arabic', 'Nafees Web Naskh', serif !important;
              font-weight: 600;
              line-height: 2.2 !important;
              word-spacing: 2px !important;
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
            .notes-topic-focus-box {
              background: #ecfeff;
              border: 1px solid #99f6e4;
              border-left: 3px solid #0f766e;
              border-radius: 4px;
              padding: 5px 8px;
              margin: 0 0 8px 0;
              color: #0f172a;
              font-size: 0.9em;
              line-height: 1.4;
            }
            .topic-focused-section {
              border-left: 3px solid #0f766e;
              background: #f0fdfa;
              padding: 6px 8px;
              margin: 0 0 8px 0;
              border-radius: 0 4px 4px 0;
              break-inside: avoid;
              page-break-inside: avoid;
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
              background: #ffffff !important;
              color: #111111 !important;
              font-size: ${px}px;
              line-height: $lh;
              padding: ${m}mm;
              margin-bottom: 10px;
              border: 1px solid #cbd5e1;
              border-radius: 2px;
              overflow-wrap: break-word;
            }

            /* Clean Academic Typography */
            .header-banner {
              background: #0f4c5c;
              color: #ffffff;
              padding: 7px 10px;
              border-radius: 3px;
              margin-bottom: 7px;
            }
            .header-banner h1 { margin: 0; font-size: 1.24em; line-height: 1.32; color: #ffffff; padding-top: 1px; }
            .header-sub { font-size: 0.84em; opacity: 0.94; margin-top: 2px; color: #ccfbf1; }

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
              padding: 5px;
              border: 0.75px solid #cbd5e1;
              border-radius: 3px;
              background: #ffffff !important;
              overflow: hidden;
              break-inside: avoid;
              page-break-inside: avoid;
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
            .diagram-svg-wrap { width: 100%; overflow: hidden; }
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
              font-size: 0.84em;
              font-weight: 700;
              color: #334155;
              display: flex;
              flex-wrap: wrap;
              align-items: center;
              justify-content: space-between;
              gap: 6px;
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
            /* Normalized Section Styling */
            .notes-section h3 {
              background: #f0fdfa;
              color: #0f4c5c;
              border: 1px solid #99f6e4;
              border-radius: 3px;
              padding: 3px 7px;
              margin: 6px 0 4px;
              font-size: 0.98em;
              font-weight: 800;
            }
            .ncert-box {
              background: #fefce8;
              border: 1px solid #fde047;
              border-radius: 3px;
              padding: 5px 8px;
              margin: 5px 0;
            }
            .table-wrap { margin: 5px 0; break-inside: avoid; page-break-inside: avoid; }
            .table-title { font-weight: 700; color: #1e3a8a; font-size: 0.9em; margin-bottom: 2px; }
            .table-wrap th, .table-wrap td { border: 0.75px solid #94a3b8; padding: 3.5px 5px; text-align: left; }
            .table-wrap th { background: #e0f2fe; color: #0c4a6e; font-weight: 700; }
            .diagram-card {
              margin: 5px 0;
              padding: 5px;
              border: 0.75px solid #cbd5e1;
              border-radius: 3px;
              background: #ffffff !important;
              break-inside: avoid;
              page-break-inside: avoid;
            }
            .vvi-alert {
              background: #fff1f2;
              border: 1px solid #fecdd3;
              border-left: 3px solid #be123c;
              border-radius: 3px;
              padding: 5px 8px;
              margin: 5px 0;
              break-inside: avoid;
              page-break-inside: avoid;
            }
            /* Filter Modes */
            .hide-theory .theory-content [data-section="theory"],
            .hide-theory .theory-content .notes-section,
            .hide-theory .theory-content .theory-block,
            .hide-theory .theory-content section > p,
            .hide-theory .theory-content section > ul,
            .hide-theory .theory-content .box-ncert,
            .hide-theory .theory-content .box-flow { display: none !important; }
            .hide-tables .theory-content [data-section="tables"],
            .hide-tables .theory-content table,
            .hide-tables .theory-content .table-container,
            .hide-tables .theory-content .table-wrapper-block,
            .hide-tables .theory-content .table-wrap { display: none !important; }
            .hide-diagrams .theory-content [data-section="diagrams"],
            .hide-diagrams .theory-content .diagram-card,
            .hide-diagrams .theory-content .diagram-slot,
            .hide-diagrams .theory-content .svg-box,
            .hide-diagrams .theory-content .diagram-figure,
            .hide-diagrams .theory-content figure.diagram,
            .hide-diagrams .theory-content svg { display: none !important; }
            .hide-vvi .theory-content [data-section="vvi"],
            .hide-vvi .theory-content .box-vvi,
            .hide-vvi .theory-content .vvi-box,
            .hide-vvi .theory-content .vvi-callout,
            .hide-vvi .theory-content .vvi-alert { display: none !important; }
            .hide-solved-examples .theory-content .ncert-examples-sec,
            .hide-solved-examples .theory-content .ncert-exercise-sec,
            .hide-solved-examples .theory-content .ncert-intext-box { display: none !important; }
            .content-filter-empty { display: none !important; }
            sub, sup { font-size: 0.74em; line-height: 0; position: relative; vertical-align: baseline; }
            sup { top: -0.42em; }
            sub { bottom: -0.22em; }
            .math-formula, .formula-pill {
              display: inline-block;
              padding: 1px 6px;
              border-radius: 4px;
              background: #f0fdfa;
              border: 1px solid #99f6e4;
              color: #0f4c5c;
              font-family: 'Cambria Math', 'STIX Two Math', 'Noto Sans Devanagari', Georgia, serif;
              font-weight: 700;
            }
            .table-scroll-wrap {
              width: 100%;
              overflow-x: auto;
              -webkit-overflow-scrolling: touch;
              margin: 8px 0;
            }
            .table-scroll-wrap table { width: 100%; border-collapse: collapse; margin: 0; }
            .table-scroll-wrap th, .table-scroll-wrap td {
              border: 0.8px solid #94a3b8;
              padding: 8px 10px;
              text-align: left;
              vertical-align: top;
            }
            .table-scroll-wrap th { background: #e0f2fe; color: #0c4a6e; font-weight: 700; }
            .theory-content svg, .diagram-card svg, .diagram-slot svg {
              max-width: 100%;
              height: auto;
              display: block;
              margin: 12px auto;
            }
            .math-vec {
              display: inline-flex;
              flex-direction: column;
              align-items: center;
              justify-content: flex-end;
              font-style: italic;
              font-weight: 700;
              padding: 0 0.08em;
              line-height: 1;
              vertical-align: baseline;
              direction: ltr;
              unicode-bidi: isolate;
            }
            .math-vec::before {
              content: "→";
              display: block;
              font-style: normal;
              font-weight: 700;
              font-size: 0.62em;
              line-height: 0.55;
              margin-bottom: 0.05em;
              color: currentColor;
              pointer-events: none;
              white-space: nowrap;
            }
            .math-frac {
              display: inline-flex;
              flex-direction: column;
              align-items: center;
              vertical-align: middle;
              margin: 0 2px;
              line-height: 1.08;
              font-size: 0.9em;
              direction: ltr;
              unicode-bidi: isolate;
            }
            .math-frac .math-num { border-bottom: 1.1px solid #0f172a; padding: 0 3px 1px; }
            .math-frac .math-den { padding: 1px 3px 0; }
            .math-eq-callout {
              display: block;
              margin: 10px auto;
              padding: 10px 14px;
              border-radius: 10px;
              background: #f0fdfa;
              border: 1px solid #99f6e4;
              border-left: 3.5px solid #0f4c5c;
              text-align: center;
              font-weight: 700;
              line-height: 1.65;
              overflow-x: auto;
              break-inside: avoid;
            }

            /* Mobile Single-Column Progressive Topic Reader & Timed Active-Recall Gate */
            .topic-mobile-shell { display: none; }
            @media screen and (max-width: 767px) {
              body.mobile-topic-active .viewport-wrap { display: none !important; }
              body.mobile-topic-active .topic-mobile-shell {
                display: block;
                width: 100%;
                max-width: 100%;
                margin: 0 auto;
                padding: 10px 10px 88px;
                background: #f4f7f9;
                color: #0f172a;
                font-size: 16.5px;
                line-height: 1.72;
                box-sizing: border-box;
              }
              body.mobile-topic-active.is-urdu-doc .topic-mobile-shell {
                font-size: 17.5px;
                line-height: 1.98;
              }
              .tm-stepper-card {
                background: #ffffff;
                border: 1px solid #dbe4ea;
                border-radius: 14px;
                padding: 12px 14px;
                margin-bottom: 10px;
                box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);
              }
              .tm-stepper-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
              .tm-kicker { font-size: 11px; font-weight: 800; color: #0f4c5c; text-transform: uppercase; letter-spacing: 0.03em; }
              .tm-title { font-size: 15px; font-weight: 900; color: #0f172a; line-height: 1.35; margin-top: 2px; }
              .tm-toggle-btn {
                border: 1px solid #cbd5e1; background: #f8fafc; color: #0f4c5c;
                border-radius: 999px; padding: 6px 11px; font-size: 11.5px; font-weight: 800; cursor: pointer;
              }
              .tm-prog-track { height: 6px; border-radius: 999px; background: #e2e8f0; overflow: hidden; margin-bottom: 9px; }
              .tm-prog-fill { height: 100%; background: linear-gradient(90deg, #0f4c5c, #14b8a6); border-radius: 999px; transition: width 0.25s ease; }
              .tm-pills { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; }
              .tm-pill {
                flex-shrink: 0; border: 1px solid #cbd5e1; background: #f8fafc; color: #334155;
                border-radius: 999px; padding: 5px 10px; font-size: 11.5px; font-weight: 700; cursor: pointer;
              }
              .tm-pill.active { background: #0f4c5c; border-color: #0f4c5c; color: #ffffff; font-weight: 800; }
              .tm-pill.passed:not(.active) { background: #ecfdf5; border-color: #10b981; color: #047857; }
              .tm-sheet {
                background: #ffffff; border: 1px solid #dbe4ea; border-radius: 14px;
                padding: 16px 16px 24px; font-size: 16.5px; line-height: 1.72; color: #111827;
                box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06); overflow-x: hidden;
              }
              .tm-sheet h2, .tm-sheet h3 { color: #0f4c5c; font-size: 1.16em; line-height: 1.38; margin: 14px 0 8px; border-bottom: 1.5px solid #cbd5e1; padding-bottom: 4px; }
              .tm-sheet h2:first-child { margin-top: 0; border-bottom-color: #0f4c5c; }
              .tm-sheet p, .tm-sheet li { margin: 7px 0; }
              .tm-sheet ul, .tm-sheet ol { padding-inline-start: 20px; }
              .tm-sheet table { display: block; width: 100%; overflow-x: auto; border-collapse: collapse; margin: 10px 0; font-size: 0.9em; }
              .tm-sheet th, .tm-sheet td { border: 1px solid #94a3b8; padding: 6px 8px; }
              .tm-sheet th { background: #eef6f8; color: #0f4c5c; }
              .tm-sheet svg, .tm-sheet img { max-width: 100% !important; height: auto !important; }
              .tm-sheet .ncert-intext-box { margin: 12px 0; padding: 11px 13px; border-radius: 11px; border: 1px solid #cbd5e1; background: #eef6f8; }
              .tm-sheet .ncert-intext-head { font-size: 0.9em; font-weight: 800; color: #0f4c5c; margin-bottom: 5px; }
              .tm-sheet .ncert-example-card, .tm-sheet .ncert-exercise-card { margin: 11px 0; padding: 12px 13px; border-radius: 11px; border: 1px solid #dbe4ea; background: #f8fafc; }
              .tm-sheet .ncert-example-title, .tm-sheet .ncert-exercise-q { font-weight: 700; color: #0f172a; margin-bottom: 7px; line-height: 1.54; }
              .tm-sheet .ncert-sol-toggle { margin-top: 7px; border-radius: 8px; border: 1px solid #cbd5e1; background: #ffffff; overflow: hidden; }
              .tm-sheet .ncert-sol-toggle > summary { list-style: none; cursor: pointer; padding: 8px 11px; min-height: 38px; display: flex; align-items: center; justify-content: space-between; font-size: 0.88em; font-weight: 800; color: #0f4c5c; }
              .tm-sheet .ncert-sol-toggle > summary::-webkit-details-marker { display: none; }
              .tm-sheet .ncert-sol-body { padding: 8px 11px 10px; border-top: 1px dashed #cbd5e1; font-size: 0.92em; line-height: 1.62; color: #1e293b; }
              .tm-quiz-scorebar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; padding: 10px 12px; margin: 10px 0 12px; border-radius: 11px; border: 1px solid #cbd5e1; background: #eef6f8; }
              .tm-quiz-score-val { font-size: 12.8px; font-weight: 800; color: #0f4c5c; }
              .tm-quiz-score-hint { font-size: 11.2px; color: #475569; font-weight: 600; display: block; margin-top: 2px; }
              .tm-quiz-reset-btn { min-height: 34px; padding: 5px 11px; border-radius: 8px; border: 1px solid #cbd5e1; background: #ffffff; color: #0f172a; font-size: 11.8px; font-weight: 800; cursor: pointer; }
              .tm-quiz-card { margin: 10px 0; padding: 13px; border-radius: 12px; border: 1px solid #dbe4ea; background: #ffffff; }
              .tm-quiz-card.ok { border-color: #10b981; }
              .tm-quiz-card.bad { border-color: #ef4444; }
              .tm-quiz-q { font-size: 0.96em; font-weight: 700; line-height: 1.54; color: #0f172a; margin-bottom: 9px; }
              .tm-quiz-opts { display: flex; flex-direction: column; gap: 7px; }
              .tm-quiz-opt { width: 100%; min-height: 44px; padding: 9px 11px; border-radius: 9px; border: 1px solid #cbd5e1; background: #f8fafc; color: #0f172a; font-size: 0.92em; font-weight: 600; text-align: left; display: flex; align-items: center; gap: 8px; cursor: pointer; }
              body.is-urdu-doc .tm-quiz-opt { text-align: right; }
              .tm-quiz-opt.correct { border-color: #10b981; background: #ecfdf5; }
              .tm-quiz-opt.wrong { border-color: #ef4444; background: #fef2f2; }
              .tm-quiz-opt.dimmed { opacity: 0.62; }
              .tm-quiz-letter { width: 24px; height: 24px; min-width: 24px; border-radius: 6px; border: 1px solid #cbd5e1; background: #ffffff; color: #0f4c5c; font-size: 11.5px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; }
              .tm-quiz-opt.correct .tm-quiz-letter { background: #10b981; border-color: #10b981; color: #ffffff; }
              .tm-quiz-opt.wrong .tm-quiz-letter { background: #ef4444; border-color: #ef4444; color: #ffffff; }
              .tm-quiz-expl { margin-top: 9px; padding: 9px 11px; border-radius: 9px; border: 1px solid #cbd5e1; font-size: 0.88em; line-height: 1.54; color: #0f172a; }
              .tm-quiz-expl.ok { border-color: #10b981; background: #ecfdf5; }
              .tm-quiz-expl.bad { border-color: #ef4444; background: #fef2f2; }
              .tm-bottom-nav {
                display: flex; align-items: center; gap: 10px; margin-top: 12px;
                background: #ffffff; border: 1px solid #dbe4ea; border-radius: 14px; padding: 10px 12px;
              }
              .tm-prev-btn {
                min-height: 44px; padding: 8px 14px; border-radius: 10px; border: 1px solid #cbd5e1;
                background: #f8fafc; color: #0f172a; font-size: 12.5px; font-weight: 800; cursor: pointer;
              }
              .tm-prev-btn:disabled { opacity: 0.45; }
              .tm-next-btn {
                flex: 1; min-height: 44px; padding: 9px 14px; border-radius: 10px; border: none;
                background: #0f4c5c; color: #ffffff; font-size: 13px; font-weight: 900; cursor: pointer;
              }
              .tm-recall-backdrop {
                position: fixed; inset: 0; z-index: 9999; background: rgba(15, 23, 42, 0.74);
                display: flex; align-items: center; justify-content: center; padding: 12px;
              }
              .tm-recall-modal {
                width: 100%; max-width: 480px; max-height: 92vh; overflow-y: auto;
                background: #ffffff; color: #0f172a; border-radius: 16px; padding: 16px;
                box-shadow: 0 22px 54px rgba(0, 0, 0, 0.36); display: flex; flex-direction: column; gap: 11px;
              }
              .tm-recall-timer-row {
                display: flex; align-items: center; gap: 11px; background: #f8fafc;
                border: 1px solid #e2e8f0; border-radius: 12px; padding: 9px 11px;
              }
              .tm-ring-box { position: relative; width: 50px; height: 50px; flex-shrink: 0; }
              .tm-ring-box svg { width: 50px; height: 50px; transform: rotate(-90deg); }
              .tm-ring-txt { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 900; }
              .tm-bar-track { width: 100%; height: 7px; border-radius: 999px; background: #e2e8f0; overflow: hidden; margin-top: 6px; }
              .tm-bar-fill { height: 100%; border-radius: 999px; background: #0f4c5c; transition: width 0.35s linear; }
              .tm-opt {
                width: 100%; min-height: 44px; padding: 10px 12px; border-radius: 11px;
                border: 1.5px solid #cbd5e1; background: #f8fafc; color: #0f172a;
                font-size: 13.8px; font-weight: 700; text-align: left; cursor: pointer;
              }
              .tm-opt.correct { border-color: #10b981; background: #ecfdf5; }
              .tm-opt.wrong { border-color: #ef4444; background: #fef2f2; }
              .tm-fb { padding: 9px 11px; border-radius: 10px; font-size: 12.8px; line-height: 1.48; border-left: 3.5px solid #0f4c5c; background: #f8fafc; }
              .tm-fb.ok { border-left-color: #10b981; background: #ecfdf5; }
              .tm-fb.bad { border-left-color: #ef4444; background: #fef2f2; }
              .tm-foot { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding-top: 6px; border-top: 1px solid #e2e8f0; }
              .tm-skip { border: none; background: transparent; color: #64748b; text-decoration: underline; font-size: 12px; font-weight: 700; cursor: pointer; }
            }
            body.pdf-export-capture .topic-mobile-shell,
            @media print { .topic-mobile-shell { display: none !important; } }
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
            .formula-reference li,
            .units-reference li {
              font-family: "Noto Sans Devanagari", "Noto Naskh Arabic", "DejaVu Sans Mono", monospace;
            }
            .hide-page-header .header-banner, .hide-page-header .sheet-footer { display: none !important; }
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
              .preview-page-columns > * {
                break-inside: avoid !important;
                page-break-inside: avoid !important;
                -webkit-column-break-inside: avoid !important;
              }
              .preview-page[data-last-page="true"] { break-after: auto; page-break-after: auto; }
            }
        """.trimIndent()
    }

    private fun buildInlineScript(state: PrintOptimizerState, cssPxPerMmX: Float, enableMobileTopicMode: Boolean = false): String {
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
              document.querySelectorAll('.diagram-slot').forEach(function(slot) {
                if (slot.id === slotId || slot.getAttribute('data-origin-id') === slotId) {
                  var svgWrap = slot.querySelector('.diagram-svg-wrap');
                  var img = slot.querySelector('img.ncert-custom-img');
                  var resetBtn = slot.querySelector('.btn-img-reset');
                  if (img) { img.src = dataUrl; img.style.display = 'block'; }
                  if (svgWrap) svgWrap.style.display = 'none';
                  if (resetBtn) resetBtn.style.display = 'inline-block';
                }
              });
            }
            window.replaceDiagramImage = applyDiagramPhoto;
            function restoreDiagramSvg(btn) {
              var slot = btn.closest('.diagram-slot');
              if (!slot) return;
              var targetId = slot.id || slot.getAttribute('data-origin-id');
              document.querySelectorAll('.diagram-slot').forEach(function(s) {
                if (s.id === targetId || s.getAttribute('data-origin-id') === targetId) {
                  var svgWrap = s.querySelector('.diagram-svg-wrap');
                  var img = s.querySelector('img.ncert-custom-img');
                  var resetBtn = s.querySelector('.btn-img-reset');
                  if (img) { img.removeAttribute('src'); img.style.display = 'none'; }
                  if (svgWrap) svgWrap.style.display = 'block';
                  if (resetBtn) resetBtn.style.display = 'none';
                }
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
              root.querySelectorAll('.diagram-slot').forEach(function(slot) {
                slot.querySelectorAll(
                  '.diagram-controls, .btn-img-load, .btn-img-reset, [data-ncert-load-btn], ' +
                  '[data-ncert-reset-btn], .diagram-icon, .image-badge, [data-image-badge]'
                ).forEach(function(control) {
                  control.remove();
                });
                var seenCaptions = new Set();
                slot.querySelectorAll('.diagram-caption').forEach(function(caption) {
                  caption.textContent = caption.textContent
                    .replace(/^[\s🖼️📷]+/, '')
                    .replace(/\s+/g, ' ')
                    .trim();
                  var text = caption.textContent;
                  if (!text || seenCaptions.has(text)) {
                    caption.remove();
                  } else {
                    seenCaptions.add(text);
                  }
                });
              });
            }
            window.prepareNotesForPrint = function() {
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
              if (page.classList.contains('hide-page-header')) badge.style.display = 'none';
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
              if (typeof window.__initMobileTopicReader === 'function') {
                window.__initMobileTopicReader();
              }
            }
            window.addEventListener('resize', updateFitPageScale);
            window.addEventListener('load', function() {
              var run = function() {
                if (typeof requestAnimationFrame === 'function') {
                  requestAnimationFrame(paginateDocument);
                } else {
                  setTimeout(paginateDocument, 16);
                }
              };
              if (document.fonts && document.fonts.ready) document.fonts.ready.then(run, run);
              else run();
            });
            ${if (enableMobileTopicMode) buildMobileTopicReaderInlineJs() else ""}
        """.trimIndent()
    }

    private fun buildMobileTopicReaderInlineJs(): String {
        return """
            (function() {
              var rawEl = document.getElementById('mobileTopicRecallData');
              if (!rawEl) return;
              var meta = null;
              try { meta = JSON.parse(rawEl.textContent || '{}'); } catch (e) { return; }
              if (!meta || !meta.subjectId) return;

              var initialTopics = [];
              var fullChapterBodyHtml = '';
              (function captureTopicsBeforePaginate() {
                var sheet = document.querySelector('.a4-sheet');
                if (!sheet) return;
                var src = sheet.querySelector('.notes-body-source');
                if (!src) return;
                fullChapterBodyHtml = src.innerHTML;
                var ncertSecs = Array.from(src.querySelectorAll('section.ncert-subtopic'));
                if (ncertSecs.length > 0) {
                  var pyqHtmlParts = [];
                  ncertSecs.forEach(function(sec, sIdx) {
                    var h = sec.querySelector('h2, h3');
                    var ttl = (h ? h.textContent : ('Topic ' + (sIdx + 1))).replace(/\s+/g, ' ').trim().slice(0, 76);
                    initialTopics.push({ title: ttl, html: sec.outerHTML });
                  });
                  Array.from(src.children).forEach(function(el) {
                    if (el.matches && (el.matches('section.ncert-subtopic') || el.querySelector('section.ncert-subtopic'))) return;
                    if (el.classList && (el.classList.contains('pyq-banner') || el.classList.contains('pyq-mcq') || el.classList.contains('pyq-short') || el.classList.contains('pyq-long') || el.classList.contains('pyq-item') || el.classList.contains('pyq-subj-item') || el.classList.contains('expected-2027-banner') || el.classList.contains('expected-2027-item'))) {
                      pyqHtmlParts.push(el.outerHTML);
                    } else if (el.getAttribute && el.getAttribute('data-section') === 'expected2027') {
                      pyqHtmlParts.push(el.outerHTML);
                    }
                  });
                  if (pyqHtmlParts.length > 0) {
                    initialTopics.push({
                      title: meta.isUrdu ? '⚡ انٹرایکٹو MCQ کوئز اور بورڈ PYQs' : (meta.useEnglish ? '⚡ Interactive MCQ Quiz & Board PYQs' : '⚡ इंटरएक्टिव MCQ क्विज़ एवं बोर्ड PYQ'),
                      html: pyqHtmlParts.join('')
                    });
                  }
                } else {
                  var children = Array.from(src.children);
                  var current = null;
                  var idx = 0;
                  children.forEach(function(el) {
                    var tag = el.tagName ? el.tagName.toUpperCase() : '';
                    var isHeading = tag === 'H2' || (el.classList && (el.classList.contains('sec-banner') || el.classList.contains('pyq-banner')));
                    var nestedH2 = (!isHeading && el.querySelector) ? el.querySelector(':scope > h2, :scope > h3') : null;
                    if (isHeading) {
                      if (current && current.html.trim()) initialTopics.push(current);
                      idx += 1;
                      current = { title: (el.textContent || ('Topic ' + idx)).trim().slice(0, 72), html: el.outerHTML };
                    } else if (nestedH2 && tag === 'SECTION') {
                      if (current && current.html.trim()) initialTopics.push(current);
                      idx += 1;
                      current = { title: (nestedH2.textContent || ('Topic ' + idx)).trim().slice(0, 72), html: el.outerHTML };
                    } else {
                      if (!current) {
                        idx += 1;
                        current = { title: meta.useEnglish ? 'Overview & Core Concepts' : 'अध्याय परिचय व मुख्य अवधारणाएँ', html: '' };
                      }
                      current.html += el.outerHTML;
                    }
                  });
                  if (current && current.html.trim()) initialTopics.push(current);
                }
                if (initialTopics.length < 2 && fullChapterBodyHtml.trim()) {
                  initialTopics = [{ title: meta.useEnglish ? 'Complete Chapter' : 'संपूर्ण अध्याय', html: fullChapterBodyHtml }];
                }
              })();

              function getRecallSeconds(subjectId, level) {
                if (subjectId === 'physics' || subjectId === 'mathematics') {
                  return level === 'hard' ? 45 : (level === 'moderate' ? 30 : 20);
                }
                if (subjectId === 'chemistry') {
                  return level === 'hard' ? 35 : (level === 'moderate' ? 25 : 15);
                }
                return level === 'hard' ? 25 : (level === 'moderate' ? 18 : 12);
              }

              function classifyLevel(qObj) {
                var txt = ((qObj.q || '') + ' ' + (qObj.expl || '')).replace(/<[^>]*>/g, ' ').toLowerCase();
                if (/numerical|calculate|find the value|assertion|reason|कथन|कारण|गणना|मान ज्ञात|\d+\s*(cm|m|kg|v|a|ohm|mol|ev|hz|k|j)/.test(txt)) return 'hard';
                if (/why|mechanism|compare|statement|because|क्यों|क्रियाविधि|तुलना|कथन|अंतर/.test(txt) || txt.length > 95) return 'moderate';
                return 'easy';
              }

              function levelLabel(subjectId, level, useEn) {
                if (subjectId === 'physics' || subjectId === 'mathematics') {
                  if (level === 'hard') return useEn ? 'Hard · Numerical' : 'कठिन · न्यूमेरिकल';
                  if (level === 'moderate') return useEn ? 'Moderate · Conceptual' : 'मध्यम · अवधारणा';
                  return useEn ? 'Easy · Formula' : 'आसान · सूत्र';
                }
                if (subjectId === 'chemistry') {
                  if (level === 'hard') return useEn ? 'Hard · Numerical' : 'कठिन · न्यूमेरिकल';
                  if (level === 'moderate') return useEn ? 'Moderate · Mechanism' : 'मध्यम · क्रियाविधि';
                  return useEn ? 'Easy · Fact' : 'आसान · तथ्य';
                }
                if (level === 'hard') return useEn ? 'Hard · Assertion-Reason' : 'कठिन · कथन-कारण';
                if (level === 'moderate') return useEn ? 'Moderate · Statement' : 'मध्यम · कथन';
                return useEn ? 'Easy · Direct NCERT' : 'आसान · सीधा NCERT';
              }

              window.__initMobileTopicReader = function() {
                if (!initialTopics.length) return;
                if (window.innerWidth > 767) return;
                if (document.getElementById('topicMobileShell')) return;

                if (meta.isUrdu) document.body.classList.add('is-urdu-doc');
                document.body.classList.add('mobile-topic-active');

                var shell = document.createElement('div');
                shell.id = 'topicMobileShell';
                shell.className = 'topic-mobile-shell';
                document.body.insertBefore(shell, document.body.firstChild);

                var state = {
                  topicMode: initialTopics.length > 1,
                  activeIdx: 0,
                  passed: {},
                  gate: null,
                  timer: null
                };

                function stopTimer() {
                  if (state.timer) { clearInterval(state.timer); state.timer = null; }
                }

                function pickQuestionsForTopic(topicObj, tIdx) {
                  var pool = Array.isArray(meta.mcqs) ? meta.mcqs : [];
                  if (!pool.length) return [];
                  var words = (topicObj.title || '').toLowerCase().replace(/[^a-z0-9\u0900-\u097f\u0600-\u06ff]+/g, ' ').split(/\s+/).filter(function(w) { return w.length > 3; });
                  var scored = pool.map(function(m, i) {
                    var hay = ((m.q || '') + ' ' + (m.expl || '')).toLowerCase();
                    var s = 0;
                    words.forEach(function(w) { if (hay.indexOf(w) !== -1) s += 3; });
                    return { m: m, s: s, i: i };
                  }).sort(function(a, b) { return b.s - a.s; });
                  var sliceStart = (tIdx * 2) % pool.length;
                  var picked = scored.filter(function(x) { return x.s > 0; }).slice(0, 3).map(function(x) { return x.m; });
                  for (var k = 0; picked.length < Math.min(3, pool.length) && k < pool.length; k++) {
                    var cand = pool[(sliceStart + k) % pool.length];
                    if (picked.indexOf(cand) === -1) picked.push(cand);
                  }
                  return picked.slice(0, 3).map(function(m) {
                    var lvl = classifyLevel(m);
                    return {
                      q: m.q, opts: m.opts || [], ans: m.ans || 0, expl: m.expl || '',
                      level: lvl, sec: getRecallSeconds(meta.subjectId, lvl)
                    };
                  });
                }

                function startGateTimer() {
                  stopTimer();
                  if (!state.gate || state.gate.answered) return;
                  state.timer = setInterval(function() {
                    if (!state.gate || state.gate.answered) { stopTimer(); return; }
                    state.gate.rem = Math.max(0, state.gate.rem - 1);
                    if (state.gate.rem <= 0) {
                      state.gate.answered = true;
                      state.gate.timedOut = true;
                      state.gate.picked = -1;
                      stopTimer();
                      render();
                      return;
                    }
                    var ringFg = shell.querySelector('#tmRingFg');
                    var ringTxt = shell.querySelector('#tmRingTxt');
                    var barFill = shell.querySelector('#tmBarFill');
                    var pct = state.gate.tot > 0 ? Math.max(0, Math.min(100, (state.gate.rem / state.gate.tot) * 100)) : 0;
                    var col = pct <= 28 ? '#dc2626' : (pct <= 55 ? '#d97706' : '#0f4c5c');
                    if (ringFg) {
                      ringFg.setAttribute('stroke-dashoffset', (131.95 * (1 - pct / 100)).toFixed(1));
                      ringFg.setAttribute('stroke', col);
                    }
                    if (ringTxt) ringTxt.textContent = state.gate.rem + 's';
                    if (barFill) {
                      barFill.style.width = pct.toFixed(1) + '%';
                      barFill.style.background = col;
                    }
                  }, 1000);
                }

                function openGate(nextIdx) {
                  var topic = initialTopics[state.activeIdx];
                  var qs = pickQuestionsForTopic(topic, state.activeIdx);
                  if (!qs.length) {
                    state.passed[state.activeIdx] = true;
                    state.activeIdx = nextIdx;
                    render();
                    window.scrollTo(0, 0);
                    return;
                  }
                  state.gate = {
                    nextIdx: nextIdx,
                    topicTitle: topic.title,
                    qs: qs,
                    qIdx: 0,
                    rem: qs[0].sec,
                    tot: qs[0].sec,
                    answered: false,
                    timedOut: false,
                    picked: -1
                  };
                  render();
                  startGateTimer();
                }

                function render() {
                  var useEn = !!meta.useEnglish;
                  var total = initialTopics.length;
                  var cur = initialTopics[state.activeIdx] || initialTopics[0];
                  var progPct = Math.round(((state.activeIdx + 1) / Math.max(1, total)) * 100);
                  var html = '';

                  if (state.topicMode && total > 1) {
                    html += '<div class="tm-stepper-card">';
                    html += '<div class="tm-stepper-top"><div>';
                    html += '<div class="tm-kicker">' + (useEn ? 'Topic ' + (state.activeIdx + 1) + ' of ' + total : 'टॉपिक ' + (state.activeIdx + 1) + ' / ' + total) + '</div>';
                    html += '<div class="tm-title">' + cur.title + '</div></div>';
                    html += '<button type="button" class="tm-toggle-btn" id="tmToggleFull">' + (useEn ? '📄 Full Chapter Scroll' : '📄 पूरा अध्याय स्क्रॉल') + '</button></div>';
                    html += '<div class="tm-prog-track"><div class="tm-prog-fill" style="width:' + progPct + '%"></div></div>';
                    html += '<div class="tm-pills">';
                    initialTopics.forEach(function(tp, ti) {
                      var cls = 'tm-pill' + (ti === state.activeIdx ? ' active' : '') + (state.passed[ti] ? ' passed' : '');
                      html += '<button type="button" class="' + cls + '" data-tm-idx="' + ti + '">' + (state.passed[ti] ? '✓ ' : (ti + 1) + '. ') + tp.title.slice(0, 22) + '</button>';
                    });
                    html += '</div></div>';
                    html += '<div class="tm-sheet">' + cur.html + '</div>';
                    html += '<div class="tm-bottom-nav">';
                    html += '<button type="button" class="tm-prev-btn" id="tmPrev" ' + (state.activeIdx <= 0 ? 'disabled' : '') + '>← ' + (useEn ? 'Previous' : 'पिछला') + '</button>';
                    html += '<button type="button" class="tm-next-btn" id="tmNext">' + (state.activeIdx + 1 < total ? (useEn ? '⚡ Next Topic (Recall Check) →' : '⚡ अगला टॉपिक (रिकॉल जाँच) →') : (useEn ? '🎯 Complete Chapter Recall →' : '🎯 अध्याय रिकॉल पूरा करें →')) + '</button>';
                    html += '</div>';
                  } else {
                    html += '<div class="tm-stepper-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">';
                    html += '<span class="tm-kicker">' + (useEn ? '📄 Full Chapter 1-Column Scroll' : '📄 संपूर्ण अध्याय 1-कॉलम व्यू') + '</span>';
                    if (total > 1) {
                      html += '<button type="button" class="tm-toggle-btn" id="tmToggleFull">' + (useEn ? '🧭 Topic-by-Topic Mode' : '🧭 टॉपिक-दर-टॉपिक मोड') + '</button>';
                    }
                    html += '</div>';
                    html += '<div class="tm-sheet">' + fullChapterBodyHtml + '</div>';
                  }

                  if (state.gate) {
                    var g = state.gate;
                    var q = g.qs[g.qIdx];
                    var pct = g.tot > 0 ? Math.max(0, Math.min(100, (g.rem / g.tot) * 100)) : 0;
                    var col = pct <= 28 ? '#dc2626' : (pct <= 55 ? '#d97706' : '#0f4c5c');
                    var dash = (131.95 * (1 - pct / 100)).toFixed(1);
                    var labels = ['A', 'B', 'C', 'D'];
                    html += '<div class="tm-recall-backdrop"><div class="tm-recall-modal">';
                    html += '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;"><div>';
                    html += '<div class="tm-kicker">⚡ ' + (useEn ? 'Timed Active-Recall Gate' : 'टाइम्ड एक्टिव-रिकॉल गेट') + '</div>';
                    html += '<div class="tm-title">' + g.topicTitle + '</div></div>';
                    html += '<button type="button" class="tm-toggle-btn" id="tmCloseGate">✕</button></div>';
                    html += '<div class="tm-recall-timer-row">';
                    html += '<div class="tm-ring-box"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="none" stroke="#e2e8f0" stroke-width="4.5"/><circle id="tmRingFg" cx="24" cy="24" r="21" fill="none" stroke="' + col + '" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="131.95" stroke-dashoffset="' + dash + '"/></svg><span id="tmRingTxt" class="tm-ring-txt">' + g.rem + 's</span></div>';
                    html += '<div style="flex:1;min-width:0;"><div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:800;color:#0f4c5c;"><span>' + levelLabel(meta.subjectId, q.level, useEn) + '</span><span>Q' + (g.qIdx + 1) + '/' + g.qs.length + '</span></div>';
                    html += '<div class="tm-bar-track"><div id="tmBarFill" class="tm-bar-fill" style="width:' + pct.toFixed(1) + '%;background:' + col + ';"></div></div></div></div>';
                    html += '<div style="font-size:15px;font-weight:800;line-height:1.52;">' + q.q + '</div>';
                    html += '<div style="display:flex;flex-direction:column;gap:8px;">';
                    q.opts.forEach(function(opt, oi) {
                      var oCls = 'tm-opt';
                      if (g.answered) {
                        if (oi === q.ans) oCls += ' correct';
                        else if (oi === g.picked) oCls += ' wrong';
                      }
                      html += '<button type="button" class="' + oCls + '" data-tm-opt="' + oi + '"' + (g.answered ? ' disabled' : '') + '><strong>(' + (labels[oi] || oi) + ')</strong> ' + opt + '</button>';
                    });
                    html += '</div>';
                    if (g.answered) {
                      var ok = g.picked === q.ans;
                      html += '<div class="tm-fb ' + (ok ? 'ok' : 'bad') + '"><strong>' + (ok ? (useEn ? '✓ Correct Recall!' : '✓ बिल्कुल सही!') : (g.timedOut ? (useEn ? '⏱ Time Up!' : '⏱ समय समाप्त!') : (useEn ? '✕ Incorrect' : '✕ गलत उत्तर'))) + '</strong>';
                      if (q.expl) html += '<div style="margin-top:4px;font-size:12.2px;color:#334155;">' + q.expl + '</div>';
                      html += '</div>';
                    }
                    html += '<div class="tm-foot"><button type="button" class="tm-skip" id="tmSkipGate">' + (useEn ? 'Skip to Topic →' : 'सीधे टॉपिक पर जाएं →') + '</button>';
                    if (g.answered) {
                      html += '<button type="button" class="tm-next-btn" style="flex:0 0 auto;min-height:38px;padding:7px 14px;" id="tmGateContinue">' + (g.qIdx + 1 < g.qs.length ? (useEn ? 'Next Q →' : 'अगला प्रश्न →') : (useEn ? 'Continue →' : 'आगे बढ़ें →')) + '</button>';
                    }
                    html += '</div></div></div>';
                  }

                  shell.innerHTML = html;

                  // Transform all static .pyq-item MCQs inside the sheet into Interactive Tap-to-Attempt Quiz Cards
                  (function hydrateInteractiveMcqQuizzes() {
                    var sheetEl = shell.querySelector('.tm-sheet');
                    if (!sheetEl) return;
                    var pyqItems = Array.from(sheetEl.querySelectorAll('.pyq-item'));
                    if (!pyqItems.length) return;
                    if (!state.quizAnswers) state.quizAnswers = {};
                    var labels = meta.isUrdu ? ['الف', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
                    var firstItem = pyqItems[0];
                    var scoreBar = document.createElement('div');
                    scoreBar.className = 'tm-quiz-scorebar';
                    firstItem.parentNode.insertBefore(scoreBar, firstItem);

                    function updateScoreBar() {
                      var attempted = 0, correct = 0;
                      pyqItems.forEach(function(item, qIdx) {
                        var chosen = state.quizAnswers[qIdx];
                        var ansIdx = parseInt(item.getAttribute('data-correct-idx') || '0', 10);
                        if (typeof chosen === 'number') {
                          attempted++;
                          if (chosen === ansIdx) correct++;
                        }
                      });
                      var scTxt = meta.isUrdu
                        ? '⚡ اسکور: ' + correct + ' / ' + attempted + ' · حل شدہ: ' + attempted + '/' + pyqItems.length
                        : (useEn ? '⚡ Score: ' + correct + ' / ' + attempted + ' · Attempted: ' + attempted + '/' + pyqItems.length
                                 : '⚡ स्कोर: ' + correct + ' / ' + attempted + ' · हल: ' + attempted + '/' + pyqItems.length);
                      var hintTxt = meta.isUrdu
                        ? 'جواب جانچنے کے لیے کسی آپشن پر ٹیپ کریں'
                        : (useEn ? 'Tap any option to check your answer' : 'उत्तर जांचने के लिए किसी भी विकल्प पर टैप करें');
                      var rstTxt = meta.isUrdu ? '↺ دوبارہ شروع' : (useEn ? '↺ Reset Quiz' : '↺ रीसेट क्विज़');
                      scoreBar.innerHTML = '<div><div class="tm-quiz-score-val">' + scTxt + '</div><span class="tm-quiz-score-hint">' + hintTxt + '</span></div>'
                        + '<button type="button" class="tm-quiz-reset-btn" id="tmQuizResetBtn">' + rstTxt + '</button>';
                      var rstBtn = scoreBar.querySelector('#tmQuizResetBtn');
                      if (rstBtn) {
                        rstBtn.onclick = function() {
                          state.quizAnswers = {};
                          var sy = window.scrollY;
                          render();
                          window.scrollTo(0, sy);
                        };
                      }
                    }

                    pyqItems.forEach(function(item, qIdx) {
                      var qEl = item.querySelector('.pyq-q');
                      var optsSpans = Array.from(item.querySelectorAll('.pyq-opts > span'));
                      var ansEl = item.querySelector('.pyq-direct-ans');
                      var ansIdx = parseInt(item.getAttribute('data-correct-idx') || '0', 10);
                      if (isNaN(ansIdx) || ansIdx < 0) ansIdx = 0;
                      var explHtml = ansEl ? ansEl.innerHTML : '';
                      var chosen = state.quizAnswers[qIdx];
                      var isAnswered = typeof chosen === 'number';
                      var isRight = isAnswered && chosen === ansIdx;

                      var card = document.createElement('div');
                      card.className = 'tm-quiz-card' + (isAnswered ? (isRight ? ' ok' : ' bad') : '');

                      var qDiv = document.createElement('div');
                      qDiv.className = 'tm-quiz-q';
                      qDiv.innerHTML = qEl ? qEl.innerHTML : '';
                      card.appendChild(qDiv);

                      var optsDiv = document.createElement('div');
                      optsDiv.className = 'tm-quiz-opts';
                      optsSpans.forEach(function(sp, oi) {
                        var rawHtml = sp.innerHTML.replace(/^\s*<strong>[^<]*<\/strong>\s*/i, '');
                        var btn = document.createElement('button');
                        btn.type = 'button';
                        var cls = 'tm-quiz-opt';
                        var statusTag = '';
                        if (isAnswered) {
                          if (oi === ansIdx) {
                            cls += ' correct';
                            statusTag = '<span style="margin-inline-start:auto;font-size:11.5px;font-weight:800;color:#047857;">✓</span>';
                          } else if (oi === chosen) {
                            cls += ' wrong';
                            statusTag = '<span style="margin-inline-start:auto;font-size:11.5px;font-weight:800;color:#b91c1c;">✕</span>';
                          } else {
                            cls += ' dimmed';
                          }
                        }
                        btn.className = cls;
                        btn.innerHTML = '<span class="tm-quiz-letter">' + (labels[oi] || String.fromCharCode(65 + oi)) + '</span><span style="flex:1;min-width:0;">' + rawHtml + '</span>' + statusTag;
                        if (!isAnswered) {
                          btn.onclick = function() {
                            state.quizAnswers[qIdx] = oi;
                            if (oi !== ansIdx) {
                              try {
                                var qTxtPlain = (qEl ? qEl.textContent : '').trim();
                                var key = 'bseb_quickrev_state_v1';
                                var qr = JSON.parse(localStorage.getItem(key) || '{}');
                                if (!Array.isArray(qr.mistakes)) qr.mistakes = [];
                                var mId = meta.subjectId + '_' + (meta.chapterId || 1) + '_' + qIdx;
                                qr.mistakes = qr.mistakes.filter(function(x) { return x && x.id !== mId; });
                                qr.mistakes.unshift({
                                  id: mId,
                                  subjectId: meta.subjectId,
                                  chapterId: meta.chapterId || 1,
                                  kind: 'mcq',
                                  question: qTxtPlain,
                                  options: optsSpans.map(function(s) { return (s.textContent || '').trim(); }),
                                  correctIndex: ansIdx,
                                  explanation: ansEl ? (ansEl.textContent || '').trim() : '',
                                  missedAt: Date.now()
                                });
                                qr.mistakes = qr.mistakes.slice(0, 80);
                                localStorage.setItem(key, JSON.stringify(qr));
                              } catch (e) {}
                            }
                            var sy = window.scrollY;
                            render();
                            window.scrollTo(0, sy);
                          };
                        }
                        optsDiv.appendChild(btn);
                      });
                      card.appendChild(optsDiv);

                      if (isAnswered) {
                        var explDiv = document.createElement('div');
                        explDiv.className = 'tm-quiz-expl ' + (isRight ? 'ok' : 'bad');
                        var headTxt = isRight
                          ? (meta.isUrdu ? '✓ بالکل درست جواب!' : (useEn ? '✓ Correct Answer!' : '✓ बिल्कुल सही उत्तर!'))
                          : (meta.isUrdu ? '✕ غلط جواب' : (useEn ? '✕ Incorrect' : '✕ गलत उत्तर'));
                        var mistakeHint = !isRight
                          ? '<div style="margin-top:5px;font-size:11.2px;font-weight:700;color:#b91c1c;">📕 ' + (meta.isUrdu ? 'غلطی بک میں محفوظ کر دیا گیا' : (useEn ? 'Logged to Weak Topics & Mistake Book' : 'कमज़ोर टॉपिक व मिस्टेक बुक में दर्ज')) + '</div>'
                          : '';
                        explDiv.innerHTML = '<div style="font-weight:800;margin-bottom:4px;">' + headTxt + '</div><div>' + explHtml + '</div>' + mistakeHint;
                        card.appendChild(explDiv);
                      }

                      item.parentNode.replaceChild(card, item);
                    });

                    updateScoreBar();
                  })();

                  var tog = shell.querySelector('#tmToggleFull');
                  if (tog) tog.onclick = function() { state.topicMode = !state.topicMode; render(); window.scrollTo(0, 0); };
                  shell.querySelectorAll('[data-tm-idx]').forEach(function(btn) {
                    btn.onclick = function() { state.activeIdx = Number(btn.getAttribute('data-tm-idx')) || 0; render(); window.scrollTo(0, 0); };
                  });
                  var prev = shell.querySelector('#tmPrev');
                  if (prev) prev.onclick = function() { if (state.activeIdx > 0) { state.activeIdx -= 1; render(); window.scrollTo(0, 0); } };
                  var next = shell.querySelector('#tmNext');
                  if (next) next.onclick = function() {
                    var targetIdx = state.activeIdx + 1 < initialTopics.length ? state.activeIdx + 1 : state.activeIdx;
                    openGate(targetIdx);
                  };
                  shell.querySelectorAll('[data-tm-opt]').forEach(function(btn) {
                    btn.onclick = function() {
                      if (!state.gate || state.gate.answered) return;
                      stopTimer();
                      state.gate.picked = Number(btn.getAttribute('data-tm-opt'));
                      state.gate.answered = true;
                      render();
                    };
                  });
                  var closeG = shell.querySelector('#tmCloseGate');
                  if (closeG) closeG.onclick = function() { stopTimer(); state.gate = null; render(); };
                  var skipG = shell.querySelector('#tmSkipGate');
                  if (skipG) skipG.onclick = function() {
                    stopTimer();
                    var nxt = state.gate ? state.gate.nextIdx : state.activeIdx;
                    state.gate = null;
                    state.activeIdx = nxt;
                    render();
                    window.scrollTo(0, 0);
                  };
                  var contG = shell.querySelector('#tmGateContinue');
                  if (contG) contG.onclick = function() {
                    if (!state.gate) return;
                    if (state.gate.qIdx + 1 < state.gate.qs.length) {
                      state.gate.qIdx += 1;
                      var nq = state.gate.qs[state.gate.qIdx];
                      state.gate.rem = nq.sec;
                      state.gate.tot = nq.sec;
                      state.gate.answered = false;
                      state.gate.timedOut = false;
                      state.gate.picked = -1;
                      render();
                      startGateTimer();
                    } else {
                      stopTimer();
                      state.passed[state.activeIdx] = true;
                      var nxt = state.gate.nextIdx;
                      state.gate = null;
                      state.activeIdx = nxt;
                      render();
                      window.scrollTo(0, 0);
                    }
                  };
                }

                render();
              };
            })();
        """.trimIndent()
    }

    private val rawLatexDetectRegex = Regex(
        """\u20D7|\$[^$\n]{1,260}\$|\\%|\\(?:frac|vec|hat|bar|overline|sqrt|text|mathrm|mathbf|operatorname|mathbb|xrightarrow|varepsilon|epsilon|alpha|beta|gamma|Delta|delta|rho|sigma|omega|theta|phi|Phi|lambda|mu|nu|tau|pi|oint|int|sum|infty|times|cdot|pm|leq|le|geq|ge|neq|ne|approx|propto|Rightarrow|rightarrow|to|rightleftharpoons|circ|AA|sin|cos|tan|log|ln)\b|\*\*[^*\n]{1,220}\*\*|[A-Za-zΦΔεμλσρθωΩαβγτΛχ°]_(?:\{[^{}]{1,16}\}|1/2|[A-Za-z0-9+-]{1,12}(?![A-Za-z0-9_]))|[A-Za-z0-9)\]]\^(?:\{[^{}]{1,14}\}|[-+]?[A-Za-z0-9]{1,8}(?![A-Za-z0-9]))"""
    )

    private val combiningVecTokenRegex = Regex("""(d[A-Za-z]|[A-Za-z]{1,2}|[τμωαβγΔΦΩρσλ])\u20D7""")

    private fun convertLatexSnippet(expr: String, allowHtml: Boolean = false): String {
        val supMap = mapOf(
            '0' to '⁰', '1' to '¹', '2' to '²', '3' to '³', '4' to '⁴',
            '5' to '⁵', '6' to '⁶', '7' to '⁷', '8' to '⁸', '9' to '⁹',
            '+' to '⁺', '-' to '⁻', 'n' to 'ⁿ', 'i' to 'ⁱ', 'T' to 'ᵀ', '°' to '°'
        )
        val subMap = mapOf(
            '0' to '₀', '1' to '₁', '2' to '₂', '3' to '₃', '4' to '₄',
            '5' to '₅', '6' to '₆', '7' to '₇', '8' to '₈', '9' to '₉',
            '+' to '₊', '-' to '₋', 'a' to 'ₐ', 'e' to 'ₑ', 'h' to 'ₕ',
            'i' to 'ᵢ', 'j' to 'ⱼ', 'k' to 'ₖ', 'l' to 'ₗ', 'm' to 'ₘ',
            'n' to 'ₙ', 'o' to 'ₒ', 'p' to 'ₚ', 'r' to 'ᵣ', 's' to 'ₛ',
            't' to 'ₜ', 'u' to 'ᵤ', 'v' to 'ᵥ', 'x' to 'ₓ'
        )
        var s = expr
            .replace("\\\u20D7tau", if (allowHtml) """<span class="math-vec">τ</span>""" else "τ")
            .replace(combiningVecTokenRegex) { m ->
                val v = m.groupValues[1]
                if (allowHtml) """<span class="math-vec">$v</span>""" else v
            }
            .replace("\u20D7", "")
            .replace("\\%", "%")
            .replace(Regex("""\\(?:text|mathrm|mathbf|operatorname)\{([^{}]*)\}"""), "$1")
            .replace(Regex("""\\xrightarrow\{([^{}]*)\}""")) { m ->
                val lbl = m.groupValues[1].trim()
                if (lbl.isNotEmpty()) " —($lbl)→ " else " → "
            }
            .replace(Regex("""\\vec\{([^{}]+)\}""")) { m ->
                val v = m.groupValues[1].trim()
                if (allowHtml) """<span class="math-vec">$v</span>""" else v
            }
            .replace(Regex("""\\hat\{([^{}]+)\}""")) { m -> "${m.groupValues[1].trim()}\u0302" }
            .replace(Regex("""\\(?:bar|overline)\{([^{}]+)\}""")) { m -> "${m.groupValues[1].trim()}\u0304" }
            .replace(Regex("""\\(?:d|t)?frac\{([^{}]+)\}\{([^{}]+)\}""")) { m ->
                val n = m.groupValues[1].trim()
                val d = m.groupValues[2].trim()
                when ("$n/$d") {
                    "1/2" -> "½"
                    "1/4" -> "¼"
                    "3/4" -> "¾"
                    else -> if (allowHtml) {
                        """<span class="math-frac"><span class="math-num">$n</span><span class="math-den">$d</span></span>"""
                    } else {
                        val ns = if (n.any { it == '+' || it == '-' || it == ' ' }) "($n)" else n
                        val ds = if (d.any { it == '+' || it == '-' || it == ' ' || it == '/' || it == '*' }) "($d)" else d
                        "$ns/$ds"
                    }
                }
            }
            .replace(Regex("""\\sqrt\{([^{}]+)\}""")) { m -> "√(${m.groupValues[1].trim()})" }
            .replace(Regex("""\\rightleftharpoons\b"""), "⇌")
            .replace(Regex("""\\Leftrightarrow\b|\\iff\b"""), "⇔")
            .replace(Regex("""\\leftrightarrow\b"""), "↔")
            .replace(Regex("""\\Rightarrow\b"""), "⇒")
            .replace(Regex("""\\rightarrow\b|\\to\b"""), "→")
            .replace(Regex("""\\varepsilon\b|\\epsilon\b"""), "ε")
            .replace(Regex("""\\alpha\b"""), "α")
            .replace(Regex("""\\beta\b"""), "β")
            .replace(Regex("""\\gamma\b"""), "γ")
            .replace(Regex("""\\Delta\b"""), "Δ")
            .replace(Regex("""\\delta\b"""), "δ")
            .replace(Regex("""\\rho\b"""), "ρ")
            .replace(Regex("""\\Sigma\b"""), "Σ")
            .replace(Regex("""\\sigma\b"""), "σ")
            .replace(Regex("""\\Omega\b"""), "Ω")
            .replace(Regex("""\\omega\b"""), "ω")
            .replace(Regex("""\\theta\b"""), "θ")
            .replace(Regex("""\\Phi\b"""), "Φ")
            .replace(Regex("""\\phi\b|\\varphi\b"""), "φ")
            .replace(Regex("""\\lambda\b"""), "λ")
            .replace(Regex("""\\mu\b"""), "μ")
            .replace(Regex("""\\nu\b"""), "ν")
            .replace(Regex("""\\tau\b"""), "τ")
            .replace(Regex("""\\eta\b"""), "η")
            .replace(Regex("""\\pi\b"""), "π")
            .replace(Regex("""\\chi\b"""), "χ")
            .replace(Regex("""\\oint\b"""), "∮")
            .replace(Regex("""\\int\b"""), "∫")
            .replace(Regex("""\\sum\b"""), "∑")
            .replace(Regex("""\\infty\b"""), "∞")
            .replace(Regex("""\\times\b"""), "×")
            .replace(Regex("""\\cdot\b"""), "·")
            .replace(Regex("""\\pm\b"""), "±")
            .replace(Regex("""\\leq?\b"""), "≤")
            .replace(Regex("""\\geq?\b"""), "≥")
            .replace(Regex("""\\neq?\b"""), "≠")
            .replace(Regex("""\\approx\b"""), "≈")
            .replace(Regex("""\\propto\b"""), "∝")
            .replace(Regex("""\\circ\b"""), "°")
            .replace(Regex("""\\AA\b"""), "Å")
            .replace(Regex("""\\(sin|cos|tan|cot|sec|csc|log|ln|lim)\b"""), "$1")
            .replace(Regex("""\\(?:left|right)\b"""), "")
            .replace(Regex("""\\[,;: ]"""), " ")
            .replace("\\!", "")
            .replace(Regex("""\*\*([^*\n]{1,220}?)\*\*"""), if (allowHtml) "<strong>$1</strong>" else "$1")
        s = s.replace(Regex("""([A-Za-z0-9)\]])\^(?:\{([^{}]{1,14})\}|([-+]?[A-Za-z0-9°]{1,8})(?![A-Za-z0-9]))""")) { m ->
            val base = m.groupValues[1]
            val v = (m.groupValues[2].ifEmpty { m.groupValues[3] }).trim()
            if (v == "°") "$base°"
            else if (allowHtml) "$base<sup>$v</sup>"
            else if (v.all { it in supMap }) base + v.map { supMap[it]!! }.joinToString("")
            else "$base^$v"
        }
        s = s.replace(Regex("""([A-Za-zΦΔεμλσρθωΩαβγτΛχ°])_(?:\{([^{}]{1,16})\}|(1/2|[A-Za-z0-9+-]{1,12})(?![A-Za-z0-9_]))""")) { m ->
            val base = m.groupValues[1]
            val v = (m.groupValues[2].ifEmpty { m.groupValues[3] }).trim()
            if (v == "1/2") if (allowHtml) "${base}<sub>1/2</sub>" else "${base}₁/₂"
            else if (allowHtml) "${base}<sub>$v</sub>"
            else if (v.all { it in subMap }) base + v.map { subMap[it]!! }.joinToString("")
            else "${base}_$v"
        }
        return s.replace(Regex("""\\([{}])"""), "$1").replace(Regex("""\s{2,}"""), " ").trim()
    }

    private fun sanitizeMathPlain(text: String, allowHtml: Boolean = false): String {
        if (!rawLatexDetectRegex.containsMatchIn(text)) return text
        var out = text
            .replace(Regex("""\$\$([\s\S]+?)\$\$""")) { m -> convertLatexSnippet(m.groupValues[1], allowHtml) }
            .replace(Regex("""\$([^$\n]{1,260}?)\$""")) { m -> convertLatexSnippet(m.groupValues[1], allowHtml) }
        if (rawLatexDetectRegex.containsMatchIn(out)) {
            out = convertLatexSnippet(out, allowHtml)
        }
        return out
    }

    private fun sanitizeMathHtml(html: String): String {
        val cleaned = html
            .replace(Regex("""<div class="diagram-(?:tools|controls)[^"]*"[^>]*>[\s\S]*?</div>""", RegexOption.IGNORE_CASE), "")
            .replace(Regex("""<button\b[^>]*>[^<]*(?:Replace with NCERT Photo|Restore SVG)[^<]*</button>""", RegexOption.IGNORE_CASE), "")
        if (!rawLatexDetectRegex.containsMatchIn(cleaned)) return cleaned
        val svgSplitRegex = Regex("""(<svg\b[\s\S]*?</svg>)""", RegexOption.IGNORE_CASE)
        val tagRegex = Regex("""</?[a-zA-Z][a-zA-Z0-9-]*(?:\s+(?:[^"'<>]|"[^"]*"|'[^']*')*)?\s*/?>""")
        val finalOut = StringBuilder(cleaned.length)
        var segLast = 0
        fun processSegment(seg: String, isSvg: Boolean) {
            val allowHtml = !isSvg
            var last = 0
            var subSupDepth = 0
            for (match in tagRegex.findAll(seg)) {
                if (match.range.first > last) {
                    val slice = seg.substring(last, match.range.first)
                    finalOut.append(
                        if (subSupDepth > 0) slice.replace("\\%", "%").replace("\\\u20D7tau", "τ").replace("\u20D7", "")
                        else sanitizeMathPlain(slice, allowHtml)
                    )
                }
                val tag = match.value
                if (Regex("""^<(?:sub|sup)\b""", RegexOption.IGNORE_CASE).containsMatchIn(tag)) subSupDepth++
                else if (Regex("""^</(?:sub|sup)>""", RegexOption.IGNORE_CASE).containsMatchIn(tag)) subSupDepth = maxOf(0, subSupDepth - 1)
                finalOut.append(tag)
                last = match.range.last + 1
            }
            if (last < seg.length) {
                val tail = seg.substring(last)
                finalOut.append(
                    if (subSupDepth > 0) tail.replace("\\%", "%").replace("\\\u20D7tau", "τ").replace("\u20D7", "")
                    else sanitizeMathPlain(tail, allowHtml)
                )
            }
        }
        for (m in svgSplitRegex.findAll(cleaned)) {
            if (m.range.first > segLast) processSegment(cleaned.substring(segLast, m.range.first), false)
            processSegment(m.value, true)
            segLast = m.range.last + 1
        }
        if (segLast < cleaned.length) processSegment(cleaned.substring(segLast), false)
        return finalOut.toString()
    }

    private fun escapeHtml(text: String): String {
        val escapedRaw = text
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace("\"", "&quot;")
        return sanitizeMathPlain(escapedRaw, true)
    }
}
