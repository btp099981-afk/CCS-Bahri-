#!/usr/bin/env bash
set -euo pipefail
APK="android/app/build/outputs/apk/debug/app-debug.apk"
adb wait-for-device
BOOTED=""
for ((attempt=1; attempt<=90; attempt++)); do
  BOOTED="$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)"
  [[ "$BOOTED" == "1" ]] && break
  sleep 1
done
if [[ "$BOOTED" != "1" ]]; then
  echo "Emulator did not finish booting."
  adb shell getprop sys.boot_completed || true
  exit 1
fi
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0
adb install -r "$APK"
START_OUTPUT="$(adb shell am start -W -n com.scoc.bahri/.MainActivity 2>&1)" || {
  printf '%s\n' "$START_OUTPUT"
  adb logcat -d -t 1200 || true
  exit 1
}
printf '%s\n' "$START_OUTPUT"
grep -q 'Status: ok' <<< "$START_OUTPUT" || {
  echo "Android did not report a successful Activity launch."
  adb shell dumpsys activity activities || true
  adb logcat -d -t 1200 || true
  exit 1
}
APP_PID=""
for ((attempt=1; attempt<=20; attempt++)); do
  APP_PID="$(adb shell pidof com.scoc.bahri 2>/dev/null | tr -d '\r' || true)"
  [[ -n "$APP_PID" ]] && break
  sleep 1
done
if [[ -z "$APP_PID" ]]; then
  echo "SCOC process exited immediately after Activity launch."
  adb shell dumpsys activity activities || true
  adb logcat -d -t 1600 || true
  exit 1
fi
sleep 3
ACTIVITY_STATE="$(adb shell dumpsys activity activities | grep -E 'mResumedActivity|topResumedActivity' | grep 'com.scoc.bahri' || true)"
if [[ -z "$ACTIVITY_STATE" ]]; then
  echo "SCOC MainActivity is not the resumed foreground Activity."
  adb shell dumpsys activity activities || true
  adb logcat -d -t 1600 || true
  exit 1
fi
CRASH_LOG="$(adb logcat -d -t 1600 -s AndroidRuntime:E 2>/dev/null | grep -A 8 -B 2 'FATAL EXCEPTION' | grep -B 2 -A 8 'com.scoc.bahri' || true)"
if [[ -n "$CRASH_LOG" ]]; then
  echo "SCOC reported a fatal Android runtime exception."
  printf '%s\n' "$CRASH_LOG"
  exit 1
fi
echo "PASS: SCOC installed, launched, remained alive, and owns the resumed Android Activity (PID $APP_PID)."
printf '%s\n' "$ACTIVITY_STATE"
