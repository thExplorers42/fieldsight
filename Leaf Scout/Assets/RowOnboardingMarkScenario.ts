import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { sleep } from "Leaf.lspkg/Utils/common/Utils";
import { RowDriver, shown, text } from "./RowTestSupport";

/** C1 + C2: onboarding, Start, one pinch per plant leaves a mark on that stem only. */
@component
export class RowOnboardingMarkScenario extends Scenario {
  async run(): Promise<void> {
    const d = new RowDriver();
    try {
      await d.begin();
      expect(shown("Intro")).toBe(true);
      expect(text("IntroNote").includes("Simulated row")).toBe(true);
      expect(text("IntroNote").includes("Nothing is diagnosed")).toBe(true);
      expect(shown("MarkPrompt")).toBe(false);
      await d.press("StartScouting");
      expect(shown("Intro")).toBe(false);
      expect(shown("RowEnd")).toBe(true);

      await d.walkTo(2);
      expect(shown("MarkPrompt")).toBe(true);
      expect(text("MarkCaption").includes("Stand-in for leaf recognition")).toBe(true);
      await d.press("MarkWhatISee");
      expect(shown("Card")).toBe(true);
      expect(shown("Plant2Halo")).toBe(true);
      expect(shown("CardLeader")).toBe(true);
      expect(text("CardTitle")).toBe("Plant 2 · compare to reference");
      expect(shown("CardClear")).toBe(false);

      await d.press("ChooseSpots");
      expect(shown("Card")).toBe(false);
      expect(shown("Plant2Halo")).toBe(false);
      expect(shown("Plant2MarkSpots")).toBe(true);
      expect(text("Plant2MarkText")).toBe("▲ Spots");
      expect(shown("Plant2BeaconSpots")).toBe(true);
      expect(shown("Plant1MarkSpots")).toBe(false);
      expect(shown("Plant3MarkSpots")).toBe(false);
      // the prompt rests ~1.6 s after a mark so the closing pinch cannot land on it (timing-dependent; checked in Preview captures)
      expect(d.row.cues.join(",")).toBe("open,mark"); // sound with every visual change
      await sleep(1800);
      expect(shown("MarkPrompt")).toBe(true); // ...then offers a change without walking away
      expect(text("MarkCaption").includes("Pinch to change")).toBe(true);
    } finally {
      d.end();
    }
  }
}
