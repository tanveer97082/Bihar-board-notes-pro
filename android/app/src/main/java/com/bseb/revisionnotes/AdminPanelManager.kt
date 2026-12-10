package com.bseb.revisionnotes

import android.content.Context
import android.util.Log
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL

/**
 * Admin-only Firestore REST manager for the in-app Admin Panel.
 * Every operation strictly verifies GoogleSignInManager.isAdmin(context).
 */
object AdminPanelManager {

    private const val TAG = "AdminPanel"
    private const val PREF_QUESTION_OVERRIDES = "admin_question_overrides_v1"

    fun getLocalQuestionOverridesJson(context: Context): String {
        return AppPreferences.prefs(context).getString(PREF_QUESTION_OVERRIDES, "{}").orEmpty().ifBlank { "{}" }
    }

    private fun baseUrl(): String {
        val projectId = BuildConfig.FIREBASE_PROJECT_ID.trim()
        return "https://firestore.googleapis.com/v1/projects/$projectId/databases/(default)/documents"
    }

    private suspend fun requireAdminToken(context: Context): Pair<String, String> {
        if (!GoogleSignInManager.isAdmin(context)) {
            throw SecurityException("Admin access denied.")
        }
        val uid = GoogleSignInManager.currentUser(context)?.uid.orEmpty()
        val token = GoogleSignInManager.ensureFreshIdToken(context)
            ?: throw IllegalStateException("Auth token missing — please sign in again.")
        return uid to token
    }

    suspend fun fetchDashboardData(context: Context): Result<String> = withContext(Dispatchers.IO) {
        try {
            val (_, token) = requireAdminToken(context)
            val users = fetchCollection("${baseUrl()}/users", token, 50)
            val crashes = fetchCollection("${baseUrl()}/crash_reports", token, 30)
            val activeLiveEvent = fetchDoc("${baseUrl()}/community_config/active_live_event", token)
            val broadcastNotice = fetchDoc("${baseUrl()}/community_config/broadcast_notice", token)
            val overrides = fetchCollection("${baseUrl()}/question_overrides", token, 200)
            cacheOverridesLocally(context, overrides)
            val liveTests = mutableListOf<JSONObject>()
            if (activeLiveEvent != null && activeLiveEvent.length() > 0) {
                activeLiveEvent.put("_docId", "active_live_event")
                liveTests.add(activeLiveEvent)
            }

            val out = JSONObject().apply {
                put("users", JSONArray(users))
                put("crashReports", JSONArray(crashes))
                put("liveTests", JSONArray(liveTests))
                put("questionOverrides", JSONObject(getLocalQuestionOverridesJson(context)))
                put("activeLiveEvent", activeLiveEvent ?: JSONObject.NULL)
                put("broadcastNotice", broadcastNotice ?: JSONObject.NULL)
                put("fetchedAt", System.currentTimeMillis())
            }.toString()
            Result.success(out)
        } catch (ex: Exception) {
            Log.e(TAG, "fetchDashboardData failed", ex)
            Result.failure(ex)
        }
    }

    suspend fun inspectStudentVault(context: Context, targetUid: String): Result<String> = withContext(Dispatchers.IO) {
        try {
            val (_, token) = requireAdminToken(context)
            val cleanUid = targetUid.trim()
            if (cleanUid.isBlank()) throw IllegalArgumentException("Invalid student UID")

            val profile = fetchDoc("${baseUrl()}/users/$cleanUid", token) ?: JSONObject()
            val summary = fetchDoc("${baseUrl()}/users/$cleanUid/vault_state/summary", token) ?: JSONObject()
            val tests = fetchCollection("${baseUrl()}/users/$cleanUid/test_history", token, 20)
            val chapters = fetchCollection("${baseUrl()}/users/$cleanUid/chapter_progress", token, 100)
            val bookmarks = fetchCollection("${baseUrl()}/users/$cleanUid/bookmarks", token, 40)

            val out = JSONObject().apply {
                put("uid", cleanUid)
                put("profile", profile)
                put("summary", summary)
                put("testHistory", JSONArray(tests))
                put("completedChaptersCount", chapters.size)
                put("bookmarksCount", bookmarks.size)
            }.toString()
            Result.success(out)
        } catch (ex: Exception) {
            Log.e(TAG, "inspectStudentVault failed", ex)
            Result.failure(ex)
        }
    }

