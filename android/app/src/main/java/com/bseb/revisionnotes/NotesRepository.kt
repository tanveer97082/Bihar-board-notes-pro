package com.bseb.revisionnotes

import android.content.Context
import android.util.LruCache
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.FileNotFoundException
import java.io.InputStreamReader

/**
 * 100% Offline native Kotlin repository loading all 6 Bihar Board Class 12 subjects
 * (Biology, Physics, Chemistry, Mathematics, English, Urdu) plus Official BSEB
 * 2018-2026 Model Papers from bundled Android assets using zero third-party JSON dependencies.
 */
class NotesRepository(private val context: Context) {

    private val assetCache = object : LruCache<String, String>(5) {}
    private var indexCache: List<SubjectSummaryModel>? = null
    private var rawSubjectsIndexJson: String? = null

    @Synchronized
    fun getSubjectsIndexRawJson(): String {
        rawSubjectsIndexJson?.let { return it }
        val text = readAsset("notes_data/subjects_index.json")
        rawSubjectsIndexJson = text
        return text
    }

    @Synchronized
    fun getModelPapersRawJson(subjectId: String? = null): String {
        if (subjectId == null) return readAsset("notes_data/model_papers/index.json")
        require(subjectId.matches(Regex("[a-z0-9_-]+"))) { "Invalid subject ID" }
        return readCachedAsset("model:$subjectId", "notes_data/model_papers/$subjectId.json")
    }

    @Synchronized
    fun getModelPaperRawJson(paperId: String): String {
        require(paperId.matches(Regex("[a-z0-9_-]+"))) { "Invalid model paper ID" }
        val index = JSONArray(readAsset("notes_data/model_papers/index.json"))
        var subjectId: String? = null
        for (i in 0 until index.length()) {
            val paper = index.optJSONObject(i) ?: continue
            if (paper.optString("id") == paperId) {
                subjectId = paper.optString("subjectId").takeIf { it.isNotBlank() }
                break
            }
        }
        val foundSubject = subjectId ?: throw IllegalArgumentException("Unknown model paper")
        val papers = JSONArray(getModelPapersRawJson(foundSubject))
        for (i in 0 until papers.length()) {
            val paper = papers.optJSONObject(i) ?: continue
            if (paper.optString("id") == paperId) return paper.toString()
        }
        throw IllegalStateException("Model paper is missing from its subject bank")
    }

    @Synchronized
    fun getPracticeBankRawJson(subjectId: String): String {
        require(subjectId.matches(Regex("[a-z0-9_-]+"))) { "Invalid subject ID" }
        return readCachedAsset("practice:$subjectId", "notes_data/practice_bank/$subjectId.json")
    }

    @Synchronized
    fun getSubjectRawJson(subjectId: String, chapterIds: Set<Int>? = null): String {
        require(subjectId.matches(Regex("[a-z0-9_-]+"))) { "Invalid subject ID" }
        val summary = getSubjectSummaries().firstOrNull { it.id == subjectId }
            ?: throw IllegalArgumentException("Unknown subject")
        val result = subjectMetadataJson(summary)
        val requestedIds = chapterIds ?: summary.chapterSummaries.map { it.id }.toSet()
        val chapters = JSONArray()
        for (chapter in summary.chapterSummaries) {
            if (chapter.id !in requestedIds) continue
            chapters.put(JSONObject(readChapterJson(summary.id, chapter)))
        }
        result.put("chapters", chapters)
        return result.toString()
    }

