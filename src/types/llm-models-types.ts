export type LLMModel = {
  id: string;
  userId: string;
  providerId: string;
  name: string;
  apiKey: string;
  maxContextTokens: number;
  createdAt: Date;
  updatedAt: Date;
};
