package me.eyuel.elet

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.KeyguardManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.PixelFormat
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.provider.Settings
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.view.WindowManager
import androidx.core.app.NotificationCompat
import org.json.JSONObject

/** Text, channels and notifications shared by the receiver, service and alarm screen. */
object EletAlarmNotifications {
    const val RINGING_CHANNEL = "elet-alarm-ringing-v3"
    const val FALLBACK_CHANNEL = "elet-alarm-fallback-v3"
    const val MISSED_CHANNEL = "elet-alarm-missed-v3"
    const val RINGING_NOTIFICATION_ID = 424242

    fun isAmharic(context: Context) = EletAlarmScheduler.language(context) != "en"

    fun title(context: Context, extras: JSONObject): String {
        val am = extras.optString("titleAm")
        val en = extras.optString("titleEn")
        return if (isAmharic(context)) am.ifEmpty { en.ifEmpty { "የጸሎት ሰዓት ደርሷል" } }
        else en.ifEmpty { am.ifEmpty { "Canonical Prayer Time" } }
    }

    fun subtitle(context: Context, extras: JSONObject): String {
        val am = extras.optString("subtitleAm")
        val en = extras.optString("subtitleEn")
        return if (isAmharic(context)) am.ifEmpty { en.ifEmpty { "ጸሎትዎን ለመጀመር ዝግጁ ነዎት?" } }
        else en.ifEmpty { am.ifEmpty { "It is time for your scheduled devotion." } }
    }

    fun label(context: Context, am: String, en: String) = if (isAmharic(context)) am else en

    fun smallIcon(context: Context): Int =
        context.resources.getIdentifier("notification_icon", "drawable", context.packageName).takeIf { it != 0 }
            ?: context.resources.getIdentifier("ic_launcher", "mipmap", context.packageName).takeIf { it != 0 }
            ?: android.R.drawable.ic_lock_idle_alarm

    fun soundUri(context: Context): Uri {
        val raw = context.resources.getIdentifier("alarm_bell", "raw", context.packageName)
        return if (raw != 0) Uri.parse("android.resource://${context.packageName}/$raw")
        else RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
            ?: Settings.System.DEFAULT_ALARM_ALERT_URI
    }

