import { createOpenAI } from "@ai-sdk/openai";

export const cerebras = createOpenAI({
  apiKey: process.env.CEREBRAS_API_KEY!,
  baseURL: "https://api.cerebras.ai/v1",
  compatibility: "compatible",
});

export type CerebrasModelId =
  | "qwen-3-235b-a22b-instruct-2507"
  | "gpt-oss-120b"
  | "zai-glm-4.7"
  | "llama3.1-8b";

export const CEREBRAS_MODELS: {
  id: CerebrasModelId;
  label: string;
  description: string;
}[] = [
  {
    id: "qwen-3-235b-a22b-instruct-2507",
    label: "Qwen 3 235B Instruct",
    description: "Largest context, best for complex reasoning and storylines",
  },
  {
    id: "gpt-oss-120b",
    label: "OpenAI GPT OSS",
    description: "GPT OSS 120B — balanced quality and speed",
  },
  {
    id: "zai-glm-4.7",
    label: "Z.ai GLM 4.7",
    description: "GLM 4.7 — strong reasoning and writing",
  },
  {
    id: "llama3.1-8b",
    label: "Llama 3.1 8B",
    description: "Fastest — great for quick edits and interactive chat",
  },
];

export const DEFAULT_MODEL: CerebrasModelId = "llama3.1-8b";

export function resolveModel(id?: string): CerebrasModelId {
  if (!id) return DEFAULT_MODEL;
  const ok = CEREBRAS_MODELS.find((m) => m.id === id);
  return ok ? (id as CerebrasModelId) : DEFAULT_MODEL;
}
