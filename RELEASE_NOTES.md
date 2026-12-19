Elet 2.1.6

Alarms on time
- Alarms that rang late, sometimes only when Elet was opened again, now ring at their minute on phones that close background apps, such as ZTE, Tecno, Infinix, itel and Xiaomi.
- While an alarm is set, Elet shows a quiet "Next alarm" notification. It keeps Elet running so the phone cannot hold the alarm back. You can turn it off in Alarm & Notification Diagnostics.
- Alarms now reach Elet through Android's priority delivery for alarms, as the system clock does.
- Unrestricted battery is now a required setting, and Elet asks for it when alarms are set.

Diagnostics
- Shows whether the last alarm, including the 10-second test, rang on time or how many minutes late, and whether the phone had closed Elet.
- Shows the steps for your phone maker's own power settings and opens that screen. ZTE and nubia: Power manager, then Power management for apps, then Elet: turn off screen-lock cleaning, scheduled background wake-up and deep sleep.
- Warns when Android's background restriction is on for Elet, which stops alarms from ringing.
- Send alarm report shares your phone's alarm settings and the last alarm's timing as text, so you can get help without connecting the phone to a computer.

Elet 2.1.5

Alarms
- When an alarm rings while you are using another app, it now fills the whole screen with Begin prayer, Snooze and Dismiss, like the system clock. This needs "Display over other apps", which Alarm & Notification Diagnostics now asks for.
- When the phone is locked or the screen is off, the alarm opens over the lock screen as before.
- When Elet itself is open, the alarm screen now opens too. Before, it only showed a notification.
- The Test button in the alarm time picker now rings the real alarm in 10 seconds. Before, it only showed a preview inside the app.
- Removed the vibration switch and ringtone choice from the alarm time picker. They did nothing: every alarm rings the church bell and vibrates.
- Diagnostics now warns when the alarm volume is muted or very low, and raises it with one tap.
- If alarms are set but Android would stop them from ringing or filling the screen, Elet asks for the missing permission when it opens. Choose Later to be asked again in three days.
- On Xiaomi, Redmi and POCO phones, Diagnostics opens the screen for "Display pop-up windows while running in the background" and "Show on lock screen".
- Android Go phones cannot allow "Display over other apps", so Elet does not ask for it there. On those phones the alarm shows as a banner while you use another app, and full screen over the lock screen.

Sharing
- Sharing a verse or today's feast now sends a picture card. If a picture cannot be made, the text is shared instead.

Backup
- Save to Downloads now writes the backup straight into the phone's Downloads folder on Android 10 and newer, without asking for a folder.
- The export dialog says that the backup holds your confession notes in plain text, so keep it private.

Widget
- The home-screen widget now keeps the right date and feast for two months without opening Elet. Before, it was two weeks.

Fixes
- The confession section no longer asks for your fingerprint when App lock is set to None.
- Removed the claim that confession notes are encrypted. They are kept only on your phone, behind the lock you choose.
- Notes marked Sensitive now hide their text in the notes list.
- A custom reading's theme now shows in English as well as Amharic.

Note
- Open Elet once after installing. Android does not let a new app run until it has been opened, and alarms are set from inside the app.
- Force stop in Android settings cancels all of an app's alarms until it is opened again.

Requires Android 8.0 or newer. Updating keeps all your data.

---

Elet 2.1.4

Alarms
- After the phone restarts, prayer alarms ring even before you unlock it for the first time, like the system clock.

Note
- Open Elet once after installing. Android does not let a new app run until it has been opened, and alarms are set from inside the app.
- Force stop in Android settings cancels all of an app's alarms until it is opened again.

Requires Android 8.0 or newer. Updating keeps all your data.

---

Elet 2.1.3

Backup and restore
- Export now offers Save to folder: pick Downloads or any folder and the backup is written there directly. Share is still available.
- Backups are named with the date, for example Elet-Backup-2026-12-18.json, and always include your latest changes.
- Restore accepts the file from Downloads, Drive or any file manager, including files saved as plain text.
- A file that is not an Elet backup is refused with a clear message instead of a false success.
- If a restore cannot be saved, Elet says so and your data stays unchanged.
- The app lock no longer interrupts you while you pick or share a backup file.

Requires Android 8.0 or newer. Updating keeps all your data.

---

Elet 2.1.2

Updates
- The in-app updater now downloads the APK built for your phone's processor: about 39 MB instead of 86 MB.
- The update size is shown on the download button.
- If Android cannot open the installer, a link lets you download the update in the browser instead.

Website
- The hero shows a 24-hour dial with the seven hours and a live countdown to the next prayer.
- The prayer-hours chart follows the sun across the horizon, marks the current time and counts down to the chosen hour.
- The navigation bar stays at the top while you scroll and shows the section you are reading.

Requires Android 8.0 or newer. Updating keeps all your data.

---

Elet 2.1.1

Fixes
- The Install Now button opens the Android installer after you allow Elet to install apps.
- A completed update download stays available if Android restarts Elet while opening install settings.
- Update downloads are checked for completeness before Android is asked to install them.
- Added a warm dark theme and locally served Amharic fonts to the landing page.

Requires Android 8.0 or newer. Updating keeps all your data.

---

Elet 2.1.0

Alarms that keep their hour
- Prayer, devotion and break-fast alarms ring even when Elet is closed, swiped away or the phone has restarted.
- The alarm opens on the lock screen with Snooze and Dismiss, and over other apps once "Display over other apps" is allowed.
- Exact timing on Android 14 and newer. Chosen weekdays are honoured. No more double notifications.
- New Alarm and Notification Diagnostics in Settings with one-tap fixes and a 10-second test alarm.
- The notification icon is now visible on dark notification shades.

New
- Home-screen widget: today's Ethiopian date and feast, the next prayer hour with a live countdown, and the fast-season day.
- Fast-season progress on the Today screen, for example Great Lent day 12 of 55.
- Streak milestones, with one missed day covered by grace each week.
- Share today's feast or saint.
- Sunday reminder to pray for the people on your intercession list.
- Monthly reminder to export a backup of your notes.

Fixes
- Fingerprint, face and PIN unlock now work on many more phones.
- The widget's Prayer button opens prayer hours, not Confession.
- 12 AM reminders, repeat days, streak counting, reading counts and midnight rollover corrected.
- Safer storage: a failed read no longer overwrites saved data, and backups are checked before import.
- Unsaved notes are no longer lost, and deleting a note asks first.

Downloads
- Elet-Release.apk: works on every phone.
- Elet-Release-arm64-v8a.apk: smaller download for most modern phones.
- Elet-Release-armeabi-v7a.apk: older 32-bit phones.
- Elet-Release.aab: Google Play upload.

Requires Android 8.0 or newer. Updating keeps all your data.
