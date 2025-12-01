import {
  createOverlaySlice,
  OverlaySlice,
} from "@/components/features/editor/overlay/store/overlay-slice";
import {
  createPlayerSlice,
  PlayerSlice,
} from "@/components/features/editor/player/store/player-slice";
import {
  createProjectMetadataSlice,
  ProjectMetadataSlice,
} from "@/components/features/editor/store/project-fetch-slice";
import {
  createDrawerSlice,
  DrawerSlice,
} from "@/components/features/editor/tabs/store/drawer-slice";
import type { Scene } from "@/types/editor-types";
import { Prettify } from "@/types/prettify";
import { create } from "zustand";
import { createComputed } from "zustand-computed";
import { devtools } from "zustand/middleware";
import { createHistorySlice, HistorySlice } from "./editor/history-slice";
import {
  createLLMChatSlice,
  LLMChatSlice,
} from "./editor/llm-chat-history-slice";
import { createRenderSlice, RenderSlice } from "./editor/render-slice";
import { createScenesSlice, ScenesSlice } from "./editor/scenes-slice";

// Base store without computed properties - used for slice creation
export interface EditorStore
  extends ProjectMetadataSlice,
    ScenesSlice,
    PlayerSlice,
    OverlaySlice,
    DrawerSlice,
    RenderSlice,
    LLMChatSlice,
    HistorySlice {}

export type PrettifyEditorStore = Prettify<EditorStore>;

interface EditorComputedStore {
  durationInSeconds: number;
  currentSceneNumber: number | null;
  currentScene: Scene | null;
}

const computed = createComputed(
  (state: EditorStore): EditorComputedStore => ({
    durationInSeconds: state.scenes.reduce(
      (acc, scene) => acc + scene.durationInSeconds,
      0
    ),

    currentSceneNumber: (() => {
      let sum = 0;
      const { frame, orientation } = state;
      if (frame === null || orientation === null) return null;
      const { fps } = orientation;
      for (let i = 0; i < state.scenes.length; i++) {
        const scene = state.scenes[i];
        sum += scene.durationInSeconds * fps;
        if (sum >= frame + 1) {
          return i;
        }
      }
      return null;
    })(),

    currentScene: (() => {
      let sum = 0;
      const { frame, orientation } = state;
      if (frame === null || orientation === null) return null;
      const { fps } = orientation;
      for (let i = 0; i < state.scenes.length; i++) {
        const scene = state.scenes[i];
        sum += scene.durationInSeconds * fps;
        if (sum >= frame) {
          return scene;
        }
      }
      return null;
    })(),
  })
);

export const useEditorStore = create<EditorStore>()(
  devtools(
    computed((set, get) => ({
      ...createProjectMetadataSlice(set, get, {
        setState: set,
        getState: get,
        subscribe: () => () => {},
        getInitialState: get,
      }),
      ...createScenesSlice(set, get, {
        setState: set,
        getState: get,
        subscribe: () => () => {},
        getInitialState: get,
      }),
      ...createPlayerSlice(set, get, {
        setState: set,
        getState: get,
        subscribe: () => () => {},
        getInitialState: get,
      }),
      ...createOverlaySlice(set, get, {
        setState: set,
        getState: get,
        subscribe: () => () => {},
        getInitialState: get,
      }),
      ...createDrawerSlice(set, get, {
        setState: set,
        getState: get,
        subscribe: () => () => {},
        getInitialState: get,
      }),
      ...createRenderSlice(set, get, {
        setState: set,
        getState: get,
        subscribe: () => () => {},
        getInitialState: get,
      }),
      ...createLLMChatSlice(set, get, {
        setState: set,
        getState: get,
        subscribe: () => () => {},
        getInitialState: get,
      }),
      ...createHistorySlice(set, get, {
        setState: set,
        getState: get,
        subscribe: () => () => {},
        getInitialState: get,
      }),
    })),
    {
      name: "editor-store",
    }
  )
);
