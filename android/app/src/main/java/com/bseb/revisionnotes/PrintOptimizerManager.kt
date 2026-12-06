package com.bseb.revisionnotes

import kotlin.math.ceil
import kotlin.math.max
import kotlin.math.roundToInt

/**
 * Manages Print Optimizer presets, readability indicators, real-time A4 page/cost estimation,
 * and builds the 100% pure-white (#FFFFFF) offline HTML/CSS/SVG document rendered in WebView
 * and exported via PrintManager / PdfDocument.
 */
object PrintOptimizerManager {

    fun pocketPreset(): PrintOptimizerState = PrintOptimizerState(
        fontSizePx = 9.5f,
        lineHeight = 1.28f,
        marginMm = 4,
        isTwoColumn = true,
        inkMode = InkMode.PURE_BW,
        hideAnswers = false,
        includeDiagrams = true,
        includeTables = true,
        realPhysicalScale = false
    )

    fun examPreset(): PrintOptimizerState = PrintOptimizerState(
        fontSizePx = 11.0f,
        lineHeight = 1.40f,
        marginMm = 7,
        isTwoColumn = true,
        inkMode = InkMode.ECO_COLOR,
        hideAnswers = false,
        includeDiagrams = true,
        includeTables = true,
        realPhysicalScale = false
    )

    fun largePrintPreset(): PrintOptimizerState = PrintOptimizerState(
        fontSizePx = 13.5f,
        lineHeight = 1.55f,
        marginMm = 10,
        isTwoColumn = false,
        inkMode = InkMode.FULL_COLOR,
        hideAnswers = false,
        includeDiagrams = true,
        includeTables = true,
        realPhysicalScale = false
    )

    fun getReadabilityLabel(fontSizePx: Float): String {
        val px = String.format(java.util.Locale.US, "%.1f", fontSizePx)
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
        val basePerChapter = 4.2f
        val fontFactor = (state.fontSizePx / 12.0f) * (state.fontSizePx / 12.0f)
        val colFactor = if (state.isTwoColumn) 0.62f else 1.0f
        val marginFactor = 1.0f + ((state.marginMm - 8) * 0.025f)
        val diagramFactor = if (state.includeDiagrams) 1.0f else 0.78f
        val tableFactor = if (state.includeTables) 1.0f else 0.85f
        val tocPage = if (chapters.size > 1) 1 else 0

        val rawPages = chapters.size * basePerChapter * fontFactor * colFactor * marginFactor * diagramFactor * tableFactor
        val pages = max(1, rawPages.roundToInt()) + tocPage
        val duplex = max(1, ceil(pages / 2.0).toInt())
        return PrintEstimate(
            pages = pages,
            duplexSheets = duplex,
            bwCostInr = pages * 1,
            colorCostInr = pages * 5
        )
    }

    fun buildOfflineA4Document(
        subject: SubjectFullModel,
        chapters: List<ChapterModel>,
        scope: ExportScope,
        state: PrintOptimizerState
    ): String {
        val sb = StringBuilder(65536)
        val sheetClasses = buildList {
            add("a4-sheet")
            if (state.inkMode.cssClass.isNotEmpty()) add(state.inkMode.cssClass)
            if (state.marginMm <= 6) add("tight-mode")
            if (!state.includeTables) add("hide-tables")
            if (!state.includeDiagrams) add("hide-diagrams")
            if (state.hideAnswers) add("hide-answers")
        }.joinToString(" ")

        val viewportContent = if (state.realPhysicalScale) {
            "width=device-width, initial-scale=1.0, user-scalable=yes"
        } else {
            "width=device-width, initial-scale=1.0, maximum-scale=3.0, user-scalable=yes"
        }

        sb.append("<!DOCTYPE html><html lang=\"hi\"><head><meta charset=\"UTF-8\"/>")
        sb.append("<meta name=\"viewport\" content=\"").append(viewportContent).append("\"/>")
        sb.append("<meta name=\"color-scheme\" content=\"light only\"/>")
        sb.append("<title>").append(escapeHtml(subject.nameHindi)).append(" — BSEB Notes Studio</title>")
        sb.append("<style>").append(buildCss(state)).append("</style></head><body>")

        sb.append("<div class=\"viewport-wrap ").append(if (state.realPhysicalScale) "real-1to1" else "fit-width").append("\">")
        sb.append("<div class=\"stage-frame\">")

        if (state.realPhysicalScale) {
            sb.append(buildMillimeterRulerSvg(state))
        }

        if (chapters.size > 1) {
            sb.append(buildTocSheetHtml(subject, chapters, scope, sheetClasses))
        }

        for (chapter in chapters) {
            sb.append(buildChapterSheetHtml(subject, chapter, sheetClasses, state))
        }

        sb.append("</div></div>")
        sb.append("<script>").append(buildInlineScript(state)).append("</script>")
        sb.append("</body></html>")
        return sb.toString()
    }

