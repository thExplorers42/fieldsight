import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { RowDriver, shown, text } from "./RowTestSupport";

/** C4 + C5: row summary, hotspot beacons, simulated hand-off, finish, try again (keep and clear). */
@component
export class RowSummaryHandoffScenario extends Scenario {
  async run(): Promise<void> {
    const d = new RowDriver();
    try {
      await d.begin();
      await d.press("StartScouting");
      await d.mark(1, "ChooseHealthy");
      await d.mark(2, "ChooseSpots");
      await d.mark(4, "ChooseYellowing");
      await d.press("ReviewRow");

      expect(shown("Summary")).toBe(true);
      expect(text("SummaryCount")).toBe("3 of 5 checked · 2 flagged\n2 not checked");
      expect(text("SummaryLines")).toBe("Plant 2 · ▲ Spots\nPlant 4 · ■ Yellowing");
      expect(text("Pip2")).toBe("▲\n2");
      expect(text("Pip3")).toBe("○\n3");
      expect(shown("Plant2BeaconSpots")).toBe(true);
      expect(shown("Plant4BeaconYellowing")).toBe(true);
      expect(shown("Plant1BeaconSpots")).toBe(false);
      expect(text("SummaryNote").includes("simulated")).toBe(true);
      expect(d.row.cues.includes("summary")).toBe(true);

      await d.press("AskExpert");
      expect(shown("Handoff")).toBe(true);
      expect(text("HandoffTitle").includes("simulated")).toBe(true);
      expect(text("HandoffBody").includes("• Plant 4 · Yellowing")).toBe(true);
      expect(text("HandoffBody").includes("no photos")).toBe(true);
      expect(text("HandoffNote").includes("nothing is sent")).toBe(true);
      await d.press("SendHandoff");
      expect(shown("Finish")).toBe(true);
      expect(text("FinishTitle")).toBe("Row 3 scouted");
      expect(text("FinishBody").includes("nothing was sent")).toBe(true);
      expect(d.row.cues[d.row.cues.length - 1]).toBe("finale");

      await d.press("ScoutAgain");
      expect(shown("ConfirmClear")).toBe(true);
      expect(text("ClearText")).toBe("Clear all 3 marks in Row 3\nand start over?");
      await d.press("ClearNo");
      expect(shown("Finish")).toBe(true);
      expect(shown("Plant2MarkSpots")).toBe(true);

      await d.press("ScoutAgain");
      await d.press("ClearYes");
      expect(shown("RowEnd")).toBe(true);
      expect(shown("Plant2MarkSpots")).toBe(false);
      expect(shown("Plant4MarkYellowing")).toBe(false);
      expect(shown("Plant2BeaconSpots")).toBe(false);
    } finally {
      d.end();
    }
  }
}
