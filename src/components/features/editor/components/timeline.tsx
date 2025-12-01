import { Button } from "@/components/ui/button";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { getFrameFromX, PIXELS_PER_SECOND } from "@/lib/frame";
import { useEditorMulti } from "@/lib/store-helper";
import { useEditorStore } from "@/stores/editor-store";
import type { Scene } from "@/types/editor-types";
import { DndContext, MouseSensor, useSensor, useSensors } from "@dnd-kit/core";
import {
  horizontalListSortingStrategy,
  SortableContext,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Pause, Play, Trash2 } from "lucide-react";
import { startTransition, useMemo } from "react";

const GAP_BETWEEN_SCENES = 8;

const EditorTimeline = () => {
  const {
    durationInSeconds,
    frame,
    orientation,
    currentSceneNumber,
    playing,
    toggle,
  } = useEditorMulti(
    "durationInSeconds",
    "frame",
    "orientation",
    "currentSceneNumber",
    "playing",
    "toggle"
  );
  const { fps } = orientation!;
  const playheadPosition = useMemo(() => {
    if (currentSceneNumber === null) {
      return 0;
    }
    return (
      (frame * PIXELS_PER_SECOND) / fps +
      currentSceneNumber * GAP_BETWEEN_SCENES
    );
  }, [frame, durationInSeconds]);

  return (
    <div className="size-full rounded-md bg-sidebar flex flex-col gap-2 p-4">
      <div className="flex-none w-full relative flex justify-center">
        <Button onClick={() => toggle()}>
          {playing ? <Pause /> : <Play />}
        </Button>
      </div>
      <div className="flex-auto relative min-h-fit flex flex-col overflow-x-auto">
        <div className="relative flex m-4 mt-8">
          <div
            className="absolute w-8 h-6 -translate-x-4 -translate-y-7 bg-primary rounded-xl flex items-center justify-center"
            style={{ left: playheadPosition }}
          >
            <p className="text-primary-foreground text-xs">
              {(frame / fps).toFixed(1)}
            </p>
          </div>
          <div
            className="absolute top-0 h-full w-px bg-primary"
            style={{ left: playheadPosition }}
          />
          <div className="flex flex-col gap-1">
            <SceneFilms />
            <div className="w-full h-9 rounded-md border-1 border-primary/10 border-dashed flex items-center px-4">
              Audio Track (Coming Soon!)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SceneFilms = () => {
  const { scenes, currentSceneNumber, moveScene, deleteScene } = useEditorMulti(
    "scenes",
    "currentSceneNumber",
    "moveScene",
    "deleteScene"
  );
  const sensors = useSensors(
    useSensor(MouseSensor, {
      // Require the mouse to move by 10 pixels before activating
      activationConstraint: {
        distance: 10,
      },
    })
  );

  const handleDragEnd = (event: any) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      const newIndex = scenes.findIndex((scene) => scene.id === over.id);
      startTransition(() => moveScene(active.id, newIndex));
    }
  };

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <SortableContext
        items={scenes.map((scene) => scene.id)}
        strategy={horizontalListSortingStrategy}
      >
        <div
          className="flex min-h-22 border-1 border-primary/10 rounded-md"
          style={{
            gap: `${GAP_BETWEEN_SCENES}px`,
          }}
        >
          {scenes.map((scene, index) => (
            <SortableSceneFilm
              key={scene.id}
              scene={scene}
              active={currentSceneNumber === index}
              onDelete={() => deleteScene(scene.id)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
};

const SortableSceneFilm = ({
  scene,
  active,
  onDelete,
}: {
  scene: Scene;
  active: boolean;
  onDelete: () => void;
}) => {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: scene.id, animateLayoutChanges: () => false });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const sceneWidth = scene.durationInSeconds * PIXELS_PER_SECOND;

  const handleOnClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const { scenes, durationInSeconds, pause, seekTo, orientation } =
      useEditorStore.getState();
    const { fps } = orientation!;
    let currentDurationInSeconds = 0;

    for (let i = 0; i < scenes.length; i++) {
      if (scenes[i].id === scene.id) {
        break;
      }
      currentDurationInSeconds += scenes[i].durationInSeconds;
    }

    const posLeft = e.currentTarget.getBoundingClientRect().left;

    pause();

    seekTo(
      getFrameFromX(
        currentDurationInSeconds * PIXELS_PER_SECOND + (e.clientX - posLeft),
        durationInSeconds,
        fps
      )
    );
  };

  return (
    <div
      className="flex flex-col gap-1"
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
    >
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <div
            style={{ width: sceneWidth }}
            className={`flex-none h-22 border-2 border-solid rounded-md relative bg-primary/5 ${
              active ? "border-primary" : "border-primary/10"
            }`}
            onClick={handleOnClick}
          >
            Scene #{scene.sceneNumber}
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onClick={onDelete}>
            <Trash2 />
            Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <div className="grow min-h-9 max-h-fit w-full overflow-auto flex flex-col gap-1">
        {!scene.sceneElements.length && (
          <div className="w-full h-9 bg-primary/2 border-1 border-primary/10 border-dashed rounded-sm flex items-center p-4">
            No elements
          </div>
        )}
        {scene.sceneElements.map((element) => {
          return (
            <div
              style={{ width: sceneWidth }}
              className="h-9 bg-primary/5 border-1 border-primary/10 rounded-sm flex items-center p-4 whitespace-nowrap overflow-hidden text-ellipsis"
              key={element.id}
            >
              {element.elementData.type} #{element.elementNumber}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EditorTimeline;
