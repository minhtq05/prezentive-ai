import { scenesApi } from "@/lib/api/scenes-api";
import { useEditorStore } from "@/stores/editor-store";
import { UpdatedSceneElement } from "@/types/api/scenes-types";
import { Command, SceneElement } from "@/types/editor-types";
import { Prettify } from "@/types/prettify";

export default class UpdateSceneElementCommand implements Command {
  private element: SceneElement;
  private newValues: Prettify<Omit<UpdatedSceneElement, "elementNumber">>;
  private prevValues: Prettify<Omit<UpdatedSceneElement, "elementNumber">>;

  constructor(
    element: SceneElement,
    newValues: Omit<UpdatedSceneElement, "elementNumber">
  ) {
    this.element = element;
    this.newValues = newValues;
    this.prevValues = {};

    for (const key in newValues) {
      // @ts-ignore
      this.prevValues[key] = element[key as keyof SceneElement];
    }
  }

  async execute(): Promise<void> {
    useEditorStore
      .getState()
      .optimisticUpdateSceneElement(this.element, this.newValues);
    await scenesApi.updateSceneElement(this.element.id, this.newValues);
  }
  async undo(): Promise<void> {
    useEditorStore
      .getState()
      .optimisticUpdateSceneElement(this.element, this.prevValues);
    await scenesApi.updateSceneElement(this.element.id, this.prevValues);
  }
}
