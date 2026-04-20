"use client";
import { ArrowUp, Plus } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { ModelPicker } from "./ModelPicker";
import { cn } from "@/lib/utils";

export function InputBar({
  onSubmit,
  busy,
  tokensRemaining,
  placeholder = "Describe your idea, or paste notes…",
  onAttach,
}: {
  onSubmit: (text: string) => void;
  busy?: boolean;
  tokensRemaining?: number;
  placeholder?: string;
  onAttach?: (file: File) => void;
}) {
  const [value, setValue] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const submit = () => {
    const v = value.trim();
    if (!v || busy) return;
    setValue("");
    onSubmit(v);
  };

  const handleKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const disabled = busy || (tokensRemaining !== undefined && tokensRemaining <= 0);

  return (
    <div className="w-full">
      <div
        className={cn(
          "rounded-2xl border bg-background p-3 shadow-sm transition-all",
          disabled && "opacity-70"
        )}
      >
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKey}
          placeholder={
            tokensRemaining !== undefined && tokensRemaining <= 0
              ? "Daily token limit reached. Resets in a few hours."
              : placeholder
          }
          disabled={disabled}
          rows={1}
          className="w-full resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          style={{ minHeight: 28, maxHeight: 200 }}
        />
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button
              title="Attach file"
              onClick={() => fileRef.current?.click()}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-secondary"
              disabled={disabled}
            >
              <Plus className="h-4 w-4" />
            </button>
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f && onAttach) onAttach(f);
              }}
            />
            <ModelPicker />
          </div>
          <div className="flex items-center gap-2">
            {tokensRemaining !== undefined && (
              <span className="text-[11px] text-muted-foreground">
                {tokensRemaining} tokens left today
              </span>
            )}
            <button
              onClick={submit}
              disabled={disabled || !value.trim()}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground transition-opacity",
                (!value.trim() || disabled) && "opacity-50"
              )}
              aria-label="Send"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
