import { projectsApi } from "@/lib/api/api";
import { LlmChatSession } from "@/types/projects-types";
import { toast } from "sonner";
import type { StateCreator } from "zustand";
import type { EditorStore } from "../editor-store";

const api = {
  fetchChatHistory: projectsApi.fetchChatHistory,
};

export interface LLMChatSlice {
  chatSessions: LlmChatSession[] | null;
  currentChatSession: LlmChatSession | null;

  fetchChatSessions: () => Promise<void>;
}

export const createLLMChatSlice: StateCreator<
  EditorStore,
  [],
  [],
  LLMChatSlice
> = (set, get) => ({
  chatSessions: null,
  currentChatSession: null,

  fetchChatSessions: async () => {
    const project = get().project;
    if (!project) {
      return;
    }
    try {
      const chatHistory = await api.fetchChatHistory(project.id);
      set({ chatSessions: chatHistory });
    } catch (error: any) {
      toast.error(error?.message || "Failed to fetch chat sessions");
    }
  },
});
