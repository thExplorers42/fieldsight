import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import { findInteractableByName } from "Leaf.lspkg/Interactors/InteractableUtils";
import { findSceneObjectByName, nextFrame } from "Leaf.lspkg/Utils/common/Utils";

export function sceneObject(name: string): SceneObject {
  const object = findSceneObjectByName(name);
  if (!object) throw new Error(`Missing scene object: ${name}`);
  return object;
}

export function textOn(name: string): string {
  const text = sceneObject(name).getComponent("Component.Text");
  if (!text) throw new Error(`Missing Text component: ${name}`);
  return text.text;
}

export class ScoutInput {
  private readonly interactor = new DefaultLeafInteractor();

  async click(name: string): Promise<void> {
    const target = findInteractableByName(name);
    if (!target) throw new Error(`Missing Interactable: ${name}`);
    await this.interactor.trigger(target);
    await nextFrame();
  }
}
