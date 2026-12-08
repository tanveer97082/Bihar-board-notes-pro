package com.bseb.revisionnotes

import android.content.Context
import android.graphics.Bitmap
import android.net.Uri
import android.util.Log
import com.google.android.gms.tasks.Task
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.Text
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.devanagari.DevanagariTextRecognizerOptions
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

/**
 * On-device ML Kit OCR helper supporting both Hindi (Devanagari) and English/Math (Latin)
 * scripts via unbundled Google Play Services ML Kit (zero base APK size bloat).
 */
object MlKitOcrHelper {

    private const val TAG = "MlKitOcrHelper"
    private val DEVANAGARI_REGEX = Regex("[\\u0900-\\u097F]")

    suspend fun recognizeFromUri(context: Context, imageUri: Uri): String = withContext(Dispatchers.Default) {
        val image = withContext(Dispatchers.IO) {
            InputImage.fromFilePath(context, imageUri)
        }
        recognizeImage(image)
    }

    suspend fun recognizeFromBitmap(bitmap: Bitmap): String = withContext(Dispatchers.Default) {
        val image = InputImage.fromBitmap(bitmap, 0)
        recognizeImage(image)
    }

    private suspend fun recognizeImage(image: InputImage): String {
        val devanagariRecognizer = TextRecognition.getClient(DevanagariTextRecognizerOptions.Builder().build())
        val latinRecognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
        try {
            val devText = runCatching { awaitTask(devanagariRecognizer.process(image)).text.trim() }
                .onFailure { Log.w(TAG, "Devanagari OCR fallback triggered", it) }
                .getOrDefault("")
            val latinText = runCatching { awaitTask(latinRecognizer.process(image)).text.trim() }
                .onFailure { Log.w(TAG, "Latin OCR fallback triggered", it) }
                .getOrDefault("")

            return chooseBestTranscript(devText, latinText)
        } finally {
            runCatching { devanagariRecognizer.close() }
            runCatching { latinRecognizer.close() }
        }
    }

    private fun chooseBestTranscript(devText: String, latinText: String): String {
        if (devText.isBlank()) return latinText
        if (latinText.isBlank()) return devText
        val devHindiCount = DEVANAGARI_REGEX.findAll(devText).count()
        // Prefer Devanagari output when meaningful Hindi script is detected
        return if (devHindiCount >= 3 || devText.length >= latinText.length) {
            devText
        } else {
            latinText
        }
    }

    private suspend fun awaitTask(task: Task<Text>): Text = suspendCancellableCoroutine { cont ->
        task.addOnSuccessListener { result ->
            if (cont.isActive) cont.resume(result)
        }.addOnFailureListener { error ->
            if (cont.isActive) cont.resumeWithException(error)
        }.addOnCanceledListener {
            if (cont.isActive) cont.cancel()
        }
    }
}
