# Leaf Scout: demo film script (story brief + 150-second shot list)

**DRAFT — awaiting Saurabh's review.** Written with the `story-first-demo-film` skill. No recording exists yet; nothing has been recorded, uploaded or published. Quoted on-screen text matches `lens-source/RowSession.ts`, `LeafRow.ts` and the scene builders. Items marked **[capture]** need the lead to record or confirm on the final build.

## Story brief

**Project in one line:** a SPECS Lens (run in Lens Studio Preview) where a grower walks a synthetic five-plant chilli row, marks what they see on each stem, sees the flagged plants glow, and leaves a row plan standing in the row. Recognition, AI suggestion, soil values and the expert hand-off are labelled stand-ins.

### The six answers

1. **Whose moment?** A grower at the end of a row at dusk, about to tell an expert where the trouble is. The voice is first person, quiet and practical. No person is on screen (we have no real-world footage).
2. **Why do today's options fail them?** A note says "some yellowing, middle of the row". It never says *which plant*. A photo loses its place in the row. An app that announces a diagnosis asks you to trust it.
3. **The one insight.** Don't write it down. **Mark it where it is.** The row itself remembers, and looking back down it shows where to go.
4. **What makes it real?** The real session in the Lens Studio Preview, the Lens's own sounds (the mark knock, the finale bells, wind and birds), and tests that drive every pinch. We have **no sourced statistic**, so the film uses none. If Saurabh wants one, source it first and put it in the description, not the voice.
5. **The one strong example, start to finish.** Row 3: five plants, two flagged, the hotspots, a dry section on the bed, a plan left in the row.
6. **How does the person end?** Two plants to re-check, one bed to water, one soil test, standing right where they are. Closing line: "Leaf Scout. Mark it where it is."

### Choices (one reason each)

- **Hook shape:** the finished state first. A 7-second cold open of the glowing row (the hero frame), then the lived moment. The glow is the signature, so it must be on screen inside 30 s; the marker trail begins to grow at about 0:29.
- **Register and music:** warm, quiet and practical. **No music bed.** The Lens's own ambience (wind and birds) and cues carry the film, and the finale's four rising bells are the "aha".
- **Voice:** calm, unhurried, mid-to-low pitch. Gender and the choice of recorded voice or TTS (Azure Foundry `gpt-4o-mini-tts`) are Saurabh's call; an AI voice is disclosed in the upload text, never in the film. Delivery: slower, with real pauses before the reveals.
- **Narration share:** low. About 215 spoken words in 150 s. Silence over the look-back reveal and the finale.
- **Tech in the story?** One 12-second beat (S8) names CLAD, the Lens Studio MCP and LEAF, because the Technical criterion asks for it and the film should show the design process. It stays outside the grower's story.
- **Nearest reference:** Aevy TV's short (first-person moment, one reframing insight, ends on the person's choice) and the Maga demo (real use carries the middle, end on the human).
- **Real-world footage needed:** none. Every shot is a Lens Studio Preview window recording. Where a title is needed it is a caption over a Preview frame, not a slide.
- **Length:** 150 s (2:30), under the 3:00 limit.

### How the film is captured (applies to every shot)

- Record **only the Lens Studio window**, with ScreenCaptureKit's `SCContentFilter(desktopIndependentWindow:)`, or Lens Studio's own preview capture. Never `screencapture -v`, region capture or full-screen capture (a region capture once leaked private windows). Check every frame for foreign content before keeping a file. Mouse and keyboard stand in for hands and walking (right-drag to look, WASD to walk, click to pinch).
- Record in takes, then cut to this order: **Take A** one full run in plant order 1 to 5 (S2 to S7 and S9 to S11, ending with Leave row plan) with a calm walk; the cut reorders S4 and S5 as listed. Make the plant 3 mistake deliberately. **Take B** the hero look-back (marks done, summary open, beacons tall) for S1. **Take C** LEAF running in the LEAF panel, window only (S8). Keep each take as a raw file so the cut can be redone.
- The Preview panel may be portrait. **[capture]** Check the aspect ratio. If it is portrait, set the video canvas to 16:9 with the Preview centred and captions in the side margins; do not crop the Lens.
- Scene: Lens Studio's "Evening Outdoor" Preview scene. Say "simulated scene in Lens Studio Preview" in the caption at S2 and S11.

