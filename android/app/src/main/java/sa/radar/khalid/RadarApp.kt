package sa.radar.khalid

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.media.AudioAttributes
import com.google.firebase.FirebaseApp
import com.google.firebase.FirebaseOptions
import com.google.firebase.messaging.FirebaseMessaging

/** إعداد Firebase وقنوات الإشعارات عند تشغيل التطبيق */
class RadarApp : Application() {
    override fun onCreate() {
        super.onCreate()
        if (FirebaseApp.getApps(this).isEmpty()) {
            FirebaseApp.initializeApp(
                this,
                FirebaseOptions.Builder()
                    .setApiKey(Config.API_KEY)
                    .setApplicationId(Config.APP_ID)
                    .setProjectId(Config.PROJECT_ID)
                    .setGcmSenderId(Config.SENDER_ID)
                    .build()
            )
        }
        channels(this)
        FirebaseMessaging.getInstance().token.addOnSuccessListener { Prefs.token(this, it) }
    }

    companion object {
        const val CH_ALARM = "radar_alarm"
        const val CH_INFO = "radar_info"

        fun channels(ctx: Context) {
            val nm = ctx.getSystemService(NotificationManager::class.java)
            val alarm = NotificationChannel(CH_ALARM, "إنذارات الخطر", NotificationManager.IMPORTANCE_HIGH).apply {
                description = "البلاغات المرتفعة والحرجة والإخلاء — بصافرة وقراءة صوتية"
                setSound(null, null) // الصوت تشغّله خدمة الإنذار على مسار المنبّه
                enableVibration(true)
                vibrationPattern = longArrayOf(0, 600, 200, 600, 200, 600)
                lockscreenVisibility = android.app.Notification.VISIBILITY_PUBLIC
                setBypassDnd(true)
            }
            val info = NotificationChannel(CH_INFO, "بلاغات ومتابعة", NotificationManager.IMPORTANCE_HIGH).apply {
                description = "البلاغات المتوسطة والمنخفضة وإشعارات الإغلاق"
                setSound(null, null)
                enableVibration(true)
            }
            nm.createNotificationChannel(alarm)
            nm.createNotificationChannel(info)
        }
    }
}

object Config {
    const val SITE = "https://p152857.github.io/radar-khalid/"
    const val API_KEY = "AIzaSyD-HgwOsIbA3k13CklQWnWHqkOYYNhqRYU"
    const val APP_ID = "1:347953718560:android:1d02ab2d750e4fd45de345"
    const val PROJECT_ID = "radar-khalid"
    const val SENDER_ID = "347953718560"
    val ALARM_ATTR: AudioAttributes = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ALARM)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .build()
}

object Prefs {
    private fun p(c: Context) = c.getSharedPreferences("radar", Context.MODE_PRIVATE)
    fun token(c: Context, t: String) = p(c).edit().putString("token", t).apply()
    fun token(c: Context): String = p(c).getString("token", "") ?: ""
    fun voice(c: Context): String = p(c).getString("voice", "") ?: ""
    fun voice(c: Context, v: String) = p(c).edit().putString("voice", v).apply()
    fun gender(c: Context): String = p(c).getString("gender", "m") ?: "m"
    fun gender(c: Context, g: String) = p(c).edit().putString("gender", g).apply()
    fun rate(c: Context): Float = p(c).getFloat("rate", 0.95f)
    fun rate(c: Context, r: Float) = p(c).edit().putFloat("rate", r).apply()
    fun maxVolume(c: Context): Boolean = p(c).getBoolean("maxvol", true)
    fun maxVolume(c: Context, b: Boolean) = p(c).edit().putBoolean("maxvol", b).apply()
}
