"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, LayoutTemplate, Plus, Clock } from "lucide-react";
import { Chat } from "@/components/chat/Chat";
import { InputBar } from "@/components/chat/InputBar";

interface DeckSummary {
  id: string;
  title: string;
  theme: string;
  coverUrl: string | null;
  updatedAt: string;
  _count: { slides: number };
}

export default function HomePage() {
  const [tab, setTab] = useState<"recents" | "templates" | "mine" | "workspace">(
    "mine"
  );
  const [decks, setDecks] = useState<DeckSummary[]>([]);
  const [initialPrompt] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/decks")
      .then((r) => (r.ok ? r.json() : { decks: [] }))
      .then((d) => setDecks(d.decks || []));
  }, []);

  if (initialPrompt !== null) {
    // Transition to chat with pre-filled message
    return (
      <div className="flex h-full w-full min-w-0 flex-1">
        <Chat
          emptyState={null}
          initialMessages={
            initialPrompt
              ? [
                  {
                    id: crypto.randomUUID(),
                    role: "user",
                    content: initialPrompt,
                  },
                ]
              : []
          }
        />
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col overflow-y-auto">
      <div className="absolute right-6 top-4">
        <Link
          href="/new"
          className="rounded-md border bg-background px-3 py-1.5 text-xs font-medium hover:bg-secondary"
        >
          New blank deck
        </Link>
      </div>

      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_20%,rgba(0,0,0,0.04),transparent_60%)]" />

      <div className="mx-auto mt-24 w-full max-w-3xl px-6">
        <h1 className="text-center text-3xl font-semibold tracking-tight">
          What are we creating today?
        </h1>
        <div className="mt-8">
          <InputBar
            onSubmit={(text) => router.push(`/new?q=${encodeURIComponent(text)}`)}
            placeholder="Describe your deck, paste notes, or ask Muse…"
          />
        </div>

        <div className="mt-10 flex items-center justify-center gap-2">
          <TabBtn active={tab === "recents"} onClick={() => setTab("recents")}>
            Recents
          </TabBtn>
          <TabBtn
            active={tab === "templates"}
            onClick={() => setTab("templates")}
          >
            Templates <ChevronDown className="ml-1 h-3 w-3" />
          </TabBtn>
          <TabBtn active={tab === "mine"} onClick={() => setTab("mine")}>
            My decks
          </TabBtn>
          <TabBtn
            active={tab === "workspace"}
            onClick={() => setTab("workspace")}
          >
            WorkspaceC
          </TabBtn>
        </div>

        <div className="mb-16 mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {tab === "mine" &&
            (decks.length === 0 ? (
              <EmptyCard />
            ) : (
              decks.map((d) => (
                <DeckCard
                  key={d.id}
                  deck={d}
                  onOpen={() => router.push(`/decks/${d.id}`)}
                />
              ))
            ))}
          {tab === "templates" && (
            <>
              <TemplateCard
                title="Internal Project Proposal"
                tag="Strategy & planning, Business"
                gradient="from-blue-700 to-blue-900"
                count={9}
              />
              <TemplateCard
                title="Creative Agency Proposal"
                tag="Pitch, Agency"
                gradient="from-rose-100 to-stone-100"
                count={13}
              />
              <TemplateCard
                title="Internal Product Showcase"
                tag="Product"
                gradient="from-stone-700 to-stone-900"
                count={16}
              />
            </>
          )}
          {tab === "recents" && <EmptyCard />}
          {tab === "workspace" && <EmptyCard />}
        </div>
      </div>
    </div>
  );
}

function TabBtn({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
        active
          ? "bg-background shadow-sm"
          : "border-transparent text-muted-foreground hover:bg-secondary"
      }`}
    >
      {children}
    </button>
  );
}

function EmptyCard() {
  return (
    <div className="col-span-full rounded-xl border border-dashed bg-background p-10 text-center">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
        <Plus className="h-4 w-4 text-muted-foreground" />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        No decks yet. Start typing above to create your first one.
      </p>
    </div>
  );
}

function DeckCard({
  deck,
  onOpen,
}: {
  deck: DeckSummary;
  onOpen: () => void;
}) {
  return (
    <button
      onClick={onOpen}
      className="group flex flex-col overflow-hidden rounded-xl border bg-background text-left shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex h-44 items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 p-4 text-center text-sm text-muted-foreground">
        <span className="line-clamp-3 text-base font-semibold text-foreground">
          {deck.title}
        </span>
      </div>
      <div className="flex items-center justify-between p-4">
        <div>
          <div className="text-sm font-medium">{deck.title}</div>
          <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {new Date(deck.updatedAt).toLocaleDateString()}
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <span>{deck._count.slides}</span>
          <LayoutTemplate className="h-3.5 w-3.5" />
        </div>
      </div>
    </button>
  );
}

function TemplateCard({
  title,
  tag,
  gradient,
  count,
}: {
  title: string;
  tag: string;
  gradient: string;
  count: number;
}) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border bg-background text-left shadow-sm">
      <div className={`h-44 bg-gradient-to-br ${gradient} p-5`}>
        <div className="text-lg font-semibold text-white drop-shadow">
          {title}
        </div>
      </div>
      <div className="flex items-center justify-between p-4">
        <div>
          <div className="text-sm font-medium">{title}</div>
          <div className="text-[11px] text-muted-foreground">
            By SlideWe / {tag}
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          {count}
          <LayoutTemplate className="h-3.5 w-3.5" />
        </div>
      </div>
    </div>
  );
}
