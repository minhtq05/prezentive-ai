import { scenesApi } from "@/lib/api/scenes-api";
import { useEditorStore } from "@/stores/editor-store";
import { Command, SceneElement } from "@/types/editor-types";

export default class DeleteSceneElementCommand implements Command {
  private element: SceneElement;

  constructor(element: SceneElement) {
    this.element = element;
  }

  async execute(): Promise<void> {
    useEditorStore.getState().optimisticDeleteSceneElement(this.element.id);
    await scenesApi.deleteSceneElement(this.element.id);
  }

  async undo(): Promise<void> {
    useEditorStore.getState().optimisticRestoreSceneElement(this.element);
    await scenesApi.restoreSceneElement(this.element.id);
  }
}
