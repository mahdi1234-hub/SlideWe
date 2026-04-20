"use client";
import { Check, ChevronDown, Cpu } from "lucide-react";
import { CEREBRAS_MODELS } from "@/lib/ai/cerebras";
import { useUI } from "@/lib/store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";

export function ModelPicker() {
  const model = useUI((s) => s.model);
  const setModel = useUI((s) => s.setModel);
  const current = CEREBRAS_MODELS.find((m) => m.id === model) ?? CEREBRAS_MODELS[3];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-secondary">
          <Cpu className="h-3.5 w-3.5" />
          <span className="font-medium text-foreground">{current.label}</span>
          <ChevronDown className="h-3 w-3" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[260px]">
        <DropdownMenuLabel>Model</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {CEREBRAS_MODELS.map((m) => (
          <DropdownMenuItem key={m.id} onSelect={() => setModel(m.id)}>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{m.label}</span>
                {m.id === model && <Check className="h-3.5 w-3.5" />}
              </div>
              <div className="text-[11px] text-muted-foreground">
                {m.description}
              </div>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
