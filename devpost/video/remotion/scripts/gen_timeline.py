#!/usr/bin/env python3
"""v2 cut. Single source of truth for picture and sound: writes src/timeline.json.
Clips are Lens Studio Preview recordings (evidence/recording); rate < 1 slows them, extra time holds the last frame.
VO: v3/vo (main take) + v3/vo2 (mission lines), both ElevenLabs eleven_v3, same voice, level-matched."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent.parent
V = HERE.parent / "v3"
VO = {}
for d in ("vo", "vo2", "vo4", "vo5", "vo6"):
    for k, v in json.load(open(V / d / "lines.json"))["lines"].items(): VO[k] = dict(v, dir=d)
scenes, vo, sfx, clips = [], [], [], []
t = 0.0
def say(i, at): vo.append(dict(id=i, dir=VO[i]["dir"], at=round(at, 3), end=round(at + VO[i]["dur"], 3)))
def fx(f, at, gain=0.5): sfx.append(dict(file=f, at=round(at, 3), gain=gain))
def lines_dur(ids, lead, gap):
    return lead + sum(VO[i]["dur"] for i in ids) + gap * (len(ids) - 1)
def narrated(kind, ids, lead=0.7, gap=0.55, tail=0.8, min_dur=0, **kw):
    """Scene whose length follows its narration."""
    global t
    dur = max(min_dur, lines_dur(ids, lead, gap) + tail); s = t; at = s + lead
    for i in ids: say(i, at); at += VO[i]["dur"] + gap
    scenes.append(dict(type=kind, start=round(s, 3), end=round(s + dur, 3), **kw)); t += dur
    return s
def clip(cid, rec, rate, dur, chapter=None, note=None, title=False):
    global t
    clips.append(dict(id=cid, src=rec, rate=rate, dur=dur))
    scenes.append(dict(type="clip", src=f"clips/{cid}.mp4", start=round(t, 3), end=round(t + dur, 3), chapter=chapter, note=note, title=title)); t += dur
def scene(kind, dur, **kw):
    global t; scenes.append(dict(type=kind, start=round(t, 3), end=round(t + dur, 3), **kw)); t += dur

# 1 · PAIN: one grower, one missed plant, one number
fx("ambience_field.mp3", 0.0, 0.4)
narrated("illus", ["o1", "h1", "h2"], lead=0.9, gap=0.8, src="farmer2.png", zoom=[1.0, 1.08], origin="45% 40%", note="EXT. FAMILY PLOT — 6:04 AM")
narrated("illus", ["h3"], lead=0.3, tail=0.6, src="farmer1.png", zoom=[1.02, 1.1], origin="40% 45%", note="PLANT 2")
narrated("illus", ["h4"], lead=0.3, tail=0.9, src="farmer3.png", zoom=[1.0, 1.07], origin="35% 40%", note="TEN DAYS LATER")
narrated("stat", ["s1", "s2"], lead=0.5, gap=0.9, tail=1.6, src="farmer3.png")   # tail = ~1 s of only ambience
# 2 · MISSION, then the TURN into the Lens
narrated("mission", ["mi1", "mi2"], lead=0.6, gap=0.8, tail=0.6)
s = t; clip("c01", "rec-01-arrival.mp4", 0.9, 9.4, title=True); fx("arrival.wav", s + 0.2, 0.5); say("t1", s + 0.6)
# 3 · Walk
s = t; clip("c02", "rec-02-plant1-prompt.mp4", 0.8, max(4.4, VO["w1"]["dur"] + 0.9), chapter="Walk", note="Pinch a plant: a card opens beside the leaf"); say("w1", s + 0.4)
s = t; clip("c03", "rec-03-p2-card.mp4", 0.72, max(7.0, VO["w2"]["dur"] + 1.2), chapter="Walk", note="Plant 2 · leaf spot? It shows how sure. My call."); fx("leaf_open.wav", s + 0.15, 0.45); say("w2", s + 0.6)
# 4 · Mark
s = t; clip("c04", "rec-04-p2-mark.mp4", 0.8, max(5.0, VO["m1"]["dur"] + 1.0), chapter="Mark", note="▲ Spots: a triangle, a stake on the stem"); fx("leaf_mark.wav", s + 0.5, 0.5); say("m1", s + 0.5)
s = t; clip("c06", "rec-06-p4-mark.mp4", 0.8, max(5.0, VO["m2"]["dur"] + 1.0), chapter="Mark", note="■ Yellowing: shape and word, never colour alone"); fx("leaf_mark.wav", s + 0.5, 0.5); say("m2", s + 0.5)
s = t; clip("c07", "rec-07-trail-lookback.mp4", 0.75, max(5.2, VO["m3"]["dur"] + 1.2), chapter="Mark", note="Look back: the trouble shows itself"); say("m3", s + 0.6)
# 5 · Map
s = t; clip("c09", "rec-09-hotspots.mp4", 0.8, max(5.0, VO["p1"]["dur"] + 1.0), chapter="Map", note="Flagged plants glow"); fx("row_summary.wav", s + 0.2, 0.5); say("p1", s + 0.5)
s = t; clip("c10", "rec-10-map-water.mp4", 0.75, max(7.6, VO["p2"]["dur"] + 1.2), chapter="Map", note="Section 2 is dry → water there"); fx("map_open.wav", s + 0.15, 0.45); say("p2", s + 0.6)
s = t; clip("c11", "rec-11-map-nutrient.mp4", 0.7, max(6.4, VO["p3"]["dur"] + 1.2), chapter="Map", note="Nitrogen? → a soil test, not a guess"); say("p3", s + 0.5)
# 6 · Plan
s = t; clip("c12", "rec-12-plan-finale.mp4", 0.75, max(8.0, VO["l1"]["dur"] + 1.0), chapter="Plan", note="Leave the row with a plan"); fx("soft_confirm.wav", s + 0.2, 0.45); say("l1", s + 0.6)
s = t; clip("c13", "rec-13-plan-walk.mp4", 0.7, 4.6, chapter="Plan", note="Water here · Re-check · Soil test")
# 7 · VISION: zoom out
s = narrated("vision", ["v1", "v2", "vm2"], lead=0.8, gap=0.7, tail=1.4, src="farmer4.png")
scenes[-1]["umbAt"] = round(next(x["at"] for x in vo if x["id"] == "vm2") - s, 3)
fx("finale.wav", s + 0.3, 0.3)
narrated("illus", ["e2"], lead=0.9, tail=1.2, src="farmer4.png", zoom=[1.08, 1.0], origin="60% 40%", endTitle=True, endAt=0.2)
# 8 · PROCESS: one pinned-journal board, no hard cuts
narrated("board", ["c1", "c1b", "c2"], lead=0.6, gap=0.9, tail=1.0, min_dur=19.0)
narrated("credits", ["c3"], lead=0.5, tail=1.3, min_dur=5.0)
json.dump(dict(fps=30, total=round(t, 3), scenes=scenes, vo=vo, sfx=sfx, clips=clips), open(HERE / "src/timeline.json", "w"), indent=1)
v = sorted(vo, key=lambda x: x["at"])
for a, b in zip(v, v[1:]): assert a["end"] + 0.2 <= b["at"], (a, b)
print("total", round(t, 2), "s")
for x in scenes: print(x["type"], x.get("src", ""), x["start"], x["end"])
