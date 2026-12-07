# Leaf Scout verification and criterion map

DRAFT — written offline by the L4 submission lane from the files on disk at 2026-12-07 ~23:45 IST. It claims only evidence that exists. Anything without a file is marked **pending: lead to capture**. Nothing here was run in Lens Studio by this lane.

## 1. What has actually been run

| Check | Result | Evidence |
|---|---|---|
| `node --test lens-source/RowSession.test.mjs` (Node v26.13.0, run again by this lane) | 9 of 9 passed | Command output only; re-run to reproduce |
| `node --test lens-source/ScoutSession.test.mjs` (tabletop base build, retired) | 5 of 5 passed | Command output only |
| LEAF `row_onboarding_mark` in Preview | succeeded, 22:51 | `evidence/leaf/row_onboarding_mark.json` |
| LEAF `row_recovery` in Preview | succeeded, 22:49 | `evidence/leaf/row_recovery.json` |
| LEAF `row_summary_handoff` in Preview | succeeded, 22:50 (on the earlier build, see §2) | `evidence/leaf/row_summary_handoff.json` |
| LEAF `row_recheck` in Preview | succeeded, 22:50, but that scenario is retired (not in `Tests/LeafIndex.ts`) | `evidence/leaf/row_recheck.json` |
| LEAF `negative_control` (an expectation that is false on purpose) | **failed, as designed**; shows the harness can fail | `evidence/leaf/negative_control.json`; source kept as `Tests/NegativeControl.reference.ts.txt` |
| LEAF `row_field_map` | **no result file yet** | pending: lead to run |
| Tabletop base build: LEAF `compare_samples`, `mark_samples` | both succeeded earlier on 7 Dec, then retired with the tabletop station | `evidence/leaf-compare.json`, `evidence/leaf-mark.json` |

The `.json` files are the `run_leaf_scenario` replies from the Lens Studio MCP. They record the status only, not the per-step Logger output.

## 2. Stale results the lead should refresh

`Tests/RowSummaryHandoffScenario.ts` and `Tests/RowFieldMapScenario.ts` were modified at 23:22, `LeafRow.ts` at 23:23 and `RowSession.ts` at 23:20. Every saved LEAF result is older (22:22 to 22:51). So all four registered scenarios (`row_onboarding_mark`, `row_recovery`, `row_summary_handoff`, `row_field_map`) must be re-run on the final build before they count. STRATEGY and FINISH-DIRECTIVE ask for **three passing runs in a row**; only single runs on an earlier build exist.

## 3. Criterion map (the done criteria in `devpost/design-brief.md`)

Legend: LEAF = scenario id; NODE = `RowSession.test.mjs` test; IMG = screenshot in `evidence/`. Screenshots named `v2-*` were taken on the earlier build with flat placeholder plants and a "Re-check later" button that has since been replaced by the field map; `v3-*` are the later build with the Blender plants and hero pot (before the field-map expansion).

