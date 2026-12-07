import { Button } from "UIKit.lspkg/Scripts/Components/Button/Button";
import { addContentToElement } from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory";
import { referenceLabel, samples, ScoutSession, simulationLabel } from "./ScoutSession";

/** Scene bindings for an editor-created SPECS project with UI Kit 4. */
@component
export class LeafScout extends BaseScriptComponent {
  @input sampleA!: SceneObject;
  @input sampleB!: SceneObject;
  @input back!: SceneObject;
  @input record!: SceneObject;
  @input flag!: SceneObject;
  @input cancel!: SceneObject;
  @input confirm!: SceneObject;

  @input plant!: SceneObject;
  @input plantControls!: SceneObject;
  @input comparison!: SceneObject;
  @input confirmationControls!: SceneObject;
  @input comparisonControls!: SceneObject;
  @input comparedLeafA!: SceneObject;
  @input comparedLeafB!: SceneObject;
  @input observedA!: SceneObject;
  @input observedB!: SceneObject;
  @input reviewA!: SceneObject;
  @input reviewB!: SceneObject;

  @input simulation!: Text;
  @input reference!: Text;
  @input sampleLabel!: Text;
  @input confirmationText!: Text;
  @input status!: Text;

  private readonly session = new ScoutSession();

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => {
      this.bind(this.sampleA, "Sample A", 12, () => this.session.select("A"));
      this.bind(this.sampleB, "Sample B", 12, () => this.session.select("B"));
      this.bind(this.back, "Back", 8, () => this.session.back());
      this.bind(this.record, "Record observation", 16, () => this.session.request("observed"));
      this.bind(this.flag, "Flag for review", 14, () => this.session.request("review"));
      this.bind(this.cancel, "Cancel", 10, () => this.session.cancel());
      this.bind(this.confirm, "Confirm", 10, () => this.session.confirm());

      this.simulation.text = simulationLabel;
      this.reference.text = referenceLabel;
      this.render();
    });
  }

  private bind(host: SceneObject, label: string, width: number, action: () => void): void {
    const button = host.createComponent(Button.getTypeName()) as Button;
    button.setVariant({ theme: "System3", shape: "Rectangle", style: "Primary" });
    button.size = new vec3(width, 4.2, 0.8);
    button.initialize();
    addContentToElement(host, { text: label });
    const unsubscribe = button.onTriggerUp.add(() => {
      action();
      this.render();
    });
    this.createEvent("OnDestroyEvent").bind(unsubscribe);
  }

  private render(): void {
    const screen = this.session.screen;
    this.plant.enabled = screen.kind === "plant";
    this.plantControls.enabled = screen.kind === "plant";
    this.comparison.enabled = screen.kind !== "plant";
    this.comparisonControls.enabled = screen.kind === "compare";
    this.confirmationControls.enabled = screen.kind === "confirm";
    this.comparedLeafA.enabled = screen.kind !== "plant" && screen.sample === "A";
    this.comparedLeafB.enabled = screen.kind !== "plant" && screen.sample === "B";

    if (screen.kind !== "plant") {
      const sample = samples[screen.sample];
      this.sampleLabel.text = `${sample.label} · ${sample.feature}`;
    }

    if (screen.kind === "confirm") {
      const sample = samples[screen.sample].label;
      this.confirmationText.text = screen.mark === "review"
        ? `Flag ${sample} for review in this session?`
        : `Record an observation for ${sample}?`;
    }

    this.observedA.enabled = this.session.markFor("A") === "observed";
    this.observedB.enabled = this.session.markFor("B") === "observed";
    this.reviewA.enabled = this.session.markFor("A") === "review";
    this.reviewB.enabled = this.session.markFor("B") === "review";
    this.status.text = this.session.status;
  }
}
