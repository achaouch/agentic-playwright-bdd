#!/usr/bin/env bash
# Records the end-to-end checkout journey on Chromium and turns it into the README animation
# (docs/assets/demo.gif). Needs ffmpeg. Runs one worker, against the configured environment.
set -euo pipefail

SCENARIO='A customer finds a product, puts it in the cart and orders it'
RECORDING_DIR='.demo-recording'
GIF='docs/assets/demo.gif'

command -v ffmpeg >/dev/null || { echo 'ffmpeg is required (brew install ffmpeg)' >&2; exit 1; }

rm -rf "$RECORDING_DIR"
npx bddgen
RECORD_DEMO=1 npx playwright test -g "$SCENARIO" --project=chromium --workers=1 --retries=0 \
  --output="$RECORDING_DIR" --reporter=line

video=$(find "$RECORDING_DIR" -path '*chromium*' -name '*.webm' | head -n 1)
[ -n "$video" ] || { echo "No video recorded in $RECORDING_DIR" >&2; exit 1; }

# Two passes: a palette computed on the whole clip, then the GIF built with it (sharper and
# smaller than ffmpeg's default palette). 800 px wide, 8 frames per second; the last frame
# (order confirmation) is held for 2.5 seconds.
filters='tpad=stop_mode=clone:stop_duration=2.5,fps=8,scale=800:-1:flags=lanczos'
mkdir -p "$(dirname "$GIF")"
ffmpeg -loglevel error -y -i "$video" -vf "$filters,palettegen=stats_mode=diff" "$RECORDING_DIR/palette.png"
ffmpeg -loglevel error -y -i "$video" -i "$RECORDING_DIR/palette.png" \
  -lavfi "$filters [x]; [x][1:v] paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" "$GIF"

echo "Wrote $GIF ($(du -h "$GIF" | cut -f1))"
