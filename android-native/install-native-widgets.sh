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
p=Path(sys.argv[1])
s=p.read_text()
classes=[
("ScocVerseWidget","verse"),("ScocPrayerWidget","prayer"),("ScocHymnsWidget","hymns"),
("ScocGospelWidget","gospel"),("ScocChurchWidget","church"),
("ScocJourneyWidget","journey"),("ScocShortcutsWidget","shortcuts")]
block='\n        <!-- SCOC Bahri home-screen widgets -->\n'
for cls,key in classes:
    block += f'''        <receiver android:name=".\u007bcls\u007d" android:exported="true" android:label="SCOC Bahri — {key}">
            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/scoc_widget_{key}" />
        </receiver>
'''
if "ScocVerseWidget" not in s:
    s=s.replace("</application>",block+"    </application>")
p.write_text(s)
PY
echo "Installed SCOC native widget sources and manifest receivers."