## Shot list (150 s)

Voiceover lines are in quotes. "Caption" means a text line under the frame. On-screen text in **bold** is the Lens's own UI and must match the strings in the code.

| # | Time | Picture (Lens Studio Preview recording) | Voiceover | Sound |
|---|---|---|---|---|
| S1 | 0:00–0:07 | **Hero frame.** Dusk, the row seen from the head, looking back down it after scouting: ▲ and ■ tapes on plants 2 and 4, tall glowing beacons rising from those two plants, the others healthy ●. Slow push-in. Take B. | "Row three. Five plants. Two of them need me back." | Ambience only (wind and birds), then the `summary` chime as the beacons rise |
| S2 | 0:07–0:17 | **Arrival** (Take A start). The soil bed and plants grow in with a settle, a ring of light sweeps down the row. The intro card shows **Leaf Scout**; after a beat, **Walk the row. At each plant, pinch Mark what I see.** and **Start scouting**. Visible: **SIMULATED ROW · synthetic plants**, **Simulated row · you make the call / Nothing is diagnosed or sent**. Caption: "Simulated scene in Lens Studio Preview". | "'Some yellowing, middle of the row.' That's all a note ever says. Today I leave it on the plant." | `arrival` riser and two bells |
| S3 | 0:17–0:31 | Press **Start scouting**, walk to plant 2. Prompt: **Plant 2 / Stand-in for leaf recognition** with **Mark what I see**. Pinch: the card opens beside the plant's own leaf (never over it) with a dashed leader to **this leaf / synthetic sample**, **Healthy reference (synthetic)**, then the block **Simulated AI suggestion**, **Leaf spot · 72% confidence**, **Confirm with extension officer**; **Simulated plant · no diagnosis**. Hold on the card and the leader. | "Walk up, pinch. The card opens beside the leaf I'm checking, never over it. A healthy leaf to compare. The suggestion is simulated, and it says so. The call is mine." | `open` cue |
| S4 | 0:31–0:46 | Pinch **▲ Spots**. The tape, stake and **▲ Spots** pop on plant 2; a beacon grows (the first of the trail, by about 0:35). Cut ahead to plant 4: the card shows **Interveinal yellowing · 66% confidence**; pinch **■ Yellowing**. **■ Yellowing** appears and a second beacon grows. | "Spots: a triangle, a tape, a stake on that stem. Yellowing: a square. Shape and word, never colour alone. And the plants I flag start to glow." | `mark` knock on each mark |
| S5 | 0:46–0:58 | Cut-ins from the same walk: plant 1 **● Looks healthy**; at plant 3 a **▲ Spots** mark made by mistake, then back at that plant the prompt reads **Plant 3 · ▲ Spots / Pinch to change**; open the card (**Clear mark** is visible) and choose **● Looks healthy**, the ▲ tape is replaced. Then plant 5 **● Looks healthy**. Speed up the walking only. | "Marked the wrong plant? Pinch again. Change it, or clear it. Nothing is lost." | `open`, `mark` on each change |
| S6 | 0:58–1:12 | Walk to the ring marked **End of Row 3** (or press **Review row**). The summary opens where the grower stands: **Row 3 · scouting record**, **5 of 5 checked · 2 flagged**, the five pips (● ▲ ● ■ ●), **Plant 2 · ▲ Spots / Plant 4 · ■ Yellowing**, **Look back: flagged plants glow**. Turn around: the two beacons rise tall along the row. | "At the row end the summary opens where I'm standing. Five checked, two flagged. And when I look back, I can see exactly where to go." (then 2 s of silence over the beacons) | `summary` chime |
| S7 | 1:12–1:24 | Press **Ask an expert**. **Expert hand-off · simulated**, **To: crop advisor (demo contact) / Row 3 · 2 plants flagged / • Plant 2 · Spots / • Plant 4 · Yellowing / Your marks only · no photos**, **Demo only · nothing is sent**. Hold on the panel, then press **Back** to the summary (do **not** press **Send (simulated)** here, because that fires the finale, which the film saves for S11). | "I can hand this to an expert. It's a simulation: nothing is sent, no photos leave." | Ambience only |
| S8 | 1:24–1:36 | **How it was built** (Take C). The LEAF panel in Lens Studio running a scenario while the Preview shows the Lens being pinched by itself; then the failed negative-control result next to a passing one. Captions: "Built with Claude through the Lens Studio MCP and CLAD" and "LEAF drives every pinch". **[capture]** The LEAF run on the final build; use only results that passed on that build. | "Every pinch you've seen was also driven by LEAF tests, built with CLAD through the Lens Studio MCP. One test is built to fail, to prove the rest mean something." | Lens cues from the test run |
| S9 | 1:36–1:58 | From the summary press **Field map**. **Water map · sample values**; the bed shows bands, section 2 **Dry · 15%** with the drip line glowing, **Soil moisture · sample values / Section 2 is dry: water there**; the note **Sample soil data · not measured**. Press **Nutrients**: **Nutrient map · sample values**, **Possible nitrogen pattern / near plant 4 → get a soil test**, and the label **Low N pattern? / Get a soil test** on the bed. | "Then the bed itself. Sample values, labelled sample: section two is dry, and the drip line glows where to water. Near plant four, a pattern that says get a soil test. Never an amount." | `map` whoosh on each view |
| S10 | 1:58–2:12 | Hover **Leave row plan** and hold, then (at 2:12) press it. The cursor is clearly on the button before the press. | "So I leave the plan in the row." | Ambience only |
| S11 | 2:12–2:30 | **Finale and final frame.** Press **Leave row plan**: four bursts 0.28 s apart over the stakes (and the flagged plants), rising bells; the stakes with tags stand in the row: **Water here / Re-check** on plant 2's stake, **Re-check / Soil test** on plant 4's, tags and the **▲ Spots · re-check**, **■ Yellowing · re-check** marks; the finish card **Row 3 scouted / Row 3 plan · this session / • Water section 2 / • Re-check plants 2, 4 / • Soil test near plant 4**. Hold the final frame about 8 s with the plan and the beacons. Caption: "Leaf Scout" and "All plants, suggestions and values are simulated · simulated scene in Lens Studio Preview". | [silence for the four bells, about 1.2 s] "Water here. Re-check. Soil test. Right where they are." then, last: "Leaf Scout. Mark it where it is." | `finale`: four bells 0.28 s apart, sparkle; ambience under |

