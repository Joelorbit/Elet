package me.eyuel.elet

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.RemoteViews

/** Small, dependency-free Android home widget. It uses the platform RemoteViews API. */
class EletHomeWidgetProvider : AppWidgetProvider() {
    companion object {
        /** Redraws every placed widget, e.g. after the app language changes. */
        fun refreshAll(context: Context) {
            try {
                val manager = AppWidgetManager.getInstance(context)
                val ids = manager.getAppWidgetIds(android.content.ComponentName(context, EletHomeWidgetProvider::class.java))
                if (ids.isNotEmpty()) EletHomeWidgetProvider().onUpdate(context, manager, ids)
            } catch (_: Exception) {}
        }
    }

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        appWidgetIds.forEach { appWidgetId ->
            val views = RemoteViews(context.packageName, R.layout.elet_home_widget)
            val am = EletAlarmScheduler.language(context) != "en"
            views.setContentDescription(
                R.id.elet_widget_root,
                if (am) "ዕለት፦ ጸሎት፣ ቀን መቁጠሪያና ቅዱስ ቃል" else "Elet quick access: prayer, calendar, and scripture"
            )
            views.setTextViewText(R.id.elet_widget_subtitle, if (am) "ፈጣን መግቢያ" else "Quick access")
            views.setTextViewText(R.id.elet_widget_prayer, if (am) "ጸሎት" else "Prayer")
            views.setTextViewText(R.id.elet_widget_calendar, if (am) "ቀን መቁጠሪያ" else "Calendar")
            views.setTextViewText(R.id.elet_widget_scripture, if (am) "ቅዱስ ቃል" else "Scripture")

            bindRoute(context, views, appWidgetId, R.id.elet_widget_prayer, "elet:///practice/prayer", 1)
            bindRoute(context, views, appWidgetId, R.id.elet_widget_calendar, "elet:///calendar", 2)
            bindRoute(context, views, appWidgetId, R.id.elet_widget_scripture, "elet:///daily-scripture", 3)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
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
        val requestCode = widgetId * 10 + actionId
        val pendingIntent = PendingIntent.getActivity(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(viewId, pendingIntent)
    }
}
