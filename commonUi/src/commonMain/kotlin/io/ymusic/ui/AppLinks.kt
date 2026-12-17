package io.ymusic.ui

import io.ymusic.remoteconfig.RemoteConfigData

/** GaanaPlay links. No website, Telegram or feedback links. */
internal class AppLinks(config: RemoteConfigData?) {
    val website: String = "https://github.com/dskmadargachi/gaanaplay"
    val telegram: String = ""
    val feedbackEmail: String = ""
    val feedbackIssue: String = ""
    val sourceCode: String = "https://github.com/dskmadargachi/gaanaplay"
    val terms: String = "https://github.com/dskmadargachi/gaanaplay/blob/main/LICENSE"
    val changelog: String = "https://github.com/dskmadargachi/gaanaplay/releases"
}
