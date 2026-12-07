#!/bin/bash
# Runs on a burst VM: preprocess clips, render with Remotion, mix audio, mux the final film.
#   burst run -s d16 -t 60 -i fs_in/remotion -i fs_in/recording -i fs_in/vo -i fs_in/sfx -i fs_in/music_bed.mp3 -o out -- 'bash $IN/remotion/scripts/job.sh'
set -euo pipefail
cp -r "$IN/remotion" /work/proj; cd /work/proj; mkdir -p public/clips out
echo "== clips"
python3 - <<'PY'
import json, subprocess
tl = json.load(open("src/timeline.json"))
for c in tl["clips"]:
    vf = f"setpts=PTS/{c['rate']},fps=30,scale=696:1120:flags=lanczos,tpad=stop_mode=clone:stop_duration=20,format=yuv420p"
    subprocess.check_call(["ffmpeg","-y","-v","error","-i",f"/work/in/recording/{c['src']}","-vf",vf,"-t",str(c['dur']+0.5),
                           "-an","-c:v","libx264","-crf","14","-preset","fast",f"public/clips/{c['id']}.mp4"])
print("clips ok")
PY
echo "== mix"
python3 scripts/mix.py src/timeline.json "$IN/vo3" "$IN/music_bed.mp3" "$IN/sfx" "$OUT/mix.wav"
echo "== deps"
sudo apt-get update -qq >/dev/null 2>&1 || true
for p in libnss3 libatk1.0-0t64 libatk1.0-0 libatk-bridge2.0-0t64 libatk-bridge2.0-0 libcups2t64 libcups2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 libasound2t64 libasound2 libdrm2 libxshmfence1; do
  sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq "$p" >/dev/null 2>&1 || true; done
if ! command -v node >/dev/null || [ "$(node -v | cut -c2- | cut -d. -f1)" -lt 18 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - >/dev/null && sudo apt-get install -y -qq nodejs >/dev/null; fi
node -v; npm install --no-audit --no-fund --loglevel=error
echo "== render"
npx remotion still src/index.ts Thumb "$OUT/thumbnail.png" --log=warn
npx remotion render src/index.ts Fieldsight out/silent.mp4 --concurrency=14 --crf=17 --timeout=120000 --log=warn
ffmpeg -y -v error -i out/silent.mp4 -i "$OUT/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT/final.mp4"
ffmpeg -v info -i "$OUT/final.mp4" -af ebur128=peak=true -f null - 2>&1 | tail -14 > "$OUT/loudness.txt"
for t in 3 10 14 20 33 45 60 90 116 128 132 137 142 150 157 163; do ffmpeg -v error -ss $t -i "$OUT/final.mp4" -frames:v 1 -vf scale=960:-1 "$OUT/f_$t.jpg"; done
echo DONE