**Word count:** about 215 spoken words. Check the read against the timings once a voice exists.

## Where the honesty shows (without a disclaimer card)

The Lens's own labels do this on screen: **SIMULATED ROW · synthetic plants**, **Stand-in for leaf recognition**, **Simulated AI suggestion**, **Confirm with extension officer**, **Expert hand-off · simulated**, **Demo only · nothing is sent**, **sample values**, **Sample soil data · not measured**. The voice names the stand-ins in plain words (S3, S7, S9). The skill's rule is no fine print in the film; production disclosures (AI voice, speed-ups, joined takes) go in the upload text and the audit below, never on screen.

## Stranger test (to run after the cut)

- Does the viewer feel the problem ("which plant?") and see the row within about 10 s? **[to check]**
- Is there one line to repeat? Intended: "Mark it where it is."
- Is one example (Row 3) seen through to its payoff, the plan left in the row? Yes by design.
- Is the glow visible inside 30 s? Yes: S1 at 0:00, the first beacon grows by about 0:35. **If the trail must appear by 0:30, shorten S2 or S3.**
- **Not yet listened to or watched by anyone.**

## Audit of what is real, staged, sped up, AI

For the upload description and `AUDIT.md`. **[update after the cut]**

- **Real:** a Lens Studio 5.25.1 Preview recording of the Lens running; the Lens's own sounds; LEAF results from the run shown in S8.
- **Stand-ins (all labelled in the Lens):** leaf recognition, AI suggestion, soil values, expert hand-off, the plants and symptom images, the surroundings.
- **Staged:** mouse and keyboard stand in for hands and walking; the wrong-plant mark in S5 is deliberate.
- **Sped up or trimmed:** walking between plants in S4 and S5 may be sped up; the takes are cut and joined in the order above.
- **AI:** the narration voice if TTS is used; the hero potted chilli (FLUX.2-pro concept, TRELLIS mesh); the code and docs written with Claude.
- **Sources for numbers:** none used.

## Open questions for Saurabh

1. Voice: your own recording, or TTS? Gender and tone.
2. Is the S8 how-built beat wanted inside the 150 s, or only in the description?
3. Is a sourced statistic wanted in the opening? If so, what source (none is saved).
