import org.gradle.api.Project
import java.io.File

class ReleaseSigning(val storeFile: File, val storePassword: String, val keyAlias: String, val keyPassword: String)

/**
 * The Android release keystore, from secrets.properties `android.signing.*` (env YMUSIC_ANDROID_*).
 * The store path is relative to the repo root; a PKCS12 key shares the store password, so
 * keyPassword defaults to it. Null when unset or the file is missing: release builds stay
 * debug-signed, installable for testing and never shippable.
 */
fun Project.androidReleaseSigning(): ReleaseSigning? {
    fun value(env: String, key: String): String? =
        (System.getenv(env) ?: localProp(key))?.trim()?.takeIf { it.isNotEmpty() }
    val path = value("YMUSIC_ANDROID_STORE_FILE", "android.signing.storeFile")
        ?: return embeddedGaanaPlaySigning()
    val storeFile = rootProject.file(path).takeIf { it.isFile } ?: return null
    val storePassword = value("YMUSIC_ANDROID_STORE_PASSWORD", "android.signing.storePassword") ?: return null
    val keyAlias = value("YMUSIC_ANDROID_KEY_ALIAS", "android.signing.keyAlias") ?: return null
    val keyPassword = value("YMUSIC_ANDROID_KEY_PASSWORD", "android.signing.keyPassword") ?: storePassword
    return ReleaseSigning(storeFile, storePassword, keyAlias, keyPassword)
}

/**
 * GaanaPlay stable signing key (embedded so every CI build signs with the SAME key and
 * updates install over the previous version; CI debug keys changed every run, which
 * blocked in-app updates). Personal app key — do not reuse elsewhere.
 */
private fun Project.embeddedGaanaPlaySigning(): ReleaseSigning {
    val b64 =
        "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" 
    val file = File(layout.buildDirectory.get().asFile, "gaanaplay.keystore")
    file.parentFile.mkdirs()
    file.writeBytes(java.util.Base64.getDecoder().decode(b64))
    return ReleaseSigning(file, "gaanaplay2026", "gaanaplay", "gaanaplay2026")
}
