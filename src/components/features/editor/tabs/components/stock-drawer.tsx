import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useEffect, type JSX } from "react";

interface StockSource {
  id: string;
  name: string | JSX.Element;
}

const stockSources: StockSource[] = [
  {
    id: "google-saerch",
    name: "Google Search",
    // url: "https://www.google.com/search?site=imghp&as_rights=(cc_publicdomain%7Ccc_attribute%7Ccc_sharealike).-(cc_noncommercial%7Ccc_nonderived)&udm=2",
  },
];

const StockDrawer = () => {
  return (
    <div className="space-y-4 p-4">
      <div className="space-y-2">
        {stockSources.map((source) => (
          <Sheet key={source.id}>
            <SheetTrigger asChild>
              <Button variant="outline" className="w-full justify-start">
                {source.name}
              </Button>
            </SheetTrigger>
            <SheetContent className="sm:max-w-[1000px] w-full gap-0">
              <SheetHeader>
                <SheetTitle>Google Search</SheetTitle>
              </SheetHeader>
              <GoogleImages />
            </SheetContent>
          </Sheet>
        ))}
      </div>
    </div>
  );
};

const GoogleImages = () => {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://cse.google.com/cse.js?cx=22504e0ea9b3c4d1a";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  return (
    <div className="size-full overflow-auto">
      <div className="gcse-search"></div>
    </div>
  );
};

export default StockDrawer;
