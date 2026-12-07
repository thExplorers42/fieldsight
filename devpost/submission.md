# Leaf Scout: Devpost submission text

**DRAFT — awaiting Saurabh's review.** Nothing here has been submitted, published or uploaded. Items in `[brackets]` are links or facts that do not exist yet. Field names follow the Devpost form for Learn AR with SPECS (see SUBMISSION.md in the context pack): short description (what the Lens does, who it is for, what we learned), demo video, repository, and a README anyone can set up from.

## Project name

Leaf Scout

## Tagline (one line)

Walk a crop row, mark what you see on the stem itself, and leave a plan in the row.

## Short description (what it does, who it is for, what we learned)

Leaf Scout is a SPECS Lens for scouting a crop row. You walk a row of five synthetic chilli plants and pinch **Mark what I see** at each one. A card opens *beside* that plant's real leaf with a healthy reference and a labelled **Simulated AI suggestion**. You make the call: Spots ▲, Yellowing ■ or Looks healthy ●, and a tape, stake and symbol stay on that stem. Flagged plants glow, so the row's hotspots show at a glance. At the row end you get a summary, a simulated hand-off to an expert (nothing is sent), and a field map of sample soil-moisture and nutrient patterns. You leave a row plan (Water here / Re-check / Soil test) standing in the row.

It is for smallholder growers and extension workers who scout by eye and need to say which plant needs a second look (an assumed audience, untested with growers). We learned to put information on the thing it is about, keep the target leaf unobstructed, label every stand-in loudly, and make mistakes cheap. Everything is simulated, shown in Lens Studio's Preview, and labelled as such.

## Inspiration

A scouting note that says "some yellowing, middle of the row" cannot tell the next person which plant. A grower's real question is "where, exactly?", and glasses can answer it by leaving the mark on the plant. We also wanted to see how much of a real field companion we could build honestly: where today's tools cannot be real (recognition, sensors, a remote expert), we use labelled stand-ins rather than pretend.

## What it does

- **Arrival.** The bed and plants grow in, a ring of light sweeps the row, then the title, a greeting and Start. Notes: "Simulated row · you make the call" and "Nothing is diagnosed or sent".
- **Mark what I see.** Walk up to a plant; one pinch opens a comparison card beside the plant's real target leaf (never over it), with a dashed leader to "this leaf", a healthy reference (synthetic sample) and a "Simulated AI suggestion" such as "Leaf spot · 72% confidence" plus "Confirm with extension officer". Choose Spots, Yellowing or Looks healthy. You can disagree; the suggestion never sets the mark.
- **Marker trail and row hotspots.** Marks are coloured tape, a stake and a shape symbol (▲ ■ ●), so nothing depends on colour alone. Flagged plants grow a glowing beacon: a trail as you walk, and tall hotspots in the summary ("Look back: flagged plants glow").
- **Recovery.** Back leaves nothing; a wrong mark can be changed or cleared.
- **Summary.** Where you stand at the row end: count, a pip per plant, and the flagged plants.
- **Ask an expert.** A simulated hand-off ("Your marks only · no photos", "Demo only · nothing is sent").
- **Field map.** Sample soil-moisture bands on the bed (Dry / OK / Wet); the drip line glows on the dry section ("Section 2 is dry: water there"). The nutrient view says "Possible nitrogen pattern near plant 4 → get a soil test". Never a dosage.
- **Leave row plan.** Stakes with tags stay in the row, with a finale of four bursts 0.28 s apart over rising bells.
- **Scout again**, with a confirm so a stray pinch cannot wipe the row.
- **Sound instead of haptics:** open, mark, summary, confirm, map, arrival, finale, and a quiet wind-and-birds ambience.

## What is real and what is simulated

