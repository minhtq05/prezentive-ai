export type Project = {
  id: string;
  title: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  isPublic: boolean | null;
  isTemplate: boolean | null;
  width: number;
  height: number;
  fps: number;
  durationInSeconds: number;
  lastAccessedAt: Date;
  revisionCount: number | null;
  deletedAt: Date | null;
};
export type LlmChatSession = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  title: string;
  deletedAt: Date | null;
  projectId: string;
  isActive: boolean | null;
};
export type ProjectOrientation = {
  fps: number;
  width: number;
  height: number;
  durationInSeconds: number;
};
