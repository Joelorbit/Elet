package me.eyuel.elet

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.net.Uri
import android.os.Build
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar

/**
 * Persistent, self-rescheduling alarm store.
 *
 * Every recurring alarm is saved in SharedPreferences, so the next occurrence can be
 * armed natively after each ring, after a reboot, after an app update and after a
 * clock or time-zone change, without the JavaScript runtime ever being started.
 */
object EletAlarmScheduler {
    private const val PREFS = "elet_alarm_store_v3"
    private const val KEY_SPECS = "specs"
    private const val KEY_LANGUAGE = "language"
    private const val KEY_SNOOZE_MINUTES = "snoozeMinutes"
    private const val KEY_ONE_SHOTS = "oneShots"
    private const val LEGACY_PREFS = "elet_alarm_ids"

    const val ACTION_FIRE = "me.eyuel.elet.action.ALARM_FIRE"
    const val EXTRA_ALARM_ID = "alarmId"
    const val EXTRA_TITLE_AM = "titleAm"
    const val EXTRA_TITLE_EN = "titleEn"
    const val EXTRA_SUBTITLE_AM = "subtitleAm"
    const val EXTRA_SUBTITLE_EN = "subtitleEn"
    const val EXTRA_KIND = "kind"
    /** When the alarm was due, so Diagnostics can show how late Android delivered it. */
    const val EXTRA_SCHEDULED_AT = "scheduledAt"
    /** Set when a missed alarm rings late because Elet started again (reopened or rebooted). */
    const val EXTRA_RECOVERED = "recovered"

    private const val SNOOZE_ID_BASE = 800000

    @Volatile private var migratedToDeviceStorage = false

