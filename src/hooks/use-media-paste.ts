import { mediaApi } from "@/lib/api";
import { useEditorStore } from "@/stores/editor-store";
import { useCallback, useEffect } from "react";

export const useMediaPaste = () => {
  const addElementToScene = useEditorStore((state) => state.addElementToScene);
  const currentScene = useEditorStore((state) => state.currentScene);

  const getMediaDimensions = (
    src: string,
    mediaType: "image" | "video"
  ): Promise<{ width: number; height: number }> => {
    return new Promise((resolve, reject) => {
      if (mediaType === "image") {
        const img = new Image();
        img.onload = () => {
          resolve({ width: img.naturalWidth, height: img.naturalHeight });
        };
        img.onerror = reject;
        img.src = src;
      } else {
        const video = document.createElement("video");
        video.onloadedmetadata = () => {
          resolve({ width: video.videoWidth, height: video.videoHeight });
        };
        video.onerror = reject;
        video.src = src;
      }
    });
  };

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

          // Upload media to bucket and get URL
          const mediaUrl = await mediaApi.uploadMedia(file);

          // Get actual media dimensions
          const { width, height } = await getMediaDimensions(
            mediaUrl,
            mediaType
          );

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
          const mediaElement = {
            elementData: {
              src: mediaUrl,
              // innerHTML:
              //   mediaType === "image"
              //     ? `<img src="${mediaUrl}" alt="Pasted image" style="width: 100%; height: 100%; object-fit: contain;" />`
              //     : `<video src="${mediaUrl}" controls style="width: 100%; height: 100%; object-fit: contain;" />`,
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
              enterAnimation: null,
              exitAnimation: null,
            },
            fromSecond: 0,
            toSecond: currentScene.durationInSeconds,
          };

          // Add the media element to the current scene
          await addElementToScene(currentScene.id, mediaElement);
        }
      } catch (error) {
        console.error("Error pasting media:", error);
      }
    },
    [currentScene, addElementToScene]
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
