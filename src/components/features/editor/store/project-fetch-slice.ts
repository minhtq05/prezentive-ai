import { projectsApi, scenesApi } from "@/lib/api/api";
import executeWithErrorHandler from "@/lib/error-handler";
import type { EditorStore } from "@/stores/editor-store";
import type { Project, ProjectOrientation } from "@/types/projects-types";
import type { StateCreator } from "zustand";

export interface ProjectMetadataSlice {
  project: Project | null;
  orientation: ProjectOrientation | null;

  resetEditorStates: () => void;
  initializeProject: (id: string) => Promise<void>;
}

export const createProjectMetadataSlice: StateCreator<
  EditorStore,
  [],
  [],
  ProjectMetadataSlice
> = (set, get) => ({
  project: null,
  orientation: null,

  resetEditorStates: () => {
    const { selectObject } = get();
    selectObject(null);
    set({
      project: null,
      orientation: null,
    });
  },

  initializeProject: async (projectId) => {
    await executeWithErrorHandler(async () => {
      get().resetEditorStates();
      const [project, scenes] = await Promise.all([
        projectsApi.fetchProject(projectId),
        scenesApi.fetchScenesFromProject(projectId),
      ]);

      set({
        project: project,
        orientation: {
          fps: project.fps,
          width: project.width,
          height: project.height,
          durationInSeconds: project.durationInSeconds,
        },
        scenes: scenes.map((scene) => ({
          ...scene,
          sceneElements: [...scene.sceneElements].sort(
            (a, b) => a.elementNumber - b.elementNumber
          ),
        })), // This will be available when combined with ScenesSlice
      });
    });
  },
});
