package com.bseb.revisionnotes

import android.accessibilityservice.AccessibilityService
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.text.TextUtils
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.Toast

/**
 * Focus Shield Accessibility Service:
 * Strictly blocks Instagram Reels and YouTube Shorts while keeping normal YouTube study
 * lectures and standard app screens accessible. Respects master toggle, Quick Settings Tile,
 * and Auto-Enable During Focus Timer settings.
 */
class ReelBlockerAccessibilityService : AccessibilityService() {

    private val mainHandler = Handler(Looper.getMainLooper())
    private var lastBlockTimestampMs: Long = 0L

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null) return
        if (!AppPreferences.isFocusShieldEffectivelyActive(this)) return

        val pkg = event.packageName?.toString().orEmpty()
        if (pkg != PKG_INSTAGRAM && pkg != PKG_YOUTUBE) return

        val now = System.currentTimeMillis()
        if (now - lastBlockTimestampMs < BLOCK_COOLDOWN_MS) return

        val root = rootInActiveWindow ?: return
        try {
            if (pkg == PKG_INSTAGRAM && AppPreferences.isBlockInstaReelsEnabled(this)) {
                if (isInstagramReelsActive(root)) {
                    triggerBlock(
                        isInsta = true,
                        nowMs = now
                    )
                }
            } else if (pkg == PKG_YOUTUBE && AppPreferences.isBlockYtShortsEnabled(this)) {
                if (isYouTubeShortsActive(root)) {
                    triggerBlock(
                        isInsta = false,
                        nowMs = now
                    )
                }
            }
        } catch (_: Exception) {
            // Safely ignore transient accessibility window recycling errors
        } finally {
            try {
                @Suppress("DEPRECATION")
                root.recycle()
            } catch (_: Exception) {
                // ignore
            }
        }
    }

    override fun onInterrupt() {
        // Nothing to release
    }

    private fun triggerBlock(isInsta: Boolean, nowMs: Long) {
        lastBlockTimestampMs = nowMs
        performGlobalAction(GLOBAL_ACTION_BACK)
        AppPreferences.incrementFocusShieldBlockedCount(this)
        val isEn = AppPreferences.getStudyMedium(this) == StudyMedium.ENGLISH
        val msg = if (isInsta) {
            if (isEn) "🛡️ Focus Shield: Instagram Reels blocked · Stay focused on BSEB 2027!"
            else "🛡️ फोकस शील्ड: Instagram Reels ब्लॉक · BSEB 2027 तैयारी पर ध्यान दें!"
        } else {
            if (isEn) "🛡️ Focus Shield: YouTube Shorts blocked · Regular study videos stay open!"
            else "🛡️ फोकस शील्ड: YouTube Shorts ब्लॉक · पढ़ाई के सामान्य वीडियो खुले रहेंगे!"
        }
        mainHandler.post {
            Toast.makeText(applicationContext, msg, Toast.LENGTH_SHORT).show()
        }
    }

    /**
     * Detects Instagram Reels full-screen player or selected Reels tab without blocking DMs/Home.
     */
    private fun isInstagramReelsActive(root: AccessibilityNodeInfo): Boolean {
        return scanTreeBounded(root) { node ->
            val vid = node.viewIdResourceName.orEmpty().lowercase()
            if (vid.contains("clips_viewer") ||
                vid.contains("clips_video_container") ||
                vid.contains("clips_overlay_container") ||
                vid.contains("reel_viewer_root") ||
                vid.contains("clips_tab_container")
            ) {
                return@scanTreeBounded true
            }
            if (node.isSelected) {
                val desc = node.contentDescription?.toString().orEmpty().lowercase()
                if (desc == "reels" || desc.startsWith("reels,") || desc.contains("clips")) {
                    return@scanTreeBounded true
                }
            }
            false
        }
    }

    /**
     * Strictly detects YouTube Shorts player / selected Shorts tab while keeping regular
     * YouTube full video playback (`watch_player`, `player_view`) 100% accessible.
     */
    private fun isYouTubeShortsActive(root: AccessibilityNodeInfo): Boolean {
        var foundShortsPlayer = false
        var foundRegularWatchPlayer = false

        scanTreeBounded(root) { node ->
            val vid = node.viewIdResourceName.orEmpty().lowercase()
            if (vid.contains("reel_watch_player") ||
                vid.contains("reel_player_page_container") ||
                vid.contains("reel_recycler") ||
                vid.contains("shorts_player_view") ||
                vid.contains("reel_pivot_button") ||
                vid.contains("reel_dyn_remix_button") ||
                vid.contains("shorts_lockup")
            ) {
                foundShortsPlayer = true
                return@scanTreeBounded true
            }
            if (vid.contains("watch_player") || vid.contains("next_gen_watch_layout")) {
                foundRegularWatchPlayer = true
            }
            if (node.isSelected) {
                val desc = node.contentDescription?.toString().orEmpty().lowercase()
                if (desc == "shorts" || desc.startsWith("shorts,")) {
                    foundShortsPlayer = true
                    return@scanTreeBounded true
                }
            }
            false
        }
        return foundShortsPlayer && !foundRegularWatchPlayer
    }

    private fun scanTreeBounded(
        root: AccessibilityNodeInfo,
        maxNodes: Int = 90,
        predicate: (AccessibilityNodeInfo) -> Boolean
    ): Boolean {
        val queue = ArrayDeque<AccessibilityNodeInfo>()
        queue.add(root)
        var visited = 0
        while (queue.isNotEmpty() && visited < maxNodes) {
            val cur = queue.removeFirst()
            visited++
            val matched = predicate(cur)
            if (matched) {
                while (queue.isNotEmpty()) {
                    val left = queue.removeFirst()
                    if (left !== root) {
                        runCatching { @Suppress("DEPRECATION") left.recycle() }
                    }
                }
                if (cur !== root) {
                    runCatching { @Suppress("DEPRECATION") cur.recycle() }
                }
                return true
            }
            val count = cur.childCount.coerceAtMost(24)
            for (i in 0 until count) {
                val child = cur.getChild(i) ?: continue
                queue.add(child)
            }
            if (cur !== root) {
                runCatching { @Suppress("DEPRECATION") cur.recycle() }
            }
        }
        while (queue.isNotEmpty()) {
            val left = queue.removeFirst()
            if (left !== root) {
                runCatching { @Suppress("DEPRECATION") left.recycle() }
            }
        }
        return false
    }

    companion object {
        private const val PKG_INSTAGRAM = "com.instagram.android"
        private const val PKG_YOUTUBE = "com.google.android.youtube"
        private const val BLOCK_COOLDOWN_MS = 1400L

        fun isServiceEnabled(context: Context): Boolean {
            return try {
                val enabledServices = Settings.Secure.getString(
                    context.contentResolver,
                    Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
                ).orEmpty()
                if (enabledServices.isBlank()) return false
                val targetComponent = ComponentName(context, ReelBlockerAccessibilityService::class.java)
                val splitter = TextUtils.SimpleStringSplitter(':')
                splitter.setString(enabledServices)
                while (splitter.hasNext()) {
                    val flattened = splitter.next()
                    val parsed = ComponentName.unflattenFromString(flattened)
                    if (parsed != null && parsed == targetComponent) return true
                }
                false
            } catch (_: Exception) {
                false
            }
        }

        fun openAccessibilitySettings(context: Context) {
            val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        }
    }
}
