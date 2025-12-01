import type { EditorStore } from "@/stores/editor-store";
import type { Scene, SceneElement } from "@/types/editor-types";
import { Editor } from "@tiptap/react";
import type { StateCreator } from "zustand";

export interface OverlaySlice {
  enableAnimations: boolean;
  selectedObject: SceneElement | null;
  overlay: SceneElement | null;
  overlayModified: boolean;
  richTextEditor: Editor | null;

  setOverlay: (overlay: SceneElement | null, overlayModified: boolean) => void;
  selectObject: (object: SceneElement | null) => void;
  setRichTextEditor: (editor: Editor | null) => void;
  setEnableAnimations: (enable: boolean) => void;
  findSceneForElement: (elementId: string) => Scene | undefined;
  commitOverlayChanges: () => void;
}

export const createOverlaySlice: StateCreator<
  EditorStore,
  [],
  [],
  OverlaySlice
> = (set, get) => ({
  enableAnimations: false,
  selectedObject: null,
  overlay: null,
  overlayModified: false,
  richTextEditor: null,

  setOverlay: (overlay, overlayModified) => {
    set({ overlay, overlayModified });
  },

  selectObject: (object) => {
    set({ selectedObject: object });
    const { setEnableAnimations, commitOverlayChanges } = get();
    setEnableAnimations(false);
    commitOverlayChanges();
  },

  setRichTextEditor: (editor) => {
    set({ richTextEditor: editor });
  },

  setEnableAnimations: (enable: boolean) => {
    set({ enableAnimations: enable });
  },

  findSceneForElement: (elementId: string) => {
    const { scenes } = get();
    return scenes.find((scene) =>
      scene.sceneElements.some((element) => element.id === elementId)
    );
  },

  commitOverlayChanges: () => {
    const {
      selectedObject,
      overlay,
      overlayModified,
      setOverlay,
      updateSceneElement,
      findSceneForElement,
    } = get();
    if (selectedObject) {
      if (overlay && selectedObject.id !== overlay.id) {
        const curScene = findSceneForElement(overlay.id);
        if (curScene && overlayModified) {
          const { elementData, fromSecond, toSecond } = overlay;
          updateSceneElement(overlay.id, {
            elementData,
            fromSecond,
            toSecond,
          });
        }
      }
      setOverlay(selectedObject, false);
    } else {
      if (overlay) {
        // Commit changes for current overlay before clearing
        const prevScene = findSceneForElement(overlay.id);
        if (prevScene && overlayModified) {
          const { elementData, fromSecond, toSecond } = overlay;
          updateSceneElement(overlay.id, {
            elementData,
            fromSecond,
            toSecond,
          });
        }
      }
      setOverlay(null, false);
    }
  },
});
