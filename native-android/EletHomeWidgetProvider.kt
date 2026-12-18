package me.eyuel.elet

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.SystemClock
import android.view.View
import android.widget.RemoteViews
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar
import java.util.Locale

/**
 * Home widget: today's Ethiopian date and feast, the next prayer hour with a live
 * countdown, the fast-season day, and shortcuts. The app hands over a snapshot that
 * covers the next two months, so the widget stays correct at midnight without the app
 * running. It refreshes itself at the next prayer hour and at midnight.
 */
class EletHomeWidgetProvider : AppWidgetProvider() {
    companion object {
        private const val PREFS = "elet_widget_v1"
        private const val KEY_SNAPSHOT = "snapshot"
        const val ACTION_TICK = "me.eyuel.elet.action.WIDGET_TICK"
        private const val TICK_REQUEST = 870001

        fun saveSnapshot(context: Context, json: String) {
            context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .edit().putString(KEY_SNAPSHOT, json).apply()
            refreshAll(context)
        }

        /** Redraws every placed widget, e.g. after the app language or prayer times change. */
        fun refreshAll(context: Context) {
            try {
                val manager = AppWidgetManager.getInstance(context)
                val ids = manager.getAppWidgetIds(ComponentName(context, EletHomeWidgetProvider::class.java))
                if (ids.isNotEmpty()) render(context, manager, ids) else cancelTick(context)
            } catch (_: Exception) {}
        }

        private fun snapshot(context: Context): JSONObject? = try {
            context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY_SNAPSHOT, null)
                ?.let { JSONObject(it) }
        } catch (_: Exception) {
            null
        }

        private fun dateKey(cal: Calendar) = String.format(
            Locale.US, "%04d-%02d-%02d",
            cal.get(Calendar.YEAR), cal.get(Calendar.MONTH) + 1, cal.get(Calendar.DAY_OF_MONTH)
        )

        private data class NextPrayer(val title: String, val at: Long)

        /** Earliest upcoming prayer within the next eight days, honouring weekday selections. */
        private fun nextPrayer(prayers: JSONArray?, am: Boolean, now: Long): NextPrayer? {
            if (prayers == null) return null
            var best: NextPrayer? = null
            for (i in 0 until prayers.length()) {
                val p = prayers.optJSONObject(i) ?: continue
                val days = p.optJSONArray("days")
                val allowed = (0 until (days?.length() ?: 0)).map { days!!.optInt(it) }.toSet()
                val cal = Calendar.getInstance().apply {
                    timeInMillis = now
                    set(Calendar.HOUR_OF_DAY, p.optInt("hour"))
                    set(Calendar.MINUTE, p.optInt("minute"))
                    set(Calendar.SECOND, 0)
                    set(Calendar.MILLISECOND, 0)
                }
                for (offset in 0..7) {
                    val weekday = cal.get(Calendar.DAY_OF_WEEK) - 1 // 0 = Sunday
                    if (cal.timeInMillis > now && (allowed.isEmpty() || weekday in allowed)) {
                        if (best == null || cal.timeInMillis < best.at) {
                            best = NextPrayer(p.optString(if (am) "am" else "en"), cal.timeInMillis)
                        }
                        break
                    }
                    cal.add(Calendar.DAY_OF_YEAR, 1)
                }
            }
            return best
        }

        private fun formatTime(context: Context, at: Long): String =
            android.text.format.DateFormat.getTimeFormat(context).format(java.util.Date(at))

