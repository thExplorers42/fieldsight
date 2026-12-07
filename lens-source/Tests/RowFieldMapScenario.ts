import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { RowDriver, shown, text } from "./RowTestSupport";

/**
 * Field companion: the simulated suggestion is labelled and the grower can disagree;
 * the field map shows sample moisture and a nitrogen pattern (never a dose); leaving
 * the row plan puts stakes in the row that stay after going back.
 */
@component
export class RowFieldMapScenario extends Scenario {
  async run(): Promise<void> {
    const d = new RowDriver();
    try {
      await d.begin();
      await d.press("StartScouting");
      await d.press("ReviewRow");
      expect(shown("Summary")).toBe(true);
      expect(shown("AskExpert")).toBe(false); // nothing flagged, nothing to hand off
      expect(shown("OpenMap")).toBe(true);
      await d.press("SummaryBack");

      await d.walkTo(2);
      await d.press("MarkWhatISee");
      expect(text("CardSuggestTitle")).toBe("Simulated AI suggestion");
      expect(text("CardSuggest")).toBe("Leaf spot · 72% confidence");
      expect(text("CardConfirm")).toBe("Confirm with extension officer");
      expect(shown("CardIssueSpots")).toBe(true);
      expect(shown("CardIssueYellowing")).toBe(false);
      await d.press("ChooseHealthy"); // the grower disagrees: their call stands
      expect(text("Plant2MarkText")).toBe("● Looks healthy");
      await d.mark(4, "ChooseYellowing");

      await d.press("ReviewRow");
      await d.press("OpenMap");
      expect(shown("MapPanel")).toBe(true);
      expect(text("MapTitle")).toBe("Water map · sample values");
      expect(text("MapBody").includes("Section 2 is dry")).toBe(true);
      expect(shown("MapStrip2Dry")).toBe(true);
      expect(shown("DripGlow2")).toBe(true);
      expect(shown("DripGlow1")).toBe(false);
      expect(text("MapLabel2")).toBe("Dry · 15%");
      expect(text("MapNote").toLowerCase().includes("sample")).toBe(true);
      expect(d.row.cues[d.row.cues.length - 1]).toBe("map");

      await d.press("MapNutrient");
      expect(text("MapTitle")).toBe("Nutrient map · sample values");
      expect(shown("MapStrip2Dry")).toBe(false);
      expect(shown("MapStrip4LowN")).toBe(true);
      expect(text("MapLabel4").includes("soil test")).toBe(true);
      expect(/\d+\s*(kg|g|ml|l)\b/i.test(text("MapBody") + text("MapLabel4"))).toBe(false); // never a dose

      await d.press("LeavePlan");
      expect(shown("Finish")).toBe(true);
      expect(text("FinishBody").includes("Water section 2")).toBe(true);
      expect(text("FinishBody").includes("Soil test near plant 4")).toBe(true);
      expect(shown("PlanStake2")).toBe(true);
      expect(shown("PlanStake1")).toBe(false);
      expect(text("PlanLabel4")).toBe("Re-check\nSoil test");
      expect(text("Plant4MarkText")).toBe("■ Yellowing · re-check");
      expect(d.row.cues[d.row.cues.length - 1]).toBe("finale");

      await d.press("FinishBack");
      expect(shown("Summary")).toBe(true);
      expect(shown("PlanStake4")).toBe(true); // the plan stays in the row
    } finally {
      d.end();
    }
  }
}
