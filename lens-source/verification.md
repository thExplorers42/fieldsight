# Fieldsight verification and criterion map

Fieldsight is the Lens's name; the Lens Studio project folder is still `Leaf Scout/`. Updated 8 Dec 2026 after the final build, from files on disk. It claims only evidence that exists, and anything without a file is marked **not verified**.

## 1. What has actually been run

| Check | Result | Evidence |
|---|---|---|
| LEAF, four scenarios (`row_onboarding_mark`, `row_recovery`, `row_summary_handoff`, `row_field_map`) on the final build, three consecutive runs, 8 Dec about 01:15 to 01:18 IST | **12 of 12 passed** (each reply `"status":"succeeded","target":"preview"`) | `evidence/leaf/final1/`, `final2/`, `final3/` (one JSON per scenario) and `evidence/leaf/leaf-timeline.log` |
| Per-scenario duration on the final runs | about 8 s (`row_onboarding_mark`), 14 s (`row_recovery`), 19–20 s (`row_summary_handoff`), 17–18 s (`row_field_map`) | `evidence/leaf/leaf-timeline.log` |
| LEAF `negative_control` (an expectation that is false on purpose) | **failed, as designed**: shows the harness can fail | `evidence/leaf/negative_control.json`; source kept as `Tests/NegativeControl.reference.ts.txt` |
| `node --test lens-source/RowSession.test.mjs lens-source/ScoutSession.test.mjs` (Node v26.13.0, run again while writing this file) | **14 of 14 passed**: `RowSession` 9 of 9, `ScoutSession` 5 of 5 (the retired tabletop build) | Command output only; re-run to reproduce |
| Lens Studio Preview recordings of the raised-bed flow (Lens Studio's own recorder, window only) | 13 clips, `rec-01` to `rec-13` | `evidence/recording/` |
| Build-agent self-review in the shape of CLAD's `lens-evaluation` rubric | written; the MCP-driven `lens-evaluation` skill run was **not completed** (Lens Studio could not be kept open under machine load) | `evidence/lens-evaluation.md` |

**One failed run.** The timeline log shows `row_onboarding_mark` failing once (01:05:54, `Expected: "false" - Received: "true"`) during an earlier pass, under extreme machine load (load average 50 to 80). The build lead identified the failing assertion as timing-only: the prompt's 1.6 s rest after a mark. We removed that assertion (the scenario still checks that the prompt returns with "Pinch to change" after a 1.8 s wait). The 1.6 s rest (`QUIET_SECONDS = 1.6` in `LeafRow.ts`) is verified in Preview captures, not in LEAF. The three final runs came after that change.

**Superseded results.** The older replies at `evidence/leaf/row_*.json` (22:xx on 7 Dec) predate the final build and are kept only as history. `row_recheck` belonged to a retired scenario and has been removed. The tabletop base build's `compare_samples` and `mark_samples` passed on 7 Dec (`evidence/leaf-compare.json`, `evidence/leaf-mark.json`) and were retired with the tabletop station.

The `.json` files are `run_leaf_scenario` replies from the Lens Studio MCP. They record the status only, not the per-step Logger output.

## 2. Criterion map (the done criteria in `devpost/design-brief.md`)

Legend: LEAF = scenario id; NODE = `RowSession.test.mjs` test; REC = clip in `evidence/recording/`; gallery = a still in `devpost/gallery/`.

| # | Criterion | How verified | Status |
|---|---|---|---|
| C1 | Arrival and onboarding: title first, then greeting and Start; "Simulated row · you make the call / Nothing is diagnosed or sent"; no plant prompt before Start | LEAF `row_onboarding_mark` (Intro panel, the two simulation lines, no prompt before Start, Start reveals the row). NODE "starts in onboarding and only Start enters the row". REC `rec-01`; gallery `02-arrival.png` | LEAF passed 3 of 3. The grow-in and light-ring sweep timing was not independently measured |
| C2 | Walking to a plant offers "Mark what I see" with "Stand-in for leaf recognition"; one pinch opens the card beside (never over) that leaf; a choice marks that stem only with a shape symbol | LEAF `row_onboarding_mark` (prompt text, card, halo, leader, title "Plant 2 · compare to reference", mark on plant 2 only, cue order `open,mark`, "Pinch to change" returns). NODE "one pinch per plant leaves a mark; Back leaves nothing". REC `rec-02` to `rec-06`; gallery `03` to `07` | LEAF passed 3 of 3. Walk-to-focus is stood in by `LeafRow.focus()` in LEAF; the real WASD walk-up is not covered by a LEAF test |
| C3 | Recovery: Back leaves nothing; a wrong mark can be changed or cleared | LEAF `row_recovery`. NODE "a wrong mark can be changed or cleared" | LEAF passed 3 of 3 |
| C4 | Summary where you stand: count, pips, flagged lines in row order, "Look back: flagged plants glow"; flagged beacons rise | LEAF `row_summary_handoff` (count text, pips, flagged lines, beacons on plants 2 and 4 only, `summary` cue). NODE "summary counts, lists flags in row order…". REC `rec-07` to `rec-09`; gallery `08` to `10` | LEAF passed 3 of 3 |
| C5 | Simulated expert hand-off (nothing sent, no photos); "Scout again" asks first: Keep or Clear | LEAF `row_summary_handoff` (hand-off body, "no photos", "nothing is sent", finish text, `finale` cue, ClearNo keeps, ClearYes clears marks and beacons). NODE "scout again asks first…" | LEAF passed 3 of 3 |
| C6 | Simulated suggestion on the card ("Leaf spot · 72% confidence", an example leaf, "Confirm with extension officer"); the grower can disagree and it never sets the mark | LEAF `row_field_map` (title, text, confirm line, issue leaf shown/hidden, the grower picks Looks healthy and the mark follows the grower). NODE "simulated suggestion is labelled data, never the mark". REC `rec-03`, `rec-05`; gallery `04`, `06` | LEAF passed 3 of 3 |
| C7 | Field map on the bed: sample moisture bands with labels, drip line glow on the dry section, "Section 2 is dry: water there", nutrient view "Possible nitrogen pattern near plant 4 → get a soil test", never a dosage, all labelled sample | LEAF `row_field_map` (map title, body, strip and drip-glow visibility, "Dry · 15%", nutrient view, a regular-expression check that no `kg/g/ml/l` dose appears, `map` cue). NODE "field map then row plan…". REC `rec-10`, `rec-11`; gallery `11`, `12` | LEAF passed 3 of 3 |
| C8 | Row plan: stakes with tags (Water here / Re-check / Soil test) stay in the row after "Leave row plan" and after Back; four bursts 0.28 s apart with rising bells | LEAF `row_field_map` (finish text, stakes 2 and 4 shown, stake 1 hidden, "Re-check\nSoil test" on stake 4, `finale` cue last, plan stays after Back). Burst timing is the constant `BURST_GAP = 0.28` in `LeafRow.ts` and four bells at 0.28 s in `gen_sfx_leafscout2.js`. REC `rec-12`; gallery `13` | LEAF passed 3 of 3. LEAF does not check that "Clear marks" removes the plan stakes (code resets `planLeft` in `ClearYes`): **not verified by a test**. The burst timing is read from the constant and not measured from the recording |
| C9 | Sound in place of haptics: open, mark, summary, confirm, map, arrival, finale cues, plus a quiet wind-and-birds ambience; every cue has a visual change | LEAF asserts the cue order from `LeafRow.cues` (`open,mark`; `summary`; `map`; `finale`). Sound files exist in `Leaf Scout/Assets/GeneratedSFX/` | Cue order verified. The mix level and audibility were **not measured** (the ambience plays at volume 0.16 in code, under the cues) |
| C10 | Honesty and legibility: every stand-in is labelled, nothing is diagnosed, sent or dosed, text readable at about 1 m, nothing important relies on dark content or colour alone | LEAF and NODE assert the labels and the no-dosage rule; NODE asserts shape + word on every mark (▲ ■ ●). Preview recordings and gallery stills | Labels and the no-dosage rule verified. Legibility was judged by eye in Preview only. Card text is about the minimum size; far-end map labels are small (`evidence/lens-evaluation.md`) |

`Tests/RowFieldMapScenario.ts` once compared against a lowercase `"sample"`; it now lower-cases the text first (`text("MapNote").toLowerCase().includes("sample")`), and the scenario passed in all three final runs.

## 3. THE BAR (`winning-pass-farm.md`) against the evidence

| Bar item | Evidence on disk | Status |
|---|---|---|
| 1. Signature moment (marker trail → row hotspots) works in Interactive Preview | REC `rec-07`, `rec-09`; gallery `08`, `10`; beacons asserted by LEAF | Shown in recordings. A 30-second cold-read test with a stranger was not done |
| 2. Full loop end to end | LEAF covers it by pinch through the SIK interactor; `evidence/lens-evaluation.md` walks the loop against `rec-01` to `rec-13` | Verified in LEAF and recordings. A single unbroken mouse run of the whole loop was not recorded as one clip (the recordings are 13 short takes) |
| 3. Every done criterion passes; the rest is listed as visual or device-only | §2. Visual-only items: walking to focus, arrival animation timing, legibility, audio mix. Device-only: everything on real glasses | LEAF refreshed on the final build (§1) |
| 4. Readable at about 1 m, nothing covers the thing looked at | Gallery `04`, `06`: the card sits beside the target leaf with a dashed leader | Judged by eye in Preview only |
| 5. Every stand-in labelled, nothing claims to be real | Labels asserted in LEAF and NODE; list in `README.md` and `devpost/design-brief.md` | Verified in code and tests |
| 6. Evidence saved | Recordings, gallery, LEAF results and timeline, this map, README, `devpost/WRITEUP.md`, `devpost/DISCLOSURES.md`, `devpost/submission.md` | Present. There is **no saved log of individual Lens Studio MCP calls**; the README says only what the artefacts in §4 show |
| 7. Critical self-review | `evidence/lens-evaluation.md` (a build-agent review, not the MCP-driven skill run) | Done at that level, with known limits listed |

## 4. Evidence of Lens Studio MCP and CLAD use that exists on disk

| Artefact | What it shows |
|---|---|
| `evidence/preview-config.json` | A Preview-tool `setConfig` reply (device stereo SPECS 27, Interactive input). It names "Evening Room" because it comes from the base build; the final recordings show the "Evening Outdoor" scene |
| `evidence/leaf/` | `run_leaf_scenario` replies (status only) and a timeline log |
| `lens-source/build_row_scene.py`, `migrate_v3_scene.py`, `migrate_v4_scene.py` | The `VirtualScene` apply payloads (create / modify / delete) that built and migrated the scene. They read the `ExecuteEditorCode` import result (asset name → id) |
| `lens-source/editor/` | `ExecuteEditorCode` scripts (`fix_null_materials.js`, `pick_plant_variants.js`, `apply_font.js`) |
| `Leaf Scout/tempAssetGen/gen_sfx_leafscout*.js` | Scripts that call CLAD's `build-sfx` engine from the plugin cache |
| `.coordination/hf-quota-ledger.md` | Ledger line for the one TRELLIS run |

## 5. Not verified, and why it is still open

- Anything on real Spectacles glasses, with real hands, outdoors, or with growers.
- The audio mix level, and the arrival's grow-in and light-ring timing.
- That "Clear marks" removes the row-plan stakes (visual or add a LEAF check).
- The MCP-driven CLAD `lens-evaluation` run (only the build-agent self-review exists).
- That the Lens's own on-screen title text matches the new name: the scene text still says "Leaf Scout" in the recordings.

## 6. Setup facts

- Lens Studio 5.25.1 (build 26112106), Apple silicon, installed from Snap's download. `ls-clad` 1.1.0 is installed for Codex; the Claude agents read the skill files directly from the Codex plugin cache.
- The LEAF editor plugin needs the user to accept its permissions in the editor; agents do not click "Trust and Load".
- LEAF runs in the Preview panel. Real-glasses runs have not been done.
