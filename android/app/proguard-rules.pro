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