    @Synchronized
    fun getSubjectSummaries(): List<SubjectSummaryModel> {
        indexCache?.let { return it }
        val jsonText = getSubjectsIndexRawJson()
        val arr = JSONArray(jsonText)
        val result = mutableListOf<SubjectSummaryModel>()
        for (i in 0 until arr.length()) {
            val obj = arr.optJSONObject(i) ?: continue
            result.add(
                SubjectSummaryModel(
                    id = obj.optString("id", obj.optString("i")),
                    nameHindi = obj.optString("nameHindi", obj.optString("h")),
                    nameEnglish = obj.optString("nameEnglish", obj.optString("e")),
                    shortCode = obj.optString("shortCode", obj.optString("s")),
                    totalMarksLabel = obj.optString("totalMarksLabel", obj.optString("t")),
                    subtitleHindi = obj.optString("subtitleHindi", obj.optString("u")),
                    units = parseUnits(obj.optJSONArray("units") ?: obj.optJSONArray("r")),
                    chapterSummaries = parseChapterSummaries(
                        obj.optJSONArray("chapterSummaries") ?: obj.optJSONArray("c")
                    )
                )
            )
        }
        indexCache = result
        return result
    }

    @Synchronized
    fun getSubjectFull(subjectId: String, chapterIds: Set<Int>? = null): SubjectFullModel {
        require(subjectId.matches(Regex("[a-z0-9_-]+"))) { "Invalid subject ID" }
        val summary = getSubjectSummaries().firstOrNull { it.id == subjectId }
            ?: throw IllegalArgumentException("Unknown subject")
        val requestedIds = chapterIds ?: summary.chapterSummaries.map { it.id }.toSet()
        val chapters = summary.chapterSummaries
            .filter { it.id in requestedIds }
            .map { chapter -> parseChapter(JSONObject(readChapterJson(subjectId, chapter)), chapter) }

        return SubjectFullModel(
            id = summary.id,
            nameHindi = summary.nameHindi,
            nameEnglish = summary.nameEnglish,
            shortCode = summary.shortCode,
            totalMarksLabel = summary.totalMarksLabel,
            subtitleHindi = summary.subtitleHindi,
            units = summary.units,
            chapters = chapters
        )
    }

    private fun subjectMetadataJson(summary: SubjectSummaryModel) = JSONObject().apply {
        put("id", summary.id)
        put("nameHindi", summary.nameHindi)
        put("nameEnglish", summary.nameEnglish)
        put("shortCode", summary.shortCode)
        put("totalMarksLabel", summary.totalMarksLabel)
        put("subtitleHindi", summary.subtitleHindi)
        put("units", JSONArray().apply {
            summary.units.forEach { unit ->
                put(JSONObject().apply {
                    put("id", unit.id)
                    put("roman", unit.roman)
                    put("titleHindi", unit.titleHindi)
                    put("titleEnglish", unit.titleEnglish)
                    put("bsebWeightage", unit.bsebWeightage)
                    put("chapterIds", JSONArray(unit.chapterIds))
                })
            }
        })
    }

    private fun readChapterJson(subjectId: String, chapter: ChapterSummaryModel): String {
        val path = chapter.filePath.takeIf { it.matches(Regex("[a-z0-9_/-]+\\.json")) }
            ?: "$subjectId/ch${chapter.id.toString().padStart(2, '0')}.json"
        return try {
            readCachedAsset("chapter:$subjectId:${chapter.id}", "notes_data/$path")
        } catch (missing: FileNotFoundException) {
            if (subjectId != "physics") throw missing
            val aggregate = JSONObject(readAsset("notes_data/subject_physics.json"))
            val chapters = aggregate.optJSONArray("chapters")
                ?: throw IllegalStateException("Physics compatibility asset has no chapters", missing)
            for (i in 0 until chapters.length()) {
                val candidate = chapters.optJSONObject(i) ?: continue
                if (candidate.optInt("id", candidate.optInt("chapterNumber", -1)) == chapter.id) {
                    return candidate.toString()
                }
            }
            throw IllegalStateException("Physics chapter ${chapter.id} is missing from compatibility asset", missing)
        }
    }

    private fun readCachedAsset(key: String, assetPath: String): String =
        assetCache.get(key) ?: readAsset(assetPath).also { assetCache.put(key, it) }

