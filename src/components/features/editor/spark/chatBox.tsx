import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { projectsApi } from "@/lib/api/api";
import { useEditorMulti } from "@/lib/store-helper";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { Send } from "lucide-react";
import { useRef } from "react";
import { v4 as uuid } from "uuid";
import MessagesList from "./messagesList";

export default function ChatBox() {
  const chatboxRef = useRef<HTMLTextAreaElement>(null);
  const { project, currentChatSession } = useEditorMulti(
    "project",
    "currentChatSession"
  );

  const { messages, sendMessage, setMessages } = useChat({
    transport: new DefaultChatTransport({
      api: project?.id ? projectsApi.getChatEndpoint(project.id) : "",
      prepareSendMessagesRequest: () => {
        const message = chatboxRef.current?.value || "";
        chatboxRef.current!.value = "";
        let sessionId;
        let createNew = false;
        if (currentChatSession) {
          sessionId = currentChatSession.id;
        } else {
          sessionId = `llm_chat_session_${uuid()}`;
          createNew = true;
        }
        return {
          body: {
            message,
            sessionId,
            createNew,
          },
        };
      },
      credentials: "include",
    }),
  });

  console.log("Messages:", messages);

  return (
    <>
      {/* Chat Input */}
      <InputGroup>
        <InputGroupTextarea
          ref={chatboxRef}
          placeholder="Ask, Search or Chat..."
          className="resize-none"
          rows={2}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage({
                parts: [
                  { type: "text", text: chatboxRef.current?.value || "" },
                ],
              });
            }
          }}
        />
        <InputGroupAddon align="block-end">
          <Select defaultValue="gemini-2.0-flash-lite">
            <SelectTrigger className="shadow-none border-none px-2 py-0 !h-4">
              <SelectValue placeholder="Select a model" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="gemini-2.0-flash-lite">
                  Gemini 2.5 Flash Lite
                </SelectItem>
                <SelectItem value="cookie-baker">Cookie Baker</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <InputGroupText className="ml-auto">0% used</InputGroupText>
          <Separator orientation="vertical" className="!h-4" />
          <InputGroupButton
            type="submit"
            variant="default"
            className="rounded-full"
            size="icon-xs"
          >
            <Send className="w-2 h-2" />
            <span className="sr-only">Send</span>
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <MessagesList messages={messages} />
    </>
  );
}
