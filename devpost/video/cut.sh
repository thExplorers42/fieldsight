#!/usr/bin/env bash
# Leaf Scout demo film: cut.sh  (DRAFT, awaiting Saurabh's review)
#
# Builds a 1920x1080 16:9, 30 fps H.264/AAC film (150 s, under the 3:00 limit) from window-only Lens Studio
# Preview recordings:  <ROOT>/evidence/recording/*.mp4
#   - each Preview clip is centred on a soft, blurred fill of itself (never cropped)
#   - captions (opening title, "Simulated scene" lower-third, how-built captions, end card) are overlaid in Atkinson Hyperlegible
#   - audio = devpost/video/vo-mix.wav (narration, about -16 LUFS) + a very quiet looped field-ambience bed (-28 dB)
#   -> devpost/video/leaf-scout-demo.mp4
#
# Usage
#   devpost/video/cut.sh            real cut (needs at least one evidence/recording/*.mp4)
#   devpost/video/cut.sh --test     proves the script on 3 stills from evidence/v4-*.png; output goes to a temp dir and is deleted
#   KEEP=1 WORK=/some/dir devpost/video/cut.sh --test    keep the work dir and the test film for inspection
#
# Everything runs as `nice -n 15 ffmpeg -threads 2`. Nothing is uploaded, pushed or recorded.
#
# NOTE: this Mac's ffmpeg was built without libfreetype, so the `drawtext` filter does not exist. Captions are
# rendered to small transparent PNGs by devpost/video/mkcard.swift (CoreText, same Atkinson font files) and
# overlaid with ffmpeg's `overlay`. Needs `swiftc` (Xcode command line tools, already on this Mac).

set -euo pipefail
shopt -s nullglob

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
REC="$ROOT/evidence/recording"
FONTS="$ROOT/lens-source/assets-src/fonts"
VOMIX="$HERE/vo-mix.wav"
AMB="$ROOT/Leaf Scout/Assets/GeneratedSFX/ambience_field.mp3"
OUT="$HERE/leaf-scout-demo.mp4"

W=1920; H=1080; FPS=30; TOTAL=150
# The Preview is drawn inside this box (top of the frame); the band below it is kept free for captions.
BOX_W=1840; BOX_H=930; BOX_Y=24
AMB_DB=-28          # ambience bed level
FADE=0.4            # caption fade in/out, seconds
CRF=18

TEST=0; [[ "${1:-}" == "--test" ]] && TEST=1

# ---------------------------------------------------------------------------------------------------------
# EDIT ME 1/2: which recording feeds which part of the film.
#   film_dur | clip glob(s) in evidence/recording (comma = alternatives, first match wins, ".mp4" is added) | in_s | speed | label | expected film start (s)
#   * film_dur is how long the part lasts in the film. The script reads film_dur*speed seconds of the clip from in_s
#     (speed 2 = sped-up walking). If the clip is shorter, the last frame is held (a warning is printed).
#   * Rows play in order. The last column is only a check: the script warns if the running total drifts from the
#     voiceover timing in vo-lines.json. Split a shot across several rows to use several clips (S4, S5).
#   * Filenames are guesses (rec-01-arrival.mp4 ...). Change the globs to match what actually exists.
# ---------------------------------------------------------------------------------------------------------
SHOTS='
7|*hero*,*lookback*,*take-b*,*finale*|0|1|S1 hero look-back (cold open)|0
10|*arrival*,*intro*,rec-01*|0|1|S2 arrival, intro card|7
14|*card*,*pinch*,*plant2*,rec-02*|0|1|S3 card beside the leaf|17
8|*spots*,*flag*,*mark*,rec-03*|0|1|S4a plant 2 flagged (Spots)|31
7|*yellow*,*plant4*,*p4*|0|1|S4b plant 4 flagged (Yellowing)|39
12|*recover*,*change*,*wrong*,*plant3*|0|1|S5 change or clear a mark|46
14|*summary*,*review*,*row-end*|0|1|S6 summary + look back|58
12|*handoff*,*expert*|0|1|S7 expert hand-off (simulated)|72
12|*leaf*,*test*,*built*,*take-c*|0|1|S8 how it was built (LEAF)|84
22|*map*,*water*,*nutrient*,*field*|0|1|S9 water and nutrient maps|96
14|*plan*,*hover*,*leave*|0|1|S10 hover Leave row plan|118
18|*finale*,*plan*,*final*|0|1|S11 finale + final frame|132
'

