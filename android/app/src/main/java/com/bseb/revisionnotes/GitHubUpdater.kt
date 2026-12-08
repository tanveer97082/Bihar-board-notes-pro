package com.bseb.revisionnotes

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.Settings
import androidx.core.content.FileProvider
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.BufferedInputStream
import java.io.BufferedReader
import java.io.File
import java.io.FileOutputStream
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale

data class GitHubReleaseInfo(
    val tagName: String,
    val releaseName: String,
    val releaseNotes: String,
    val htmlUrl: String,
    val publishedAt: String,
    val apkName: String,
    val apkDownloadUrl: String,
    val apkSizeBytes: Long
)

sealed class UpdateCheckResult {
    data class UpdateAvailable(val release: GitHubReleaseInfo) : UpdateCheckResult()
    data class UpToDate(val currentVersion: String, val latestTag: String) : UpdateCheckResult()
    data class NoApkInRelease(val latestTag: String, val htmlUrl: String) : UpdateCheckResult()
    data class Error(val message: String) : UpdateCheckResult()
}

sealed class ApkInstallResult {
    data object InstallerLaunched : ApkInstallResult()
    data class NeedsUnknownSourcesPermission(val settingsIntent: Intent) : ApkInstallResult()
    data class Error(val message: String) : ApkInstallResult()
}

/**
 * Self-updating GitHub Releases APK updater for BSEB Notes Studio.
 * Supports both throttled non-blocking startup notifications and manual checks
 * inside SettingsActivity, streaming the .apk in-app and invoking Android's
 * native package installer via FileProvider without opening an external browser.
 */
object GitHubUpdater {

    private const val LATEST_RELEASE_API =
        "https://api.github.com/repos/tanveer97082/Bihar-board-notes-pro/releases/latest"
    private const val STARTUP_CHECK_INTERVAL_MS = 6L * 60L * 60L * 1000L // 6 hours
    private val ALLOWED_APK_HOSTS = setOf(
        "github.com",
        "objects.githubusercontent.com",
        "release-assets.githubusercontent.com",
        "codeload.github.com",
        "raw.githubusercontent.com"
    )

    private fun isAllowedGitHubUrl(rawUrl: String): Boolean {
        return try {
            val u = URL(rawUrl)
            if (!u.protocol.equals("https", ignoreCase = true)) return false
            val host = u.host.lowercase(Locale.US)
            host in ALLOWED_APK_HOSTS || host.endsWith(".githubusercontent.com")
        } catch (_: Exception) {
            false
        }
    }

    fun shouldRunStartupCheck(context: Context): Boolean {
        val lastMs = AppPreferences.getLastApkAutoCheckMs(context)
        return (System.currentTimeMillis() - lastMs) >= STARTUP_CHECK_INTERVAL_MS
    }

