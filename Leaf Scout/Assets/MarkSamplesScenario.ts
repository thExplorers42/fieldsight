import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { sceneObject, ScoutInput, textOn } from "./ScoutTestSupport";

@component
export class MarkSamplesScenario extends Scenario {
  async run(): Promise<void> {
    const input = new ScoutInput();

    await input.click("SampleA");
    await input.click("RecordObservation");
    expect(sceneObject("ObservedA").enabled).toBe(false);
    await input.click("Cancel");
    expect(sceneObject("Comparison").enabled).toBe(true);
    expect(sceneObject("ObservedA").enabled).toBe(false);

    await input.click("RecordObservation");
    await input.click("Confirm");
    expect(sceneObject("Comparison").enabled).toBe(false);
    expect(sceneObject("ObservedA").enabled).toBe(true);
    expect(sceneObject("ReviewA").enabled).toBe(false);

    await input.click("SampleB");
    await input.click("FlagForReview");
    await input.click("Confirm");
    expect(sceneObject("ReviewB").enabled).toBe(true);
    expect(sceneObject("ObservedA").enabled).toBe(true);
    expect(textOn("StatusLabel")).toBe("Sample B · Review flagged · This session");
  }
}
