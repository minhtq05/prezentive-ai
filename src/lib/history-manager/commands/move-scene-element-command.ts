import { scenesApi } from "@/lib/api/scenes-api";
import { useEditorStore } from "@/stores/editor-store";
import { Command, SceneElement } from "@/types/editor-types";

export default class MoveSceneElementCommand implements Command {
  private element: SceneElement;
  private newElementNumber: number;
  private prevElementNumber: number;

  constructor(element: SceneElement, newElementNumber: number) {
    this.element = element;
    this.newElementNumber = newElementNumber;
    this.prevElementNumber = element.elementNumber;
  }

  async execute(): Promise<void> {
    useEditorStore
      .getState()
      .optimisticMoveSceneElement(
        this.element,
        this.prevElementNumber,
        this.newElementNumber
      );
    await scenesApi.updateSceneElement(this.element.id, {
      elementNumber: this.newElementNumber,
    });
  }
  async undo(): Promise<void> {
    useEditorStore
      .getState()
      .optimisticMoveSceneElement(
        this.element,
        this.newElementNumber,
        this.prevElementNumber
      );
    await scenesApi.updateSceneElement(this.element.id, {
      elementNumber: this.prevElementNumber,
    });
  }
}
