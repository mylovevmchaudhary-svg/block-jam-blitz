# Keep JavascriptInterface methods intact in Play Store release builds
-keepclassmembers class com.blockjamblitz.game.AndroidAdMobBridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
-keepattributes *Annotation*
