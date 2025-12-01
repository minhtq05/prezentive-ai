import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useEditorMulti } from "@/lib/store-helper";
import { Clock, History } from "lucide-react";
import { startTransition, Suspense, useEffect } from "react";

const formatDate = (date: Date | string) => {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function ChatHistory() {
  const { project, chatSessions, fetchChatSessions } = useEditorMulti(
    "project",
    "chatSessions",
    "fetchChatSessions"
  );

  useEffect(() => {
    startTransition(async () => {
      await fetchChatSessions();
    });
  }, [project]);

  return (
    <div className="border rounded-lg size-full overflow-auto flex flex-col">
      <div className="p-3 border-b">
        <h3 className="text-sm font-medium flex items-center gap-2">
          <History className="h-4 w-4" />
          Chat History
        </h3>
      </div>

      <ScrollArea className="flex-auto overflow-auto">
        <Suspense
          fallback={
            <div className="p-4 text-center text-muted-foreground">
              Loading chat history...
            </div>
          }
        >
          {chatSessions === null || chatSessions.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">
              No chat sessions found
            </div>
          ) : (
            <div className="p-2 space-y-2">
              {chatSessions.map((session) => (
                <Card
                  key={session.id}
                  className="cursor-pointer hover:bg-muted/50 transition-colors shadow-none"
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <h4 className="text-sm font-medium truncate pr-2">
                        {session.title}
                      </h4>
                      <div
                        className={`flex-shrink-0 w-2 h-2 rounded-full ${
                          session.isActive ? "bg-green-500" : "bg-gray-300"
                        }`}
                      />
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>Updated: {formatDate(session.updatedAt)}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </Suspense>
      </ScrollArea>
    </div>
  );
}
