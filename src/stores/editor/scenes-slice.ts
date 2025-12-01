import { scenesApi } from "@/lib/api/scenes-api";
import executeWithErrorHandler from "@/lib/error-handler";
import {
  AddSceneCommand,
  AddSceneElementCommand,
  DeleteSceneCommand,
  DeleteSceneElementCommand,
  MoveSceneCommand,
  MoveSceneElementCommand,
  UpdateSceneCommand,
  UpdateSceneElementCommand,
} from "@/lib/history-manager/commands";
import { arrayMoveImmutable } from "@/lib/utils/array-move";
import {
  NewScene,
  NewSceneElement,
  UpdatedScene,
  UpdatedSceneElement,
} from "@/types/api/scenes-types";
import type { Scene, SceneElement } from "@/types/editor-types";
import { Prettify } from "@/types/prettify";
import type { StateCreator } from "zustand";
import type { EditorStore } from "../editor-store";

// TODO: only validate scenes when needed

export interface ScenesSlice {
  scenes: Scene[];

  sceneIdToSceneIndex: Map<string, number>;
  elementIdToSceneIndex: Map<string, number>;

  revalidateScenes: () => Promise<void>;
  addScene: (scene: NewScene) => Promise<void>;
  optimisticMoveScene: (from: number, to: number) => void;
  moveScene: (sceneId: string, newSceneNumber: number) => void;
  optimisticUpdateScene: (
    scene: Scene,
    updates: Prettify<Omit<UpdatedScene, "sceneNumber">>
  ) => void;
  updateScene: (sceneId: string, updates: UpdatedScene) => Promise<void>;
  optimisticDeleteScene: (sceneId: string) => void;
  optimisticRestoreScene: (scene: Scene) => void;
  deleteScene: (sceneId: string) => Promise<void>;
  addSceneElement: (
    sceneId: string,
    sceneElement: NewSceneElement,
    file?: File | null
  ) => Promise<void>;
  optimisticMoveSceneElement: (
    element: SceneElement,
    from: number,
    to: number
  ) => void;
  moveSceneElement: (elementId: string, newElementNumber: number) => void;
  optimisticUpdateSceneElement: (
    element: SceneElement,
    updates: UpdatedSceneElement
  ) => void;
  updateSceneElement: (elementId: string, updates: UpdatedSceneElement) => void;
  optimisticDeleteSceneElement: (elementId: string) => void;
  optimisticRestoreSceneElement: (element: SceneElement) => void;
  deleteSceneElement: (elementId: string, isMedia?: boolean) => void;
  bringElementForward: (sceneId: string, elementId: string) => Promise<void>;
  bringElementToFront: (sceneId: string, elementId: string) => Promise<void>;
  sendElementBackward: (sceneId: string, elementId: string) => Promise<void>;
  sendElementToBack: (sceneId: string, elementId: string) => Promise<void>;
}

export const createScenesSlice: StateCreator<
  EditorStore,
  [],
  [],
  ScenesSlice
