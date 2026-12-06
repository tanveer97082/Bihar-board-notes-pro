package com.bseb.revisionnotes

enum class ExportScope {
    SINGLE,
    UNIT,
    BOOK
}

enum class InkMode(val cssClass: String) {
    FULL_COLOR(""),
    ECO_COLOR("eco-color-mode"),
    PURE_BW("bw-mode")
}

data class PrintOptimizerState(
    val fontSizePx: Float = 12.0f,
    val lineHeight: Float = 1.45f,
    val marginMm: Int = 8,
    val isTwoColumn: Boolean = false,
    val inkMode: InkMode = InkMode.FULL_COLOR,
    val hideAnswers: Boolean = false,
    val includeDiagrams: Boolean = true,
    val includeTables: Boolean = true,
    val realPhysicalScale: Boolean = false
)

data class PrintEstimate(
    val pages: Int,
    val duplexSheets: Int,
    val bwCostInr: Int,
    val colorCostInr: Int
)

data class UnitModel(
    val id: String,
    val roman: String,
    val titleHindi: String,
    val titleEnglish: String,
    val bsebWeightage: String,
    val chapterIds: List<Int>
)

data class KeyPointGroupModel(
    val heading: String,
    val points: List<String>
)

data class DefinitionModel(
    val term: String,
    val englishTerm: String,
    val definition: String
)

data class ComparisonTableModel(
    val title: String,
    val headers: List<String>,
    val rows: List<List<String>>
)

data class QuestionVariantModel(
    val question: String,
    val year: String
)

data class McqModel(
    val id: String,
    val year: String,
    val question: String,
    val variants: List<QuestionVariantModel>,
    val options: List<String>,
    val correctIndex: Int,
    val explanation: String
)

data class SubjectiveModel(
    val id: String,
    val year: String,
    val marks: Int,
    val question: String,
    val variants: List<QuestionVariantModel>,
    val answerPoints: List<String>
)

data class ChapterModel(
    val id: Int,
    val unitId: String,
    val unitLabel: String,
    val titleHindi: String,
    val titleEnglish: String,
    val bsebMarksRange: String,
    val overview: String,
    val keyPointGroups: List<KeyPointGroupModel>,
    val definitions: List<DefinitionModel>,
    val table: ComparisonTableModel?,
    val importantFacts: List<String>,
    val mcqs: List<McqModel>,
    val shortQuestions: List<SubjectiveModel>,
    val longQuestions: List<SubjectiveModel>,
    val fullNotesHtml: String
)

data class SubjectSummaryModel(
    val id: String,
    val nameHindi: String,
    val nameEnglish: String,
    val shortCode: String,
    val totalMarksLabel: String,
    val subtitleHindi: String,
    val units: List<UnitModel>
)

data class SubjectFullModel(
    val id: String,
    val nameHindi: String,
    val nameEnglish: String,
    val shortCode: String,
    val totalMarksLabel: String,
    val subtitleHindi: String,
    val units: List<UnitModel>,
    val chapters: List<ChapterModel>
)
