import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { continueRender, delayRender } from "remotion";
import tl from "./timeline.json";

// first-frame type pairing (SIL OFL): Familjen Grotesk for display, Courier Prime as screenplay type
const fontHandle = delayRender("fonts");
const ff = (fam: string, file: string, d: any) => new FontFace(fam, `url(${staticFile("fonts/" + file)})`, d).load().then((l) => { (document as any).fonts.add(l); });
Promise.all([
  ff("Familjen Grotesk", "familjen-grotesk-latin-wght-normal.woff2", { weight: "400 700" }),
  ff("Courier Prime", "courier-prime-latin-400-normal.woff2", { weight: "400" }),
  ff("Courier Prime", "courier-prime-latin-700-normal.woff2", { weight: "700" }),
  ff("Courier Prime", "courier-prime-latin-400-italic.woff2", { style: "italic" }),
]).then(() => continueRender(fontHandle)).catch(() => continueRender(fontHandle));
const hand = "Familjen Grotesk";
const serif = "Courier Prime";
const mono = "Courier Prime";
const FPS = tl.fps;
// first-frame: a grey card ground, ink for type, paper for labels, chinagraph yellow for marks
const C = { paper: "#9a9a95", paper2: "#8a8a85", ink: "#111110", brown: "#2b2b29", sage: "#111110", ochre: "#f4d20b", clay: "#2b2b29", label: "#f3f2ee", mark: "#f4d20b" };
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
    <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity: 0 }}>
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
      <path d={d} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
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
              <ellipse cx="62" cy="34" rx="58" ry="27" fill="none" stroke={C.mark} strokeWidth="6" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - fadeIn(f, 4, 16)} transform="rotate(-4 62 34)" />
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
    <div style={{ position: "absolute", left: 200, top: 30, padding: "14px 14px 14px", background: C.label, boxShadow: "0 18px 40px rgba(0,0,0,0.30)" }}>
      <div style={{ width: W, height: H, overflow: "hidden", background: C.paper2 }}>
        <OffthreadVideo src={staticFile(src)} muted style={{ width: W, height: H, transform: `scale(${s})` }} />
      </div>
      <div style={{ position: "absolute", left: 0, bottom: -44, padding: "6px 14px", background: C.label, fontFamily: mono, fontSize: 22, letterSpacing: 1, color: C.ink }}>TAKE {(src.match(/c(\d+)/) || ["", ""])[1]} · LENS STUDIO PREVIEW</div>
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
      <div style={{ position: "absolute", left: 930, top: 70, fontFamily: mono, fontWeight: 700, fontSize: 32, letterSpacing: 1, color: C.ink }}>EXT. ROW 3, FAMILY PLOT — DAWN</div>
      {s.chapter && (
        <div style={{ position: "absolute", left: 930, top: 170 }}>
          <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 36, color: C.clay, opacity: newChapter ? fadeIn(f, 2) : 1 }}>{chapIdx}.</div>
          <div style={{ fontFamily: hand, fontWeight: 700, fontSize: 150, lineHeight: 1, color: C.ink, opacity: newChapter ? fadeIn(f, 4, 14) : 1, transform: `translateY(${newChapter ? interpolate(fadeIn(f, 4, 14), [0, 1], [14, 0]) : 0}px)` }}>{s.chapter}</div>
          {newChapter ? <Scribble f={f} at={12} width={330} /> : <Scribble f={999} at={0} width={330} />}
        </div>
      )}
      {s.note && (
        <div style={{ position: "absolute", left: 930, top: 500, width: 860, fontFamily: mono, fontSize: 46, lineHeight: 1.3, color: C.ink, opacity: fadeIn(f, newChapter ? 20 : 8, 16), transform: `rotate(0deg) translateX(${interpolate(fadeIn(f, newChapter ? 20 : 8, 16), [0, 1], [-12, 0])}px)` }}>
          {s.note}
        </div>
      )}
      {s.title && (
        <div style={{ position: "absolute", left: 930, top: 260, opacity: fadeIn(f, titleAt, 20) }}>
          <div style={{ fontFamily: hand, fontWeight: 700, fontSize: 190, lineHeight: 1, color: C.ink }}>Fieldsight</div>
          <Scribble f={f} at={titleAt + 14} width={560} color={C.mark} />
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
  const endAt = (s.endAt ?? 6.3) * FPS;
  const endP = s.endTitle ? fadeIn(f, endAt, 24) : 0;
  return (
    <AbsoluteFill style={{ background: "#2a2118", overflow: "hidden" }}>
      <Img src={staticFile(s.src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: s.origin, filter: `brightness(${1 - endP * 0.45})` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(10,10,8,0.45) 100%)" }} />
      <Grain o={0.22} />
      {s.note && (
        <div style={{ position: "absolute", left: 80, bottom: 80, padding: "8px 18px", background: C.label, fontFamily: mono, fontWeight: 700, fontSize: 30, letterSpacing: 1, color: C.ink, opacity: fadeIn(f, 10, 18) * (1 - endP) }}>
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
            {s.type === "clip" ? <ClipScene s={s} prevChapter={pc} /> : s.type === "illus" ? <IllusScene s={s} /> : s.type === "stat" ? <StatScene s={s} /> : s.type === "mission" ? <MissionScene /> : s.type === "vision" ? <VisionScene s={s} /> : s.type === "board" ? <BoardScene s={s} /> : s.type === "clad" ? <CladScene s={s} /> : <Credits />}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

export const Thumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#2a2118" }}>
    <Img src={staticFile("farmer1.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "30% 40%", filter: "brightness(0.85)", transform: "translateX(-190px) scale(1.12)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(30,20,10,0) 30%, rgba(30,20,10,0.65) 100%)" }} />
    <div style={{ position: "absolute", right: 60, top: 150, textAlign: "right" }}>
      <div style={{ fontFamily: hand, fontWeight: 700, fontSize: 150, color: "#fbf3e2", lineHeight: 1, textShadow: "0 6px 24px rgba(0,0,0,0.5)" }}>Fieldsight</div>
      <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 40, color: "#f3e6c8", marginTop: 12, textShadow: "0 3px 14px rgba(0,0,0,0.6)" }}>Your field, read at a glance.</div>
      <div style={{ display: "inline-block", fontFamily: mono, fontWeight: 700, fontSize: 30, letterSpacing: 1, background: "#f4d20b", color: "#111110", padding: "4px 12px", marginTop: 30 }}>WALK · MARK · MAP · PLAN</div>
    </div>
  </AbsoluteFill>
);

// ---------- v2 scenes ----------
const Grain: React.FC<{ o?: number }> = ({ o = 0.28 }) => (
  <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity: o, mixBlendMode: "multiply", pointerEvents: "none" }}>
    <filter id="g2"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="9" /><feColorMatrix values="0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0.5 0" /></filter>
    <rect width="1920" height="1080" filter="url(#g2)" />
  </svg>
);
const Vignette: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(60,38,18,0.38) 100%)", pointerEvents: "none" }} />;
const out = (f: number, total: number, len = 14) => interpolate(f, [total - len, total], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const StatScene: React.FC<{ s: any }> = ({ s }) => {
  const f = useCurrentFrame(); const total = (s.end - s.start) * FPS;
  const z = interpolate(f, [0, total], [1.16, 1.2]);
  return (
    <AbsoluteFill style={{ background: "#2a2118", overflow: "hidden" }}>
      <Img src={staticFile(s.src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: "40% 50%", filter: `grayscale(0.3) brightness(${interpolate(f, [0, 20], [1, 0.55], { extrapolateRight: "clamp" })})` }} />
      <Vignette />
      <div style={{ position: "absolute", left: 360, top: 250, width: 1200, padding: "56px 70px 60px", background: C.label, boxShadow: "0 22px 50px rgba(0,0,0,0.45)", transform: `translateY(${interpolate(fadeIn(f, 8, 20), [0, 1], [24, 0])}px)`, opacity: fadeIn(f, 8, 20) * out(f, total, 24) }}>
        <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 28, letterSpacing: 1, color: C.ink }}>EXT. SMALL FARMS — EVERYWHERE</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 30, marginTop: 6 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 40, color: C.ink, whiteSpace: "nowrap" }}>UP TO</div>
            <div style={{ fontFamily: hand, fontWeight: 700, fontSize: 240, color: C.ink, lineHeight: 0.9, whiteSpace: "nowrap" }}>40<span style={{ background: C.mark, padding: "0 6px" }}>%</span></div>
          </div>
          <div style={{ fontFamily: hand, fontSize: 56, fontWeight: 600, color: C.ink, lineHeight: 1.12, alignSelf: "flex-end", paddingBottom: 18 }}>of the world's crops,<br />lost to pests and disease</div>
        </div>
        <div style={{ marginTop: 34, fontFamily: mono, fontSize: 36, color: C.ink, opacity: fadeIn(f, 4.9 * FPS, 20) }}>Small farms grow about a third of the world's food.</div>
        <div style={{ marginTop: 30, fontFamily: serif, fontSize: 22, letterSpacing: 1, color: C.brown, opacity: 0.75 * fadeIn(f, 30, 20) }}>FAO · IPPC review, 2021 &nbsp;·&nbsp; FAO / Lowder et al., World Development, 2021</div>
      </div>
      <Grain />
    </AbsoluteFill>
  );
};