| # | Criterion | How verified | Status |
|---|---|---|---|
| C1 | Arrival and onboarding: bed and plants grow in, a light ring sweeps, title first, then greeting and Start; "Simulated row · you make the call / Nothing is diagnosed or sent"; no plant prompt before Start | LEAF `row_onboarding_mark` (checks the Intro panel, the two simulation lines, no prompt before Start, Start reveals the row). NODE "starts in onboarding and only Start enters the row". IMG `v3-01-intro.png`, `v2-02-row-start.png` | Logic and intro text verified. The grow-in, light-ring sweep and title-then-greeting timing: **pending: lead to capture** (no frame sequence or recording exists) |
| C2 | Walking up to a plant offers "Mark what I see" with "Stand-in for leaf recognition". One pinch opens the comparison card beside (never over) the plant's own leaf, with halo, dashed leader and a healthy reference. Choosing Spots, Yellowing or Looks healthy leaves a coloured tape + stake + shape symbol (▲ ■ ●) on that stem only | LEAF `row_onboarding_mark` (prompt text, card, halo, leader, title "Plant 2 · compare to reference", mark on plant 2 only, cue order `open,mark`, "Pinch to change" returns). NODE "one pinch per plant leaves a mark; Back leaves nothing". IMG `v3-03-p2-card.png`, `v3-04-p2-marked.png`, `v2-03` to `v2-08`. Walk-to-focus itself is stood in by `LeafRow.focus()` in LEAF | Verified in LEAF and by screenshot. Real WASD walk-to-focus: **visual only, pending: lead to confirm on the final build** |
| C3 | Recovery: Back leaves nothing; a wrong mark can be changed or cleared with "Clear mark" | LEAF `row_recovery`. NODE "a wrong mark can be changed or cleared". IMG `v2-09` to `v2-13` | Verified on the earlier build; re-run needed (§2) |
| C4 | Summary appears where the grower stands: count, pips, flagged lines in row order, "Look back: flagged plants glow"; flagged plants' beacons rise to full height. Reached by walking to the row-end ring or "Review row" | LEAF `row_summary_handoff` (count text, pips, flagged lines, beacons on plants 2 and 4 only, `summary` cue). NODE "summary counts, lists flags in row order…". IMG `v2-16-summary.png`, `v2-17-hotspots-lookback.png` | Logic verified; screenshots are from the earlier build (flat plants). **pending: lead to capture** the summary and hotspot look-back on the final build. Auto-open at the row end by walking: visual only, pending |
| C5 | Simulated expert hand-off (nothing sent, no photos), finish screen, "Scout again" with confirm: Keep marks or Clear marks | LEAF `row_summary_handoff` (hand-off body, "no photos", "nothing is sent", finish text, `finale` cue, ClearNo keeps, ClearYes clears marks and beacons). NODE "summary counts… hands off only when something is flagged", "scout again asks first…". IMG `v2-18-handoff.png`, `v2-19-finish-handoff.png`, `v2-21-confirm-clear.png`, `v2-22-kept.png`, `v2-23-cleared.png` | Verified on the earlier build; re-run needed (§2). Expert panel screenshots on the final build: pending |
| C6 | Simulated suggestion on the card: "Simulated AI suggestion", e.g. "Leaf spot · 72% confidence", an example leaf of that issue, "Confirm with extension officer"; the grower can disagree and the suggestion never sets the mark | LEAF `row_field_map` (title, text, confirm line, issue leaf shown/hidden, grower picks Looks healthy and the mark follows the grower). NODE "simulated suggestion is labelled data, never the mark" | Logic verified in NODE. LEAF result **pending: lead to run**. Screenshot of the card with the suggestion block: **pending: lead to capture** (`v3-03-p2-card.png` predates it) |
| C7 | Field map on the bed: sample soil-moisture bands (Dry / OK / Wet) with labels; the drip line glows on the dry section; "Section 2 is dry: water there"; Nutrients view "Possible nitrogen pattern near plant 4 → get a soil test"; never a dosage; every value labelled sample | LEAF `row_field_map` (map title, body, strip and drip-glow visibility, "Dry · 15%", nutrient view, a regular-expression check that no `kg/g/ml/l` dose appears, `map` cue). NODE "field map then row plan…" including the no-dosage check | Logic verified in NODE. LEAF result and all screenshots: **pending: lead to run / capture** |
| C8 | Row plan and finale: "Leave row plan" puts stakes with tags (Water here / Re-check / Soil test) in the row; four bursts 0.28 s apart with rising bells; the plan stays after Back; recovery clears it | LEAF `row_field_map` (finish text, stakes 2 and 4 shown, stake 1 hidden, "Re-check\nSoil test" on stake 4, "■ Yellowing · re-check", `finale` cue last, plan stays after Back). NODE "field map then row plan tags only flagged plants…". Burst timing: constant `BURST_GAP = 0.28` in `LeafRow.ts` and four bells at 0.28 s in `gen_sfx_leafscout2.js` | Logic verified in NODE. LEAF result and screenshots/recording of the four bursts: **pending**. LEAF does not check that "Clear marks" removes the plan stakes (`planLeft` is reset by `ClearYes` in code): **pending: add a check or confirm visually** |
| C9 | Sound in place of haptics: open, mark, summary, confirm, map, arrival, finale cues, plus a quiet wind-and-birds ambience; every cue has a visual change | LEAF asserts the cue order from `LeafRow.cues` (`open,mark`; `summary`; `map`; `finale`). Sound files exist in `Leaf Scout/Assets/GeneratedSFX/`. Actual audibility and mix level: **not verified by a human** | **pending: lead to listen** (loudness check; ambience stays under the cues at volume 0.16 in code) |
| C10 | Honesty and legibility: every stand-in is labelled, nothing is diagnosed or sent, no dosage, text readable at about 1 m against the evening scene, nothing important relies on dark content or colour alone | LEAF and NODE assert the labels and the no-dosage rule. Shape + word on every mark (▲ ■ ●) is asserted by NODE. IMG `v3-01-intro.png`, `v3-03-p2-card.png` show the labelled UI on the plaza. Contrast, additive-display brightness, and the text size at 1 m on the final build: **pending: lead to review** with a recording | Partly verified |

### Likely test defect found while writing this map

