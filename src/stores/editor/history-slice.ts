import { CommandHistoryManager } from "@/lib/history-manager/command-history-manager";
import { StateCreator } from "zustand";
import { EditorStore } from "../editor-store";

export interface HistorySlice {
  playerFocused: boolean;
  canUndo: boolean;
  canRedo: boolean;
  history: CommandHistoryManager;
}

export const createHistorySlice: StateCreator<
  EditorStore,
  [],
  [],
  HistorySlice
> = (set, get) => ({
  playerFocused: false,
  canUndo: false,
  canRedo: false,
  history: new CommandHistoryManager(),
});
