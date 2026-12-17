package io.ymusic.ui

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ColorMatrix
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import io.ymusic.player.Player

/**
 * GaanaPlay full-screen blur (v1.6): the WHOLE screen background is the current
 * artwork, blurred and colour-saturated, edge-to-edge — behind the status bar,
 * header, content, mini player and bottom nav. No header strip, no black bands.
 * Animated: slow zoom + drifting palette glows. A gentle dark gradient keeps
 * text readable while the colour stays visible top to bottom.
 * Modifier.blur is a no-op below API 31, so the saturated artwork + palette
 * radial glows carry the effect on every device.
 */
@Composable
internal fun FullScreenArtBlur(player: Player, modifier: Modifier = Modifier) {
    val queue by player.queue.collectAsStateWithLifecycle()
    val url = queue.currentItem?.displayThumbnailUrl
    val loader = LocalImageLoader.current
    var bitmap by remember { mutableStateOf<ImageBitmap?>(null) }
    var shownUrl by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(url, loader) {
        if (url == null || loader == null) return@LaunchedEffect
        if (shownUrl == url && bitmap != null) return@LaunchedEffect
        val request = artImageRequest(url, 720, 720)
        val loaded = loader.peek(request) ?: loader.loadOrNull(request)
        if (loaded != null) {
            bitmap = loaded
            shownUrl = url
        }
    }
    val t by rememberInfiniteTransition().animateFloat(
        initialValue = 0f, targetValue = 1f,
        animationSpec = infiniteRepeatable(tween(9000, easing = FastOutSlowInEasing), repeatMode = RepeatMode.Reverse),
    )
    val palette = remember(bitmap) {
        bitmap?.let { thumbnailPalette(it) }?.takeIf { it.isNotEmpty() }
            ?: listOf(Color(0xFFFF2A3C), Color(0xFF9B30FF), Color(0xFF1E90FF))
    }
    Box(modifier.fillMaxSize().background(Color.Black)) {
        val art = bitmap
        if (art != null) {
            Image(
                art,
                contentDescription = null,
                modifier = Modifier.fillMaxSize()
                    .graphicsLayer {
                        val s = 1.35f + 0.18f * t
                        scaleX = s; scaleY = s
                        translationX = (t - 0.5f) * 60f
                        translationY = (0.5f - t) * 40f
                    }
                    .blur(72.dp),
                contentScale = ContentScale.Crop,
                colorFilter = ColorFilter.colorMatrix(
                    ColorMatrix(
                        floatArrayOf(
                            1.9f, -0.45f, -0.45f, 0f, 0f,
                            -0.45f, 1.9f, -0.45f, 0f, 0f,
                            -0.45f, -0.45f, 1.9f, 0f, 0f,
                            0f, 0f, 0f, 1f, 0f,
                        ),
                    ),
                ),
            )
        }
        // Drifting palette glows over the whole screen (top, middle, bottom).
        Canvas(Modifier.fillMaxSize()) {
            palette.forEachIndexed { i, c ->
                val cx = size.width * (0.20f + 0.30f * i + 0.12f * (t - 0.5f) * if (i % 2 == 0) 1f else -1f)
                val cy = size.height * (0.12f + 0.38f * i)
                drawRect(
                    brush = Brush.radialGradient(
                        colors = listOf(c.copy(alpha = 0.62f), c.copy(alpha = 0.28f), Color.Transparent),
                        center = Offset(cx, cy),
                        radius = size.width * 1.05f,
                    ),
                )
            }
        }
        // Readability gradient only — colour must stay visible the full height.
        Box(
            Modifier.fillMaxSize().background(
                Brush.verticalGradient(
                    listOf(
                        Color.Black.copy(alpha = 0.10f),
                        Color.Black.copy(alpha = 0.18f),
                        Color.Black.copy(alpha = 0.30f),
                        Color.Black.copy(alpha = 0.42f),
                    ),
                ),
            ),
        )
    }
}
