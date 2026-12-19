const { withAndroidManifest, withMainApplication, withDangerousMod, withAppBuildGradle } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

function withAlarmFiles(config) {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      const projectRoot = config.modRequest.projectRoot;
      const platformRoot = config.modRequest.platformProjectRoot;
      const targetJavaDir = path.join(platformRoot, 'app/src/main/java/me/eyuel/elet');
      const targetRawDir = path.join(platformRoot, 'app/src/main/res/raw');
      const targetResDir = path.join(platformRoot, 'app/src/main/res');

      fs.mkdirSync(targetJavaDir, { recursive: true });
      fs.mkdirSync(targetRawDir, { recursive: true });

      const files = [
        'EletAlarmScheduler.kt',
        'EletAlarmReceiver.kt',
        'EletAlarmService.kt',
        'EletAlarmActivity.kt',
        'EletAlarmView.kt',
        'EletAlarmModule.kt',
        'EletAlarmPackage.kt',
        'EletAlarmLog.kt',
        'EletKeepAliveService.kt',
        'EletHomeWidgetProvider.kt',
      ];
      for (const file of files) {
        const src = path.join(projectRoot, 'native-android', file);
        const dest = path.join(targetJavaDir, file);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, dest);
        }
      }

      const widgetResources = [
        ['elet_home_widget.xml', 'layout'],
        ['elet_widget_background.xml', 'drawable'],
        ['elet_widget_chip.xml', 'drawable'],
        ['elet_home_widget_info.xml', 'xml'],
        ['elet_home_widget_styles.xml', 'values'],
        ['elet_home_widget_strings.xml', 'values'],
      ];
      for (const [file, resourceDir] of widgetResources) {
        const src = path.join(projectRoot, 'native-android', file);
        const destDir = path.join(targetResDir, resourceDir);
        if (fs.existsSync(src)) {
          fs.mkdirSync(destDir, { recursive: true });
          fs.copyFileSync(src, path.join(destDir, file));
        }
      }

      const bellSrc = path.join(projectRoot, 'assets/sounds/alarm_bell.wav');
      const bellDest = path.join(targetRawDir, 'alarm_bell.wav');
      if (fs.existsSync(bellSrc)) {
        fs.copyFileSync(bellSrc, bellDest);
      }

      return config;
    },
  ]);
}

function upsertByName(list, name, entry) {
  const index = list.findIndex((item) => item.$ && item.$['android:name'] === name);
  if (index >= 0) list[index] = entry;
  else list.push(entry);
}

const ALARM_PERMISSIONS = [
  'android.permission.FOREGROUND_SERVICE',
  'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK',
  // The upcoming-alarm service keeps Elet in the foreground while an alarm is set.
  'android.permission.FOREGROUND_SERVICE_SPECIAL_USE',
  'android.permission.SYSTEM_ALERT_WINDOW',
  // Android 14+ denies SCHEDULE_EXACT_ALARM by default on fresh installs. USE_EXACT_ALARM
  // is granted at install for alarm apps (Android 13+), so prayer alarms stay exact.
  'android.permission.USE_EXACT_ALARM',
  'android.permission.SCHEDULE_EXACT_ALARM',
  'android.permission.USE_FULL_SCREEN_INTENT',
  'android.permission.RECEIVE_BOOT_COMPLETED',
  'android.permission.WAKE_LOCK',
  'android.permission.VIBRATE',
];

