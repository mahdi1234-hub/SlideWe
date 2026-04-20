import { NextResponse } from "next/server";
import { streamText, type CoreMessage } from "ai";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { consumeTokens } from "@/lib/redis";
import { cerebras, resolveModel } from "@/lib/ai/cerebras";
import { buildSystemPrompt } from "@/lib/ai/system-prompt";
import { buildTools } from "@/lib/ai/tools";
import { queryMemory, upsertMemory } from "@/lib/memory/pinecone";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const body = (await req.json()) as {
    conversationId?: string;
    deckId?: string;
    model?: string;
    messages: CoreMessage[];
  };

  const budget = await consumeTokens(userId, 1);
  if (!budget.ok) {
    return NextResponse.json(
      {
        error: `Daily token limit reached (${budget.used}/${budget.limit}). Resets in ${Math.round(
          budget.resetSeconds / 3600
        )} hours.`,
        ...budget,
      },
      { status: 429 }
    );
  }

  // Retrieve context from Pinecone
  const lastUser = [...body.messages]
    .reverse()
    .find((m) => m.role === "user")?.content;
  const queryText =
    typeof lastUser === "string"
      ? lastUser
      : Array.isArray(lastUser)
      ? lastUser
          .map((p) => ("text" in p ? p.text : ""))
          .filter(Boolean)
          .join(" ")
      : "";

  let memoryBlock = "";
  if (queryText) {
    try {
      const mem = await queryMemory(userId, queryText, 6);
      if (mem.length) {
        memoryBlock =
          "\n\n# Persistent memory (top-k retrieved for this user)\n" +
          mem
            .map(
              (m) =>
                `- (${m.kind}, score=${m.score.toFixed(2)}) ${m.text.slice(
                  0,
                  400
                )}`
            )
            .join("\n");
      }
    } catch (e) {
      console.error("memory query failed:", e);
    }
  }

  const system = buildSystemPrompt(memoryBlock);

  // Persist or create conversation
  let conv = body.conversationId
    ? await prisma.conversation.findFirst({
        where: { id: body.conversationId, userId },
      })
    : null;
  if (!conv) {
    conv = await prisma.conversation.create({
      data: {
        userId,
        deckId: body.deckId,
        model: body.model ?? "llama3.1-8b",
        title: queryText.slice(0, 80) || "New chat",
      },
    });
  }
  if (queryText) {
    await prisma.message.create({
      data: {
        conversationId: conv.id,
        role: "user",
        content: queryText,
      },
    });
  }

  const modelId = resolveModel(body.model);

  const result = await streamText({
    model: cerebras(modelId),
    system,
    messages: body.messages,
    tools: buildTools({ userId }),
    maxSteps: 6,
    onFinish: async ({ text }) => {
      try {
        await prisma.message.create({
          data: {
            conversationId: conv!.id,
            role: "assistant",
            content: text,
          },
        });
        // Persist into vector memory
        if (queryText) {
          await upsertMemory(userId, [
            {
              id: `conv_${conv!.id}_${Date.now()}_u`,
              text: `User said: ${queryText}`,
              kind: "message",
              metadata: { conversationId: conv!.id, role: "user" },
            },
            {
              id: `conv_${conv!.id}_${Date.now()}_a`,
              text: `Muse replied: ${text.slice(0, 3000)}`,
              kind: "message",
              metadata: { conversationId: conv!.id, role: "assistant" },
            },
          ]);
        }
      } catch (e) {
        console.error("persist failed:", e);
      }
    },
  });

  const response = result.toDataStreamResponse();
  response.headers.set("x-conversation-id", conv.id);
  response.headers.set("x-tokens-remaining", String(budget.remaining));
  return response;
}