    /**
     * Alarm specs live in device-protected storage so they can be read right after a
     * reboot, before the phone is first unlocked (direct boot), like the system clock.
     * Specs written by older versions in credential storage are moved over once.
     */
    fun prefs(context: Context): SharedPreferences {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.N) {
            return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        }
        val deviceContext = context.createDeviceProtectedStorageContext()
        if (!migratedToDeviceStorage) {
            synchronized(this) {
                if (!migratedToDeviceStorage) {
                    val userManager = context.getSystemService(Context.USER_SERVICE) as android.os.UserManager
                    if (userManager.isUserUnlocked) {
                        try {
                            if (!deviceContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE).contains(KEY_SPECS)) {
                                deviceContext.moveSharedPreferencesFrom(context, PREFS)
                            }
                        } catch (_: Exception) {}
                        migratedToDeviceStorage = true
                    }
                }
            }
        }
        return deviceContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
    }

    fun language(context: Context): String =
        prefs(context).getString(KEY_LANGUAGE, "am") ?: "am"

    fun snoozeMinutes(context: Context): Int =
        prefs(context).getInt(KEY_SNOOZE_MINUTES, 10).coerceIn(1, 60)

    fun canScheduleExact(context: Context): Boolean {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarmManager.canScheduleExactAlarms()
    }

    private fun pendingFlags(): Int = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE

    private fun fireIntent(context: Context, alarmId: Int): Intent =
        Intent(context, EletAlarmReceiver::class.java).apply {
            action = ACTION_FIRE
            // The data URI keeps each alarm's PendingIntent distinct even on OEM builds that
            // ignore request codes when comparing PendingIntents.
            data = Uri.parse("elet-alarm://fire/$alarmId")
        }

    private fun firePendingIntent(
        context: Context,
        alarmId: Int,
        extras: JSONObject?,
        scheduledAt: Long,
        recovered: Boolean
    ): PendingIntent {
        val intent = fireIntent(context, alarmId).apply {
            // Like the Android clock app, deliver alarms through the foreground broadcast
            // queue, so other apps' queued background broadcasts cannot hold them back.
            addFlags(Intent.FLAG_RECEIVER_FOREGROUND)
            putExtra(EXTRA_ALARM_ID, alarmId)
            putExtra(EXTRA_SCHEDULED_AT, scheduledAt)
            if (recovered) putExtra(EXTRA_RECOVERED, true)
            if (extras != null) {
                putExtra(EXTRA_TITLE_AM, extras.optString("titleAm"))
                putExtra(EXTRA_TITLE_EN, extras.optString("titleEn"))
                putExtra(EXTRA_SUBTITLE_AM, extras.optString("subtitleAm"))
                putExtra(EXTRA_SUBTITLE_EN, extras.optString("subtitleEn"))
                putExtra(EXTRA_KIND, extras.optString("kind", "prayer"))
            }
        }
        // CANCEL_CURRENT, not UPDATE_CURRENT: an existing PendingIntent keeps its original
        // intent flags and only gets new extras, so alarms armed by older versions would
        // never pick up the foreground flag above.
        return PendingIntent.getBroadcast(
            context,
            alarmId,
            intent,
            PendingIntent.FLAG_CANCEL_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    }

    private fun showAppPendingIntent(context: Context, alarmId: Int): PendingIntent {
        val intent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            ?: Intent(context, MainActivity::class.java)
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        return PendingIntent.getActivity(context, alarmId + 1_000_000, intent, pendingFlags())
    }

    /** Arms one alarm. Uses an alarm-clock alarm (exact, Doze-proof) whenever allowed. */
    private fun arm(
        context: Context,
        alarmId: Int,
        triggerAtMillis: Long,
        extras: JSONObject,
        scheduledAt: Long = triggerAtMillis,
        recovered: Boolean = false
    ) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val operation = firePendingIntent(context, alarmId, extras, scheduledAt, recovered)
        try {
            if (canScheduleExact(context)) {
                val info = AlarmManager.AlarmClockInfo(triggerAtMillis, showAppPendingIntent(context, alarmId))
                alarmManager.setAlarmClock(info, operation)
                return
            }
        } catch (_: SecurityException) {
            // Exact alarm access was revoked between the check and the call: fall through.
        }
        // Without exact-alarm access an inexact Doze-safe alarm is still far better than none.
        alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMillis, operation)
    }

    private fun disarm(context: Context, alarmId: Int) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val pi = PendingIntent.getBroadcast(context, alarmId, fireIntent(context, alarmId), pendingFlags())
        alarmManager.cancel(pi)
        pi.cancel()
    }

    /** Cancels PendingIntents created by Elet 2.0.0, which carried no action or data. */
    private fun disarmLegacy(context: Context) {
        val legacy = context.getSharedPreferences(LEGACY_PREFS, Context.MODE_PRIVATE)
        val ids = legacy.all.keys.mapNotNull { it.toIntOrNull() } + listOf(9999)
        if (ids.isEmpty()) return
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        for (id in ids) {
            try {
                val intent = Intent(context, EletAlarmReceiver::class.java)
                val pi = PendingIntent.getBroadcast(context, id, intent, pendingFlags())
                alarmManager.cancel(pi)
                pi.cancel()
            } catch (_: Exception) {}
        }
        legacy.edit().clear().apply()
    }

    /**
     * Next trigger time for a spec, strictly after [now].
     * days: 0 = Sunday … 6 = Saturday; empty means every day.
     */
    fun nextTrigger(spec: JSONObject, now: Long = System.currentTimeMillis()): Long? {
        val dates = spec.optJSONArray("dates")
        if (dates != null && dates.length() > 0) {
            var best: Long? = null
            for (i in 0 until dates.length()) {
                val t = dates.optLong(i)
                if (t > now && (best == null || t < best)) best = t
            }
            return best
        }

        val hour = spec.optInt("hour", -1)
        val minute = spec.optInt("minute", 0)
        if (hour !in 0..23 || minute !in 0..59) return null

        val days = mutableSetOf<Int>()
        spec.optJSONArray("days")?.let { arr ->
            for (i in 0 until arr.length()) days.add(arr.optInt(i))
        }

        for (offset in 0..7) {
            val cal = Calendar.getInstance().apply {
                timeInMillis = now
                add(Calendar.DAY_OF_YEAR, offset)
                set(Calendar.HOUR_OF_DAY, hour)
                set(Calendar.MINUTE, minute)
                set(Calendar.SECOND, 0)
                set(Calendar.MILLISECOND, 0)
            }
            val weekday = cal.get(Calendar.DAY_OF_WEEK) - 1 // Calendar.SUNDAY == 1
            if (cal.timeInMillis > now && (days.isEmpty() || days.contains(weekday))) {
                return cal.timeInMillis
            }
        }
        return null
    }

    private fun loadSpecs(context: Context): JSONArray =
        try {
            JSONArray(prefs(context).getString(KEY_SPECS, "[]") ?: "[]")
        } catch (_: Exception) {
            JSONArray()
        }

    fun findSpec(context: Context, alarmId: Int): JSONObject? {
        val specs = loadSpecs(context)
        for (i in 0 until specs.length()) {
            val spec = specs.optJSONObject(i) ?: continue
            if (spec.optInt("id") == alarmId) return spec
        }
        return null
    }

    /** Replaces every recurring alarm with [specsJson] and arms them all. */
    @Synchronized
    fun replaceAll(context: Context, specsJson: String, language: String, snoozeMinutes: Int) {
        disarmLegacy(context)
        val old = loadSpecs(context)
        for (i in 0 until old.length()) {
            old.optJSONObject(i)?.let { disarm(context, it.optInt("id")) }
        }

        val incoming = try { JSONArray(specsJson) } catch (_: Exception) { JSONArray() }
        prefs(context).edit()
            .putString(KEY_SPECS, incoming.toString())
            .putString(KEY_LANGUAGE, if (language == "en") "en" else "am")
            .putInt(KEY_SNOOZE_MINUTES, snoozeMinutes)
            .apply()

        armAll(context)
        EletHomeWidgetProvider.refreshAll(context)
    }

    /** Re-arms every stored alarm. Safe to call any number of times. */
    @Synchronized
    fun armAll(context: Context) {
        val specs = loadSpecs(context)
        val now = System.currentTimeMillis()
        for (i in 0 until specs.length()) {
            val spec = specs.optJSONObject(i) ?: continue
            val id = spec.optInt("id")
            val next = nextTrigger(spec, now)
            if (next == null) disarm(context, id) else arm(context, id, next, spec)
        }
        rearmOneShots(context)
        EletKeepAliveService.refresh(context)
    }

    /** Called right after an alarm fires: arms that alarm's next occurrence. */
    fun onFired(context: Context, alarmId: Int) {
        removeOneShot(context, alarmId)
        val spec = findSpec(context, alarmId)
        if (spec == null) {
            EletKeepAliveService.refresh(context)
            return
        }
        // Look one minute ahead so a slightly early delivery cannot re-arm the same minute.
        val next = nextTrigger(spec, System.currentTimeMillis() + 60_000L)
        if (next == null) disarm(context, alarmId) else arm(context, alarmId, next, spec)
        EletKeepAliveService.refresh(context)
    }

    /** The next alarm Elet will ring, recurring or one-shot (test, snooze), with its texts. */
    fun nextUpcoming(context: Context): Pair<Long, JSONObject>? {
        val now = System.currentTimeMillis()
        var best: Pair<Long, JSONObject>? = null
        val specs = loadSpecs(context)
        for (i in 0 until specs.length()) {
            val spec = specs.optJSONObject(i) ?: continue
            val t = nextTrigger(spec, now) ?: continue
            if (best == null || t < best.first) best = t to spec
        }
        val shots = loadOneShots(context)
        for (key in shots.keys()) {
            val shot = shots.optJSONObject(key) ?: continue
            val t = shot.optLong("at")
            if (t > now && (best == null || t < best.first)) best = t to shot
        }
        return best
    }

    fun nextScheduledTime(context: Context): Long? {
        val specs = loadSpecs(context)
        var best: Long? = null
        for (i in 0 until specs.length()) {
            val t = specs.optJSONObject(i)?.let { nextTrigger(it) } ?: continue
            if (best == null || t < best) best = t
        }
        return best
    }

    // ---- One-shot alarms (snooze and test). Persisted so a reboot does not drop them. ----

    private fun loadOneShots(context: Context): JSONObject =
        try { JSONObject(prefs(context).getString(KEY_ONE_SHOTS, "{}") ?: "{}") } catch (_: Exception) { JSONObject() }

    fun scheduleOneShot(context: Context, alarmId: Int, triggerAtMillis: Long, extras: JSONObject) {
        val all = loadOneShots(context)
        all.put(alarmId.toString(), JSONObject(extras.toString()).put("at", triggerAtMillis))
        prefs(context).edit().putString(KEY_ONE_SHOTS, all.toString()).apply()
        arm(context, alarmId, triggerAtMillis, extras)
        EletKeepAliveService.refresh(context)
    }

    fun snooze(context: Context, sourceAlarmId: Int, extras: JSONObject) {
        val id = SNOOZE_ID_BASE + (Math.abs(sourceAlarmId) % 100000)
        val at = System.currentTimeMillis() + snoozeMinutes(context) * 60_000L
        scheduleOneShot(context, id, at, extras)
    }

    private fun removeOneShot(context: Context, alarmId: Int) {
        val all = loadOneShots(context)
        if (all.has(alarmId.toString())) {
            all.remove(alarmId.toString())
            prefs(context).edit().putString(KEY_ONE_SHOTS, all.toString()).apply()
        }
    }

    private fun rearmOneShots(context: Context) {
        val all = loadOneShots(context)
        val now = System.currentTimeMillis()
        val keys = all.keys().asSequence().toList()
        var changed = false
        for (key in keys) {
            val id = key.toIntOrNull() ?: continue
            val extras = all.optJSONObject(key) ?: continue
            val at = extras.optLong("at")
            if (at > now) {
                arm(context, id, at, extras)
            } else if (now - at < 15 * 60_000L) {
                // Missed while the phone was off: ring now rather than silently dropping it.
                // Keep the original time so Diagnostics reports how late it really was.
                arm(context, id, now + 2_000L, extras, at, recovered = true)
            } else {
                all.remove(key)
                changed = true
            }
        }
        if (changed) prefs(context).edit().putString(KEY_ONE_SHOTS, all.toString()).apply()
    }

    fun cancelOne(context: Context, alarmId: Int) {
        disarm(context, alarmId)
        removeOneShot(context, alarmId)
        val specs = loadSpecs(context)
        val kept = JSONArray()
        for (i in 0 until specs.length()) {
            val spec = specs.optJSONObject(i) ?: continue
            if (spec.optInt("id") != alarmId) kept.put(spec)
        }
        prefs(context).edit().putString(KEY_SPECS, kept.toString()).apply()
        EletKeepAliveService.refresh(context)
    }

    fun cancelAll(context: Context) {
        disarmLegacy(context)
        val specs = loadSpecs(context)
        for (i in 0 until specs.length()) specs.optJSONObject(i)?.let { disarm(context, it.optInt("id")) }
        val shots = loadOneShots(context)
        for (key in shots.keys()) key.toIntOrNull()?.let { disarm(context, it) }
        prefs(context).edit().putString(KEY_SPECS, "[]").putString(KEY_ONE_SHOTS, "{}").apply()
        EletKeepAliveService.refresh(context)
    }

    fun extrasFromIntent(intent: Intent): JSONObject = JSONObject().apply {
        put("titleAm", intent.getStringExtra(EXTRA_TITLE_AM) ?: "")
        put("titleEn", intent.getStringExtra(EXTRA_TITLE_EN) ?: "")
        put("subtitleAm", intent.getStringExtra(EXTRA_SUBTITLE_AM) ?: "")
        put("subtitleEn", intent.getStringExtra(EXTRA_SUBTITLE_EN) ?: "")
        put("kind", intent.getStringExtra(EXTRA_KIND) ?: "prayer")
    }
}
