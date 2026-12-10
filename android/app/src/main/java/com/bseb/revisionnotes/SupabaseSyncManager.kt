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
import java.net.URLEncoder
import java.security.MessageDigest
import java.security.SecureRandom
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

/**
 * Zero-Login Student Identity, Offline-Queued Global Leaderboard, and Master Owner
 * Live-Test / Moderation controller backed by Supabase PostgREST with graceful offline fallback.
 */
object SupabaseSyncManager {

    private const val TAG = "SupabaseSyncManager"
    private const val MAX_RESPONSE_CHARS = 1_500_000
    private const val MAX_QUEUE_SIZE = 80

    fun isConfigured(context: Context): Boolean {
        val url = resolveSupabaseUrl(context)
        val key = resolveSupabaseAnonKey(context)
        return isValidSupabaseHttpsUrl(url) && key.length >= 20
    }

    fun normalizeSupabaseBaseUrl(rawUrl: String): String {
        return rawUrl.trim().trimEnd('/').removeSuffix("/rest/v1").trimEnd('/')
    }

    fun resolveSupabaseUrl(context: Context): String {
        val buildUrl = normalizeSupabaseBaseUrl(BuildConfig.SUPABASE_URL)
        if (isValidSupabaseHttpsUrl(buildUrl)) return buildUrl
        val override = normalizeSupabaseBaseUrl(AppPreferences.getSupabaseUrlOverride(context))
        return if (isValidSupabaseHttpsUrl(override)) override else ""
    }

    fun resolveSupabaseAnonKey(context: Context): String {
        val buildKey = BuildConfig.SUPABASE_ANON_KEY.trim()
        if (buildKey.isNotEmpty()) return buildKey
        return AppPreferences.getSupabaseAnonKeyOverride(context).trim()
    }

    fun isValidSupabaseHttpsUrl(rawUrl: String): Boolean {
        if (rawUrl.isBlank()) return false
        return try {
            val u = URL(rawUrl)
            u.protocol.equals("https", ignoreCase = true) && u.host.isNotBlank()
        } catch (_: Exception) {
            false
        }
    }

    fun hasOwnerPinConfigured(context: Context): Boolean {
        return BuildConfig.MASTER_OWNER_PIN_HASH.trim().matches(Regex("^[0-9a-fA-F]{64}$")) ||
            AppPreferences.getOwnerPinHash(context).matches(Regex("^[0-9a-fA-F]{64}$"))
    }

    fun setLocalOwnerPin(context: Context, pin: String) {
        val bytes = ByteArray(16)
        SecureRandom().nextBytes(bytes)
        val salt = bytes.joinToString("") { "%02x".format(it) }
        val hash = sha256Hex("$salt:${pin.trim()}")
        AppPreferences.setOwnerPinCredentials(context, salt, hash)
    }

    fun verifyOwnerPin(context: Context, candidatePin: String): Boolean {
        val clean = candidatePin.trim()
        if (clean.length < 4) return false
        val buildHash = BuildConfig.MASTER_OWNER_PIN_HASH.trim().lowercase(Locale.US)
        if (buildHash.matches(Regex("^[0-9a-f]{64}$"))) {
            return constantTimeEquals(sha256Hex(clean), buildHash)
        }
        val localSalt = AppPreferences.getOwnerPinSalt(context)
        val localHash = AppPreferences.getOwnerPinHash(context).lowercase(Locale.US)
        if (localSalt.isBlank() || !localHash.matches(Regex("^[0-9a-f]{64}$"))) return false
        return constantTimeEquals(sha256Hex("$localSalt:$clean"), localHash)
    }

    fun getStudentIdentityJson(context: Context): String {
        val uuid = AppPreferences.getOrCreateDeviceUuid(context)
        val name = AppPreferences.getStudentName(context).ifBlank { "Student" }
        val district = AppPreferences.getStudentDistrict(context)
        return JSONObject().apply {
            put("deviceUuid", uuid)
            put("studentName", name)
            put("district", district)
            put("supabaseConfigured", isConfigured(context))
        }.toString()
    }

