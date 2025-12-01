import { scenesApi } from "@/lib/api/scenes-api";
import { useEditorStore } from "@/stores/editor-store";
import { NewSceneElement } from "@/types/api/scenes-types";
import { Command } from "@/types/editor-types";

export default class AddSceneElementCommand implements Command {
  private sceneId: string;
  private sceneElement: NewSceneElement;
  private file: File | null;
  private newSceneElementId: string | null = null;

  constructor(
    sceneId: string,
    sceneElement: NewSceneElement,
    file: File | null = null
  ) {
    this.sceneId = sceneId;
    this.sceneElement = sceneElement;
    this.file = file;
  }

  async execute(): Promise<void> {
    if (this.newSceneElementId === null) {
      const projectId = useEditorStore.getState().project!.id;
      const newSceneElement = await scenesApi.addSceneElement(
        this.sceneId,
        this.sceneElement,
        this.file
      );
      this.newSceneElementId = newSceneElement.id;
      // Clear the file after first execution since we can't re-upload on redo
      this.file = null;
    } else {
      await scenesApi.restoreSceneElement(this.newSceneElementId);
    }
  }

  async undo(): Promise<void> {
    if (this.newSceneElementId === null) {
      throw new Error("execute() must be ran before undo()");
    }
    await scenesApi.deleteSceneElement(this.newSceneElementId);
  }
}
