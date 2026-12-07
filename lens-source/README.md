# Leaf Scout: walk a crop row, mark what you see, leave a plan in the row

DRAFT — awaiting Saurabh's review. A Snap Spectacles (SPECS) Lens built in Lens Studio 5.25.1 for the Learn AR with SPECS hackathon. It runs in the Lens Studio Preview; it has not been run on glasses.

> Everything in the demo is simulated: the row, the plants, the "AI suggestion", the soil values and the expert hand-off. The Lens says so on screen. The scene around the row is Lens Studio's own **"simulated scene in Lens Studio Preview"** (Evening Outdoor), not the user's real surroundings.

## What it does

A grower walks one row of five synthetic chilli plants in their own space. At each plant they pinch **Mark what I see**. A comparison card opens *beside* that plant's real target leaf (never over it): a healthy reference leaf, a dashed leader to "this leaf", and a labelled **Simulated AI suggestion**. The grower picks **Spots**, **Yellowing** or **Looks healthy**, and can disagree with the suggestion. The mark is a coloured tape, a stake and a shape symbol (▲ ■ ●, so nothing depends on colour alone) on that plant's stem. Flagged plants grow a glowing beacon: walking the row leaves a **marker trail**, and at the end the **row hotspots** show at a glance.

At the row end a summary appears where the grower is standing (count, a pip per plant, the flagged plants, "Look back: flagged plants glow"). From there:

- **Ask an expert** is a simulated hand-off. Nothing is sent and no photos are involved.
- **Field map** lays sample soil-moisture bands (Dry / OK / Wet) on the bed and glows the drip line on the dry section ("Section 2 is dry: water there"). A nutrient view flags "Possible nitrogen pattern near plant 4 → get a soil test". It never gives a dosage.
- **Leave row plan** plants stakes with tags (Water here / Re-check / Soil test) in the row, with a finale of four light bursts 0.28 s apart over rising bells.
- **Scout again** asks first (Keep marks / Clear marks), so a stray pinch cannot wipe a row.

Sounds stand in for haptics (open, mark, summary, confirm, map, arrival, finale, plus a quiet wind-and-birds ambience); every cue also has a visual change.

## Who it is for

Smallholder growers and extension workers who scout rows by eye and have to say *which plant* needed a second look. This is an assumed audience (see `devpost/design-brief.md`); we have not tested it with growers. The Lens is a structured scouting record for a human expert. It does not diagnose, prescribe, or recommend water or fertiliser amounts.

## Set up and run

1. Install **Lens Studio 5.25.1** (the version this was built and tested in).
2. Open `Leaf Scout/Leaf Scout.esproj` from this repository. The project already contains the InteractionKit, UIKit and Leaf (LEAF) packages.
3. In the Preview panel choose the **Evening Outdoor** scene, device **SPECS 27**, input **Interactive**. Click to pinch; walk with WASD, look with right-drag.
4. Press play. The row grows in, then **Start scouting**.
5. To run the tests: in Lens Studio open the LEAF panel, accept the plugin's permission prompt, and run the scenarios `row_onboarding_mark`, `row_recovery`, `row_summary_handoff` and `row_field_map` (all four are registered in `Tests/LeafIndex.ts`).
6. The pure session logic also runs without Lens Studio: `node --test lens-source/RowSession.test.mjs` (it imports the `.ts` file directly, so use a recent Node with TypeScript type stripping; run under v26.13.0 here).

Where things are: `lens-source/RowSession.ts` is the pure scouting model and every caption's text. `lens-source/LeafRow.ts` is the scene controller. `lens-source/Tests/` holds the LEAF scenarios. `lens-source/tools/` and `lens-source/models/` generate the assets. `evidence/` holds screenshots, LEAF replies and [CREDITS.md](../evidence/CREDITS.md). [verification.md](verification.md) maps each done criterion to its evidence. The copy of the sources that Lens Studio loads is `Leaf Scout/Assets/`.

## Real and simulated

| Element | Status | What the Lens shows |
|---|---|---|
| Walking the row, pinch interaction, SIK and UI Kit buttons | **Real** in Preview (mouse and WASD stand in for hands and walking) | |
| Marks, tape, stakes, beacons, summary, undo and clear | **Real** logic, saved only for the session | "This session only" |
| The ground the row stands on | Found with World Query, or assumed at 150 cm below eye height if no hit | A floor note on the row says which |
| The five plants, the soil bed, the hero pot | **Synthetic** models (procedural, plus one AI-generated potted chilli) | "SIMULATED ROW · synthetic plants", "Healthy reference plant · synthetic sample" |
| Leaf recognition | **Stand-in**: a pinch you make yourself | "Stand-in for leaf recognition" |
| Symptom images (spots, yellowing) | **Synthetic**, painted onto a CC0 leaf scan | "synthetic sample", "Simulated plant · no diagnosis" |
| The AI suggestion (e.g. "Leaf spot · 72% confidence") | **Stand-in**: a fixed table, one line per plant, in `RowSession.ts`. It never sets the mark | "Simulated AI suggestion", "Confirm with extension officer" |
| Soil moisture and nitrogen values | **Sample data**, fixed per bed section | "Soil moisture · sample values", "Sample soil data · not measured" |
| Expert hand-off | **Simulated**: no network, no photos, nothing leaves the Lens | "Expert hand-off · simulated", "Demo only · nothing is sent" |
| The surrounding scene | Lens Studio's built-in Preview scene | "simulated scene in Lens Studio Preview" |
| Behaviour on real SPECS glasses, comfort, real hands, real fields | **Not tested** | |