    suspend fun submitOrQueueTestResult(context: Context, payloadJson: String): JSONObject = withContext(Dispatchers.IO) {
        val appCtx = context.applicationContext
        val input = runCatching { JSONObject(payloadJson) }.getOrDefault(JSONObject())
        val uuid = AppPreferences.getOrCreateDeviceUuid(appCtx)
        val studentName = input.optString("studentName", AppPreferences.getStudentName(appCtx))
            .trim().take(36).ifBlank { "Student" }
        val district = input.optString("district", AppPreferences.getStudentDistrict(appCtx))
            .trim().take(48).ifBlank { "Patna" }
        val subjectId = input.optString("subjectId", "biology").trim().take(32)
        val eventId = input.optString("eventId", "").trim().take(64)
        val modeTag = input.optString("modeTag", "practice").trim().take(32)
        val score = input.optDouble("score", 0.0).coerceAtLeast(0.0)
        val maxMarks = input.optDouble("maxMarks", 70.0).coerceAtLeast(1.0)
        val accuracyPct = input.optInt("accuracyPct", ((score * 100.0) / maxMarks).toInt()).coerceIn(0, 100)
        val durationSec = input.optInt("durationSec", 0).coerceAtLeast(0)
        val createdAt = isoUtcNow()

        val entry = JSONObject().apply {
            put("id", "loc_${System.currentTimeMillis()}_${(1000..9999).random()}")
            put("device_uuid", uuid)
            put("student_name", studentName)
            put("district", district)
            put("subject_id", subjectId)
            put("event_id", eventId.ifBlank { JSONObject.NULL })
            put("mode_tag", modeTag)
            put("score", score)
            put("max_marks", maxMarks)
            put("accuracy_pct", accuracyPct)
            put("duration_sec", durationSec)
            put("created_at", createdAt)
        }

        enqueueLeaderboardEntry(appCtx, entry)
        appendToCachedLeaderboard(appCtx, entry)

        val flushRes = flushPendingQueue(appCtx)
        JSONObject().apply {
            put("queuedCount", flushRes.optInt("remaining", 0))
            put("synced", flushRes.optInt("synced", 0) > 0)
            put("offlineSaved", true)
        }
    }

    @Synchronized
    private fun enqueueLeaderboardEntry(context: Context, entry: JSONObject) {
        val arr = runCatching { JSONArray(AppPreferences.getPendingLeaderboardQueueJson(context)) }.getOrDefault(JSONArray())
        val next = JSONArray()
        val startIdx = (arr.length() - (MAX_QUEUE_SIZE - 1)).coerceAtLeast(0)
        for (i in startIdx until arr.length()) {
            arr.optJSONObject(i)?.let { next.put(it) }
        }
        next.put(entry)
        AppPreferences.savePendingLeaderboardQueueJson(context, next.toString())
    }

    private fun appendToCachedLeaderboard(context: Context, entry: JSONObject) {
        val arr = runCatching { JSONArray(AppPreferences.getCachedLeaderboardJson(context)) }.getOrDefault(JSONArray())
        val next = JSONArray()
        next.put(entry)
        for (i in 0 until minOf(arr.length(), 149)) {
            arr.optJSONObject(i)?.let { next.put(it) }
        }
        AppPreferences.saveCachedLeaderboardJson(context, next.toString())
    }

    suspend fun flushPendingQueue(context: Context): JSONObject = withContext(Dispatchers.IO) {
        val appCtx = context.applicationContext
        val arr = runCatching { JSONArray(AppPreferences.getPendingLeaderboardQueueJson(appCtx)) }.getOrDefault(JSONArray())
        if (arr.length() == 0 || !isConfigured(appCtx)) {
            return@withContext JSONObject().apply {
                put("synced", 0)
                put("remaining", arr.length())
            }
        }

        val remaining = JSONArray()
        var synced = 0
        for (i in 0 until arr.length()) {
            val item = arr.optJSONObject(i) ?: continue
            val bodyObj = JSONObject(item.toString()).apply { remove("id") }
            val ok = runCatching {
                supabaseRequest(
                    context = appCtx,
                    method = "POST",
                    pathAndQuery = "/rest/v1/leaderboard_entries",
                    jsonBody = bodyObj.toString(),
                    extraHeaders = mapOf("Prefer" to "return=minimal")
                )
                true
            }.getOrDefault(false)
            if (ok) synced++ else remaining.put(item)
        }
        AppPreferences.savePendingLeaderboardQueueJson(appCtx, remaining.toString())
        JSONObject().apply {
            put("synced", synced)
            put("remaining", remaining.length())
        }
    }