    private fun buildMillimeterRulerSvg(state: PrintOptimizerState): String {
        val m = state.marginMm
        val usable = max(100, 210 - m * 2)
        val ticks = StringBuilder()
        for (mm in 0..210) {
            val isCm = mm % 10 == 0
            val isHalf = !isCm && mm % 5 == 0
            val h = if (isCm) 11 else if (isHalf) 7 else 4
            val col = if (isCm) "#0f172a" else if (isHalf) "#475569" else "#94a3b8"
            val sw = if (isCm) "0.45" else "0.25"
            ticks.append("<line x1=\"$mm\" y1=\"26\" x2=\"$mm\" y2=\"${26 - h}\" stroke=\"$col\" stroke-width=\"$sw\"/>")
            if (isCm) {
                val cm = mm / 10
                val anchor = when (mm) {
                    0 -> "start"
                    210 -> "end"
                    else -> "middle"
                }
                val lx = when (mm) {
                    0 -> "0.8"
                    210 -> "209.2"
                    else -> mm.toString()
                }
                val txt = when (cm) {
                    0 -> "0cm"
                    21 -> "21cm"
                    else -> cm.toString()
                }
                ticks.append("<text x=\"$lx\" y=\"11\" text-anchor=\"$anchor\" font-size=\"3.5\" font-weight=\"700\" fill=\"#0f172a\" font-family=\"monospace\">$txt</text>")
            }
        }
        val midLine = if (state.isTwoColumn) {
            "<line x1=\"105\" y1=\"0\" x2=\"105\" y2=\"26\" stroke=\"#4f46e5\" stroke-width=\"0.4\" stroke-dasharray=\"1.5,1\"/>"
        } else ""

        return """
            <div class="a4-ruler-bar no-print">
              <div class="ruler-meta">
                <span><strong>1:1 Physical A4 (210mm × 297mm)</strong> · मार्जिन: ${m}mm · प्रिंट क्षेत्र: ${usable}mm</span>
                <span>↔ बाएँ-दाएँ स्लाइड करके असली कागज़ आकार जाँचें</span>
              </div>
              <svg viewBox="0 0 210 26" width="210mm" height="26" preserveAspectRatio="none" class="ruler-svg">
                <rect x="0" y="0" width="$m" height="26" fill="#fde68a" opacity="0.75"/>
                <rect x="${210 - m}" y="0" width="$m" height="26" fill="#fde68a" opacity="0.75"/>
                <rect x="$m" y="0" width="$usable" height="26" fill="#ffffff" opacity="0.7"/>
                <line x1="$m" y1="0" x2="$m" y2="26" stroke="#0f766e" stroke-width="0.45" stroke-dasharray="1.2,0.8"/>
                <line x1="${210 - m}" y1="0" x2="${210 - m}" y2="26" stroke="#0f766e" stroke-width="0.45" stroke-dasharray="1.2,0.8"/>
                $midLine
                $ticks
              </svg>
            </div>
        """.trimIndent()
    }

    private fun buildTocSheetHtml(
        subject: SubjectFullModel,
        chapters: List<ChapterModel>,
        scope: ExportScope,
        sheetClasses: String
    ): String {
        val rows = StringBuilder()
        for (ch in chapters) {
            rows.append(
                "<tr><td style=\"text-align:center;font-weight:700;\">${ch.id}</td>" +
                    "<td><strong>${escapeHtml(ch.titleHindi)}</strong><br/><span style=\"font-size:0.86em;color:#475569;\">${escapeHtml(ch.titleEnglish)}</span></td>" +
                    "<td style=\"text-align:center;\">${escapeHtml(ch.bsebMarksRange)}</td></tr>"
            )
        }
        val label = if (scope == ExportScope.BOOK) "संपूर्ण पुस्तक (${chapters.size} अध्याय)" else "इकाई बुकलेट (${chapters.size} अध्याय)"
        return """
            <article class="$sheetClasses" data-toc-sheet="true">
              <header class="header-banner">
                <h1>बिहार बोर्ड कक्षा 12 — ${escapeHtml(subject.nameHindi)} (${escapeHtml(subject.nameEnglish)})</h1>
                <div class="header-sub">$label · ${escapeHtml(subject.totalMarksLabel)}</div>
              </header>
              <table class="bio-table">
                <thead><tr><th style="width:12%">अध्याय</th><th style="width:68%">अध्याय का नाम</th><th style="width:20%">बोर्ड अंक</th></tr></thead>
                <tbody>$rows</tbody>
              </table>
            </article>
        """.trimIndent()
    }

