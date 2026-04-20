"use client";
import { Chat } from "@/components/chat/Chat";
import type { ChatMessage } from "@/components/chat/MessageBubble";
import { Sparkles } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo } from "react";

function NewDeckInner() {
  const params = useSearchParams();
  const q = params.get("q") || "";

  const initial: ChatMessage[] = useMemo(
    () =>
      q
        ? [{ id: "seed", role: "user", content: q }]
        : [],
    [q]
  );

  return (
    <div className="flex h-full w-full flex-1">
      <Chat
        initialMessages={initial}
        emptyState={
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="text-2xl font-semibold tracking-tight">
              What are we creating today?
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Describe your deck, paste notes, or ask Muse anything. I remember
              everything across sessions.
            </p>
          </div>
        }
      />
    </div>
  );
}

export default function NewDeckPage() {
  return (
    <Suspense>
      <NewDeckInner />
    </Suspense>
  );
}
