import {
  defaultEnterAnimations,
  defaultExitAnimations,
} from "@/components/features/editor/player/components/animations";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEditorMulti } from "@/lib/store-helper";
import { Check } from "lucide-react";
import { useMemo } from "react";

const AnimationsDrawer = () => {
  const { overlay, setOverlay, currentScene } = useEditorMulti(
    "overlay",
    "setOverlay",
    "currentScene"
  );
  const enterAnimation = useMemo(() => {
    if (!overlay?.elementData) return null;
    return overlay.elementData["enterAnimation"] || null;
  }, [overlay]);
  const exitAnimation = useMemo(() => {
    if (!overlay?.elementData) return null;
    return overlay.elementData["exitAnimation"] || null;
  }, [overlay]);

  const handleAnimationSelect = (animation: string, type: "enter" | "exit") => {
    if (!overlay) return;

    if (!currentScene) return;

    const updateKey = type === "enter" ? "enterAnimation" : "exitAnimation";

    setOverlay(
      {
        ...overlay,
        elementData: {
          ...overlay.elementData,
          [updateKey]: animation,
        },
      },
      true
    );
  };

  return (
    <div className="p-4">
      <Tabs defaultValue="element" className="h-full">
        <TabsList className="w-full">
          <TabsTrigger value="scene">Scene</TabsTrigger>
          <TabsTrigger value="element">Element</TabsTrigger>
        </TabsList>

        <TabsContent value="scene" className="mt-4">
          Scene Transitions Coming Soon!
        </TabsContent>
        <TabsContent value="element" className="mt-4 space-y-4">
          {overlay ? (
            <>
              <div className="w-full space-y-2">
                <h3 className="text-sm font-medium">Enter Animations</h3>
                <div className="grid grid-cols-3 gap-2">
                  {Object.keys(defaultEnterAnimations).map((animation) => {
                    const isSelected = enterAnimation === animation;

                    return (
                      <Button
                        key={`animation_${animation}`}
                        variant={isSelected ? "default" : "outline"}
                        className="h-24 relative flex flex-col items-center justify-center"
                        onClick={() =>
                          handleAnimationSelect(animation, "enter")
                        }
                      >
                        <span className="text-sm font-medium">
                          {animation.replace(/([a-z](?=[A-Z]))/g, "$1 ")}
                        </span>
                        {isSelected && (
                          <Check className="absolute top-1 right-1 h-3 w-3" />
                        )}
                      </Button>
                    );
                  })}
                </div>
              </div>
              <div className="w-full space-y-2">
                <h3 className="text-sm font-medium">Exit Animations</h3>
                <div className="grid grid-cols-3 gap-2">
                  {Object.keys(defaultExitAnimations).map((animation) => {
                    const isSelected = exitAnimation === animation;

                    return (
                      <Button
                        key={`animation_${animation}`}
                        variant={isSelected ? "default" : "outline"}
                        className="h-24 relative flex flex-col items-center justify-center"
                        onClick={() => handleAnimationSelect(animation, "exit")}
                      >
                        <span className="text-sm font-medium">
                          {animation.replace(/([a-z](?=[A-Z]))/g, "$1 ")}
                        </span>
                        {isSelected && (
                          <Check className="absolute top-1 right-1 h-3 w-3" />
                        )}
                      </Button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-32 text-muted-foreground">
              Please select an element
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AnimationsDrawer;
