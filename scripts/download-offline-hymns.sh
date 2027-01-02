#!/usr/bin/env bash
set -euo pipefail
DEST="www/content/hymns"
mkdir -p "$DEST"
download() {
  local url="$1" name="$2" minimum="$3"
  local target="$DEST/$name"
  echo "Downloading licensed offline recording: $name"
  curl --fail --location --retry 3 --retry-delay 2 --connect-timeout 25 --max-time 360 --user-agent "SCOC-Bahri-Offline-Media/1.0 (educational church application)" "$url" --output "$target"
  local size
  size="$(stat -c '%s' "$target")"
  if [ "$size" -lt "$minimum" ]; then
    echo "Audio file is unexpectedly small: $name ($size bytes)" >&2
    exit 1
  fi
  python3 - "$target" <<'PY'
import pathlib, sys
p = pathlib.Path(sys.argv[1])
if p.read_bytes()[:4] != b'OggS':
    raise SystemExit(f"Not a valid Ogg container: {p}")
PY
  echo "$name: $size bytes"
}
download "https://upload.wikimedia.org/wikipedia/commons/3/3e/Victor-16007b-b4916.ogg" "my-jesus-i-love-thee.ogg" 15000000
download "https://upload.wikimedia.org/wikipedia/commons/e/eb/Be_thou_my_vision_acoustic_by_walmartshopper.ogg" "be-thou-my-vision.ogg" 3800000
download "https://upload.wikimedia.org/wikipedia/commons/f/fa/Army_and_Navy_Hymnal-0009.ogg" "abide-with-me.ogg" 2700000
download "https://upload.wikimedia.org/wikipedia/commons/8/81/Praise%2C_my_soul%2C_the_King_of_heaven.ogg" "praise-my-soul.ogg" 1900000
download "https://upload.wikimedia.org/wikipedia/commons/5/59/Let_saints_on_earth_in_concert_sing.ogg" "let-saints-sing.ogg" 1300000
download "https://upload.wikimedia.org/wikipedia/commons/0/0d/Holy%2C_Holy%2C_Holy.ogg" "holy-holy-holy.ogg" 250000
download "https://upload.wikimedia.org/wikipedia/commons/b/bc/Victor-16008b-b6003.ogg" "christ-arose.ogg" 13000000
download "https://upload.wikimedia.org/wikipedia/commons/1/18/Christian_mass_postlude_closing_hymn.ogg" "church-organ-postlude.ogg" 6000000
echo "All eight offline hymn recordings passed container and size checks."
du -ch "$DEST"/*.ogg | tail -n 1
