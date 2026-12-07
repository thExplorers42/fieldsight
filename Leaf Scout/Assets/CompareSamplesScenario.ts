import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { sceneObject, ScoutInput, textOn } from "./ScoutTestSupport";

@component
export class CompareSamplesScenario extends Scenario {
  async run(): Promise<void> {
    const input = new ScoutInput();
    expect(textOn("SimulationLabel")).toBe("Simulated plant");
    expect(sceneObject("Comparison").enabled).toBe(false);

    await input.click("SampleA");
    expect(sceneObject("Comparison").enabled).toBe(true);
    expect(textOn("SampleLabel")).toBe("Sample A · Pale leaf edge");
    expect(textOn("ReferenceLabel")).toBe("Reference · Even tone");
    await input.click("Back");
    expect(sceneObject("Comparison").enabled).toBe(false);

    await input.click("SampleB");
    expect(textOn("SampleLabel")).toBe("Sample B · Dark speckles");
    await input.click("Back");
    expect(sceneObject("Comparison").enabled).toBe(false);
  }
}
