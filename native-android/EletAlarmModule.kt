package me.eyuel.elet

import android.app.NotificationManager
import android.content.ComponentName
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.media.AudioManager
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.os.PowerManager
import android.provider.MediaStore
import android.provider.Settings
import androidx.core.content.FileProvider
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.File
import org.json.JSONObject

class EletAlarmModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
    override fun getName(): String = "EletAlarmModule"

    private val context: Context
        get() = reactApplicationContext

    /**
     * Replaces all recurring native alarms. [specsJson] is an array of
     * { id, hour, minute, days?: number[] (0 = Sunday), dates?: number[] (epoch ms),
     *   titleAm, titleEn, subtitleAm, subtitleEn, kind }.
     */
    @ReactMethod
    fun setAlarms(specsJson: String, language: String, snoozeMinutes: Double, promise: Promise) {
        try {
            EletAlarmScheduler.replaceAll(context, specsJson, language, snoozeMinutes.toInt())
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ALARM_SET_ERROR", e.message, e)
        }
    }

    /** Open the installer without holding an activity-result request across an app update. */
    @ReactMethod
    fun installApk(fileUri: String, promise: Promise) {
        try {
            val uri = Uri.parse(fileUri)
            val path = uri.path
            val file = if (uri.scheme == "file" && path != null) File(path).canonicalFile else null
            if (file == null || file.parentFile != context.filesDir.canonicalFile ||
                !file.name.startsWith("Elet-Update-v") || file.extension != "apk" || !file.isFile
            ) {
                promise.reject("APK_MISSING", "The downloaded update is missing.")
                return
            }

            val contentUri = FileProvider.getUriForFile(
                context, "${context.packageName}.FileSystemFileProvider", file
            )
            val intent = Intent(Intent.ACTION_VIEW)
                .setDataAndType(contentUri, "application/vnd.android.package-archive")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            val activity = reactApplicationContext.currentActivity
            if (activity != null) {
                activity.startActivity(intent)
            } else {
                context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            }
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("INSTALL_ERROR", e.message ?: "Could not open the Android installer.", e)
        }
    }

    /**
     * Writes a file straight into the public Downloads folder through MediaStore, which
     * needs no storage permission on Android 10+. Resolves the file name actually used
     * (Android adds " (1)" when the name is taken), or null below Android 10, where the
     * caller lets the user pick a folder instead.
     */
    @ReactMethod
    fun saveToDownloads(fileName: String, content: String, mimeType: String, promise: Promise) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            promise.resolve(null)
            return
        }
        try {
            val resolver = context.contentResolver
            val values = ContentValues().apply {
                put(MediaStore.MediaColumns.DISPLAY_NAME, fileName)
                put(MediaStore.MediaColumns.MIME_TYPE, mimeType)
                put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                put(MediaStore.MediaColumns.IS_PENDING, 1)
            }
            val uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                ?: throw java.io.IOException("Downloads is not available")
            try {
                val stream = resolver.openOutputStream(uri) ?: throw java.io.IOException("Could not open the file")
                stream.use { it.write(content.toByteArray(Charsets.UTF_8)) }
                values.clear()
                values.put(MediaStore.MediaColumns.IS_PENDING, 0)
                resolver.update(uri, values, null, null)
            } catch (e: Exception) {
                try { resolver.delete(uri, null, null) } catch (_: Exception) {}
                throw e
            }
            val saved = try {
                resolver.query(uri, arrayOf(MediaStore.MediaColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
                    if (cursor.moveToFirst()) cursor.getString(0) else null
                }
            } catch (_: Exception) { null }
            promise.resolve(saved ?: fileName)
        } catch (e: Exception) {
            promise.reject("SAVE_ERROR", e.message ?: "Could not save to Downloads.", e)
        }
    }

    @ReactMethod
    fun updateWidget(snapshotJson: String, promise: Promise) {
        try {
            EletHomeWidgetProvider.saveSnapshot(context, snapshotJson)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("WIDGET_ERROR", e.message, e)
        }
    }

    /** One-shot alarm, used by the "test alarm" button. */
    @ReactMethod
    fun scheduleFullScreenAlarm(
        alarmId: Double,
        triggerAtMillis: Double,
        title: String,
        body: String,
        channelId: String,
        dataJson: String,
        promise: Promise
    ) {
        try {
            val data = try { JSONObject(dataJson) } catch (_: Exception) { JSONObject() }
            val extras = JSONObject().apply {
                put("titleAm", data.optString("titleAm", title))
                put("titleEn", data.optString("titleEn", title))
                put("subtitleAm", data.optString("subtitleAm", body))
                put("subtitleEn", data.optString("subtitleEn", body))
                put("kind", data.optString("kind", "test"))
            }
            EletAlarmScheduler.scheduleOneShot(context, alarmId.toInt(), triggerAtMillis.toLong(), extras)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ALARM_SCHEDULE_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun cancelFullScreenAlarm(alarmId: Double, promise: Promise) {
        try {
            EletAlarmScheduler.cancelOne(context, alarmId.toInt())
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ALARM_CANCEL_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun cancelAllFullScreenAlarms(promise: Promise) {
        try {
            EletAlarmScheduler.cancelAll(context)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ALARM_CANCEL_ALL_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun getNextAlarmTime(promise: Promise) {
        try {
            val next = EletAlarmScheduler.nextScheduledTime(context)
            promise.resolve(next?.toDouble())
        } catch (_: Exception) {
            promise.resolve(null)
        }
    }

    // ---- Permission status ----

    @ReactMethod
    fun getAlarmReadiness(promise: Promise) {
        val map = com.facebook.react.bridge.Arguments.createMap()
        map.putBoolean("exactAlarm", EletAlarmScheduler.canScheduleExact(context))
        map.putBoolean("fullScreenIntent", canUseFullScreenIntent())
        map.putBoolean("overlay", Build.VERSION.SDK_INT < Build.VERSION_CODES.Q || Settings.canDrawOverlays(context))
        // Android 10+ Go edition (low-RAM phones) never grants "Display over other apps".
        map.putBoolean("overlaySupported", Build.VERSION.SDK_INT < Build.VERSION_CODES.Q || !isLowRamDevice())
        map.putBoolean("batteryUnrestricted", isIgnoringBatteryOptimizations())
        map.putBoolean("notificationsEnabled", notificationsEnabled())
        map.putBoolean("hasAutostartScreen", hasVendorBackgroundManager())
        map.putBoolean("hasPopupPermissionScreen", isXiaomiFamily())
        try {
            val audio = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
            map.putInt("alarmVolume", audio.getStreamVolume(AudioManager.STREAM_ALARM))
            map.putInt("alarmVolumeMax", audio.getStreamMaxVolume(AudioManager.STREAM_ALARM))
        } catch (_: Exception) {}
        map.putString("manufacturer", Build.MANUFACTURER ?: "")
        map.putString("brand", Build.BRAND ?: "")
        map.putString("model", Build.MODEL ?: "")
        map.putString("release", Build.VERSION.RELEASE ?: "")
        map.putInt("sdk", Build.VERSION.SDK_INT)
        map.putBoolean("lowRam", isLowRamDevice())
        // Android 9+ "Background restriction": the phone may refuse to start the ringing service.
        map.putBoolean("backgroundRestricted", isBackgroundRestricted())
        map.putBoolean("keepAliveEnabled", EletKeepAliveService.isEnabled(context))
        map.putBoolean("keepAliveRunning", EletKeepAliveService.inForeground)
        EletAlarmLog.read(context)?.let { last ->
            map.putDouble("lastAlarmScheduledAt", last.optLong("scheduledAt").toDouble())
            map.putDouble("lastAlarmFiredAt", last.optLong("firedAt").toDouble())
            map.putString("lastAlarmKind", last.optString("kind"))
            map.putString("lastAlarmService", last.optString("service"))
            map.putString("lastAlarmScreen", last.optString("screen"))
            if (last.has("bell")) map.putBoolean("lastAlarmBell", last.optBoolean("bell"))
            map.putBoolean("lastAlarmRecovered", last.optBoolean("recovered", false))
        }
        promise.resolve(map)
    }

    /**
     * Keeps Elet in the foreground while an alarm is set, so phones that close background
     * apps cannot hold alarms back. On by default.
     */
    @ReactMethod
    fun setKeepAliveEnabled(enabled: Boolean, promise: Promise) {
        try {
            EletKeepAliveService.setEnabled(context, enabled)
            promise.resolve(true)
        } catch (_: Exception) {
            promise.resolve(false)
        }
    }

    @ReactMethod
    fun openAppDetailsSettings(promise: Promise) {
        promise.resolve(startFirst(appDetails()))
    }

    @ReactMethod
    fun hasExactAlarmPermission(promise: Promise) {
        promise.resolve(EletAlarmScheduler.canScheduleExact(context))
    }

    @ReactMethod
    fun hasFullScreenIntentPermission(promise: Promise) {
        promise.resolve(canUseFullScreenIntent())
    }

    private fun canUseFullScreenIntent(): Boolean = try {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            (context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager).canUseFullScreenIntent()
        } else true
    } catch (_: Exception) { true }

    private fun isBackgroundRestricted(): Boolean = try {
        Build.VERSION.SDK_INT >= Build.VERSION_CODES.P &&
            (context.getSystemService(Context.ACTIVITY_SERVICE) as android.app.ActivityManager).isBackgroundRestricted
    } catch (_: Exception) {
        false
    }

    private fun isIgnoringBatteryOptimizations(): Boolean = try {
        (context.getSystemService(Context.POWER_SERVICE) as PowerManager).isIgnoringBatteryOptimizations(context.packageName)
    } catch (_: Exception) { false }

    private fun notificationsEnabled(): Boolean = try {
        (context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager).areNotificationsEnabled()
    } catch (_: Exception) { true }

    // ---- Settings screens ----

    private fun packageUri() = Uri.parse("package:${context.packageName}")

    private fun hasVendorBackgroundManager(): Boolean {
        val maker = (Build.MANUFACTURER ?: "").lowercase()
        return listOf(
            "xiaomi", "redmi", "poco", "huawei", "honor", "oppo", "realme", "oneplus", "vivo",
            "iqoo", "asus", "letv", "tecno", "infinix", "itel", "samsung", "meizu",
            "zte", "nubia", "nokia", "hmd", "lenovo"
        ).any { maker.contains(it) }
    }

    private fun isZteFamily(): Boolean {
        val maker = "${Build.MANUFACTURER} ${Build.BRAND}".lowercase()
        return maker.contains("zte") || maker.contains("nubia")
    }

    private fun isXiaomiFamily(): Boolean {
        val maker = (Build.MANUFACTURER ?: "").lowercase()
        return listOf("xiaomi", "redmi", "poco").any { maker.contains(it) }
    }

    private fun isLowRamDevice(): Boolean = try {
        (context.getSystemService(Context.ACTIVITY_SERVICE) as android.app.ActivityManager).isLowRamDevice
    } catch (_: Exception) {
        false
    }

    /** Raises a muted or very quiet alarm volume to 70% and shows the system volume bar. */
    @ReactMethod
    fun raiseAlarmVolume(promise: Promise) {
        try {
            val audio = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
            val max = audio.getStreamMaxVolume(AudioManager.STREAM_ALARM)
            val target = maxOf(audio.getStreamVolume(AudioManager.STREAM_ALARM), Math.ceil(max * 0.7).toInt())
            audio.setStreamVolume(AudioManager.STREAM_ALARM, target, AudioManager.FLAG_SHOW_UI)
            promise.resolve(audio.getStreamVolume(AudioManager.STREAM_ALARM) > 0)
        } catch (e: Exception) {
            // Some phones refuse volume changes during Do Not Disturb: open sound settings instead.
            promise.resolve(startFirst(Intent(Settings.ACTION_SOUND_SETTINGS)))
        }
    }

    private fun startFirst(vararg intents: Intent): Boolean {
        for (intent in intents) {
            try {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                val activity = reactApplicationContext.currentActivity
                if (activity != null) activity.startActivity(intent) else context.startActivity(intent)
                return true
            } catch (_: Exception) {}
        }
        return false
    }

    private fun appDetails() = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, packageUri())

    @ReactMethod
    fun openExactAlarmSettings(promise: Promise) {
        val opened = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            startFirst(Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, packageUri()), appDetails())
        } else startFirst(appDetails())
        promise.resolve(opened)
    }

    @ReactMethod
    fun openFullScreenIntentSettings(promise: Promise) {
        val opened = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            startFirst(Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, packageUri()), appDetails())
        } else startFirst(appDetails())
        promise.resolve(opened)
    }

    @ReactMethod
    fun openOverlaySettings(promise: Promise) {
        promise.resolve(
            startFirst(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, packageUri()), appDetails())
        )
    }

    /**
     * Xiaomi, Redmi and POCO phones hide two more switches an alarm needs: "Display pop-up
     * windows while running in the background" and "Show on lock screen". Both live on
     * the MIUI / HyperOS permission editor for the app.
     */
    @ReactMethod
    fun openPopupPermissionSettings(promise: Promise) {
        val pkg = context.packageName
        promise.resolve(
            startFirst(
                Intent("miui.intent.action.APP_PERM_EDITOR")
                    .setClassName("com.miui.securitycenter", "com.miui.permcenter.permissions.PermissionsEditorActivity")
                    .putExtra("extra_pkgname", pkg),
                Intent("miui.intent.action.APP_PERM_EDITOR")
                    .setClassName("com.miui.securitycenter", "com.miui.permcenter.permissions.AppPermissionsEditorActivity")
                    .putExtra("extra_pkgname", pkg),
                Intent("miui.intent.action.APP_PERM_EDITOR").putExtra("extra_pkgname", pkg),
                appDetails()
            )
        )
    }

    @ReactMethod
    fun requestIgnoreBatteryOptimizations(promise: Promise) {
        promise.resolve(
            startFirst(
                Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, packageUri()),
                Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS),
                appDetails()
            )
        )
    }

    @ReactMethod
    fun openNotificationSettings(promise: Promise) {
        val intent = Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
            putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
        }
        promise.resolve(startFirst(intent, appDetails()))
    }

    /** Vendor "autostart" / background-launch screens that otherwise kill alarms. */
    private fun autostartIntents(): List<Intent> {
        val components = listOf(
            "com.miui.securitycenter" to "com.miui.permcenter.autostart.AutoStartManagementActivity",
            "com.letv.android.letvsafe" to "com.letv.android.letvsafe.AutobootManageActivity",
            "com.huawei.systemmanager" to "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity",
            "com.huawei.systemmanager" to "com.huawei.systemmanager.optimize.process.ProtectActivity",
            "com.huawei.systemmanager" to "com.huawei.systemmanager.appcontrol.activity.StartupAppControlActivity",
            "com.coloros.safecenter" to "com.coloros.safecenter.permission.startup.StartupAppListActivity",
            "com.coloros.safecenter" to "com.coloros.safecenter.startupapp.StartupAppListActivity",
            "com.oplus.safecenter" to "com.oplus.safecenter.permission.startup.StartupAppListActivity",
            "com.oppo.safe" to "com.oppo.safe.permission.startup.StartupAppListActivity",
            "com.iqoo.secure" to "com.iqoo.secure.ui.phoneoptimize.AddWhiteListActivity",
            "com.iqoo.secure" to "com.iqoo.secure.ui.phoneoptimize.BgStartUpManager",
            "com.vivo.permissionmanager" to "com.vivo.permissionmanager.activity.BgStartUpManagerActivity",
            "com.asus.mobilemanager" to "com.asus.mobilemanager.entry.FunctionActivity",
            "com.transsion.phonemaster" to "com.cyin.himgr.autostart.AutoStartActivity",
            "com.samsung.android.lool" to "com.samsung.android.sm.ui.battery.BatteryActivity",
            "com.oneplus.security" to "com.oneplus.security.chainlaunch.view.ChainLaunchAppListActivity",
            "com.evenwell.powersaving.g3" to "com.evenwell.powersaving.g3.exception.PowerSaverExceptionActivity",
        )
        return components.map { (pkg, cls) -> Intent().setComponent(ComponentName(pkg, cls)) }
    }

    /**
     * ZTE and nubia keep their per-app switches (auto-start, screen-lock cleaning, scheduled
     * background wake-up, deep sleep) in Power manager, which answers the system's battery
     * screen action. Mi-Assistant is the older ZTE home of the same switches.
     */
    private fun zteIntents(): List<Intent> = listOfNotNull(
        context.packageManager.getLaunchIntentForPackage("com.zte.powersavemode"),
        context.packageManager.getLaunchIntentForPackage("com.zte.heartyservice"),
        Intent(Intent.ACTION_POWER_USAGE_SUMMARY),
    )

    @ReactMethod
    fun openAutostartSettings(promise: Promise) {
        val vendor = if (isZteFamily()) zteIntents() else autostartIntents()
        promise.resolve(startFirst(*(vendor + appDetails()).toTypedArray()))
    }

    // Kept so older JavaScript bundles that call these keep working.
    @ReactMethod
    fun getAlarmLaunchData(promise: Promise) { promise.resolve(null) }

    @ReactMethod
    fun clearAlarmLaunchData(promise: Promise) { promise.resolve(true) }
}
