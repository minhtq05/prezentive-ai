import { useEditorStore } from "@/stores/editor-store";
import { useEffect } from "react";
import { z } from "zod";

// TODO: Fix not allowed custom MIME type application/x-scene-element-metadata in some browsers

// // Helper function to convert image blob to PNG format
// const convertImageToPng = async (blob: Blob): Promise<Blob> => {
//   return new Promise((resolve, reject) => {
//     const img = new Image();
//     const url = URL.createObjectURL(blob);

//     img.onload = () => {
//       const canvas = document.createElement("canvas");
//       canvas.width = img.width;
//       canvas.height = img.height;

//       const ctx = canvas.getContext("2d");
//       if (!ctx) {
//         reject(new Error("Failed to get canvas context"));
//         return;
//       }

//       ctx.drawImage(img, 0, 0);
//       URL.revokeObjectURL(url);

//       canvas.toBlob((pngBlob) => {
//         if (pngBlob) {
//           resolve(pngBlob);
//         } else {
//           reject(new Error("Failed to convert image to PNG"));
//         }
//       }, "image/png");
//     };

//     img.onerror = () => {
//       URL.revokeObjectURL(url);
//       reject(new Error("Failed to load image"));
//     };

//     img.src = url;
//   });
// };

export const sceneTextDataSchema = z.object({
  type: z.literal("text"),
  innerHTML: z.string(),
  style: z.record(z.string(), z.any()),
  enterAnimation: z.string(),
  exitAnimation: z.string(),
});

export const clipboardDataSchema = z.object({
  elementData: sceneTextDataSchema,
  fromSecond: z.number(),
  toSecond: z.number(),
});

export const handleCopy = async () => {
  const { overlay } = useEditorStore.getState();
  if (!overlay) return;

  // If text element, copy as JSON
  if (overlay.elementData.type === "text") {
    const { richTextEditor } = useEditorStore.getState();
    if (richTextEditor?.isFocused) {
      return;
    }
    const data = {
      elementData: overlay.elementData,
      fromSecond: overlay.fromSecond,
      toSecond: overlay.toSecond,
    };

    try {
      const jsonString = JSON.stringify(data);
      const htmlString = overlay.elementData.innerHTML;
      const plainTextString =
        new DOMParser().parseFromString(htmlString, "text/html").body
          .textContent || "";

      const blobMetadata = new Blob([jsonString], {
        type: "application/x-scene-element-metadata",
      });
      const blobHtml = new Blob([htmlString], { type: "text/html" });
      const blobText = new Blob([plainTextString], { type: "text/plain" });

      const item = new ClipboardItem({
        "web application/x-scene-element-metadata": blobMetadata,
        "text/html": blobHtml,
        "text/plain": blobText,
      });
      await navigator.clipboard.write([item]);
    } catch (error) {
      console.error("Failed to copy text element:", error);
    }
  } else if (overlay.elementData.type === "image") {
    throw new Error("Copying images to clipboard is not supported yet.");
    // // For images, copy the file blob
    // try {
    //   const response = await fetch(
    //     mediaApi.retrieveMediaUrl(overlay.elementData.src),
    //     {
    //       mode: "cors",
    //       credentials: "include",
    //     }
    //   );

    //   if (!response.ok) {
    //     throw new Error(`Failed to fetch image: ${response.statusText}`);
    //   }

    //   const blob = await response.blob();

    //   // Ensure the blob type is a supported image format
    //   const supportedTypes = [
    //     "image/png",
    //     "image/jpeg",
    //     "image/gif",
    //     "image/webp",
    //   ];
    //   let finalBlob = blob;

    //   console.log(blob.type);

    //   if (!supportedTypes.includes(blob.type)) {
    //     // Convert to PNG if the format is not supported
    //     throw new Error("Unsupported image format for clipboard copy");
    //   }

    //   const item = new ClipboardItem({ [finalBlob.type]: finalBlob });
    //   await navigator.clipboard.write([item]);
    // } catch (error) {
    //   console.error("Failed to copy image:", error);
    // }
  } else if (overlay.elementData.type === "video") {
    throw new Error("Copying videos to clipboard is not supported yet.");
    // // Videos cannot be copied to clipboard directly
    // // Copy the video URL as text instead
    // try {
    //   const videoUrl = mediaApi.retrieveMediaUrl(overlay.elementData.src);
    //   await navigator.clipboard.writeText(videoUrl);
    // } catch (error) {
    //   console.error("Failed to copy video URL:", error);
    // }
  }
};