    private fun readAsset(assetPath: String): String {
        context.assets.open(assetPath).use { stream ->
            BufferedReader(InputStreamReader(stream, Charsets.UTF_8)).use { reader ->
                return reader.readText()
            }
        }
    }

    private fun parseUnits(arr: JSONArray?): List<UnitModel> {
        if (arr == null) return emptyList()
        val list = mutableListOf<UnitModel>()
        for (i in 0 until arr.length()) {
            val u = arr.optJSONObject(i)
            val compact = arr.optJSONArray(i)
            if (u == null && (compact == null || compact.length() < 6)) continue
            val idsArr = u?.optJSONArray("chapterIds") ?: compact?.optJSONArray(5)
            val chIds = mutableListOf<Int>()
            if (idsArr != null) {
                for (j in 0 until idsArr.length()) {
                    chIds.add(idsArr.optInt(j))
                }
            }
            list.add(
                UnitModel(
                    id = u?.optString("id") ?: compact?.optString(0).orEmpty(),
                    roman = u?.optString("roman") ?: compact?.optString(1).orEmpty(),
                    titleHindi = u?.optString("titleHindi") ?: compact?.optString(2).orEmpty(),
                    titleEnglish = u?.optString("titleEnglish") ?: compact?.optString(3).orEmpty(),
                    bsebWeightage = u?.optString("bsebWeightage") ?: compact?.optString(4).orEmpty(),
                    chapterIds = chIds
                )
            )
        }
        return list
    }

    private fun parseChapterSummaries(arr: JSONArray?): List<ChapterSummaryModel> {
        if (arr == null) return emptyList()
        val list = mutableListOf<ChapterSummaryModel>()
        for (i in 0 until arr.length()) {
            val c = arr.optJSONObject(i) ?: continue
            list.add(
                ChapterSummaryModel(
                    id = c.optInt("id", c.optInt("i")),
                    unitId = c.optString("unitId", c.optString("u")),
                    unitLabel = c.optString("unitLabel", c.optString("l")),
                    titleHindi = c.optString("titleHindi", c.optString("h")),
                    titleEnglish = c.optString("titleEnglish", c.optString("e")),
                    bsebMarksRange = c.optString("bsebMarksRange", c.optString("m")),
                    filePath = c.optString("file", c.optString("f"))
                )
            )
        }
        return list
    }

    private fun parseChapter(c: JSONObject, summary: ChapterSummaryModel) = ChapterModel(
        id = c.optInt("id", c.optInt("chapterNumber", summary.id)).takeIf { it > 0 } ?: summary.id,
        unitId = c.nonBlankString("unitId").ifBlank { summary.unitId },
        unitLabel = c.nonBlankString("unitLabel").ifBlank { summary.unitLabel },
        titleHindi = c.nonBlankString("titleHindi")
            .ifBlank { c.nonBlankString("chapterTitle").substringBefore(" (").ifBlank { summary.titleHindi } },
        titleEnglish = c.nonBlankString("titleEnglish")
            .ifBlank { c.nonBlankString("chapterTitle").substringAfter("(", "").substringBeforeLast(")").ifBlank { summary.titleEnglish } },
        bsebMarksRange = c.nonBlankString("bsebMarksRange")
            .ifBlank { c.nonBlankString("boardMarks").ifBlank { summary.bsebMarksRange } },
        overview = c.nonBlankString("overview").ifBlank {
            c.optJSONArray("sections")?.optJSONObject(0)?.optJSONArray("theory")?.optString(0).orEmpty()
        },
        keyPointGroups = parseKeyPointGroups(c.optJSONArray("keyPointGroups"))
            .ifEmpty { parseLegacyKeyPointGroups(c.optJSONArray("sections")) },
        definitions = parseDefinitions(c.optJSONArray("definitions")),
        table = parseTable(c.optJSONObject("table"))
            ?: parseLegacyTables(c.optJSONArray("sections")).firstOrNull(),
        diagram = parseDiagram(c.optJSONObject("diagram")),
        importantFacts = (parseStringList(c.optJSONArray("importantFacts")) +
            parseLegacyNcertFacts(c.optJSONArray("sections"))).distinct(),
        mcqs = parseMcqs(c.optJSONArray("mcqs"))
            .ifEmpty { parseLegacyMcqs(c.optJSONObject("pyqs")?.optJSONArray("objective1Mark")) },
        shortQuestions = parseSubjectives(c.optJSONArray("shortQuestions"), 2)
            .ifEmpty { parseLegacySubjectives(c.optJSONObject("pyqs")?.optJSONArray("short2Mark"), 2) },
        longQuestions = parseSubjectives(c.optJSONArray("longQuestions"), 5)
            .ifEmpty { parseLegacySubjectives(c.optJSONObject("pyqs")?.optJSONArray("long5Mark"), 5) },
        fullNotesHtml = c.nonBlankString("fullNotesHtml")
            .ifBlank { buildLegacyNotesHtml(c.optJSONArray("sections")) }
    )

