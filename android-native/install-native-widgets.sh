#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="$ROOT/android/app/src/main"
TEMPLATE="$ROOT/android-native/app/src/main"
mkdir -p "$APP/java/org/scocbahri/church" "$APP/res/layout" "$APP/res/drawable" "$APP/res/xml"
cp "$TEMPLATE"/java/org/scocbahri/church/*.java "$APP/java/org/scocbahri/church/"
cp "$TEMPLATE"/res/layout/scoc_widget.xml "$APP/res/layout/"
cp "$TEMPLATE"/res/drawable/scoc_widget_background.xml "$APP/res/drawable/"
cp "$TEMPLATE"/res/xml/scoc_widget_*.xml "$APP/res/xml/"
MANIFEST="$APP/AndroidManifest.xml"
python3 - "$MANIFEST" <<'PY'
from pathlib import Path
import sys
p = Path(sys.argv[1])
s = p.read_text()
widgets = [
    ("ScocVerseWidget", "verse"),
    ("ScocPrayerWidget", "prayer"),
    ("ScocHymnsWidget", "hymns"),
    ("ScocGospelWidget", "gospel"),
    ("ScocChurchWidget", "church"),
    ("ScocJourneyWidget", "journey"),
    ("ScocShortcutsWidget", "shortcuts"),
]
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
    for class_name, key in widgets:
        block += (
            f'        <receiver android:name=".{class_name}" android:exported="true" '
            f'android:label="SCOC Bahri — {key}">\n'
            '            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>\n'
            f'            <meta-data android:name="android.appwidget.provider" android:resource="@xml/scoc_widget_{key}" />\n'
            '        </receiver>\n'
        )
    s = s.replace("</application>", block + "    </application>")
p.write_text(s)
PY
echo "Installed SCOC native widget sources and manifest receivers."
