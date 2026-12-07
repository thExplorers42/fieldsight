---
status: draft
---

# Fieldsight

*Your field, read at a glance.* Fieldsight is the Lens's name; "Leaf Scout" is its working name and the name of the Lens Studio project folder (`Leaf Scout/`), which is not renamed because that would break paths. The scene text inside the Lens may still say "Leaf Scout".

DRAFT — awaiting Saurabh's review. Nothing here has been approved by Saurabh. Assumptions are labelled. Updated to match the build on disk (a crop row on a timber raised bed, not the original tabletop sample station).

## The one spatial moment

A grower walks a crop row in their own space and pinches **Mark what I see** at a plant. A comparison card opens beside that plant's real target leaf, and a tape, stake and shape symbol stay on that stem. Flagged plants grow a glowing beacon: walking leaves a **marker trail**, and the **row's hotspots** show at a glance. At the end the grower leaves a **row plan** in the row itself. (Assumed audience and setting: smallholder growers and extension workers scouting rows by eye.)

## Why it belongs on glasses

- It draws in the world at real scale where the plant is, and the mark stays on that stem when the grower looks away and back.
- It leaves the body free: the grower walks and uses one large pinch at a time, with arms low.
- Nothing floats on a panel away from its subject: the card is beside the leaf, the map lies on the bed, the plan stakes stand in the row.

## Product or overlay

A scouting companion for a single row of five synthetic chilli plants on a 4.6 m × 0.72 m timber raised bed. Everything in the demo is simulated and labelled: the row ("SIMULATED ROW · synthetic plants"), leaf recognition ("Stand-in for leaf recognition"), the AI suggestion ("Simulated AI suggestion", fixed table), soil values ("sample values"), and the expert hand-off ("simulated", nothing sent). The scene around the row is Lens Studio's "Evening Outdoor" Preview scene, described as a **simulated scene in Lens Studio Preview**. It is a structured scouting record for a human expert: no diagnosis, no prescription, no dosage.

## The flow

1. **Arrival.** The soil bed and plants grow in with a settle, a ring of light sweeps down the row, then the title (still "Leaf Scout" on screen in the current scene); after a beat, the greeting ("Walk the row. At each plant, pinch Mark what I see.") and **Start scouting**. Note: "Simulated row · you make the call / Nothing is diagnosed or sent."
2. **Walk and mark.** Walking up to a plant shows the prompt "Plant N / Stand-in for leaf recognition" with **Mark what I see**. A pinch opens the card beside the plant's target leaf: healthy reference leaf, dashed leader and "this leaf", the **Simulated AI suggestion** (e.g. "Leaf spot · 72% confidence", an example leaf of that issue, "Confirm with extension officer"), and three choices: **▲ Spots**, **■ Yellowing**, **● Looks healthy**, plus **Back** and (on a marked plant) **Clear mark**. The grower's choice always wins.
3. **Marks.** Tape, stake, shape + word label. Flagged marks (Spots, Yellowing) also grow a short beacon, tall in the summary. After a mark, the prompt rests about 1.6 s, then offers "Pinch to change".
4. **Row end.** Walking to the ring at the row end (or **Review row**) opens the summary where the grower stands: "N of 5 checked · M flagged", a pip per plant (▲ ■ ● or ○), the flagged lines, and "Look back: flagged plants glow".
5. **Next step**: **Ask an expert** (simulated hand-off: "Expert hand-off · simulated", "Your marks only · no photos", "Demo only · nothing is sent") or **Field map**.
6. **Field map.** Sample soil-moisture bands on the bed (Dry / OK / Wet) and "Section 2 is dry: water there" with the drip line glowing; a **Nutrients** view with "Possible nitrogen pattern near plant 4 → get a soil test". Never a dosage.
7. **Leave row plan.** Stakes with tags (Water here / Re-check / Soil test) stay in the row; the finale is four bursts 0.28 s apart with rising bells.
8. **Scout again** asks first: **Clear marks** or **Keep marks**.

## Where things live