    private fun JSONObject.nonBlankString(key: String): String =
        optString(key).takeUnless { it == "null" }?.trim().orEmpty()

    private fun parseLegacyKeyPointGroups(arr: JSONArray?): List<KeyPointGroupModel> {
        if (arr == null) return emptyList()
        return buildList {
            for (i in 0 until arr.length()) {
                val section = arr.optJSONObject(i) ?: continue
                val points = parseStringList(section.optJSONArray("theory"))
                if (points.isNotEmpty()) {
                    add(KeyPointGroupModel(section.nonBlankString("heading"), points))
                }
            }
        }
    }

    private fun parseLegacyNcertFacts(arr: JSONArray?): List<String> {
        if (arr == null) return emptyList()
        return buildList {
            for (i in 0 until arr.length()) {
                addAll(parseStringList(arr.optJSONObject(i)?.optJSONArray("ncertFacts")))
            }
        }
    }

    private fun parseLegacyTables(arr: JSONArray?): List<ComparisonTableModel> {
        if (arr == null) return emptyList()
        return buildList {
            for (i in 0 until arr.length()) {
                val section = arr.optJSONObject(i) ?: continue
                val tables = section.optJSONArray("tables") ?: continue
                for (j in 0 until tables.length()) {
                    parseTable(tables.optJSONObject(j))?.let(::add)
                }
            }
        }
    }

    private fun parseDiagram(obj: JSONObject?): DiagramModel? {
        if (obj == null) return null
        val labels = mutableListOf<DiagramLabelModel>()
        val labelArray = obj.optJSONArray("labels")
        if (labelArray != null) {
            for (i in 0 until labelArray.length()) {
                val label = labelArray.optJSONObject(i) ?: continue
                labels.add(
                    DiagramLabelModel(
                        id = label.nonBlankString("id"),
                        label = label.nonBlankString("label"),
                        detail = label.nonBlankString("detail")
                    )
                )
            }
        }
        return DiagramModel(
            title = obj.nonBlankString("title"),
            subtitle = obj.nonBlankString("subtitle"),
            caption = obj.nonBlankString("caption"),
            svg = obj.nonBlankString("svg"),
            labels = labels
        )
    }

    private fun parseLegacyMcqs(arr: JSONArray?): List<McqModel> {
        if (arr == null) return emptyList()
        return buildList {
            for (i in 0 until arr.length()) {
                val item = arr.optJSONObject(i) ?: continue
                val options = parseStringList(item.optJSONArray("options"))
                val answer = item.nonBlankString("answer")
                val answerLetter = Regex("""^\(?([A-D])\)?""", RegexOption.IGNORE_CASE)
                    .find(answer)?.groupValues?.getOrNull(1)?.uppercase()
                val correctIndex = answerLetter?.singleOrNull()?.let { it - 'A' }
                    ?: options.indexOfFirst { it.equals(answer, ignoreCase = true) }
                add(
                    McqModel(
                        id = item.nonBlankString("id").ifBlank { "legacy-mcq-${i + 1}" },
                        year = item.nonBlankString("years"),
                        question = item.nonBlankString("q"),
                        variants = emptyList(),
                        options = options,
                        correctIndex = correctIndex.coerceAtLeast(0),
                        explanation = item.nonBlankString("explanation")
                    )
                )
            }
        }
    }

