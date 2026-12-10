import java.io.File
import java.util.Properties
import java.time.ZoneId
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import org.gradle.api.GradleException

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val keystorePropertiesFile = rootProject.file("keystore.properties")
val keystoreProperties = Properties().apply {
    if (keystorePropertiesFile.exists()) {
        keystorePropertiesFile.inputStream().use { load(it) }
    }
}
val environment = System.getenv()
fun configuredSigningValue(vararg candidates: String?): String? =
    candidates.firstOrNull { !it.isNullOrBlank() }

val keystorePath = configuredSigningValue(
    environment["KEYSTORE_FILE"],
    environment["ANDROID_KEYSTORE_PATH"],
    project.findProperty("KEYSTORE_FILE")?.toString(),
    project.findProperty("ANDROID_KEYSTORE_PATH")?.toString(),
    keystoreProperties.getProperty("KEYSTORE_FILE"),
    keystoreProperties.getProperty("storeFile")
)
val keystorePassword = configuredSigningValue(
    environment["KEYSTORE_PASSWORD"],
    environment["ANDROID_KEYSTORE_PASSWORD"],
    project.findProperty("KEYSTORE_PASSWORD")?.toString(),
    project.findProperty("ANDROID_KEYSTORE_PASSWORD")?.toString(),
    keystoreProperties.getProperty("KEYSTORE_PASSWORD"),
    keystoreProperties.getProperty("storePassword")
)
val releaseKeyAlias = configuredSigningValue(
    environment["KEY_ALIAS"],
    environment["ANDROID_KEY_ALIAS"],
    project.findProperty("KEY_ALIAS")?.toString(),
    project.findProperty("ANDROID_KEY_ALIAS")?.toString(),
    keystoreProperties.getProperty("KEY_ALIAS"),
    keystoreProperties.getProperty("keyAlias")
)
val releaseKeyPassword = configuredSigningValue(
    environment["KEY_PASSWORD"],
    environment["ANDROID_KEY_PASSWORD"],
    project.findProperty("KEY_PASSWORD")?.toString(),
    project.findProperty("ANDROID_KEY_PASSWORD")?.toString(),
    keystoreProperties.getProperty("KEY_PASSWORD"),
    keystoreProperties.getProperty("keyPassword")
)

