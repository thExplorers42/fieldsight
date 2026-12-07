#!/usr/bin/env python3
"""Audio mix from src/timeline.json (stdlib + ffmpeg): VO lines at their cue times, folk-guitar bed ducked under
the voice, the Lens's own SFX, field ambience under the hook; two-pass loudnorm to -16 LUFS, TP -1.5.
  python3 mix.py <timeline.json> <vo_dir> <music.mp3> <sfx_dir> <out.wav>"""
import json, subprocess, sys, re
tlp, vod, music, sfxd, out = sys.argv[1:6]
tl = json.load(open(tlp)); T = tl["total"]
ins, f = ["-i", music], []
n = 1
f.append(f"[0:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.42,afade=t=in:d=2.5,afade=t=out:st={T-2.2}:d=2.2,apad=whole_dur={T},atrim=0:{T}[mus]")
vo_labels = []
for v in tl["vo"]:
    ins += ["-i", f"{vod}/{v.get('dir', '.')}/{v['id']}.wav"]; d = int(v["at"] * 1000)
    f.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume=1.6,adelay={d}|{d}[v{n}]"); vo_labels.append(f"[v{n}]"); n += 1
f.append("".join(vo_labels) + f"amix=inputs={len(vo_labels)}:normalize=0,apad=whole_dur={T}[vob]")
f.append("[vob]asplit=2[vo1][vo2]")
f.append("[mus][vo2]sidechaincompress=threshold=0.03:ratio=5:attack=60:release=700:makeup=1[musd]")
sfx_labels = []
for s in tl["sfx"]:
    ins += ["-i", f"{sfxd}/{s['file']}"]; d = int(s["at"] * 1000)
    extra = ",atrim=0:17,afade=t=out:st=14:d=3" if s["file"].startswith("ambience") else ""
    f.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo{extra},volume={s['gain']},adelay={d}|{d}[s{n}]"); sfx_labels.append(f"[s{n}]"); n += 1
f.append("[musd][vo1]" + "".join(sfx_labels) + f"amix=inputs={2+len(sfx_labels)}:normalize=0:duration=first,atrim=0:{T}[pre]")
fc = ";".join(f)
def run(extra_af, dst):
    return subprocess.run(["ffmpeg", "-y", "-v", "info", *ins, "-filter_complex", fc + f";[pre]{extra_af}[o]", "-map", "[o]", "-ar", "48000", *dst],
                          capture_output=True, text=True)
r = run("loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", ["-f", "null", "-"])
m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S).group(0))
af = (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
r2 = run(af, ["-c:a", "pcm_s16le", out])
print(r2.stderr[-800:] if r2.returncode else f"mix ok {out} (pass-1 input {m['input_i']} LUFS)")
sys.exit(r2.returncode)