    private fun buildChapterSheetHtml(
        subject: SubjectFullModel,
        chapter: ChapterModel,
        sheetClasses: String,
        state: PrintOptimizerState
    ): String {
        val notesHtml = if (chapter.fullNotesHtml.isNotBlank()) {
            chapter.fullNotesHtml
        } else {
            buildStructuredChapterHtml(chapter)
        }

        val pyqHtml = buildPyqHtml(chapter)

        return """
            <article class="$sheetClasses" data-chapter-id="${chapter.id}">
              <header class="header-banner">
                <h1>अध्याय ${chapter.id}: ${escapeHtml(chapter.titleHindi)}</h1>
                <div class="header-sub">${escapeHtml(chapter.titleEnglish)} · ${escapeHtml(subject.nameHindi)} · ${escapeHtml(chapter.unitLabel)} · ${escapeHtml(chapter.bsebMarksRange)}</div>
              </header>
              <div class="two-col-pages-host" style="display:${if (state.isTwoColumn) "block" else "none"};"></div>
              <div class="notes-body-source ${if (state.isTwoColumn) "is-packed-hidden" else ""}">
                $notesHtml
              </div>
              $pyqHtml
              <footer class="sheet-footer">
                <span>BSEB कक्षा 12 ${escapeHtml(subject.nameHindi)} · अध्याय ${chapter.id}</span>
                <span>2011–2026 PYQs · Offline A4 Print Ready</span>
              </footer>
            </article>
        """.trimIndent()
    }

    private fun buildStructuredChapterHtml(ch: ChapterModel): String {
        val sb = StringBuilder()
        if (ch.overview.isNotBlank()) {
            sb.append("<div class=\"box-ncert\" data-pdf-block><strong>अध्याय सारांश: </strong>")
                .append(escapeHtml(ch.overview)).append("</div>")
        }
        for ((idx, grp) in ch.keyPointGroups.withIndex()) {
            sb.append("<h2 class=\"sec-banner\" data-pdf-block data-pdf-keep-with-next=\"true\">")
                .append("${idx + 1}. ${escapeHtml(grp.heading)}</h2>")
            sb.append("<ul class=\"note-list\">")
            for (pt in grp.points) {
                sb.append("<li data-pdf-block>").append(escapeHtml(pt)).append("</li>")
            }
            sb.append("</ul>")
        }
        if (ch.definitions.isNotEmpty()) {
            sb.append("<h2 class=\"sec-banner\" data-pdf-block data-pdf-keep-with-next=\"true\">प्रमुख परिभाषाएँ एवं सूत्र</h2>")
            for (d in ch.definitions) {
                sb.append("<div class=\"box-flow\" data-pdf-block><strong>")
                    .append(escapeHtml(d.term))
                if (d.englishTerm.isNotBlank()) sb.append(" (${escapeHtml(d.englishTerm)})")
                sb.append(":</strong> ").append(escapeHtml(d.definition)).append("</div>")
            }
        }
        ch.table?.let { tbl ->
            if (tbl.headers.isNotEmpty() && tbl.rows.isNotEmpty()) {
                sb.append("<div class=\"table-wrapper-block\" data-pdf-block data-pdf-table=\"true\">")
                sb.append("<div class=\"table-cap\">").append(escapeHtml(tbl.title)).append("</div>")
                sb.append("<table class=\"bio-table\"><thead><tr>")
                for (h in tbl.headers) sb.append("<th>").append(escapeHtml(h)).append("</th>")
                sb.append("</tr></thead><tbody>")
                for (r in tbl.rows) {
                    sb.append("<tr>")
                    for (cell in r) sb.append("<td>").append(escapeHtml(cell)).append("</td>")
                    sb.append("</tr>")
                }
                sb.append("</tbody></table></div>")
            }
        }
        if (ch.importantFacts.isNotEmpty()) {
            sb.append("<div class=\"box-vvi\" data-pdf-block><span class=\"box-title\">🔥 बोर्ड परीक्षा VVI तथ्य</span><ul class=\"note-list\">")
            for (f in ch.importantFacts) {
                sb.append("<li>").append(escapeHtml(f)).append("</li>")
            }
            sb.append("</ul></div>")
        }
        return sb.toString()
    }

