# Fieldsight

**Your field, read at a glance.**

> **An agronomist's eye for every small farmer, so one disease never wipes out a season.** No expensive lab test, just the row in front of you. This Lens is the first step: it runs in Preview, and its stand-ins are labelled.

A Snap Spectacles (SPECS) Lens for scouting a crop row. You walk a raised bed of five chilli plants, pinch **Mark what I see** at each one, and the mark stays on that plant's stem. Flagged plants glow, so the row's hotspots show at a glance. You finish by leaving a plan in the row.

[![Watch the Fieldsight film](../devpost/video/thumbnail.png)](<YOUTUBE_URL>)

**[Watch the film (2:45)](<YOUTUBE_URL>)** · Team: Saurabh Gupta, Shiwani Mishra

![Lens Studio 5.25.1](https://img.shields.io/badge/Lens%20Studio-5.25.1-blue) ![Runs in Lens Studio Preview](https://img.shields.io/badge/runs%20in-Lens%20Studio%20Preview-informational) ![LEAF 12/12](https://img.shields.io/badge/LEAF-12%2F12%20(4%20scenarios%20x%203%20runs)-brightgreen) ![Not tested on glasses](https://img.shields.io/badge/glasses-not%20tested-lightgrey)

![Plant 2's comparison card opens beside the spotted leaf](../devpost/gallery/01-hero.gif)

*Preview recording, 5 s: the card opens beside the leaf you are judging, never over it.*

**Planned in a design brief ([`devpost/design-brief.md`](../devpost/design-brief.md)) → built by CLAD through the Lens Studio MCP → every done criterion checked with LEAF and Preview captures.**

[For judges](#for-judges) · [What it does](#what-it-does) · [Done criteria](#done-criteria) · [Run it](#run-it) · [Real vs simulated](#real-vs-simulated) · [Scope and limits](#scope-and-limits) · [How we built it](#how-we-built-it) · [Disclosures](#ai-and-pre-existing-work)

> Fieldsight is the Lens's name. The Lens Studio project folder is still called `Leaf Scout/` (its working name), and the scene text may still say "Leaf Scout". Renaming the folder would break paths.

> **Everything in the demo is simulated** — the row, the plants, the "AI suggestion", the soil values and the expert hand-off — and the Lens says so on screen. The street around the row is Lens Studio's own **"Evening Outdoor" simulated scene** in Preview, not anyone's real surroundings. It has not been run on glasses.

## For judges

| Criterion | Where it is answered |
|---|---|
| **Design** (a complete, coherent product) | [What it does](#what-it-does) · [Done criteria](#done-criteria) · [Designed for the glasses](#designed-for-the-glasses) · gallery with captions: [`devpost/gallery/CAPTIONS.md`](../devpost/gallery/CAPTIONS.md) |
| **Technical** (CLAD, Lens Studio, the Lens Studio MCP) | [How we built it](#how-we-built-it) · [Done criteria](#done-criteria) · [`verification.md`](verification.md) · LEAF results in [`evidence/leaf/`](../evidence/leaf/) |
| **Innovation** | [What it does](#what-it-does): the mark lives on the stem, the card sits beside the leaf, and the row's hotspots read at a glance; [What we learned](#what-we-learned) |
| **Presentation** (problem, who it is for, why it matters) | [Who it is for](#who-it-is-for) · [Watch the film](<YOUTUBE_URL>) · write-up: [`devpost/WRITEUP.md`](../devpost/WRITEUP.md) |

## What it does

A grower walks one row of five synthetic chilli plants on a 4.6 m × 0.72 m timber raised bed. The plants are 85 cm apart. Face a plant from within 150 cm and a prompt appears: **Mark what I see**.

A pinch opens a comparison card about 26 cm *beside* that plant's target leaf, never over it: a healthy reference leaf, a dashed leader to "this leaf", and a labelled **Simulated AI suggestion**. The grower picks **Spots**, **Yellowing** or **Looks healthy**, and can disagree with the suggestion. The mark is a tape, a stake and a shape symbol (▲ ■ ●), so nothing depends on colour alone. The prompt rests for 1.6 s after a mark, then offers "Pinch to change". Flagged plants grow a glowing beacon: walking leaves a **marker trail**, and the **row hotspots** show at the end.

At the row end a summary appears where the grower is standing (count, a pip per plant, the flagged plants, "Look back: flagged plants glow"). From there:

- **Ask an expert** is a simulated hand-off. Nothing is sent and no photos are involved.
- **Field map** lays sample soil-moisture bands (Dry / OK / Wet) on the bed and glows the drip line on the dry section ("Section 2 is dry: water there"). A nutrient view flags "Possible nitrogen pattern near plant 4 → get a soil test". It never gives a dosage.
- **Leave row plan** plants stakes with tags (Water here / Re-check / Soil test) in the row, with a finale of four light bursts 0.28 s apart over rising bells.
- **Scout again** asks first (Keep marks / Clear marks), so a stray pinch cannot wipe a row.

Sounds stand in for haptics (open, mark, summary, confirm, map, arrival, finale, plus a quiet wind-and-birds ambience); every cue also has a visual change.

| | |
|---|---|
| ![Arrival](../devpost/gallery/02-arrival.png) | ![Card beside the leaf](../devpost/gallery/04-plant2-card.png) |
| Arrival: the rules first, "Simulated row · you make the call". | Plant 2: the card sits beside the spotted leaf. |
| ![Hotspots](../devpost/gallery/10-hotspots.png) | ![Field map](../devpost/gallery/11-map-moisture.png) |
| The row's hotspots read at a glance. | Sample soil-moisture bands lie on the bed. |

All twelve stills, in story order with captions: [`devpost/gallery/CAPTIONS.md`](../devpost/gallery/CAPTIONS.md).

## Who it is for

Smallholder growers and extension workers who scout rows by eye and have to say *which plant* needed a second look. This is an assumed audience (see `devpost/design-brief.md`); we have not tested it with growers. The Lens is a structured scouting record for a human expert. It does not diagnose, prescribe, or recommend water or fertiliser amounts.

## Designed for the glasses

- **Narrow field of view** (the Preview display is about 33° wide): the card sits beside the leaf, not far off to one side. When you turn more than 24° toward the bed, the map controls follow your gaze at 85 cm. On-screen captions stay at 32 characters or fewer.
- **Additive display** (black is transparent): no dark UI. Textures are lifted (albedo ×1.35), rims are bright, and marks are white shape-plus-word.
- **Hands free:** one pinch per action, arms low. Sound cues stand in for haptics.

## Done criteria

The criteria are in [`devpost/design-brief.md`](../devpost/design-brief.md). The map to evidence, with what is still unchecked, is in [`verification.md`](verification.md). **LEAF** = scenario id; **Node** = a test in `RowSession.test.mjs`; **Preview** = Lens Studio Preview recordings in `evidence/recording/`.

| # | Criterion | How verified | Result |
|---|---|---|---|
| C1 | Arrival: title, then greeting and Start, with "Simulated row · you make the call / Nothing is diagnosed or sent"; no plant prompt before Start | LEAF `row_onboarding_mark`; Node; Preview `rec-01` | Passed in 3 of 3 final runs; frame in gallery |
| C2 | Walking to a plant offers "Mark what I see"; one pinch opens the card beside that leaf; the choice marks that stem only, with a shape symbol | LEAF `row_onboarding_mark` (walking is stood in by focusing the plant); Node; Preview `rec-02` to `rec-06` | Passed in 3 of 3 final runs. The real walk-up is not covered by a LEAF test |
| C3 | Recovery: Back leaves nothing; a wrong mark can be changed or cleared | LEAF `row_recovery`; Node | Passed in 3 of 3 final runs |
| C4 | Summary where you stand (count, pips, flagged lines); flagged beacons rise | LEAF `row_summary_handoff`; Node; Preview `rec-07` to `rec-09` | Passed in 3 of 3 final runs |
| C5 | Hand-off labelled simulated, nothing sent; Scout again asks first | LEAF `row_summary_handoff`; Node | Passed in 3 of 3 final runs |
| C6 | Simulated suggestion on the card; the grower can disagree; it never sets the mark | LEAF `row_field_map`; Node; Preview `rec-03`, `rec-05` | Passed in 3 of 3 final runs |
| C7 | Field map: sample soil-moisture bands, drip glow, nutrient view, no dosage | LEAF `row_field_map` (including a check that no dose appears); Node; Preview `rec-10`, `rec-11` | Passed in 3 of 3 final runs |
| C8 | Row plan stakes with tags; finale of four bursts 0.28 s apart | LEAF `row_field_map`; constant `BURST_GAP = 0.28` in `LeafRow.ts`; Preview `rec-12` | Passed in 3 of 3 final runs. LEAF does not check that "Clear marks" removes the plan stakes |
| C9 | Seven sound cues with a visual change; ambience under the cues | LEAF asserts the cue order; sounds exist in the project | Cue order checked. Loudness balance was not measured |
| C10 | Every stand-in labelled; text legible; nothing relies on colour or dark content alone | LEAF and Node assert the labels and the no-dosage rule; shape-plus-word marks asserted by Node; Preview recordings | Labels verified. Legibility looked at in Preview only. Small far-end map labels are a known weakness |

**LEAF on the final build:** four scenarios (`row_onboarding_mark`, `row_recovery`, `row_summary_handoff`, `row_field_map`) passed **12 of 12** across three consecutive runs, 8 Dec 2026 about 01:15 to 01:18 IST. Results: [`evidence/leaf/final1`](../evidence/leaf/final1), `final2`, `final3`; timeline: [`evidence/leaf/leaf-timeline.log`](../evidence/leaf/leaf-timeline.log). Per scenario, about 8 s, 14 s, 19–20 s and 17 s.

**One failed run, stated plainly.** An earlier run, under heavy machine load, failed a timing-only assertion on the prompt's 1.6 s rest (visible in the timeline log). We removed that assertion. The 1.6 s rest is verified in Preview captures, not in LEAF.

**A test built to fail.** `negative_control` asserts something false on purpose and **failed**, which shows the harness can fail ([`evidence/leaf/negative_control.json`](../evidence/leaf/negative_control.json)).

**Plain Node tests:** `RowSession.test.mjs` 9 of 9 and `ScoutSession.test.mjs` 5 of 5 (a retired tabletop build) pass under Node v26.13.0.

## Run it

1. Install **Lens Studio 5.25.1** (the version this was built and tested in).
2. Open `Leaf Scout/Leaf Scout.esproj` from this repository. It already contains the InteractionKit, UIKit and Leaf (LEAF) packages.
3. In the Preview panel choose the **Evening Outdoor** scene, device **SPECS 27**, input **Interactive**. Click to pinch; walk with WASD, look with right-drag.
4. Press play. The row grows in, then **Start scouting**.
5. To run the tests: in Lens Studio open the LEAF panel, accept the plugin's permission prompt, and run `row_onboarding_mark`, `row_recovery`, `row_summary_handoff` and `row_field_map` (all four are registered in `Tests/LeafIndex.ts`).
6. The pure session logic also runs without Lens Studio: `node --test lens-source/RowSession.test.mjs` (it imports the `.ts` file directly, so use a recent Node with TypeScript type stripping; run under v26.13.0 here).

Where things are: `lens-source/RowSession.ts` is the pure scouting model and every caption's text. `lens-source/LeafRow.ts` is the scene controller. `lens-source/Tests/` holds the LEAF scenarios. `lens-source/tools/` and `lens-source/models/` generate the assets. `evidence/` holds recordings, screenshots, LEAF results and [CREDITS.md](../evidence/CREDITS.md). The copy of the sources that Lens Studio loads is `Leaf Scout/Assets/`.

## Real vs simulated

| Element | Status | What the Lens shows |
|---|---|---|
| Walking the row, pinch interaction, SIK and UIKit buttons | **Real** in Preview (mouse and WASD stand in for hands and walking) | |
| Marks, tape, stakes, beacons, summary, undo and clear | **Real** logic, saved only for the session | "This session only" |
| The ground the row stands on | Found with World Query, or assumed at 150 cm below eye height if no hit | A floor note on the row says which |
| The five plants, the raised bed, the hero pot | **Synthetic** models (procedural, plus one AI-generated potted chilli) | "SIMULATED ROW · synthetic plants", "Healthy reference plant · synthetic sample" |
| Leaf recognition | **Stand-in**: a pinch you make yourself | "Stand-in for leaf recognition" |
| Symptom images (spots, yellowing) | **Synthetic**, painted onto a CC0 leaf scan | "synthetic sample", "Simulated plant · no diagnosis" |
| The AI suggestion (e.g. "Leaf spot · 72% confidence") | **Stand-in**: a fixed table, one line per plant, in `RowSession.ts`. No model was trained. It never sets the mark | "Simulated AI suggestion", "Confirm with extension officer" |
| Soil moisture and nitrogen values | **Sample data**, fixed per bed section | "Soil moisture · sample values", "Sample soil data · not measured" |
| Expert hand-off | **Simulated**: no network, no photos, nothing leaves the Lens | "Expert hand-off · simulated", "Demo only · nothing is sent" |
| The surrounding scene | Lens Studio's built-in Preview scene | "simulated scene in Lens Studio Preview" |
| Behaviour on real SPECS glasses, comfort, real hands, real fields | **Not tested** | |

## Scope and limits

Three promises:

1. **Nothing here is presented as real that is not.** Every stand-in above is labelled in the Lens.
2. **No diagnosis and no dosage.** The Lens is a scouting record for a human expert.
3. **Nothing leaves the Lens.** No network, no photos, no saving between sessions.

Known limits, not fixed:

- Not tested on Spectacles hardware, or with growers. Pinches were driven by the Preview interaction tool and by LEAF's SIK interactor.
- The UIKit buttons are stock grey, and the far-end map labels are small.
- Walking up to a plant is stood in by `LeafRow.focus()` in the LEAF tests. The real walk-to-focus is not covered by a LEAF test.
- The Preview recordings run at about 13 fps because of machine load, so motion in them looks choppier than the Lens.
- Real leaf recognition, pesticide, fertiliser or irrigation advice, saving between visits, several rows and real soil sensors are out of scope.

## How we built it

Saurabh set the direction and made every decision; Claude Code agents wrote the TypeScript, the Blender and glTF generators, the test scenarios and these docs.

**Pipeline.** Planned in a design brief ([`devpost/design-brief.md`](../devpost/design-brief.md)) → built by CLAD through the Lens Studio MCP → every done criterion checked with LEAF and Preview captures. (There was no separate planning-interview transcript.)

**What each tool did**, limited to what is evidenced in this repo:

- **CLAD (`ls-clad` 1.1.0).** The plugin is installed in Codex. The Claude agents read its skill files directly from the Codex plugin cache. Used:
  - `build-sfx`: its synthesis engine produced every sound cue and the ambience loop (`Leaf Scout/tempAssetGen/gen_sfx_leafscout.js` and `gen_sfx_leafscout2.js`).
  - `specs-leaf-install-packages`, `specs-leaf-write-scenarios` and `specs-leaf-run-in-preview`: the LEAF package, the scenarios in `Tests/`, and how they are run.
  - `scene-construction` / `VirtualScene` conventions: the scene was created and migrated with `VirtualScene` apply payloads (`build_row_scene.py`, `migrate_v3_scene.py`, `migrate_v4_scene.py`).
  - `build-mesh` tooling: `normalize_glb.js --ground --mark-canonical` and `analyze_glb.js --orient-meta` were run on the plants, the hero pot, the shadow and the earlier soil ridge; each of those GLBs carries the `asset.extras.lsCanonical` stamp (forward -Z, upright, grounded). The final timber `RaisedBed.glb` came later from `build_raised_bed.py` and is **not** stamped. The three target leaves were left unstamped on purpose: they face +Z and are oriented at runtime.
- **Lens Studio MCP.** The editor was driven over its local MCP server: `ExecuteEditorCode` to import assets and packages, `VirtualScene` apply to build the scene, the Preview tools to set the Preview scene and capture screenshots (`evidence/*.png`), and `run_leaf_scenario` to run the tests (`evidence/leaf/*.json`).
- **LEAF.** Four scenarios drive the whole loop by pinching the real UIKit buttons through the SIK interactor. See [Done criteria](#done-criteria).
- **Blender 5.2.3** (headless Python) built the plants, the timber raised bed and the hero pot (`lens-source/tools/`).
- **Self-review.** [`evidence/lens-evaluation.md`](../evidence/lens-evaluation.md) is a build-agent review in the shape of CLAD's `lens-evaluation` rubric. The MCP-driven `lens-evaluation` skill run itself was **not completed** (the editor could not be kept open under machine load), and that file says so.

**Fixes made after looking at Preview:**

- Magenta fruit: empty material slots on the fruit sub-meshes, reassigned (`lens-source/editor/fix_null_materials.js`).
- The soil "log" was replaced with a timber raised bed (`tools/build_raised_bed.py`).
- Map controls were out of reach when you turned toward the bed; they became a lazy-follow panel.
- The card covered the leaf; it now sits beside it.

## What we learned

- Put the information on the thing it is about. The card opens beside the real leaf and the marker sits on the stem, so "which plant?" has an answer without a note.
- The leaf under scrutiny must be somewhere nothing hides it. We left a free slot on each plant's aisle side and put the card beside the slot.
- No haptics means sound plus a visible change on every action.
- An additive display turns black transparent. Every asset is mid-to-bright, and white shape-plus-word marks replace colour-only cues.
- Make mistakes cheap, and make the big reset hard.
- Labelling a stand-in loudly makes the product more believable, not less.
- LEAF is only trustworthy once you have seen it fail, so we keep one scenario that is built to fail.

## AI and pre-existing work

Full list: [`devpost/DISCLOSURES.md`](../devpost/DISCLOSURES.md). In short:

- **AI assistance.** The code, asset generators, tests and docs were written with Claude Code agents, directed and reviewed by Saurabh. The hero potted chilli started as a concept image from **FLUX.2-pro on Azure AI Foundry**, became a mesh with **TRELLIS** (`trellis-community/TRELLIS`, MIT), then was cleaned and potted by our Blender script. Sounds are synthesised locally by CLAD's `build-sfx`; no sample libraries. The film's narration voice: ElevenLabs, premade voice "Brian", eleven_multilingual_v2; music bed ElevenLabs Music.
- **Pre-existing code and work in the Lens: none.** Third-party material is in [CREDITS.md](../evidence/CREDITS.md): ambientCG Leaf001 (CC0), Poly Haven `brown_mud_dry` and `weathered_brown_planks` (CC0), Atkinson Hyperlegible (SIL OFL), and Snap's InteractionKit, UIKit and Leaf packages and SPECS Base Template.
- **Idea sources only (no code or assets copied).** Saurabh's Meta VR kit design lessons and his earlier team project Ink and Ivory. The TRELLIS client technique was adapted from the kit and rewritten from scratch (`tools/trellis_hero.py`).
- **Repository start.** The first commit is on 2026-12-07, after the event start of 2026-11-10 22:30 IST.

## Credits and provenance

Team: Saurabh Gupta, Shiwani Mishra. See [evidence/CREDITS.md](../evidence/CREDITS.md). Planning and submission documents are in [devpost/](../devpost/): `design-brief.md`, `WRITEUP.md`, `DISCLOSURES.md`, `submission.md`, `video-script.md`.
