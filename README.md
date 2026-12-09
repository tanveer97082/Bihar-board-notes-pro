# BSEB Notes Studio

BSEB Notes Studio is an offline-first study and exam-preparation app for Bihar School Examination Board (BSEB) Class 12 students. It combines chapter notes, practice tests, model papers, and A4 print/PDF tools in a native Android app, with a Vite-based web preview at the repository root.

## Subjects

The app supports six subjects:

- Biology (जीव विज्ञान)
- Physics (भौतिकी)
- Chemistry (रसायन विज्ञान)
- Mathematics (गणित)
- English (अंग्रेजी)
- Urdu (اردو), including right-to-left text and Nastaliq font support

Study content is bundled in modular JSON assets. Chapter notes, model papers, and practice question banks are separated by subject so the app can load selected material on demand.

## Features

- **Test Dashboard:** Study progress, chapter mastery, bookmarks, streaks, and recent activity.
- **A4 Notes & PDF:** Chapter, unit, or book notes with configurable content filters, page orientation, columns, typography, margins, and color mode.
- **Print Studio smart tools:** Formula and equation sheets for Physics and Mathematics, plus a Physics units, dimensions, and constants reference.
- **A4 preview:** Optional physical-scale page preview with millimeter rulers, followed by Android's print-to-PDF workflow.
- **Live Test & Sets:** Practice questions, timed exam simulations, instant-feedback practice, and model papers.
- **Settings:** Theme, reading, PDF, backup/restore, storage, and manual GitHub release update controls.
- **Offline-first:** Notes and practice assets are packaged with the app; an internet connection is only needed for update checks and downloads.

## Repository layout

- `android/` — Native Android app (Kotlin, Java, XML, and Gradle).
- `android/app/src/main/assets/exam_portal.html` — Dashboard and test UI hosted in Android WebViews.
- `android/app/src/main/assets/notes_data/` — Subject index and modular notes, model paper, and practice assets.
- `src/` and `index.html` — Vite/TypeScript web preview.
- `public/notes_data/` and `public/fonts/` — Static JSON and Urdu font assets served by Vite for local and hosted previews.
- `.github/workflows/build-apk.yml` — Builds and publishes the signed Android release APK.

## Build the Android app

Requirements:

- JDK 21
- Android SDK Platform 35 and Android Build Tools 35.0.0
- Android SDK licenses accepted

Build a debug APK:

```bash
cd android
./gradlew assembleDebug
```

The APK is written to:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

For a signed release build, configure the signing values consumed by `android/app/build.gradle.kts` (`KEYSTORE_FILE`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, and `KEY_PASSWORD`, or their `ANDROID_*` equivalents) and run:

```bash
cd android
./gradlew assembleRelease
```

Do not commit keystores or signing passwords.

## Web preview

The root web preview uses Node.js and npm-compatible scripts:

```bash
npm install
npm run dev
```

Other available scripts:

```bash
npm run build
npm run lint
npm run preview
```

## GitHub Actions releases

Pushing to `main` or manually starting **Build Native Android APK (BSEB Notes Studio)** runs `.github/workflows/build-apk.yml`. The workflow builds and verifies a signed release APK, uploads it as a workflow artifact, and attaches it to a GitHub Release. Release version names use the build timestamp in India Standard Time (`yyyy.MM.dd.HHmmss`); Android version codes use the workflow run number.

Configure these repository Actions secrets for signed releases:

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`