    private fun buildPyqHtml(ch: ChapterModel): String {
        if (ch.mcqs.isEmpty() && ch.shortQuestions.isEmpty() && ch.longQuestions.isEmpty()) return ""
        val sb = StringBuilder()
        sb.append("<section class=\"pyq-section\">")
        sb.append("<h2 class=\"sec-banner pyq-banner\">बिहार बोर्ड विगत वर्षों के प्रश्न (2011–2026 PYQ Bank)</h2>")

        if (ch.mcqs.isNotEmpty()) {
            sb.append("<h3 class=\"sub-heading\">1-अंक वस्तुनिष्ठ प्रश्न (Objective MCQs)</h3>")
            val labels = listOf("(A)", "(B)", "(C)", "(D)")
            for ((idx, m) in ch.mcqs.withIndex()) {
                sb.append("<div class=\"pyq-card\">")
                sb.append("<div class=\"pyq-q\"><strong>Q${idx + 1}.</strong> ${escapeHtml(m.question)} <span class=\"yr-tag\">[${escapeHtml(m.year)}]</span></div>")
                for (v in m.variants) {
                    sb.append("<div class=\"pyq-variant\">↳ या: ${escapeHtml(v.question)} <span>[${escapeHtml(v.year)}]</span></div>")
                }
                sb.append("<div class=\"pyq-opts\">")
                for ((oIdx, opt) in m.options.withIndex()) {
                    val lbl = labels.getOrElse(oIdx) { "(${oIdx + 1})" }
                    sb.append("<span><strong>$lbl</strong> ${escapeHtml(opt)}</span>")
                }
                sb.append("</div>")
                val ansLbl = labels.getOrElse(m.correctIndex) { "(A)" }
                val ansTxt = m.options.getOrElse(m.correctIndex) { "" }
                sb.append("<div class=\"pyq-direct-ans\">✔ उत्तर: <strong>$ansLbl ${escapeHtml(ansTxt)}</strong>")
                if (m.explanation.isNotBlank()) sb.append(" — ${escapeHtml(m.explanation)}")
                sb.append("</div>")
                sb.append("<div class=\"pyq-blank-ans\">उत्तर लिखें: ______________________</div>")
                sb.append("</div>")
            }
        }

        if (ch.shortQuestions.isNotEmpty()) {
            sb.append("<h3 class=\"sub-heading\">2-अंक लघु उत्तरीय प्रश्न (Short Answer PYQs)</h3>")
            for ((idx, s) in ch.shortQuestions.withIndex()) {
                sb.append("<div class=\"pyq-card\">")
                sb.append("<div class=\"pyq-q\"><strong>S${idx + 1}.</strong> ${escapeHtml(s.question)} <span class=\"yr-tag\">[${escapeHtml(s.year)}]</span></div>")
                for (v in s.variants) {
                    sb.append("<div class=\"pyq-variant\">↳ या: ${escapeHtml(v.question)} <span>[${escapeHtml(v.year)}]</span></div>")
                }
                sb.append("<div class=\"pyq-direct-ans\"><ul class=\"note-list\">")
                for (pt in s.answerPoints) sb.append("<li>${escapeHtml(pt)}</li>")
                sb.append("</ul></div>")
                sb.append("<div class=\"pyq-blank-ans\">उत्तर अभ्यास स्थान: __________________________________________</div>")
                sb.append("</div>")
            }
        }

        if (ch.longQuestions.isNotEmpty()) {
            sb.append("<h3 class=\"sub-heading\">5-अंक दीर्घ उत्तरीय प्रश्न (Long Answer PYQs)</h3>")
            for ((idx, l) in ch.longQuestions.withIndex()) {
                sb.append("<div class=\"pyq-card\">")
                sb.append("<div class=\"pyq-q\"><strong>L${idx + 1}.</strong> ${escapeHtml(l.question)} <span class=\"yr-tag\">[${escapeHtml(l.year)}]</span></div>")
                for (v in l.variants) {
                    sb.append("<div class=\"pyq-variant\">↳ या: ${escapeHtml(v.question)} <span>[${escapeHtml(v.year)}]</span></div>")
                }
                sb.append("<div class=\"pyq-direct-ans\"><ul class=\"note-list\">")
                for (pt in l.answerPoints) sb.append("<li>${escapeHtml(pt)}</li>")
                sb.append("</ul></div>")
                sb.append("<div class=\"pyq-blank-ans\">दीर्घ उत्तर अभ्यास स्थान: ______________________________________</div>")
                sb.append("</div>")
            }
        }

        sb.append("</section>")
        return sb.toString()
    }

