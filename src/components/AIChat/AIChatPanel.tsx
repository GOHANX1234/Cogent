"use client";

import { useState, useRef, useEffect } from "react";
import { useEditorStore } from "@/store/editorStore";
import type { ChatMessage } from "@/types";
import { Send, Bot, User, Trash2, Copy, Check, Loader2 } from "lucide-react";

function MessageBubble({ message }: { message: ChatMessage }) {
  const [copied, setCopied] = useState(false);
  const isAI = message.role === "assistant";

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderContent = (content: string) => {
    const parts = content.split(/(```[\s\S]*?```)/g);
    return parts.map((part, i) => {
      if (part.startsWith("```")) {
        const lines = part.slice(3, -3).split("\n");
        const lang = lines[0] || "";
        const code = lines.slice(1).join("\n");
        return (
          <div key={i} className="my-2 rounded-md overflow-hidden border border-[#3e3e3e]">
            <div className="flex items-center justify-between px-3 py-1 bg-[#2d2d2d] text-xs text-gray-400">
              <span>{lang || "code"}</span>
              <button
                onClick={() => copyCode(code)}
                className="flex items-center gap-1 hover:text-white transition-colors"
              >
                {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <pre className="bg-[#1e1e1e] p-3 text-xs overflow-x-auto text-gray-200 font-mono">
              {code}
            </pre>
          </div>
        );
      }
      return (
        <p key={i} className="text-sm leading-relaxed whitespace-pre-wrap">
          {part}
        </p>
      );
    });
  };

  return (
    <div className={`flex gap-2.5 py-3 px-3 ${isAI ? "bg-[#1a1a2e]/40" : ""}`}>
      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
        isAI ? "bg-blue-600" : "bg-[#3e3e3e]"
      }`}>
        {isAI ? <Bot className="w-3.5 h-3.5 text-white" /> : <User className="w-3.5 h-3.5 text-white" />}
      </div>
      <div className="flex-1 min-w-0 text-gray-200">
        {renderContent(message.content)}
      </div>
    </div>
  );
}

export default function AIChatPanel() {
  const { chatMessages, addChatMessage, clearChat, getActiveFile } = useEditorStore();
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, streamingContent]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    addChatMessage(userMessage);
    setInput("");
    setIsLoading(true);
    setStreamingContent("");

    const activeFile = getActiveFile();

    try {
      const messages = [...chatMessages, userMessage].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages,
          currentFile: activeFile?.name,
          currentCode: activeFile?.content,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "AI request failed");
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value);
        const lines = text.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") break;
            try {
              const parsed = JSON.parse(data);
              fullContent += parsed.content;
              setStreamingContent(fullContent);
            } catch {}
          }
        }
      }

      const aiMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: fullContent,
        timestamp: new Date(),
      };

      addChatMessage(aiMessage);
      setStreamingContent("");
    } catch (err: unknown) {
      const aiMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: err instanceof Error
          ? `Error: ${err.message}`
          : "Sorry, something went wrong. Make sure your OPENAI_API_KEY is set.",
        timestamp: new Date(),
      };
      addChatMessage(aiMessage);
      setStreamingContent("");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e]">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#3e3e3e] bg-[#252526]">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-blue-400" />
          <span className="text-xs font-semibold text-gray-300">AI Assistant</span>
        </div>
        <button
          onClick={clearChat}
          className="p-1 text-gray-400 hover:text-white hover:bg-[#3e3e3e] rounded transition-colors"
          title="Clear chat"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {chatMessages.length === 0 && !streamingContent && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-4">
            <Bot className="w-10 h-10 text-blue-400 opacity-60" />
            <p className="text-sm text-gray-400">AI coding assistant</p>
            <p className="text-xs text-gray-600">Ask me to write, debug, or explain your code</p>
            <div className="flex flex-col gap-1.5 w-full mt-2">
              {[
                "Explain this code",
                "Add error handling",
                "Write a function to...",
                "What's wrong with this?",
              ].map((s) => (
                <button
                  key={s}
                  onClick={() => setInput(s)}
                  className="text-xs text-left px-3 py-1.5 rounded border border-[#3e3e3e] text-gray-400 hover:text-gray-200 hover:border-[#555] transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {chatMessages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {streamingContent && (
          <MessageBubble
            message={{
              id: "streaming",
              role: "assistant",
              content: streamingContent,
              timestamp: new Date(),
            }}
          />
        )}

        {isLoading && !streamingContent && (
          <div className="flex items-center gap-2 px-3 py-3">
            <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center">
              <Bot className="w-3.5 h-3.5 text-white" />
            </div>
            <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-[#3e3e3e] p-2">
        <div className="flex gap-2 items-end">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Ask AI anything... (Enter to send)"
            rows={2}
            className="flex-1 bg-[#2d2d2d] text-sm text-gray-200 placeholder-gray-500 px-3 py-2 rounded-md border border-[#3e3e3e] focus:border-blue-500 outline-none resize-none"
          />
          <button
            onClick={sendMessage}
            disabled={isLoading || !input.trim()}
            className="p-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-md transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
