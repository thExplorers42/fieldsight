import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { loadFont as loadLora } from "@remotion/google-fonts/Lora";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import tl from "./timeline.json";

const hand = loadCaveat().fontFamily;
const serif = loadLora().fontFamily;
const mono = loadMono().fontFamily;
const FPS = tl.fps;
const C = { paper: "#efe5cf", paper2: "#e4d6b6", ink: "#3b3026", brown: "#7a5636", sage: "#5f7a4a", ochre: "#b9832f", clay: "#a4552f" };
const CHAPTERS = ["Walk", "Mark", "Map", "Plan"];

const ease = Easing.bezier(0.33, 0, 0.2, 1);
const fadeIn = (f: number, at: number, len = 12) => interpolate(f, [at, at + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

const Paper: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${C.paper} 0%, ${C.paper} 55%, ${C.paper2} 100%)` }}>
    <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity: 0.35, mixBlendMode: "multiply" }}>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" /><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.35  0 0 0 0 0.22  0 0 0 0.55 0" /></filter>
      <rect width="1920" height="1080" filter="url(#grain)" />
    </svg>
    {/* faint journal rules on the right page */}
    <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity: 0.16 }}>
      {Array.from({ length: 15 }).map((_, i) => <line key={i} x1="900" x2="1830" y1={150 + i * 62} y2={150 + i * 62} stroke={C.brown} strokeWidth="1.5" />)}
      <line x1="860" x2="860" y1="60" y2="1020" stroke={C.clay} strokeWidth="2" />
    </svg>
    {children}
  </AbsoluteFill>
);

// Hand-drawn underline that draws itself
const Scribble: React.FC<{ f: number; at: number; width: number; color?: string }> = ({ f, at, width, color = C.ochre }) => {
  const p = fadeIn(f, at, 18);
  const d = `M4 14 C ${width * 0.25} 4, ${width * 0.5} 22, ${width * 0.75} 10 S ${width - 6} 12, ${width - 4} 8`;
  return (
    <svg width={width} height={26} style={{ display: "block" }}>
      <path d={d} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};

const ChapterRail: React.FC<{ chapter: string | null; f: number }> = ({ chapter, f }) => (
  <div style={{ position: "absolute", left: 930, bottom: 70, display: "flex", gap: 46, fontFamily: hand, fontSize: 44, color: C.brown }}>
    {CHAPTERS.map((c, i) => {
      const on = c === chapter;
      return (
        <div key={c} style={{ position: "relative", opacity: on ? 1 : 0.45, fontWeight: on ? 700 : 400 }}>
          {c}
          {on && (
            <svg width="130" height="70" style={{ position: "absolute", left: -26, top: -6 }}>
              <ellipse cx="62" cy="34" rx="58" ry="27" fill="none" stroke={C.clay} strokeWidth="3" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - fadeIn(f, 4, 16)} transform="rotate(-4 62 34)" />
            </svg>
          )}
          {i < 3 && <span style={{ position: "absolute", right: -32, opacity: 0.6 }}>·</span>}
        </div>
      );
    })}
  </div>
);

// Taped Polaroid-style frame holding the portrait Lens Studio Preview recording
const Footage: React.FC<{ src: string; dur: number }> = ({ src, dur }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, dur * FPS], [1.0, 1.035]);
  const H = 960, W = Math.round(H * 1392 / 2240);
  return (
    <div style={{ position: "absolute", left: 200, top: 44, padding: 14, background: "#fbf7ee", boxShadow: "0 18px 40px rgba(60,40,20,0.35)", transform: "rotate(-1.2deg)" }}>
      <div style={{ width: W, height: H, overflow: "hidden", background: "#111" }}>
        <OffthreadVideo src={staticFile(src)} muted style={{ width: W, height: H, transform: `scale(${s})` }} />
      </div>
      <div style={{ position: "absolute", left: -30, top: -14, width: 140, height: 42, background: "rgba(222,205,160,0.82)", transform: "rotate(-24deg)" }} />
      <div style={{ position: "absolute", right: -30, top: -14, width: 140, height: 42, background: "rgba(222,205,160,0.82)", transform: "rotate(22deg)" }} />
      <div style={{ position: "absolute", left: 18, bottom: -8, fontFamily: hand, fontSize: 30, color: C.brown, transform: "translateY(100%) rotate(0.6deg)", opacity: 0 }} />
    </div>
  );
};

const ClipScene: React.FC<{ s: any; prevChapter: string | null }> = ({ s, prevChapter }) => {
  const f = useCurrentFrame();
  const dur = s.end - s.start;
  const newChapter = s.chapter && s.chapter !== prevChapter;
  const chapIdx = CHAPTERS.indexOf(s.chapter) + 1;
  const titleAt = 3.4 * FPS;
  return (
    <Paper>
      <Footage src={s.src} dur={dur} />
      <div style={{ position: "absolute", left: 930, top: 70, fontFamily: hand, fontSize: 40, color: C.brown, opacity: 0.85 }}>Row 3 · field journal</div>
      {s.chapter && (
        <div style={{ position: "absolute", left: 930, top: 170 }}>
          <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 36, color: C.clay, opacity: newChapter ? fadeIn(f, 2) : 1 }}>Chapter {["", "I", "II", "III", "IV"][chapIdx]}</div>
          <div style={{ fontFamily: hand, fontWeight: 700, fontSize: 150, lineHeight: 1, color: C.ink, opacity: newChapter ? fadeIn(f, 4, 14) : 1, transform: `translateY(${newChapter ? interpolate(fadeIn(f, 4, 14), [0, 1], [14, 0]) : 0}px)` }}>{s.chapter}</div>
          {newChapter ? <Scribble f={f} at={12} width={330} /> : <Scribble f={999} at={0} width={330} />}
        </div>
      )}
      {s.note && (
        <div style={{ position: "absolute", left: 930, top: 500, width: 860, fontFamily: hand, fontSize: 62, lineHeight: 1.18, color: C.ink, opacity: fadeIn(f, newChapter ? 20 : 8, 16), transform: `rotate(-0.6deg) translateX(${interpolate(fadeIn(f, newChapter ? 20 : 8, 16), [0, 1], [-12, 0])}px)` }}>
          {s.note}
        </div>
      )}
      {s.title && (
        <div style={{ position: "absolute", left: 930, top: 260, opacity: fadeIn(f, titleAt, 20) }}>
          <div style={{ fontFamily: hand, fontWeight: 700, fontSize: 190, lineHeight: 1, color: C.ink }}>Fieldsight</div>
          <Scribble f={f} at={titleAt + 14} width={560} color={C.sage} />
          <div style={{ marginTop: 24, fontFamily: serif, fontStyle: "italic", fontSize: 50, color: C.brown, opacity: fadeIn(f, titleAt + 22, 18) }}>Your field, read at a glance.</div>
          <div style={{ marginTop: 40, fontFamily: hand, fontSize: 40, color: C.sage, opacity: fadeIn(f, titleAt + 40, 18) }}>a scouting companion for Snap Spectacles</div>
        </div>
      )}
      {s.chapter && <ChapterRail chapter={s.chapter} f={newChapter ? f : 999} />}
    </Paper>
  );
};

const IllusScene: React.FC<{ s: any }> = ({ s }) => {
  const f = useCurrentFrame();
  const dur = (s.end - s.start) * FPS;
  const z = interpolate(f, [0, dur], s.zoom, { easing: Easing.inOut(Easing.quad) });
  const endAt = 6.3 * FPS;
  const endP = s.endTitle ? fadeIn(f, endAt, 24) : 0;
  return (
    <AbsoluteFill style={{ background: "#2a2118", overflow: "hidden" }}>
      <Img src={staticFile(s.src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: s.origin, filter: `sepia(0.12) saturate(1.05) brightness(${1 - endP * 0.35})` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(40,25,10,0.45) 100%)" }} />
      {s.note && (
        <div style={{ position: "absolute", left: 90, top: 70, padding: "14px 30px 18px", background: "rgba(246,238,220,0.92)", boxShadow: "0 10px 26px rgba(40,25,10,0.35)", transform: "rotate(-2deg)", fontFamily: hand, fontSize: 58, color: C.ink, opacity: fadeIn(f, 10, 18) * (1 - endP) }}>
          {s.note}
        </div>
      )}
      {s.endTitle && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: endP }}>
          <div style={{ fontFamily: hand, fontWeight: 700, fontSize: 210, color: "#fbf3e2", textShadow: "0 6px 30px rgba(0,0,0,0.5)" }}>Fieldsight</div>
          <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 56, color: "#f3e6c8", textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>Your field, read at a glance.</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const CLAD_STEPS = ["Design brief", "MCP → scene", "Tools → assets", "LEAF tests"];
const CLAD_CARDS: { tab: string; file: string; kind: "prose" | "code" | "log"; body: string; foot?: string }[] = [
  { tab: "1 · Design brief", file: "devpost/design-brief.md", kind: "prose",
    body: "## The one spatial moment\nA grower walks a crop row in their own space and pinches Mark what I see at a plant. A comparison card opens beside that plant's real target leaf, and a tape, stake and shape symbol stay on that stem.\n\n## Why it belongs on glasses\nIt draws in the world at real scale where the plant is, and the mark stays on that stem when the grower looks away and back." },
  { tab: "2 · MCP → VirtualScene", file: "lens-source/migrate_v4_scene.py", kind: "code",
    body: `def add(name, parent, pos=None, rot=None, scale=None, prefab=None, text=None, size=None):
    obj = {"id": "$temp:" + name, "name": name,
           "parentId": parent if parent.startswith("@") else "$temp:" + parent}
    transform = {k: v for k, v in (("position", pos), ("rotation", rot), ("scale", scale)) if v is not None}
    if transform:
        obj["transform"] = transform
    if prefab:
        obj["_prefab"] = "@id:" + ids[prefab]
    create.append(obj)

ROW = "@sceneObject:ScoutRow"`, foot: "One VirtualScene payload builds the row, map bands and plan stakes in Lens Studio." },
  { tab: "3 · Tools → raised bed", file: "lens-source/tools/build_raised_bed.py", kind: "code",
    body: `"""Raised timber bed for the Leaf Scout row (written for this project).
A 4.6 m x 0.72 m bed edged with two courses of bevelled planks and corner posts,
filled with CC0 soil, and a drip line with emitters along the far side."""

LENGTH, OUTER_HW, BOARD_T = 4.6, 0.36, 0.04
INNER_HW = OUTER_HW - BOARD_T
BOARD_H, COURSES = 0.13, 2           # two courses: rim at 0.26 m
CROWN, EDGE = 0.27, 0.235            # soil height on the centre line and at the boards`, foot: "Real-scale assets, generated by script, placed on the same footprint." },
  { tab: "4 · LEAF in Preview", file: "evidence/leaf/leaf-timeline.log", kind: "log",
    body: `01:15:53.113 [  8.095s] PASSED: row_onboarding_mark
01:16:11.250 [ 13.733s] PASSED: row_recovery
01:16:35.008 [ 19.333s] PASSED: row_summary_handoff
01:16:58.222 [ 17.454s] PASSED: row_field_map`, foot: "4 scenarios × 3 consecutive runs = 12 / 12 passed" },
];

