import type { EditorStore } from "@/stores/editor-store";
import type { StateCreator } from "zustand";

export interface DrawerSlice {
  tab: string | null;

  setTab: (tab: string | null) => void;
}

export const createDrawerSlice: StateCreator<
  EditorStore,
  [],
  [],
  DrawerSlice
> = (set) => ({
  tab: null,

  setTab: (tab: string | null) => {
    set({ tab });
  },
});
