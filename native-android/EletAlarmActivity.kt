package me.eyuel.elet

import android.app.Activity
import android.app.KeyguardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.WindowInsets
import android.view.WindowManager
import org.json.JSONObject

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
        window.statusBarColor = EletAlarmView.BG
        @Suppress("DEPRECATION")
        window.navigationBarColor = EletAlarmView.BG
    }

    private fun bind(intent: Intent) {
        alarmId = intent.getIntExtra(EletAlarmScheduler.EXTRA_ALARM_ID, EletAlarmService.currentAlarmId)
        extras = EletAlarmScheduler.extrasFromIntent(intent)
        EletAlarmLog.note(this, "alarmScreen", true)
        val view = EletAlarmView.build(this, extras, object : EletAlarmView.Actions {
            override fun beginPrayer() = this@EletAlarmActivity.beginPrayer()
            override fun snooze() = this@EletAlarmActivity.snooze()
            override fun dismiss() = this@EletAlarmActivity.dismiss()
        })
        // Android 15+ draws this screen edge to edge: add the system bars to the face's own
        // padding (fitsSystemWindows would replace that padding and lose the side margins).
        val baseLeft = view.paddingLeft
        val baseTop = view.paddingTop
        val baseRight = view.paddingRight
        val baseBottom = view.paddingBottom
        view.setOnApplyWindowInsetsListener { v, insets ->
            val top: Int
            val bottom: Int
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                val bars = insets.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout())
                top = bars.top
                bottom = bars.bottom
            } else {
                @Suppress("DEPRECATION")
                top = insets.systemWindowInsetTop
                @Suppress("DEPRECATION")
                bottom = insets.systemWindowInsetBottom
            }
            v.setPadding(baseLeft, baseTop + top, baseRight, baseBottom + bottom)
            insets
        }
        setContentView(view)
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
}
