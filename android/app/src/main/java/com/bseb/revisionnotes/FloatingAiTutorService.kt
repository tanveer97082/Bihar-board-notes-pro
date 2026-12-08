package com.bseb.revisionnotes

import android.annotation.SuppressLint
import android.app.Service
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.IBinder
import android.provider.Settings
import android.util.Log
import android.util.TypedValue
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import kotlin.math.abs
import kotlin.math.roundToInt

/**
 * Draggable Floating AI Explainer Window ("Aasan Bhasha Tutor") with SYSTEM_ALERT_WINDOW overlay:
 * - Minimizes to a draggable 🤖 bubble anywhere over Notes, E-Books, Revision, or Tests.
 * - Expands into a theme-synced floating explainer card with 📷 Scan / OCR and
 *   💡 Aasan Bhasha Mein Samjhao controls.
 */
class FloatingAiTutorService : Service() {

    private var windowManager: WindowManager? = null
    private var rootView: FrameLayout? = null
    private var bubbleView: TextView? = null
    private var panelView: LinearLayout? = null
    private var inputField: EditText? = null
    private var outputView: TextView? = null
    private var engineBadgeView: TextView? = null
    private var explainBtnView: TextView? = null
    private var layoutParams: WindowManager.LayoutParams? = null
    private var isMinimized: Boolean = false

    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.Main)

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        isRunning = true
        windowManager = getSystemService(Context.WINDOW_SERVICE) as? WindowManager
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            stopSelf()
            return START_NOT_STICKY
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(this)) {
            stopSelf()
            return START_NOT_STICKY
        }

        if (rootView == null) {
            createAndAttachOverlay()
        } else {
            applyActiveTheme()
        }

        when (intent?.action) {
            ACTION_PUSH_OCR_TEXT -> {
                val scanned = intent.getStringExtra(EXTRA_TEXT).orEmpty().trim()
                if (scanned.isNotEmpty()) {
                    setMinimizedState(false)
                    inputField?.setText(scanned)
                    triggerExplain(scanned)
                }
            }
            ACTION_OPEN_WITH_TEXT -> {
                val prefill = intent.getStringExtra(EXTRA_TEXT).orEmpty().trim()
                setMinimizedState(false)
                if (prefill.isNotEmpty()) {
                    inputField?.setText(prefill)
                }
            }
            ACTION_REFRESH_THEME -> {
                applyActiveTheme()
            }
        }

        return START_NOT_STICKY
    }

    override fun onDestroy() {
        isRunning = false
        serviceScope.cancel()
        rootView?.let { view ->
            runCatching { windowManager?.removeView(view) }
        }
        rootView = null
        super.onDestroy()
    }

    private fun dp(value: Float): Int = (value * resources.displayMetrics.density).roundToInt()

    private fun resolvePalette(): ThemePalette {
        val themeKey = AppPreferences.getResolvedThemeKey(this)
        val customAccentHex = AppPreferences.getCustomAccentHex(this)
        val customAccent = if (customAccentHex.isNotBlank()) runCatching { Color.parseColor(customAccentHex) }.getOrNull() else null

        val cardBg = when (themeKey) {
            "amoled" -> Color.parseColor("#0B0C0E")
            "navy" -> Color.parseColor("#111A2E")
            "forest" -> Color.parseColor("#10211B")
            "sepia" -> Color.parseColor("#FCF8EE")
            else -> Color.WHITE
        }
        val inputBg = when (themeKey) {
            "amoled" -> Color.parseColor("#16191D")
            "navy" -> Color.parseColor("#17233B")
            "forest" -> Color.parseColor("#162C24")
            "sepia" -> Color.parseColor("#EFE6D5")
            else -> Color.parseColor("#F4F6F8")
        }
        val border = when (themeKey) {
            "amoled" -> Color.parseColor("#2A2E35")
            "navy" -> Color.parseColor("#243B61")
            "forest" -> Color.parseColor("#1F4337")
            "sepia" -> Color.parseColor("#D8C7AB")
            else -> Color.parseColor("#D1D5DB")
        }
        val ink = when (themeKey) {
            "amoled" -> Color.WHITE
            "navy" -> Color.parseColor("#F1F5F9")
            "forest" -> Color.parseColor("#ECFDF5")
            "sepia" -> Color.parseColor("#2C241B")
            else -> Color.parseColor("#111827")
        }
        val muted = when (themeKey) {
            "amoled" -> Color.parseColor("#9CA3AF")
            "navy" -> Color.parseColor("#94A3B8")
            "forest" -> Color.parseColor("#86EFAC")
            "sepia" -> Color.parseColor("#6B5B4A")
            else -> Color.parseColor("#4B5563")
        }
        val accent = customAccent ?: when (themeKey) {
            "amoled" -> Color.parseColor("#0F766E")
            "navy" -> Color.parseColor("#0284C7")
            "forest" -> Color.parseColor("#059669")
            "sepia" -> Color.parseColor("#9A3412")
            else -> Color.parseColor("#0F4C5C")
        }
        return ThemePalette(cardBg, inputBg, border, ink, muted, accent)
    }

    private data class ThemePalette(
        val cardBg: Int,
        val inputBg: Int,
        val border: Int,
        val ink: Int,
        val muted: Int,
        val accent: Int
    )

    @SuppressLint("ClickableViewAccessibility")
    private fun createAndAttachOverlay() {
        val wm = windowManager ?: return
        val overlayType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            overlayType,
            WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = dp(18f)
            y = dp(110f)
        }
        layoutParams = params

        val container = FrameLayout(this)

        // 1. Minimized Draggable Bubble (🤖)
        val bubble = TextView(this).apply {
            text = "🤖"
            gravity = Gravity.CENTER
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 22f)
            layoutParams = FrameLayout.LayoutParams(dp(54f), dp(54f))
            elevation = dp(8f).toFloat()
            visibility = View.GONE
        }
        attachDragTouchListener(bubble, onTap = { setMinimizedState(false) })
        bubbleView = bubble

        // 2. Expanded Draggable Floating AI Explainer Card
        val cardWidth = (resources.displayMetrics.widthPixels * 0.88f).roundToInt().coerceAtMost(dp(340f))
        val panel = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            layoutParams = FrameLayout.LayoutParams(cardWidth, FrameLayout.LayoutParams.WRAP_CONTENT)
            setPadding(dp(12f), dp(10f), dp(12f), dp(12f))
            elevation = dp(10f).toFloat()
        }

        // Header Bar (drag handle + engine status + minimize + close)
        val header = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
            setPadding(0, 0, 0, dp(8f))
        }
        val titleCol = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }
        val titleTxt = TextView(this).apply {
            text = "🤖 Aasan Bhasha Tutor"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
            setTypeface(null, Typeface.BOLD)
            tag = "ink"
        }
        val badgeTxt = TextView(this).apply {
            text = OfflineAiTutorEngine.getStatus(this@FloatingAiTutorService).statusLabel
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 10.5f)
            setTypeface(null, Typeface.BOLD)
            tag = "muted"
        }
        engineBadgeView = badgeTxt
        titleCol.addView(titleTxt)
        titleCol.addView(badgeTxt)

        val btnMin = makeHeaderAction("—") { setMinimizedState(true) }
        val btnClose = makeHeaderAction("✕") { stopSelf() }

        header.addView(titleCol)
        header.addView(btnMin)
        header.addView(btnClose)
        attachDragTouchListener(header, onTap = null)

        // Input Box
        val etInput = EditText(this).apply {
            hint = "प्रश्न, फॉर्मूला लिखें या 📷 Scan करें..."
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f)
            minLines = 2
            maxLines = 4
            gravity = Gravity.TOP or Gravity.START
            setPadding(dp(10f), dp(8f), dp(10f), dp(8f))
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { bottomMargin = dp(8f) }
        }
        inputField = etInput

        // Action Buttons Row: 📷 Scan / OCR + 💡 Aasan Bhasha Mein Samjhao
        val btnRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { bottomMargin = dp(8f) }
        }

        val btnScan = TextView(this).apply {
            text = "📷 Scan / OCR"
            gravity = Gravity.CENTER
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            setTypeface(null, Typeface.BOLD)
            setPadding(dp(10f), dp(9f), dp(10f), dp(9f))
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { marginEnd = dp(6f) }
            tag = "btn_secondary"
            setOnClickListener {
                launchOcrFromOverlay()
            }
        }

        val btnExplain = TextView(this).apply {
            text = "💡 Aasan Bhasha Mein Samjhao"
            gravity = Gravity.CENTER
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.WHITE)
            setPadding(dp(10f), dp(9f), dp(10f), dp(9f))
            layoutParams = LinearLayout.LayoutParams(
                0,
                LinearLayout.LayoutParams.WRAP_CONTENT,
                1f
            )
            tag = "btn_primary"
            setOnClickListener {
                triggerExplain(etInput.text?.toString().orEmpty())
            }
        }
        explainBtnView = btnExplain

        btnRow.addView(btnScan)
        btnRow.addView(btnExplain)

        // Scrollable Output Box
        val scroll = ScrollView(this).apply {
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(185f)
            )
            tag = "output_box"
        }
        val tvOut = TextView(this).apply {
            text = if (AppPreferences.getStudyMedium(this@FloatingAiTutorService) == StudyMedium.ENGLISH) {
                "Tap 📷 Scan / OCR or type any tough NCERT formula/question, then tap 💡 Aasan Bhasha Mein Samjhao."
            } else {
                "किसी भी कठिन फॉर्मूला या प्रश्न को 📷 Scan / OCR करें या लिखें, फिर 💡 Aasan Bhasha Mein Samjhao दबाएँ।"
            }
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.2f)
            setLineSpacing(dp(2f).toFloat(), 1.15f)
            setPadding(dp(10f), dp(8f), dp(10f), dp(8f))
            setTextIsSelectable(true)
            tag = "ink"
        }
        outputView = tvOut
        scroll.addView(tvOut)

        panel.addView(header)
        panel.addView(etInput)
        panel.addView(btnRow)
        panel.addView(scroll)
        panelView = panel

        container.addView(bubble)
        container.addView(panel)
        rootView = container

        applyActiveTheme()
        try {
            wm.addView(container, params)
        } catch (ex: Exception) {
            Log.e(TAG, "Unable to attach floating AI tutor window", ex)
            Toast.makeText(this, "Overlay permission required for system floating window.", Toast.LENGTH_SHORT).show()
            stopSelf()
        }
    }

    private fun makeHeaderAction(label: String, onClick: () -> Unit): TextView {
        return TextView(this).apply {
            text = label
            gravity = Gravity.CENTER
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
            setTypeface(null, Typeface.BOLD)
            layoutParams = LinearLayout.LayoutParams(dp(32f), dp(32f)).apply {
                marginStart = dp(4f)
            }
            tag = "header_btn"
            setOnClickListener { onClick() }
        }
    }

    private fun setMinimizedState(minimized: Boolean) {
        isMinimized = minimized
        bubbleView?.visibility = if (minimized) View.VISIBLE else View.GONE
        panelView?.visibility = if (minimized) View.GONE else View.VISIBLE
        val params = layoutParams ?: return
        params.flags = if (minimized) {
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
        } else {
            WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
        }
        runCatching { windowManager?.updateViewLayout(rootView, params) }
    }

    private fun applyActiveTheme() {
        val p = resolvePalette()
        bubbleView?.background = GradientDrawable().apply {
            shape = GradientDrawable.OVAL
            setColor(p.accent)
            setStroke(dp(2f), Color.WHITE)
        }
        panelView?.background = GradientDrawable().apply {
            cornerRadius = dp(14f).toFloat()
            setColor(p.cardBg)
            setStroke(dp(1.2f), p.border)
        }
        inputField?.apply {
            setTextColor(p.ink)
            setHintTextColor(p.muted)
            background = GradientDrawable().apply {
                cornerRadius = dp(10f).toFloat()
                setColor(p.inputBg)
                setStroke(dp(1f), p.border)
            }
        }
        engineBadgeView?.text = OfflineAiTutorEngine.getStatus(this).statusLabel

        fun themeChildren(v: View) {
            when (v.tag) {
                "ink" -> (v as? TextView)?.setTextColor(p.ink)
                "muted" -> (v as? TextView)?.setTextColor(p.muted)
                "header_btn" -> {
                    (v as? TextView)?.setTextColor(p.ink)
                    v.background = GradientDrawable().apply {
                        cornerRadius = dp(8f).toFloat()
                        setColor(p.inputBg)
                    }
                }
                "btn_primary" -> {
                    v.background = GradientDrawable().apply {
                        cornerRadius = dp(9f).toFloat()
                        setColor(p.accent)
                    }
                }
                "btn_secondary" -> {
                    (v as? TextView)?.setTextColor(p.ink)
                    v.background = GradientDrawable().apply {
                        cornerRadius = dp(9f).toFloat()
                        setColor(p.inputBg)
                        setStroke(dp(1f), p.border)
                    }
                }
                "output_box" -> {
                    v.background = GradientDrawable().apply {
                        cornerRadius = dp(10f).toFloat()
                        setColor(p.inputBg)
                        setStroke(dp(1f), p.border)
                    }
                }
            }
            if (v is android.view.ViewGroup) {
                for (i in 0 until v.childCount) {
                    themeChildren(v.getChildAt(i))
                }
            }
        }
        panelView?.let { themeChildren(it) }
    }

    private fun launchOcrFromOverlay() {
        val intent = Intent(this, MainActivity::class.java).apply {
            action = MainActivity.ACTION_TRIGGER_TUTOR_OCR
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        }
        startActivity(intent)
    }

    private fun triggerExplain(queryText: String) {
        val btn = explainBtnView
        val out = outputView
        val medium = AppPreferences.getStudyMedium(this)
        btn?.isEnabled = false
        out?.text = if (medium == StudyMedium.ENGLISH) {
            "⏳ Simplifying into everyday language..."
        } else {
            "⏳ आसान भाषा में तैयार किया जा रहा है..."
        }
        serviceScope.launch {
            val result = OfflineAiTutorEngine.explainInAasanBhasha(
                context = this@FloatingAiTutorService,
                rawText = queryText,
                medium = medium
            )
            out?.text = result
            engineBadgeView?.text = OfflineAiTutorEngine.getStatus(this@FloatingAiTutorService).statusLabel
            btn?.isEnabled = true
        }
    }

    @SuppressLint("ClickableViewAccessibility")
    private fun attachDragTouchListener(view: View, onTap: (() -> Unit)?) {
        var initialX = 0
        var initialY = 0
        var touchX = 0f
        var touchY = 0f
        var moved = false

        view.setOnTouchListener { _, event ->
            val params = layoutParams ?: return@setOnTouchListener false
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    initialX = params.x
                    initialY = params.y
                    touchX = event.rawX
                    touchY = event.rawY
                    moved = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = (event.rawX - touchX).roundToInt()
                    val dy = (event.rawY - touchY).roundToInt()
                    if (abs(dx) > 6 || abs(dy) > 6) moved = true
                    params.x = (initialX + dx).coerceIn(0, resources.displayMetrics.widthPixels - dp(48f))
                    params.y = (initialY + dy).coerceIn(dp(24f), resources.displayMetrics.heightPixels - dp(64f))
                    runCatching { windowManager?.updateViewLayout(rootView, params) }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (!moved) onTap?.invoke()
                    true
                }
                else -> false
            }
        }
    }

    companion object {
        private const val TAG = "FloatingAiTutorService"
        const val ACTION_START = "com.bseb.revisionnotes.action.FLOATING_AI_START"
        const val ACTION_STOP = "com.bseb.revisionnotes.action.FLOATING_AI_STOP"
        const val ACTION_OPEN_WITH_TEXT = "com.bseb.revisionnotes.action.FLOATING_AI_OPEN_TEXT"
        const val ACTION_PUSH_OCR_TEXT = "com.bseb.revisionnotes.action.FLOATING_AI_PUSH_OCR"
        const val ACTION_REFRESH_THEME = "com.bseb.revisionnotes.action.FLOATING_AI_REFRESH_THEME"
        const val EXTRA_TEXT = "extra_tutor_text"

        @Volatile
        var isRunning: Boolean = false
            private set

        fun start(context: Context, initialText: String = "") {
            val intent = Intent(context, FloatingAiTutorService::class.java).apply {
                action = if (initialText.isNotBlank()) ACTION_OPEN_WITH_TEXT else ACTION_START
                if (initialText.isNotBlank()) putExtra(EXTRA_TEXT, initialText)
            }
            context.startService(intent)
        }

        fun stop(context: Context) {
            val intent = Intent(context, FloatingAiTutorService::class.java).apply {
                action = ACTION_STOP
            }
            context.startService(intent)
        }

        fun pushOcrText(context: Context, recognizedText: String) {
            if (!isRunning) return
            val intent = Intent(context, FloatingAiTutorService::class.java).apply {
                action = ACTION_PUSH_OCR_TEXT
                putExtra(EXTRA_TEXT, recognizedText)
            }
            context.startService(intent)
        }

        fun refreshThemeIfRunning(context: Context) {
            if (!isRunning) return
            val intent = Intent(context, FloatingAiTutorService::class.java).apply {
                action = ACTION_REFRESH_THEME
            }
            context.startService(intent)
        }
    }
}
