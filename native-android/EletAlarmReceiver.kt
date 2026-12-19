package me.eyuel.elet

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.PowerManager
import android.util.Log
import androidx.core.content.ContextCompat

/**
 * Receives exact-alarm broadcasts from AlarmManager. Runs without the JavaScript runtime,
 * so alarms ring even when Elet was swiped from recents or never opened since boot.
 */
class EletAlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        // Elet 2.0.0 scheduled alarms with no action; treat them as fire events too.
        if (intent.action != null && intent.action != EletAlarmScheduler.ACTION_FIRE) return

        val pm = context.getSystemService(Context.POWER_SERVICE) as PowerManager
        val wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Elet:AlarmReceiver")
        wakeLock.acquire(30_000L)

        try {
            val alarmId = intent.getIntExtra(EletAlarmScheduler.EXTRA_ALARM_ID, 0)
            var extras = EletAlarmScheduler.extrasFromIntent(intent)
            if (extras.optString("titleEn").isEmpty() && extras.optString("titleAm").isEmpty()) {
                EletAlarmScheduler.findSpec(context, alarmId)?.let { extras = it }
            }
            EletAlarmLog.fired(
                context,
                alarmId,
                extras.optString("kind", "prayer"),
                intent.getLongExtra(EletAlarmScheduler.EXTRA_SCHEDULED_AT, 0L),
                System.currentTimeMillis()
            )
            if (intent.getBooleanExtra(EletAlarmScheduler.EXTRA_RECOVERED, false)) {
                // It never reached Elet at its time: the phone was off or had closed Elet.
                EletAlarmLog.note(context, "recovered", true)
            }

            val serviceIntent = Intent(context, EletAlarmService::class.java).apply {
                action = EletAlarmService.ACTION_START
                putExtra(EletAlarmScheduler.EXTRA_ALARM_ID, alarmId)
                putExtra(EletAlarmScheduler.EXTRA_TITLE_AM, extras.optString("titleAm"))
                putExtra(EletAlarmScheduler.EXTRA_TITLE_EN, extras.optString("titleEn"))
                putExtra(EletAlarmScheduler.EXTRA_SUBTITLE_AM, extras.optString("subtitleAm"))
                putExtra(EletAlarmScheduler.EXTRA_SUBTITLE_EN, extras.optString("subtitleEn"))
                putExtra(EletAlarmScheduler.EXTRA_KIND, extras.optString("kind", "prayer"))
            }

            try {
                ContextCompat.startForegroundService(context, serviceIntent)
                EletAlarmLog.note(context, "service", "started")
            } catch (e: Exception) {
                // Foreground-service start can be refused (e.g. inexact alarm on Android 12+).
                // A looping full-screen notification still rings and opens the alarm screen.
                Log.w(EletAlarmLog.TAG, "ringing service refused", e)
                EletAlarmLog.note(context, "service", "refused")
                EletAlarmNotifications.postFallbackAlarm(context, alarmId, extras)
            }

            EletAlarmScheduler.onFired(context, alarmId)
        } finally {
            if (wakeLock.isHeld) wakeLock.release()
        }
    }
}

/** Re-arms every stored alarm after reboot, app update, clock change or permission change. */
class EletBootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            Intent.ACTION_LOCKED_BOOT_COMPLETED,
            Intent.ACTION_BOOT_COMPLETED,
            Intent.ACTION_MY_PACKAGE_REPLACED,
            Intent.ACTION_TIME_CHANGED,
            Intent.ACTION_TIMEZONE_CHANGED,
            "android.intent.action.QUICKBOOT_POWERON",
            "com.htc.intent.action.QUICKBOOT_POWERON",
            "android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED" -> {
                try {
                    EletAlarmScheduler.armAll(context)
                } catch (_: Exception) {}
                // The widget reads credential storage, which opens only after unlock.
                if (intent.action != Intent.ACTION_LOCKED_BOOT_COMPLETED) {
                    try { EletHomeWidgetProvider.refreshAll(context) } catch (_: Exception) {}
                }
            }
        }
    }
}
