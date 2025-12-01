import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { handleCopy, handlePaste } from "@/hooks/use-clipboard";
import { useEditorMulti } from "@/lib/store-helper";
import "@/shared/styles/moveable.css";
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpToLine,
  ClipboardPaste,
  Copy,
  Layers,
  Trash2,
} from "lucide-react";

const handleClick = (fn: () => void) => {
  return (e: React.MouseEvent) => {
    e.stopPropagation();
    fn();
  };
};

const ElementContextMenu = ({ children }: { children: React.ReactNode }) => {
  const {
    overlay,
    currentScene,
    deleteSceneElement,
    addSceneElement,
    bringElementForward,
    bringElementToFront,
    sendElementBackward,
    sendElementToBack,
  } = useEditorMulti(
    "overlay",
    "currentScene",
    "deleteSceneElement",
    "addSceneElement",
    "bringElementForward",
    "bringElementToFront",
    "sendElementBackward",
    "sendElementToBack"
  );

  // const handleCopy = async () => {
  //   if (!overlay) return;

  //   // If text element, copy as JSON
  //   if (overlay.elementData.type === "text") {
  //     const data = {
  //       elementData: overlay.elementData,
  //       fromSecond: overlay.fromSecond,
  //       toSecond: overlay.toSecond,
  //     };
  //     await navigator.clipboard.writeText(JSON.stringify(data));
  //   } else if (
  //     overlay.elementData.type === "image" ||
  //     overlay.elementData.type === "video"
  //   ) {
  //     // For image/video, copy the file blob
  //     try {
  //       const response = await fetch(overlay.elementData.src);
  //       const blob = await response.blob();
  //       const item = new ClipboardItem({ [blob.type]: blob });
  //       await navigator.clipboard.write([item]);
  //     } catch (error) {
  //       console.error("Failed to copy media:", error);
  //     }
  //   }
  // };

  // const handlePaste = async () => {
  //   if (!currentScene) return;

  //   try {
  //     // Try to read text data first
  //     const text = await navigator.clipboard.readText();
  //     if (text) {
  //       try {
  //         const json = JSON.parse(text);
  //         const result = clipboardDataSchema.safeParse(json);

  //         if (result.success) {
  //           const { elementData, fromSecond, toSecond } = result.data;

  //           // Create new element
  //           const newElement = {
  //             elementNumber: currentScene.sceneElements.length,
  //             elementData,
  //             fromSecond,
  //             toSecond,
  //           };

  //           await addSceneElement(currentScene.id, newElement);
  //           return;
  //         }
  //       } catch (error) {
  //         // Not valid JSON, ignore
  //       }
  //     }
  //   } catch (error) {
  //     console.error("Failed to paste:", error);
  //   }
  // };

  const ableBringForward =
    overlay!.elementNumber < currentScene!.sceneElements.length - 1;
  const ableBringToFront =
    overlay!.elementNumber < currentScene!.sceneElements.length - 1;
  const ableSendBackward = overlay!.elementNumber > 0;
  const ableSendToBack = overlay!.elementNumber > 0;

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onClick={handleClick(handleCopy)}>
          <Copy />
          Copy
        </ContextMenuItem>
        <ContextMenuItem onClick={handleClick(handlePaste)}>
          <ClipboardPaste />
          Paste
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuSub>
          <ContextMenuSubTrigger onClick={handleClick(() => {})}>
            <Layers className="mr-2" />
            Layers
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem
              disabled={!ableBringForward}
              onClick={handleClick(() =>
                bringElementForward(currentScene!.id, overlay!.id)
              )}
            >
              <ArrowUp />
              Bring Forward
            </ContextMenuItem>
            <ContextMenuItem
              disabled={!ableBringToFront}
              onClick={handleClick(() =>
                bringElementToFront(currentScene!.id, overlay!.id)
              )}
            >
              <ArrowUpToLine />
              Bring to Front
            </ContextMenuItem>
            <ContextMenuItem
              disabled={!ableSendBackward}
              onClick={handleClick(() =>
                sendElementBackward(currentScene!.id, overlay!.id)
              )}
            >
              <ArrowDown />
              Send Backward
            </ContextMenuItem>
            <ContextMenuItem
              disabled={!ableSendToBack}
              onClick={handleClick(() =>
                sendElementToBack(currentScene!.id, overlay!.id)
              )}
            >
              <ArrowDownToLine />
              Send to Back
            </ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>

        <ContextMenuSeparator />

        <ContextMenuItem
          variant="destructive"
          onClick={handleClick(() => deleteSceneElement(overlay!.id))}
        >
          <Trash2 />
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
};

export default ElementContextMenu;
