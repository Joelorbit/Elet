package me.eyuel.elet

import android.app.Activity
import android.app.KeyguardManager
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.text.format.DateFormat
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import org.json.JSONObject
import java.util.Date

/**
 * Native full-screen alarm. Shows over the lock screen and over other apps, with no
 * dependency on the React Native runtime, so it appears instantly even from a cold start.
 */
class EletAlarmActivity : Activity() {
    private var alarmId = 0
    private var extras = JSONObject()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        showOverLockScreen()
        bind(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        bind(intent)
    }

    override fun onResume() {
        super.onResume()
        EletAlarmService.onStopped = { runOnUiThread { finishAndRemoveTask() } }
    }

    override fun onDestroy() {
        if (EletAlarmService.onStopped != null) EletAlarmService.onStopped = null
        super.onDestroy()
    }

    @Deprecated("Back must not silently dismiss a ringing alarm.")
    override fun onBackPressed() {
        // Require an explicit choice: Dismiss, Snooze or Begin prayer.
    }

    private fun showOverLockScreen() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
        } else {
            @Suppress("DEPRECATION")
            window.addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                    WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
            )
        }
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        @Suppress("DEPRECATION")
        window.statusBarColor = BG
        @Suppress("DEPRECATION")
        window.navigationBarColor = BG
    }

    private fun bind(intent: Intent) {
        alarmId = intent.getIntExtra(EletAlarmScheduler.EXTRA_ALARM_ID, EletAlarmService.currentAlarmId)
        extras = EletAlarmScheduler.extrasFromIntent(intent)
        setContentView(buildLayout())
    }

    private fun dp(value: Int): Int =
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value.toFloat(), resources.displayMetrics).toInt()

    private fun l(am: String, en: String) = EletAlarmNotifications.label(this, am, en)

    private fun buildLayout(): View {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setBackgroundColor(BG)
            fitsSystemWindows = true
            setPadding(dp(28), dp(48), dp(28), dp(32))
        }

        root.addView(TextView(this).apply {
            text = l("ዕለት", "Elet")
            setTextColor(GOLD)
            textSize = 16f
            letterSpacing = 0.2f
            gravity = Gravity.CENTER
        })

        root.addView(TextView(this).apply {
            text = DateFormat.getTimeFormat(this@EletAlarmActivity).format(Date())
            setTextColor(Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 64f)
            typeface = Typeface.create("sans-serif-light", Typeface.NORMAL)
            gravity = Gravity.CENTER
            setPadding(0, dp(24), 0, dp(8))
        })

        // Cross ornament, drawn with text so no drawable resource is needed.
        root.addView(TextView(this).apply {
            text = "☩"
            setTextColor(GOLD)
            textSize = 40f
            gravity = Gravity.CENTER
            setPadding(0, dp(8), 0, dp(8))
        })

        root.addView(TextView(this).apply {
            text = EletAlarmNotifications.title(this@EletAlarmActivity, extras)
            setTextColor(Color.WHITE)
            textSize = 24f
            setTypeface(typeface, Typeface.BOLD)
            gravity = Gravity.CENTER
            setPadding(0, dp(8), 0, dp(8))
        })

        root.addView(TextView(this).apply {
            text = EletAlarmNotifications.subtitle(this@EletAlarmActivity, extras)
            setTextColor(MUTED)
            textSize = 16f
            gravity = Gravity.CENTER
            setLineSpacing(0f, 1.25f)
        })

        root.addView(View(this), LinearLayout.LayoutParams(0, 0, 1f))

        root.addView(
            pill(l("ጸሎት ጀምር", "Begin prayer"), GOLD, BG) { beginPrayer() },
            fullWidth()
        )
        val minutes = EletAlarmScheduler.snoozeMinutes(this)
        root.addView(
            pill(l("ለ$minutes ደቂቃ አዘግይ", "Snooze $minutes min"), SURFACE, Color.WHITE) { snooze() },
            fullWidth()
        )
        root.addView(
            pill(l("አቁም", "Dismiss"), PRIMARY, Color.WHITE) { dismiss() },
            fullWidth()
        )
        return root
    }

    private fun fullWidth() = LinearLayout.LayoutParams(
        LinearLayout.LayoutParams.MATCH_PARENT,
        dp(56)
    ).apply { topMargin = dp(12) }

    private fun pill(label: String, bg: Int, fg: Int, onClick: () -> Unit): Button =
        Button(this).apply {
            text = label
            isAllCaps = false
            textSize = 17f
            setTextColor(fg)
            stateListAnimator = null
            background = GradientDrawable().apply {
                cornerRadius = dp(28).toFloat()
                setColor(bg)
            }
            setOnClickListener { onClick() }
        }

    private fun dismiss() {
        EletAlarmService.stop(this, EletAlarmService.ACTION_DISMISS, alarmId, extras)
        finishAndRemoveTask()
    }

    private fun snooze() {
        EletAlarmService.stop(this, EletAlarmService.ACTION_SNOOZE, alarmId, extras)
        finishAndRemoveTask()
    }

    private fun beginPrayer() {
        EletAlarmService.stop(this, EletAlarmService.ACTION_DISMISS, alarmId, extras)
        val open = Intent(Intent.ACTION_VIEW, Uri.parse("elet:///practice/prayer")).apply {
            setPackage(packageName)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        }
        val keyguard = getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
        if (keyguard.isKeyguardLocked) {
            // Ask the user to unlock first; the app itself never shows over the lock screen.
            keyguard.requestDismissKeyguard(this, object : KeyguardManager.KeyguardDismissCallback() {
                override fun onDismissSucceeded() {
                    launch(open)
                }
                override fun onDismissCancelled() {
                    finishAndRemoveTask()
                }
                override fun onDismissError() {
                    finishAndRemoveTask()
                }
            })
        } else {
            launch(open)
        }
    }

    private fun launch(open: Intent) {
        try {
            startActivity(open)
        } catch (_: Exception) {
            packageManager.getLaunchIntentForPackage(packageName)?.let { startActivity(it) }
        }
        finishAndRemoveTask()
    }

    private companion object {
        val BG = Color.parseColor("#1C120D")
        val SURFACE = Color.parseColor("#33241B")
        val PRIMARY = Color.parseColor("#8E4424")
        val GOLD = Color.parseColor("#C89D42")
        val MUTED = Color.parseColor("#D9C8B8")
    }
}