    private fun parseLegacySubjectives(arr: JSONArray?, defaultMarks: Int): List<SubjectiveModel> {
        if (arr == null) return emptyList()
        return buildList {
            for (i in 0 until arr.length()) {
                val item = arr.optJSONObject(i) ?: continue
                val answer = item.nonBlankString("answer")
                add(
                    SubjectiveModel(
                        id = item.nonBlankString("id").ifBlank { "legacy-${defaultMarks}m-${i + 1}" },
                        year = item.nonBlankString("years"),
                        marks = defaultMarks,
                        question = item.nonBlankString("q"),
                        variants = emptyList(),
                        answerPoints = answer.split(Regex("\\r?\\n")).map(String::trim).filter(String::isNotBlank)
                    )
                )
            }
        }
    }

    private fun buildLegacyNotesHtml(arr: JSONArray?): String {
        if (arr == null) return ""
        val html = StringBuilder()
        for (i in 0 until arr.length()) {
            val section = arr.optJSONObject(i) ?: continue
            section.nonBlankString("heading").takeIf(String::isNotBlank)?.let {
                html.append("<h2 class=\"sec-banner theory-block\">").append(escapeHtml(it)).append("</h2>")
            }
            parseStringList(section.optJSONArray("theory")).forEach {
                html.append("<p class=\"theory-block\">").append(escapeHtml(it)).append("</p>")
            }
            parseStringList(section.optJSONArray("ncertFacts")).forEach {
                html.append("<div class=\"box-ncert theory-block\">").append(escapeHtml(it)).append("</div>")
            }
            val tables = section.optJSONArray("tables")
            if (tables != null) {
                for (j in 0 until tables.length()) {
                    val table = tables.optJSONObject(j) ?: continue
                    html.append("<div class=\"table-wrapper-block\" data-pdf-table=\"true\">")
                    html.append("<div class=\"table-cap\">").append(escapeHtml(table.nonBlankString("title"))).append("</div>")
                    html.append("<table class=\"bio-table\"><thead><tr>")
                    parseStringList(table.optJSONArray("headers")).forEach {
                        html.append("<th>").append(escapeHtml(it)).append("</th>")
                    }
                    html.append("</tr></thead><tbody>")
                    val rows = table.optJSONArray("rows")
                    if (rows != null) {
                        for (rowIndex in 0 until rows.length()) {
                            html.append("<tr>")
                            parseStringList(rows.optJSONArray(rowIndex)).forEach {
                                html.append("<td>").append(escapeHtml(it)).append("</td>")
                            }
                            html.append("</tr>")
                        }
                    }
                    html.append("</tbody></table></div>")
                }
            }
            val diagrams = section.optJSONArray("diagrams")
            if (diagrams != null) {
                for (j in 0 until diagrams.length()) {
                    val diagram = diagrams.optJSONObject(j) ?: continue
                    html.append("<figure class=\"diagram-slot\">")
                    html.append(diagram.nonBlankString("svg"))
                    html.append("<figcaption class=\"diagram-caption\">")
                        .append(escapeHtml(diagram.nonBlankString("caption")))
                        .append("</figcaption></figure>")
                }
            }
            val callouts = section.optJSONArray("vviCallouts")
            if (callouts != null) {
                for (j in 0 until callouts.length()) {
                    val callout = callouts.optJSONObject(j) ?: continue
                    html.append("<div class=\"box-vvi vvi-box\"><strong>")
                        .append(escapeHtml(callout.nonBlankString("title")))
                        .append("</strong><p>")
                        .append(escapeHtml(callout.nonBlankString("content")))
                        .append("</p></div>")
                }
            }
        }
        return html.toString()
    }