const MissionScene: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Paper>
      <AbsoluteFill style={{ justifyContent: "center", paddingLeft: 220, paddingRight: 220 }}>
        <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 38, color: C.clay, opacity: fadeIn(f, 6, 18) }}>What we're building toward</div>
        <div style={{ fontFamily: hand, fontWeight: 700, fontSize: 104, lineHeight: 1.08, color: C.ink, marginTop: 18, opacity: fadeIn(f, 20, 24), transform: `translateY(${interpolate(fadeIn(f, 20, 24), [0, 1], [16, 0])}px)` }}>
          An agronomist's eye for every small farmer.
        </div>
        <div style={{ marginTop: 10 }}><Scribble f={f} at={60} width={900} color={C.mark} /></div>
        <div style={{ fontFamily: serif, fontSize: 44, lineHeight: 1.4, color: C.brown, marginTop: 28, opacity: fadeIn(f, 4.2 * FPS, 24) }}>
          So one disease never wipes out a season, without expensive lab tests.
        </div>
        <div style={{ fontFamily: hand, fontSize: 56, color: C.sage, marginTop: 50, opacity: fadeIn(f, 10.3 * FPS, 20) }}>This Lens is our first real step →</div>
      </AbsoluteFill>
    </Paper>
  );
};

const VisionScene: React.FC<{ s: any }> = ({ s }) => {
  const f = useCurrentFrame(); const total = (s.end - s.start) * FPS;
  const z = interpolate(f, [0, total], [1.0, 1.22], { easing: Easing.inOut(Easing.quad) });
  const umb = (s.umbAt ?? 8.9) * FPS; // the mission line lands at the end
  const lines = [
    { t: "Now picture every row, everywhere.", at: 0.6 },
    { t: "The first sick plant found on day one, not day ten.", at: 3.9 },
  ];
  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      <Img src={staticFile(s.src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: "50% 42%", filter: `brightness(${1 - 0.4 * fadeIn(f, umb - 10, 30)})` }} />
      <Vignette />
      <div style={{ position: "absolute", left: 110, bottom: 110, width: 1100 }}>
        {lines.map((l, i) => {
          const a = l.at * FPS, nxt = i < lines.length - 1 ? lines[i + 1].at * FPS : umb - 6;
          const o = fadeIn(f, a, 18) * interpolate(f, [nxt - 4, nxt + 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return <div key={i} style={{ position: "absolute", bottom: 0, padding: "16px 34px 20px", background: C.label, boxShadow: "0 12px 30px rgba(0,0,0,0.35)", transform: `translateY(${interpolate(fadeIn(f, a, 18), [0, 1], [14, 0])}px)`, fontFamily: mono, fontSize: 44, color: C.ink, opacity: o, whiteSpace: "nowrap" }}>{l.t}</div>;
        })}
      </div>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center", opacity: fadeIn(f, umb, 26), padding: "0 200px" }}>
        <div style={{ fontFamily: hand, fontWeight: 700, fontSize: 100, lineHeight: 1.08, color: "#fbf3e2", textShadow: "0 6px 30px rgba(0,0,0,0.55)" }}>An agronomist's eye for every small farmer,</div>
        <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 52, color: "#f3e6c8", marginTop: 22, textShadow: "0 4px 18px rgba(0,0,0,0.6)", opacity: fadeIn(f, umb + 2.6 * FPS, 22) }}>so one disease never wipes out a season.</div>
      </AbsoluteFill>
      <Grain o={0.2} />
    </AbsoluteFill>
  );
};

