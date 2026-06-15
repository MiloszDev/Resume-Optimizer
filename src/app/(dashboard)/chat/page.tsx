"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Loader2, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ExtractionCard } from "@/components/chat/ExtractionCard";
import { useProfile } from "@/store/profileStore";
import type { Profile } from "@/types";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  extracted?: Partial<Profile>;
}

const WELCOME: ChatMessage = {
  role: "assistant",
  content:
    "Hi! I'm here to help you build your profile. Tell me about yourself — paste your old CV, describe a job you had, share a project you built, or just talk about your experience. I'll extract everything and save it to your profile automatically.",
};

export default function ChatPage() {
  const { dispatch } = useProfile();
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function autoResize() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  }

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = { role: "user", content: text };
    const history = [...messages, userMsg].filter((m) => m.role !== "assistant" || !m.extracted).map(({ role, content }) => ({ role, content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      const data = await res.json();
      const { reply, extracted } = data;

      // Dispatch extracted items to profile store
      if (extracted.experiences?.length) dispatch({ type: "ADD_EXPERIENCES", payload: extracted.experiences });
      if (extracted.projects?.length) dispatch({ type: "ADD_PROJECTS", payload: extracted.projects });
      if (extracted.skills?.length) dispatch({ type: "ADD_SKILLS", payload: extracted.skills });
      if (extracted.achievements?.length) dispatch({ type: "ADD_ACHIEVEMENTS", payload: extracted.achievements });

      const hasExtracted = Object.values(extracted).some((v: unknown) => Array.isArray(v) && v.length > 0);

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: reply, extracted: hasExtracted ? extracted : undefined },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border px-8 py-5 shrink-0">
        <MessageSquare className="h-5 w-5 text-primary" strokeWidth={2} />
        <div>
          <h1 className="text-base font-semibold text-foreground leading-tight">Profile Builder</h1>
          <p className="text-xs text-muted-foreground">
            Tell me about your experience — I'll save everything to your profile.
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-8 py-6 flex flex-col gap-6">
        {messages.map((msg, i) => (
          <div key={i} className={`flex flex-col gap-2 ${msg.role === "user" ? "items-end" : "items-start"} max-w-2xl ${msg.role === "user" ? "ml-auto" : "mr-auto"} w-full`}>
            <div
              className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground rounded-br-sm"
                  : "bg-card border border-border text-foreground rounded-bl-sm"
              }`}
            >
              {msg.content}
            </div>
            {msg.extracted && <ExtractionCard extracted={msg.extracted} />}
          </div>
        ))}

        {loading && (
          <div className="flex items-start max-w-2xl mr-auto">
            <div className="rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-3">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="shrink-0 border-t border-border px-8 py-4">
        <div className="flex items-end gap-3 rounded-xl border border-input bg-background px-4 py-3 focus-within:ring-2 focus-within:ring-ring transition-shadow">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => { setInput(e.target.value); autoResize(); }}
            onKeyDown={handleKeyDown}
            placeholder="Paste your CV, describe a role, share a project… (Enter to send, Shift+Enter for new line)"
            rows={1}
            className="flex-1 resize-none bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none leading-relaxed"
          />
          <Button
            onClick={send}
            disabled={loading || !input.trim()}
            size="sm"
            className="shrink-0 gap-1.5 cursor-pointer h-8"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Send
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Extracted data is saved automatically to your profile.
        </p>
      </div>
    </div>
  );
}