# ---------------------------------------------------------------------------------------------------------
# EDIT ME 2/2: captions.  start | end | style | x | y | line 1 | line 2
#   style: title (big, no panel) | lower (single-line panel) | endcard (title + line, panel)
#   x, y are ffmpeg overlay expressions (W,H = frame; w,h = caption size). Left-margin x=64 assumes a portrait Preview;
#   if the recordings are landscape, move titles into the bottom band (x=(W-w)/2).
#   No "|" inside text. Wording matches the shot list; keep every simulated element called out.
# ---------------------------------------------------------------------------------------------------------
CAPTIONS='
0.4|5.8|title|64|(H-h)/2-60|Leaf Scout|Mark it where it is.
7.0|17.0|lower|(W-w)/2|H-h-26|Simulated scene in Lens Studio Preview · synthetic plants · sample data|
84.4|90.2|lower|(W-w)/2|H-h-26|Built with Claude through the Lens Studio MCP and CLAD|
90.6|95.8|lower|(W-w)/2|H-h-26|LEAF tests pinch the same buttons as the Lens|
137.0|150|title|64|(H-h)/2-60|Leaf Scout|Mark it where it is.
137.0|150|lower|(W-w)/2|H-h-26|All plants, suggestions and values are simulated · simulated scene in Lens Studio Preview|
'

# ---------------------------------------------------------------------------------------------------------
FFQ=(nice -n 15 ffmpeg -nostdin -threads 2 -hide_banner -loglevel error -y)
say() { printf '[cut] %s\n' "$*"; }
die() { printf '[cut] ERROR: %s\n' "$*" >&2; exit 1; }
dur() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }

for f in "$VOMIX" "$AMB" "$FONTS/AtkinsonHyperlegible-Regular.ttf" "$FONTS/AtkinsonHyperlegible-Bold.ttf"; do
  [[ -f "$f" ]] || die "missing $f"
done
command -v swiftc >/dev/null || die "swiftc not found (install Xcode command line tools)"

WORK="${WORK:-$(mktemp -d "${TMPDIR:-/tmp}/leafscout-cut.XXXXXX")}"
mkdir -p "$WORK"
cleanup() { [[ "${KEEP:-0}" == "1" ]] || rm -rf "$WORK"; }
trap cleanup EXIT

# --- source clips ---------------------------------------------------------------------------------------
TESTCLIPS=()
if [[ $TEST == 1 ]]; then
  say "TEST MODE: using 3 stills from evidence/v4-*.png as short clips (work dir: $WORK)"
  mkdir -p "$WORK/testrec"
  for s in v4-17-hotspots-lookback v4-04-p1-card v4-20e-plan-finale; do
    [[ -f "$ROOT/evidence/$s.png" ]] || die "missing still evidence/$s.png"
    "${FFQ[@]}" -loop 1 -framerate "$FPS" -t 3 -i "$ROOT/evidence/$s.png" \
      -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p" -c:v libx264 -preset veryfast -crf 16 -an "$WORK/testrec/rec-$s.mp4"
    TESTCLIPS+=("$WORK/testrec/rec-$s.mp4")
  done
  OUT="$WORK/test-film.mp4"
