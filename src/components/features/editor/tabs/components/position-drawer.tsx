"use client";

import { Button } from "@/components/ui/button";
import { mediaApi } from "@/lib/api/media-api";
import { useEditorMulti } from "@/lib/store-helper";
import {
  calculateElementAdjustments,
  isValidDuration,
} from "@/lib/utils/(old) scene-duration";
import {
  SceneElement,
  SceneImageData,
  SceneTextData,
} from "@/types/editor-types";
import {
  DndContext,
  DragEndEvent,
  MouseSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import DOMPurify from "dompurify";
import { startTransition, useState } from "react";

const PositionDrawer = () => {
  const {
    currentScene,
    moveSceneElement,
    updateSceneElement,
    updateScene,
    selectObject,
    commitOverlayChanges, // TODO: Remove this, use a simplified version (hardcoded)
  } = useEditorMulti(
    "currentScene",
    "moveSceneElement",
    "updateSceneElement",
    "updateScene",
    "selectObject",
    "commitOverlayChanges"
  );
  const [durationInput, setDurationInput] = useState<string>("");
  const [isUpdatingDuration, setIsUpdatingDuration] = useState(false);

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 10,
      },
    })
  );

  const handleDurationChange = async () => {
    if (!currentScene || isUpdatingDuration) return;

    const newDuration = parseInt(durationInput, 10);

    if (isNaN(newDuration) || !isValidDuration(newDuration)) {
      alert("Duration must be between 1 and 3600 seconds");
      return;
    }

    if (newDuration === currentScene.durationInSeconds) {
      return; // No change needed
    }

    setIsUpdatingDuration(true);

    try {
      // Calculate element adjustments
      const adjustments = calculateElementAdjustments(
        currentScene,
        newDuration
      );

      // Update scene duration
      await updateScene(currentScene.id, { durationInSeconds: newDuration });

      // Update affected elements
      for (const { elementId, updates } of adjustments) {
        await updateSceneElement(elementId, updates);
      }

      // Clear input after successful update
      setDurationInput("");
    } catch (error) {
      console.error("Failed to update scene duration:", error);
      alert("Failed to update scene duration. Please try again.");
    } finally {
      setIsUpdatingDuration(false);
    }
  };

  if (!currentScene) {
    return (
      <div className="p-4">
        <p className="text-sm text-muted-foreground">
          Select a scene to view element layers
        </p>
      </div>
    );
  }

  const elements = currentScene.sceneElements;

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    if (active.id !== over.id) {
      const oldIndex = elements.findIndex((el) => el.id === active.id);
      const newIndex = elements.findIndex((el) => el.id === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        selectObject(null);
        commitOverlayChanges();
        startTransition(() => {
          moveSceneElement(active.id as string, newIndex);
        });
      }
    }
  };

  return (
    <div className="p-4 space-y-4">
      {/* Scene Duration Section */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium">Scene Duration</h3>
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <input
              type="number"
              min="1"
              max="3600"
              placeholder={`${currentScene.durationInSeconds}s`}
              value={durationInput}
              onChange={(e) => setDurationInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleDurationChange();
                }
              }}
              disabled={isUpdatingDuration}
              className="w-full px-2 py-1 text-sm border rounded disabled:opacity-50"
            />
          </div>
          <Button
            size={"sm"}
            onClick={handleDurationChange}
            disabled={isUpdatingDuration || !durationInput}
            className="px-3 py-1 text-sm rounded disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUpdatingDuration ? "Updating..." : "Update"}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Current: {currentScene.durationInSeconds}s (1-3600s allowed)
        </p>
      </div>

      {/* Element Layers Section */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium">Element Layers</h3>
        {elements.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No elements in this scene
          </p>
        ) : (
          <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
            <SortableContext
              items={elements.map((el) => el.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-1">
                {elements.map((element) => (
                  <SortableElementCard key={element.id} element={element} />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
};

export const SortableElementCard = ({ element }: { element: SceneElement }) => {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: element.id, animateLayoutChanges: () => false });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="border rounded p-2 text-sm"
    >
      <div className="flex justify-between items-center">
        <span className="font-mono text-xs text-muted-foreground">
          Layer {element.elementNumber}
        </span>
        <span className="text-xs capitalize">{element.elementData.type}</span>
      </div>
      <div className="mt-1 text-xs truncate flex items-center justify-center h-20">
        {(() => {
          const style = element.elementData.style;
          switch (element.elementData.type) {
            case "text":
              const { innerHTML } = element.elementData as SceneTextData;

              const sanitizedHTML = DOMPurify.sanitize(innerHTML);
              return (
                <div
                  className="truncate"
                  style={{
                    ...style,
                    top: 0,
                    left: 0,
                    position: "relative",
                    zoom: 0.2,
                  }}
                  dangerouslySetInnerHTML={{ __html: sanitizedHTML }}
                />
              );
            case "image":
              const src = (element.elementData as SceneImageData).src;
              return (
                <img
                  src={mediaApi.retrieveMediaUrl(src)}
                  style={{
                    ...style,
                    top: 0,
                    left: 0,
                    position: "relative",
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "contain",
                  }}
                  alt="Element Preview"
                />
              );
            case "video":
              const videoSrc = mediaApi.retrieveMediaUrl(
                (element.elementData as any).src
              );
              return (
                <video
                  src={videoSrc}
                  preload="metadata"
                  controls={false}
                  autoPlay={false}
                  style={{
                    ...style,
                    top: 0,
                    left: 0,
                    position: "relative",
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "contain",
                    pointerEvents: "none",
                  }}
                />
              );
            default:
              return null;
          }
        })()}
      </div>
    </div>
  );
};

export default PositionDrawer;
