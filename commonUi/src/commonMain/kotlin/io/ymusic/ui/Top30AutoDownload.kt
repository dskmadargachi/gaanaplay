package io.ymusic.ui

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import io.ymusic.download.DownloadFormat
import io.ymusic.download.DownloadKind
import io.ymusic.dynamicengine.yt.YtFeedItem
import io.ymusic.dynamicengine.yt.extractMusicCharts
import kotlinx.coroutines.delay

/**
 * GaanaPlay offline pack: on launch (network needed for the charts fetch, so this
 * effectively runs when online/WiFi), enqueue the most-played chart songs until
 * 30 are downloaded/queued. Existing downloads are never re-downloaded, and the
 * total is capped at 30 to respect storage. Files land in the private GaanaPlay
 * folder (see the Android shell's downloadFolder) — app-only, offline playable
 * from Downloads/Library.
 */
@Composable
internal fun Top30AutoDownload(graph: AppGraph) {
    LaunchedEffect(graph) {
        val downloads = graph.downloads ?: return@LaunchedEffect
        delay(6_000)
        runCatching {
            val existing = downloads.snapshot()
                .filter { it.state.isActive || it.state.name == "COMPLETED" || it.state.name == "PAUSED" }
            if (existing.size >= 30) return@runCatching
            val have = existing.map { it.videoId }.toMutableSet()
            val preset = graph.quickDownload.value
            val audioPreset = if (preset.format.kind == DownloadKind.AUDIO) preset
                else preset.copy(format = DownloadFormat.AUDIO_WEBM, height = null)
            var continuation: String? = null
            var guard = 0
            while (have.size < 30 && guard++ < 4) {
                val page = graph.engines.extractMusicCharts(continuation, graph.logger?.fork("top30"))
                val songs = page.sections.flatMap { it.items }
                    .filter { it.kind == YtFeedItem.KIND_VIDEO && it.id.isNotBlank() && it.id !in have }
                for (song in songs) {
                    if (have.size >= 30) break
                    downloads.enqueue(audioPreset.request(song))
                    have += song.id
                }
                continuation = page.continuation ?: break
                if (songs.isEmpty()) break
            }
        }
    }
}
