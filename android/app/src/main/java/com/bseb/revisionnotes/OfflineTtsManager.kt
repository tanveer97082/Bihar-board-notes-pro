package com.bseb.revisionnotes

import android.content.Context
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.util.Log
import java.util.Locale

/**
 * Zero-APK-bloat offline voice read-aloud engine using Android's native TextToSpeech.
 * Supports Hindi (hi-IN), English (en-IN / en-US), and Urdu (ur-PK / ur-IN with hi-IN fallback),
 * adjustable playback speed (0.75x - 1.75x), and safe chunking for long revision notes.
 */
object OfflineTtsManager {

    private const val TAG = "OfflineTtsManager"
    private const val MAX_CHUNK_CHARS = 3000
    private val URDU_ARABIC_REGEX = Regex("[\\u0600-\\u06FF]")
    private val DEVANAGARI_REGEX = Regex("[\\u0900-\\u097F]")
    private val mainHandler = Handler(Looper.getMainLooper())

    @Volatile
    private var tts: TextToSpeech? = null

    @Volatile
    private var initialized: Boolean = false

    @Volatile
    private var speakingNow: Boolean = false

    @Volatile
    private var currentRate: Float = 1.0f

    private var pendingSpeakRequest: (() -> Unit)? = null
    private var stateListener: ((Boolean) -> Unit)? = null

    fun isSpeaking(): Boolean = speakingNow || (tts?.isSpeaking == true)

    fun getSpeechRate(context: Context): Float {
        return AppPreferences.getTtsSpeechRate(context)
    }

    fun setSpeechRate(context: Context, rate: Float) {
        val clamped = rate.coerceIn(0.75f, 1.75f)
        currentRate = clamped
        AppPreferences.setTtsSpeechRate(context, clamped)
        tts?.setSpeechRate(clamped)
    }