    suspend fun fetchLeaderboard(
        context: Context,
        scope: String = "all",
        districtFilter: String = "",
        eventId: String = ""
    ): JSONObject = withContext(Dispatchers.IO) {
        val appCtx = context.applicationContext
        val myUuid = AppPreferences.getOrCreateDeviceUuid(appCtx)
        val pendingCount = runCatching {
            JSONArray(AppPreferences.getPendingLeaderboardQueueJson(appCtx)).length()
        }.getOrDefault(0)

        var sourceMode = "offline_cache"
        var rawRows = runCatching {
            JSONArray(AppPreferences.getCachedLeaderboardJson(appCtx))
        }.getOrDefault(JSONArray())

        if (isConfigured(appCtx)) {
            runCatching {
                flushPendingQueue(appCtx)
                val queryParts = mutableListOf(
                    "select=id,device_uuid,student_name,district,subject_id,event_id,mode_tag,score,max_marks,accuracy_pct,duration_sec,created_at",
                    "order=score.desc,accuracy_pct.desc,duration_sec.asc",
                    "limit=250"
                )
                if (districtFilter.isNotBlank() && !districtFilter.equals("all", ignoreCase = true)) {
                    queryParts.add("district=eq.${urlEncode(districtFilter)}")
                }
                if (scope == "mega" && eventId.isNotBlank()) {
                    queryParts.add("event_id=eq.${urlEncode(eventId)}")
                } else if (scope == "mega") {
                    queryParts.add("mode_tag=eq.mega")
                } else if (scope == "weekly") {
                    val weekAgo = isoUtcOffsetDays(-7)
                    queryParts.add("created_at=gte.${urlEncode(weekAgo)}")
                }
                val resp = supabaseRequest(
                    context = appCtx,
                    method = "GET",
                    pathAndQuery = "/rest/v1/leaderboard_entries?${queryParts.joinToString("&")}"
                )
                val parsed = JSONArray(resp)
                AppPreferences.saveCachedLeaderboardJson(appCtx, parsed.toString())
                rawRows = parsed
                sourceMode = "supabase_live"
            }.onFailure {
                Log.w(TAG, "Falling back to cached leaderboard", it)
            }
        }

        val filtered = ArrayList<JSONObject>()
        val weekCutoff = isoUtcOffsetDays(-7)
        for (i in 0 until rawRows.length()) {
            val row = rawRows.optJSONObject(i) ?: continue
            val rowDist = row.optString("district", "")
            val rowMode = row.optString("mode_tag", "")
            val rowEvent = row.optString("event_id", "")
            val rowCreated = row.optString("created_at", "")
            if (districtFilter.isNotBlank() && !districtFilter.equals("all", ignoreCase = true) &&
                !rowDist.equals(districtFilter, ignoreCase = true)
            ) {
                continue
            }
            if (scope == "mega") {
                if (eventId.isNotBlank() && rowEvent != eventId) continue
                if (eventId.isBlank() && rowMode != "mega") continue
            } else if (scope == "weekly" && rowCreated.isNotBlank() && rowCreated < weekCutoff) {
                continue
            }
            filtered.add(row)
        }

        val finalRows: List<JSONObject> = if (scope == "mega") {
            filtered.sortedWith(
                compareByDescending<JSONObject> { it.optDouble("score", 0.0) }
                    .thenByDescending { it.optInt("accuracy_pct", 0) }
                    .thenBy { it.optInt("duration_sec", Int.MAX_VALUE) }
            )
        } else {
            val bestByDevice = LinkedHashMap<String, JSONObject>()
            filtered.forEach { row ->
                val uuid = row.optString("device_uuid", "").ifBlank { row.optString("id", "") }
                val mode = row.optString("mode_tag", "")
                val isXp = mode.startsWith("xp:")
                val xpVal = if (isXp) {
                    row.optDouble("score", 0.0)
                } else {
                    val rawSc = row.optDouble("score", 0.0)
                    val acc = row.optInt("accuracy_pct", 0)
                    minOf(500.0, kotlin.math.round(rawSc * 2.5 + acc * 1.2))
                }
                val candidate = JSONObject(row.toString()).apply {
                    put("composite_xp", xpVal)
                    put("is_composite_xp", isXp)
                }
                val existing = bestByDevice[uuid]
                if (existing == null) {
                    bestByDevice[uuid] = candidate
                } else {
                    val prevIsXp = existing.optBoolean("is_composite_xp", false)
                    val prevXp = existing.optDouble("composite_xp", 0.0)
                    if ((isXp && !prevIsXp) || (isXp == prevIsXp && xpVal > prevXp)) {
                        bestByDevice[uuid] = candidate
                    }
                }
            }
            bestByDevice.values.sortedWith(
                compareByDescending<JSONObject> { it.optDouble("composite_xp", it.optDouble("score", 0.0)) }
                    .thenByDescending { it.optInt("accuracy_pct", 0) }
                    .thenByDescending { it.optInt("duration_sec", 0) }
            )
        }

        var myRank = -1
        var myEntry: JSONObject? = null
        val rankedArr = JSONArray()
        finalRows.forEachIndexed { idx, row ->
            val rank = idx + 1
            val copy = JSONObject(row.toString())
            copy.put("rank", rank)
            val isMe = copy.optString("device_uuid") == myUuid
            copy.put("isMe", isMe)
            if (isMe && myRank == -1) {
                myRank = rank
                myEntry = copy
            }
            if (idx < 100) rankedArr.put(copy)
        }

        JSONObject().apply {
            put("source", sourceMode)
            put("supabaseConfigured", isConfigured(appCtx))
            put("pendingQueueCount", pendingCount)
            put("entries", rankedArr)
            put("myRank", myRank)
            put("myEntry", myEntry ?: JSONObject.NULL)
            put("myDeviceUuid", myUuid)
            put("myName", AppPreferences.getStudentName(appCtx).ifBlank { "Student" })
            put("myDistrict", AppPreferences.getStudentDistrict(appCtx))
        }
    }

