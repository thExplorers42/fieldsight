# YouTube upload (draft, not uploaded)

**Title:** Fieldsight: an agronomist's eye for every small farmer

**Thumbnail:** `devpost/video/thumbnail.png` (1280×720)

**Description:**

Fieldsight (built as "Leaf Scout") is a Snap Spectacles Lens for scouting a crop row. You walk a row of five plants and pinch "Mark what I see" at each one. A card opens beside that plant's leaf with a healthy reference and a clearly labelled simulated AI suggestion. You make the call: Spots ▲, Yellowing ■ or Looks healthy ●, and a tape, stake and symbol stay on that stem. Flagged plants glow, so the row's hotspots show at a glance. At the row end you get a summary and a field map of sample soil-moisture and nutrient patterns, and you leave a row plan (Water here / Re-check / Soil test) standing in the row itself.

It is for smallholder growers and extension workers who scout by eye and need to know which plant needs a second look.

Why it matters: pests and diseases cause the loss of up to 40% of global crop production, and small farms produce roughly a third (about 35%) of the world's food. Our mission is an agronomist's eye for every small farmer, so one disease never wipes out a season, without expensive lab tests. This Lens is a first real step toward it.

Sources:
- FAO newsroom (June 2021), on the IPPC Scientific review of the impact of climate change on plant pests: "up to 40 percent of global crop production is lost to pests": https://www.fao.org/newsroom/detail/Climate-change-fans-spread-of-pests-and-threatens-plants-and-crops-new-FAO-study/en
- FAO newsroom (23 April 2021), "Small family farmers produce a third of the world's food", on Lowder, Sánchez & Bertini (2021), World Development: https://www.fao.org/newsroom/detail/Small-family-farmers-produce-a-third-of-the-world-s-food/en

Team: Saurabh Gupta & Shiwani Mishra. Built with Lens Studio 5.25.1 and Lens Studio's CLAD AI tools (design brief → MCP/VirtualScene → LEAF tests: 4 scenarios, 12/12 passed in 3 consecutive runs).

Disclosures:
- Every Lens shot is a simulated scene recorded in Lens Studio Preview (Lens Studio's own Preview recorder), not on-device or real-world footage. Clips are slowed (0.7–0.9×) and hold their last frame to fit the narration.
- The plants are synthetic 3D models; no real crop or disease imagery.
- The AI suggestion is simulated (a fixed table), not a trained model; it is not a diagnosis. No real sensors: soil moisture and nutrient values are sample data. No dosages are given.
- Nothing is sent anywhere; the expert hand-off is simulated.
- The narration voice is AI-generated (ElevenLabs eleven_v3); the grower's story is dramatised. The music bed is AI-generated (ElevenLabs Music). The farmer is not a real person: the four photoreal stills of him (walking his chilli plot, holding a spotted leaf, worried, then calm) are AI-generated with FLUX.2-pro on Azure AI Foundry and animated with slow push-ins. No stock footage is used.
- The Lens and this film were built with AI assistance (owner-directed, agent-built, using Lens Studio's CLAD tools and Claude Code).

Chapters:
0:00 Row three, six in the morning
0:20 Up to 40% of crops
0:31 The mission
0:45 Fieldsight
0:54 Walk
1:08 Mark
1:24 Map
1:43 Plan
1:56 Every row, everywhere
2:12 Fieldsight: your field, read at a glance
2:18 How we built it (CLAD)
2:38 Credits
