"use client";
import { useState } from "react";
import {
  HelpCircle,
  Mail,
  BookOpen,
  MessageCircle,
  Copy,
  Check,
  X,
} from "lucide-react";
import Link from "next/link";

const CONTACT_EMAIL = "louatimahdi390@gmail.com";

export default function HelpPage() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(CONTACT_EMAIL);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="h-full w-full overflow-y-auto px-8 py-6">
      <div className="flex items-center gap-2">
        <HelpCircle className="h-5 w-5" />
        <h1 className="text-xl font-semibold">Help</h1>
      </div>
      <p className="text-sm text-muted-foreground">
        Everything you need to know about SlideWe.
      </p>

      <div className="mt-6 grid max-w-2xl gap-3">
        <FAQ q="How does Muse generate slides?">
          Muse reads your prompt, calls tools like <code>get_template_categories</code> and{" "}
          <code>search_memory</code>, then emits a structured storyline. Once
          you approve it, each section becomes a slide using the best-fit
          template and Unsplash imagery.
        </FAQ>
        <FAQ q="What is the daily token budget?">
          Every account gets 10 AI tokens per day. Each chat turn or slide
          generation costs 1 token. Usage resets at 00:00 UTC.
        </FAQ>
        <FAQ q="Will Muse remember my documents?">
          Yes. Uploaded PDFs, docs, and past conversations are embedded into
          your private Pinecone namespace. Muse searches it on every turn.
        </FAQ>
        <FAQ q="Which models can I use?">
          Llama 3.1 8B (default), Qwen 3 235B, GPT OSS 120B, and Z.ai GLM 4.7 —
          all running on Cerebras.
        </FAQ>
      </div>

      <div className="mt-8 grid max-w-2xl grid-cols-1 gap-3 md:grid-cols-3">
        <HelpCard
          href="/templates"
          icon={BookOpen}
          title="Templates"
          desc="Browse all 29 layouts"
        />
        <HelpCard
          href="/new"
          icon={MessageCircle}
          title="New chat"
          desc="Start building a deck"
        />
        <button
          onClick={() => setOpen(true)}
          className="flex items-start gap-3 rounded-xl border bg-background p-4 text-left hover:bg-secondary"
        >
          <Mail className="h-4 w-4" />
          <div>
            <div className="text-sm font-medium">Contact support</div>
            <div className="text-xs text-muted-foreground">Reach the team</div>
          </div>
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border bg-background shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b p-5">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 text-white">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold">Contact support</div>
                  <div className="text-xs text-muted-foreground">
                    We usually reply within 24 hours.
                  </div>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-muted-foreground hover:bg-secondary"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              <div className="text-xs font-medium text-muted-foreground">
                Email address
              </div>
              <div className="mt-2 flex items-center gap-2">
                <code className="flex-1 truncate rounded-md bg-secondary px-3 py-2 text-sm">
                  {CONTACT_EMAIL}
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
              </div>
              <div className="mt-4 flex flex-col gap-2">
                <a
                  href={`mailto:${CONTACT_EMAIL}?subject=SlideWe%20support`}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground hover:opacity-90"
                >
                  <Mail className="h-3.5 w-3.5" /> Open in email client
                </a>
                <p className="text-[11px] text-muted-foreground">
                  Include your account email and a short description of the
                  issue.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FAQ({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <details className="rounded-xl border bg-background p-4">
      <summary className="cursor-pointer text-sm font-medium">{q}</summary>
      <div className="mt-2 text-sm text-muted-foreground">{children}</div>
    </details>
  );
}

function HelpCard({
  href,
  icon: Icon,
  title,
  desc,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-start gap-3 rounded-xl border bg-background p-4 hover:bg-secondary"
    >
      <Icon className="h-4 w-4" />
      <div>
        <div className="text-sm font-medium">{title}</div>
        <div className="text-xs text-muted-foreground">{desc}</div>
      </div>
    </Link>
  );
}
