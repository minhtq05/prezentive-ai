import HomeButton from "@/components/features/editor/header/components/home-button";
import RenderButton from "@/components/features/editor/header/components/render-video";
import UndoRedoButtons from "@/components/features/editor/header/components/undo-redo-buttons";
import { useEditorStore } from "@/stores/editor-store";

const EditorHeader = () => {
  const project = useEditorStore((state) => state.project)!;

  return (
    <div className="p-2 flex gap-2 items-center">
      <HomeButton />
      <p className="font-semibold">{project.title}</p>
      <UndoRedoButtons />
      <div className="ml-auto">
        <RenderButton />
      </div>
    </div>
  );
};

export default EditorHeader;