    fun speak(
        context: Context,
        rawText: String,
        langCode: String = "",
        rate: Float? = null,
        onStateChanged: ((Boolean) -> Unit)? = null
    ) {
        val cleaned = sanitizeForSpeech(rawText)
        if (cleaned.isBlank()) {
            stop()
            return
        }
        val appCtx = context.applicationContext
        val resolvedRate = (rate ?: AppPreferences.getTtsSpeechRate(appCtx)).coerceIn(0.75f, 1.75f)
        currentRate = resolvedRate
        AppPreferences.setTtsSpeechRate(appCtx, resolvedRate)
        if (onStateChanged != null) {
            stateListener = onStateChanged
        }

        val action = {
            executeSpeak(cleaned, langCode, resolvedRate)
        }

        val engine = tts
        if (engine != null && initialized) {
            action()
            return
        }

        pendingSpeakRequest = action
        if (engine == null) {
            tts = TextToSpeech(appCtx) { status ->
                if (status == TextToSpeech.SUCCESS) {
                    initialized = true
                    tts?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                        override fun onStart(utteranceId: String?) {
                            speakingNow = true
                            notifyState(true)
                        }

                        override fun onDone(utteranceId: String?) {
                            if (utteranceId == "bseb_tts_last") {
                                speakingNow = false
                                notifyState(false)
                            }
                        }

                        @Deprecated("Deprecated in Android API")
                        override fun onError(utteranceId: String?) {
                            speakingNow = false
                            notifyState(false)
                        }

                        override fun onError(utteranceId: String?, errorCode: Int) {
                            speakingNow = false
                            notifyState(false)
                        }
                    })
                    val req = pendingSpeakRequest
                    pendingSpeakRequest = null
                    req?.invoke()
                } else {
                    Log.w(TAG, "Android TextToSpeech initialization failed with status=$status")
                    initialized = false
                    speakingNow = false
                    pendingSpeakRequest = null
                    notifyState(false)
                }
            }
        }
    }

    fun stop() {
        pendingSpeakRequest = null
        speakingNow = false
        runCatching { tts?.stop() }
        notifyState(false)
    }

    fun shutdown() {
        pendingSpeakRequest = null
        speakingNow = false
        initialized = false
        stateListener = null
        runCatching {
            tts?.stop()
            tts?.shutdown()
        }
        tts = null
    }

    private fun executeSpeak(cleaned: String, langCode: String, rate: Float) {
        val engine = tts ?: return
        val locale = resolveLocale(cleaned, langCode)
        applyBestAvailableLocale(engine, locale)
        engine.setSpeechRate(rate)
        engine.setPitch(1.0f)

        val chunks = splitIntoChunks(cleaned, MAX_CHUNK_CHARS)
        if (chunks.isEmpty()) return

        speakingNow = true
        notifyState(true)

        chunks.forEachIndexed { idx, chunk ->
            val queueMode = if (idx == 0) TextToSpeech.QUEUE_FLUSH else TextToSpeech.QUEUE_ADD
            val uttId = if (idx == chunks.lastIndex) "bseb_tts_last" else "bseb_tts_$idx"
            val params = Bundle()
            engine.speak(chunk, queueMode, params, uttId)
        }
    }

    private fun resolveLocale(text: String, explicitLang: String): Locale {
        val code = explicitLang.trim().lowercase(Locale.US)
        return when {
            code.startsWith("ur") -> Locale("ur", "PK")
            code.startsWith("hi") -> Locale("hi", "IN")
            code.startsWith("en") -> Locale("en", "IN")
            URDU_ARABIC_REGEX.containsMatchIn(text) -> Locale("ur", "PK")
            DEVANAGARI_REGEX.containsMatchIn(text) -> Locale("hi", "IN")
            else -> Locale("en", "IN")
        }
    }

    private fun applyBestAvailableLocale(engine: TextToSpeech, preferred: Locale) {
        val candidates = when (preferred.language) {
            "ur" -> listOf(Locale("ur", "PK"), Locale("ur", "IN"), Locale("hi", "IN"), Locale("en", "IN"))
            "hi" -> listOf(Locale("hi", "IN"), Locale("en", "IN"), Locale.US)
            else -> listOf(Locale("en", "IN"), Locale.US, Locale.UK, Locale("hi", "IN"))
        }
        for (loc in candidates) {
            val res = runCatching { engine.setLanguage(loc) }.getOrDefault(TextToSpeech.LANG_NOT_SUPPORTED)
            if (res != TextToSpeech.LANG_MISSING_DATA && res != TextToSpeech.LANG_NOT_SUPPORTED) {
                return
            }
        }
    }

    private fun sanitizeForSpeech(raw: String): String {
        return raw
            .replace(Regex("[\\uD83C-\\uDBFF\\uDC00-\\uDFFF]+"), " ")
            .replace(Regex("[•▪▸★☆✓✕⚡📌🎯💡🪜🏠📐📷🔊🤖]+"), " ")
            .replace("→", " to ")
            .replace("⇒", " implies ")
            .replace(Regex("\\s+"), " ")
            .trim()
    }

    private fun splitIntoChunks(text: String, maxLen: Int): List<String> {
        if (text.length <= maxLen) return listOf(text)
        val result = mutableListOf<String>()
        var start = 0
        while (start < text.length) {
            val end = (start + maxLen).coerceAtMost(text.length)
            if (end == text.length) {
                result.add(text.substring(start, end).trim())
                break
            }
            var breakAt = text.lastIndexOfAny(charArrayOf('।', '.', '!', '?', '؟', '\n'), end)
            if (breakAt <= start + (maxLen / 3)) {
                breakAt = text.lastIndexOf(' ', end)
            }
            if (breakAt <= start) breakAt = end
            result.add(text.substring(start, breakAt + 1).trim())
            start = breakAt + 1
        }
        return result.filter { it.isNotBlank() }
    }

    private fun notifyState(isPlaying: Boolean) {
        mainHandler.post {
            stateListener?.invoke(isPlaying)
        }
    }
}
