import {
  NewScene,
  NewSceneElement,
  UpdatedScene,
  UpdatedSceneElement,
} from "@/types/api/scenes-types";
import type { Scene, SceneElement } from "@/types/editor-types";
import { api } from "./clients-api";

export const scenesApi = {
  async fetchScenesFromProject(id: string): Promise<Scene[]> {
    const res = await api.get<Scene[]>(`/projects/${id}/scenes`);
    return res.data;
  },

  async addScene(projectId: string, scene: NewScene): Promise<Scene> {
    const res = await api.post<Scene>(`/projects/${projectId}/scenes`, scene);
    return res.data;
  },

  async updateScene(sceneId: string, updates: UpdatedScene): Promise<Scene> {
    const res = await api.patch<Scene>(`/projects/scenes/${sceneId}`, updates);
    return res.data;
  },

  async deleteScene(id: string): Promise<Scene> {
    const res = await api.delete<Scene>(`/projects/scenes/${id}`);
    return res.data;
  },

  async restoreScene(id: string): Promise<Scene> {
    const res = await api.patch<Scene>(`/projects/scenes/restore/${id}`);
    return res.data;
  },

  async addSceneElement(
    sceneId: string,
    sceneElement: NewSceneElement,
    file: File | null = null
  ): Promise<SceneElement> {
    if (file) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("data", JSON.stringify(sceneElement));

      const res = await api.post<SceneElement>(
        `/projects/scenes/${sceneId}/elements`,
        formData
      );
      return res.data;
    }

    const res = await api.post<SceneElement>(
      `/projects/scenes/${sceneId}/elements`,
      sceneElement
    );
    return res.data;
  },

  async updateSceneElement(
    elementId: string,
    updates: UpdatedSceneElement
  ): Promise<SceneElement> {
    const res = await api.patch<SceneElement>(
      `/projects/scenes/elements/${elementId}`,
      updates
    );
    return res.data;
  },

  async deleteSceneElement(elementId: string): Promise<SceneElement> {
    const res = await api.delete<SceneElement>(
      `/projects/scenes/elements/${elementId}`
    );
    return res.data;
  },

  async restoreSceneElement(elementId: string): Promise<SceneElement> {
    const res = await api.patch<SceneElement>(
      `/projects/scenes/elements/restore/${elementId}`
    );
    return res.data;
  },
};
