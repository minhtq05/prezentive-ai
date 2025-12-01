"use client";

import { mediaApi } from "@/lib/api/media-api";
import { useEditorMulti } from "@/lib/store-helper";
import tokenizeHtmlByWord from "@/lib/tokenized-html-by-words";
import "@/shared/styles/moveable.css";
import type {
  Scene,
  SceneElement,
  SceneImageData,
  SceneTextData,
  SceneVideoData,
} from "@/types/editor-types";
import { TransitionSeries } from "@remotion/transitions";
import DOMPurify from "dompurify";
import { useEffect, useMemo } from "react";
import { AbsoluteFill, Img, OffthreadVideo, useCurrentFrame } from "remotion";
import SceneContextMenu from "../../components/scene-context-menu";
import OverlayManager from "../../overlay/components/overlay-manager";
import { defaultEnterAnimations, defaultExitAnimations } from "./animations";

const MAX_VIDEO_FRAME_LENGTH = 30000; // TODO: Change this later, max length of a video in frames.
// TODO: Also fix animations for apps/remotion

const RemotionComponent = () => {
  const { scenes, orientation } = useEditorMulti("scenes", "orientation");
  const { fps } = orientation!;

  return (
    <SceneContextMenu>
      <AbsoluteFill
        id="remotion_container"
        style={{ backgroundColor: "white", position: "relative" }}
      >
        <TransitionSeries>
          {scenes.map((scene, sceneIndex) => (
            <TransitionSeries.Sequence
              key={`scene_${scene.id}`}
              premountFor={MAX_VIDEO_FRAME_LENGTH}
              postmountFor={MAX_VIDEO_FRAME_LENGTH}
              durationInFrames={scene.durationInSeconds * fps}
            >
              <SceneComponent scene={scene} sceneIndex={sceneIndex} />
            </TransitionSeries.Sequence>
          ))}
        </TransitionSeries>
        <OverlayManager />
      </AbsoluteFill>
    </SceneContextMenu>
  );
};

const SceneComponent = ({
  scene,
  sceneIndex,
}: {
  scene: Scene;
  sceneIndex: number;
}) => {
  const { orientation, selectedObject, selectObject } = useEditorMulti(
    "orientation",
    "selectedObject",
    "selectObject"
  );
  const { fps } = orientation!;
  const selectedObjectId = selectedObject?.id || null;

  const frame = useCurrentFrame();

  return scene.sceneElements.map((element, elementIndex) => {
    if (selectedObjectId === element.id) {
      return null;
    }
    if (element.elementData === undefined) {
      return null;
    }
    const { id, fromSecond, toSecond } = element;
    const { style, enterAnimation, exitAnimation } = element.elementData;

    const enterAnimationFn = defaultEnterAnimations.hasOwnProperty(
      enterAnimation
    )
      ? defaultEnterAnimations[enterAnimation]
      : () => ({});

    const exitAnimationFn = defaultExitAnimations.hasOwnProperty(exitAnimation)
      ? defaultExitAnimations[exitAnimation]
      : () => ({});

    const endEnter = (fromSecond + 1) * fps;
    const startExit = (toSecond - 1) * fps;

    return (
      <div
        key={id}
        id={`${id}`}
        style={{
          ...style,
          zIndex: element.elementNumber,
          ...(enterAnimation && frame <= endEnter
            ? enterAnimationFn({
                frame,
                fps,
              })
            : {}),
          ...(exitAnimation && frame >= startExit
            ? exitAnimationFn({
                frame: frame - startExit,
                fps,
              })
            : {}),
        }}
        className={`scene_element_${sceneIndex}_${elementIndex} select-none text-wrap wrap-anywhere`}
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          selectObject(element);
        }}
        onMouseDown={(e) => {
          e.stopPropagation();
          e.preventDefault();
        }}
        onMouseDownCapture={(e) => {
          e.stopPropagation();
          e.preventDefault();
        }}
        onContextMenu={(e) => {
          e.stopPropagation();
          e.preventDefault();
          selectObject(element);
        }}
      >
        <SceneElementComponent element={element} />
      </div>
    );
  });
};