else
  CLIPS=("$REC"/*.mp4)
  [[ ${#CLIPS[@]} -gt 0 ]] || die "no recordings in $REC (expected window-only Preview clips like rec-01-arrival.mp4). Nothing to cut yet; use --test to check the script."
  say "found ${#CLIPS[@]} recording(s) in $REC"
fi

resolve() { # $1 = comma-separated globs, $2 = row index
  if [[ $TEST == 1 ]]; then echo "${TESTCLIPS[$(( $2 % 3 ))]}"; return; fi
  local alt f
  IFS=',' read -r -a alts <<< "$1"
  for alt in "${alts[@]}"; do
    for f in "$REC"/$alt.mp4 "$REC"/$alt; do
      [[ -f "$f" && "$(basename "$f")" != ._* && "$f" == *.mp4 ]] && { echo "$f"; return; }
    done
  done
  return 1
}

# --- caption PNGs (CoreText, Atkinson Hyperlegible) -------------------------------------------------------
say "compiling caption renderer"
nice -n 15 swiftc -O "$HERE/mkcard.swift" -o "$WORK/mkcard" 2>"$WORK/swiftc.log" || { cat "$WORK/swiftc.log" >&2; die "swiftc failed"; }
CAP_N=0; CAP_IN=(); CAP_FILTER=""; PREV="v0"
CAP_ROWS=()
while IFS='|' read -r cs ce style cx cy l1 l2; do
  [[ -z "${cs// /}" ]] && continue
  png="$WORK/cap$CAP_N.png"
  if [[ -n "$l2" ]]; then "$WORK/mkcard" "$png" "$style" "$FONTS" "$l1" "$l2" >/dev/null; else "$WORK/mkcard" "$png" "$style" "$FONTS" "$l1" >/dev/null; fi
  CAP_IN+=(-framerate "$FPS" -loop 1 -i "$png")
  k=$((3 + CAP_N))   # input 0 video, 1 vo, 2 ambience, 3.. captions
  fo=$(awk -v e="$ce" -v f="$FADE" 'BEGIN{printf "%.3f", e-f}')
  CAP_FILTER+="[$k:v]format=rgba,fade=t=in:st=$cs:d=$FADE:alpha=1,fade=t=out:st=$fo:d=$FADE:alpha=1[c$CAP_N];"
  CAP_FILTER+="[$PREV][c$CAP_N]overlay=x=$cx:y=$cy:enable='between(t,$cs,$ce)':shortest=1[v$((CAP_N+1))];"
  PREV="v$((CAP_N+1))"
  CAP_N=$((CAP_N+1))
done <<< "$CAPTIONS"
say "rendered $CAP_N caption overlay(s)"

# --- segments: blurred fill + centred Preview -----------------------------------------------------------
say "building segments"
LIST="$WORK/concat.txt"; : > "$LIST"
IDX=0; ACC=0
while IFS='|' read -r fdur globs fin spd label expect; do
  [[ -z "${fdur// /}" ]] && continue
  if [[ -n "${expect// /}" ]] && awk -v a="$ACC" -v e="$expect" 'BEGIN{d=a-e; exit !(d>0.05||d<-0.05)}'; then
    say "WARNING: '$label' starts at ${ACC}s in the film but the voiceover expects ${expect}s. Fix the film_dur values above."
  fi
  src="$(resolve "$globs" "$IDX")" || {
    printf '[cut] ERROR: no recording matches "%s" for "%s". Files present:\n' "$globs" "$label" >&2
    ls -1 "$REC" >&2; exit 1; }
  need=$(awk -v d="$fdur" -v s="$spd" -v i="$fin" 'BEGIN{printf "%.3f", d*s+i}')
  have=$(dur "$src")
  awk -v h="$have" -v n="$need" 'BEGIN{exit !(h+0.05<n)}' && say "WARNING: $(basename "$src") is ${have}s but '$label' needs ${need}s; the last frame will be held."
  say "$label  <-  $(basename "$src")  (in ${fin}s, x${spd}, ${fdur}s)"
  seg="$WORK/seg$(printf '%02d' $IDX).mp4"
  "${FFQ[@]}" -ss "$fin" -i "$src" -filter_complex "
    [0:v]setpts=PTS/$spd,fps=$FPS,tpad=stop_mode=clone:stop=-1,split[a][b];
    [a]scale=192:108:force_original_aspect_ratio=increase,crop=192:108,gblur=sigma=2,scale=$W:$H:flags=bicubic,eq=brightness=-0.10:saturation=0.9[bg];
    [b]scale=$BOX_W:$BOX_H:force_original_aspect_ratio=decrease:flags=lanczos,format=yuva420p[fg];
    [bg][fg]overlay=x=(W-w)/2:y=$BOX_Y+($BOX_H-h)/2,format=yuv420p[v]" \
    -map "[v]" -t "$fdur" -r "$FPS" -c:v libx264 -preset veryfast -crf 14 -threads 2 -an "$seg"
  printf "file '%s'\n" "$seg" >> "$LIST"
  ACC=$(awk -v a="$ACC" -v d="$fdur" 'BEGIN{printf "%.3f", a+d}')
  IDX=$((IDX+1))
done <<< "$SHOTS"
awk -v a="$ACC" -v t="$TOTAL" 'BEGIN{exit !(a>t+0.05||a<t-0.05)}' && die "shot rows add up to ${ACC}s, expected ${TOTAL}s"

# --- final pass: concat + captions + audio --------------------------------------------------------------
say "final encode (H.264 crf $CRF, AAC)"
"${FFQ[@]}" -f concat -safe 0 -i "$LIST" -i "$VOMIX" -stream_loop -1 -i "$AMB" "${CAP_IN[@]}" -filter_complex "
  [0:v]null[v0];
  ${CAP_FILTER}
  [1:a]aformat=sample_rates=48000:channel_layouts=stereo[vo];
  [2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${AMB_DB}dB,atrim=0:$TOTAL,afade=t=in:st=0:d=2,afade=t=out:st=$((TOTAL-2)):d=2[amb];
  [vo][amb]amix=inputs=2:normalize=0:duration=first,atrim=0:$TOTAL[a]" \
  -map "[$PREV]" -map "[a]" -t "$TOTAL" -r "$FPS" \
  -c:v libx264 -preset medium -crf "$CRF" -pix_fmt yuv420p -threads 2 -c:a aac -b:a 192k -movflags +faststart "$OUT"

# --- checks ---------------------------------------------------------------------------------------------
D=$(dur "$OUT")
VC=$(ffprobe -v error -select_streams v:0 -show_entries stream=codec_name -of default=nw=1:nk=1 "$OUT")
VW=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of default=nw=1:nk=1 "$OUT")
VH=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of default=nw=1:nk=1 "$OUT")
AC=$(ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of default=nw=1:nk=1 "$OUT")
say "output: $(basename "$OUT")  ${VW}x${VH} $VC + $AC  ${D}s"
awk -v d="$D" 'BEGIN{exit !(d<180)}' || die "film is not under 3 minutes"
[[ "$VW" == "$W" && "$VH" == "$H" && "$VC" == "h264" ]] || die "unexpected video format"
if [[ $TEST == 1 ]]; then
  say "TEST PASSED (test film ${KEEP:+kept in $WORK; }otherwise deleted with the work dir)"
else
  say "done: $OUT"
  say "Before sharing: watch the whole film once for foreign content (window-only capture), and check every caption against the Lens."
fi