android {
    namespace = "com.bseb.revisionnotes"
    compileSdk = 35

    val githubRunNumber = (System.getenv("ANDROID_BUILD_NUMBER") ?: System.getenv("GITHUB_RUN_NUMBER"))
        ?.toIntOrNull()
        ?.takeIf { it > 0 }
        ?: 1

    defaultConfig {
        applicationId = "com.bseb.revisionnotes"
        minSdk = 24
        targetSdk = 35
        versionCode = 100_000 + githubRunNumber
        versionName = environment["ANDROID_VERSION_NAME"]
            ?.takeIf { it.matches(Regex("\\d{4}\\.\\d{2}\\.\\d{2}\\.\\d{6}")) }
            ?: ZonedDateTime.now(ZoneId.of("Asia/Kolkata"))
                .format(DateTimeFormatter.ofPattern("yyyy.MM.dd.HHmmss"))

        val supabaseUrl = configuredSigningValue(
            environment["SUPABASE_URL"],
            project.findProperty("SUPABASE_URL")?.toString(),
            keystoreProperties.getProperty("SUPABASE_URL")
        ).orEmpty().replace("\"", "\\\"")
        val supabaseAnonKey = configuredSigningValue(
            environment["SUPABASE_ANON_KEY"],
            project.findProperty("SUPABASE_ANON_KEY")?.toString(),
            keystoreProperties.getProperty("SUPABASE_ANON_KEY")
        ).orEmpty().replace("\"", "\\\"")
        val masterOwnerPinHash = configuredSigningValue(
            environment["MASTER_OWNER_PIN_HASH"],
            project.findProperty("MASTER_OWNER_PIN_HASH")?.toString(),
            keystoreProperties.getProperty("MASTER_OWNER_PIN_HASH")
        ).orEmpty().replace("\"", "\\\"")

        buildConfigField("String", "SUPABASE_URL", "\"$supabaseUrl\"")
        buildConfigField("String", "SUPABASE_ANON_KEY", "\"$supabaseAnonKey\"")
        buildConfigField("String", "MASTER_OWNER_PIN_HASH", "\"$masterOwnerPinHash\"")

        vectorDrawables {
            useSupportLibrary = true
        }
    }

    val hasAllSigning = keystorePath != null &&
        keystorePassword != null &&
        releaseKeyAlias != null &&
        releaseKeyPassword != null
    val hasAnySigning = keystorePath != null ||
        keystorePassword != null ||
        releaseKeyAlias != null ||
        releaseKeyPassword != null

    if (hasAnySigning && !hasAllSigning) {
        throw GradleException(
            "Incomplete release signing configuration. Set KEYSTORE_FILE, KEYSTORE_PASSWORD, KEY_ALIAS, and KEY_PASSWORD (or ANDROID_* equivalents)."
        )
    }
    if (keystorePath != null && !file(keystorePath).isFile) {
        throw GradleException("Configured release keystore file does not exist: $keystorePath")
    }

    signingConfigs {
        create("release") {
            if (keystorePath != null) storeFile = file(keystorePath)
            if (keystorePassword != null) storePassword = keystorePassword
            if (releaseKeyAlias != null) keyAlias = releaseKeyAlias
            if (releaseKeyPassword != null) keyPassword = releaseKeyPassword
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            if (hasAllSigning) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
        debug {
            isMinifyEnabled = false
            applicationIdSuffix = ".debug"
        }
    }

    lint {
        abortOnError = true
        checkReleaseBuilds = true
        warningsAsErrors = false
        error += listOf(
            "TrustAllX509TrustManager",
            "BadHostnameVerifier",
            "WebViewClientOnReceivedSslError",
            "AllowBackup",
            "WorldReadableFiles",
            "WorldWriteableFiles",
            "UnsafeProtectedBroadcastReceiver"
        )
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        viewBinding = true
        buildConfig = true
    }

    packaging {
        jniLibs {
            pickFirsts += listOf("**/libc++_shared.so")
        }
        resources {
            excludes += listOf(
                "/META-INF/{AL2.0,LGPL2.1}",
                "META-INF/*.kotlin_module",
                "META-INF/DEPENDENCIES",
                "META-INF/LICENSE*",
                "META-INF/NOTICE*"
            )
        }
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1")

    // On-device OCR (Unbundled Google Play Services ML Kit: Latin + Hindi Devanagari, zero base APK bloat)
    implementation("com.google.android.gms:play-services-mlkit-text-recognition:19.0.1")
    implementation("com.google.android.gms:play-services-mlkit-text-recognition-devanagari:16.0.1")

    // On-demand Urdu (Nastaliq/Arabic) OCR runtime (urd.traineddata ~4.5 MB downloaded to filesDir/tessdata/ on first Urdu scan)
    implementation("cz.adaptech.tesseract4android:tesseract4android:4.7.0")

    // Optional on-device Small AI Tutor runtime (weights downloaded on demand to filesDir/ai_models/)
    implementation("com.google.mediapipe:tasks-genai:0.10.22")
}

val bundledAssetsRootDir = layout.projectDirectory.dir("src/main/assets").asFile

val verifyBundledWebAssets by tasks.registering {
    group = "verification"
    description = "Verifies that exam_portal.html, fonts, and all 7 BSEB offline notes_data subjects exist before building APK."
    val assetsRoot = bundledAssetsRootDir
    doLast {
        val requiredFiles = listOf(
            "exam_portal.html",
            "fonts/NotoNastaliqUrdu.ttf",
            "notes_data/subjects_index.json",
            "notes_data/model_papers/index.json"
        )
        requiredFiles.forEach { rel ->
            val f = File(assetsRoot, rel)
            if (!f.isFile || f.length() == 0L) {
                throw GradleException("Missing or empty bundled Android asset: src/main/assets/$rel")
            }
        }
        val requiredSubjects = listOf("biology", "physics", "chemistry", "mathematics", "hindi", "english", "urdu")
        requiredSubjects.forEach { sub ->
            val subDir = File(assetsRoot, "notes_data/$sub")
            val jsonCount = subDir.listFiles()?.count { it.isFile && it.name.endsWith(".json") } ?: 0
            if (jsonCount == 0) {
                throw GradleException("Missing offline chapter JSONs in src/main/assets/notes_data/$sub")
            }
            val modelFile = File(assetsRoot, "notes_data/model_papers/$sub.json")
            if (!modelFile.isFile || modelFile.length() == 0L) {
                throw GradleException("Missing model paper bank: src/main/assets/notes_data/model_papers/$sub.json")
            }
            val practiceFile = File(assetsRoot, "notes_data/practice_bank/$sub.json")
            if (!practiceFile.isFile || practiceFile.length() == 0L) {
                throw GradleException("Missing practice bank: src/main/assets/notes_data/practice_bank/$sub.json")
            }
        }
    }
}

tasks.named("preBuild").configure {
    dependsOn(verifyBundledWebAssets)
}
