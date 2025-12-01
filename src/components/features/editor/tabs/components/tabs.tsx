import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Animations } from "@/lib/icon";
import { useEditorMulti } from "@/lib/store-helper";
import { Image, ScrollText, Stars, Type, X } from "lucide-react";
import type { JSX } from "react";
import AnimationsDrawer from "./animations-drawer";
import DesignDrawer from "./design-drawer";
import PositionDrawer from "./position-drawer";
import ScriptsDrawer from "./scripts-drawer";
import StockDrawer from "./stock-drawer";
import TextDrawer from "./text-drawer";

export interface TabContent {
  icon: any;
  content: JSX.Element;
}

export const sidebarTabs: { [key: string]: TabContent } = {
  Design: {
    icon: Stars,
    content: <DesignDrawer />,
  },
  Scripts: {
    icon: ScrollText,
    content: <ScriptsDrawer />,
  },
  // Gen: {
  //   icon: Clapperboard,
  //   content: <p>Image Gen Drawer</p>,
  // },
  // Uploads: {
  //   icon: Folder,
  //   content: <p>Uploads Drawer</p>,
  // },
  Stock: {
    icon: Image,
    content: <StockDrawer />,
  },
  Text: {
    icon: Type,
    content: <TextDrawer />,
  },
  // Spark: {
  //   icon: MessageCircle,
  //   content: <SparkDrawer />,
  // },
  // Shapes: {
  //   icon: Shapes,
  //   content: <p>Shapes Drawer</p>,
  // },
  // Templates: {
  //   icon: Newspaper,
  //   content: <p>Templates Drawer</p>,
  // },
};

export const elementTabs: { [key: string]: TabContent } = {
  Animations: {
    icon: Animations,
    content: <AnimationsDrawer />,
  },
  Position: {
    icon: Stars,
    content: <PositionDrawer />,
  },
};

export const tabs = {
  ...sidebarTabs,
  ...elementTabs,
};

const EditorTabs = () => {
  const { tab, setTab } = useEditorMulti("tab", "setTab");

  return (
    <Tabs value={tab || ""}>
      {Object.entries(tabs).map(([key, value]) => (
        <TabsContent
          key={key}
          value={key}
          asChild
          forceMount
          hidden={tab !== key}
        >
          <div className="w-120 p-4 mb-2 flex flex-col rounded-md bg-sidebar overflow-auto">
            <div className="flex justify-between items-center">
              <p className="flex gap-2 items-center font-semibold text-xl">
                <value.icon className="size-5" /> {key}
              </p>
              <Button variant="ghost" onClick={() => setTab(null)} size="sm">
                <X />
              </Button>
            </div>
            <div className="flex-auto flex flex-col overflow-auto p-2">
              {value.content}
            </div>
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
};

export default EditorTabs;
