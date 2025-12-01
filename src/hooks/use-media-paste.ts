import { useEditorMulti } from "@/lib/store-helper";
import { useCallback, useEffect } from "react";

const getMediaDimensions = (
  file: File,
  mediaType: "image" | "video"
): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);

    if (mediaType === "image") {
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve({ width: img.naturalWidth, height: img.naturalHeight });
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      };
      img.src = objectUrl;
    } else {
      const video = document.createElement("video");
      video.onloadedmetadata = () => {
        URL.revokeObjectURL(objectUrl);
        resolve({ width: video.videoWidth, height: video.videoHeight });
      };
      video.onerror = (err) => {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      };
      video.src = objectUrl;
    }
  });
};

export const useMediaPaste = () => {
  const { addSceneElement, currentScene } = useEditorMulti(
    "addSceneElement",
    "currentScene"
  );

  const handleMediaPaste = useCallback(
    async (event: ClipboardEvent) => {
      if (!currentScene) return;

      const items = event.clipboardData?.items;
      if (!items) return;

      // Find media items in clipboard (images and videos)
      const mediaItems = Array.from(items).filter(
        (item) =>
          item.type.startsWith("image/") || item.type.startsWith("video/")
      );

      if (mediaItems.length === 0) return;

      // Prevent default paste behavior for media
      event.preventDefault();

      try {
        for (const item of mediaItems) {
          const file = item.getAsFile();
          if (!file) continue;

          const mediaType = item.type.startsWith("image/") ? "image" : "video";

          // Get actual media dimensions from file
          const { width, height } = await getMediaDimensions(file, mediaType);

          // Scale down large media to fit reasonably on screen (max 400px width/height)
          const maxSize = 1200;
          let displayWidth = width;
          let displayHeight = height;

          if (width > maxSize || height > maxSize) {
            const aspectRatio = width / height;
            if (width > height) {
              displayWidth = maxSize;
              displayHeight = maxSize / aspectRatio;
            } else {
              displayHeight = maxSize;
              displayWidth = maxSize * aspectRatio;
            }
          }

          // Create media element with actual dimensions
          // src will be set by the backend after uploading the file
          const mediaElement = {
            elementNumber: currentScene.sceneElements.length,
            elementData: {
              src: "", // Will be populated by the backend
              type: mediaType as "image" | "video",
              style: {
                position: "absolute" as const,
                left: "100px",
                top: "100px",
                width: `${displayWidth}px`,
                height: `${displayHeight}px`,
                aspectRatio: width / height,
                zIndex: 1,
              },
              enterAnimation: "None",
              exitAnimation: "None",
            },
            fromSecond: 0,
            toSecond: currentScene.durationInSeconds,
          };

          // Add the media element to the current scene with the file
          await addSceneElement(currentScene.id, mediaElement, file);
        }
      } catch (error) {
        console.error("Error pasting media:", error);
      }
    },
    [currentScene, addSceneElement]
  );

  useEffect(() => {
    document.addEventListener("paste", handleMediaPaste);

    return () => {
      document.removeEventListener("paste", handleMediaPaste);
    };
  }, [handleMediaPaste]);

  return {
    handleMediaPaste,
  };
};

// Keep the old export for backward compatibility
