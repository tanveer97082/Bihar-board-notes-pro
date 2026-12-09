package com.bseb.revisionnotes

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.util.Log
import com.googlecode.tesseract.android.TessBaseAPI
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL

/**
 * Lightweight on-demand Urdu (Nastaliq/Arabic script) OCR helper powered by Tesseract4Android.
 * Zero base APK bloat: `urd.traineddata` (~4.5 MB) is downloaded once into `filesDir/tessdata/`
 * ONLY when a student first triggers Urdu OCR.
 */
object UrduOcrHelper {

    private const val TAG = "UrduOcrHelper"
    private const val TESSDATA_DIR_NAME = "tessdata"
    private const val URDU_MODEL_FILE = "urd.traineddata"
    private const val URDU_MODEL_URL =
        "https://github.com/tesseract-ocr/tessdata_fast/raw/main/urd.traineddata"
    private const val MIN_VALID_BYTES = 800_000L // ~0.8 MB sanity floor (real urd.traineddata is ~4.5 MB)
    private val ALLOWED_HOSTS = setOf(
        "github.com",
        "raw.githubusercontent.com",
        "objects.githubusercontent.com",
        "release-assets.githubusercontent.com"
    )

    fun getUrduModelFile(context: Context): File {
        val dir = File(context.filesDir, TESSDATA_DIR_NAME)
        return File(dir, URDU_MODEL_FILE)
    }

    fun isUrduModelReady(context: Context): Boolean {
        val f = getUrduModelFile(context)
        return f.isFile && f.length() >= MIN_VALID_BYTES
    }

    suspend fun ensureUrduModelDownloaded(
        context: Context,
        onStatus: ((String) -> Unit)? = null
    ): File = withContext(Dispatchers.IO) {
        val targetFile = getUrduModelFile(context)
        if (targetFile.isFile && targetFile.length() >= MIN_VALID_BYTES) {
            return@withContext targetFile
        }
        val dir = targetFile.parentFile ?: File(context.filesDir, TESSDATA_DIR_NAME)
        if (!dir.exists()) dir.mkdirs()

        val tempFile = File(dir, "$URDU_MODEL_FILE.part")
        if (tempFile.exists()) tempFile.delete()

        onStatus?.invoke("⬇️ Downloading Urdu OCR model (urd.traineddata ~4.5 MB)...")

        var currentUrl = URDU_MODEL_URL
        var redirects = 0
        var conn: HttpURLConnection? = null
        try {
            while (redirects < 5) {
                val parsed = URL(currentUrl)
                require(parsed.protocol.equals("https", ignoreCase = true)) {
                    "Only HTTPS URLs are allowed for Urdu OCR model download."
                }
                require(parsed.host.lowercase() in ALLOWED_HOSTS) {
                    "Untrusted host for Urdu OCR download: ${parsed.host}"
                }
                val nextConn = (parsed.openConnection() as HttpURLConnection).apply {
                    connectTimeout = 20_000
                    readTimeout = 35_000
                    instanceFollowRedirects = false
                    requestMethod = "GET"
                    setRequestProperty("User-Agent", "BSEB-Topper-Studio-Android")
                }
                val code = nextConn.responseCode
                if (code in 301..308) {
                    val loc = nextConn.getHeaderField("Location").orEmpty()
                    nextConn.disconnect()
                    if (loc.isBlank()) throw IllegalStateException("Redirect missing Location header.")
                    currentUrl = URL(parsed, loc).toString()
                    redirects++
                    continue
                }
                if (code != HttpURLConnection.HTTP_OK) {
                    nextConn.disconnect()
                    throw IllegalStateException("HTTP $code while downloading urd.traineddata")
                }
                conn = nextConn
                break
            }

            val activeConn = conn ?: throw IllegalStateException("Too many redirects downloading urd.traineddata")
            val totalBytes = activeConn.contentLengthLong
            var downloaded = 0L
            var lastReportedPct = -1

            activeConn.inputStream.use { input ->
                FileOutputStream(tempFile).use { output ->
                    val buf = ByteArray(16 * 1024)
                    while (true) {
                        val read = input.read(buf)
                        if (read <= 0) break
                        output.write(buf, 0, read)
                        downloaded += read
                        if (totalBytes > 0) {
                            val pct = ((downloaded * 100L) / totalBytes).toInt().coerceIn(0, 100)
                            if (pct - lastReportedPct >= 15) {
                                lastReportedPct = pct
                                onStatus?.invoke("⬇️ Downloading Urdu OCR (urd.traineddata): $pct%")
                            }
                        }
                    }
                    output.flush()
                }
            }

            if (tempFile.length() < MIN_VALID_BYTES) {
                tempFile.delete()
                throw IllegalStateException("Downloaded urd.traineddata was incomplete (${tempFile.length()} bytes).")
            }
            if (targetFile.exists()) targetFile.delete()
            if (!tempFile.renameTo(targetFile)) {
                tempFile.copyTo(targetFile, overwrite = true)
                tempFile.delete()
            }
            targetFile
        } finally {
            conn?.disconnect()
        }
    }