const CladScene: React.FC<{ s: any }> = ({ s }) => {
  const f = useCurrentFrame();
  const c = CLAD_CARDS[s.idx];
  const inP = fadeIn(f, 0, 12);
  return (
    <Paper>
      <div style={{ position: "absolute", left: 120, top: 56, fontFamily: hand, fontSize: 64, color: C.ink, fontWeight: 700 }}>How we built it · with CLAD in Lens Studio 5.25.1</div>
      <div style={{ position: "absolute", left: 120, top: 150, display: "flex", gap: 22, fontFamily: hand, fontSize: 40 }}>
        {CLAD_STEPS.map((st, i) => (
          <div key={st} style={{ color: i === s.idx ? C.clay : C.brown, opacity: i <= s.idx ? 1 : 0.4, fontWeight: i === s.idx ? 700 : 400 }}>{st}{i < 3 ? "  →" : ""}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 120, top: 240, width: 1680, height: 720, background: "#fbf7ee", boxShadow: "0 16px 40px rgba(60,40,20,0.3)", transform: `rotate(${[-0.6, 0.5, -0.4, 0.3][s.idx]}deg) translateY(${interpolate(inP, [0, 1], [30, 0])}px)`, opacity: inP, padding: "40px 60px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: hand, fontSize: 46, color: C.clay, borderBottom: `2px dashed ${C.paper2}`, paddingBottom: 12 }}>
          <span style={{ fontWeight: 700 }}>{c.tab}</span><span style={{ fontFamily: mono, fontSize: 24, color: C.brown, alignSelf: "center" }}>{c.file}</span>
        </div>
        <pre style={{ margin: "26px 0 0", whiteSpace: "pre-wrap", fontFamily: c.kind === "prose" ? serif : mono, fontSize: c.kind === "prose" ? 36 : c.kind === "log" ? 34 : 25, lineHeight: c.kind === "prose" ? 1.45 : 1.5, color: C.ink }}>
          {c.kind === "log" ? c.body.split("\n").map((l, i) => (
            <div key={i} style={{ opacity: fadeIn(f, 8 + i * 10, 8) }}>{l.split("PASSED")[0]}<span style={{ color: C.sage, fontWeight: 700 }}>PASSED</span>{l.split("PASSED")[1]}</div>
          )) : c.body}
        </pre>
        {c.foot && <div style={{ position: "absolute", left: 60, bottom: 40, fontFamily: hand, fontSize: c.kind === "log" ? 64 : 44, fontWeight: c.kind === "log" ? 700 : 400, color: c.kind === "log" ? C.sage : C.brown, opacity: fadeIn(f, c.kind === "log" ? 56 : 14, 14) }}>{c.foot}</div>}
      </div>
    </Paper>
  );
};

const Credits: React.FC = () => {
  const f = useCurrentFrame();
  const out = interpolate(f, [5 * FPS, 6 * FPS], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Paper>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: fadeIn(f, 0, 14) * out, textAlign: "center" }}>
        <div style={{ fontFamily: hand, fontWeight: 700, fontSize: 150, color: C.ink, lineHeight: 1 }}>Fieldsight</div>
        <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 44, color: C.brown, marginTop: 10 }}>Your field, read at a glance.</div>
        <div style={{ fontFamily: hand, fontSize: 48, color: C.ink, marginTop: 60 }}>Saurabh Gupta &amp; Shiwani Mishra</div>
        <div style={{ fontFamily: serif, fontSize: 30, color: C.brown, marginTop: 16 }}>Built as “Leaf Scout” for Snap Spectacles · Lens Studio 5.25.1</div>
      </AbsoluteFill>
    </Paper>
  );
};

