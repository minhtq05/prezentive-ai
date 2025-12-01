export type NewScene = {
  durationInSeconds: number;
  sceneNumber: number;
  sceneElements: {
    elementNumber: number;
    elementData: any;
    fromSecond: number;
    toSecond: number;
  }[];
  script: string;
};

export type UpdatedScene = {
  durationInSeconds?: number | undefined;
  sceneNumber?: number | undefined;
  script?: string | undefined;
};

export type NewSceneElement = {
  elementNumber: number;
  elementData: any;
  fromSecond: number;
  toSecond: number;
};

export type UpdatedSceneElement = {
  elementNumber?: number | undefined;
  elementData?: any;
  fromSecond?: number | undefined;
  toSecond?: number | undefined;
};
