"use client";
import { useEffect, useRef, useState } from "react";
import { InputBar } from "./InputBar";
import { MessageBubble, type ChatMessage } from "./MessageBubble";
import { useUI } from "@/lib/store";
import { extractStorylineBlock, parseStoryline } from "@/lib/ai/parse-storyline";
import { ChevronDown } from "lucide-react";

interface ChatProps {
  conversationId?: string;
  deckId?: string;
  initialMessages?: ChatMessage[];
  emptyState?: React.ReactNode;
}

export function Chat({
  conversationId,
  deckId,
  initialMessages = [],
  emptyState,
}: ChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState<number | undefined>();
  const [convId, setConvId] = useState<string | undefined>(conversationId);
  const model = useUI((s) => s.model);
  const setStoryline = useUI((s) => s.setStoryline);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (autoScroll && scrollerRef.current) {
      scrollerRef.current.scrollTop = scrollerRef.current.scrollHeight;
    }
  }, [messages, autoScroll]);

  useEffect(() => {
    fetch("/api/usage")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.remaining !== undefined) setRemaining(d.remaining);
      })
      .catch(() => {});
  }, []);

  const send = async (text: string) => {
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
    };
    const assistantMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
    };
    setMessages((m) => [...m, userMsg, assistantMsg]);
    setBusy(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: convId,
          deckId,
          model,
          messages: [...messages, userMsg].map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const msg =
          err?.error ||
          (res.status === 429
            ? "Daily token limit reached. Try again after reset."
            : "Something went wrong.");
        setMessages((m) =>
          m.map((x) =>
            x.id === assistantMsg.id ? { ...x, content: `⚠️ ${msg}` } : x
          )
        );
        setBusy(false);
        return;
      }

      const newConvId = res.headers.get("x-conversation-id");
      if (newConvId && !convId) setConvId(newConvId);
      const remHdr = res.headers.get("x-tokens-remaining");
      if (remHdr) setRemaining(parseInt(remHdr, 10));

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      if (reader) {
        // Stream protocol: plain SSE-like "data: " lines or raw text.
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          // Vercel AI SDK `toDataStreamResponse` prefixes parts. We just extract text.
          for (const line of chunk.split("\n")) {
            if (!line) continue;
            const idx = line.indexOf(":");
            if (idx <= 0) {
              acc += line;
              continue;
            }
            const head = line.slice(0, idx);
            const rest = line.slice(idx + 1);
            try {
              const parsed = JSON.parse(rest);
              if (head === "0" && typeof parsed === "string") acc += parsed;
              else if (head === "g" && typeof parsed === "string") {
                /* reasoning — ignore */
              }
            } catch {
              acc += rest;
            }
          }
          setMessages((m) =>
            m.map((x) => (x.id === assistantMsg.id ? { ...x, content: acc } : x))
          );
        }
      }

      const storyXml = extractStorylineBlock(acc);
      if (storyXml) {
        const parsed = parseStoryline(storyXml);
        if (parsed) setStoryline(parsed);
      }
    } catch (e) {
      setMessages((m) =>
        m.map((x) =>
          x.id === assistantMsg.id
            ? { ...x, content: `⚠️ ${(e as Error).message}` }
            : x
        )
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex h-full flex-col">
      <div
        ref={scrollerRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          const nearBottom =
            el.scrollHeight - el.scrollTop - el.clientHeight < 100;
          setAutoScroll(nearBottom);
        }}
        className="flex-1 overflow-y-auto px-6 py-6"
      >
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            {emptyState}
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
            {messages.map((m) => (
              <MessageBubble key={m.id} msg={m} />
            ))}
          </div>
        )}
        {!autoScroll && (
          <button
            onClick={() => {
              setAutoScroll(true);
              scrollerRef.current?.scrollTo({
                top: scrollerRef.current.scrollHeight,
                behavior: "smooth",
              });
            }}
            className="absolute bottom-24 right-1/2 translate-x-1/2 rounded-full border bg-background p-1.5 shadow-sm hover:bg-secondary"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="border-t bg-background p-4">
        <div className="mx-auto w-full max-w-3xl">
          <div className="mb-1.5 text-xs text-muted-foreground">Reply to Muse</div>
          <InputBar
            onSubmit={send}
            busy={busy}
            tokensRemaining={remaining}
            onAttach={async (file) => {
              const fd = new FormData();
              fd.append("file", file);
              const r = await fetch("/api/attachments", {
                method: "POST",
                body: fd,
              });
              if (r.ok) {
                const d = await r.json();
                setMessages((m) => [
                  ...m,
                  {
                    id: crypto.randomUUID(),
                    role: "system",
                    content: `Attached **${d.name}** (${d.chunks} chunks indexed).`,
                  },
                ]);
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}
