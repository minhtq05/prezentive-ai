import { Button } from "@/components/ui/button";
import { useEditorMulti } from "@/lib/store-helper";
import TextToolbar from "./text-toolbar";

const EditorToolbar = () => {
  const { overlay, setTab } = useEditorMulti("overlay", "setTab");

  return (
    <div className="bg-sidebar m-2 p-2 rounded-md">
      <div className="flex items-center gap-2">
        {(() => {
          if (!overlay) {
            return <div className="h-8"></div>;
          }
          switch (overlay?.elementData?.type) {
            case "text":
              return <TextToolbar />;
            default:
              return <div className="h-8"></div>;
          }
        })()}
        <Button size="sm" variant="ghost" onClick={() => setTab("Animations")}>
          Animations
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setTab("Position")}>
          Position
        </Button>
      </div>
    </div>
  );
};

export default EditorToolbar;
