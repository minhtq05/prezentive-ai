import type { RenderedVideo } from "@/types/editor-types";
import { api, remotionApiClient } from "./clients-api";

export const renderApi = {
  async renderProject(projectId: string): Promise<any> {
    const res = await remotionApiClient.post<any>(`/render/${projectId}`, {
      responseType: "blob",
    });
    return res.data;
  },

  async fetchRenderedVideos(projectId: string): Promise<RenderedVideo[]> {
    const res = await api.get<RenderedVideo[]>(`/render/${projectId}`);
    return res.data;
  },
};
