#!/usr/bin/env python3
"""Build vo-mix.wav (150 s, 48 kHz stereo): each vo/<id>.mp3 trimmed of edge silence and placed at its start_s,
two-pass loudnorm to about -16 LUFS (true peak <= -1.5 dBTP). Run from anywhere; nice'd, 2 threads."""
import json, pathlib, subprocess, re, sys
HERE = pathlib.Path(__file__).resolve().parent
TOTAL = 150
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
FF = ["nice", "-n", "15", "ffmpeg", "-threads", "2", "-hide_banner", "-y"]
lines = json.load(open(HERE / "vo-lines.json"))
cmd = FF[:]
for l in lines: cmd += ["-i", str(HERE / "vo" / f'{l["id"]}.mp3')]
parts, labels = [], []
for i, l in enumerate(lines):
    ms = int(round(l["start_s"] * 1000))
    parts.append(f"[{i}:a]{TRIM},aformat=sample_rates=48000:channel_layouts=stereo,adelay={ms}|{ms}[a{i}]")
    labels.append(f"[a{i}]")
mix = "".join(labels) + f"amix=inputs={len(lines)}:normalize=0:duration=longest,apad=whole_dur={TOTAL},atrim=0:{TOTAL}"
raw = HERE / "vo-mix.raw.wav"
subprocess.check_call(cmd + ["-filter_complex", ";".join(parts) + ";" + mix + "[m]", "-map", "[m]", "-c:a", "pcm_s16le", str(raw)], stderr=subprocess.DEVNULL)
LN = "I=-16:TP=-1.5:LRA=11"
r = subprocess.run(FF + ["-i", str(raw), "-af", f"loudnorm={LN}:print_format=json", "-f", "null", "-"], capture_output=True, text=True)
m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S).group(0))
af = (f"loudnorm={LN}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000,apad=whole_dur={TOTAL},atrim=0:{TOTAL}")
subprocess.check_call(FF + ["-i", str(raw), "-af", af, "-c:a", "pcm_s16le", str(HERE / "vo-mix.wav")], stderr=subprocess.DEVNULL)
raw.unlink()
print("measured before:", m["input_i"], "LUFS; wrote vo-mix.wav")
