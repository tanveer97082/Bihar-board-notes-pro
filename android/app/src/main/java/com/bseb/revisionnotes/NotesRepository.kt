package com.bseb.revisionnotes

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader

/**
 * 100% Offline native Kotlin repository loading all 6 Bihar Board Class 12 subjects
 * (Biology, Physics, Chemistry, Mathematics, English, Urdu) plus Official BSEB
 * 2018-2026 Model Papers from bundled Android assets using zero third-party JSON dependencies.
 */
class NotesRepository(private val context: Context) {

    private val subjectJsonCache = mutableMapOf<String, String>()
    private val chapterCache = mutableMapOf<String, MutableMap<Int, ChapterModel>>()
    private var indexCache: List<SubjectSummaryModel>? = null
    private var rawSubjectsIndexJson: String? = null
    private var rawModelPapersJson: String? = null
    private var rawPracticeBankJson: String? = null

    @Synchronized
    fun getSubjectsIndexRawJson(): String {
        rawSubjectsIndexJson?.let { return it }
        val text = readAsset("notes_data/subjects_index.json")
        rawSubjectsIndexJson = text
        return text
    }

    @Synchronized
    fun getModelPapersRawJson(): String {
        rawModelPapersJson?.let { return it }
        val text = readAsset("notes_data/model_papers.json")
        rawModelPapersJson = text
        return text
    }

    @Synchronized
    fun getPracticeBankRawJson(): String {
        rawPracticeBankJson?.let { return it }
        val text = readAsset("notes_data/practice_extra_bank.json")
        rawPracticeBankJson = text
        return text
    }

    @Synchronized
    fun getSubjectRawJson(subjectId: String): String {
        require(subjectId.matches(Regex("[a-z0-9_-]+"))) { "Invalid subject ID" }
        return subjectJsonCache.getOrPut(subjectId) {
            readAsset("notes_data/subject_${subjectId}.json")
        }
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
                    id = obj.optString("id"),
                    nameHindi = obj.optString("nameHindi"),
                    nameEnglish = obj.optString("nameEnglish"),
                    shortCode = obj.optString("shortCode"),
                    totalMarksLabel = obj.optString("totalMarksLabel"),
                    subtitleHindi = obj.optString("subtitleHindi"),
                    units = parseUnits(obj.optJSONArray("units")),
                    chapterSummaries = parseChapterSummaries(obj.optJSONArray("chapterSummaries"))
                )
            )
        }
        indexCache = result
        return result
    }

    @Synchronized
    fun getSubjectFull(subjectId: String, chapterIds: Set<Int>? = null): SubjectFullModel {
        require(subjectId.matches(Regex("[a-z0-9_-]+"))) { "Invalid subject ID" }
        val jsonText = getSubjectRawJson(subjectId)
        val obj = JSONObject(jsonText)
        val chapters = parseChapters(obj.optJSONArray("chapters"), chapterIds)
        val subjectChapters = chapterCache.getOrPut(subjectId) { mutableMapOf() }
        chapters.forEach { subjectChapters[it.id] = it }
        val requestedChapters = chapterIds?.mapNotNull(subjectChapters::get) ?: chapters

        return SubjectFullModel(
            id = obj.optString("id"),
            nameHindi = obj.optString("nameHindi"),
            nameEnglish = obj.optString("nameEnglish"),
            shortCode = obj.optString("shortCode"),
            totalMarksLabel = obj.optString("totalMarksLabel"),
            subtitleHindi = obj.optString("subtitleHindi"),
            units = parseUnits(obj.optJSONArray("units")),
            chapters = requestedChapters
        )
    }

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
            val u = arr.optJSONObject(i) ?: continue
            val idsArr = u.optJSONArray("chapterIds")
            val chIds = mutableListOf<Int>()
            if (idsArr != null) {
                for (j in 0 until idsArr.length()) {
                    chIds.add(idsArr.optInt(j))
                }
            }
            list.add(
                UnitModel(
                    id = u.optString("id"),
                    roman = u.optString("roman"),
                    titleHindi = u.optString("titleHindi"),
                    titleEnglish = u.optString("titleEnglish"),
                    bsebWeightage = u.optString("bsebWeightage"),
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
                    id = c.optInt("id"),
                    unitId = c.optString("unitId"),
                    unitLabel = c.optString("unitLabel"),
                    titleHindi = c.optString("titleHindi"),
                    titleEnglish = c.optString("titleEnglish"),
                    bsebMarksRange = c.optString("bsebMarksRange")
                )
            )
        }
        return list
    }

    private fun parseChapters(arr: JSONArray?, chapterIds: Set<Int>? = null): List<ChapterModel> {
        if (arr == null) return emptyList()
        val list = mutableListOf<ChapterModel>()
        for (i in 0 until arr.length()) {
            val c = arr.optJSONObject(i) ?: continue
            val id = c.optInt("id")
            if (chapterIds != null && id !in chapterIds) continue
            list.add(
                ChapterModel(
                    id = id,
                    unitId = c.optString("unitId"),
                    unitLabel = c.optString("unitLabel"),
                    titleHindi = c.optString("titleHindi"),
                    titleEnglish = c.optString("titleEnglish"),
                    bsebMarksRange = c.optString("bsebMarksRange"),
                    overview = c.optString("overview"),
                    keyPointGroups = parseKeyPointGroups(c.optJSONArray("keyPointGroups")),
                    definitions = parseDefinitions(c.optJSONArray("definitions")),
                    table = parseTable(c.optJSONObject("table")),
                    importantFacts = parseStringList(c.optJSONArray("importantFacts")),
                    mcqs = parseMcqs(c.optJSONArray("mcqs")),
                    shortQuestions = parseSubjectives(c.optJSONArray("shortQuestions"), 2),
                    longQuestions = parseSubjectives(c.optJSONArray("longQuestions"), 5),
                    fullNotesHtml = c.optString("fullNotesHtml", "")
                )
            )
        }
        return list
    }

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
