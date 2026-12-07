#!/usr/bin/env python3
"""Single source of truth for picture and sound: writes src/timeline.json.
Clips are Lens Studio Preview recordings (evidence/recording); rate < 1 slows them, any extra time holds the last frame."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent.parent
VO = json.load(open(HERE.parent / "v2/vo/lines.json"))["lines"]
scenes, vo, sfx, clips = [], [], [], []
t = 0.0
def illus(src, dur, **kw):
    global t; scenes.append(dict(type="illus", src=src, start=round(t, 3), end=round(t + dur, 3), **kw)); t += dur
def clip(cid, rec, rate, dur, chapter=None, note=None, title=False):
    global t
    clips.append(dict(id=cid, src=rec, rate=rate, dur=dur))
    scenes.append(dict(type="clip", src=f"clips/{cid}.mp4", start=round(t, 3), end=round(t + dur, 3), chapter=chapter, note=note, title=title)); t += dur
def say(i, at): vo.append(dict(id=i, at=round(at, 3), end=round(at + VO[i]["dur"], 3)))
def fx(f, at, gain=0.5): sfx.append(dict(file=f, at=round(at, 3), gain=gain))
def card(kind, dur, **kw):
    global t; scenes.append(dict(type=kind, start=round(t, 3), end=round(t + dur, 3), **kw)); t += dur

# 1 · moment and failure (dawn, illustrated)
fx("ambience_field.mp3", 0.0, 0.35)
illus("dawn1.png", 8.6, zoom=[1.0, 1.07], origin="30% 45%", note="Row 3 · 6:04 am")
say("h1", 1.0); say("h2", 3.4)
illus("dawn2.png", 7.4, zoom=[1.04, 1.12], origin="45% 50%", note="“some yellowing” … which plant?")
say("h3", 8.9)
# 2 · the insight, the Lens arrives
s = t; clip("c01", "rec-01-arrival.mp4", 0.9, 10.0, title=True); fx("arrival.wav", s + 0.2, 0.5); say("i1", s + 1.0)
# 3 · Walk
s = t; clip("c02", "rec-02-plant1-prompt.mp4", 0.8, 4.6, chapter="Walk", note="Pinch a plant: a card opens beside the leaf"); say("w1", s + 0.9)
s = t; clip("c03", "rec-03-p2-card.mp4", 0.72, 10.4, chapter="Walk", note="Plant 2 · leaf spot? It shows how sure. My call."); fx("leaf_open.wav", s + 0.15, 0.45); say("w2", s + 0.9)
# 4 · Mark
s = t; clip("c04", "rec-04-p2-mark.mp4", 0.8, 5.2, chapter="Mark", note="▲ Spots: a triangle, a stake on the stem"); fx("leaf_mark.wav", s + 0.5, 0.5); say("m1", s + 0.7)
s = t; clip("c05", "rec-05-p4-card.mp4", 0.9, 3.9, chapter="Mark", note="Plant 4 …"); say("m2", s + 0.4)
s = t; clip("c06", "rec-06-p4-mark.mp4", 0.75, 5.8, chapter="Mark", note="■ Yellowing: shape and word, never colour alone"); fx("leaf_mark.wav", s + 0.5, 0.5)
s = t; clip("c07", "rec-07-trail-lookback.mp4", 0.72, 6.0, chapter="Mark", note="Look back: the trouble shows itself"); say("m3", s + 1.0)
# 5 · Map
s = t; clip("c08", "rec-08-summary.mp4", 0.85, 6.0, chapter="Map", note="Row summary"); fx("row_summary.wav", s + 0.2, 0.5); say("p1", s + 0.9)
s = t; clip("c09", "rec-09-hotspots.mp4", 0.85, 4.8, chapter="Map", note="Flagged plants glow")
s = t; clip("c10", "rec-10-map-water.mp4", 0.75, 8.2, chapter="Map", note="Section 2 is dry → water there"); fx("map_open.wav", s + 0.15, 0.45); say("p2", s + 0.8)
s = t; clip("c11", "rec-11-map-nutrient.mp4", 0.66, 7.6, chapter="Map", note="Nitrogen? → a soil test, not a guess"); say("p3", s + 0.6)
# 6 · Plan
s = t; clip("c12", "rec-12-plan-finale.mp4", 0.75, 8.6, chapter="Plan", note="Leave the row with a plan"); fx("soft_confirm.wav", s + 0.2, 0.45); say("l1", s + 0.9)
s = t; clip("c13", "rec-13-plan-walk.mp4", 0.62, 6.6, chapter="Plan", note="Water here · Re-check · Soil test")
# 7 · payoff: back to dawn, tomorrow
s = t; illus("dawn1.png", 11.0, zoom=[1.12, 1.0], origin="60% 30%", note="Tomorrow, 6:00 → start at plant 4", endTitle=True); fx("finale.wav", s + 5.4, 0.35); say("e1", s + 0.8); say("e2", s + 6.6)
# 8 · built with CLAD (process montage, designed cards from real files)
s = t
for i, d in enumerate([4.2, 4.0, 4.0, 4.6]): card("clad", d, idx=i)
say("c1", s + 0.6); say("c2", s + 12.3)
card("credits", 6.0)
json.dump(dict(fps=30, total=round(t, 3), scenes=scenes, vo=vo, sfx=sfx, clips=clips), open(HERE / "src/timeline.json", "w"), indent=1)
# sanity: no VO overlaps
v = sorted(vo, key=lambda x: x["at"])
for a, b in zip(v, v[1:]): assert a["end"] + 0.25 <= b["at"], (a, b)
print("total", round(t, 2), "s")
for x in v: print(x)
