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
            val liveTests = fetchCollection("${baseUrl()}/live_mega_tests", token, 20)

            val out = JSONObject().apply {
                put("users", JSONArray(users))
                put("crashReports", JSONArray(crashes))
                put("liveTests", JSONArray(liveTests))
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

            val summary = fetchDoc("${baseUrl()}/users/$cleanUid/vault_state/summary", token) ?: JSONObject()
            val tests = fetchCollection("${baseUrl()}/users/$cleanUid/test_history", token, 20)
            val chapters = fetchCollection("${baseUrl()}/users/$cleanUid/chapter_progress", token, 100)
            val bookmarks = fetchCollection("${baseUrl()}/users/$cleanUid/bookmarks", token, 40)

            val out = JSONObject().apply {
                put("uid", cleanUid)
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
            patchDoc("${baseUrl()}/users/$cleanUid?updateMask.fieldPaths=role", token, fields)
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
            patchDoc("${baseUrl()}/crash_reports/$cleanId?updateMask.fieldPaths=status", token, fields)
            Result.success(Unit)
        } catch (ex: Exception) {
            Log.e(TAG, "updateCrashStatus failed", ex)
            Result.failure(ex)
        }
    }

    suspend fun endLiveTest(context: Context, testId: String): Result<Unit> = withContext(Dispatchers.IO) {
        try {
            val (_, token) = requireAdminToken(context)
            val cleanId = testId.trim()
            if (cleanId.isBlank()) throw IllegalArgumentException("Invalid test ID")

            val fields = JSONObject()
                .put("status", "ended")
                .put("active", false)
                .put("endedAt", System.currentTimeMillis())
            patchDoc(
                "${baseUrl()}/live_mega_tests/$cleanId?updateMask.fieldPaths=status&updateMask.fieldPaths=active&updateMask.fieldPaths=endedAt",
                token,
                fields
            )
            Result.success(Unit)
        } catch (ex: Exception) {
            Log.e(TAG, "endLiveTest failed", ex)
            Result.failure(ex)
        }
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