Real in Preview: the walking and pinch interaction, the marks, the summary, undo and clear, the tests. Stand-ins, all labelled in the Lens: leaf recognition (a pinch you make yourself), the AI suggestion (a fixed table), the soil and nutrient values (sample data), the expert hand-off (nothing is sent), the plants and symptom images (synthetic), and the "real" surroundings (Lens Studio's Evening Outdoor Preview scene, a simulated scene). Not tested: real glasses, real fields, real growers.

## How we built it

Claude (Claude Code) agents built it through the Lens Studio MCP, directed by Saurabh. The agents read CLAD's skills from the plugin cache and drove Lens Studio over its local MCP server (`ExecuteEditorCode` for imports, `VirtualScene` apply for the scene, `PreviewPanelTool` for the Preview scene and screenshots, `run_leaf_scenario` for tests).

- **Scene and UI:** the scene was applied as `VirtualScene` payloads from small Python scripts; the UI uses UIKit buttons on the Spectacles Interaction Kit.
- **Logic:** `RowSession.ts` is a pure TypeScript model (it also runs under Node: 9 tests). `LeafRow.ts` is the scene controller.
- **Assets:** a procedural chilli row and target leaves modelled in headless Blender 5.2.3 from a CC0 ambientCG leaf scan and Poly Haven soil. Symptom images are painted onto the scan and are labelled synthetic. The one hero potted chilli came from a FLUX.2-pro concept image (Azure AI Foundry), turned into a mesh with TRELLIS (Hugging Face Space, MIT), then cleaned and potted in Blender.
- **Sound:** every cue and the ambience were synthesised locally with CLAD's `build-sfx`.
- **LEAF:** four scenarios drive the full loop by pinching the real buttons through the SIK interactor; a fifth is built to fail, to prove the harness can fail. [Pass status: see `lens-source/verification.md`; refresh before submitting.]
- **Fonts and packages:** Atkinson Hyperlegible (SIL OFL); Snap's InteractionKit, UIKit and Leaf packages.

## Challenges we ran into

- **Keeping the leaf clear.** A card over the leaf would hide what the grower is judging. We left a free slot on each plant's aisle side and placed the card beside it, with a dashed leader.
- **Black is transparent on SPECS.** We kept every asset mid-to-bright and used shape plus word rather than colour alone.
- **One pinch landing twice.** We added a short lock after every change and a rest on a just-marked plant.
- **Testing walking.** LEAF cannot walk, so tests stand in for walking by focusing a plant, and walk-to-focus is checked by hand in Preview.
- **Imported scale.** glTF roots arrive ×100 (metres to centimetres), so animations multiply each object's authored scale.
- **Honest AI.** A convincing fixed "AI suggestion" is risky, so it is labelled, secondary, and always says to confirm with an extension officer.

## Accomplishments we're proud of

- One idea a stranger gets in seconds: the mark sits on the stem, and the row's hotspots show at a glance.
- A complete product loop: arrival, core loop, recovery, summary, next steps, try again.
- Every simulated element is labelled in the Lens itself.
- Tests drive the whole loop by pinch, including a negative control that failed as designed.
- All sounds are generated locally; no sample libraries.

## What we learned

Put the information on the thing it is about. Keep what the user is judging unobstructed. With no haptics, pair every action with a sound and a visible change. Design for a display where black disappears. Make the big reset hard and the small mistake cheap. Labelling stand-ins makes a product more trustworthy. A test you have never seen fail proves little.

## What's next

- A real on-device recognition model, validated with agronomists, with the suggestion still advisory.
- Real soil sensor and weather data in place of sample values.
- A real hand-off channel to an extension officer, with consent for sharing.
- Multiple rows and saving between visits, to compare this week's row with last week's.
- Tests on real glasses with growers: comfort, outdoor brightness and local language.

## Built with

SPECS, Lens Studio 5.25.1, TypeScript, Spectacles Interaction Kit, UIKit, LEAF, the Lens Studio MCP, CLAD (`ls-clad` 1.1.0, incl. `build-sfx`), Claude (Claude Code), Blender 5.2.3, Python, Node, glTF, Azure AI Foundry (FLUX.2-pro), TRELLIS on Hugging Face, ambientCG (CC0), Poly Haven (CC0), Atkinson Hyperlegible (OFL).

## AI assistance disclosure (also in the README)

We used Claude (Claude Code) agents for the TypeScript, the Blender and glTF generators, the test scenarios and the documents, and FLUX.2-pro plus TRELLIS for the hero potted chilli. Saurabh directed the work and reviews it. Pre-existing code or work in the Lens: none. Third-party material is listed in `evidence/CREDITS.md`. Idea sources only: Saurabh's Meta VR kit design lessons and his earlier team project Ink and Ivory. We copied no code or assets from them.

## Links

- Demo video (public YouTube, under 3 min): [not yet recorded or uploaded]
- Repository: [not yet pushed. Needs Saurabh's go-ahead; private repos must be shared with the Devpost-listed reviewers]
- README: `lens-source/README.md`; planning docs: `devpost/`.

## Upload-description disclosures (for the video's YouTube text, not the film)

AI-generated narration voice [if used]; Lens Studio Preview recording (mouse and keyboard stand in for hands and walking); some takes may be joined or trimmed [update after the cut]; all plants, symptoms, AI suggestions, soil values and the expert hand-off are simulated, as labelled in the Lens.

## Submit checklist (mirrors SUBMISSION.md)

- [ ] Demo video, public on YouTube, under 3 min, with a Lens Studio Preview recording
- [ ] Repo with the Lens Studio project, `devpost/` and a README someone else can set up from
- [ ] Short description (above)
- [ ] AI-assistance disclosure (above and in the README)
- [ ] Submit before the deadline (2026-12-08 03:30 IST), ideally by 02:45. Needs Saurabh's go-ahead for the push, the upload and the submit
