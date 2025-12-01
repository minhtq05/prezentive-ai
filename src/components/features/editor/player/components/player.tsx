"use client";

import { useClipboard } from "@/hooks/use-clipboard";
import { useMediaPaste } from "@/hooks/use-media-paste";
import { useEditorMulti } from "@/lib/store-helper";
import "@/shared/styles/moveable.css";
import { Player } from "@remotion/player";
import { useRef } from "react";
import RemotionComponent from "./remotion-component";

export const EditorPlayer = () => {
  const {
    playerRef,
    setPlayerRefElement,
    durationInSeconds,
    orientation,
    selectObject,
  } = useEditorMulti(
    "playerRef",
    "setPlayerRefElement",
    "durationInSeconds",
    "orientation",
    "selectObject"
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const { fps, width, height } = orientation!;

  // Enable media paste functionality
  useMediaPaste();
  useClipboard();
  // usePlayerFocused(containerRef);

  return (
    <div
      ref={containerRef}
      className="size-full flex items-center justify-center overflow-auto"
      onClick={(e) => {
        if (e.target !== e.currentTarget) {
          selectObject(null);
        }
      }}
      onContextMenu={() => selectObject(null)}
    >
      <div className="flex items-center justify-center aspect-video w-full max-h-full p-2">
        <div className="flex items-center justify-center aspect-video max-w-full h-full border-1 border-primary">
          {durationInSeconds > 0 ? (
            <Player
              ref={setPlayerRefElement}
              component={RemotionComponent}
              durationInFrames={durationInSeconds * fps}
              compositionWidth={width}
              compositionHeight={height}
              fps={fps}
              className="remotion-player"
              overflowVisible={true}
              style={{ width: "100%", position: "relative" }}
              acknowledgeRemotionLicense
            />
          ) : (
            <div>Create a new scene to start editing</div>
          )}
        </div>
      </div>
    </div>
  );
};
