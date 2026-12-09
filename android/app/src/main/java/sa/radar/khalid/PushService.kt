package sa.radar.khalid

import android.content.Intent
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

/** يستقبل إشعارات الخادم (رسائل بيانات عالية الأولوية) ولو كان التطبيق مغلقًا */
class PushService : FirebaseMessagingService() {
    override fun onNewToken(token: String) { Prefs.token(this, token) }

    override fun onMessageReceived(m: RemoteMessage) {
        val d = m.data
        val kind = d["kind"] ?: return
        // استلم البلاغ أحد المنسوبين أو عالجه مسؤول: أوقف صافرة هذا البلاغ
        if (kind == "stop") { AlarmService.stopFor(this, d["id"] ?: ""); return }
        // إن كانت المنصة مفتوحة أمام المستخدم فهي تشغّل الصافرة والقراءة بنفسها
        if (MainActivity.visible) return
        val l = (d["l"] ?: "3").toIntOrNull() ?: 3
        val hn = d["hn"] ?: ""; val zn = d["zn"] ?: ""
        val speech = when (kind) {
            "evac" -> if (d["drill"] == "1") "تنبيه. تمرين إخلاء. توجّهوا بهدوء إلى أقرب مخرج، ثم إلى نقطة التجمع."
                      else "تنبيه. إخلاء. توجّهوا بهدوء إلى أقرب مخرج، ثم إلى نقطة التجمع."
            "evacDone" -> "اكتمل الإخلاء والحصر. شكرًا لالتزامكم."
            "pend" -> "تذكير. بلاغ بانتظار تحديث الحالة. $hn في $zn."
            else -> when {
                d["code"] == "SOS" -> "نداء استغاثة في $zn."
                l >= 5 -> "تنبيه طارئ. $hn في $zn. يرجى اتباع تعليمات فريق الطوارئ."
                l == 4 -> "تنبيه عاجل. $hn في $zn. على فريق الأمن والسلامة مباشرة الحالة."
                l == 3 -> "تنبيه. $hn في $zn."
                else -> "ملاحظة جديدة. $hn في $zn."
            }
        }
        val i = Intent(this, AlarmService::class.java)
            .putExtra("kind", kind).putExtra("id", d["id"] ?: "").putExtra("l", l.toString())
            .putExtra("title", d["title"] ?: "رادار المخاطر").putExtra("body", d["body"] ?: "")
            .putExtra("speech", speech)
        try { startForegroundService(i) } catch (e: Exception) { }
    }
}