    private fun escapeHtml(value: String): String = value
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace("\"", "&quot;")
        .replace("'", "&#39;")

    private fun parseKeyPointGroups(arr: JSONArray?): List<KeyPointGroupModel> {
        if (arr == null) return emptyList()
        val list = mutableListOf<KeyPointGroupModel>()
        for (i in 0 until arr.length()) {
            val g = arr.optJSONObject(i) ?: continue
            list.add(
                KeyPointGroupModel(
                    heading = g.optString("heading"),
                    points = parseStringList(g.optJSONArray("points"))
                )
            )
        }
        return list
    }

    private fun parseDefinitions(arr: JSONArray?): List<DefinitionModel> {
        if (arr == null) return emptyList()
        val list = mutableListOf<DefinitionModel>()
        for (i in 0 until arr.length()) {
            val d = arr.optJSONObject(i) ?: continue
            list.add(
                DefinitionModel(
                    term = d.optString("term"),
                    englishTerm = d.optString("englishTerm"),
                    definition = d.optString("definition")
                )
            )
        }
        return list
    }

    private fun parseTable(obj: JSONObject?): ComparisonTableModel? {
        if (obj == null) return null
        val rowsArr = obj.optJSONArray("rows")
        val rows = mutableListOf<List<String>>()
        if (rowsArr != null) {
            for (i in 0 until rowsArr.length()) {
                rows.add(parseStringList(rowsArr.optJSONArray(i)))
            }
        }
        return ComparisonTableModel(
            title = obj.optString("title"),
            headers = parseStringList(obj.optJSONArray("headers")),
            rows = rows
        )
    }

    private fun parseVariants(arr: JSONArray?): List<QuestionVariantModel> {
        if (arr == null) return emptyList()
        val list = mutableListOf<QuestionVariantModel>()
        for (i in 0 until arr.length()) {
            val v = arr.optJSONObject(i) ?: continue
            list.add(
                QuestionVariantModel(
                    question = v.optString("question"),
                    year = v.optString("year")
                )
            )
        }
        return list
    }

    private fun parseMcqs(arr: JSONArray?): List<McqModel> {
        if (arr == null) return emptyList()
        val list = mutableListOf<McqModel>()
        for (i in 0 until arr.length()) {
            val m = arr.optJSONObject(i) ?: continue
            list.add(
                McqModel(
                    id = m.optString("id"),
                    year = m.optString("year"),
                    question = m.optString("question"),
                    variants = parseVariants(m.optJSONArray("variants")),
                    options = parseStringList(m.optJSONArray("options")),
                    correctIndex = m.optInt("correctIndex", 0),
                    explanation = m.optString("explanation")
                )
            )
        }
        return list
    }

    private fun parseSubjectives(arr: JSONArray?, defaultMarks: Int): List<SubjectiveModel> {
        if (arr == null) return emptyList()
        val list = mutableListOf<SubjectiveModel>()
        for (i in 0 until arr.length()) {
            val s = arr.optJSONObject(i) ?: continue
            list.add(
                SubjectiveModel(
                    id = s.optString("id"),
                    year = s.optString("year"),
                    marks = s.optInt("marks", defaultMarks),
                    question = s.optString("question"),
                    variants = parseVariants(s.optJSONArray("variants")),
                    answerPoints = parseStringList(s.optJSONArray("answerPoints"))
                )
            )
        }
        return list
    }

    private fun parseStringList(arr: JSONArray?): List<String> {
        if (arr == null) return emptyList()
        val list = mutableListOf<String>()
        for (i in 0 until arr.length()) {
            list.add(arr.optString(i))
        }
        return list
    }
}