`Tests/RowFieldMapScenario.ts` asserts `text("MapNote").includes("sample")` (lowercase), but the on-screen note is "Sample soil data · not measured" (capital S, set in `migrate_v4_scene.py`). `String.includes` is case-sensitive, so this expectation should fail unless the scene text was changed. The lead owns the test: compare with `includes("Sample")` or lowercase the text first, then re-run. The lens text is correct; the test string is the suspect.

## 4. THE BAR (`winning-pass-farm.md`) against the evidence

| Bar item | Evidence on disk | Status |
|---|---|---|
| 1. Signature moment (marker trail → row hotspots) works in Interactive Preview and is obvious within 30 s | `v2-15-trail-lookback.png`, `v2-17-hotspots-lookback.png` (earlier build); beacons asserted by LEAF | Final-build screenshot and timing: **pending** |
| 2. Full loop end to end with the mouse: onboarding, core loop, recovery, summary, try again | LEAF scenarios cover it by pinch through the SIK interactor; `v2-*` screenshots cover the loop on the earlier build | **Cold mouse run on the final build: pending** |
| 3. Every done criterion passes; LEAF covers what it can, the rest is listed as visual or device-only | §3. Visual-only items: walking to focus, arrival animation, readability, audio mix. Device-only: everything on real glasses | LEAF refresh pending (§2) |
| 4. Readable at about 1 m, nothing covers the thing looked at | `v3-03-p2-card.png` shows the card beside the target leaf with a dashed leader | Review on the final build: pending |
| 5. Every stand-in labelled, nothing claims to be real | Labels asserted in LEAF and NODE; list in `README.md` and `devpost/design-brief.md` | Verified in code and tests |
| 6. Evidence saved: screenshots, LEAF logs, criterion map, README on CLAD/MCP/LEAF use, raw recording, shot list, submission.md | Screenshots, LEAF replies, this map, README, `devpost/video-script.md`, `devpost/submission.md` exist (drafts). **No recording exists.** No Lens Studio MCP call log exists beyond the artefacts in §5 | Recording: **pending**. Call log: pending |
| 7. Critical self-review ("would a judge remember this one?") | Not done by this lane | **pending: lead** |

Quality gates asked for in `FINISH-DIRECTIVE.md` and `experience-direction.md` with no artefact yet:

- CLAD `lens-evaluation` (medium or high): no report on disk. **pending**.
- Side-by-side with the chausar gallery (`chausar/docs/gallery/*.jpg`): nothing saved. **pending**.
- `evidence/visual-upgrade/` holds only `before-*.png`; the `after-*` set is missing (the `v3-*` frames could serve, but have not been copied or renamed). **pending**.
- Three LEAF runs in a row: not done (§2).

## 5. Evidence of Lens Studio MCP and CLAD use that exists on disk

| Artefact | What it shows |
|---|---|
| `evidence/preview-config.json` | A `PreviewPanelTool` setConfig reply (device stereo SPECS 27, Interactive input, scene path). It names "Evening Room" because it comes from the base build; the final screenshots show the "Evening Outdoor" plaza. |
| `evidence/leaf/*.json`, `evidence/leaf-*.json` | `run_leaf_scenario` replies (status only) |
| `lens-source/build_row_scene.py`, `migrate_v3_scene.py`, `migrate_v4_scene.py` | The `VirtualScene` apply payloads (create / modify / delete) that built and migrated the scene. They read the `ExecuteEditorCode` import result (asset name → id). |
| `Leaf Scout/tempAssetGen/gen_sfx_leafscout*.js` | Scripts that call CLAD's `build-sfx` engine from the plugin cache |
| `.coordination/hf-quota-ledger.md` | Ledger line for the one TRELLIS run |

There is **no saved log of individual MCP calls**; `winning-pass-farm.md` asks for one. The README says only what these artefacts show.

## 6. Things the lead must confirm before the README claims them

- Whether CLAD `build-mesh` `normalize_glb.js` / `analyze_glb.js --orient-meta` was actually run on `ChilliPlants.glb`, the target leaves and `HeroChilli.glb`. The asset pipeline requires it; no output is saved. The README lists it with a marker.
- Whether `lens-evaluation` is run before submission.
- Re-run all LEAF scenarios on the final build and save the results (§2).

## 7. Setup facts (from the earlier base build, still true)

- Lens Studio 5.25.1 (build 26112106), Apple silicon, installed from Snap's download; `ls-clad` 1.1.0 is installed for Codex. For Claude agents the skill files were read directly from the Codex plugin cache.
- The LEAF editor plugin needs the user to accept its permissions in the editor; automatic approval declined that click, so Saurabh must do it ("Trust and Load" is not clicked by agents).
- LEAF runs in the Preview panel. Real-glasses runs have not been done.
