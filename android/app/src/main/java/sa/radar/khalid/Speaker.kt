package sa.radar.khalid

import android.content.Context
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.speech.tts.Voice
import java.util.Locale

/** القراءة الصوتية العربية على مسار المنبّه، مع اختيار صوت ذكر أو أنثى */
class Speaker(private val ctx: Context, private val ready: (Speaker) -> Unit = {}) {
    private var tts: TextToSpeech? = null
    var ok = false; private set

    init {
        tts = TextToSpeech(ctx.applicationContext) { st ->
            ok = st == TextToSpeech.SUCCESS
            if (ok) {
                tts?.setAudioAttributes(Config.ALARM_ATTR)
                tts?.language = Locale("ar")
                pickVoice()
            }
            ready(this)
        }
    }

    fun arabicVoices(): List<Voice> = try {
        tts?.voices?.filter { it.locale.language == "ar" && !it.features.contains("notInstalled") }?.sortedBy { it.name } ?: emptyList()
    } catch (e: Exception) { emptyList() }

    /** الجنس غير مُعلن في واجهة أندرويد؛ نستدل عليه من اسم الصوت، والاختيار اليدوي له الأولوية */
    private fun genderOf(v: Voice): String {
        val n = v.name.lowercase()
        return when {
            Regex("male|ard|arz|#male").containsMatchIn(n) && !n.contains("female") -> "m"
            Regex("female|arc|are|#female").containsMatchIn(n) -> "f"
            else -> "?"
        }
    }

    fun pickVoice() {
        val list = arabicVoices(); if (list.isEmpty()) return
        val chosen = Prefs.voice(ctx)
        val v = list.firstOrNull { it.name == chosen }
            ?: list.firstOrNull { genderOf(it) == Prefs.gender(ctx) && !it.isNetworkConnectionRequired }
            ?: list.firstOrNull { genderOf(it) == Prefs.gender(ctx) }
            ?: list.first()
        try { tts?.voice = v } catch (_: Exception) { }
        tts?.setPitch(if (genderOf(v) == "?" && Prefs.gender(ctx) == "m") 0.85f else 1f)
        tts?.setSpeechRate(Prefs.rate(ctx))
    }

    fun voicesJson(): String = arabicVoices().joinToString(",", "[", "]") {
        """{"name":"${it.name}","g":"${genderOf(it)}","net":${it.isNetworkConnectionRequired}}"""
    }

    fun say(text: String, done: () -> Unit = {}) {
        if (!ok) { done(); return }
        pickVoice()
        tts?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
            override fun onStart(id: String?) {}
            override fun onDone(id: String?) { done() }
            @Deprecated("Deprecated in Java") override fun onError(id: String?) { done() }
        })
        val b = Bundle().apply { putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, 1f) }
        tts?.speak(text, TextToSpeech.QUEUE_FLUSH, b, "radar")
    }

    fun stop() { try { tts?.stop() } catch (_: Exception) { } }
    fun shutdown() { try { tts?.shutdown() } catch (_: Exception) { } }
}