export const handlePaste = async () => {
  const { currentScene, addSceneElement, richTextEditor } =
    useEditorStore.getState();
  if (!currentScene) return;
  if (richTextEditor?.isFocused) {
    return;
  }

  try {
    // Try to read metadata first
    const clipboardItems = await navigator.clipboard.read();
    let handled = false;

    for (const item of clipboardItems) {
      if (item.types.includes("web application/x-scene-element-metadata")) {
        const blob = await item.getType(
          "web application/x-scene-element-metadata"
        );
        const text = await blob.text();
        try {
          const json = JSON.parse(text);
          const result = clipboardDataSchema.safeParse(json);

          if (result.success) {
            const { elementData, fromSecond, toSecond } = result.data;

            // Create new element
            const newElement = {
              elementNumber: currentScene.sceneElements.length,
              elementData,
              fromSecond,
              toSecond,
            };

            await addSceneElement(currentScene.id, newElement);
            handled = true;
            break;
          }
        } catch (error) {
          console.error("Failed to parse metadata:", error);
        }
      }
    }

    if (handled) return;

    // Fallback: Try to read text data
    const text = await navigator.clipboard.readText();
    if (text) {
      try {
        const json = JSON.parse(text);
        const result = clipboardDataSchema.safeParse(json);

        if (result.success) {
          const { elementData, fromSecond, toSecond } = result.data;

          // Create new element
          const newElement = {
            elementNumber: currentScene.sceneElements.length,
            elementData,
            fromSecond,
            toSecond,
          };

          await addSceneElement(currentScene.id, newElement);
          return;
        }
      } catch (error) {
        // Not valid JSON, ignore
      }
    }
  } catch (error) {
    console.error("Failed to paste:", error);
  }
};

// export const handleCopy = async (e: ClipboardEvent) => {
//   const { selectedObject, richTextEditor } = useEditorStore.getState();
//   if (!selectedObject) return;

//   // If text element, check if editor is focused
//   if (selectedObject.elementData.type === "text") {
//     if (richTextEditor?.isFocused) {
//       return;
//     }

//     e.preventDefault();
//     const data = {
//       elementData: selectedObject.elementData,
//       fromSecond: selectedObject.fromSecond,
//       toSecond: selectedObject.toSecond,
//     };
//     e.clipboardData?.setData("text/plain", JSON.stringify(data));
//   } else if (
//     selectedObject.elementData.type === "image" ||
//     selectedObject.elementData.type === "video"
//   ) {
//     // For image/video, copy the file blob
//     e.preventDefault();
//     try {
//       const response = await fetch(selectedObject.elementData.src);
//       const blob = await response.blob();

//       const item = new ClipboardItem({ [blob.type]: blob });
//       await navigator.clipboard.write([item]);
//     } catch (error) {
//       console.error("Failed to copy media:", error);
//     }
//   }
// };

// export const handlePaste = async (e: ClipboardEvent) => {
//   const { currentScene, addSceneElement } = useEditorStore.getState();
//   // Check if we have text data that matches our schema
//   const text = e.clipboardData?.getData("text/plain");
//   if (!text || !currentScene) return;

//   try {
//     const json = JSON.parse(text);
//     const result = clipboardDataSchema.safeParse(json);

//     if (result.success) {
//       e.preventDefault();
//       const { elementData, fromSecond, toSecond } = result.data;

//       // Create new element
//       const newElement = {
//         elementNumber: currentScene.sceneElements.length,
//         elementData,
//         fromSecond,
//         toSecond,
//       };

//       await addSceneElement(currentScene.id, newElement);
//     }
//   } catch (error) {
//     // Not valid JSON or not our schema, ignore
//   }
// };

export const useClipboard = () => {
  useEffect(() => {
    document.addEventListener("copy", handleCopy);
    document.addEventListener("paste", handlePaste);
    return () => {
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("paste", handlePaste);
    };
  }, []);
};
