import { scenesApi } from "@/lib/api/scenes-api";
import { useEditorStore } from "@/stores/editor-store";
import { UpdatedScene } from "@/types/api/scenes-types";
import { Command, Scene } from "@/types/editor-types";
import { Prettify } from "@/types/prettify";

export default class UpdateSceneCommand implements Command {
  private scene: Scene;
  private newValues: Prettify<Omit<UpdatedScene, "sceneNumber">>;
  private prevValues: Prettify<Omit<UpdatedScene, "sceneNumber">>;

  constructor(scene: Scene, newValues: Omit<UpdatedScene, "sceneNumber">) {
    this.scene = scene;
    this.newValues = newValues;
    this.prevValues = {};

    for (const key in newValues) {
      // @ts-ignore
      this.prevValues[key] = scene[key as keyof Scene];
    }
  }

  async execute(): Promise<void> {
    useEditorStore.getState().optimisticUpdateScene(this.scene, this.newValues);
    await scenesApi.updateScene(this.scene.id, this.newValues);
  }
  async undo(): Promise<void> {
    useEditorStore
      .getState()
      .optimisticUpdateScene(this.scene, this.prevValues);
    await scenesApi.updateScene(this.scene.id, this.prevValues);
  }
}
