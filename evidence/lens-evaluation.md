# Fieldsight (Leaf Scout): critical self-review

**What this is.** A self-review by the build agent, 8 Dec 2026, about 01:30 IST. It follows the CLAD
`lens-evaluation` rubric: expectations, then rendered visuals, then behaviour, then implementation.

**What it is not.** The MCP-driven `lens-evaluation` skill run was **not completed**:
- Its capture and judge stages need a live Lens Studio instance.
- At that point the Mac was swap-bound: load average 50–80, 8 of 9 GB swap in use.
- The coordinator asked every project to quit its editor.

**Evidence used:**
- Lens Studio's own Preview recordings: `evidence/recording/rec-*.mp4`.
- Preview captures:
  - `evidence/v4-*.png`, taken before the raised-bed change;
  - `evidence/visual-upgrade/after-*.png`.
- LEAF results: `evidence/leaf/final1..3`, 12/12.
- Source code.

## Expectations (from devpost/design-brief.md)
A grower walks one crop row and marks what they see on each plant. Within 30 s, a marker trail and
row hotspots should be obvious. The loop then runs:
1. Review the row.
2. Read a sample water and nutrient map on the bed.
3. Leave a row plan in place, or send a simulated hand-off.
4. Recover from mistakes.
5. Scout again.

Every value is labelled sample or simulated.

## Verdict by area
| Area | Verdict | Evidence |
|---|---|---|
| Core loop | **Works end to end.** Arrival → title → Start → prompt → card → mark → trail → summary → map (water, then nutrient) → plan + finale → clear/keep → scout again. | rec-01..13; LEAF 12/12 |
| Signature moment | **Strong.** Flagged plants grow coloured beacons and stake-and-tape marks. In the summary the beacons rise to full height. | rec-07, rec-09 |
| Expansion | **Reads clearly.** Moisture bands sit on the bed, the dry section's drip line glows, and the nutrient view says "get a soil test" with no dose. Plan stakes stay in the row. | rec-10..13 |
| Honesty | **Good.** The card says "Simulated AI suggestion" and "Confirm with extension officer". The map says "Sample soil data · not measured". The hand-off says "nothing is sent". | captures |
| Visual quality | **Good materials; UI is plain.** The soil and timber are CC0 PBR, and the leaves come from a photo scan. The plants are believable from aisle height. The UIKit buttons are stock grey. | after-03, v4-04 |
| Legibility | **Readable at panel distance; small far away.** Card text at 0.62 scale is about the minimum. Far map labels ("OK · 24%") get small at the far end of the row. | v4-20b |
| Feedback | **Complete.** Every action has a sound and a visual change. Ambience is a quiet wind and birdsong bed. The finale is 4 bursts 0.28 s apart, with rising bells and breathing stakes. | LeafRow.ts `cue()` |
| Robustness | **Good, with one caveat.** One LEAF run failed under extreme machine load because an assertion depended on timing. We removed that assertion; the 1.6 s rest after a mark is checked in captures instead. | leaf-timeline.log |

## Comparison with chausar/docs/gallery (the Meta VR bar)
- **Chausar is richer in authored craft:**
  - an MPFB character;
  - ornate TRELLIS props;
  - designed parchment instruction cards with a serif face.
- **Fieldsight matches it on material believability** (CC0 PBR soil and timber, scanned leaf textures). Its world
  sits at real scale on the user's floor, which suits SPECS better than a full VR set.
- **Where Fieldsight falls short:**
  - stock UIKit buttons and system-grey panels;
  - no designed card art;
  - thin stems that look spindly in close-ups.

A judge would place it a notch below chausar visually, and above most floating-panel Lenses.

## Fixes made after looking at the rendered result (this session)
1. **Magenta fruit.** After a plant rebuild, the fruit sub-meshes had empty material slots. We
   reassigned them (`lens-source/editor/fix_null_materials.js`) and stripped the `KHR_materials_specular`
   extension from the GLBs.
2. **"Rounded log" bed.** We rebuilt it as a timber raised bed using CC0 Weathered Brown Planks
   (`tools/build_raised_bed.py`). A UV-layer clash briefly left the soil untextured; that is fixed.
3. **Map controls out of reach.** When you turned to look at the bed, the map controls ended up behind you.
   They now follow lazily: compact, at 85 cm, easing back once your gaze moves more than 24° away. The plan's
   finish card appears in the same place.
4. **Map labels and plan labels too small.** We doubled their size, to 150.
5. **Card suggestion text.** We enlarged it and changed the wording from "84% likely" to "84% confidence". The
   card frame was extended so "Confirm with extension officer" sits inside it.
6. **Hero pot floating mid-bed.** It now sits on the ground at the row start.
7. **Finale too brief to notice.** Each burst now lasts 0.9 s and grows larger, and the stakes keep breathing for 4 s.

## Remaining known limits (not fixed; disclosed)
- The UIKit button style is stock.
- Far-row map labels are small.
- Recorder footage runs at about 13 fps because of machine load.
- Nothing has been tested on Spectacles hardware. Pinches were driven by the Preview interaction tool and by LEAF's SIK interactor.
- The scene is Lens Studio's "Evening Outdoor" simulated Preview environment, not a real field.
