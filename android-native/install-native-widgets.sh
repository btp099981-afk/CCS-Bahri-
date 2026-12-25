#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="$ROOT/android/app/src/main"
TEMPLATE="$ROOT/android-native/app/src/main"
mkdir -p "$APP/java/org/scocbahri/church" "$APP/res/layout" "$APP/res/drawable" "$APP/res/xml"
cp "$TEMPLATE"/java/org/scocbahri/church/*.java "$APP/java/org/scocbahri/church/"
cp "$TEMPLATE"/res/layout/scoc_widget.xml "$APP/res/layout/"
cp "$TEMPLATE"/res/drawable/scoc_widget_background.xml "$APP/res/drawable/"
cp "$TEMPLATE"/res/drawable/scoc_app_icon.xml "$APP/res/drawable/"
cp "$TEMPLATE"/res/xml/scoc_widget_*.xml "$APP/res/xml/"
MANIFEST="$APP/AndroidManifest.xml"
GRADLE="$ROOT/android/app/build.gradle"
python3 - "$MANIFEST" "$GRADLE" <<'PY'
from pathlib import Path
import sys
p = Path(sys.argv[1])
s = p.read_text()
gradle = Path(sys.argv[2])
widgets = [("ScocVerseWidget","verse"),("ScocPrayerWidget","prayer"),("ScocHymnsWidget","hymns"),("ScocGospelWidget","gospel"),("ScocChurchWidget","church"),("ScocJourneyWidget","journey"),("ScocShortcutsWidget","shortcuts")]
if "android.permission.CAMERA" not in s:
    s = s.replace("<application", '    <uses-permission android:name="android.permission.CAMERA" />\n    <uses-feature android:name="android.hardware.camera" android:required="false" />\n    <application', 1)
if "android.permission.POST_NOTIFICATIONS" not in s:
    s = s.replace("<application", '    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n    <application', 1)
if "android.permission.RECEIVE_BOOT_COMPLETED" not in s:
    s = s.replace("<application", '    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />\n    <application', 1)
if "ScocPrayerReminderReceiver" not in s:
    s = s.replace("</application>", '        <receiver android:name=".ScocPrayerReminderReceiver" android:exported="false" />\n    </application>')
if "ScocPrayerBootReceiver" not in s:
    s = s.replace("</application>", '        <receiver android:name=".ScocPrayerBootReceiver" android:enabled="true" android:exported="false"><intent-filter><action android:name="android.intent.action.BOOT_COMPLETED" /></intent-filter></receiver>\n    </application>')
if "ScocVerseWidget" not in s:
    block = "\n        <!-- SCOC Bahri home-screen widgets -->\n"
    for cls,key in widgets:
        block += f'        <receiver android:name=".{cls}" android:exported="true" android:label="SCOC Bahri — {key}"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/scoc_widget_{key}" /></receiver>\n'
    s=s.replace("</application>",block+"    </application>")
s=s.replace('android:icon="@mipmap/ic_launcher"', 'android:icon="@drawable/scoc_app_icon"')
s=s.replace('android:roundIcon="@mipmap/ic_launcher_round"', 'android:roundIcon="@drawable/scoc_app_icon"')
s=s.replace('android:label="@string/app_name"', 'android:label="SCOC Bahri"')
p.write_text(s)
g = gradle.read_text()
if "zxing-android-embedded" not in g:
    marker = "dependencies {"
    if marker not in g:
        raise SystemExit("Could not find Android dependencies block for QR scanner.")
    g = g.replace(marker, marker + "\n    implementation 'com.journeyapps:zxing-android-embedded:4.3.0'", 1)
    gradle.write_text(g)
PY
echo "Installed SCOC Bahri launcher icon, native widgets, and QR scanner."
