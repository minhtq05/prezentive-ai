"use client";

import { mediaApi } from "@/lib/api/media-api";
import { useEditorMulti } from "@/lib/store-helper";
import "@/shared/styles/moveable.css";
import type { SceneVideoData } from "@/types/editor-types";
import type { CSSProperties } from "react";
import { flushSync } from "react-dom";
import Moveable from "react-moveable";
import ElementContextMenu from "./element-context-menu";
import { MOVEABLE_IMAGE_AND_VIDEO_ELEMENT_CONFIGS } from "./moveable-configs";

const VideoOverlay = () => {
  const { overlay, setOverlay } = useEditorMulti("overlay", "setOverlay");

  const updateOverlay = (updates: { elementData: any }) => {
    if (overlay) {
      setOverlay({ ...overlay, ...updates }, true);
    }
  };

  if (
    !overlay ||
    overlay.elementData === undefined ||
    overlay.elementData.type !== "video"
  ) {
    return null;
  }

  const style = { ...overlay.elementData.style, zIndex: 1000 } as CSSProperties;

  return (
    <>
      <ElementContextMenu>
        <video
          id={`${overlay.id}_overlay`}
          className="overlay-video select-none"
          style={{ ...style, objectFit: "contain" }}
          onClick={(e) => e.stopPropagation()}
          onContextMenu={(e) => e.stopPropagation()}
          controls
          src={mediaApi.retrieveMediaUrl(
            (overlay.elementData as SceneVideoData).src
          )}
        />
      </ElementContextMenu>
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
          e.target.style.height = `${e.height}px`;
          e.target.style.transform = e.drag.transform;
        }}
        onResizeEnd={(e) => {
          e.target.style.transform = "none";
          if (!e.lastEvent) return;
          const lastEvent = e.lastEvent;
          const style = {
            ...overlay.elementData.style,
            width: `${lastEvent.width}px`,
            height: `${lastEvent.height}px`,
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
        {...MOVEABLE_IMAGE_AND_VIDEO_ELEMENT_CONFIGS}
      />
    </>
  );
};

export default VideoOverlay;
