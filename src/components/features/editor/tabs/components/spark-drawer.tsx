import ChatBox from "@/components/features/editor/spark/chatBox";
import ChatHistory from "@/components/features/editor/spark/chatHistory";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { useEditorStore } from "@/stores/editor-store";
import { History, MessageSquare } from "lucide-react";
import { useState } from "react";

// TOOO: Fix this slop

const SparkDrawer = () => {
  const project = useEditorStore((state) => state.project);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [curSession, setCurSession] = useState<string | null>(null);

  return (
    <div className="space-y-2 size-full flex flex-col">
      <div className="flex items-center">
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setCurSession(null);
            setShowHistory(false);
          }}
        >
          New Chat
        </Button>
        <Button
          size="icon-sm"
          variant="ghost"
          className="ml-auto"
          onClick={() => setShowHistory(!showHistory)}
        >
          {showHistory ? <MessageSquare /> : <History />}
        </Button>
      </div>
      <Tabs
        value={showHistory ? "chat-history" : "chat"}
        className="flex-1 flex overflow-auto"
      >
        <TabsContent
          value="chat"
          forceMount
          hidden={showHistory}
          className="flex flex-col h-full"
        >
          <ChatBox />
        </TabsContent>
        <TabsContent value="chat-history" className="h-full">
          <ChatHistory />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SparkDrawer;
