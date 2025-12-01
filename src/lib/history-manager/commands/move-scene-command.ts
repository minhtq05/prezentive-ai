import { scenesApi } from "@/lib/api/scenes-api";
import { useEditorStore } from "@/stores/editor-store";
import { Command, Scene } from "@/types/editor-types";

export default class MoveSceneCommand implements Command {
  private scene: Scene;
  private newSceneNumber: number;
  private prevSceneNumber: number;

  constructor(scene: Scene, newSceneNumber: number) {
    this.scene = scene;
    this.newSceneNumber = newSceneNumber;
    this.prevSceneNumber = scene.sceneNumber;
  }

  async execute(): Promise<void> {
    useEditorStore
      .getState()
      .optimisticMoveScene(this.prevSceneNumber, this.newSceneNumber);
    await scenesApi.updateScene(this.scene.id, {
      sceneNumber: this.newSceneNumber,
    });
  }
  async undo(): Promise<void> {
    useEditorStore
      .getState()
      .optimisticMoveScene(this.newSceneNumber, this.prevSceneNumber);
    await scenesApi.updateScene(this.scene.id, {
      sceneNumber: this.prevSceneNumber,
    });
  }
}