    suspend fun checkLatestRelease(context: Context): UpdateCheckResult = withContext(Dispatchers.IO) {
        var conn: HttpURLConnection? = null
        try {
            val installedVersion = context.applicationContext.getInstalledAppVersion()
            val url = URL(LATEST_RELEASE_API)
            conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 12000
                readTimeout = 12000
                instanceFollowRedirects = true
                setRequestProperty("Accept", "application/vnd.github+json")
                setRequestProperty("User-Agent", "BSEB-Topper-Studio-Android/${installedVersion.name}")
                setRequestProperty("Cache-Control", "no-cache")
                setRequestProperty("Pragma", "no-cache")
            }

            val status = conn.responseCode
            if (status == 404) {
                return@withContext UpdateCheckResult.Error("No published GitHub release found yet for this repository.")
            }
            if (status !in 200..299) {
                return@withContext UpdateCheckResult.Error("GitHub API returned HTTP $status. Please try again later.")
            }

            val body = BufferedReader(InputStreamReader(conn.inputStream, Charsets.UTF_8)).use { it.readText() }
            val json = JSONObject(body)

            val tagName = json.optString("tag_name").trim()
            val releaseName = json.optString("name").trim().ifEmpty { tagName }
            val releaseNotes = json.optString("body").trim().ifEmpty { "Latest stability improvements and offline Bihar Board content updates." }
            val htmlUrl = json.optString("html_url").trim()
            val publishedAt = json.optString("published_at").trim().take(10)

            val assets = json.optJSONArray("assets")
            var chosenApkName = ""
            var chosenApkUrl = ""
            var chosenApkSize = 0L

            if (assets != null) {
                for (i in 0 until assets.length()) {
                    val asset = assets.optJSONObject(i) ?: continue
                    val name = asset.optString("name")
                    val dlUrl = asset.optString("browser_download_url")
                    val size = asset.optLong("size", 0L)
                    if (name.lowercase(Locale.US).endsWith(".apk") && isAllowedGitHubUrl(dlUrl)) {
                        val isReleaseApk = !name.lowercase(Locale.US).contains("debug")
                        if (chosenApkUrl.isEmpty() || isReleaseApk) {
                            chosenApkName = name
                            chosenApkUrl = dlUrl
                            chosenApkSize = size
                            if (isReleaseApk) break
                        }
                    }
                }
            }

            if (chosenApkUrl.isEmpty()) {
                return@withContext UpdateCheckResult.NoApkInRelease(tagName.ifEmpty { "latest" }, htmlUrl)
            }

            val isNewer = isRemoteVersionNewer(
                remoteTag = tagName,
                installedVersionName = installedVersion.name,
                installedVersionCode = installedVersion.code
            )

            if (!isNewer) {
                return@withContext UpdateCheckResult.UpToDate(
                    currentVersion = installedVersion.name,
                    latestTag = tagName
                )
            }

            UpdateCheckResult.UpdateAvailable(
                GitHubReleaseInfo(
                    tagName = tagName,
                    releaseName = releaseName,
                    releaseNotes = releaseNotes,
                    htmlUrl = htmlUrl,
                    publishedAt = publishedAt,
                    apkName = chosenApkName,
                    apkDownloadUrl = chosenApkUrl,
                    apkSizeBytes = chosenApkSize
                )
            )
        } catch (ex: Exception) {
            UpdateCheckResult.Error(ex.localizedMessage ?: "Network error while checking GitHub Releases.")
        } finally {
            conn?.disconnect()
        }
    }

    fun isRemoteVersionNewer(
        remoteTag: String,
        installedVersionName: String,
        installedVersionCode: Long
    ): Boolean {
        val cleanRemote = remoteTag.trim().removePrefix("v").removePrefix("V")
        val cleanLocal = installedVersionName.trim().removePrefix("v").removePrefix("V")
            .substringBefore("-")

        if (cleanRemote.isEmpty()) return false

        val remoteBase = Regex("(?:^|[-_])v?(\\d+(?:\\.\\d+){1,3})(?:$|[-_])", RegexOption.IGNORE_CASE)
            .find(remoteTag.trim())
            ?.groupValues
            ?.getOrNull(1)
            ?: cleanRemote.substringBefore("-")
        val remoteSemver = parseVersionParts(remoteBase)
        val localSemver = parseVersionParts(cleanLocal)

        if (remoteSemver.isNotEmpty() && localSemver.isNotEmpty()) {
            val maxLen = maxOf(remoteSemver.size, localSemver.size)
            for (i in 0 until maxLen) {
                val r = remoteSemver.getOrElse(i) { 0 }
                val l = localSemver.getOrElse(i) { 0 }
                if (r > l) return true
                if (r < l) return false
            }
        }

        // Compare optional build number suffix (e.g., v1.0.0-build.5 or apk-build-12) against versionCode
        val buildMatch = Regex("(?:build|run|rev|r)[._-]?(\\d+)", RegexOption.IGNORE_CASE).find(cleanRemote)
        val remoteBuildNum = buildMatch?.groupValues?.getOrNull(1)?.toIntOrNull()
        if (remoteBuildNum != null) {
            return remoteBuildNum.toLong() > installedVersionCode
        }

        // If tags differ and remote isn't strictly older SemVer, check if exact tag differs when non-semver (e.g. latest-apk-2026)
        return remoteSemver.isEmpty() && !cleanRemote.equals(cleanLocal, ignoreCase = true)
    }

    private fun parseVersionParts(raw: String): List<Long> {
        val match = Regex("^(\\d+(?:\\.\\d+){0,3})").find(raw) ?: return emptyList()
        return match.groupValues[1].split(".").mapNotNull { it.toLongOrNull() }
    }

    suspend fun downloadApk(
        context: Context,
        release: GitHubReleaseInfo,
        onProgress: (percent: Int, downloadedBytes: Long, totalBytes: Long) -> Unit
    ): Result<File> = withContext(Dispatchers.IO) {
        var conn: HttpURLConnection? = null
        try {
            if (!isAllowedGitHubUrl(release.apkDownloadUrl)) {
                return@withContext Result.failure(IllegalArgumentException("APK URL must be hosted on HTTPS GitHub Releases."))
            }

            val baseDownloads = context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS)
                ?: context.cacheDir
            val updatesDir = File(baseDownloads, "updates")
            if (!updatesDir.exists() && !updatesDir.mkdirs()) {
                return@withContext Result.failure(IllegalStateException("Unable to create updates folder."))
            }

            // Clear previously downloaded APKs so storage stays clean
            updatesDir.listFiles()?.forEach { oldFile ->
                if (oldFile.name.endsWith(".apk", ignoreCase = true)) {
                    oldFile.delete()
                }
            }

            val safeFileName = release.apkName
                .replace(Regex("[^A-Za-z0-9._-]"), "_")
                .ifBlank { "bseb-notes-update.apk" }
            val outFile = File(updatesDir, safeFileName)

            val url = URL(release.apkDownloadUrl)
            conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 15000
                readTimeout = 30000
                instanceFollowRedirects = true
                setRequestProperty(
                    "User-Agent",
                    "BSEB-Topper-Studio-Android/${context.getInstalledAppVersion().name}"
                )
            }

            val status = conn.responseCode
            if (status !in 200..299) {
                return@withContext Result.failure(IllegalStateException("APK download failed with HTTP $status"))
            }
            if (!isAllowedGitHubUrl(conn.url.toString())) {
                return@withContext Result.failure(IllegalStateException("Blocked redirect to untrusted host."))
            }

            val totalBytes = if (conn.contentLengthLong > 0L) conn.contentLengthLong else release.apkSizeBytes
            var downloaded = 0L
            var lastReportedPct = -1

            BufferedInputStream(conn.inputStream).use { input ->
                FileOutputStream(outFile).use { output ->
                    val buffer = ByteArray(16384)
                    var read: Int
                    while (input.read(buffer).also { read = it } != -1) {
                        output.write(buffer, 0, read)
                        downloaded += read
                        val pct = if (totalBytes > 0L) {
                            ((downloaded * 100L) / totalBytes).toInt().coerceIn(0, 100)
                        } else {
                            0
                        }
                        if (pct != lastReportedPct || downloaded == totalBytes) {
                            lastReportedPct = pct
                            withContext(Dispatchers.Main) {
                                onProgress(pct, downloaded, totalBytes)
                            }
                        }
                    }
                    output.flush()
                }
            }

            if (!verifyApkIntegrity(outFile, conn.contentLengthLong)) {
                outFile.delete()
                return@withContext Result.failure(IllegalStateException("Downloaded APK failed integrity check."))
            }

            Result.success(outFile)
        } catch (ex: Exception) {
            Result.failure(ex)
        } finally {
            conn?.disconnect()
        }
    }

    private fun verifyApkIntegrity(apkFile: File, expectedLength: Long): Boolean {
        if (!apkFile.isFile || apkFile.length() < 1024L) return false
        if (expectedLength > 0L && apkFile.length() != expectedLength) return false
        val header = ByteArray(4)
        apkFile.inputStream().use { input ->
            if (input.read(header) != 4) return false
        }
        // Valid APK is a ZIP archive starting with PK\x03\x04
        return header[0] == 0x50.toByte() &&
            header[1] == 0x4B.toByte() &&
            header[2] == 0x03.toByte() &&
            header[3] == 0x04.toByte()
    }

    fun installApk(context: Context, apkFile: File): ApkInstallResult {
        if (!apkFile.exists() || apkFile.length() == 0L) {
            return ApkInstallResult.Error("Downloaded APK file is missing or empty.")
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            if (!context.packageManager.canRequestPackageInstalls()) {
                val permIntent = Intent(
                    Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:${context.packageName}")
                )
                return ApkInstallResult.NeedsUnknownSourcesPermission(permIntent)
            }
        }

        return try {
            val contentUri = FileProvider.getUriForFile(
                context,
                "${context.packageName}.fileprovider",
                apkFile
            )
            val installIntent = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(contentUri, "application/vnd.android.package-archive")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(installIntent)
            ApkInstallResult.InstallerLaunched
        } catch (ex: Exception) {
            ApkInstallResult.Error(ex.localizedMessage ?: "Failed to launch Android package installer.")
        }
    }

    fun getDownloadedReadyApk(context: Context): Pair<File, String>? {
        val path = AppPreferences.getReadyApkPath(context)
        val tag = AppPreferences.getReadyApkTag(context)
        if (path.isBlank() || tag.isBlank()) return null
        val file = File(path)
        if (!file.isFile || file.length() < 1024L) {
            AppPreferences.clearReadyApkInfo(context)
            return null
        }
        val installed = context.applicationContext.getInstalledAppVersion()
        if (!isRemoteVersionNewer(tag, installed.name, installed.code)) {
            AppPreferences.clearReadyApkInfo(context)
            return null
        }
        return file to tag
    }

    fun formatBytes(bytes: Long): String {
        if (bytes <= 0L) return "Unknown size"
        val mb = bytes / (1024.0 * 1024.0)
        return if (mb >= 1.0) {
            String.format(Locale.US, "%.2f MB", mb)
        } else {
            String.format(Locale.US, "%.0f KB", bytes / 1024.0)
        }
    }
}
