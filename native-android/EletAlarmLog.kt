package me.eyuel.elet

import android.content.Context
import android.util.Log
import org.json.JSONObject

/**
 * Remembers what happened to the most recent alarm: when it was due, when Android
 * delivered it to Elet, and how it was shown. Diagnostics reads this so a person can see
 * whether alarms ring on time on their phone, without a computer or USB debugging.
 * Every step is also written to logcat under the tag "EletAlarm".
 */
object EletAlarmLog {
    const val TAG = "EletAlarm"
    private const val KEY_LAST = "lastAlarm"

    fun fired(context: Context, alarmId: Int, kind: String, scheduledAt: Long, firedAt: Long) {
        val lateSeconds = if (scheduledAt > 0) (firedAt - scheduledAt) / 1000 else -1
        Log.i(TAG, "alarm $alarmId ($kind) delivered, ${lateSeconds}s after its time")
        write(context, JSONObject().apply {
            put("id", alarmId)
            put("kind", kind)
            put("scheduledAt", scheduledAt)
            put("firedAt", firedAt)
        })
    }

    /** Adds one detail, such as how the alarm screen was shown, to the last alarm. */
    fun note(context: Context, key: String, value: Any) {
        Log.i(TAG, "alarm $key: $value")
        val last = read(context) ?: return
        try {
            last.put(key, value)
            write(context, last)
        } catch (_: Exception) {}
    }

    fun read(context: Context): JSONObject? = try {
        EletAlarmScheduler.prefs(context).getString(KEY_LAST, null)?.let { JSONObject(it) }
    } catch (_: Exception) {
        null
    }

    private fun write(context: Context, value: JSONObject) {
        try {
            EletAlarmScheduler.prefs(context).edit().putString(KEY_LAST, value.toString()).apply()
        } catch (_: Exception) {}
    }
}