    suspend fun fetchLiveCommunityState(context: Context): JSONObject = withContext(Dispatchers.IO) {
        val appCtx = context.applicationContext
        var liveEvent = runCatching { JSONObject(AppPreferences.getCachedLiveEventJson(appCtx)) }.getOrDefault(JSONObject())
        var modularTests = runCatching { JSONArray(AppPreferences.getCachedModularTestsJson(appCtx)) }.getOrDefault(JSONArray())
        var broadcast = runCatching { JSONObject(AppPreferences.getCachedBroadcastNoticeJson(appCtx)) }.getOrDefault(JSONObject())
        var source = "offline_cache"

        if (isConfigured(appCtx)) {
            var anySuccess = false
            runCatching {
                val evResp = supabaseRequest(
                    appCtx,
                    "GET",
                    "/rest/v1/active_live_event?select=*&is_active=eq.true&order=updated_at.desc&limit=1"
                )
                val evArr = JSONArray(evResp)
                liveEvent = evArr.optJSONObject(0) ?: JSONObject()
                AppPreferences.saveCachedLiveEventJson(appCtx, liveEvent.toString())
                anySuccess = true
            }.onFailure {
                Log.w(TAG, "Using cached active_live_event", it)
            }

            runCatching {
                val modResp = supabaseRequest(
                    appCtx,
                    "GET",
                    "/rest/v1/scheduled_modular_tests?select=*&is_active=eq.true&order=created_at.desc&limit=25"
                )
                modularTests = JSONArray(modResp)
                AppPreferences.saveCachedModularTestsJson(appCtx, modularTests.toString())
                anySuccess = true
            }.onFailure {
                Log.w(TAG, "Using cached scheduled_modular_tests", it)
            }

            runCatching {
                val bcResp = supabaseRequest(
                    appCtx,
                    "GET",
                    "/rest/v1/broadcast_notices?select=*&is_active=eq.true&order=created_at.desc&limit=1"
                )
                val bcArr = JSONArray(bcResp)
                broadcast = bcArr.optJSONObject(0) ?: JSONObject()
                AppPreferences.saveCachedBroadcastNoticeJson(appCtx, broadcast.toString())
                anySuccess = true
            }.onFailure {
                Log.w(TAG, "Using cached broadcast_notices", it)
            }

            if (anySuccess) source = "supabase_live"
        }

        JSONObject().apply {
            put("source", source)
            put("supabaseConfigured", isConfigured(appCtx))
            put("activeLiveEvent", liveEvent)
            put("modularTests", modularTests)
            put("broadcastNotice", broadcast)
        }
    }

