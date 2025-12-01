import { ScrollArea } from "@/components/ui/scroll-area";
import { UIMessage } from "ai";
import { Bot, User } from "lucide-react";

export default function MessagesList({ messages }: { messages: UIMessage[] }) {
  return (
    <ScrollArea className="flex-1 mt-4 border overflow-auto rounded-lg">
      <div className="p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <Bot className="mx-auto h-8 w-8 mb-2 opacity-50" />
            <p>Start a conversation with Spark!</p>
          </div>
        ) : (
          messages.map((message, index: number) => (
            <div
              key={index}
              className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`flex gap-2 max-w-[80%] ${
                  message.role === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <div className="flex-shrink-0">
                  {message.role === "user" ? (
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-primary-foreground" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}
                </div>
                <div
                  className={`rounded-lg px-3 py-2 ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">
                    {message.parts.map((part, index) => (
                      <MessagePart key={index} part={part} />
                    ))}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </ScrollArea>
  );
}

const MessagePart = ({ part }: { part: any }) => {
  switch (part.type) {
    case "text":
      return <span>{part.text}</span>;
    default:
      return null;
    // return <span>{JSON.stringify(part)}</span>;
  }
};
