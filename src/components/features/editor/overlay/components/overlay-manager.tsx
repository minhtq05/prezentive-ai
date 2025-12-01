import { useEditorMulti } from "@/lib/store-helper";
import "@/shared/styles/moveable.css";
import { useEffect } from "react";
import ImageOverlay from "./image-overlay";
import TextOverlay from "./text-overlay";
import VideoOverlay from "./video-overly";

const OverlayManager = () => {
  const {
    overlay,
    setOverlay,
    selectedObject,
    setEnableAnimations,
    scenes,
    commitOverlayChanges,
  } = useEditorMulti(
    "overlay",
    "setOverlay",
    "selectedObject",
    "setEnableAnimations",
    "scenes",
    "commitOverlayChanges"
  );

  const findElement = (elementId: string) => {
    for (const scene of scenes) {
      const element = scene.sceneElements.find((el) => el.id === elementId);
      if (element) {
        return element;
      }
    }
    return null;
  };

  useEffect(() => {
    if (!overlay || !overlay.id) return;
    const element = findElement(overlay.id);
    if (element) {
      setOverlay(element, false);
    }
  }, [scenes]);

  if (!overlay || overlay.elementData === undefined) {
    return null;
  }

  // Render the appropriate overlay based on element type
  if (overlay.elementData.type === "text") {
    return <TextOverlay />;
  } else if (overlay.elementData.type === "image") {
    return <ImageOverlay />;
  } else if (overlay.elementData.type === "video") {
    return <VideoOverlay />;
  }

  return null;
};

export default OverlayManager;
