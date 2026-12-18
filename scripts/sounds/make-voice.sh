#!/usr/bin/env bash
# Prepares the sticker voice clips (dev tool, not shipped; needs ffmpeg).
# Input: the untouched Artlist voice-overs in docs/design/sticker-voice/*-original.mp3
# Output: apps/mobile/assets/voice/<sticker>.mp3 – silence trimmed at both ends, short fades,
# loudness matched to the soft UI sounds (about -20 LUFS, peaks below -3 dBFS), mono 64 kbit/s.
set -euo pipefail
cd "$(dirname "$0")/../.."
src=docs/design/sticker-voice
out=apps/mobile/assets/voice
mkdir -p "$out"
trim='silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse'
for f in "$src"/*-original.mp3; do
  name=$(basename "$f" -original.mp3)
  name=${name#????-??-??-}
  ffmpeg -v error -y -i "$f" -af "$trim,afade=t=in:d=0.01,loudnorm=I=-20:TP=-3:LRA=11,aresample=44100" \
    -ac 1 -c:a libmp3lame -b:a 64k "$out/$name.mp3"
  printf '%s %ss\n' "$name" "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out/$name.mp3")"
done
