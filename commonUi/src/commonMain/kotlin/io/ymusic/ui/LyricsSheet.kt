package io.ymusic.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import io.ymusic.player.PlayableItem
import kmphttp.KmpHttpClient
import kmphttp.RequestBuilder
import kmphttp.create
import kmphttp.utf8String
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.IO
import kotlinx.coroutines.withContext
import okio.use

/**
 * GaanaPlay lyrics (v1.8): the Lyrics pill used to be a dead label. It now opens
 * this sheet, which fetches plain lyrics from LRCLIB (free, no key) by the
 * cleaned song title and shows them in-app over the blur. No match / offline
 * falls back to a Google lyrics search link.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
internal fun LyricsSheet(item: PlayableItem?, onDismiss: () -> Unit) {
    var lyrics by remember(item?.displayTitle) { mutableStateOf<String?>(null) }
    var loading by remember(item?.displayTitle) { mutableStateOf(true) }
    val uriHandler = LocalUriHandler.current
    LaunchedEffect(item?.displayTitle) {
        loading = true
        lyrics = item?.let { fetchLyrics(it.displayTitle) }
        loading = false
    }
    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        containerColor = Color.Black.copy(alpha = 0.45f),
    ) {
        Column(
            Modifier.fillMaxWidth().navigationBarsPadding()
                .padding(start = 24.dp, end = 24.dp, bottom = 24.dp),
        ) {
            Text(
                item?.displayTitle.orEmpty(),
                style = TextStyle(fontSize = 20.sp, fontWeight = FontWeight.Bold, color = Color.White),
            )
            Text(
                "Lyrics",
                style = TextStyle(fontSize = 13.sp, color = Color.White.copy(alpha = 0.85f)),
                modifier = Modifier.padding(top = 2.dp, bottom = 14.dp),
            )
            when {
                loading -> CircularProgressIndicator(color = Color.White)
                lyrics != null -> Text(
                    lyrics.orEmpty(),
                    style = TextStyle(fontSize = 17.sp, lineHeight = 26.sp, color = Color.White),
                    modifier = Modifier.fillMaxWidth().heightIn(max = 520.dp)
                        .verticalScroll(rememberScrollState()),
                )
                else -> Column {
                    Text(
                        "Lyrics not found for this song.",
                        style = TextStyle(fontSize = 16.sp, color = Color.White),
                    )
                    Text(
                        "Search lyrics on Google",
                        style = TextStyle(
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = DesignColors.Accent,
                        ),
                        modifier = Modifier.padding(top = 14.dp),
                    )
                    // The whole fallback line above is the affordance; tapping the sheet's
                    // search text is handled by the button row below for a bigger target.
                    Box(
                        Modifier.fillMaxWidth().padding(top = 6.dp),
                    ) {
                        Text(
                            "Open search ›",
                            style = TextStyle(fontSize = 15.sp, color = Color.White),
                            modifier = Modifier
                                .clickable {
                                    item?.let { uriHandler.openUri(lyricsSearchUrl(it)) }
                                }
                                .padding(vertical = 8.dp),
                        )
                    }
                }
            }
        }
    }
}

/** "Bom Diggy Diggy (VIDEO) | Zack Knight | ..." -> "Bom Diggy Diggy" for the search. */
internal fun cleanLyricsTitle(title: String): String =
    title.substringBefore('|')
        .replace(Regex("""\([^)]*\)"""), " ")
        .replace(Regex("""\[[^\]]*]"""), " ")
        .replace(Regex("""(?i)\b(full video|official video|lyrical|lyrics|video song|hd|4k)\b"""), " ")
        .replace(Regex("""\s+"""), " ")
        .trim()

private val lyricsClient: KmpHttpClient by lazy {
    KmpHttpClient.create { defaultExecuteTimeout = APP_HTTP_TIMEOUT }
}

private suspend fun fetchLyrics(title: String): String? {
    val query = cleanLyricsTitle(title)
    if (query.isBlank()) return null
    val url = "https://lrclib.net/api/search?q=${percentEncode(query)}"
    return try {
        withContext(Dispatchers.IO) {
            val request = RequestBuilder().url(url)
                .header("User-Agent", "GaanaPlay")
                .get().build()
            lyricsClient.execute(request).use { response ->
                if (!response.isSuccessful) null else parsePlainLyrics(response.body.utf8String())
            }
        }
    } catch (e: Exception) {
        null
    }
}

/** First non-null "plainLyrics" in the LRCLIB search JSON, unescaped. */
internal fun parsePlainLyrics(json: String): String? {
    var from = 0
    while (true) {
        val key = json.indexOf("\"plainLyrics\"", from)
        if (key < 0) return null
        val colon = json.indexOf(':', key)
        if (colon < 0) return null
        var i = colon + 1
        while (i < json.length && json[i].isWhitespace()) i++
        if (json.startsWith("null", i)) {
            from = i + 4
            continue
        }
        if (i >= json.length || json[i] != '"') return null
        val out = StringBuilder()
        i++
        while (i < json.length) {
            val c = json[i]
            when {
                c == '"' -> return out.toString().takeIf { it.isNotBlank() }
                c == '\\' && i + 1 < json.length -> {
                    when (val esc = json[i + 1]) {
                        'n' -> out.append('\n')
                        't' -> out.append('\t')
                        'r' -> out.append('\r')
                        'u' -> {
                            val hex = json.substring(i + 2, minOf(i + 6, json.length))
                            hex.toIntOrNull(16)?.let { out.append(it.toChar()) }
                            i += 4
                        }
                        else -> out.append(esc)
                    }
                    i += 2
                }
                else -> {
                    out.append(c)
                    i++
                }
            }
        }
        return out.toString().takeIf { it.isNotBlank() }
    }
}
