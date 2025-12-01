import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEditorMulti } from "@/lib/store-helper";
import type { SceneElement } from "@/types/editor-types";
import { Editor, useEditorState } from "@tiptap/react";
import {
  TextAlignCenter,
  TextAlignEnd,
  TextAlignJustify,
  TextAlignStart,
} from "lucide-react";
import type { CSSProperties } from "react";

const getTextAlignment = (editor: Editor) => {
  if (editor.isActive({ textAlign: "left" })) {
    return "left";
  } else if (editor.isActive({ textAlign: "center" })) {
    return "center";
  } else if (editor.isActive({ textAlign: "right" })) {
    return "right";
  } else if (editor.isActive({ textAlign: "justify" })) {
    return "justify";
  }
  return "left";
};

const TextToolbar = () => {
  const {
    richTextEditor: editor,
    overlay,
    setOverlay,
    setTab,
  } = useEditorMulti("richTextEditor", "overlay", "setOverlay", "setTab");

  const editorState = useEditorState({
    editor,
    selector: (ctx) => {
      if (!ctx.editor) {
        return null;
      }
      return {
        isBold: ctx.editor.isActive("bold") ?? false,
        canBold: ctx.editor.can().chain().toggleBold().run() ?? false,
        isItalic: ctx.editor.isActive("italic") ?? false,
        canItalic: ctx.editor.can().chain().toggleItalic().run() ?? false,
        isUnderline: ctx.editor.isActive("underline") ?? false,
        canUnderline: ctx.editor.can().chain().toggleUnderline().run() ?? false,
        isStrike: ctx.editor.isActive("strike") ?? false,
        canStrike: ctx.editor.can().chain().toggleStrike().run() ?? false,
        canClearMarks: ctx.editor.can().chain().unsetAllMarks().run() ?? false,
        textAlign: getTextAlignment(ctx.editor),
        canTextAlignLeft:
          ctx.editor.can().chain().setTextAlign("left").run() ?? false,
        isBulletList: ctx.editor.isActive("bulletList") ?? false,
        isOrderedList: ctx.editor.isActive("orderedList") ?? false,
        isBlockquote: ctx.editor.isActive("blockquote") ?? false,
        canUndo: ctx.editor.can().chain().undo().run() ?? false,
        canRedo: ctx.editor.can().chain().redo().run() ?? false,
      };
    },
  });

  const updateOverlay = (updates: Partial<SceneElement>) => {
    if (overlay) {
      setOverlay({ ...overlay, ...updates }, true);
    }
  };

  const updateOverlayStyles = (updates: Partial<CSSProperties>) => {
    if (!overlay) return;
    updateOverlay({
      ...overlay,
      elementData: {
        ...overlay.elementData,
        style: {
          ...overlay.elementData.style,
          ...updates,
        },
      },
    });
  };

  if (editor === null || editorState === null) {
    return null;
  }

  const { style } = overlay?.elementData || {};

  return (
    <>
      <Button
        size="sm"
        variant={editorState.isBold ? "outline" : "ghost"}
        onClick={() => editor.chain().focus().toggleBold().run()}
        disabled={!editorState.canBold}
      >
        <strong>B</strong>
      </Button>
      <Button
        size="sm"
        variant={editorState.isItalic ? "outline" : "ghost"}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        disabled={!editorState.canItalic}
      >
        <em className="font-serif">I</em>
      </Button>
      <Button
        size="sm"
        variant={editorState.isUnderline ? "outline" : "ghost"}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        disabled={!editorState.canUnderline}
      >
        <em className="underline">U</em>
      </Button>
      <Button
        size="sm"
        variant={editorState.isStrike ? "outline" : "ghost"}
        onClick={() => editor.chain().focus().toggleStrike().run()}
        disabled={!editorState.canStrike}
      >
        <span className="line-through">S</span>
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => {
          switch (editorState.textAlign) {
            case "left":
              editor.chain().focus().setTextAlign("center").run();
              break;
            case "center":
              editor.chain().focus().setTextAlign("right").run();
              break;
            case "right":
              editor.chain().focus().setTextAlign("justify").run();
              break;
            case "justify":
              editor.chain().focus().setTextAlign("left").run();
              break;
            default:
              editor.chain().focus().setTextAlign("left").run();
          }
        }}
      >
        {(() => {
          switch (editorState.textAlign) {
            case "left":
              return <TextAlignStart />;
            case "center":
              return <TextAlignCenter />;
            case "right":
              return <TextAlignEnd />;
            case "justify":
              return <TextAlignJustify />;
            default:
              return <TextAlignStart />;
          }
        })()}
      </Button>

      <Select
        value={style?.fontFamily}
        onValueChange={(value) => {
          updateOverlayStyles({ fontFamily: value });
        }}
      >
        <SelectTrigger className="w-32 !h-8">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="Arial">Arial</SelectItem>
          <SelectItem value="Georgia">Georgia</SelectItem>
          <SelectItem value="Times New Roman">Times</SelectItem>
          <SelectItem value="Helvetica">Helvetica</SelectItem>
          <SelectItem value="monospace">Monospace</SelectItem>
        </SelectContent>
      </Select>

      <Input
        type="number"
        value={style?.fontSize}
        onChange={(e) => {
          updateOverlayStyles({
            fontSize: parseInt(e.target.value),
            // fontSize: Math.min(200, Math.max(12, parseInt(e.target.value))),
          });
        }}
        className="w-16 !h-8"
        min="12"
        max="200"
      />

      <Input
        type="color"
        value={style?.color}
        onChange={(e) => {
          updateOverlayStyles({ color: e.target.value });
        }}
        className="w-12 !h-8 p-1"
      />
      <div className="w-px h-6 bg-border mx-1" />
    </>
  );
};

export default TextToolbar;
