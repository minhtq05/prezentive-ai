import { create } from "zustand";
import { devtools } from "zustand/middleware";

import { aiProvidersApi, llmModelsApi } from "@/lib/api/api";
import { AIProvider } from "@/types/ai-providers-types";
import { LLMModel } from "@/types/llm-models-types";
import { toast } from "sonner";

const api = {
  fetchAIProviders: aiProvidersApi.fetchAIProviders,
  fetchLLMModels: llmModelsApi.fetchLLMModels,
};

interface AIProvidersState {
  aiProviders: AIProvider[] | null;
  llmModels: LLMModel[] | null;
  fetchAIProviders: () => Promise<void>;
  fetchLLMModels: () => Promise<void>;
  fetchAllData: () => Promise<void>;
}

export const useAIProvidersStore = create<AIProvidersState>()(
  devtools(
    (set, get) => ({
      aiProviders: null,
      llmModels: null,

      fetchAIProviders: async () => {
        try {
          const aiProviders = await api.fetchAIProviders();
          set({ aiProviders });
          toast.success("AI providers fetched successfully");
        } catch (error: any) {
          const errorMessage = error?.message || "Failed to fetch AI providers";
          toast.error(errorMessage);
        }
      },

      fetchLLMModels: async () => {
        try {
          const llmModels = await api.fetchLLMModels();
          set({ llmModels });
          toast.success("LLM models fetched successfully");
        } catch (error: any) {
          const errorMessage = error?.message || "Failed to fetch LLM models";
          toast.error(errorMessage);
        }
      },

      fetchAllData: async () => {
        try {
          const [aiProviders, llmModels] = await Promise.all([
            api.fetchAIProviders(),
            api.fetchLLMModels(),
          ]);
          set({ aiProviders, llmModels });
          toast.success("Data fetched successfully");
        } catch (error: any) {
          const errorMessage = error?.message || "Failed to fetch data";
          toast.error(errorMessage);
        }
      },
    }),
    {
      name: "ai-providers-store",
    }
  )
);
