import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { designApi } from "@/lib/api/design-api";
import { useEditorMulti } from "@/lib/store-helper";
import useSWR from "swr";

const DesignDrawer = () => {
  return (
    <div className="p-4 h-full">
      <Tabs defaultValue="inspo" className="h-full">
        <TabsList className="w-full">
          <TabsTrigger value="inspo">Inspo</TabsTrigger>
          <TabsTrigger value="layouts">Layouts</TabsTrigger>
        </TabsList>

        <TabsContent value="inspo" className="mt-4">
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Templates from the Internet</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="border rounded p-3 cursor-pointer hover:border-primary">
                <div className="aspect-video bg-muted rounded mb-2"></div>
                <p className="text-xs">Lecture Presentation</p>
              </div>
              <div className="border rounded p-3 cursor-pointer hover:border-primary">
                <div className="aspect-video bg-muted rounded mb-2"></div>
                <p className="text-xs">Minimal Portfolio</p>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="layouts" className="mt-4">
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Prebuilt Layouts</h3>
            <LayoutsTab />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

const LayoutsTab = () => {
  const { data, error, isLoading } = useSWR(
    "/designs/scene-layouts",
    designApi.fetchSceneLayouts
  );
  const { addScene, scenes } = useEditorMulti("addScene", "scenes");
  const scenesLength = scenes.length;
  const sceneNumber = scenesLength;

  if (error) {
    return <div>Error loading scene layouts. Please try again.</div>;
  }

  if (isLoading) {
    return <div>Fetching Scene Layouts...</div>;
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      {data &&
        data.map((layout, index) => (
          <div
            key={index}
            className="border rounded p-3 cursor-pointer hover:border-primary"
            onClick={() => {
              addScene({ ...layout.data, sceneNumber });
            }}
          >
            <div className="aspect-video bg-muted rounded mb-2 flex items-center justify-center text-xs text-muted-foreground text-center">
              Placeholder
            </div>
            <p className="text-xs text-nowrap w-full overflow-hidden text-ellipsis">
              {layout.title}
            </p>
          </div>
        ))}
    </div>
  );
};

export default DesignDrawer;
