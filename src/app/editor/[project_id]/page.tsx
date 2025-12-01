"use client";

import Sidebar from "@/components/features/editor/components/sidebar";
import EditorTimeline from "@/components/features/editor/components/timeline";
import { EditorPlayer } from "@/components/features/editor/player/components/player";
import EditorTabs from "@/components/features/editor/tabs//components/tabs";
import EditorToolbar from "@/components/features/editor/toolbar/components/toolbar";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import useTimeLine from "@/hooks/use-timeline";
import { useEditorMulti } from "@/lib/store-helper";
import { useParams } from "next/navigation";
import useSWR from "swr";
import EditorHeader from "./header";

const EditorPage = () => {
  const params = useParams<{ project_id: string }>();
  const { project, initializeProject } = useEditorMulti(
    "project",
    "initializeProject"
  );
  const { isLoading, error } = useSWR(
    ["/editor/initialize", params.project_id],
    () => initializeProject(params.project_id!),
    { revalidateOnFocus: false }
  );
  useTimeLine();

  if (isLoading) {
    return (
      <div className="size-full flex items-center justify-center">
        Loading project...
      </div>
    );
  }

  if (error) {
    return (
      <div className="size-full flex items-center justify-center">
        Error while loading project. Please try refreshing the page.
      </div>
    );
  }

  if (project) {
    return (
      <div className="size-full flex">
        <div className="flex-auto flex flex-col overflow-auto">
          <EditorHeader />
          <EditorToolbar />
          <div className="flex-auto flex overflow-auto">
            <div className="flex-auto flex flex-col overflow-auto">
              <ResizablePanelGroup direction="vertical" className="size-full">
                <ResizablePanel defaultSize={70} minSize={20}>
                  <EditorPlayer />
                </ResizablePanel>
                <ResizableHandle withHandle />
                <ResizablePanel defaultSize={30} className="p-2 min-h-fit">
                  <EditorTimeline />
                </ResizablePanel>
              </ResizablePanelGroup>
            </div>
            <EditorTabs />
            <Sidebar />
          </div>
        </div>
      </div>
    );
  }
};

export default EditorPage;
