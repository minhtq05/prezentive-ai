import { Button } from "@/components/ui/button";
import { Download, Play, Trash2 } from "lucide-react";

import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { API_BASE, renderApi } from "@/lib/api/api";
import { formatDate } from "@/lib/date";
import { formatBytes } from "@/lib/format";
import { useEditorStore } from "@/stores/editor-store";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import useSWR from "swr";

export default function RenderButton() {
  const { mutate } = useSWR("/rendered-videos");
  const renderProject = useEditorStore((state) => state.renderProject);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const handleRenderNewProject = () => {
    renderProject(mutate);
    setIsSheetOpen(false);
  };

  return (
    <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
      <SheetTrigger asChild>
        <Button size="sm">Render</Button>
      </SheetTrigger>
      <SheetContent className="sm:max-w-md p-4 gap-2 h-screen overflow-auto">
        <p className="flex gap-2 items-center font-semibold text-xl">
          Project Renders
        </p>
        <div className="flex flex-col gap-4 py-4 overflow-auto">
          <Button onClick={handleRenderNewProject} className="w-full">
            Render New Video
          </Button>
          <div className="flex flex-col space-y-3 overflow-auto">
            <h3 className="text-sm font-medium text-muted-foreground">
              Previous Renders
            </h3>
            <PreviousRenders />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

const PreviousRenders = () => {
  const project = useEditorStore((state) => state.project);
  const { data, error, isLoading } = useSWR("/rendered-videos", () =>
    renderApi.fetchRenderedVideos(project!.id)
  );

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div className="text-red-500">Failed to load rendered videos.</div>;
  }

  return data && data.length > 0 ? (
    <div className="space-y-3 overflow-auto">
      {data.map((video) => (
        <div key={video.id} className="border rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-sm">{video.title}</h4>
            <div className="flex gap-1">
              <Button size="sm" variant="ghost">
                <Play className="h-4 w-4" />
              </Button>
              <Link href={`${API_BASE}/media/${video.originalFilename}`}>
                <Button size="sm" variant="ghost">
                  <Download className="h-4 w-4" />
                </Button>
              </Link>
              <Button
                size="sm"
                variant="ghost"
                className="hover:text-destructive"
                onClick={() => toast.error("Function not implemented")}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="text-xs text-muted-foreground space-y-1">
            <div className="flex justify-between">
              <span>Date: {formatDate(video.createdAt)}</span>
              {/* <span>Duration: {video.metadata.durationInSeconds} seconds</span> */}
            </div>
            <div>Size: {formatBytes(video.sizeBytes)}</div>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <div>No rendered videos found.</div>
  );
};