function withAlarmReceiverManifest(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    manifest['uses-permission'] = manifest['uses-permission'] || [];
    for (const permission of ALARM_PERMISSIONS) {
      const exists = manifest['uses-permission'].some((p) => p.$ && p.$['android:name'] === permission);
      if (!exists) manifest['uses-permission'].push({ $: { 'android:name': permission } });
    }

    const mainApplication = manifest.application[0];
    mainApplication.receiver = mainApplication.receiver || [];
    mainApplication.service = mainApplication.service || [];
    mainApplication.activity = mainApplication.activity || [];

    upsertByName(mainApplication.receiver, '.EletAlarmReceiver', {
      $: {
        'android:name': '.EletAlarmReceiver',
        'android:exported': 'false',
        'android:directBootAware': 'true',
      },
    });

    upsertByName(mainApplication.receiver, '.EletBootReceiver', {
      $: {
        'android:name': '.EletBootReceiver',
        'android:exported': 'true',
        'android:directBootAware': 'true',
      },
      'intent-filter': [
        {
          action: [
            'android.intent.action.LOCKED_BOOT_COMPLETED',
            'android.intent.action.BOOT_COMPLETED',
            'android.intent.action.MY_PACKAGE_REPLACED',
            'android.intent.action.TIME_SET',
            'android.intent.action.TIMEZONE_CHANGED',
            'android.intent.action.QUICKBOOT_POWERON',
            'com.htc.intent.action.QUICKBOOT_POWERON',
            'android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED',
          ].map((name) => ({ $: { 'android:name': name } })),
        },
      ],
    });

    upsertByName(mainApplication.service, '.EletAlarmService', {
      $: {
        'android:name': '.EletAlarmService',
        'android:exported': 'false',
        'android:foregroundServiceType': 'mediaPlayback',
        'android:directBootAware': 'true',
      },
    });

    // Keeps Elet running while an alarm is set, so phones that close background apps
    // (ZTE, Tecno, Infinix, itel, Xiaomi and others) cannot hold the alarm back.
    upsertByName(mainApplication.service, '.EletKeepAliveService', {
      $: {
        'android:name': '.EletKeepAliveService',
        'android:exported': 'false',
        'android:foregroundServiceType': 'specialUse',
        'android:directBootAware': 'true',
      },
      property: [
        {
          $: {
            'android:name': 'android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE',
            'android:value': 'Keeps prayer alarms on time on phones that close background apps',
          },
        },
      ],
    });

    upsertByName(mainApplication.activity, '.EletAlarmActivity', {
      $: {
        'android:name': '.EletAlarmActivity',
        'android:exported': 'false',
        'android:directBootAware': 'true',
        'android:showWhenLocked': 'true',
        'android:turnScreenOn': 'true',
        'android:excludeFromRecents': 'true',
        'android:launchMode': 'singleTask',
        'android:taskAffinity': 'me.eyuel.elet.alarm',
        'android:screenOrientation': 'portrait',
        'android:theme': '@android:style/Theme.DeviceDefault.NoActionBar',
      },
    });

    const hasWidgetReceiver = mainApplication.receiver.some(
      (r) => r.$ && r.$['android:name'] === '.EletHomeWidgetProvider'
    );
    if (!hasWidgetReceiver) {
      mainApplication.receiver.push({
        $: {
          'android:name': '.EletHomeWidgetProvider',
          'android:exported': 'true',
          'android:label': 'Elet Quick Access',
          'android:permission': 'android.permission.BIND_APPWIDGET',
        },
        'intent-filter': [{
          action: [{ $: { 'android:name': 'android.appwidget.action.APPWIDGET_UPDATE' } }],
        }],
        'meta-data': [{
          $: {
            'android:name': 'android.appwidget.provider',
            'android:resource': '@xml/elet_home_widget_info',
          },
        }],
      });
    }

    return config;
  });
}

function withAlarmMainApplication(config) {
  return withMainApplication(config, (config) => {
    let contents = config.modResults.contents;

    if (!contents.includes('add(EletAlarmPackage())')) {
      contents = contents.replace(
        /PackageList\(this\)\.packages\.apply\s*\{/,
        'PackageList(this).packages.apply {\n          add(EletAlarmPackage())'
      );
    }

    config.modResults.contents = contents;
    return config;
  });
}

function withAndroidAbiSplits(config) {
  return withAppBuildGradle(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes('universalApk false')) {
      contents = contents.replace(
        /android\s*\{\n/,
        `android {
    // Publish per-ABI APKs for 64-bit and legacy 32-bit ARM devices.
    splits {
        abi {
            // AGP rejects split APKs and AABs in the same build. CI sets
            // -Pandroid.bundle=true for the separate Play bundle invocation.
            enable !project.hasProperty('android.bundle')
            reset()
            include "arm64-v8a", "armeabi-v7a"
            // Elet-Release.apk is used by the in-app updater for devices whose
            // ABI is unknown to JS. Keep a universal APK alongside split APKs.
            universalApk true
        }
    }
`
      );
    }
    config.modResults.contents = contents;
    return config;
  });
}

module.exports = function withAndroidAlarmOverlay(config) {
  config = withAlarmFiles(config);
  config = withAlarmReceiverManifest(config);
  config = withAlarmMainApplication(config);
  config = withAndroidAbiSplits(config);
  return config;
};
