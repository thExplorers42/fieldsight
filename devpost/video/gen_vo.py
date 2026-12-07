#!/usr/bin/env python3
"""Generate one TTS clip per line in vo-lines.json (Azure Foundry gpt-4o-mini-tts).
Usage:  set -a; . ~/.config/azure-burst/foundry.env; set +a; python3 gen_vo.py [--force] [id ...]
The key is read from the environment only and never printed. Clips: vo/<id>.mp3."""
import json, os, subprocess, sys, urllib.request, pathlib
HERE = pathlib.Path(__file__).resolve().parent
MODEL, VOICE = "gpt-4o-mini-tts", os.environ.get("VO_VOICE", "sage")
INSTR = ("Speak as a calm, warm documentary narrator: unhurried, clear, mid-to-low pitch, "
         "plain and practical, never promotional. Leave a natural pause at every full stop. "
         "Keep the same gentle pace and tone for every line.")
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
args = [a for a in sys.argv[1:] if not a.startswith("--")]
force = "--force" in sys.argv
lines = json.load(open(HERE / "vo-lines.json"))
(HERE / "vo").mkdir(exist_ok=True)
base, key = os.environ["AZURE_FOUNDRY_OPENAI_V1"], os.environ["AZURE_FOUNDRY_KEY"]
def dur(p):
    """Speech duration: leading and trailing silence trimmed (what the mix actually uses)."""
    import tempfile
    with tempfile.TemporaryDirectory() as td:
        w = os.path.join(td, "t.wav")
        subprocess.check_call(["nice","-n","15","ffmpeg","-threads","2","-v","error","-y","-i",str(p),"-af",TRIM,w])
        return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",w]))
for l in lines:
    if args and l["id"] not in args: continue
    out = HERE / "vo" / f'{l["id"]}.mp3'
    if out.exists() and not force and not args: pass  # keep existing clip
    else:
        body = json.dumps({"model": MODEL, "voice": VOICE, "input": l["text"], "instructions": INSTR, "response_format": "mp3"}).encode()
        req = urllib.request.Request(base + "audio/speech", body, {"api-key": key, "content-type": "application/json"})
        with urllib.request.urlopen(req, timeout=120) as r: out.write_bytes(r.read())
    d, win = dur(out), l["end_s"] - l["start_s"]
    print(f'{l["id"]:5} {d:5.2f}s  window {win:4.1f}s  {"OK" if d <= win else "TOO LONG by %.2f" % (d-win)}')
