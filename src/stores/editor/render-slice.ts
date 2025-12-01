import { renderApi } from "@/lib/api/api";
import { toast } from "sonner";
import type { StateCreator } from "zustand";
import type { EditorStore } from "../editor-store";

export interface RenderSlice {
  renderProject: (refetch: () => void) => Promise<void>;
}

export const createRenderSlice: StateCreator<
  EditorStore,
  [],
  [],
  RenderSlice
> = (set, get) => ({
  renderProject: async (refetch) => {
    const renderPromise = async () => {
      const projectId = get().project!.id;
      await renderApi.renderProject(projectId);
    };

    toast.promise(renderPromise(), {
      loading: "Rendering project...",
      success: "Render completed successfully!",
      error: (error: any) => error?.message || "Failed to render project",
      finally: () => refetch(),
    });
  },
});
