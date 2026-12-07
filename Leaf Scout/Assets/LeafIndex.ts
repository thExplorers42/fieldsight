import { scenariosIndex } from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator";
import { ScenarioMetadata } from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata";
import { RowOnboardingMarkScenario } from "./RowOnboardingMarkScenario";
import { RowFieldMapScenario } from "./RowFieldMapScenario";
import { RowRecoveryScenario } from "./RowRecoveryScenario";
import { RowSummaryHandoffScenario } from "./RowSummaryHandoffScenario";

/**
 * Row build scenarios. The tabletop base build's compare_samples and mark_samples
 * scenarios passed on 7 Dec 2026 (evidence/leaf-compare.json, evidence/leaf-mark.json)
 * and were retired with the tabletop station.
 */
@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    { id: "row_onboarding_mark", typename: RowOnboardingMarkScenario.getTypeName() },
    { id: "row_recovery", typename: RowRecoveryScenario.getTypeName() },
    { id: "row_summary_handoff", typename: RowSummaryHandoffScenario.getTypeName() },
    { id: "row_field_map", typename: RowFieldMapScenario.getTypeName() },
  ];
}
