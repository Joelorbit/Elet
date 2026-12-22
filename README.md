<div align="center">

  <img src="assets/images/icon.png" width="80" height="80" alt="Elet icon" />

  # Elet • ዕለት

  An offline companion for the Ethiopian Orthodox Tewahedo Church<br />
  *የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ መንፈሳዊ ጓደኛ፤ ያለ ኢንተርኔት ይሠራል*

  <br />

  [![Latest release](https://img.shields.io/github/v/release/Joelorbit/Elet?color=8E4424&label=Latest%20release&logo=android)](https://github.com/Joelorbit/Elet/releases/latest)

  [**Download the latest APK**](https://github.com/Joelorbit/Elet/releases/latest/download/Elet-Release.apk) · [All releases](https://github.com/Joelorbit/Elet/releases)

</div>

---

## Features

- **Seven prayer hours (ሰዓታት)** with alarms that ring like the system clock: over the lock screen and other apps, after the app is swiped away, and after a reboot.
- **Alarm and notification diagnostics** in Settings, with one-tap fixes for exact alarms, full-screen alarms, display over other apps, alarm volume, battery optimisation, background restriction, phone-maker power settings and Xiaomi pop-up permissions, plus a 10-second test alarm that reports whether it rang on time.
- **Bahire Hasab calendar (2018–2041 E.C.)**: movable fasts and feasts (ዐቢይ ጾም፣ ትንሣኤ፣ ጾመ ነነዌ), monthly commemorations and tabots, in Amharic and English.
- **Fasting**: live countdown to the break-fast hour and the day of the current fast season.
- **Scripture**: a daily verse from a built-in selection, and reading plans that set out what to read each day. Verses and feasts share as picture cards.
- **Private journal and confession preparation**, kept only on the phone and protected by fingerprint, face or the phone PIN. It is not encrypted, so a backup file holds it in plain text.
- **Practice tracking**: streaks with milestones and a weekly grace day, and an intercession list with a Sunday reminder.
- **Home-screen widget**: today's date and feast, the next prayer hour with a live countdown, and the fast day.
- **Backup and restore**: export a dated `.json` file to Downloads or share it; restore it on any phone.
- **In-app updates**: downloads the APK for the phone's processor and opens the Android installer.

Everything stays on the phone. There is no account and no server.

## Download

| Who | File | Size |
| :--- | :--- | :--- |
| Every Android phone | [`Elet-Release.apk`](https://github.com/Joelorbit/Elet/releases/latest/download/Elet-Release.apk) | about 86 MB |
| Most phones from 2017 on (64-bit) | [`Elet-Release-arm64-v8a.apk`](https://github.com/Joelorbit/Elet/releases/latest/download/Elet-Release-arm64-v8a.apk) | about 39 MB |
| Older 32-bit phones | [`Elet-Release-armeabi-v7a.apk`](https://github.com/Joelorbit/Elet/releases/latest/download/Elet-Release-armeabi-v7a.apk) | about 32 MB |
| Google Play upload | [`Elet-Release.aab`](https://github.com/Joelorbit/Elet/releases/latest/download/Elet-Release.aab) | |

Requires Android 8.0 or newer. All APKs share one signature and version code, so any of them updates any other.

### Alarms: what Android allows

- Open Elet once after installing. Android does not let a newly installed app run anything until it has been opened, and the alarms are set from inside the app.
- After that, alarms ring with Elet closed, swiped from recents, or after a restart, including before the phone is first unlocked.
- **Force stop** in Android settings cancels every alarm of any app until it is opened again.
- To fill the screen while you are using another app, Elet needs **Display over other apps**. Without it Android shows the alarm as a banner at the top, with the bell still ringing. Over the lock screen it needs **Full-screen notifications** (Android 14+).
- On Xiaomi, Redmi and POCO, also allow "Display pop-up windows while running in the background" and "Show on lock screen".
- Many phone makers close or freeze apps in the background, which makes alarms ring late, often only when Elet is opened again. While an alarm is set, Elet keeps a quiet "Next alarm" notification so the phone leaves it running. It can be turned off in Alarm diagnostics.
- Set Elet's battery use to "Unrestricted" or "Don't optimize". On ZTE and nubia, open Power manager → Power management for apps → Elet and turn off screen-lock cleaning, scheduled background wake-up and deep sleep. On Xiaomi, Oppo, Vivo, Realme, Huawei, Samsung, Nokia, Tecno, Infinix and itel, Alarm diagnostics shows the maker's own steps and opens the right screen.
- Alarm diagnostics shows how late the last alarm rang, and **Send alarm report** shares the phone's alarm settings as text, for help without a computer.

## Development

```bash
npm install
npm test                 # liturgical engine and utility tests
npx tsc --noEmit -p .    # type check
npx expo run:android     # build and run on a device or emulator
```

Native Android code lives in `native-android/` and is copied into the generated `android/` project by the config plugin `plugins/withAndroidAlarmOverlay.js` during `expo prebuild`. Do not edit `android/` directly.

## Releases

Pushing to `main` runs `.github/workflows/build-and-release.yml`. When `package.json` has a version with no GitHub release yet, CI builds the APKs and the App Bundle and publishes the release with `RELEASE_NOTES.md` as its notes. Keep the notes plain text: the app shows them as-is.

To release: bump `version` in `package.json` and `app.json`, increase `android.versionCode` in `app.json`, add notes at the top of `RELEASE_NOTES.md`, and push.

The landing page in `landing/` always links to the latest release.

## Stack

React Native 0.86, Expo SDK 57, Expo Router. Kotlin for alarms, the alarm screen and the widget. AsyncStorage for app data and Local Authentication for the lock.

## Author

Designed and built by [eyuel.me](https://eyuel.me).