// Pinned journal board: cards arrive one by one, the board drifts; no hard cuts on text.
const Pin: React.FC<{ x: number; y: number; w: number; rot: number; at: number; f: number; children: React.ReactNode; color?: string }> = ({ x, y, w, rot, at, f, children, color = C.clay }) => {
  const p = fadeIn(f, at, 22);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, background: C.label, padding: 22, boxShadow: `0 ${14 * p}px ${36 * p}px rgba(60,40,20,0.30)`, opacity: p, transform: `rotate(${rot + (1 - p) * 3}deg) translateY(${(1 - p) * 40}px) scale(${0.96 + 0.04 * p})` }}>
      <div style={{ position: "absolute", left: "50%", top: -14, width: 96, height: 26, marginLeft: -48, background: C.mark, opacity: 0.9, transform: "rotate(-3deg)" }} />
      {children}
    </div>
  );
};
const Label: React.FC<{ n: string; t: string }> = ({ n, t }) => (
  <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 12 }}>
    <span style={{ fontFamily: serif, fontStyle: "italic", fontSize: 24, color: C.clay }}>{n}</span>
    <span style={{ fontFamily: hand, fontWeight: 700, fontSize: 38, color: C.ink }}>{t}</span>
  </div>
);
const GALLERY = ["g-04-plant2-card", "g-07-plant4-marked", "g-10-hotspots", "g-11-map-moisture", "g-12-map-nutrients", "g-13-row-plan"];
const BoardScene: React.FC<{ s: any }> = ({ s }) => {
  const f = useCurrentFrame(); const total = (s.end - s.start) * FPS;
  const drift = interpolate(f, [0, total], [0, -40]); const sc = interpolate(f, [0, total], [1.0, 1.03]);
  const A = (sec: number) => sec * FPS;
  const stamp = fadeIn(f, A(14.6), 8);
  return (
    <Paper>
      <AbsoluteFill style={{ transform: `translateX(${drift}px) scale(${sc})` }}>
        <div style={{ position: "absolute", left: 110, top: 56, opacity: fadeIn(f, 0, 18) }}>
          <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 28, letterSpacing: 1, color: C.ink }}>INT. LENS STUDIO 5.25.1 — THE BUILD</div>
          <div style={{ fontFamily: hand, fontWeight: 700, fontSize: 76, color: C.ink, lineHeight: 1 }}>How we built it, with CLAD</div>
        </div>
        <Pin x={110} y={250} w={560} rot={-1.6} at={A(1.0)} f={f}>
          <Label n="i." t="The design brief" />
          <div style={{ fontFamily: serif, fontSize: 30, lineHeight: 1.45, color: C.ink }}>“A grower walks a crop row and pinches <i>Mark what I see</i>. A card opens beside that plant's leaf, and a tape, stake and shape stay on that stem.”</div>
        </Pin>
        <Pin x={110} y={660} w={560} rot={1.0} at={A(4.4)} f={f} color={C.mark}>
          <Label n="ii." t="Built through MCP" />
          <div style={{ fontFamily: mono, fontSize: 20, lineHeight: 1.6, color: C.brown }}>VirtualScene · apply</div>
          <div style={{ fontFamily: mono, fontSize: 22, lineHeight: 1.6, color: C.ink }}>@sceneObject:ScoutRow ← MapStrip{"{Dry,Ok,Wet,LowN,Even}"}, DripGlow, PlanPin</div>
        </Pin>
        <Pin x={740} y={250} w={620} rot={0.8} at={A(7.2)} f={f}>
          <Label n="iii." t="The bed, before → after" />
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <Img src={staticFile("board/before.png")} style={{ width: 250, height: 403, objectFit: "cover", filter: "saturate(0.85)" }} />
            <div style={{ fontFamily: hand, fontSize: 64, color: C.clay }}>→</div>
            <Img src={staticFile("board/after.png")} style={{ width: 250, height: 403, objectFit: "cover" }} />
          </div>
        </Pin>
        <Pin x={1430} y={250} w={400} rot={-1.2} at={A(10.4)} f={f} color={C.mark}>
          <Label n="iv." t="LEAF, in Preview" />
          {["row_onboarding_mark", "row_recovery", "row_summary_handoff", "row_field_map"].map((n, i) => (
            <div key={n} style={{ fontFamily: mono, fontSize: 20, lineHeight: 1.8, color: C.ink, opacity: fadeIn(f, A(11.0) + i * 6, 8) }}><span style={{ background: C.mark, padding: "0 4px" }}>✓</span> {n}</div>
          ))}
          <div style={{ height: 150 }} />
          <div style={{ position: "absolute", left: 60, bottom: 26, padding: "10px 22px", border: `5px solid #b3261e`, borderRadius: 10, color: "#b3261e", fontFamily: serif, fontWeight: 700, fontSize: 34, letterSpacing: 2, transform: `rotate(-8deg) scale(${interpolate(stamp, [0, 1], [1.6, 1])})`, opacity: stamp * 0.9, textAlign: "center", lineHeight: 1.15 }}>
            12 / 12 PASSED<div style={{ fontSize: 20, letterSpacing: 1, fontWeight: 400 }}>4 scenarios · 3 runs</div>
          </div>
        </Pin>
        <div style={{ position: "absolute", left: 740, top: 790, width: 1090, opacity: fadeIn(f, A(15.4), 20) }}>
          <div style={{ fontFamily: hand, fontSize: 36, color: C.brown, marginBottom: 8 }}>contact sheet · Lens Studio Preview</div>
          <div style={{ display: "flex", gap: 10, background: "#2b241d", padding: "12px 14px" }}>
            {GALLERY.map((g, i) => (
              <Img key={g} src={staticFile(`board/${g}.png`)} style={{ width: 168, height: 168, objectFit: "cover", objectPosition: "50% 40%", opacity: fadeIn(f, A(15.6) + i * 4, 10) }} />
            ))}
          </div>
        </div>
      </AbsoluteFill>
      <Vignette />
    </Paper>
  );
};
