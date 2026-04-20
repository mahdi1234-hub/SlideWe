import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { upsertMemory } from "@/lib/memory/pinecone";

export const runtime = "nodejs";
export const maxDuration = 60;

function chunk(text: string, size = 800): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  const out: string[] = [];
  for (let i = 0; i < clean.length; i += size) {
    out.push(clean.slice(i, i + size));
  }
  return out;
}

async function extractText(file: File): Promise<string> {
  const buf = Buffer.from(await file.arrayBuffer());
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) {
    const mod = (await import("pdf-parse")) as unknown as {
      default?: (b: Buffer) => Promise<{ text: string }>;
    };
    const pdfParse =
      mod.default ?? (mod as unknown as (b: Buffer) => Promise<{ text: string }>);
    const res = await pdfParse(buf);
    return res.text || "";
  }
  if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const res = await mammoth.extractRawText({ buffer: buf });
    return res.value || "";
  }
  if (
    name.endsWith(".txt") ||
    name.endsWith(".md") ||
    name.endsWith(".json") ||
    name.endsWith(".csv")
  ) {
    return buf.toString("utf-8");
  }
  // fallback: treat as utf-8
  return buf.toString("utf-8");
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file) {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }

  const text = await extractText(file);
  const chunks = chunk(text, 800);

  const attachment = await prisma.attachment.create({
    data: {
      userId,
      name: file.name,
      mime: file.type || "application/octet-stream",
      bytes: file.size,
      text: text.slice(0, 50000),
    },
  });

  const vectorIds: string[] = [];
  // Chunk into Pinecone batches of 96
  const items = chunks.slice(0, 500).map((c, i) => ({
    id: `att_${attachment.id}_${i}`,
    text: c,
    kind: "attachment_chunk" as const,
    metadata: {
      attachmentId: attachment.id,
      name: file.name,
      chunkIndex: i,
    },
  }));
  try {
    for (let i = 0; i < items.length; i += 96) {
      await upsertMemory(userId, items.slice(i, i + 96));
    }
    items.forEach((it) => vectorIds.push(it.id));
    await prisma.attachment.update({
      where: { id: attachment.id },
      data: { vectorIds },
    });
  } catch (e) {
    console.error("attachment index failed:", e);
  }

  return NextResponse.json({
    id: attachment.id,
    name: attachment.name,
    chunks: items.length,
  });
}
