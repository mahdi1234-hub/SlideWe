import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { sendMail } from "@/lib/email";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1).optional(),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const { email, password, name } = parsed.data;
  const existing = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });
  if (existing) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  }
  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      name: name || email.split("@")[0],
      password: hashed,
    },
  });
  await prisma.workspace.create({
    data: {
      name: `${user.name ?? "My"} workspace`,
      slug: `${user.id.slice(0, 8)}-ws`,
      ownerId: user.id,
      members: { create: { userId: user.id, role: "owner" } },
    },
  });

  try {
    await sendMail({
      to: email,
      subject: "Welcome to SlideWe",
      html: `<h2>Welcome to SlideWe</h2><p>Your account is ready. You can now sign in and start creating decks with Muse.</p>`,
    });
  } catch (e) {
    // email is best-effort
    console.error("SMTP send failed:", e);
  }

  return NextResponse.json({ ok: true, userId: user.id });
}
