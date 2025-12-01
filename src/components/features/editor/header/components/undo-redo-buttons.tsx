import { Button } from "@/components/ui/button";
import { useEditorMulti } from "@/lib/store-helper";
import { Redo2, Undo2 } from "lucide-react";
import { startTransition } from "react";

export default function UndoRedoButtons() {
  const { history, canUndo, canRedo, selectObject } = useEditorMulti(
    "history",
    "canUndo",
    "canRedo",
    "selectObject"
  );

  const undo = () => {
    startTransition(async () => {
      selectObject(null);
      await history.undo();
    });
  };

  const redo = () => {
    startTransition(async () => {
      await history.redo();
    });
  };

  return (
    <div>
      <Button
        size="sm"
        variant="ghost"
        className="disabled:cursor-not-allowed"
        disabled={!canUndo}
        onClick={undo}
      >
        <Undo2 />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className="disabled:cursor-not-allowed"
        disabled={!canRedo}
        onClick={redo}
      >
        <Redo2 />
      </Button>
    </div>
  );
}
