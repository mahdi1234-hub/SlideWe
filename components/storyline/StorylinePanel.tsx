"use client";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  ChevronDown,
  Palette,
  Sparkles,
  Loader2,
  Check,
} from "lucide-react";
import { useUI } from "@/lib/store";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useRouter } from "next/navigation";

const THEMES = [
  { id: "default", label: "Default", swatches: ["#111827", "#f3f4f6", "#3b82f6"] },
  { id: "onyx", label: "Onyx", swatches: ["#0b0b10", "#1f2937", "#f59e0b"] },
  { id: "cobalt", label: "Cobalt", swatches: ["#0b2545", "#134e9e", "#f4f6fb"] },
  { id: "ivory", label: "Ivory", swatches: ["#faf7f2", "#2b2a28", "#c2410c"] },
  { id: "forest", label: "Forest", swatches: ["#064e3b", "#10b981", "#f0fdf4"] },
];

export function StorylinePanel() {
  const storyline = useUI((s) => s.storyline);
  const panelOpen = useUI((s) => s.panelOpen);
  const setPanelOpen = useUI((s) => s.setPanelOpen);
  const [theme, setTheme] = useState("default");
  const [showThemes, setShowThemes] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [done, setDone] = useState(false);
  const router = useRouter();

  const visible = panelOpen && storyline;

  const generate = async () => {
    if (!storyline) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/slides/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storyline, theme }),
      });
      if (res.ok) {
        const d = await res.json();
        setDone(true);
        setTimeout(() => router.push(`/decks/${d.deckId}`), 500);
      }
    } finally {
      setGenerating(false);
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          initial={{ x: "100%", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "100%", opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 32 }}
          className="relative flex h-full w-[560px] flex-shrink-0 flex-col border-l bg-background"
        >
          <div className="flex items-center justify-between border-b px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">Storyline</span>
              <span className="text-sm text-muted-foreground">· v1</span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-secondary text-foreground">Beta</Badge>
              <button
                onClick={() => setPanelOpen(false)}
                className="rounded-md p-1 text-muted-foreground hover:bg-secondary"
                aria-label="Close panel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <div className="mb-3">
              <h2 className="text-base font-semibold">{storyline.title}</h2>
              <p className="text-xs text-muted-foreground">
                {storyline.sections.length} sections · edit before generating
              </p>
            </div>
            <div className="flex flex-col gap-2">
              {storyline.sections.map((s, i) => (
                <div
                  key={i}
                  className={cn(
                    "group rounded-lg border bg-background p-3 transition-colors hover:border-foreground/30",
                    s.preset === "accent" && "ring-1 ring-orange-300",
                    s.preset === "contrast" && "bg-primary text-primary-foreground"
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div
                        className={cn(
                          "flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md text-[11px] font-medium",
                          s.preset === "contrast"
                            ? "bg-white/10 text-white"
                            : "bg-secondary text-foreground"
                        )}
                      >
                        {i + 1}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium">{s.title}</div>
                        {s.description && (
                          <div
                            className={cn(
                              "mt-0.5 line-clamp-2 text-xs",
                              s.preset === "contrast"
                                ? "text-white/70"
                                : "text-muted-foreground"
                            )}
                          >
                            {s.description}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5 pl-9">
                    <Tag preset={s.preset}>{s.category}</Tag>
                    <Tag preset={s.preset}>density: {s.density}</Tag>
                    <Tag preset={s.preset}>{s.preset}</Tag>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t bg-background/70 px-4 py-3 backdrop-blur">
            <div className="relative">
              <button
                onClick={() => setShowThemes(!showThemes)}
                className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs hover:bg-secondary"
              >
                <Palette className="h-3.5 w-3.5" />
                Choose theme
                <ChevronDown className="h-3 w-3" />
              </button>
              {showThemes && (
                <div className="absolute bottom-full left-0 mb-2 w-56 rounded-lg border bg-popover p-1 shadow-lg">
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setTheme(t.id);
                        setShowThemes(false);
                      }}
                      className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs hover:bg-secondary"
                    >
                      <span className="flex items-center gap-2">
                        <span className="flex -space-x-1">
                          {t.swatches.map((c, j) => (
                            <span
                              key={j}
                              className="h-3 w-3 rounded-full border border-white"
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </span>
                        {t.label}
                      </span>
                      {theme === t.id && <Check className="h-3 w-3" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={generate}
              disabled={generating || done}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
            >
              {generating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Generating…
                </>
              ) : done ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Done
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" /> Generate slides
                </>
              )}
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function Tag({
  children,
  preset,
}: {
  children: React.ReactNode;
  preset: string;
}) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-[10px] font-medium",
        preset === "contrast"
          ? "bg-white/10 text-white"
          : "bg-secondary text-muted-foreground"
      )}
    >
      {children}
    </span>
  );
}
