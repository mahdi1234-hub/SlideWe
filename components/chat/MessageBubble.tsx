"use client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import {
  Copy,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  Check,
  Grid3x3,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useUI } from "@/lib/store";
import { hasStoryline, stripStorylineBlock } from "@/lib/ai/parse-storyline";

import "highlight.js/styles/github.css";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
}

export function MessageBubble({
  msg,
  onRegenerate,
}: {
  msg: ChatMessage;
  onRegenerate?: () => void;
}) {
  const isUser = msg.role === "user";
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<null | "up" | "down">(null);

  const copy = async () => {
    await navigator.clipboard.writeText(msg.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const showStoryChip = !isUser && hasStoryline(msg.content);
  const displayText = isUser ? msg.content : stripStorylineBlock(msg.content);

  return (
    <div
      className={cn(
        "group flex w-full flex-col gap-2",
        isUser ? "items-end" : "items-start"
      )}
    >
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-3 text-sm",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-transparent text-foreground"
        )}
      >
        {isUser ? (
          <div className="whitespace-pre-wrap">{displayText}</div>
        ) : (
          <div className="markdown">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeHighlight]}
            >
              {displayText || "…"}
            </ReactMarkdown>
          </div>
        )}

        {showStoryChip && <StorylineChip />}
      </div>

      {!isUser && msg.content && (
        <div className="flex items-center gap-0.5 pl-1 opacity-0 transition-opacity group-hover:opacity-100">
          <ActionBtn
            onClick={copy}
            title={copied ? "Copied" : "Copy"}
            icon={copied ? Check : Copy}
          />
          <ActionBtn
            onClick={() => setFeedback(feedback === "up" ? null : "up")}
            title="Good response"
            icon={ThumbsUp}
            active={feedback === "up"}
          />
          <ActionBtn
            onClick={() => setFeedback(feedback === "down" ? null : "down")}
            title="Bad response"
            icon={ThumbsDown}
            active={feedback === "down"}
          />
          {onRegenerate && (
            <ActionBtn
              onClick={onRegenerate}
              title="Regenerate"
              icon={RefreshCw}
            />
          )}
        </div>
      )}
    </div>
  );
}

function ActionBtn({
  onClick,
  title,
  icon: Icon,
  active,
}: {
  onClick: () => void;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={cn(
        "rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground",
        active && "bg-secondary text-foreground"
      )}
    >
      <Icon className="h-3.5 w-3.5" />
    </button>
  );
}

function StorylineChip() {
  const setPanelOpen = useUI((s) => s.setPanelOpen);
  return (
    <button
      onClick={() => setPanelOpen(true)}
      className="mt-3 flex w-full max-w-sm items-center justify-between rounded-xl border bg-background px-3 py-2 text-left transition-colors hover:bg-secondary"
    >
      <div className="flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-muted">
          <Grid3x3 className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
        <div className="text-sm">
          <span className="font-medium">Storyline</span>
          <span className="text-muted-foreground"> · v1</span>
        </div>
      </div>
      <span className="inline-flex items-center gap-0.5 rounded-md bg-secondary px-2 py-1 text-xs text-foreground">
        View <ChevronRight className="h-3 w-3" />
      </span>
    </button>
  );
}
