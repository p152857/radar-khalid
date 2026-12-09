package sa.radar.khalid

import android.app.Notification
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioManager
import android.media.MediaPlayer
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager

/** خدمة الإنذار: تعمل والتطبيق مغلق والجوال مقفل — صافرة على مسار المنبّه ثم قراءة صوتية.
 *  البلاغ المتوسط فأعلى يتكرر كل 20 ثانية حتى يستلمه أحد المنسوبين (يصل إشعار «stop»)،
 *  وعند المسؤولين يتحول إلى تذكير كل 20 ثانية حتى تُحدَّث حالة البلاغ. والإخلاء يتكرر حتى «إيقاف». */
class AlarmService : Service() {
    private var player: MediaPlayer? = null
    private var speaker: Speaker? = null
    private var wake: PowerManager.WakeLock? = null
    private val h = Handler(Looper.getMainLooper())
    private var oldVol = -1
    private var rounds = 0
    private var data: Bundle2 = Bundle2()
    private var finished = true
    private var startedAt = 0L

    data class Bundle2(val kind: String = "", val id: String = "", val l: Int = 3, val title: String = "", val body: String = "", val speech: String = "")

    override fun onBind(i: Intent?): IBinder? = null

    override fun onStartCommand(i: Intent?, flags: Int, startId: Int): Int {
        if (i?.action == ACT_STOP) { finish(true); return START_NOT_STICKY }
        if (i?.action == ACT_STOP_ID) {
            // استلمه منسوب أو عالجه مسؤول: إيقاف الصافرة إن كانت لنفس البلاغ
            if (!finished && data.id.isNotEmpty() && data.id == i.getStringExtra("id")) finish(false) else if (finished) stopSelf()
            return START_NOT_STICKY
        }
        val d = Bundle2(
            i?.getStringExtra("kind") ?: "", i?.getStringExtra("id") ?: "",
            (i?.getStringExtra("l") ?: "3").toIntOrNull() ?: 3,
            i?.getStringExtra("title") ?: "رادار المخاطر", i?.getStringExtra("body") ?: "",
            i?.getStringExtra("speech") ?: ""
        )
        data = d
        finished = false
        h.removeCallbacksAndMessages(null)
        try { player?.stop() } catch (_: Exception) { }
        val big = d.l >= 4 || d.kind == "evac"
        val n = buildNote(d, big, ongoing = true)
        if (Build.VERSION.SDK_INT >= 29) startForeground(NOTE_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK)
        else startForeground(NOTE_ID, n)

        wake = (getSystemService(Context.POWER_SERVICE) as PowerManager)
            .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "radar:alarm").apply { acquire(MAX_MS + 60_000L) }
        startedAt = System.currentTimeMillis()
        if (big && Prefs.maxVolume(this)) raiseVolume()
        if (big) try {
            startActivity(Intent(this, AlarmActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK).putExtra("title", d.title).putExtra("body", d.body).putExtra("id", d.id).putExtra("kind", d.kind).putExtra("l", d.l))
        } catch (_: Exception) { }
        rounds = 0
        speaker?.shutdown()
        speaker = Speaker(this) { cycle() }
        return START_NOT_STICKY
    }

    private fun soundFor(d: Bundle2) = when {
        d.kind == "evac" -> R.raw.evac
        d.kind == "pend" -> R.raw.alarm3
        d.kind == "evacDone" || d.l <= 1 -> R.raw.done
        d.l >= 5 -> R.raw.alarm5
        d.l == 4 -> R.raw.alarm4
        d.l == 3 -> R.raw.alarm3
        else -> R.raw.alarm2
    }

    /** دورة: صافرة ← قراءة ← (تكرار للإنذار الكبير) */
    private fun cycle() {
        rounds++
        val d = data
        play(soundFor(d)) {
            speaker?.say(d.speech) {
                h.post {
                    when {
                        d.kind == "evac" && rounds < 9 -> h.postDelayed({ cycle() }, 14_000)
                        // تكرار كل 20 ثانية تقريبًا حتى الاستلام أو المعالجة، بحد أقصى 30 دقيقة
                        (d.kind == "alert" && d.l >= 3 || d.kind == "pend") && d.id.isNotEmpty() &&
                            System.currentTimeMillis() - startedAt < MAX_MS -> h.postDelayed({ cycle() }, 15_000)
                        else -> finish(false)
                    }
                }
            }
        }
    }

    private fun play(res: Int, done: () -> Unit) {
        try {
            player?.release()
            player = MediaPlayer().apply {
                setAudioAttributes(Config.ALARM_ATTR)
                val afd = resources.openRawResourceFd(res)
                setDataSource(afd.fileDescriptor, afd.startOffset, afd.length); afd.close()
                setOnCompletionListener { done() }
                setOnErrorListener { _, _, _ -> done(); true }
                prepare(); start()
            }
        } catch (e: Exception) { done() }
    }

    private fun raiseVolume() {
        val am = getSystemService(Context.AUDIO_SERVICE) as AudioManager
        oldVol = am.getStreamVolume(AudioManager.STREAM_ALARM)
        try { am.setStreamVolume(AudioManager.STREAM_ALARM, am.getStreamMaxVolume(AudioManager.STREAM_ALARM), 0) } catch (_: Exception) { }
    }

    private fun restoreVolume() {
        if (oldVol < 0) return
        try { (getSystemService(Context.AUDIO_SERVICE) as AudioManager).setStreamVolume(AudioManager.STREAM_ALARM, oldVol, 0) } catch (_: Exception) { }
        oldVol = -1
    }

    private fun finish(byUser: Boolean) {
        if (finished) { stopSelf(); return }
        finished = true
        h.removeCallbacksAndMessages(null)
        try { player?.stop() } catch (_: Exception) { }
        player?.release(); player = null
        speaker?.stop(); speaker?.shutdown(); speaker = null
        restoreVolume()
        try { wake?.release() } catch (_: Exception) { }
        stopForeground(STOP_FOREGROUND_REMOVE)
        // يبقى إشعار عادي في الشريط للرجوع إلى البلاغ
        if (data.id.isNotEmpty()) getSystemService(NotificationManager::class.java)
            .notify(data.id.hashCode(), buildNote(data, data.l >= 4 || data.kind == "evac", ongoing = false))
        if (byUser) sendBroadcast(Intent(ACT_CLOSED).setPackage(packageName))
        stopSelf()
    }

    override fun onDestroy() { finish(false); super.onDestroy() }

    private fun buildNote(d: Bundle2, big: Boolean, ongoing: Boolean): Notification {
        val open = PendingIntent.getActivity(this, 1, MainActivity.openIntent(this, d.kind, d.id), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val b = Notification.Builder(this, if (big) RadarApp.CH_ALARM else RadarApp.CH_INFO)
            .setSmallIcon(android.R.drawable.ic_dialog_alert)
            .setContentTitle(d.title).setContentText(d.body)
            .setStyle(Notification.BigTextStyle().bigText(d.body))
            .setContentIntent(open).setAutoCancel(!ongoing).setOngoing(ongoing)
            .setCategory(if (big) Notification.CATEGORY_ALARM else Notification.CATEGORY_MESSAGE)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setColor(if (d.l >= 5) 0xFFE5484D.toInt() else if (d.l == 4) 0xFFF76B15.toInt() else 0xFF3DD6D0.toInt())
        if (ongoing) {
            if (d.id.isNotEmpty() && d.kind != "evac") {
                val ack = PendingIntent.getActivity(this, 5, MainActivity.openIntent(this, "ack", d.id), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
                b.addAction(Notification.Action.Builder(null, if (d.kind == "pend") "فتح البلاغ وتحديث حالته" else "استلمت البلاغ", ack).build())
            }
            val stop = PendingIntent.getService(this, 2, Intent(this, AlarmService::class.java).setAction(ACT_STOP), PendingIntent.FLAG_IMMUTABLE)
            b.addAction(Notification.Action.Builder(null, "إيقاف الصافرة", stop).build())
            if (big) {
                val fs = PendingIntent.getActivity(this, 3, Intent(this, AlarmActivity::class.java).putExtra("title", d.title).putExtra("body", d.body).putExtra("id", d.id).putExtra("kind", d.kind).putExtra("l", d.l), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
                b.setFullScreenIntent(fs, true)
            }
        }
        return b.build()
    }

    companion object {
        const val NOTE_ID = 4100
        const val ACT_STOP = "sa.radar.khalid.STOP"
        const val ACT_CLOSED = "sa.radar.khalid.CLOSED"
        const val ACT_STOP_ID = "sa.radar.khalid.STOP_ID"
        const val MAX_MS = 30 * 60_000L
        fun stopFor(c: Context, id: String) { try { c.startService(Intent(c, AlarmService::class.java).setAction(ACT_STOP_ID).putExtra("id", id)) } catch (_: Exception) { } }
        fun stop(c: Context) { c.startService(Intent(c, AlarmService::class.java).setAction(ACT_STOP)) }
    }
}
