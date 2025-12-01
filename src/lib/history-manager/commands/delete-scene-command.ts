import { scenesApi } from "@/lib/api/scenes-api";
import { useEditorStore } from "@/stores/editor-store";
import { Command, Scene } from "@/types/editor-types";

export default class DeleteSceneCommand implements Command {
  private scene: Scene;

  constructor(scene: Scene) {
    this.scene = scene;
  }

  async execute(): Promise<void> {
    useEditorStore.getState().optimisticDeleteScene(this.scene.id);
    await scenesApi.deleteScene(this.scene.id);
  }

  async undo(): Promise<void> {
    useEditorStore.getState().optimisticRestoreScene(this.scene);
    await scenesApi.restoreScene(this.scene.id);
  }
}
