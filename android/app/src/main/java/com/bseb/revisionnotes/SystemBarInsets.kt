package com.bseb.revisionnotes

import android.view.View
import android.view.Window
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat

internal object SystemBarInsets {
    fun apply(window: Window, root: View, header: View, bottomInsetView: View? = null) {
        WindowCompat.setDecorFitsSystemWindows(window, false)

        val headerParams = header.layoutParams
        val headerHeight = headerParams.height
        val headerPaddingLeft = header.paddingLeft
        val headerPaddingTop = header.paddingTop
        val headerPaddingRight = header.paddingRight
        val headerPaddingBottom = header.paddingBottom
        val bottomPaddingLeft = bottomInsetView?.paddingLeft ?: 0
        val bottomPaddingTop = bottomInsetView?.paddingTop ?: 0
        val bottomPaddingRight = bottomInsetView?.paddingRight ?: 0
        val bottomPaddingBottom = bottomInsetView?.paddingBottom ?: 0

        ViewCompat.setOnApplyWindowInsetsListener(root) { _, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            headerParams.height = if (headerHeight >= 0) headerHeight + systemBars.top else headerHeight
            header.layoutParams = headerParams
            header.setPadding(
                headerPaddingLeft,
                headerPaddingTop + systemBars.top,
                headerPaddingRight,
                headerPaddingBottom
            )
            bottomInsetView?.setPadding(
                bottomPaddingLeft,
                bottomPaddingTop,
                bottomPaddingRight,
                bottomPaddingBottom + systemBars.bottom
            )
            insets
        }
        ViewCompat.requestApplyInsets(root)
    }
}