    suspend fun updateUserRole(context: Context, targetUid: String, newRole: String): Result<Unit> = withContext(Dispatchers.IO) {
        try {
            val (adminUid, token) = requireAdminToken(context)
            val cleanUid = targetUid.trim()
            val cleanRole = newRole.trim().lowercase()
            if (cleanUid.isBlank()) throw IllegalArgumentException("Invalid UID")
            if (cleanRole !in listOf("student", "topper", "mentor", "admin")) {
                throw IllegalArgumentException("Invalid role: $cleanRole")
            }
            if (cleanUid == adminUid && cleanRole != "admin") {
                throw IllegalStateException("Aap apna khud ka admin role nahi hata sakte.")
            }

            val fields = JSONObject().put("role", cleanRole)
            commitDoc("users/$cleanUid", token, fields, listOf("role", "updatedAt"))
            Result.success(Unit)
        } catch (ex: Exception) {
            Log.e(TAG, "updateUserRole failed", ex)
            Result.failure(ex)
        }
    }

    suspend fun updateCrashStatus(context: Context, reportId: String, status: String): Result<Unit> = withContext(Dispatchers.IO) {
        try {
            val (_, token) = requireAdminToken(context)
            val cleanId = reportId.trim()
            val cleanStatus = if (status == "resolved") "resolved" else "open"
            if (cleanId.isBlank()) throw IllegalArgumentException("Invalid report ID")

            val fields = JSONObject().put("status", cleanStatus)
            commitDoc("crash_reports/$cleanId", token, fields, listOf("status", "updatedAt"))
            Result.success(Unit)
        } catch (ex: Exception) {
            Log.e(TAG, "updateCrashStatus failed", ex)
            Result.failure(ex)
        }
    }

    suspend fun publishLiveTest(
        context: Context,
        title: String,
        subjectId: String,
        pattern: String,
        durationMinutes: Int
    ): Result<Unit> = withContext(Dispatchers.IO) {
        try {
            val (_, token) = requireAdminToken(context)
            val cleanTitle = title.trim().take(140).ifBlank { "BSEB 2027 Live Mega Test" }
            val cleanSub = subjectId.trim().lowercase().take(32).ifBlank { "biology" }
            val cleanPattern = pattern.trim().take(32).ifBlank { "70m" }
            val dur = durationMinutes.coerceIn(5, 195)
            val id = "live_${System.currentTimeMillis()}"
            val fields = JSONObject()
                .put("id", id)
                .put("title", cleanTitle)
                .put("subject_id", cleanSub)
                .put("pattern", cleanPattern)
                .put("duration_minutes", dur)
                .put("is_active", true)
            commitDoc(
                "community_config/active_live_event",
                token,
                fields,
                listOf("id", "title", "subject_id", "pattern", "duration_minutes", "is_active", "updatedAt")
            )
            FirebaseCommunityStore.publishLiveMegaTest(context, fields)
            Result.success(Unit)
        } catch (ex: Exception) {
            Log.e(TAG, "publishLiveTest failed", ex)
            Result.failure(ex)
        }
    }

    suspend fun endLiveTest(context: Context, @Suppress("UNUSED_PARAMETER") testId: String): Result<Unit> = withContext(Dispatchers.IO) {
        try {
            val (_, token) = requireAdminToken(context)
            val fields = JSONObject().put("is_active", false)
            commitDoc(
                "community_config/active_live_event",
                token,
                fields,
                listOf("is_active", "updatedAt")
            )
            FirebaseCommunityStore.closeActiveLiveMegaTest(context)
            Result.success(Unit)
        } catch (ex: Exception) {
            Log.e(TAG, "endLiveTest failed", ex)
            Result.failure(ex)
        }
    }

    suspend fun publishBroadcastNotice(
        context: Context,
        title: String,
        message: String,
        active: Boolean
    ): Result<Unit> = withContext(Dispatchers.IO) {
        try {
            val (_, token) = requireAdminToken(context)
            val cleanTitle = title.trim().take(140)
            val cleanMsg = message.trim().take(500)
            val id = "bc_${System.currentTimeMillis()}"
            val fields = JSONObject()
                .put("id", id)
                .put("title", cleanTitle)
                .put("message", cleanMsg)
                .put("is_active", active)
            commitDoc(
                "community_config/broadcast_notice",
                token,
                fields,
                listOf("id", "title", "message", "is_active", "updatedAt")
            )
            FirebaseCommunityStore.publishBroadcastNotice(context, cleanTitle, cleanMsg, active)
            Result.success(Unit)
        } catch (ex: Exception) {
            Log.e(TAG, "publishBroadcastNotice failed", ex)
            Result.failure(ex)
        }
    }