> = (set, get) => ({
  scenes: [],
  sceneIdToSceneIndex: new Map(),
  elementIdToSceneIndex: new Map(),

  // TODO: undo currently not calling revalidate()

  revalidateScenes: async () => {
    await executeWithErrorHandler(async () => {
      const { project } = get();
      const newScenes = await scenesApi.fetchScenesFromProject(project!.id);
      set({
        scenes: newScenes.map((scene) => ({
          ...scene,
          sceneElements: [...scene.sceneElements].sort(
            (a, b) => a.elementNumber - b.elementNumber
          ),
        })),
      });
    });
  },

  addScene: async (scene) => {
    await executeWithErrorHandler(
      async () => {
        const cmd = new AddSceneCommand(scene);
        await get().history.executeCommand(cmd);
      },
      async () => {
        await get().revalidateScenes();
      }
    );
  },

  optimisticMoveScene: (fromSceneNumber: number, toSceneNumber: number) => {
    set((state) => ({
      scenes: arrayMoveImmutable(
        state.scenes,
        fromSceneNumber,
        toSceneNumber
      ).map((s, sceneNumber) => ({ ...s, sceneNumber })),
    }));
  },

  moveScene: async (sceneId, newSceneNumber) => {
    const { scenes } = get();
    const scene = scenes.find((s) => s.id === sceneId);
    if (scene) {
      await executeWithErrorHandler(
        async () => {
          const cmd = new MoveSceneCommand(scene, newSceneNumber);
          await get().history.executeCommand(cmd);
        },
        async () => {
          await get().revalidateScenes();
        }
      );
    }
  },

  optimisticUpdateScene: (scene, updates) => {
    set((state) => ({
      scenes: state.scenes.map((s) =>
        s.id === scene.id
          ? {
              ...s,
              ...updates,
            }
          : s
      ),
    }));
  },

  updateScene: async (sceneId, updates) => {
    const { scenes } = get();
    const scene = scenes.find((s) => s.id === sceneId);
    if (scene) {
      await executeWithErrorHandler(
        async () => {
          const cmd = new UpdateSceneCommand(scene, updates);
          await get().history.executeCommand(cmd);
        },
        async () => {
          await get().revalidateScenes();
        }
      );
    }
  },

  optimisticDeleteScene: (sceneId) => {
    set((state) => ({
      scenes: state.scenes
        .filter((scene) => scene.id !== sceneId)
        .map((scene, sceneNumber) => ({
          ...scene,
          sceneNumber,
        })),
    }));
  },

  optimisticRestoreScene: (scene) => {
    set((state) => ({
      scenes: [
        ...state.scenes.slice(0, scene.sceneNumber),
        scene,
        ...state.scenes.slice(scene.sceneNumber),
      ].map((s, sceneNumber) => ({ ...s, sceneNumber })),
    }));
  },

  deleteScene: async (sceneId) => {
    const { scenes } = get();
    const scene = scenes.find((s) => s.id === sceneId);
    if (scene) {
      await executeWithErrorHandler(
        async () => {
          const cmd = new DeleteSceneCommand(scene);
          await get().history.executeCommand(cmd);
        },
        async () => {
          await get().revalidateScenes();
        }
      );
    }
  },

  addSceneElement: async (sceneId, sceneElement, file = null) => {
    await executeWithErrorHandler(
      async () => {
        const cmd = new AddSceneElementCommand(sceneId, sceneElement, file);
        await get().history.executeCommand(cmd);
      },
      async () => {
        await get().revalidateScenes();
      }
    );
  },

  optimisticMoveSceneElement: (element, from, to) => {
    set((state) => ({
      scenes: state.scenes.map((scene) =>
        scene.id === element.sceneId
          ? {
              ...scene,
              sceneElements: arrayMoveImmutable(
                scene.sceneElements,
                from,
                to
              ).map((el, elementNumber) => ({ ...el, elementNumber })),
            }
          : scene
      ),
    }));
  },

  // TODO: Store a map for elementId -> sceneId
  moveSceneElement: async (elementId, newElementNumber) => {
    const { scenes } = get();
    const sceneWithElement = scenes.find((s) =>
      s.sceneElements.some((el) => el.id === elementId)
    );
    let element = null;
    if (sceneWithElement) {
      element = sceneWithElement.sceneElements.find(
        (el) => el.id === elementId
      );
    }
    if (element) {
      await executeWithErrorHandler(
        async () => {
          const cmd = new MoveSceneElementCommand(element, newElementNumber);
          await get().history.executeCommand(cmd);
        },
        async () => {
          get().revalidateScenes();
        }
      );
    }
  },

  optimisticUpdateSceneElement: (element, updates) => {
    set((state) => ({
      scenes: state.scenes.map((s) =>
        s.id === element.sceneId
          ? {
              ...s,
              sceneElements: s.sceneElements.map((el) =>
                el.id === element.id ? { ...el, ...updates } : el
              ),
            }
          : s
      ),
    }));
  },

  updateSceneElement: async (elementId, updates) => {
    const { scenes } = get();
    const sceneWithElement = scenes.find((s) =>
      s.sceneElements.some((el) => el.id === elementId)
    );
    let element = null;
    if (sceneWithElement) {
      element = sceneWithElement.sceneElements.find(
        (el) => el.id === elementId
      );
    }
    if (element) {
      await executeWithErrorHandler(
        async () => {
          const cmd = new UpdateSceneElementCommand(element, updates);
          await get().history.executeCommand(cmd);
        },
        async () => {
          await get().revalidateScenes();
        }
      );
    }
  },

  optimisticDeleteSceneElement: (elementId) => {
    get().selectObject(null);
    set((state) => ({
      scenes: state.scenes.map((scene) => ({
        ...scene,
        sceneElements: scene.sceneElements.filter(
          (element) => element.id !== elementId
        ),
      })),
    }));
  },

  optimisticRestoreSceneElement(element) {
    set((state) => ({
      scenes: state.scenes.map((s) =>
        s.id === element.sceneId
          ? {
              ...s,
              sceneElements: [
                ...s.sceneElements.slice(0, element.elementNumber),
                element,
                ...s.sceneElements.slice(element.elementNumber),
              ],
            }
          : s
      ),
    }));
  },

  deleteSceneElement: async (elementId) => {
    const { scenes } = get();
    const sceneWithElement = scenes.find((s) =>
      s.sceneElements.some((el) => el.id === elementId)
    );
    let element = null;
    if (sceneWithElement) {
      element = sceneWithElement.sceneElements.find(
        (el) => el.id === elementId
      );
    }
    if (element) {
      await executeWithErrorHandler(
        async () => {
          const cmd = new DeleteSceneElementCommand(element);
          await get().history.executeCommand(cmd);
        },
        async () => {
          await get().revalidateScenes();
        }
      );
    }
  },

  bringElementForward: async (sceneId, elementId) => {
    const targetScene = get().scenes.find((s) => s.id === sceneId);
    if (!targetScene) return;
    const elements = targetScene.sceneElements;
    const currentElement = elements.find((el) => el.id === elementId);
    if (!currentElement || currentElement.elementNumber === elements.length - 1)
      return;

    await executeWithErrorHandler(
      async () => {
        const cmd = new MoveSceneElementCommand(
          currentElement,
          currentElement.elementNumber + 1
        );
        await get().history.executeCommand(cmd);
      },
      async () => {
        get().revalidateScenes();
      }
    );
  },

  bringElementToFront: async (sceneId, elementId) => {
    const targetScene = get().scenes.find((s) => s.id === sceneId);
    if (!targetScene) return;
    const elements = targetScene.sceneElements;
    const currentElement = elements.find((el) => el.id === elementId);
    if (!currentElement || currentElement.elementNumber === elements.length - 1)
      return;

    await executeWithErrorHandler(
      async () => {
        const cmd = new MoveSceneElementCommand(
          currentElement,
          elements.length - 1
        );
        await get().history.executeCommand(cmd);
      },
      async () => {
        get().revalidateScenes();
      }
    );
  },

  sendElementBackward: async (sceneId, elementId) => {
    const targetScene = get().scenes.find((s) => s.id === sceneId);
    if (!targetScene) return;

    const elements = targetScene.sceneElements;
    const currentElement = elements.find((el) => el.id === elementId);
    if (!currentElement || currentElement.elementNumber === 0) return;

    await executeWithErrorHandler(
      async () => {
        const cmd = new MoveSceneElementCommand(
          currentElement,
          currentElement.elementNumber - 1
        );
        await get().history.executeCommand(cmd);
      },
      async () => {
        get().revalidateScenes();
      }
    );
  },

  sendElementToBack: async (sceneId, elementId) => {
    const targetScene = get().scenes.find((s) => s.id === sceneId);
    if (!targetScene) return;

    const elements = targetScene.sceneElements;
    const currentElement = elements.find((el) => el.id === elementId);
    if (!currentElement || currentElement.elementNumber === 0) return;

    await executeWithErrorHandler(
      async () => {
        const cmd = new MoveSceneElementCommand(currentElement, 0);
        await get().history.executeCommand(cmd);
      },
      async () => {
        get().revalidateScenes();
      }
    );
  },
});
