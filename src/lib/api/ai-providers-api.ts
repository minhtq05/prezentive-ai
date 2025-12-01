import { AIProvider } from "@/types/ai-providers-types";
import { api } from "./clients-api";

export const aiProvidersApi = {
  async fetchAIProviders(): Promise<AIProvider[]> {
    try {
      const res = await api.get<AIProvider[]>("/ai-providers");
      return res.data;
    } catch (error: any) {
      throw new Error(error.message || "Failed to fetch AI providers");
    }
  },
};
