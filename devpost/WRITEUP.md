# Fieldsight: Your field, read at a glance.

**Team:** Saurabh Gupta, Shiwani Mishra · **Watch the film (2:45):** https://youtu.be/9zEg6_pXftw · **Code:** github.com/thExplorers42/fieldsight

> **Who it's for.** Smallholder growers and extension workers who scout crop rows by eye and then have to say *which plant* needed a second look. (This is an assumed audience. We have not tested it with growers.)

> **What is real vs simulated**
> 1. **Real, in Lens Studio Preview:** walking the row, one pinch per action, the marks, trail, summary, field map, row plan, undo and clear, and the tests. Mouse and keyboard stand in for hands and walking.
> 2. **Simulated, and labelled on screen:** the plants and symptom images (synthetic), leaf recognition (a pinch you make yourself), the "AI suggestion" (a fixed table), the soil and nitrogen values (sample data), the expert hand-off (nothing is sent), and the street around the row (Lens Studio's own "Evening Outdoor" Preview scene).
> 3. **Not done:** no glasses, no real field, no real growers, no trained model. The Lens never diagnoses and never gives a dose.

## Inspiration

The first sick plant never looks like an emergency. By the time it does, the row has paid for it. Fieldsight's mission is **an agronomist's eye for every small farmer, so one disease never wipes out a season**, without waiting on an expensive lab test.

FAO estimates that up to 40% of global crop production is lost to plant pests and diseases each year, and that farms under two hectares produce about 35% of the world's food ([FAO, 2021](https://www.fao.org/newsroom/detail/Climate-change-fans-spread-of-pests-and-threatens-plants-and-crops-new-FAO-study/en); [FAO, 2021](https://www.fao.org/newsroom/detail/Small-family-farmers-produce-a-third-of-the-world-s-food/en)). Fieldsight is a first, honest step toward that mission.

Small farms feed a lot of people, and one bad patch can wipe out a season's income. Scouting is still done by eye, and the notes that come out of it are vague: "some yellowing, middle of the row." The next person cannot tell which plant that was.

A grower's real question is *where, exactly?* Glasses can answer it by leaving the mark on the plant itself. That was the whole idea.

A lens that pretends to be an agronomist would be wrong, and could do harm. So Fieldsight is a **scouting record for a human expert**. Where a real system would need a model, a sensor or a remote expert, we use a stand-in and say so on screen.

## What it does

You walk a row of five chilli plants on a raised bed. Each plant is 85 cm from the next. When you face one, a prompt appears within 150 cm: **Mark what I see**.

One pinch opens a comparison card. It sits about 26 cm *beside* the leaf you are judging, never over it, with a healthy reference leaf and a dashed line to "this leaf". You choose **Spots**, **Yellowing** or **Looks healthy**. A tape, a stake and a shape (▲ ■ ●) stay on that stem, so nothing depends on colour alone.

The card also shows a **Simulated AI suggestion**, for example "Leaf spot · 72% confidence". It is a fixed table, it says "Confirm with extension officer", and it never sets the mark. You can disagree with it.

Flagged plants grow a glowing beacon. Look back along the row and the hotspots are obvious at once. At the row end a summary opens where you are standing: how many you checked, how many are flagged, a pip for each plant.

From there:

- **Field map.** Sample soil-moisture bands lie on the bed (Dry / OK / Wet) and the drip line glows on the dry section. A nutrient view says "Possible nitrogen pattern near plant 4 → get a soil test." It is labelled "Sample soil data · not measured". It never gives an amount.
- **Leave row plan.** Stakes with tags (Water here / Re-check / Soil test) stay in the row, and four bursts of light go off 0.28 s apart.
- **Ask an expert.** A simulated hand-off. Nothing is sent. **Scout again** asks before it clears anything.

## How we built it

Saurabh directed every decision. Claude Code agents wrote the code, scripts and docs.

**The pipeline:** planned in a design brief (`devpost/design-brief.md`) → built by CLAD through the Lens Studio MCP → every done criterion checked with LEAF and Preview captures. We did not run a separate planning interview, so there is no transcript of one.

**The stack:** Lens Studio 5.25.1 and its Preview ("Evening Outdoor" scene); CLAD skills driven by Claude Code over the Lens Studio MCP; Spectacles Interaction Kit and UIKit for the pinch buttons; World Query for the ground; LEAF for tests; TypeScript; Blender 5.2.3 Python scripts for the plants and bed; CLAD `build-sfx` for every sound. Textures are CC0 (Poly Haven, ambientCG). The hero potted chilli started as a FLUX.2-pro concept and became a mesh with TRELLIS (MIT). Full list in DISCLOSURES.md.

**Designed for the glasses, not the laptop:**

- *Narrow field of view.* The Preview display is about 33° wide, so the card sits beside the leaf instead of floating far off. When you turn to look at the bed, the map controls lazy-follow your gaze at 85 cm once you turn more than 24°. On-screen captions stay at 32 characters or fewer.
- *Additive display.* Black is transparent, so there is no dark UI. We lifted texture brightness (albedo ×1.35), added bright rims, and used white shape-plus-word marks.
- *Hands free.* One pinch per action. Sounds stand in for haptics (open, mark, summary, confirm, map, arrival, finale, and a quiet wind-and-birds bed), and every cue also has a visible change.

**What we fixed after looking at Preview:**

- Magenta fruit on the plants came from empty material slots, which we fixed.
- The soil "log" was replaced with a timber raised bed.
- The map controls were out of reach when you turned to face the bed, so they became a lazy-follow panel.
- The card covered the leaf it was about, so we moved it beside the leaf.

## Challenges we ran into

- **Keeping the leaf clear.** A card over the leaf hides what you are judging. Each plant keeps a free slot on its aisle side and the card goes next to it.
- **One pinch landing twice.** We added a short lock after every change, and the prompt rests 1.6 s after a mark.
- **Testing a walk.** LEAF cannot walk, so the tests focus a plant directly. The real walk-up is not covered by a LEAF test.
- **A convincing fake.** A fixed "AI suggestion" can look real. So it is labelled, it is secondary, and it never decides.

## Accomplishments that we're proud of

- A whole loop, not a demo of one feature: arrival, mark, recovery, summary, field map, plan, try again.
- **LEAF: 4 scenarios, 3 runs in a row on the final build, 12 of 12 passed** (about 8 s, 14 s, 19–20 s and 17 s per scenario). Plain Node tests for the session logic pass too (9 of 9).
- A test built to fail, and it does fail (`evidence/leaf/negative_control.json`). That is how we know the harness can fail.
- The numbers are small and real: five plants, 85 cm apart, on a 4.6 m × 0.72 m bed; the chilli plants total about 15k triangles (3 variants), the bed 4,652, the hero potted chilli 16.5k; textures are 1k.

One honest note: an earlier run under heavy machine load failed a timing-only check on the prompt rest. We removed that check; the 1.6 s rest is verified in Preview captures, not in LEAF.

## What we learned

- Put the information on the thing it is about. "Which plant?" answers itself when the mark is on the stem.
- With no haptics, give every action a sound *and* a visible change.
- Make small mistakes cheap and the big reset hard.
- Labelling a stand-in loudly makes the Lens more believable, not less.
- Most of our fixes came from looking at Preview, not from reasoning about it.

## What's next

- A real on-device recognition model, validated with agronomists, with the suggestion still advisory.
- Real soil-sensor data in place of sample values, and a real hand-off to an extension officer, with consent.
- Several rows, and saving between visits, so you can compare this week's row with last week's.
- Testing on real glasses, with growers: comfort, outdoor brightness, and what they actually need.

## Built with

`clad` · `lens-studio` · `lens-studio-mcp` · `specs` · `spectacles-interaction-kit` · `spectacles-ui-kit` · `typescript` · `claude-code` · `leaf` · `world-query` · `blender`

Disclosures (AI assistance, generated assets, narration voice, fonts, licences): [DISCLOSURES.md](DISCLOSURES.md).
