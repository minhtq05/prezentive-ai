import { SceneLayout } from "@/types/design-types";
import { api } from "./clients-api";

export const designApi = {
  async fetchSceneLayouts(): Promise<SceneLayout[]> {
    const res = await api.get<SceneLayout[]>("/designs/scene-layouts");
    return res.data;
  },
};
