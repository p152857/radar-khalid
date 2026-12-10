package sa.radar.khalid

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.PowerManager
import android.provider.Settings
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import com.google.firebase.messaging.FirebaseMessaging

/** المنصة داخل التطبيق + جسر بين الصفحة وخصائص الجوال (رمز الإشعارات، الأذونات، الصوت) */
class MainActivity : Activity() {
    private lateinit var web: WebView
    private var speaker: Speaker? = null

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(s: Bundle?) {
        super.onCreate(s)
        web = WebView(this)
        web.settings.apply {
            javaScriptEnabled = true; domStorageEnabled = true; databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false
            userAgentString = "$userAgentString RadarApp/1"
        }
        web.webChromeClient = WebChromeClient()
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(v: WebView, r: WebResourceRequest): Boolean {
                val u = r.url
                // المنصة على GitHub أو على نطاق صاحب المبادرة: تبقى داخل التطبيق
                if (u.host == "p152857.github.io" || u.host == "alhassanm.sa" || (u.host ?: "").endsWith(".alhassanm.sa")) return false
                try { startActivity(Intent(Intent.ACTION_VIEW, u)) } catch (_: Exception) { }
                return true
            }
        }
        web.addJavascriptInterface(Bridge(), "RadarNative")
        setContentView(web)
        web.loadUrl(Config.SITE + hashOf(intent))
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
            requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 7)
        FirebaseMessaging.getInstance().token.addOnSuccessListener { Prefs.token(this, it) }
        speaker = Speaker(this)
    }

    override fun onNewIntent(i: Intent) {
        super.onNewIntent(i)
        val h = hashOf(i); if (h.isNotEmpty()) web.evaluateJavascript("location.hash='${h.drop(1)}'", null)
    }

    private fun hashOf(i: Intent?): String {
        val kind = i?.getStringExtra("kind") ?: return ""
        val id = i.getStringExtra("id") ?: ""
        return when (kind) { "alert", "pend" -> "#a-$id"; "ack" -> "#ack-$id"; "evac" -> "#evac"; else -> "" }
    }

    override fun onResume() { super.onResume(); visible = true; AlarmService.stop(this) }
    override fun onPause() { super.onPause(); visible = false }
    override fun onDestroy() { speaker?.shutdown(); super.onDestroy() }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() { if (web.canGoBack()) web.goBack() else super.onBackPressed() }

    inner class Bridge {
        @JavascriptInterface fun token(): String = Prefs.token(this@MainActivity)
        @JavascriptInterface fun version(): String = packageManager.getPackageInfo(packageName, 0).versionName ?: ""
        @JavascriptInterface fun status(): String {
            val nm = getSystemService(NotificationManager::class.java)
            val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
            val notif = nm.areNotificationsEnabled()
            val dnd = nm.isNotificationPolicyAccessGranted
            val fsi = if (Build.VERSION.SDK_INT >= 34) nm.canUseFullScreenIntent() else true
            val bat = pm.isIgnoringBatteryOptimizations(packageName)
            return """{"notif":$notif,"dnd":$dnd,"fsi":$fsi,"battery":$bat,"token":${Prefs.token(this@MainActivity).isNotEmpty()},"gender":"${Prefs.gender(this@MainActivity)}","voice":"${Prefs.voice(this@MainActivity)}","maxvol":${Prefs.maxVolume(this@MainActivity)},"voices":${speaker?.voicesJson() ?: "[]"}}"""
        }
        @JavascriptInterface fun setVoice(gender: String, name: String) {
            Prefs.gender(this@MainActivity, if (gender == "f") "f" else "m"); Prefs.voice(this@MainActivity, name)
        }
        @JavascriptInterface fun setRate(r: Float) { Prefs.rate(this@MainActivity, r.coerceIn(0.6f, 1.4f)) }
        @JavascriptInterface fun setMaxVolume(b: Boolean) { Prefs.maxVolume(this@MainActivity, b) }
        @JavascriptInterface fun test(level: String) {
            runOnUiThread {
                val i = Intent(this@MainActivity, AlarmService::class.java)
                    .putExtra("kind", if (level == "evac") "evac" else "alert").putExtra("id", "")
                    .putExtra("l", if (level == "evac") "5" else level)
                    .putExtra("title", "تجربة الإنذار").putExtra("body", "هذه تجربة لصافرة وقراءة التطبيق")
                    .putExtra("speech", "تجربة تنبيه. حريق داخل المبنى في فصل مئة وواحد، الدور الأول.")
                startForegroundService(i)
            }
        }
        @JavascriptInterface fun stop() { AlarmService.stop(this@MainActivity) }
        @JavascriptInterface fun open(what: String) {
            runOnUiThread {
                val i = when (what) {
                    "notif" -> Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, packageName)
                    "dnd" -> Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS)
                    "fsi" -> if (Build.VERSION.SDK_INT >= 34) Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, Uri.parse("package:$packageName")) else null
                    "battery" -> Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:$packageName"))
                    "tts" -> Intent("com.android.settings.TTS_SETTINGS")
                    else -> null
                }
                try { if (i != null) startActivity(i) } catch (_: Exception) {
                    try { startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName"))) } catch (_: Exception) { }
                }
            }
        }
    }

    companion object {
        @Volatile var visible = false
        fun openIntent(c: Context, kind: String, id: String) = Intent(c, MainActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            .putExtra("kind", kind).putExtra("id", id)
    }
}
