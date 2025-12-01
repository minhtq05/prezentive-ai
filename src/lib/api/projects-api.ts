import type { LlmChatSession, Project } from "@/types/projects-types";
import { API_BASE, api } from "./clients-api";

export const projectsApi = {
  async fetchProjects(): Promise<Project[]> {
    const res = await api.get<Project[]>("/projects");
    return res.data;
  },

  async createProject(project: {
    title: string;
    description: string;
    isPublic: boolean;
    isTemplate: boolean;
    fps: number;
    orientation: "landscape" | "portrait";
  }): Promise<Project> {
    try {
      const res = await api.post<Project>("/projects", project);
      return res.data;
    } catch (error: any) {
      throw new Error(error.message || "Failed to create new project");
    }
  },

  async updateProject(id: string, updates: Partial<Project>): Promise<Project> {
    try {
      const res = await api.post<Project>(`/projects/${id}`, updates);
      return res.data;
    } catch (error: any) {
      throw new Error(error.message || "Failed to update project");
    }
  },

  async deleteProject(id: string): Promise<Project> {
    const res = await api.post(`/projects/${id}/delete`);
    return res.data;
  },

  async restoreProject(id: string): Promise<Project> {
    try {
      const res = await api.post<Project>(`/projects/${id}/restore`);
      return res.data;
    } catch (error: any) {
      throw new Error(error.message || "Failed to restore project");
    }
  },

  async fetchProject(id: string): Promise<Project> {
    try {
      const res = await api.get<Project>(`/projects/${id}`);
      return res.data;
    } catch (error: any) {
      throw new Error(error.message || "Failed to fetch project");
    }
  },

  async fetchChatHistory(id: string): Promise<LlmChatSession[]> {
    try {
      const res = await api.get<LlmChatSession[]>(
        `/projects/${id}/llm/chat-history`
      );
      return res.data;
    } catch (error: any) {
      throw new Error(error.message || "Failed to fetch chat history");
    }
  },

  async enableProjectAsTemplate(
    id: string,
    isTemplate: boolean
  ): Promise<void> {
    await api.post(`/projects/${id}/enable-as-public-template`, {
      isTemplate,
    });
  },

  getChatEndpoint(id: string): string {
    return `${API_BASE}/projects/${id}/llm/chat-generate`;
  },
};
