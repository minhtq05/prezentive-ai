import { scenesApi } from "@/lib/api/scenes-api";
import { useEditorStore } from "@/stores/editor-store";
import { NewScene } from "@/types/api/scenes-types";
import { Command, Scene } from "@/types/editor-types";

export default class AddSceneCommand implements Command {
  private newScene: NewScene;
  private scene: Scene | null = null;

  constructor(newScene: NewScene) {
    this.newScene = newScene;
  }

  async execute(): Promise<void> {
    if (this.scene === null) {
      const projectId = useEditorStore.getState().project!.id;
      this.scene = await scenesApi.addScene(projectId, this.newScene);
    } else {
      useEditorStore.getState().optimisticRestoreScene(this.scene);
      await scenesApi.restoreScene(this.scene.id);
    }
  }

  async undo(): Promise<void> {
    if (this.scene === null) {
      throw new Error("execute() must be ran before undo()");
    }
    useEditorStore.getState().optimisticDeleteScene(this.scene.id);
    await scenesApi.deleteScene(this.scene.id);
  }
}
