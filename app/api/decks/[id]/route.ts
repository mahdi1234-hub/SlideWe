import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const deck = await prisma.deck.findFirst({
    where: { id: params.id, ownerId: session.user.id, deletedAt: null },
    include: { slides: { orderBy: { idx: "asc" } } },
  });
  if (!deck) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({
    deck: {
      id: deck.id,
      title: deck.title,
      theme: deck.theme,
      storyline: deck.storylineXml ? JSON.parse(deck.storylineXml) : null,
    },
    slides: deck.slides.map((s) => JSON.parse(s.xml)),
  });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const purge = req.nextUrl.searchParams.get("purge") === "1";
  if (purge) {
    await prisma.deck.deleteMany({
      where: { id: params.id, ownerId: session.user.id },
    });
  } else {
    await prisma.deck.updateMany({
      where: { id: params.id, ownerId: session.user.id },
      data: { deletedAt: new Date() },
    });
  }
  return NextResponse.json({ ok: true });
}
