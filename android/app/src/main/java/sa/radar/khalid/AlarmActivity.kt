package sa.radar.khalid

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

/** شاشة الإنذار الكاملة: تظهر فوق قفل الشاشة كمنبّه الساعة */
class AlarmActivity : Activity() {
    override fun onCreate(s: Bundle?) {
        super.onCreate(s)
        setShowWhenLocked(true); setTurnScreenOn(true)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        render(intent)
    }

    override fun onNewIntent(i: Intent) { super.onNewIntent(i); setIntent(i); render(i) }

    private fun render(i: Intent) {
        val l = i.getIntExtra("l", 5)
        val kind = i.getStringExtra("kind") ?: ""
        val id = i.getStringExtra("id") ?: ""
        val bg = if (l >= 5 || kind == "evac") Color.parseColor("#8D1520") else Color.parseColor("#9A4A0E")
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER
            layoutDirection = View.LAYOUT_DIRECTION_RTL
            setBackgroundColor(bg); setPadding(56, 80, 56, 80)
        }
        fun tv(t: String, size: Float, bold: Boolean, alpha: Float = 1f) = TextView(this).apply {
            text = t; textSize = size; setTextColor(Color.WHITE); this.alpha = alpha; gravity = Gravity.CENTER
            if (bold) setTypeface(typeface, Typeface.BOLD); setPadding(0, 10, 0, 10)
        }
        fun btn(t: String, fill: Int, txt: Int, on: () -> Unit) = Button(this).apply {
            text = t; textSize = 20f; setTextColor(txt); isAllCaps = false; setTypeface(typeface, Typeface.BOLD)
            background = GradientDrawable().apply { setColor(fill); cornerRadius = 36f }
            setPadding(30, 34, 30, 34); setOnClickListener { on() }
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { topMargin = 28 }
        }
        root.addView(tv("رادار المخاطر · ابتدائية خالد بن الوليد", 15f, false, .8f))
        root.addView(tv(if (kind == "evac") "إخلاء" else "⚠", 64f, true))
        root.addView(tv(i.getStringExtra("title") ?: "", 28f, true))
        root.addView(tv(i.getStringExtra("body") ?: "", 20f, false, .92f))
        if (id.isNotEmpty() && kind != "evac") root.addView(btn(if (kind == "pend") "فتح البلاغ وتحديث حالته" else "استلمت البلاغ", Color.WHITE, bg) {
            AlarmService.stop(this)
            startActivity(MainActivity.openIntent(this, "ack", id)); finish()
        })
        root.addView(btn("إيقاف الصافرة", if (id.isNotEmpty() && kind != "evac") Color.parseColor("#22000000") else Color.WHITE, if (id.isNotEmpty() && kind != "evac") Color.WHITE else bg) { AlarmService.stop(this); finish() })
        root.addView(btn("فتح المنصة والتفاصيل", Color.parseColor("#22000000"), Color.WHITE) {
            AlarmService.stop(this)
            startActivity(MainActivity.openIntent(this, kind, id)); finish()
        })
        setContentView(root)
    }
}
