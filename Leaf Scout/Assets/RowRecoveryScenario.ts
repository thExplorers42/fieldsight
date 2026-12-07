import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { RowDriver, shown, text } from "./RowTestSupport";

/** C3: Back leaves nothing; a wrong mark can be changed or cleared. */
@component
export class RowRecoveryScenario extends Scenario {
  async run(): Promise<void> {
    const d = new RowDriver();
    try {
      await d.begin();
      await d.press("StartScouting");
      await d.walkTo(3);
      await d.press("MarkWhatISee");
      await d.press("CardBack");
      expect(shown("Card")).toBe(false);
      for (const kind of ["Spots", "Yellowing", "Healthy"]) {
        expect(shown(`Plant3Mark${kind}`)).toBe(false);
      }

      await d.mark(3, "ChooseSpots");
      expect(shown("Plant3MarkSpots")).toBe(true);
      await d.walkTo(3);
      expect(text("MarkCaption").includes("Pinch to change")).toBe(true);
      await d.press("MarkWhatISee");
      expect(shown("CardClear")).toBe(true);
      await d.press("ChooseHealthy");
      expect(shown("Plant3MarkSpots")).toBe(false);
      expect(shown("Plant3MarkHealthy")).toBe(true);
      expect(shown("Plant3BeaconSpots")).toBe(false);

      await d.walkTo(3);
      await d.press("MarkWhatISee");
      await d.press("CardClear");
      expect(shown("Card")).toBe(false);
      expect(shown("Plant3MarkHealthy")).toBe(false);
      expect(text("Plant3MarkText")).toBe("");
    } finally {
      d.end();
    }
  }
}