    val alarmAudioAttributes: AudioAttributes = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ALARM)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .build()

    fun ensureChannels(context: Context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        if (nm.getNotificationChannel(RINGING_CHANNEL) == null) {
            // Silent channel: the foreground service plays the looping bell itself.
            nm.createNotificationChannel(
                NotificationChannel(RINGING_CHANNEL, "Ringing prayer alarms", NotificationManager.IMPORTANCE_HIGH).apply {
                    description = "Shows the alarm screen while a prayer or fasting alarm rings"
                    setSound(null, null)
                    enableVibration(false)
                    lockscreenVisibility = Notification.VISIBILITY_PUBLIC
                    setBypassDnd(true)
                }
            )
        }
        if (nm.getNotificationChannel(FALLBACK_CHANNEL) == null) {
            nm.createNotificationChannel(
                NotificationChannel(FALLBACK_CHANNEL, "Prayer alarms (backup)", NotificationManager.IMPORTANCE_HIGH).apply {
                    description = "Used when the alarm service cannot start"
                    setSound(soundUri(context), alarmAudioAttributes)
                    enableVibration(true)
                    vibrationPattern = longArrayOf(0, 600, 400, 600, 400, 600)
                    lockscreenVisibility = Notification.VISIBILITY_PUBLIC
                    setBypassDnd(true)
                }
            )
        }
        if (nm.getNotificationChannel(MISSED_CHANNEL) == null) {
            nm.createNotificationChannel(
                NotificationChannel(MISSED_CHANNEL, "Missed prayer alarms", NotificationManager.IMPORTANCE_DEFAULT).apply {
                    description = "Alarms that rang without being answered"
                }
            )
        }
    }

    fun alarmScreenIntent(context: Context, alarmId: Int, extras: JSONObject): Intent =
        Intent(context, EletAlarmActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_NO_USER_ACTION)
            putExtra(EletAlarmScheduler.EXTRA_ALARM_ID, alarmId)
            putExtra(EletAlarmScheduler.EXTRA_TITLE_AM, extras.optString("titleAm"))
            putExtra(EletAlarmScheduler.EXTRA_TITLE_EN, extras.optString("titleEn"))
            putExtra(EletAlarmScheduler.EXTRA_SUBTITLE_AM, extras.optString("subtitleAm"))
            putExtra(EletAlarmScheduler.EXTRA_SUBTITLE_EN, extras.optString("subtitleEn"))
            putExtra(EletAlarmScheduler.EXTRA_KIND, extras.optString("kind", "prayer"))
        }

    fun alarmScreenPendingIntent(context: Context, alarmId: Int, extras: JSONObject): PendingIntent =
        PendingIntent.getActivity(
            context,
            alarmId,
            alarmScreenIntent(context, alarmId, extras),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

    fun serviceActionPendingIntent(context: Context, action: String, alarmId: Int, extras: JSONObject): PendingIntent {
        val intent = Intent(context, EletAlarmService::class.java).apply {
            this.action = action
            putExtra(EletAlarmScheduler.EXTRA_ALARM_ID, alarmId)
            putExtra(EletAlarmScheduler.EXTRA_TITLE_AM, extras.optString("titleAm"))
            putExtra(EletAlarmScheduler.EXTRA_TITLE_EN, extras.optString("titleEn"))
            putExtra(EletAlarmScheduler.EXTRA_SUBTITLE_AM, extras.optString("subtitleAm"))
            putExtra(EletAlarmScheduler.EXTRA_SUBTITLE_EN, extras.optString("subtitleEn"))
            putExtra(EletAlarmScheduler.EXTRA_KIND, extras.optString("kind", "prayer"))
        }
        val code = if (action == EletAlarmService.ACTION_SNOOZE) 1 else 2
        return PendingIntent.getService(context, code, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    }

    fun buildRinging(context: Context, alarmId: Int, extras: JSONObject): Notification {
        ensureChannels(context)
        val screen = alarmScreenPendingIntent(context, alarmId, extras)
        val snoozeMinutes = EletAlarmScheduler.snoozeMinutes(context)
        return NotificationCompat.Builder(context, RINGING_CHANNEL)
            .setSmallIcon(smallIcon(context))
            .setColor(0xFFC89D42.toInt())
            .setContentTitle(title(context, extras))
            .setContentText(subtitle(context, extras))
            .setStyle(NotificationCompat.BigTextStyle().bigText(subtitle(context, extras)))
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setAutoCancel(false)
            .setSilent(true)
            .setContentIntent(screen)
            .setFullScreenIntent(screen, true)
            .addAction(
                0,
                label(context, "ለ$snoozeMinutes ደቂቃ አዘግይ", "Snooze $snoozeMinutes min"),
                serviceActionPendingIntent(context, EletAlarmService.ACTION_SNOOZE, alarmId, extras)
            )
            .addAction(
                0,
                label(context, "አቁም", "Dismiss"),
                serviceActionPendingIntent(context, EletAlarmService.ACTION_DISMISS, alarmId, extras)
            )
            .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
            .build()
    }

    /** Insistent (looping) notification used if the foreground service could not start. */
    fun postFallbackAlarm(context: Context, alarmId: Int, extras: JSONObject) {
        ensureChannels(context)
        val screen = alarmScreenPendingIntent(context, alarmId, extras)
        val notification = NotificationCompat.Builder(context, FALLBACK_CHANNEL)
            .setSmallIcon(smallIcon(context))
            .setColor(0xFFC89D42.toInt())
            .setContentTitle(title(context, extras))
            .setContentText(subtitle(context, extras))
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setSound(soundUri(context), AudioManager.STREAM_ALARM)
            .setVibrate(longArrayOf(0, 600, 400, 600, 400, 600))
            .setAutoCancel(true)
            .setContentIntent(screen)
            .setFullScreenIntent(screen, true)
            .setTimeoutAfter(5 * 60_000L)
            .build()
        notification.flags = notification.flags or Notification.FLAG_INSISTENT
        try {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            nm.notify(RINGING_NOTIFICATION_ID + 1, notification)
        } catch (_: SecurityException) {}
        EletAlarmService.tryLaunchScreen(context, alarmId, extras)
    }

    fun postMissed(context: Context, alarmId: Int, extras: JSONObject) {
        ensureChannels(context)
        val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
            ?: Intent(context, MainActivity::class.java)
        val pi = PendingIntent.getActivity(
            context, alarmId + 2_000_000, launch,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val notification = NotificationCompat.Builder(context, MISSED_CHANNEL)
            .setSmallIcon(smallIcon(context))
            .setColor(0xFFC89D42.toInt())
            .setContentTitle(label(context, "ያልተመለሰ ደወል", "Unanswered alarm"))
            .setContentText(title(context, extras))
            .setAutoCancel(true)
            .setContentIntent(pi)
            .build()
        try {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            nm.notify(alarmId + 3_000_000, notification)
        } catch (_: SecurityException) {}
    }
}

/**
 * Foreground service that rings: looping bell on the alarm stream, vibration, and the
 * full-screen alarm screen. Stops on dismiss, snooze, or after [AUTO_STOP_MS].
 */
class EletAlarmService : Service() {
    companion object {
        const val ACTION_START = "me.eyuel.elet.action.ALARM_START"
        const val ACTION_DISMISS = "me.eyuel.elet.action.ALARM_DISMISS"
        const val ACTION_SNOOZE = "me.eyuel.elet.action.ALARM_SNOOZE"
        private const val AUTO_STOP_MS = 5 * 60_000L

        @Volatile var isRinging = false
            private set

        @Volatile var currentAlarmId = 0
            private set

        /** Alarm screen registers here so it closes when the alarm stops from the notification. */
        var onStopped: (() -> Unit)? = null

        /**
         * Opens the alarm screen. Android allows this while Elet is in the foreground, when
         * "Display over other apps" is granted, and always below Android 10. Where it is
         * refused the call does nothing, and the full-screen notification shows the screen
         * on the lock screen or as a heads-up alert.
         */
        fun tryLaunchScreen(context: Context, alarmId: Int, extras: JSONObject) {
            try {
                context.startActivity(EletAlarmNotifications.alarmScreenIntent(context, alarmId, extras))
            } catch (_: Exception) {}
        }

        fun stop(context: Context, action: String, alarmId: Int, extras: JSONObject) {
            val intent = Intent(context, EletAlarmService::class.java).apply {
                this.action = action
                putExtra(EletAlarmScheduler.EXTRA_ALARM_ID, alarmId)
                putExtra(EletAlarmScheduler.EXTRA_TITLE_AM, extras.optString("titleAm"))
                putExtra(EletAlarmScheduler.EXTRA_TITLE_EN, extras.optString("titleEn"))
                putExtra(EletAlarmScheduler.EXTRA_SUBTITLE_AM, extras.optString("subtitleAm"))
                putExtra(EletAlarmScheduler.EXTRA_SUBTITLE_EN, extras.optString("subtitleEn"))
                putExtra(EletAlarmScheduler.EXTRA_KIND, extras.optString("kind", "prayer"))
            }
            if (isRinging) {
                try { context.startService(intent) } catch (_: Exception) {}
            } else if (action == ACTION_SNOOZE) {
                EletAlarmScheduler.snooze(context, alarmId, extras)
            }
            if (!isRinging) {
                val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                nm.cancel(EletAlarmNotifications.RINGING_NOTIFICATION_ID + 1)
            }
        }
    }

    private var player: MediaPlayer? = null
    private var vibrator: Vibrator? = null
    private var wakeLock: PowerManager.WakeLock? = null
    private var focusRequest: AudioFocusRequest? = null
    private val handler = Handler(Looper.getMainLooper())
    private var currentExtras = JSONObject()
    private var overlay: View? = null
    private val autoStop = Runnable {
        EletAlarmNotifications.postMissed(this, currentAlarmId, currentExtras)
        stopRinging()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val alarmId = intent?.getIntExtra(EletAlarmScheduler.EXTRA_ALARM_ID, 0) ?: 0
        val extras = if (intent != null) EletAlarmScheduler.extrasFromIntent(intent) else JSONObject()

        when (intent?.action) {
            ACTION_START -> startRinging(alarmId, extras)
            ACTION_SNOOZE -> {
                EletAlarmScheduler.snooze(this, alarmId, extras)
                stopRinging()
            }
            ACTION_DISMISS -> stopRinging()
            else -> stopRinging()
        }
        return START_NOT_STICKY
    }

    private fun startRinging(alarmId: Int, extras: JSONObject) {
        val notification = EletAlarmNotifications.buildRinging(this, alarmId, extras)
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                startForeground(
                    EletAlarmNotifications.RINGING_NOTIFICATION_ID,
                    notification,
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
                )
            } else {
                startForeground(EletAlarmNotifications.RINGING_NOTIFICATION_ID, notification)
            }
        } catch (e: Exception) {
            android.util.Log.w(EletAlarmLog.TAG, "ringing service could not enter the foreground", e)
            EletAlarmLog.note(this, "service", "failed")
            EletAlarmNotifications.postFallbackAlarm(this, alarmId, extras)
            stopSelf()
            return
        }

        // A second alarm while one rings replaces it.
        releaseMedia()
        currentAlarmId = alarmId
        currentExtras = extras
        isRinging = true

        val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
        wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Elet:AlarmRinging").apply {
            acquire(AUTO_STOP_MS + 10_000L)
        }

        playBell()
        EletAlarmLog.note(this, "bell", player != null)
        vibrate()
        // Over other apps the alarm is drawn as a full-screen window, which works on every
        // phone maker once "Display over other apps" is allowed. On the lock screen, or with
        // the screen off, the activity opens through the full-screen notification.
        val overApps = showOverlay(extras)
        if (!overApps) EletAlarmService.tryLaunchScreen(this, alarmId, extras)
        EletAlarmLog.note(this, "screen", if (overApps) "overlay" else "requested")

        handler.removeCallbacks(autoStop)
        handler.postDelayed(autoStop, AUTO_STOP_MS)
    }

    private fun playBell() {
        val audio = getSystemService(Context.AUDIO_SERVICE) as AudioManager
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            focusRequest = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                .setAudioAttributes(EletAlarmNotifications.alarmAudioAttributes)
                .build()
            focusRequest?.let { audio.requestAudioFocus(it) }
        }

        val candidates = listOfNotNull(
            EletAlarmNotifications.soundUri(this),
            RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM),
            RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE)
        )
        for (uri in candidates) {
            try {
                player = MediaPlayer().apply {
                    setAudioAttributes(EletAlarmNotifications.alarmAudioAttributes)
                    setDataSource(this@EletAlarmService, uri)
                    isLooping = true
                    prepare()
                    start()
                }
                return
            } catch (_: Exception) {
                try { player?.release() } catch (_: Exception) {}
                player = null
            }
        }
    }

    /** Full-screen window over whatever app is open. Returns false when it cannot be shown. */
    private fun showOverlay(extras: JSONObject): Boolean {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(this)) return false
        val keyguard = getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
        val power = getSystemService(Context.POWER_SERVICE) as PowerManager
        if (keyguard.isKeyguardLocked || !power.isInteractive) return false
        return try {
            removeOverlay()
            val statusBarId = resources.getIdentifier("status_bar_height", "dimen", "android")
            val topInset = if (statusBarId != 0) resources.getDimensionPixelSize(statusBarId) else 0
            // System bars draw above overlay windows: keep the buttons clear of the navigation bar.
            val navBarId = resources.getIdentifier("navigation_bar_height", "dimen", "android")
            val bottomInset = if (navBarId != 0) resources.getDimensionPixelSize(navBarId) else 0
            val view = EletAlarmView.build(this, extras, object : EletAlarmView.Actions {
                override fun beginPrayer() {
                    val open = Intent(Intent.ACTION_VIEW, Uri.parse("elet:///practice/prayer")).apply {
                        setPackage(packageName)
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                    }
                    try { startActivity(open) } catch (_: Exception) {
                        packageManager.getLaunchIntentForPackage(packageName)?.let {
                            try { startActivity(it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (_: Exception) {}
                        }
                    }
                    stopRinging()
                }
                override fun snooze() {
                    EletAlarmScheduler.snooze(this@EletAlarmService, currentAlarmId, currentExtras)
                    stopRinging()
                }
                override fun dismiss() = stopRinging()
            }, topInset, bottomInset)
            // Back must not silently close a ringing alarm; volume keys still work.
            view.isFocusableInTouchMode = true
            view.setOnKeyListener { _, keyCode, _ -> keyCode == KeyEvent.KEYCODE_BACK }
            @Suppress("DEPRECATION")
            val type = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
            } else {
                WindowManager.LayoutParams.TYPE_PHONE
            }
            val params = WindowManager.LayoutParams(
                WindowManager.LayoutParams.MATCH_PARENT,
                WindowManager.LayoutParams.MATCH_PARENT,
                type,
                WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON or
                    WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
                    WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED,
                PixelFormat.OPAQUE
            ).apply {
                gravity = Gravity.TOP or Gravity.START
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                    layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
                }
            }
            (getSystemService(Context.WINDOW_SERVICE) as WindowManager).addView(view, params)
            view.requestFocus()
            overlay = view
            true
        } catch (_: Exception) {
            overlay = null
            false
        }
    }

    private fun removeOverlay() {
        val view = overlay ?: return
        overlay = null
        try { (getSystemService(Context.WINDOW_SERVICE) as WindowManager).removeView(view) } catch (_: Exception) {}
    }

    private fun vibrate() {
        val v = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            (getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager).defaultVibrator
        } else {
            @Suppress("DEPRECATION")
            getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
        }
        vibrator = v
        if (!v.hasVibrator()) return
        val pattern = longArrayOf(0, 800, 600, 800, 600)
        try {
            @Suppress("DEPRECATION")
            v.vibrate(VibrationEffect.createWaveform(pattern, 0), EletAlarmNotifications.alarmAudioAttributes)
        } catch (_: Exception) {}
    }

    private fun releaseMedia() {
        try { player?.stop() } catch (_: Exception) {}
        try { player?.release() } catch (_: Exception) {}
        player = null
        try { vibrator?.cancel() } catch (_: Exception) {}
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val audio = getSystemService(Context.AUDIO_SERVICE) as AudioManager
            focusRequest?.let { audio.abandonAudioFocusRequest(it) }
            focusRequest = null
        }
    }

    private fun stopRinging() {
        handler.removeCallbacks(autoStop)
        removeOverlay()
        releaseMedia()
        isRinging = false
        try { wakeLock?.let { if (it.isHeld) it.release() } } catch (_: Exception) {}
        wakeLock = null
        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        nm.cancel(EletAlarmNotifications.RINGING_NOTIFICATION_ID + 1)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            stopForeground(STOP_FOREGROUND_REMOVE)
        } else {
            @Suppress("DEPRECATION")
            stopForeground(true)
        }
        onStopped?.invoke()
        stopSelf()
    }

    override fun onDestroy() {
        handler.removeCallbacks(autoStop)
        removeOverlay()
        releaseMedia()
        isRinging = false
        try { wakeLock?.let { if (it.isHeld) it.release() } } catch (_: Exception) {}
        super.onDestroy()
    }
}
