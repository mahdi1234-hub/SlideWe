"use client";
import { useEffect, useState } from "react";
import { Trash2, RotateCcw, Trash, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface DeckLite {
  id: string;
  title: string;
  deletedAt?: string;
}

export default function TrashPage() {
  const [items, setItems] = useState<DeckLite[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = () => {
    setLoading(true);
    fetch("/api/decks?trash=1")
      .then((r) => (r.ok ? r.json() : { decks: [] }))
      .then((d) => {
        setItems(d.decks || []);
        setLoading(false);
      });
  };

  useEffect(() => {
    refresh();
  }, []);

  const restore = async (id: string) => {
    await fetch(`/api/decks/${id}/restore`, { method: "POST" });
    toast.success("Restored");
    refresh();
  };

  const purge = async (id: string) => {
    await fetch(`/api/decks/${id}?purge=1`, { method: "DELETE" });
    toast.success("Deleted permanently");
    refresh();
  };

  return (
    <div className="h-full w-full overflow-y-auto px-8 py-6">
      <div className="flex items-center gap-2">
        <Trash2 className="h-5 w-5" />
        <h1 className="text-xl font-semibold">Trash</h1>
      </div>
      <p className="text-sm text-muted-foreground">
        Deleted decks are kept for 30 days.
      </p>

      <div className="mt-6">
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-background p-10 text-center text-sm text-muted-foreground">
            Trash is empty.
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {items.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between rounded-lg border bg-background px-4 py-3"
              >
                <div className="text-sm">
                  <div className="font-medium">{d.title}</div>
                  {d.deletedAt && (
                    <div className="text-[11px] text-muted-foreground">
                      Deleted {new Date(d.deletedAt).toLocaleDateString()}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => restore(d.id)}
                    className="flex items-center gap-1 rounded-md border px-2 py-1 text-xs hover:bg-secondary"
                  >
                    <RotateCcw className="h-3 w-3" /> Restore
                  </button>
                  <button
                    onClick={() => purge(d.id)}
                    className="flex items-center gap-1 rounded-md border border-destructive/40 px-2 py-1 text-xs text-destructive hover:bg-destructive/10"
                  >
                    <Trash className="h-3 w-3" /> Delete forever
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
