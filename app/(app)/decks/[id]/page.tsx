"use client";
import { use, useEffect, useState } from "react";
import { SlideCanvas, type SlideDoc } from "@/components/slides/SlideCanvas";
import { Chat } from "@/components/chat/Chat";
import { Loader2, Download, Share2 } from "lucide-react";

export default function DeckPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [deck, setDeck] = useState<{
    id: string;
    title: string;
    theme: string;
  } | null>(null);
  const [slides, setSlides] = useState<SlideDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(0);

  useEffect(() => {
    fetch(`/api/decks/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setDeck(d.deck);
        setSlides(d.slides || []);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-1">
      <div className="flex h-full min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b px-4 py-2">
          <div className="text-sm font-medium">{deck?.title}</div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 rounded-md border px-3 py-1 text-xs hover:bg-secondary">
              <Share2 className="h-3 w-3" /> Share
            </button>
            <button className="flex items-center gap-1.5 rounded-md border px-3 py-1 text-xs hover:bg-secondary">
              <Download className="h-3 w-3" /> Export
            </button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1">
          <div className="w-[160px] shrink-0 overflow-y-auto border-r bg-gray-50 p-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setActive(i)}
                className={`mb-2 w-full rounded-md border bg-white p-1 text-left transition-all ${
                  active === i ? "ring-2 ring-primary" : "hover:shadow"
                }`}
              >
                <div className="overflow-hidden rounded-sm">
                  <div
                    className="pointer-events-none origin-top-left"
                    style={{ transform: "scale(0.09)", width: 1500, height: 850 }}
                  >
                    <SlideCanvas slide={s} scale={1} />
                  </div>
                </div>
                <div className="mt-1 truncate px-1 text-[10px] text-muted-foreground">
                  {i + 1}. {s.title}
                </div>
              </button>
            ))}
          </div>

          <div className="flex min-w-0 flex-1 items-center justify-center overflow-auto bg-gray-100 p-8">
            {slides[active] && (
              <div className="origin-center" style={{ transform: "scale(0.55)" }}>
                <SlideCanvas slide={slides[active]} scale={1} />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="w-[380px] shrink-0 border-l">
        <Chat deckId={id} />
      </div>
    </div>
  );
}
