import { Textarea } from "@/components/ui/textarea";
import { useEditorStore } from "@/stores/editor-store";
import { useState } from "react";

const ScriptsDrawer = () => {
  const scenes = useEditorStore((state) => state.scenes);
  const updateScene = useEditorStore((state) => state.updateScene);
  const [editing, setEditing] = useState<string | null>(null);

  const handleScriptChange = (sceneId: string, newScript: string) => {
    updateScene(sceneId, { script: newScript });
  };

  return (
    <div className="space-y-4 p-4">
      <h3 className="text-sm font-medium">Scene Scripts</h3>
      {scenes.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No scenes found. Add scenes to start writing scripts.
        </p>
      ) : (
        scenes.map((scene) => (
          <div
            key={scene.id}
            className="border rounded-lg p-3 space-y-2 hover:bg-accent/50 transition-colors"
          >
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium">
                Scene {scene.sceneNumber + 1}
              </label>
            </div>

            {editing === scene.id ? (
              <Textarea
                autoFocus
                placeholder="Write your script here..."
                defaultValue={scene.script}
                onBlur={(e) => {
                  handleScriptChange(scene.id, e.target.value);
                  setEditing(null);
                }}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                    handleScriptChange(scene.id, e.currentTarget.value);
                    setEditing(null);
                    e.currentTarget.blur();
                  }
                  if (e.key === "Escape") {
                    setEditing(null);
                    e.currentTarget.blur();
                  }
                }}
                className="min-h-[100px] resize-y"
                rows={4}
              />
            ) : (
              <p
                onClick={() => setEditing(scene.id)}
                className="text-sm text-muted-foreground cursor-pointer hover:text-foreground transition-colors line-clamp-4 min-h-[60px] break-words"
                style={{
                  display: "-webkit-box",
                  WebkitLineClamp: 4,
                  WebkitBoxOrient: "vertical" as any,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  wordWrap: "break-word",
                }}
              >
                {scene.script || "Click to add script..."}
              </p>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default ScriptsDrawer;
