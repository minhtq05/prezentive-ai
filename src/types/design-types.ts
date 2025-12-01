import { NewScene } from "./api/scenes-types";

export type SceneLayout = {
  id: string;
  data: Omit<NewScene, "sceneNumber">;
  createdAt: Date;
  updatedAt: Date;
  title: string;
  deletedAt: Date | null;
  order: number;
};