    private fun buildCss(state: PrintOptimizerState): String {
        val m = state.marginMm
        val px = state.fontSizePx
        val lh = state.lineHeight
        return """
            @page { size: A4 portrait; margin: ${m}mm; }
            * { box-sizing: border-box; }
            html, body {
              margin: 0; padding: 0;
              background: #eef2f6 !important;
              color: #111111 !important;
              color-scheme: light only !important;
              font-family: 'Noto Sans Devanagari', 'Kohinoor Devanagari', sans-serif;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .viewport-wrap.fit-width { width: 100%; padding: 6px; }
            .viewport-wrap.fit-width .stage-frame { width: 100%; max-width: 210mm; margin: 0 auto; }
            .viewport-wrap.real-1to1 { width: 100%; overflow-x: auto; padding: 8px; }
            .viewport-wrap.real-1to1 .stage-frame { width: 210mm; min-width: 210mm; margin: 0 auto; }
            .a4-ruler-bar { width: 210mm; min-width: 210mm; margin-bottom: 6px; border: 1px solid #475569; border-radius: 4px; overflow: hidden; background: #fffbeb; }
            .ruler-meta { background: #0f172a; color: #f8fafc; font-size: 10.5px; padding: 4px 8px; display: flex; justify-content: space-between; gap: 8px; }
            .ruler-svg { display: block; width: 210mm; height: 26px; }
            .a4-sheet {
              width: 100%;
              background: #ffffff !important;
              color: #111111 !important;
              font-size: ${px}px;
              line-height: $lh;
              padding: ${m}mm;
              margin-bottom: 12px;
              border: 1px solid #cbd5e1;
              border-radius: 3px;
              overflow-wrap: break-word;
            }
            .viewport-wrap.real-1to1 .a4-sheet { width: 210mm !important; min-width: 210mm !important; max-width: 210mm !important; }
            .header-banner {
              background: #0f766e; color: #ffffff;
              padding: 7px 10px; border-radius: 4px; margin-bottom: 8px;
            }
            .header-banner h1 { margin: 0; font-size: 1.32em; line-height: 1.25; color: #ffffff; }
            .header-sub { font-size: 0.84em; opacity: 0.95; margin-top: 2px; color: #e2f7f4; }
            .sec-banner {
              background: #ecfdf5; color: #065f46;
              border-left: 4px solid #0f766e;
              padding: 4px 8px; margin: 8px 0 5px;
              font-size: 1.06em; font-weight: 800;
              break-after: avoid; page-break-after: avoid;
            }
            .sub-heading {
              color: #1e3a8a; font-size: 0.98em; font-weight: 700;
              margin: 6px 0 3px; border-bottom: 1px dashed #cbd5e1; padding-bottom: 2px;
              break-after: avoid; page-break-after: avoid;
            }
            .box-ncert, .box-vvi, .box-flow, .box-overview {
              padding: 6px 9px; margin: 5px 0; border-radius: 4px;
              break-inside: avoid; page-break-inside: avoid;
            }
            .box-ncert { background: #fefce8; border: 1px solid #eab308; border-left: 3.5px solid #ca8a04; }
            .box-vvi { background: #fff1f2; border: 1px solid #fb7185; border-left: 3.5px solid #e11d48; }
            .box-flow { background: #eff6ff; border: 1px solid #93c5fd; border-left: 3.5px solid #2563eb; }
            .box-title { display: block; font-weight: 800; margin-bottom: 3px; color: #0f172a; }
            ul, ol, .note-list { margin: 3px 0 6px; padding-left: 18px; }
            li { margin-bottom: 3px; }
            code { background: #f1f5f9; padding: 1px 4px; border-radius: 3px; font-family: monospace; font-size: 0.92em; color: #0f172a; }
            .table-wrapper-block { margin: 6px 0; break-inside: avoid; page-break-inside: avoid; }
            .table-cap { font-weight: 700; color: #1e3a8a; font-size: 0.92em; margin-bottom: 3px; }
            table, .bio-table {
              width: 100%; border-collapse: collapse; margin: 4px 0;
              font-size: 0.92em; background: #ffffff !important;
              break-inside: avoid; page-break-inside: avoid;
            }
            .bio-table th, .bio-table td { border: 1px solid #64748b; padding: 4px 6px; text-align: left; vertical-align: top; color: #111111; }
            .bio-table th { background: #e0f2fe; color: #0c4a6e; font-weight: 700; }
            .bio-table tbody tr:nth-child(even) td { background: #f8fafc; }
            .diagram-slot {
              margin: 6px 0; padding: 6px; border: 1px solid #94a3b8; border-radius: 4px;
              background: #ffffff !important; break-inside: avoid; page-break-inside: avoid;
            }
            .diagram-slot svg { width: 100% !important; height: auto !important; display: block; background: #ffffff !important; }
            .diagram-slot img.ncert-custom-img { width: 100%; max-height: 280px; object-fit: contain; display: block; margin: 0 auto; }
            .diagram-caption {
              margin-top: 4px; font-size: 0.86em; font-weight: 700; color: #334155;
              display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px;
            }
            .btn-img-load, .btn-img-reset {
              font-size: 10.5px; padding: 2px 7px; border-radius: 4px;
              border: 1px solid #0f766e; background: #f0fdfa; color: #0f766e; font-weight: 700; cursor: pointer;
            }
            .pyq-section { margin-top: 10px; }
            .pyq-card {
              border: 1px solid #cbd5e1; border-radius: 4px; padding: 5px 8px; margin-bottom: 5px;
              background: #ffffff !important; break-inside: avoid; page-break-inside: avoid;
            }
            .pyq-q { font-weight: 600; color: #0f172a; }
            .yr-tag { font-size: 0.84em; font-weight: 700; color: #b91c1c; }
            .pyq-variant { font-size: 0.88em; color: #334155; margin: 2px 0 2px 10px; }
            .pyq-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 2px 10px; margin-top: 3px; font-size: 0.92em; }
            .pyq-direct-ans { margin-top: 3px; padding: 3px 6px; background: #ecfdf5; border-left: 3px solid #059669; color: #064e3b; font-size: 0.92em; }
            .pyq-blank-ans { display: none; margin-top: 4px; font-size: 0.88em; color: #64748b; }
            .sheet-footer {
              margin-top: 8px; padding-top: 4px; border-top: 1px solid #cbd5e1;
              display: flex; justify-content: space-between; font-size: 0.82em; color: #475569;
            }
            /* Sequential Page-by-Page 2-Column Packing */
            .notes-body-source.is-packed-hidden { position: absolute; left: -99999px; visibility: hidden; width: 92mm; }
            .two-col-a4-page { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; align-items: start; margin-bottom: 6px; break-inside: avoid; page-break-inside: avoid; }
            .two-col-a4-page + .two-col-a4-page { border-top: 1px dashed #94a3b8; padding-top: 5px; break-before: page; page-break-before: always; }
            .two-col-column { min-width: 0; }
            .two-col-column:first-child { border-right: 1px dashed #cbd5e1; padding-right: 3mm; }
            /* Filter Modes */
            .hide-tables table.bio-table, .hide-tables .table-wrapper-block { display: none !important; }
            .hide-diagrams .diagram-slot { display: none !important; }
            .hide-answers .pyq-direct-ans { display: none !important; }
            .hide-answers .pyq-blank-ans { display: block !important; }
            /* Eco-Color Ink Saver */
            .eco-color-mode .header-banner { background: #f0fdfa !important; color: #0f172a !important; border: 1.5px solid #0f766e; }
            .eco-color-mode .header-banner h1, .eco-color-mode .header-sub { color: #0f172a !important; }
            .eco-color-mode .sec-banner { background: #f8fafc !important; color: #0f172a !important; }
            /* Pure B&W Ink Saver */
            .bw-mode, .bw-mode * { color: #000000 !important; background-color: #ffffff !important; border-color: #222222 !important; }
            .bw-mode .header-banner { border: 2px solid #000000 !important; }
            .bw-mode svg { filter: grayscale(100%) contrast(1.25); }
            @media print {
              html, body { background: #ffffff !important; }
              .no-print, .a4-ruler-bar, .diagram-controls { display: none !important; }
              .viewport-wrap, .stage-frame { width: 100% !important; min-width: 0 !important; padding: 0 !important; overflow: visible !important; }
              .a4-sheet { width: 100% !important; min-width: 0 !important; max-width: none !important; margin: 0 !important; padding: 0 !important; border: none !important; }
              .a4-sheet + .a4-sheet { break-before: page; page-break-before: always; }
            }
        """.trimIndent()
    }