## How we built it with CLAD, the Lens Studio MCP and LEAF

Saurabh set the direction; agents built it. Claude (Claude Code) agents wrote the TypeScript, the Blender and glTF generators, the test scenarios and these docs. What each tool did, limited to what is evidenced in this repo:

- **CLAD (`ls-clad` 1.1.0).** The plugin is installed in Codex. The Claude agents read its skill files directly from the Codex plugin cache. Used:
  - `build-sfx`: its synthesis engine produced every sound cue and the ambience loop (`Leaf Scout/tempAssetGen/gen_sfx_leafscout.js` and `gen_sfx_leafscout2.js`).
  - `specs-leaf-install-packages`, `specs-leaf-write-scenarios` and `specs-leaf-run-in-preview`: the LEAF package, the scenarios in `Tests/`, and how they are run.
  - `scene-construction` / `VirtualScene` conventions: the scene was created and migrated with `VirtualScene` apply payloads (`build_row_scene.py`, `migrate_v3_scene.py`, `migrate_v4_scene.py`).
  - `build-mesh` tooling: `normalize_glb.js --ground --mark-canonical` and `analyze_glb.js --orient-meta` were run on ChilliPlants, HeroChilli, SoilRow and RowShadow; each GLB carries the `asset.extras.lsCanonical` stamp (forward -Z, upright, grounded). The three target leaves were left unstamped on purpose: they face +Z and are oriented at runtime.
  - `lens-evaluation`: run on the final build; findings and fixes are in `evidence/lens-evaluation.md`.
- **Lens Studio MCP.** The editor was driven over JSON-RPC on its local MCP server: `ExecuteEditorCode` to import assets and packages, `VirtualScene` apply to build the scene, `PreviewPanelTool` to set the Preview scene and capture screenshots (`evidence/*.png`), and `run_leaf_scenario` to run the tests (`evidence/leaf/*.json`).
- **LEAF.** Four scenarios drive the whole loop by pinching the real UI Kit buttons through the SIK interactor: `row_onboarding_mark`, `row_recovery`, `row_summary_handoff`, `row_field_map`. A fifth, `negative_control`, asserts something false on purpose and **failed**, which shows the harness can fail (`evidence/leaf/negative_control.json`). Walking up to a plant is stood in by `LeafRow.focus()` in the tests; the real walk-to-focus is checked by hand in Preview. See [verification.md](verification.md) for the current pass/pending status, including which results predate the final build.
- **Plain checks.** `RowSession.test.mjs` (9 tests) covers the session model without the editor.

## Stand-ins (all labelled in the Lens)

1. Leaf recognition → "Mark what I see" pinch.
2. AI suggestion → fixed table, shown as "Simulated AI suggestion".
3. Soil moisture and nutrient map → fixed sample values.
4. Expert hand-off → simulated, nothing sent.
5. The plants and symptom images → synthetic.
6. The "real" room → Lens Studio's Evening Outdoor Preview scene.

## AI and pre-existing work

- **AI assistance.** The code, the asset generators, the tests and the docs were written with Claude (Claude Code) agents, directed and reviewed by Saurabh. The hero potted chilli started as a concept image from **FLUX.2-pro on Azure AI Foundry**, turned into a mesh by **TRELLIS** (`trellis-community/TRELLIS` Hugging Face Space, MIT), then cleaned and potted by our Blender script. Everything else is procedural or generated from CC0 scans. Sounds are synthesised locally by CLAD's `build-sfx`; no sample libraries.
- **Pre-existing code and work in the Lens: none.** Third-party material is listed in [CREDITS.md](../evidence/CREDITS.md): ambientCG Leaf001 (CC0), Poly Haven `brown_mud_dry` (CC0), Atkinson Hyperlegible (SIL OFL), and Snap's InteractionKit, UIKit and Leaf packages and SPECS Base Template.
- **Idea sources only (no code or assets copied).** Saurabh's Meta VR kit design lessons (one clear verb, the real space as the stage, choreographed arrival, reward finale) and his earlier team project Ink and Ivory (leaving a visible trace of a person's work in a space). The TRELLIS client technique was adapted from the kit's `freegen` script and rewritten from scratch (`tools/trellis_hero.py`).
- **Repository start.** The repo's first commit is on 2026-12-07 (after the event start of 2026-11-10 22:30 IST).

## What we learned

- Put the information on the thing it is about. The card opens beside the real leaf and the marker sits on the stem, so "which plant?" has an answer without a note.
- The leaf under scrutiny must be somewhere nothing hides it. We left a free slot on each plant's aisle side and put the card beside the slot, never over it.
- No haptics means sound plus a visible change on every action. We pitched each cue to its action and kept the ambience far below them.
- An additive display turns black transparent. Every asset is mid-to-bright, and white shape-plus-word marks replace colour-only cues.
- Make mistakes cheap, and make the big reset hard: Back leaves nothing, a mark can be changed or cleared, "Scout again" asks first.
- Labelling a stand-in loudly makes the product more believable, not less.
- LEAF is only trustworthy once you have seen it fail: we keep one scenario that is built to fail.

## Credits and provenance

See [evidence/CREDITS.md](../evidence/CREDITS.md). Planning documents are in [devpost/](../devpost/): `design-brief.md`, `submission.md`, `video-script.md`.