        private fun render(context: Context, manager: AppWidgetManager, ids: IntArray) {
            val snap = snapshot(context)
            val am = (snap?.optString("language")?.takeIf { it.isNotEmpty() }
                ?: EletAlarmScheduler.language(context)) != "en"
            val now = System.currentTimeMillis()
            val today = snap?.optJSONObject("days")?.optJSONObject(dateKey(Calendar.getInstance()))
            val next = nextPrayer(snap?.optJSONArray("prayers"), am, now)
            val lang = if (am) "am" else "en"

            ids.forEach { widgetId ->
                val views = RemoteViews(context.packageName, R.layout.elet_home_widget)

                val dateText = today?.optJSONObject("date")?.optString(lang).orEmpty()
                views.setTextViewText(
                    R.id.elet_widget_subtitle,
                    dateText.ifEmpty { if (am) "ፈጣን መግቢያ" else "Quick access" }
                )

                val feast = today?.optJSONObject("feast")?.optString(lang).orEmpty()
                views.setViewVisibility(R.id.elet_widget_feast, if (feast.isEmpty()) View.GONE else View.VISIBLE)
                views.setTextViewText(R.id.elet_widget_feast, feast)

                val fast = today?.optJSONObject("fast")?.optString(lang).orEmpty()
                views.setViewVisibility(R.id.elet_widget_fast, if (fast.isEmpty()) View.GONE else View.VISIBLE)
                views.setTextViewText(R.id.elet_widget_fast, fast)

                if (next != null) {
                    val label = if (am) "ቀጣይ፦ ${next.title} • ${formatTime(context, next.at)}"
                    else "Next: ${next.title} • ${formatTime(context, next.at)}"
                    views.setTextViewText(R.id.elet_widget_next_label, label)
                    val remaining = next.at - now
                    // A countdown is only useful the same day; beyond that the time says enough.
                    if (remaining in 1..(18L * 3600_000L)) {
                        views.setChronometer(R.id.elet_widget_countdown, SystemClock.elapsedRealtime() + remaining, null, true)
                        views.setChronometerCountDown(R.id.elet_widget_countdown, true)
                        views.setViewVisibility(R.id.elet_widget_countdown, View.VISIBLE)
                    } else {
                        views.setChronometer(R.id.elet_widget_countdown, SystemClock.elapsedRealtime(), null, false)
                        views.setViewVisibility(R.id.elet_widget_countdown, View.GONE)
                    }
                } else {
                    views.setTextViewText(
                        R.id.elet_widget_next_label,
                        if (am) "የጸሎት ሰዓታትን በዕለት ውስጥ ያዘጋጁ" else "Set your prayer hours in Elet"
                    )
                    views.setChronometer(R.id.elet_widget_countdown, SystemClock.elapsedRealtime(), null, false)
                    views.setViewVisibility(R.id.elet_widget_countdown, View.GONE)
                }

                views.setContentDescription(
                    R.id.elet_widget_root,
                    if (am) "ዕለት፦ $dateText $feast" else "Elet: $dateText $feast"
                )
                views.setTextViewText(R.id.elet_widget_prayer, if (am) "ጸሎት" else "Prayer")
                views.setTextViewText(R.id.elet_widget_calendar, if (am) "ቀን መቁጠሪያ" else "Calendar")
                views.setTextViewText(R.id.elet_widget_scripture, if (am) "ቅዱስ ቃል" else "Scripture")

                bindRoute(context, views, widgetId, R.id.elet_widget_prayer, "elet:///practice/prayer", 1)
                bindRoute(context, views, widgetId, R.id.elet_widget_next, "elet:///practice/prayer", 4)
                bindRoute(context, views, widgetId, R.id.elet_widget_calendar, "elet:///calendar", 2)
                bindRoute(context, views, widgetId, R.id.elet_widget_header, "elet:///calendar", 5)
                bindRoute(context, views, widgetId, R.id.elet_widget_feast, "elet:///calendar", 6)
                bindRoute(context, views, widgetId, R.id.elet_widget_fast, "elet:///practice/fasting", 7)
                bindRoute(context, views, widgetId, R.id.elet_widget_scripture, "elet:///daily-scripture", 3)

                manager.updateAppWidget(widgetId, views)
            }

            scheduleTick(context, next?.at)
        }

        /** Wake the widget at the next prayer hour or the next midnight, whichever is first. */
        private fun scheduleTick(context: Context, nextPrayerAt: Long?) {
            val midnight = Calendar.getInstance().apply {
                add(Calendar.DAY_OF_YEAR, 1)
                set(Calendar.HOUR_OF_DAY, 0)
                set(Calendar.MINUTE, 0)
                set(Calendar.SECOND, 5)
                set(Calendar.MILLISECOND, 0)
            }.timeInMillis
            val at = minOf(midnight, (nextPrayerAt ?: Long.MAX_VALUE) + 1_000L)
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            val pending = tickIntent(context)
            try {
                // Non-wakeup: a sleeping phone shows the refreshed widget as soon as it wakes.
                if (EletAlarmScheduler.canScheduleExact(context)) {
                    alarmManager.setExact(AlarmManager.RTC, at, pending)
                } else {
                    alarmManager.set(AlarmManager.RTC, at, pending)
                }
            } catch (_: Exception) {
                alarmManager.set(AlarmManager.RTC, at, pending)
            }
        }

        private fun cancelTick(context: Context) {
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            alarmManager.cancel(tickIntent(context))
        }

        private fun tickIntent(context: Context): PendingIntent {
            val intent = Intent(context, EletHomeWidgetProvider::class.java).setAction(ACTION_TICK)
            return PendingIntent.getBroadcast(
                context, TICK_REQUEST, intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
        }

        private fun bindRoute(
            context: Context,
            views: RemoteViews,
            widgetId: Int,
            viewId: Int,
            route: String,
            actionId: Int
        ) {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(route), context, MainActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            }
            val pendingIntent = PendingIntent.getActivity(
                context,
                widgetId * 10 + actionId,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(viewId, pendingIntent)
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == ACTION_TICK) {
            refreshAll(context)
            return
        }
        super.onReceive(context, intent)
    }

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        render(context, appWidgetManager, appWidgetIds)
    }

    override fun onDisabled(context: Context) {
        cancelTick(context)
    }
}
