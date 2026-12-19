package me.eyuel.elet

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import android.text.format.DateFormat
import android.text.format.DateUtils
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import org.json.JSONObject
import java.util.Date

/**
 * Keeps Elet running in the foreground while an alarm is set, with a quiet notice that
 * shows the next alarm.
 *
 * Many phone makers (ZTE, Tecno, Infinix, itel, Xiaomi and others) close or freeze apps
 * in the background, often as soon as the screen locks. An alarm meant for a closed app
 * is then held back until something wakes the app, so it rings late, often only when
 * the app is opened again. Phones leave a foreground service running, so the alarm
 * reaches Elet on time. The person can turn this off in Alarm & Notification Diagnostics.
 */
class EletKeepAliveService : Service() {

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val upcoming = if (isEnabled(this)) EletAlarmScheduler.nextUpcoming(this) else null
        // startForegroundService() must always be answered with startForeground(), even
        // when there turns out to be nothing to show; otherwise Android stops the app.
        try {
            val notification = build(this, upcoming)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
                startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
            } else {
                startForeground(NOTIFICATION_ID, notification)
            }
            inForeground = true
        } catch (e: Exception) {
            // Android 12+ may refuse a restart made by the system while Elet is in the
            // background. The service starts again when Elet opens or an alarm rings.
            Log.w(EletAlarmLog.TAG, "upcoming-alarm service could not enter the foreground", e)
            inForeground = false
            stopSelf()
            return START_NOT_STICKY
        }
        if (upcoming == null) {
            leaveForeground()
            stopSelf()
            return START_NOT_STICKY
        }
        return START_STICKY
    }

    override fun onDestroy() {
        inForeground = false
        super.onDestroy()
    }

    private fun leaveForeground() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            stopForeground(STOP_FOREGROUND_REMOVE)
        } else {
            @Suppress("DEPRECATION")
            stopForeground(true)
        }
        inForeground = false
    }

    companion object {
        const val CHANNEL = "elet-upcoming-alarm"
        const val NOTIFICATION_ID = 424250
        private const val KEY_ENABLED = "keepAliveEnabled"

        /** True while the service runs in the foreground in this process. */
        @Volatile
        var inForeground = false

        fun isEnabled(context: Context): Boolean =
            EletAlarmScheduler.prefs(context).getBoolean(KEY_ENABLED, true)

        fun setEnabled(context: Context, enabled: Boolean) {
            EletAlarmScheduler.prefs(context).edit().putBoolean(KEY_ENABLED, enabled).apply()
            refresh(context)
        }

        /** Starts, updates or stops the service to match the next alarm. Never throws. */
        fun refresh(context: Context) {
            try {
                val upcoming = if (isEnabled(context)) EletAlarmScheduler.nextUpcoming(context) else null
                val intent = Intent(context, EletKeepAliveService::class.java)
                when {
                    upcoming != null && inForeground -> {
                        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                        nm.notify(NOTIFICATION_ID, build(context, upcoming))
                    }
                    upcoming != null -> ContextCompat.startForegroundService(context, intent)
                    // Stop only a service already in the foreground: stopping one that has not
                    // called startForeground() yet would make Android stop the whole app.
                    inForeground -> {
                        context.stopService(intent)
                        // Mark it stopped now, so an alarm set a moment later starts a fresh
                        // service instead of updating the notice of one that is going away.
                        inForeground = false
                    }
                }
            } catch (e: Exception) {
                // Android 12+ refuses this while Elet is in the background. It starts the next
                // time Elet opens or an alarm rings.
                Log.w(EletAlarmLog.TAG, "upcoming-alarm service not started", e)
            }
        }

        private fun isAmharic(context: Context) = EletAlarmScheduler.language(context) != "en"

        private fun ensureChannel(context: Context) {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            if (nm.getNotificationChannel(CHANNEL) != null) return
            val am = isAmharic(context)
            nm.createNotificationChannel(
                NotificationChannel(CHANNEL, if (am) "ቀጣይ ደወል" else "Upcoming alarm", NotificationManager.IMPORTANCE_LOW).apply {
                    description = if (am) {
                        "የጸሎት ደወሎች በሰዓታቸው እንዲደውሉ ዕለትን ዝግጁ ያደርጋል።"
                    } else {
                        "Keeps Elet ready so prayer alarms ring on time."
                    }
                    setShowBadge(false)
                    setSound(null, null)
                    enableVibration(false)
                    lockscreenVisibility = Notification.VISIBILITY_PUBLIC
                }
            )
        }

        private fun formatTime(context: Context, at: Long): String {
            if (DateUtils.isToday(at)) return DateFormat.getTimeFormat(context).format(Date(at))
            return DateUtils.formatDateTime(
                context,
                at,
                DateUtils.FORMAT_SHOW_WEEKDAY or DateUtils.FORMAT_ABBREV_WEEKDAY or DateUtils.FORMAT_SHOW_TIME
            )
        }

        private fun build(context: Context, upcoming: Pair<Long, JSONObject>?): Notification {
            ensureChannel(context)
            val am = isAmharic(context)
            val title: String
            val name: String
            if (upcoming == null) {
                title = if (am) "ዕለት" else "Elet"
                name = ""
            } else {
                val time = formatTime(context, upcoming.first)
                title = if (am) "ቀጣይ ደወል፦ $time" else "Next alarm: $time"
                val extras = upcoming.second
                val primary = extras.optString(if (am) "titleAm" else "titleEn")
                name = primary.ifEmpty { extras.optString(if (am) "titleEn" else "titleAm") }
            }
            val note = if (am) {
                "ደወሉ በሰዓቱ እንዲደውል ዕለት ዝግጁ ሆኖ ይቆያል። ይህን በዕለት የደወልና ማሳወቂያ ፍተሻ ውስጥ ማጥፋት ይቻላል።"
            } else {
                "Elet stays ready so the alarm rings on time. You can turn this off in Elet's alarm diagnostics."
            }
            val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
            val open = launch?.let {
                PendingIntent.getActivity(
                    context,
                    NOTIFICATION_ID,
                    it,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
            }
            return NotificationCompat.Builder(context, CHANNEL)
                .setSmallIcon(EletAlarmNotifications.smallIcon(context))
                .setColor(0xFFC89D42.toInt())
                .setContentTitle(title)
                .setContentText(name.ifEmpty { note })
                .setStyle(NotificationCompat.BigTextStyle().bigText(if (name.isEmpty()) note else "$name\n$note"))
                .setOngoing(true)
                .setShowWhen(false)
                .setOnlyAlertOnce(true)
                .setSilent(true)
                .setPriority(NotificationCompat.PRIORITY_LOW)
                .setCategory(NotificationCompat.CATEGORY_REMINDER)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .apply { if (open != null) setContentIntent(open) }
                .build()
        }
    }
}
