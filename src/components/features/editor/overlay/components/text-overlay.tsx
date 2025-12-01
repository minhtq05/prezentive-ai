import { useEditorMulti } from "@/lib/store-helper";
import "@/shared/styles/moveable.css";
import type { SceneTextData } from "@/types/editor-types";
import HardBreak from "@tiptap/extension-hard-break";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import { EditorContent, EditorContext, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import type { CSSProperties } from "react";
import { useEffect, useMemo } from "react";
import { flushSync } from "react-dom";
import Moveable from "react-moveable";
import ElementContextMenu from "./element-context-menu";
import { MOVEABLE_TEXT_ELEMENT_CONFIGS } from "./moveable-configs";

const VisibleHardBreak = HardBreak.extend({
  renderHTML({ HTMLAttributes }: { HTMLAttributes: Record<string, any> }) {
    return ["br", HTMLAttributes];
  },
  addInputRules() {
    return [];
  },

  addKeyboardShortcuts() {
    return {
      Enter: () => this.editor.commands.setHardBreak(),
    };
  },

  parseHTML() {
    return [
      { tag: "br" }, // make sure <br> is parsed back as a HardBreak node
    ];
  },
});

const TextOverlay = () => {
  const {
    overlay,
    setOverlay,
    currentScene,
    currentSceneNumber,
    setRichTextEditor,
  } = useEditorMulti(
    "overlay",
    "setOverlay",
    "currentScene",
    "currentSceneNumber",
    "setRichTextEditor",
    "scenes"
  );
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        hardBreak: false, // disable default HardBreak
        heading: false, // only allow paragraphs
        horizontalRule: false,
      }),
      VisibleHardBreak,
      Underline,
      TextAlign.configure({ types: ["paragraph"] }),
    ], // Document, Paragraph, Text,
    immediatelyRender: true,
    // autofocus: "all",
    autofocus: false,
    onFocus: () => {
      editor.commands.focus("all");
    },
    editorProps: {
      attributes: {
        class: "outline-[0px]",
      },
      transformPastedHTML(html) {
        // manipulate html string first
        const cleaned = html
          .replace(/<script.*?>.*?<\/script>/gi, "") // remove scripts
          .replace(/style=".*?"/gi, ""); // strip inline styles

        return cleaned;
      },
    },
    parseOptions: {
      preserveWhitespace: "full",
    },
    onUpdate: () => {
      if (!overlay) return null;
    },
    onBlur: ({ editor }) => {
      // ERROR: onBlur editor trigger after another object selected
      if (!overlay) return null;
      const content = editor.getHTML();
      if ((overlay.elementData as SceneTextData).innerHTML === content)
        return overlay;
      setOverlay(
        {
          ...overlay,
          elementData: {
            ...overlay.elementData,
            innerHTML: content,
          } as SceneTextData,
        },
        true
      );
    },
  });

  useEffect(() => {
    setRichTextEditor(editor);
  }, [editor]);

  useEffect(() => {
    if (!overlay) return;
    editor.commands.setContent(
      (overlay.elementData as SceneTextData).innerHTML as string
    );
  }, [overlay?.id]);

  const providerValue = useMemo(() => ({ editor }), [editor]);

  const updateOverlay = (updates: { elementData: any }) => {
    if (overlay) {
      setOverlay({ ...overlay, ...updates }, true);
    }
  };

  if (
    !overlay ||
    overlay.elementData === undefined ||
    overlay.elementData.type !== "text"
  ) {
    return null;
  }

  const style = {
    ...overlay.elementData.style,
    zIndex: 1000,
  } as CSSProperties;

  return (
    <>
      <EditorContext.Provider value={providerValue}>
        <ElementContextMenu>
          <EditorContent
            id={`${overlay.id}_overlay`}
            className={`overlay_editor select-none`}
            style={{ ...style, height: "fit-content" }}
            onClick={(e) => e.stopPropagation()}
            onContextMenu={(e) => e.stopPropagation()}
            editor={editor}
          />
        </ElementContextMenu>
      </EditorContext.Provider>
      <Moveable
        target={`#${overlay.id}_overlay`}
        onDrag={(e) => {
          e.target.style.left = `${e.left}px`;
          e.target.style.top = `${e.top}px`;
        }}
        onDragEnd={(e) => {
          if (!e.lastEvent) return;
          const newLeft = e.lastEvent.left;
          const newTop = e.lastEvent.top;

          // Update overlay with new position
          updateOverlay({
            elementData: {
              ...overlay.elementData,
              style: {
                ...overlay.elementData.style,
                left: `${newLeft}px`,
                top: `${newTop}px`,
              },
            },
          });
        }}
        onResize={(e) => {
          e.target.style.width = `${e.width}px`;
          // e.target.style.height = `${e.height}px`;
          e.target.style.transform = e.drag.transform;
        }}
        onResizeEnd={(e) => {
          e.target.style.transform = "none";
          if (!e.lastEvent) return;
          const lastEvent = e.lastEvent;
          const style = {
            ...overlay.elementData.style,
            width: `${lastEvent.width}px`,
            // height: `${lastEvent.height}px`,
          };

          const [translateX, translateY] = e.lastEvent.drag.dist;
          if (translateX !== 0 || translateY !== 0) {
            const topVal = parseFloat(String(style.top ?? "0"));
            const leftVal = parseFloat(String(style.left ?? "0"));
            style.top = `${topVal + translateY}px`;
            style.left = `${leftVal + translateX}px`;
          }

          updateOverlay({
            elementData: {
              ...overlay.elementData,
              style,
            },
          });
        }}
        useResizeObserver={true}
        useMutationObserver={true}
        flushSync={flushSync}
        elementGuidelines={Array.from(
          { length: currentScene?.sceneElements.length || 0 },
          (_, i) => `.scene_element_${currentSceneNumber}_${i}`
        )}
        {...MOVEABLE_TEXT_ELEMENT_CONFIGS}
      />
    </>
  );
};

export default TextOverlay;