    suspend fun saveQuestionOverride(context: Context, payloadJson: String): Result<String> = withContext(Dispatchers.IO) {
        try {
            val (_, token) = requireAdminToken(context)
            val data = JSONObject(payloadJson)
            val subjectId = data.optString("subjectId").trim().lowercase()
            val questionId = data.optString("questionId").trim()
            if (subjectId.isBlank() || questionId.isBlank()) {
                throw IllegalArgumentException("subjectId aur questionId zaroori hain.")
            }
            val safeDocId = "${subjectId}__${questionId}".replace(Regex("[^a-zA-Z0-9_-]"), "_").take(100)
            val fields = JSONObject().apply {
                put("subjectId", subjectId)
                put("questionId", questionId)
                put("chapterId", data.optInt("chapterId", 1))
                put("question", data.optString("question"))
                put("optionsJson", data.optJSONArray("options")?.toString() ?: "[]")
                put("correctIndex", data.optInt("correctIndex", 0))
                put("explanation", data.optString("explanation"))
                put("isCustom", data.optBoolean("isCustom", false))
            }
            commitDoc(
                "question_overrides/$safeDocId",
                token,
                fields,
                listOf("subjectId", "questionId", "chapterId", "question", "optionsJson", "correctIndex", "explanation", "isCustom", "updatedAt")
            )
            val root = runCatching { JSONObject(getLocalQuestionOverridesJson(context)) }.getOrDefault(JSONObject())
            val subObj = root.optJSONObject(subjectId) ?: JSONObject()
            subObj.put(questionId, fields)
            root.put(subjectId, subObj)
            val rootStr = root.toString()
            AppPreferences.prefs(context).edit().putString(PREF_QUESTION_OVERRIDES, rootStr).apply()
            Result.success(rootStr)
        } catch (ex: Exception) {
            Log.e(TAG, "saveQuestionOverride failed", ex)
            Result.failure(ex)
        }
    }

    private fun cacheOverridesLocally(context: Context, overrides: List<JSONObject>) {
        val root = runCatching { JSONObject(getLocalQuestionOverridesJson(context)) }.getOrDefault(JSONObject())
        for (o in overrides) {
            val sid = o.optString("subjectId").trim().lowercase()
            val qid = o.optString("questionId").trim()
            if (sid.isBlank() || qid.isBlank()) continue
            val subObj = root.optJSONObject(sid) ?: JSONObject()
            subObj.put(qid, o)
            root.put(sid, subObj)
        }
        AppPreferences.prefs(context).edit().putString(PREF_QUESTION_OVERRIDES, root.toString()).apply()
    }

