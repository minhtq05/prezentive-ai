import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { handlePaste } from "@/hooks/use-clipboard";
import { ClipboardPaste } from "lucide-react";

const handleClick = (fn: () => void) => {
  return (e: React.MouseEvent) => {
    e.stopPropagation();
    fn();
  };
};

const SceneContextMenu = ({ children }: { children: React.ReactNode }) => {
  return (
    <ContextMenu>
      <ContextMenuTrigger
        asChild
        className="data-[state=open]:outline-6 rounded"
      >
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onClick={handleClick(handlePaste)}>
          <ClipboardPaste />
          Paste
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
};

export default SceneContextMenu;
