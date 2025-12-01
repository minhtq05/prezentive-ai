import { LLMModel } from "@/types/llm-models-types";
import { api } from "./clients-api";

export const llmModelsApi = {
  async fetchLLMModels(): Promise<LLMModel[]> {
    try {
      const res = await api.get<LLMModel[]>("/llm-models");
      return res.data;
    } catch (error: any) {
      throw new Error(error.message || "Failed to fetch LLM models");
    }
  },
};