    suspend fun publishLiveMegaTest(context: Context, eventObj: JSONObject): Result<JSONObject> = withContext(Dispatchers.IO) {
        runCatching {
            val appCtx = context.applicationContext
            val nowIso = isoUtcNow()
            val payload = JSONObject(eventObj.toString()).apply {
                if (optString("id").isBlank()) put("id", "mega_${System.currentTimeMillis()}")
                put("is_active", true)
                put("updated_at", nowIso)
            }
            AppPreferences.saveCachedLiveEventJson(appCtx, payload.toString())
            if (isConfigured(appCtx)) {
                supabaseRequest(
                    appCtx,
                    "PATCH",
                    "/rest/v1/active_live_event?is_active=eq.true",
                    JSONObject().put("is_active", false).toString(),
                    mapOf("Prefer" to "return=minimal")
                )
                supabaseRequest(
                    appCtx,
                    "POST",
                    "/rest/v1/active_live_event",
                    payload.toString(),
                    mapOf("Prefer" to "return=minimal")
                )
            }
            payload
        }
    }

    suspend fun closeActiveLiveMegaTest(context: Context): Result<Unit> = withContext(Dispatchers.IO) {
        runCatching {
            val appCtx = context.applicationContext
            AppPreferences.saveCachedLiveEventJson(appCtx, "{}")
            if (isConfigured(appCtx)) {
                supabaseRequest(
                    appCtx,
                    "PATCH",
                    "/rest/v1/active_live_event?is_active=eq.true",
                    JSONObject().put("is_active", false).toString(),
                    mapOf("Prefer" to "return=minimal")
                )
            }
        }
    }

    suspend fun publishModularTest(context: Context, testObj: JSONObject): Result<JSONObject> = withContext(Dispatchers.IO) {
        runCatching {
            val appCtx = context.applicationContext
            val payload = JSONObject(testObj.toString()).apply {
                if (optString("id").isBlank()) put("id", "mod_${System.currentTimeMillis()}")
                put("is_active", true)
                put("created_at", isoUtcNow())
            }
            val arr = runCatching { JSONArray(AppPreferences.getCachedModularTestsJson(appCtx)) }.getOrDefault(JSONArray())
            val next = JSONArray().apply { put(payload) }
            for (i in 0 until arr.length()) arr.optJSONObject(i)?.let { next.put(it) }
            AppPreferences.saveCachedModularTestsJson(appCtx, next.toString())
            if (isConfigured(appCtx)) {
                supabaseRequest(
                    appCtx,
                    "POST",
                    "/rest/v1/scheduled_modular_tests",
                    payload.toString(),
                    mapOf("Prefer" to "return=minimal")
                )
            }
            payload
        }
    }

    suspend fun closeModularTest(context: Context, testId: String): Result<Unit> = withContext(Dispatchers.IO) {
        runCatching {
            val appCtx = context.applicationContext
            val arr = runCatching { JSONArray(AppPreferences.getCachedModularTestsJson(appCtx)) }.getOrDefault(JSONArray())
            val next = JSONArray()
            for (i in 0 until arr.length()) {
                val item = arr.optJSONObject(i) ?: continue
                if (item.optString("id") != testId) next.put(item)
            }
            AppPreferences.saveCachedModularTestsJson(appCtx, next.toString())
            if (isConfigured(appCtx) && testId.isNotBlank()) {
                supabaseRequest(
                    appCtx,
                    "PATCH",
                    "/rest/v1/scheduled_modular_tests?id=eq.${urlEncode(testId)}",
                    JSONObject().put("is_active", false).toString(),
                    mapOf("Prefer" to "return=minimal")
                )
            }
        }
    }

    suspend fun deleteLeaderboardEntry(context: Context, entryId: String): Result<Unit> = withContext(Dispatchers.IO) {
        runCatching {
            val appCtx = context.applicationContext
            val arr = runCatching { JSONArray(AppPreferences.getCachedLeaderboardJson(appCtx)) }.getOrDefault(JSONArray())
            val next = JSONArray()
            for (i in 0 until arr.length()) {
                val item = arr.optJSONObject(i) ?: continue
                if (item.optString("id") != entryId) next.put(item)
            }
            AppPreferences.saveCachedLeaderboardJson(appCtx, next.toString())
            if (isConfigured(appCtx) && entryId.isNotBlank() && !entryId.startsWith("loc_")) {
                supabaseRequest(
                    appCtx,
                    "DELETE",
                    "/rest/v1/leaderboard_entries?id=eq.${urlEncode(entryId)}",
                    extraHeaders = mapOf("Prefer" to "return=minimal")
                )
            }
        }
    }

