import { Pinecone } from "@pinecone-database/pinecone";

const INDEX_NAME = process.env.PINECONE_INDEX || "slidewe";

let _pc: Pinecone | null = null;
function pc() {
  if (!_pc) _pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });
  return _pc;
}

export function userNamespace(userId: string) {
  return `user_${userId}`;
}

// Embed using Pinecone Inference API (multilingual-e5-large, 1024 dim).
export async function embed(texts: string[]): Promise<number[][]> {
  if (!texts.length) return [];
  const res = await fetch("https://api.pinecone.io/embed", {
    method: "POST",
    headers: {
      "Api-Key": process.env.PINECONE_API_KEY!,
      "Content-Type": "application/json",
      "X-Pinecone-API-Version": "2024-10",
    },
    body: JSON.stringify({
      model: "multilingual-e5-large",
      parameters: { input_type: "passage", truncate: "END" },
      inputs: texts.map((t) => ({ text: t })),
    }),
  });
  if (!res.ok) throw new Error(`Embed failed: ${res.status} ${await res.text()}`);
  const json = (await res.json()) as { data: { values: number[] }[] };
  return json.data.map((d) => d.values);
}

export async function embedQuery(text: string): Promise<number[]> {
  const res = await fetch("https://api.pinecone.io/embed", {
    method: "POST",
    headers: {
      "Api-Key": process.env.PINECONE_API_KEY!,
      "Content-Type": "application/json",
      "X-Pinecone-API-Version": "2024-10",
    },
    body: JSON.stringify({
      model: "multilingual-e5-large",
      parameters: { input_type: "query", truncate: "END" },
      inputs: [{ text }],
    }),
  });
  if (!res.ok) throw new Error(`Embed query failed: ${res.status}`);
  const json = (await res.json()) as { data: { values: number[] }[] };
  return json.data[0].values;
}

export type MemoryKind =
  | "message"
  | "attachment_chunk"
  | "deck_summary"
  | "template_note";

export interface MemoryUpsert {
  id: string;
  text: string;
  kind: MemoryKind;
  metadata?: Record<string, string | number | boolean>;
}

export async function upsertMemory(
  userId: string,
  items: MemoryUpsert[]
): Promise<void> {
  if (!items.length) return;
  const vectors = await embed(items.map((i) => i.text));
  const index = pc().index(INDEX_NAME).namespace(userNamespace(userId));
  const records = items.map((it, i) => ({
    id: it.id,
    values: vectors[i],
    metadata: {
      kind: it.kind,
      text: it.text.slice(0, 4000),
      ...(it.metadata || {}),
    },
  }));
  await index.upsert({ records } as never);
}

export async function queryMemory(
  userId: string,
  query: string,
  topK = 6,
  kindFilter?: MemoryKind
) {
  const vec = await embedQuery(query);
  const index = pc().index(INDEX_NAME).namespace(userNamespace(userId));
  const res = await index.query({
    vector: vec,
    topK,
    includeMetadata: true,
    filter: kindFilter ? { kind: { $eq: kindFilter } } : undefined,
  });
  return (res.matches || []).map((m) => ({
    id: m.id,
    score: m.score ?? 0,
    text: String((m.metadata as { text?: string } | undefined)?.text || ""),
    kind: String((m.metadata as { kind?: string } | undefined)?.kind || ""),
    metadata: m.metadata as Record<string, unknown>,
  }));
}

export async function deleteUserMemory(userId: string) {
  const index = pc().index(INDEX_NAME).namespace(userNamespace(userId));
  await index.deleteAll();
}
