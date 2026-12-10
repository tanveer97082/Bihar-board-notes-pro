# AbhyasOS — BSEB Notes Studio

**AbhyasOS (BSEB Notes Studio)** (`com.abhyasos.app`) is an offline-first study, practice, and exam-preparation platform for Bihar School Examination Board (BSEB) Class 12 students. It combines structured chapter notes, A4 Print/PDF Studio, 6-mode Quick Revision, timed CBT model exams, on-device OCR & AI Tutor, Focus Shield, and optional Firebase community sync in a native Android app with a Vite/TypeScript web preview.

## Screenshots

| Dashboard & Live Mega Test | Test History & Analytics | A4 Performance Scorecard PDF |
| :---: | :---: | :---: |
| <img src="public/assets/aistudio/Screenshot_20261210_145830_b31f73c9.jpg" alt="AbhyasOS Dashboard with Live Mega Test, Leaderboard & Exam Countdown" width="240" /> | <img src="public/assets/aistudio/Screenshot_20261210_143947_d66e5095.jpg" alt="Test History and Performance Analytics" width="240" /> | <img src="public/assets/aistudio/Screenshot_20261210_144013_db54400d.jpg" alt="Printable Pure-White A4 Performance Scorecard PDF" width="240" /> |

## Subjects

The app supports **7 BSEB Class 12 subjects** (with Hindi/English medium toggle for Science & Math):

- **Biology** (जीव विज्ञान)
- **Physics** (भौतिकी)
- **Chemistry** (रसायन विज्ञान)
- **Mathematics** (गणित)
- **Hindi** (हिंदी)
- **English** (अंग्रेजी)
- **Urdu** (اردو) — including full RTL layout and bundled Nastaliq font (`NotoNastaliqUrdu.ttf`)

Study content is packaged in modular JSON assets (`notes_data/`) separated by subject, model papers, practice banks, and NCERT topic taxonomy so material loads on demand offline.

## Key Features

- **Test Dashboard & Exam Countdown:** Board readiness tracker, chapter mastery, D3 analytics, 7-day study streak, daily 3-step targets, and subject-wise BSEB 2027 countdown.
- **A4 Notes & Pure-White Print Studio:** Chapter, unit, or full-book A4 notes with configurable columns (1/2/3), portrait/landscape orientation, physical millimeter rulers, typography/margins, ink modes, and Android print/silent-PDF export (always `#FFFFFF` pure white).
- **NCERT / BSEB E-Books:** In-app chapter PDF catalog, verified download manager, and native `PdfRenderer` viewer.
- **6-Mode Quick Revision & Diagram Lab:** Spaced flashcards, due-today queue, weak-topic drills, rapid sprints, match pairs, true/false, and interactive SVG diagram quizzes.
- **Live CBT Test Engine & OMR Mode:** Fullscreen exam mode with optional screen-pinning & DND lock, 50% BSEB choice-cap enforcement (35/70 & 50/100), subjective rubric/AI grading, and printable A4 scorecards.
- **On-Device AI Tutor & OCR:** Optional downloadable MediaPipe small AI model, floating AI tutor bubble, ML Kit (Latin + Devanagari) + Tesseract (Urdu) camera/gallery/screen-crop OCR, and offline TTS.
- **Focus Shield & Home Widget:** Accessibility-based Instagram Reels / YouTube Shorts blocker with quick tile and home-screen countdown widget.
- **Zero-Login Leaderboard & Firebase Cloud:** Optional Bihar district/All-Bihar leaderboard, Live Mega Tests, and Bring-Your-Own-Backend (BYOB) personal Firebase vault.
- **Live OTA & GitHub Releases:** Silent OTA bundle sync (`ota_manifest.json`) and signed GitHub Release APK updates.

## Repository Layout

```text
├── android/app/src/main/
│   ├── java/com/bseb/revisionnotes/
│   │   ├── MainActivity.kt              # App lifecycle & thin @JavascriptInterface bridge facade
│   │   ├── SettingsActivity.kt          # Modular settings host activity
│   │   ├── AppPreferences.kt            # SharedPreferences core + prefs/ extensions
│   │   ├── PrintOptimizerManager.kt     # A4 document builder + print/ builders
│   │   ├── main/                        # Feature extensions (notes, ebooks, OCR, notices, updates)
│   │   │   └── bridge/                  # WebAppBridge implementation handlers
│   │   ├── settings/                    # Per-card settings controllers
│   │   ├── prefs/                       # Study/Backup & Focus/Cloud preference extensions
│   │   ├── print/                       # PrintCssBuilder, PrintScriptBuilder, PrintMathSanitizer
│   │   └── theme/                       # Unified NativeThemePaletteResolver
│   ├── res/layout/                      # Modular XML layouts using <include> branches
│   └── assets/
│       ├── exam_portal.html             # Offline WebView shell
│       ├── portal/                      # Modular exam_portal.css & exam_portal.js
│       └── notes_data/                  # Offline subject JSONs, model papers & practice banks
├── src/
│   ├── main.ts                          # Web preview entry & portal controller
│   ├── style.css & src/styles/          # Modular CSS entry + 8 ordered domain partials
│   ├── services/                        # Firebase Master, BYOB Vault, Topper, Admin & Crash services
│   ├── ui/                              # Brand & Firebase cloud UI panels/modals
│   ├── data/                            # Timetables, community sync, taxonomy & mastery tools
│   ├── types/                           # Shared TypeScript interfaces
│   └── utils/                           # Math sanitizer, safe storage, blueprint & theme helpers
├── scripts/
│   ├── sync-and-manifest.mjs            # Syncs notes_data to public/ and updates ota_manifest.json
│   └── security-check.mjs               # Manifest, FileProvider, R8, CI & code security checks
└── .github/workflows/build-apk.yml      # CI security checks, lint, signed release APK & GitHub Release
```

## Build the Android App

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

## Web Preview

The root web preview uses Node.js and npm scripts:

```bash
npm install
npm run dev
```

Verification & build scripts:

```bash
npm run lint
npm run build
node scripts/sync-and-manifest.mjs --check
npm run security:check
```

## GitHub Actions Releases

Pushing to `main` or manually starting **Build Native Android APK (BSEB Notes Studio)** runs `.github/workflows/build-apk.yml`. The workflow runs web/asset/security gates, builds and verifies the signed release APK (`com.abhyasos.app`), uploads it as an artifact, and publishes a GitHub Release.

Configure these repository Actions secrets for signed releases:

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`
