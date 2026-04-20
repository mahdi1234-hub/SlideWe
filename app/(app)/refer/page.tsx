"use client";
import { useEffect, useState } from "react";
import { Gift, Copy, Check, Share2 } from "lucide-react";

export default function ReferPage() {
  const [copied, setCopied] = useState(false);
  const [link, setLink] = useState("");

  useEffect(() => {
    // The deployed public URL — falls back to current origin.
    const envUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      (typeof window !== "undefined" ? window.location.origin : "");
    setLink(envUrl);
  }, []);

  const copy = async () => {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const share = async () => {
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await (navigator as Navigator & { share: (d: ShareData) => Promise<void> }).share({
          title: "SlideWe",
          text: "Build AI presentations with SlideWe",
          url: link,
        });
      } catch {
        /* user cancelled */
      }
    } else {
      copy();
    }
  };

  return (
    <div className="h-full w-full overflow-y-auto px-8 py-6">
      <div className="flex items-center gap-2">
        <Gift className="h-5 w-5" />
        <h1 className="text-xl font-semibold">Refer & earn</h1>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Share SlideWe with a friend. Everyone you bring gets to try the AI
        deck maker — and you earn bonus AI tokens when they sign up.
      </p>

      <div className="mt-6 max-w-xl overflow-hidden rounded-2xl border bg-background shadow-sm">
        <div className="bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-6 text-white">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider opacity-80">
            <Gift className="h-3.5 w-3.5" /> Your link
          </div>
          <div className="mt-1 text-lg font-semibold">
            Share SlideWe with anyone
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-muted-foreground">
            App link
          </div>
          <div className="mt-2 flex items-center gap-2">
            <code className="flex-1 truncate rounded-md bg-secondary px-3 py-2 text-xs">
              {link || "…"}
            </code>
            <button
              onClick={copy}
              className="flex items-center gap-1 rounded-md border px-3 py-2 text-xs hover:bg-secondary"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-500" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" /> Copy
                </>
              )}
            </button>
            <button
              onClick={share}
              className="flex items-center gap-1 rounded-md bg-primary px-3 py-2 text-xs text-primary-foreground hover:opacity-90"
            >
              <Share2 className="h-3 w-3" /> Share
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
