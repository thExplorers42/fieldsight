# Fieldsight: gallery captions (story order)

Every image is a frame from Lens Studio's own Preview recorder (`evidence/recording/rec-*.mp4`, 1392 × 2240, scaled to 1080 wide). The street around the row is Lens Studio's simulated "Evening Outdoor" Preview scene. Nothing here was shot on glasses. Read top to bottom, the captions are the storyboard. Paste each caption under its image on Devpost.

| # | File | Caption (paste this) | Source clip and time |
|---|---|---|---|
| 1 | `01-hero.gif` | Fieldsight in five seconds: at plant 2 the comparison card opens beside the leaf you are judging, never over it, with a ring around "this leaf" and a dashed line back to the card. | `rec-03-p2-card.mp4`, 0–5 s, 12 fps, 540 wide |
| 2 | `02-arrival.png` | You start at the end of a raised bed of five synthetic chilli plants, and the Lens tells you the rules before anything else: "Walk the row. At each plant, pinch Mark what I see," and "Simulated row · you make the call. Nothing is diagnosed or sent." | `rec-01-arrival.mp4`, 3.0 s |
| 3 | `03-plant1-prompt.png` | Face a plant from within 150 cm and one large button appears: "Mark what I see", labelled "Stand-in for leaf recognition" because the Lens does not recognise leaves, you do. | `rec-02-plant1-prompt.mp4`, 1.5 s |
| 4 | `04-plant2-card.png` | One pinch on plant 2 opens a comparison card beside the spotted leaf, with a healthy reference, three choices (Spots, Yellowing, Looks healthy) and a "Simulated AI suggestion" of "Leaf spot · 72% confidence" that says to confirm with an extension officer. | `rec-03-p2-card.mp4`, 2.5 s |
| 5 | `05-plant2-marked.png` | Choosing Spots leaves an orange tape, a stake and a "▲ Spots" label on plant 2's own stem, and the prompt now reads "Plant 2 · ▲ Spots, Pinch to change". | `rec-04-p2-mark.mp4`, 2.0 s |
| 6 | `06-plant4-card.png` | At plant 4 the card sits beside a yellowing leaf, and the simulated suggestion ("Interveinal yellowing", 66%) is only a hint: the grower can pick any of the three buttons. | `rec-05-p4-card.mp4`, 1.5 s |
| 7 | `07-plant4-marked.png` | Marking Yellowing puts a yellow tape and a "■ Yellowing" label on plant 4, so the shape and the word carry the meaning, not colour alone. | `rec-06-p4-mark.mp4`, 2.0 s |
| 8 | `08-trail-lookback.png` | Looking back along the row, a tall orange beacon rises over the plant with the ▲ flag, and the healthy reference chilli in its pot stands beside the bed. | `rec-07-trail-lookback.mp4`, 2.0 s |
| 9 | `09-summary.png` | At the row end a summary opens where you are standing: "3 of 5 checked · 2 flagged", a pip for each plant (○ ▲ ● ■ ○), the two flagged plants listed, and a note that the expert hand-off is simulated and nothing is sent. | `rec-08-summary.mp4`, 2.0 s |
| 10 | `10-hotspots.png` | Back at the bed the hotspots read at a glance: a tall yellow beacon for plant 4's yellowing, an orange one for plant 2's spots, and a mint marker on the plant marked healthy. | `rec-09-hotspots.mp4`, 2.0 s |
| 11 | `11-map-moisture.png` | The field map lays sample soil-moisture bands on the bed (Wet · 38% at the near end, Dry · 15% further along), and the panel says "Section 2 is dry: water there" and "Sample soil data · not measured". | `rec-10-map-water.mp4`, 2.0 s |
| 12 | `12-map-nutrients.png` | The nutrient view flags a yellow band with "Possible nitrogen pattern near plant 4 → get a soil test": it points to a test, not to an amount. | `rec-11-map-nutrient.mp4`, 2.0 s |
| 13 | `13-row-plan.png` | "Leave row plan" stands tagged stakes in the row (Water here, Re-check, Soil test), and the panel lists "Water section 2 · Re-check plants 2, 4 · Soil test near plant 4" for whoever walks the row next. | `rec-12-plan-finale.mp4`, 3.0 s |

## Notes for the coordinator (not for Devpost)

- **Old name on screen.** In frame 2 (`02-arrival.png`) and the intro panel the Lens title still reads "Leaf Scout", which is the project's old name. The Lens Studio scene text was not changed by this lane (hard rule: no edits to "Leaf Scout/"). If the title text is renamed to "Fieldsight", the arrival still should be re-extracted from a new recording.
- **Hero GIF choice.** `rec-04` and `rec-12` are almost still (the mark and finale animations finish before those clips start), so the GIF is cut from `rec-03`, the only clip with continuous motion (the ring and a gentle view drift). It shows the card-beside-the-leaf moment, which is the Lens's main spatial idea. 2.1 MB, 5.08 s, 540 × 869.
- **Dark strip.** The recorder's frame has a dark strip along the bottom edge; it is part of the recording, not edited.
- **Not used:** `evidence/v4-*.png` (an earlier rounded soil bed) and `rec-13-plan-walk.mp4`.
- Frame times are exact; re-extract with `ffmpeg -ss <t> -i <clip> -frames:v 1 -vf scale=1080:-1`.