    private fun fetchDoc(urlStr: String, idToken: String): JSONObject? {
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            setRequestProperty("Authorization", "Bearer $idToken")
            connectTimeout = 10000
            readTimeout = 10000
        }
        val code = conn.responseCode
        if (code == 404) return null
        if (code !in 200..299) return null
        val text = conn.inputStream?.let { BufferedReader(InputStreamReader(it)).use { r -> r.readText() } }.orEmpty()
        val doc = JSONObject(text)
        return decodeFields(doc.optJSONObject("fields") ?: JSONObject())
    }

    private fun fetchCollection(urlStr: String, idToken: String, pageSize: Int): List<JSONObject> {
        val conn = (URL("$urlStr?pageSize=$pageSize").openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            setRequestProperty("Authorization", "Bearer $idToken")
            connectTimeout = 10000
            readTimeout = 10000
        }
        val code = conn.responseCode
        if (code !in 200..299) return emptyList()
        val text = conn.inputStream?.let { BufferedReader(InputStreamReader(it)).use { r -> r.readText() } }.orEmpty()
        val docs = JSONObject(text).optJSONArray("documents") ?: return emptyList()
        val out = ArrayList<JSONObject>(docs.length())
        for (i in 0 until docs.length()) {
            val doc = docs.optJSONObject(i) ?: continue
            val obj = decodeFields(doc.optJSONObject("fields") ?: JSONObject())
            val name = doc.optString("name")
            if (name.contains("/")) {
                obj.put("_docId", name.substringAfterLast("/"))
            }
            out.add(obj)
        }
        return out
    }

    private fun commitDoc(
        relDocPath: String,
        idToken: String,
        data: JSONObject,
        maskFields: List<String>
    ) {
        val projectId = BuildConfig.FIREBASE_PROJECT_ID.trim()
        val docName = "projects/$projectId/databases/(default)/documents/$relDocPath"
        val fields = JSONObject()
        val keys = data.keys()
        while (keys.hasNext()) {
            val k = keys.next()
            val v = data.opt(k) ?: continue
            val encoded = when (v) {
                is Boolean -> JSONObject().put("booleanValue", v)
                is Int, is Long -> JSONObject().put("integerValue", v.toString())
                is Double, is Float -> JSONObject().put("doubleValue", v.toString().toDouble())
                else -> JSONObject().put("stringValue", v.toString())
            }
            fields.put(k, encoded)
        }
        val updateWrite = JSONObject()
            .put("update", JSONObject().put("name", docName).put("fields", fields))
            .put("updateMask", JSONObject().put("fieldPaths", JSONArray(maskFields)))
            .put(
                "updateTransforms",
                JSONArray().put(
                    JSONObject()
                        .put("fieldPath", "updatedAt")
                        .put("setToServerValue", "REQUEST_TIME")
                )
            )
        val body = JSONObject().put("writes", JSONArray().put(updateWrite)).toString()
        val commitUrl = "https://firestore.googleapis.com/v1/projects/$projectId/databases/(default)/documents:commit"
        val conn = (URL(commitUrl).openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            setRequestProperty("Authorization", "Bearer $idToken")
            setRequestProperty("Content-Type", "application/json; charset=UTF-8")
            connectTimeout = 10000
            readTimeout = 10000
            doOutput = true
        }
        OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { it.write(body) }
        val code = conn.responseCode
        if (code !in 200..299) {
            val err = conn.errorStream?.let { BufferedReader(InputStreamReader(it)).use { r -> r.readText() } }.orEmpty()
            throw IllegalStateException("Firestore commit failed ($code): $err")
        }
    }

    private fun patchDoc(urlStr: String, idToken: String, data: JSONObject) {
        val fields = JSONObject()
        val keys = data.keys()
        while (keys.hasNext()) {
            val k = keys.next()
            val v = data.opt(k) ?: continue
            val encoded = when (v) {
                is Boolean -> JSONObject().put("booleanValue", v)
                is Int, is Long -> JSONObject().put("integerValue", v.toString())
                is Double, is Float -> JSONObject().put("doubleValue", v.toString().toDouble())
                else -> JSONObject().put("stringValue", v.toString())
            }
            fields.put(k, encoded)
        }
        val body = JSONObject().put("fields", fields).toString()
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            requestMethod = "PATCH"
            setRequestProperty("Authorization", "Bearer $idToken")
            setRequestProperty("Content-Type", "application/json; charset=UTF-8")
            connectTimeout = 10000
            readTimeout = 10000
            doOutput = true
        }
        OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { it.write(body) }
        val code = conn.responseCode
        if (code !in 200..299) {
            val err = conn.errorStream?.let { BufferedReader(InputStreamReader(it)).use { r -> r.readText() } }.orEmpty()
            throw IllegalStateException("Firestore update failed ($code): $err")
        }
    }

    private fun decodeFields(fields: JSONObject): JSONObject {
        val out = JSONObject()
        val keys = fields.keys()
        while (keys.hasNext()) {
            val k = keys.next()
            val vObj = fields.optJSONObject(k) ?: continue
            when {
                vObj.has("stringValue") -> out.put(k, vObj.optString("stringValue"))
                vObj.has("integerValue") -> out.put(k, vObj.optString("integerValue").toLongOrNull() ?: 0L)
                vObj.has("doubleValue") -> out.put(k, vObj.optDouble("doubleValue", 0.0))
                vObj.has("booleanValue") -> out.put(k, vObj.optBoolean("booleanValue", false))
                vObj.has("timestampValue") -> out.put(k, vObj.optString("timestampValue"))
            }
        }
        return out
    }
}