- The raised bed runs away from the grower on the ground (found with World Query, else assumed 150 cm below eye). Plants are 85 cm apart.
- The card sits beside the target leaf on the aisle side, never over it; a plant offers its prompt when the grower is within 1.5 m. Panels (intro, summary, hand-off, map, finish) appear about 0.8–1 m ahead, a little below eye level, facing the grower.
- The field map lies on the soil bed; the plan stakes stand a little nearer the grower than each plant so they never cover the leaf.

## Hands and input

Large UI Kit buttons driven by the Spectacles Interaction Kit; one pinch per action. A 0.7 s lock after each change stops one pinch landing on the next screen. Sounds stand in for haptics: open, mark, summary, confirm, map, arrival, finale, and a quiet wind-and-birds ambience; every cue also has a visual change. Typeface: Atkinson Hyperlegible.

## When things show

The intro shows alone first, then the greeting and Start. The plant prompt shows only on the plant being faced. The card shows only while marking. Beacons are short while walking and rise in the summary. The map and plan appear only after the summary.

## Done criteria

Verified or pending status for each is in `lens-source/verification.md` (LEAF 12 of 12 on the final build; the open items are listed there).

1. **C1 Arrival and onboarding.** At launch see the title, then the greeting and Start, with "Simulated row · you make the call / Nothing is diagnosed or sent". No plant prompt before Start.
2. **C2 Mark.** Walking to a plant offers "Mark what I see" with "Stand-in for leaf recognition". One pinch opens the card beside that plant's leaf. Choosing leaves a mark on that stem only, with a shape symbol.
3. **C3 Recovery.** Back leaves nothing. A wrong mark can be changed, or cleared with **Clear mark**.
4. **C4 Summary and hotspots.** The summary appears where the grower stands with count, pips, flagged lines and "Look back: flagged plants glow"; flagged beacons rise.
5. **C5 Hand-off and try again.** The expert hand-off is labelled simulated, sends nothing and attaches no photos. **Scout again** asks first; Keep returns, Clear empties the row.
6. **C6 Simulated suggestion.** The card shows "Simulated AI suggestion" with a likely issue, a percentage, an example leaf, and "Confirm with extension officer". The grower can disagree and the suggestion never sets the mark.
7. **C7 Field map.** Sample soil-moisture bands with labels, the drip line glowing on the dry section, and the nutrient view "→ get a soil test". Never a dosage. Labelled sample data.
8. **C8 Row plan and finale.** Stakes with tags stay in the row after **Leave row plan** and after Back. Four bursts 0.28 s apart with rising bells.
9. **C9 Sound and feel.** All seven cues play with a visual change; the ambience stays under the cues; the arrival is graceful (no pop-in).
10. **C10 Honesty and legibility.** Every stand-in is labelled. Nothing is diagnosed, sent or dosed. Text is readable at about 1 m against the evening scene; nothing important relies on dark content or colour alone.

## Out of scope

Real leaf recognition, real diagnosis, pesticide, fertiliser or irrigation prescriptions (including amounts), image or audio capture, networking, saving between sessions, multiple rows, real soil sensors.

## Risks and open questions (assumptions)

- Assumed audience (smallholder growers and extension workers) is untested with real growers. Real-glasses comfort, field use and outdoor brightness are untested.
- The fixed "AI suggestion" table could be mistaken for real output. Mitigation: it is labelled, it never sets the mark, and it always carries "Confirm with extension officer".
- Sample values on the map could look like measurements. Mitigation: "sample values" and "Sample soil data · not measured" are always on screen.
- Real walk-to-focus (as opposed to the test stand-in) and the arrival animation need a manual check on the final build.
- Preview rendering differs from the glasses' additive display; keep content bright.

## Build notes for CLAD

SPECS Base Template, Interaction Kit, UI Kit, LEAF. Row-local units are centimetres with y = 0 on the floor. Imported glTF roots carry a ×100 metre-to-centimetre scale: tweens multiply the authored scale. Keep fixtures labelled in-scene; use centimetres, readable light text and forgiving targets. Get the flow working in Interactive Preview, then run LEAF and report it separately from the visual checks. Avoid person capture, identification and tracking.

## After the build

Walk the row in Interactive Preview with WASD, Q/E and right-drag; click to pinch. Check comfort, label legibility at about 1 m, mark attachment and what clears after each action. Run the four LEAF scenarios three times in a row on the final build, save the results, and record only the Lens Studio window.
