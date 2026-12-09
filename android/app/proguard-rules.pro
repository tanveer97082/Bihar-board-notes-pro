-keepattributes *Annotation*,JavascriptInterface,Signature,InnerClasses,EnclosingMethod

-keepclassmembers class com.bseb.revisionnotes.MainActivity$WebAppBridge {
    @android.webkit.JavascriptInterface <methods>;
    public *;
}

-keep class com.bseb.revisionnotes.MainActivity$WebAppBridge { *; }

-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

-keep class com.bseb.revisionnotes.PdfExportHelper { *; }
-keep class com.bseb.revisionnotes.StoragePermissionHelper { *; }
-keep class com.bseb.revisionnotes.OfflineAiTutorEngine { *; }
-keep class com.bseb.revisionnotes.MlKitOcrHelper { *; }
-keep class com.bseb.revisionnotes.UrduOcrHelper { *; }
-keep class com.bseb.revisionnotes.OfflineTtsManager { *; }
-keep class com.bseb.revisionnotes.FloatingAiTutorService { *; }
-keep class com.google.mediapipe.tasks.genai.** { *; }
-dontwarn com.google.mediapipe.**
-keep class com.googlecode.tesseract.** { *; }
-keep class com.googlecode.leptonica.** { *; }
-dontwarn com.googlecode.tesseract.**
-dontwarn com.googlecode.leptonica.**
