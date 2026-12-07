import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import { findInteractableByName } from "Leaf.lspkg/Interactors/InteractableUtils";
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils";
import { LeafRow } from "./LeafRow";

export function obj(name: string): SceneObject {
  const object = findSceneObjectByName(name);
  if (!object) throw new Error(`Missing scene object: ${name}`);
  return object;
}

export function text(name: string): string {
  const component = obj(name).getComponent("Component.Text") as Text;
  if (!component) throw new Error(`Missing Text component: ${name}`);
  return component.text;
}

/** True when the object and every ancestor are enabled (what the grower can actually see). */
export function shown(name: string): boolean {
  let object: SceneObject | null = obj(name);
  while (object) {
    if (!object.enabled) return false;
    object = object.getParent();
  }
  return true;
}

/**
 * Drives the row the way the grower does: walking up to a plant is stood in by
 * LeafRow.focus() (walk-to-focus is checked visually in Interactive Preview),
 * and every press is a SIK trigger on the real UI Kit button.
 */
export class RowDriver {
  private readonly interactor = new DefaultLeafInteractor();
  readonly row: LeafRow;

  constructor() {
    const row = LeafRow.instance;
    if (!row) throw new Error("LeafRow is not running");
    this.row = row;
  }

  async begin(): Promise<void> {
    await sleep(1200); // let the Lens finish its OnStart wiring
    this.row.autoFocus = false;
    this.row.resetSession();
    await sleep(900);
  }

  end(): void {
    this.row.autoFocus = true;
  }

  async press(name: string): Promise<void> {
    const target = findInteractableByName(name);
    if (!target) throw new Error(`Missing Interactable: ${name}`);
    await this.interactor.trigger(target);
    await sleep(850); // the Lens ignores presses for 0.7 s after each change
  }

  async walkTo(plant: number): Promise<void> {
    this.row.focus(plant);
    await sleep(300);
  }

  async mark(plant: number, choice: "ChooseSpots" | "ChooseYellowing" | "ChooseHealthy"): Promise<void> {
    await this.walkTo(plant);
    await this.press("MarkWhatISee");
    await this.press(choice);
  }
}
