# v3 (02:45 IST, first-frame look)

- **Look:** Skills Atlas `first-frame` system throughout: grey card ground (#9a9a95), ink type, paper labels (#f3f2ee), chinagraph-yellow marks (#f4d20b), Familjen Grotesk display + Courier Prime screenplay type, feTurbulence grain and vignette. Sluglines ("EXT. FAMILY PLOT — 6:04 AM", "EXT. ROW 3, FAMILY PLOT — DAWN", "EXT. SMALL FARMS — EVERYWHERE", "INT. LENS STUDIO 5.25.1 — THE BUILD"). Preview footage sits in black film frames with "TAKE nn · LENS STUDIO PREVIEW" paper labels.
- **Person:** one consistent farmer in four photoreal FLUX stills (walking his chilli plot; holding a spotted leaf; worried profile; calm at the end), slow push-ins with grain. Pain: farmer2 → farmer1 → farmer3 → stat card over farmer3. Vision and end title: farmer4.
- **Lines:** opening "The first sick plant never looks like an emergency."; close "An agronomist's eye for every small farmer, so one disease never wipes out a season." then "Fieldsight. Your field, read at a glance." No umbrella line.

# v2 recut (02:25 IST, Saurabh's notes): what changed

Film v2 is 2:44.6. v1 is kept as `devpost/video/final_v1.mp4`; the v1 brief and beat table below are kept for reference.
- **Pain, 0:00–0:31.** Opens on "The first sick plant never looks like an emergency." Then the grower walks past plant 2 (dawn1 → dawn2 close-up of spots → new dawn3: blight spread down the row). A quiet journal note: "40% of the world's crops can be lost to pests and disease … and small farms grow about a third of the world's food" (FAO/IPPC 2021; FAO/Lowder et al. 2021). VO: "Pests and diseases take up to forty percent of the world's crops. And most of that food is grown on small farms… like mine." Then ~1.6 s of ambience only.
- **Mission, 0:27–0:41**, a journal page: "An agronomist's eye for every small farmer… so one disease never wipes out a season, without expensive lab tests. This Lens is our first real step."
- **Turn:** "What if I could see it on day one… right where it grows?" over the arrival clip and the title.
- **Chapters trimmed**: rec-05 and rec-08 dropped; Walk/Mark/Map/Plan kept, with shorter lines.
- **Vision, 1:56–2:13**: a new wide illustration of many small farms at sunrise (dawn4), slow push: "Now picture every row… everywhere." / "The first sick plant, found on day one… not day ten." / closing on the mission line, on screen and in voice: "An agronomist's eye for every small farmer, so one disease never wipes out a season." Then the title card: "Fieldsight. Your field, read at a glance."
- **Process montage, 2:19–2:40**: one pinned build-journal board (same paper, Caveat + Lora, ink/clay/sage, grain and vignette). Cards arrive with eased motion: i. the design brief (typeset quote), ii. the MCP VirtualScene apply line, iii. the bed before → after (v4-02 soil log → after-03 raised bed), iv. LEAF scenario ticks with a "12 / 12 PASSED · 4 scenarios · 3 runs" stamp, and a contact strip of six gallery stills.
- **Voice:** ElevenLabs eleven_v3 (Brian) with emotion tags and pauses, one take plus one mission take, both level-matched (`devpost/video/v3/`).

# Fieldsight demo film: story brief, beats, shot list, VO

Film: `devpost/video/final.mp4` (1920×1080, 30 fps, ~2:17). Format: **field-journal documentary**. Built in Remotion
(`devpost/video/remotion/`), rendered and mixed on an Azure burst VM. Timing source of truth:
`devpost/video/remotion/scripts/gen_timeline.py` → `src/timeline.json` (picture and sound both read it).
The earlier per-line Foundry VO draft (`devpost/video/vo-lines.json`, `vo/`, `cut.sh`, `mix_vo.py`) is superseded.

## Story brief (story-first-demo-film, six questions)

1. **Whose moment?** A smallholder grower at six in the morning, at the head of row three, holding yesterday's
   note that just says "some yellowing". First person, quiet, a little weary but hopeful.
2. **Why do today's options fail them?** Scouting lives on paper and in memory: the note doesn't say which plant
   or which leaf, so the cool hour of the day goes on finding the problem again.
3. **The one insight:** the row can remember for you, right where it grows. Information belongs on the thing it is
   about: the mark stays on that stem, the map lies on the bed, the plan stands in the row.
4. **What makes it real?** The Lens itself running in Lens Studio Preview (13 clips from Lens Studio's own Preview
   recorder, untouched apart from slowing and holding), its own sounds, real LEAF logs (4 scenarios, 12/12 passed in
   3 consecutive runs), real source files for the process cards.
5. **The one strong example, start to finish:** one walk down one row: Walk (pinch, card beside the leaf, the
   suggestion that leaves the call to the grower) → Mark (Spots ▲ on plant 2, Yellowing ■ on plant 4, look back at
   the hotspots) → Map (summary, glow, dry section 2, possible nitrogen pattern → soil test) → Plan (leave the row
   with stakes: Water here / Re-check / Soil test).
6. **How does the person end?** Back at dawn: "Tomorrow at six, I won't be hunting for yesterday's note. The row will
   tell me where to start." Then the name and the line.

**Choices.** Hook: lived moment, first person, illustrated dawn (no real footage exists, so two FLUX gouache
illustrations, disclosed). Register: warm, gentle, hopeful. Voice: ElevenLabs "Brian" (premade), warm and
unhurried, one continuous take (speed 0.9) split per line. Narration share: about 70 %; the Lens's own SFX
(arrival, leaf open, mark, summary, map, finale) sit under it. Tech in story: only in the closing CLAD montage
(A12), which is design process, not a feature list. Music: ElevenLabs-generated light folk-guitar bed, ducked under VO.
Truth rules: no claim of real diagnosis, trained model, real sensors or dosages. The UI's own "Simulated AI
suggestion" / "sample values" labels stay visible; disclosures go in `devpost/video/upload.md`.

## Beats, shots and VO (times in seconds)

| Time | Beat | Picture | VO (first person) |
|---|---|---|---|
| 0.0–8.6 | Moment | `dawn1.png` (FLUX), slow push; paper note "Row 3 · 6:04 am"; field ambience | "Six in the morning. Row three." / "Five plants, and yesterday's note just says: some yellowing." |
| 8.6–16.0 | Failure | `dawn2.png` (hand, note, yellow leaf); note "'some yellowing' … which plant?" | "Which plant? Which leaf? By the time I find it again, the cool part of the day is gone." |
| 16.0–26.0 | Insight + title | rec-01 arrival in a taped journal frame; title **Fieldsight / Your field, read at a glance.** writes in on the journal page | "What if the row could remember for me, right where it grows?" |
| 26.0–30.6 | I · Walk | rec-02 plant-1 prompt; note "Pinch a plant: a card opens beside the leaf" | "I walk the row. I pinch a plant, and a card opens beside the leaf." |
| 30.6–41.0 | Walk | rec-03 plant-2 card (Simulated AI suggestion · Leaf spot · 72 %) | "Plant two. A suggestion: leaf spot, maybe. It shows how sure it is, and it leaves the call to me." |
| 41.0–46.2 | II · Mark | rec-04 Spots pop + beacon | "So I mark what I see. Spots get a triangle, and a stake on the stem." |
| 46.2–55.9 | Mark | rec-05 plant-4 card, rec-06 Yellowing mark | "Plant four: yellowing gets a square. Shape and word, never colour alone." |
| 55.9–61.9 | Mark | rec-07 trail look-back (hotspots) | "When I look back, the row shows me where the trouble is." |
| 61.9–72.7 | III · Map | rec-08 row summary, rec-09 flagged plants glow | "At the end of the row, a short summary. The plants I flagged are glowing." |
| 72.7–88.5 | Map | rec-10 water map (Section 2 dry, drip glow), rec-11 nutrient view | "Then the bed itself becomes the map. Section two is dry, so that's where the water goes." / "A possible nitrogen pattern near plant four? That's a question for a soil test, not a guess." |
| 88.5–103.7 | IV · Plan | rec-12 Leave row plan → finale, rec-13 plan stakes in the row | "I leave with a plan, and the plan stays in the row. Water here. Re-check there. A soil test by plant four." |
| 103.7–114.7 | Payoff | back to `dawn1.png`, note "Tomorrow, 6:00 → start at plant 4", fade to end title | "Tomorrow at six, I won't be hunting for yesterday's note. The row will tell me where to start." / "Fieldsight. Your field, read at a glance." |
| 114.7–131.5 | Built with CLAD | 4 designed index cards from real files: design brief → MCP/VirtualScene payload (`migrate_v4_scene.py`) → tools (`build_raised_bed.py`) → LEAF log (4 PASSED lines; "4 scenarios × 3 consecutive runs = 12/12 passed") | "We built it with Lens Studio's AI tools: a design brief, a scene built through M C P, and tests that walk the row for us." / "Twelve of twelve checks, three runs in a row." |
| 131.5–137.5 | Credits | Fieldsight · Saurabh Gupta & Shiwani Mishra · built as "Leaf Scout" for Snap Spectacles · Lens Studio 5.25.1 | (music tail) |

Chapter rail on every Lens shot: **Walk · Mark · Map · Plan**, current chapter circled by hand.

## Audit (what is real, staged, slowed, AI)

- Real: all Lens footage (Lens Studio Preview recorder, Lens-only, no screen or region capture), the Lens's SFX, LEAF
  log lines, code/brief excerpts (trimmed).
- Slowed / held: Lens clips play at 0.62–0.9× and hold their last frame to fit the narration (source is ~13 fps).
- Staged / AI: the two dawn illustrations (FLUX.2-pro on Azure Foundry), the narration voice (ElevenLabs), the music
  bed (ElevenLabs Music). The scene is simulated; plants synthetic; AI suggestion simulated; soil data sample.