    suspend fun publishBroadcastNotice(context: Context, title: String, message: String, active: Boolean): Result<Unit> =
        withContext(Dispatchers.IO) {
            runCatching {
                val appCtx = context.applicationContext
                if (!active) {
                    AppPreferences.saveCachedBroadcastNoticeJson(appCtx, "{}")
                    if (isConfigured(appCtx)) {
                        supabaseRequest(
                            appCtx,
                            "PATCH",
                            "/rest/v1/broadcast_notices?is_active=eq.true",
                            JSONObject().put("is_active", false).toString(),
                            mapOf("Prefer" to "return=minimal")
                        )
                    }
                    return@runCatching
                }
                val payload = JSONObject().apply {
                    put("id", "bc_${System.currentTimeMillis()}")
                    put("title", title.trim().take(100))
                    put("message", message.trim().take(300))
                    put("is_active", true)
                    put("created_at", isoUtcNow())
                }
                AppPreferences.saveCachedBroadcastNoticeJson(appCtx, payload.toString())
                if (isConfigured(appCtx)) {
                    supabaseRequest(
                        appCtx,
                        "PATCH",
                        "/rest/v1/broadcast_notices?is_active=eq.true",
                        JSONObject().put("is_active", false).toString(),
                        mapOf("Prefer" to "return=minimal")
                    )
                    supabaseRequest(
                        appCtx,
                        "POST",
                        "/rest/v1/broadcast_notices",
                        payload.toString(),
                        mapOf("Prefer" to "return=minimal")
                    )
                }
            }
        }

    private fun supabaseRequest(
        context: Context,
        method: String,
        pathAndQuery: String,
        jsonBody: String? = null,
        extraHeaders: Map<String, String> = emptyMap()
    ): String {
        val baseUrl = resolveSupabaseUrl(context)
        val anonKey = resolveSupabaseAnonKey(context)
        require(isValidSupabaseHttpsUrl(baseUrl) && anonKey.isNotBlank()) { "Supabase is not configured" }
        val targetUrl = URL("$baseUrl$pathAndQuery")
        require(targetUrl.protocol.equals("https", ignoreCase = true)) { "HTTPS required" }

        val conn = (targetUrl.openConnection() as HttpURLConnection).apply {
            requestMethod = method
            connectTimeout = 9000
            readTimeout = 12000
            instanceFollowRedirects = false
            setRequestProperty("apikey", anonKey)
            setRequestProperty("Authorization", "Bearer $anonKey")
            setRequestProperty("Accept", "application/json")
            extraHeaders.forEach { (k, v) -> setRequestProperty(k, v) }
            if (jsonBody != null) {
                doOutput = true
                setRequestProperty("Content-Type", "application/json; charset=utf-8")
            }
        }
        try {
            if (jsonBody != null) {
                OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { writer ->
                    writer.write(jsonBody)
                    writer.flush()
                }
            }
            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else (conn.errorStream ?: conn.inputStream)
            val body = BufferedReader(InputStreamReader(stream, Charsets.UTF_8)).use { reader ->
                val sb = StringBuilder()
                val buf = CharArray(4096)
                var total = 0
                while (true) {
                    val n = reader.read(buf)
                    if (n <= 0) break
                    total += n
                    if (total > MAX_RESPONSE_CHARS) throw IllegalStateException("Response exceeds size limit")
                    sb.append(buf, 0, n)
                }
                sb.toString()
            }
            if (code !in 200..299) {
                throw IllegalStateException("Supabase HTTP $code: ${body.take(180)}")
            }
            return body
        } finally {
            conn.disconnect()
        }
    }

    private fun sha256Hex(input: String): String {
        val bytes = MessageDigest.getInstance("SHA-256").digest(input.toByteArray(Charsets.UTF_8))
        return bytes.joinToString("") { "%02x".format(it) }
    }

    private fun constantTimeEquals(a: String, b: String): Boolean {
        if (a.length != b.length) return false
        var diff = 0
        for (i in a.indices) {
            diff = diff or (a[i].code xor b[i].code)
        }
        return diff == 0
    }

    private fun urlEncode(raw: String): String = URLEncoder.encode(raw, "UTF-8")

    private fun isoUtcNow(): String = isoUtcOffsetDays(0)

    private fun isoUtcOffsetDays(daysOffset: Int): String {
        val cal = java.util.Calendar.getInstance(TimeZone.getTimeZone("UTC")).apply {
            if (daysOffset != 0) add(java.util.Calendar.DAY_OF_YEAR, daysOffset)
        }
        return SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US).apply {
            timeZone = TimeZone.getTimeZone("UTC")
        }.format(cal.time)
    }
}