const SceneElementComponent = ({ element }: { element: SceneElement }) => {
  const {
    elementData: { type },
  } = element;

  if (type === "text") {
    const { innerHTML } = element.elementData as SceneTextData;

    const sanitizedHTML = DOMPurify.sanitize(innerHTML);
    const parser = new DOMParser();
    const doc = parser.parseFromString(sanitizedHTML, "text/html");
    const innerText = doc.body.innerText;

    return (
      <>
        {innerText.trim().length === 0 ? (
          <div className="flex items-center justify-center border-1 border-dashed border-gray-500 size-full">
            <span className="text-gray-400 overflow-auto text-nowrap whitespace-nowrap text-ellipsis">
              Empty Text
            </span>
          </div>
        ) : (
          <>
            {/* <div
              dangerouslySetInnerHTML={{
                __html: sanitizedHTML,
              }}
            /> */}
            <WordAnimator
              htmlString={sanitizedHTML}
              frameCount={useCurrentFrame()}
            />
          </>
        )}
        {/* <DevTool element={element} /> */}
      </>
    );
  } else if (type === "image") {
    const { src } = element.elementData as SceneImageData;

    return (
      <Img
        src={mediaApi.retrieveMediaUrl(src)}
        alt="Scene Image"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
        }}
      />
    );
  } else if (type === "video") {
    const { src } = element.elementData as SceneVideoData;

    return (
      <OffthreadVideo
        src={mediaApi.retrieveMediaUrl(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
        }}
      />
    );
  }
};

const DevTool = ({ element }: { element: SceneElement }) => {
  return (
    <div className="absolute text-4xl text-red-500 border-2 border-dashed border-red-500">
      {/* {element.elementData.type === "text" &&
        JSON.stringify((element.elementData as SceneTextData).innerHTML)} */}
      {/* <StyledHTMLWords
        html={(element.elementData as SceneTextData).innerHTML}
      /> */}
      <WordAnimator
        htmlString={(element.elementData as SceneTextData).innerHTML}
        frameCount={useCurrentFrame()}
      />
    </div>
  );
};

function WordAnimator({
  htmlString,
  frameCount,
}: {
  htmlString: string;
  frameCount: number;
}) {
  // Memoize the tokenized HTML string so it only runs when htmlString changes
  const tokenizedHtml = useMemo(() => {
    if (!htmlString) return "";
    return tokenizeHtmlByWord(htmlString);
  }, [htmlString]);

  // A simple mapping of word index to the class name it should have
  const getWordStyleClass = (index: number) => {
    // Example: alternate a class based on frameCount and word index
    const isLit = (index + frameCount) % 10 < 5;
    return isLit ? "highlighted-word" : "";
  };

  // HIGH-PERFORMANCE TECHNIQUE:
  // Instead of re-rendering the whole HTML and DOM, we only update CSS classes.
  // We use a useEffect hook that runs on every frameCount change.
  // This is where you would place your TreeWalker/DOM manipulation, BUT
  // we do it *once* to update the classes, which is still much faster than
  // calculating and setting inline styles on every node.

  useEffect(() => {
    // 1. Get the container div
    const container = document.getElementById("word-animator-container");
    if (!container) return;

    // 2. Use querySelectorAll to get all the wrapped words
    // This is faster than a TreeWalker for this specific task
    const wordSpans = container.querySelectorAll("[data-word-index]");

    wordSpans.forEach((span) => {
      const index = parseInt(span.getAttribute("data-word-index") || "0", 10);
      const className = getWordStyleClass(index);

      // Update the class list directly (fastest DOM operation)
      // We don't need to worry about React's V-DOM because we're only
      // adding/removing classes on elements rendered via dangerouslySetInnerHTML.
      span.className = className;
    });
  }, [frameCount]); // Rerun this effect ONLY when the frame counter changes

  return (
    <div
      id="word-animator-container"
      // 3. Render the pre-processed HTML once
      dangerouslySetInnerHTML={{ __html: tokenizedHtml }}
    />
  );
}

export default RemotionComponent;
