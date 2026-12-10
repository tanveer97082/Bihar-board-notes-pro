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
-keep class com.bseb.revisionnotes.FirebaseCommunityStore { *; }
-keep class com.bseb.revisionnotes.FloatingAiTutorService { *; }
-keep class com.google.mediapipe.tasks.genai.** { *; }
-keep class com.google.mediapipe.framework.** { *; }
-dontwarn com.google.mediapipe.**
-keep class com.google.mlkit.** { *; }
-dontwarn com.google.mlkit.**
-keep class com.googlecode.tesseract.** { *; }
-keep class com.googlecode.leptonica.** { *; }
-dontwarn com.googlecode.tesseract.**
-dontwarn com.googlecode.leptonica.**

# AutoValue / JavaPoet shaded annotation-processor classes are compile-time only
# (javax.lang.model.* is part of the JDK, not the Android runtime) and must not fail R8.
-dontwarn javax.lang.model.**
-dontwarn autovalue.shaded.**
-dontwarn com.google.auto.value.**
-keep class autovalue.shaded.** { *; }

# Strip verbose and debug log calls in release R8 builds
-assumenosideeffects class android.util.Log {
    public static int v(...);
    public static int d(...);
}
