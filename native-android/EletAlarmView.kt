package me.eyuel.elet

import android.content.Context
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.text.format.DateFormat
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import org.json.JSONObject
import java.util.Date

/**
 * The ringing alarm's face. Built in code so the lock-screen activity and the
 * over-other-apps window show exactly the same screen without React Native.
 */
object EletAlarmView {
    val BG: Int = Color.parseColor("#1C120D")
    private val SURFACE = Color.parseColor("#33241B")
    private val PRIMARY = Color.parseColor("#8E4424")
    private val GOLD = Color.parseColor("#C89D42")
    private val MUTED = Color.parseColor("#D9C8B8")

    interface Actions {
        fun beginPrayer()
        fun snooze()
        fun dismiss()
    }

    fun build(context: Context, extras: JSONObject, actions: Actions, topInset: Int = 0, bottomInset: Int = 0): View {
        fun dp(value: Int): Int =
            TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value.toFloat(), context.resources.displayMetrics).toInt()
        fun l(am: String, en: String) = EletAlarmNotifications.label(context, am, en)

        val root = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setBackgroundColor(BG)
            setPadding(dp(28), dp(48) + topInset, dp(28), dp(36) + bottomInset)
            // Swallow touches so nothing behind the alarm can be pressed by accident.
            isClickable = true
        }

        root.addView(TextView(context).apply {
            text = l("ዕለት", "Elet")
            setTextColor(GOLD)
            textSize = 16f
            letterSpacing = 0.2f
            gravity = Gravity.CENTER
        })

        root.addView(TextView(context).apply {
            text = DateFormat.getTimeFormat(context).format(Date())
            setTextColor(Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 64f)
            typeface = Typeface.create("sans-serif-light", Typeface.NORMAL)
            gravity = Gravity.CENTER
            setPadding(0, dp(24), 0, dp(8))
        })

        // Cross ornament, drawn with text so no drawable resource is needed.
        root.addView(TextView(context).apply {
            text = "☩"
            setTextColor(GOLD)
            textSize = 40f
            gravity = Gravity.CENTER
            setPadding(0, dp(8), 0, dp(8))
        })

        root.addView(TextView(context).apply {
            text = EletAlarmNotifications.title(context, extras)
            setTextColor(Color.WHITE)
            textSize = 24f
            setTypeface(typeface, Typeface.BOLD)
            gravity = Gravity.CENTER
            setPadding(0, dp(8), 0, dp(8))
        })

        root.addView(TextView(context).apply {
            text = EletAlarmNotifications.subtitle(context, extras)
            setTextColor(MUTED)
            textSize = 16f
            gravity = Gravity.CENTER
            setLineSpacing(0f, 1.25f)
        })

        root.addView(View(context), LinearLayout.LayoutParams(0, 0, 1f))

        val minutes = EletAlarmScheduler.snoozeMinutes(context)
        root.addView(pill(context, l("ጸሎት ጀምር", "Begin prayer"), GOLD, BG) { actions.beginPrayer() }, button(context))
        root.addView(pill(context, l("ለ$minutes ደቂቃ አዘግይ", "Snooze $minutes min"), SURFACE, Color.WHITE) { actions.snooze() }, button(context))
        root.addView(pill(context, l("አቁም", "Dismiss"), PRIMARY, Color.WHITE) { actions.dismiss() }, button(context))
        return root
    }

    private fun button(context: Context) = LinearLayout.LayoutParams(
        LinearLayout.LayoutParams.MATCH_PARENT,
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, 56f, context.resources.displayMetrics).toInt()
    ).apply {
        topMargin = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, 12f, context.resources.displayMetrics).toInt()
    }

    private fun pill(context: Context, label: String, bg: Int, fg: Int, onClick: () -> Unit): Button =
        Button(context).apply {
            text = label
            isAllCaps = false
            textSize = 17f
            setTextColor(fg)
            stateListAnimator = null
            background = GradientDrawable().apply {
                cornerRadius = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, 28f, context.resources.displayMetrics)
                setColor(bg)
            }
            setOnClickListener { onClick() }
        }
}