    suspend fun recognizeUrduFromUri(
        context: Context,
        imageUri: Uri,
        onStatus: ((String) -> Unit)? = null
    ): String = withContext(Dispatchers.Default) {
        ensureUrduModelDownloaded(context, onStatus)
        onStatus?.invoke("🔍 Scanning Urdu (Nastaliq) text...")
        val bitmap = withContext(Dispatchers.IO) { decodeScaledBitmap(context, imageUri, 1800) }
            ?: throw IllegalStateException("Could not decode image for Urdu OCR.")
        try {
            recognizeUrduBitmapInternal(context, bitmap)
        } finally {
            if (!bitmap.isRecycled) bitmap.recycle()
        }
    }

    suspend fun recognizeUrduFromBitmap(
        context: Context,
        bitmap: Bitmap,
        onStatus: ((String) -> Unit)? = null
    ): String = withContext(Dispatchers.Default) {
        ensureUrduModelDownloaded(context, onStatus)
        onStatus?.invoke("🔍 Scanning Urdu (Nastaliq) text...")
        val argb = if (bitmap.config == Bitmap.Config.ARGB_8888) {
            bitmap
        } else {
            bitmap.copy(Bitmap.Config.ARGB_8888, false)
        }
        try {
            recognizeUrduBitmapInternal(context, argb)
        } finally {
            if (argb !== bitmap && !argb.isRecycled) argb.recycle()
        }
    }

    private fun recognizeUrduBitmapInternal(context: Context, bitmap: Bitmap): String {
        val tess = TessBaseAPI()
        return try {
            // Tesseract expects the parent folder containing `tessdata/urd.traineddata`
            val dataPath = context.filesDir.absolutePath
            val ok = tess.init(dataPath, "urd")
            if (!ok) {
                throw IllegalStateException("Tesseract Urdu engine failed to initialize from $dataPath/tessdata")
            }
            tess.pageSegMode = TessBaseAPI.PageSegMode.PSM_AUTO
            tess.setImage(bitmap)
            val raw = tess.utF8Text.orEmpty()
            cleanUrduOcrText(raw)
        } catch (ex: Exception) {
            Log.e(TAG, "Urdu Tesseract OCR error", ex)
            throw ex
        } finally {
            runCatching { tess.recycle() }
        }
    }

    private fun decodeScaledBitmap(context: Context, uri: Uri, maxDim: Int): Bitmap? {
        val boundsOpts = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        context.contentResolver.openInputStream(uri)?.use { stream ->
            BitmapFactory.decodeStream(stream, null, boundsOpts)
        }
        var sample = 1
        val maxSide = maxOf(boundsOpts.outWidth, boundsOpts.outHeight)
        while (maxSide > 0 && (maxSide / sample) > maxDim) {
            sample *= 2
        }
        val decodeOpts = BitmapFactory.Options().apply {
            inSampleSize = sample
            inPreferredConfig = Bitmap.Config.ARGB_8888
        }
        return context.contentResolver.openInputStream(uri)?.use { stream ->
            BitmapFactory.decodeStream(stream, null, decodeOpts)
        }
    }

    private fun cleanUrduOcrText(raw: String): String {
        return raw
            .replace("\r\n", "\n")
            .replace(Regex("[ \\t]+"), " ")
            .replace(Regex("\\n{3,}"), "\n\n")
            .trim()
    }
}
