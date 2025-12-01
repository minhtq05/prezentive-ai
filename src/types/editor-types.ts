import type { CSSProperties } from "react";
import { Prettify } from "./prettify";

export type SceneElement = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  deletedAt: Date | null;
  sceneId: string;
  elementNumber: number;
  elementData: SceneElementData;
  fromSecond: number;
  toSecond: number;
};

export type Scene = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  durationInSeconds: number;
  deletedAt: Date | null;
  projectId: string;
  sceneNumber: number;
  script: string;
  sceneElements: SceneElement[];
};

export interface SceneTextData {
  type: "text";
  innerHTML: string;
  style: CSSProperties;
  enterAnimation: string;
  exitAnimation: string;
}

export interface SceneImageData {
  type: "image";
  src: string;
  style: CSSProperties;
  enterAnimation: string;
  exitAnimation: string;
}

export interface SceneVideoData {
  type: "video";
  src: string;
  style: CSSProperties;
  enterAnimation: string;
  exitAnimation: string;
}

export type SceneElementData = Prettify<
  SceneTextData | SceneImageData | SceneVideoData
>;

export interface RenderedVideo {
  id: string;
  userId: string;
  projectId: string;
  title: string;
  originalFilename: string;
  createdAt: Date;
  sizeBytes: number;
  metadata: {
    durationInSeconds: number;
  };
}

export interface Command {
  execute(): Promise<void>;
  undo(): Promise<void>;
}
