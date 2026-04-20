import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const trash = req.nextUrl.searchParams.get("trash") === "1";
  const decks = await prisma.deck.findMany({
    where: {
      ownerId: session.user.id,
      deletedAt: trash ? { not: null } : null,
    },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      theme: true,
      coverUrl: true,
      updatedAt: true,
      deletedAt: true,
      _count: { select: { slides: true } },
    },
  });
  return NextResponse.json({ decks });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json().catch(() => ({}))) as {
    title?: string;
    theme?: string;
  };
  const deck = await prisma.deck.create({
    data: {
      title: body.title || "Untitled deck",
      theme: body.theme || "default",
      ownerId: session.user.id,
    },
  });
  return NextResponse.json({ deck });
}