export const Film: React.FC = () => {
  let prev: string | null = null;
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      {tl.scenes.map((s: any, i: number) => {
        const from = Math.round(s.start * FPS), dur = Math.round(s.end * FPS) - from;
        const pc = prev; if (s.type === "clip") prev = s.chapter ?? prev;
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            {s.type === "clip" ? <ClipScene s={s} prevChapter={pc} /> : s.type === "illus" ? <IllusScene s={s} /> : s.type === "clad" ? <CladScene s={s} /> : <Credits />}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

export const Thumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#2a2118" }}>
    <Img src={staticFile("dawn1.png")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.8)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(30,20,10,0) 30%, rgba(30,20,10,0.65) 100%)" }} />
    <div style={{ position: "absolute", right: 60, top: 150, textAlign: "right" }}>
      <div style={{ fontFamily: hand, fontWeight: 700, fontSize: 150, color: "#fbf3e2", lineHeight: 1, textShadow: "0 6px 24px rgba(0,0,0,0.5)" }}>Fieldsight</div>
      <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 40, color: "#f3e6c8", marginTop: 12, textShadow: "0 3px 14px rgba(0,0,0,0.6)" }}>Your field, read at a glance.</div>
      <div style={{ fontFamily: hand, fontSize: 40, color: "#e8d6a8", marginTop: 30 }}>Walk · Mark · Map · Plan</div>
    </div>
  </AbsoluteFill>
);