    private fun buildInlineScript(state: PrintOptimizerState): String {
        val usablePx = ((297 - state.marginMm * 2 - 14) * 3.7795f).toInt().coerceAtLeast(620)
        return """
            function openNativePhotoPicker(btn) {
              var slot = btn.closest('.diagram-slot');
              if (!slot) return;
              if (!slot.id) slot.id = 'slot-' + Math.random().toString(36).slice(2, 9);
              if (window.AndroidBridge && window.AndroidBridge.pickDiagramPhoto) {
                window.AndroidBridge.pickDiagramPhoto(slot.id);
              }
            }
            function applyDiagramPhoto(slotId, dataUrl) {
              var slots = document.querySelectorAll('.diagram-slot');
              slots.forEach(function(slot) {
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
            function packSequentialTwoCol() {
              if (!${if (state.isTwoColumn) "true" else "false"}) return;
              var usableH = $usablePx;
              document.querySelectorAll('.a4-sheet:not([data-toc-sheet="true"])').forEach(function(sheet) {
                var src = sheet.querySelector('.notes-body-source');
                var host = sheet.querySelector('.two-col-pages-host');
                if (!src || !host) return;
                host.innerHTML = '';
                var blocks = Array.from(src.querySelectorAll('[data-pdf-block], .diagram-slot, .table-wrapper-block'));
                var atomic = blocks.filter(function(el) {
                  return !el.parentElement.closest('[data-pdf-block], .diagram-slot, .table-wrapper-block');
                });
                if (atomic.length === 0) {
                  host.style.display = 'none';
                  src.classList.remove('is-packed-hidden');
                  return;
                }
                var pageDiv = document.createElement('div');
                pageDiv.className = 'two-col-a4-page';
                var leftCol = document.createElement('div'); leftCol.className = 'two-col-column';
                var rightCol = document.createElement('div'); rightCol.className = 'two-col-column';
                pageDiv.appendChild(leftCol); pageDiv.appendChild(rightCol);
                host.appendChild(pageDiv);
                var activeCol = leftCol;
                var isLeft = true;
                var budget = Math.max(420, usableH - 95);
                atomic.forEach(function(node) {
                  var clone = node.cloneNode(true);
                  if (clone.classList && clone.classList.contains('diagram-slot') && node.id) {
                    clone.setAttribute('data-origin-id', node.id);
                  }
                  if (clone.tagName.toLowerCase() === 'li') {
                    var ul = document.createElement('ul');
                    ul.className = 'note-list';
                    ul.appendChild(clone);
                    clone = ul;
                  }
                  activeCol.appendChild(clone);
                  if (activeCol.scrollHeight > budget && activeCol.children.length > 1) {
                    activeCol.removeChild(clone);
                    if (isLeft) {
                      isLeft = false;
                      activeCol = rightCol;
                    } else {
                      pageDiv = document.createElement('div');
                      pageDiv.className = 'two-col-a4-page';
                      leftCol = document.createElement('div'); leftCol.className = 'two-col-column';
                      rightCol = document.createElement('div'); rightCol.className = 'two-col-column';
                      pageDiv.appendChild(leftCol); pageDiv.appendChild(rightCol);
                      host.appendChild(pageDiv);
                      isLeft = true;
                      activeCol = leftCol;
                      budget = usableH;
                    }
                    activeCol.appendChild(clone);
                  }
                });
              });
            }
            window.addEventListener('load', function() { setTimeout(packSequentialTwoCol, 40); });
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
