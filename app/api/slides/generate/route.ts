import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { generateText } from "ai";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { consumeTokens } from "@/lib/redis";
import { cerebras } from "@/lib/ai/cerebras";
import { searchUnsplash } from "@/lib/images/unsplash";
import { TEMPLATES, getTemplate } from "@/lib/ai/templates";
import { upsertMemory } from "@/lib/memory/pinecone";
import type { Storyline, StorylineSection } from "@/lib/store";
import type { SlideDoc, SlideWidget } from "@/components/slides/SlideCanvas";
import { z } from "zod";

export const runtime = "nodejs";
export const maxDuration = 60;

const schema = z.object({
  storyline: z.object({
    version: z.string(),
    title: z.string(),
    sections: z.array(
      z.object({
        title: z.string(),
        category: z.string(),
        usecase: z.string().optional(),
        preset: z.enum(["default", "contrast", "accent"]),
        density: z.enum(["low", "medium", "high"]),
        description: z.string().optional(),
      })
    ),
  }),
  theme: z.string().optional(),
});

function pickTemplate(section: StorylineSection) {
  const inCat = TEMPLATES.filter((t) => t.category === section.category);
  const pool = inCat.length ? inCat : TEMPLATES.filter((t) => t.category === "Hero");
  const byDensity = pool.filter((t) => t.density === section.density);
  return (byDensity.length ? byDensity : pool)[0];
}

async function generateSlideContent(section: StorylineSection, deckTitle: string) {
  const prompt = `You are filling slide content for a presentation titled "${deckTitle}".

Section title: ${section.title}
Category: ${section.category}
Density: ${section.density}
Description: ${section.description ?? ""}

Return STRICT JSON with this shape:
{
  "title": "short sentence-case title",
  "subtitle": "optional subheading or empty string",
  "bullets": ["up to 5 crisp bullets"],
  "paragraph": "1 to 2 sentences, no em dashes",
  "quote": "if category is Quote or Testimonial, otherwise empty",
  "author": "if Quote or Testimonial, else empty",
  "metrics": [{"label":"...","value":"...","sub":""}],
  "image_query": "2-6 word search query for a landscape image",
  "table_rows": ["header,header,header","row,row,row"],
  "cta": "imperative verb phrase"
}
No prose outside JSON. No markdown code fences.`;

  try {
    const { text } = await generateText({
      model: cerebras("llama3.1-8b"),
      prompt,
      temperature: 0.4,
      maxTokens: 700,
    });
    const match = text.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
  } catch (e) {
    console.error("slide content gen failed:", e);
  }
  return {
    title: section.title,
    subtitle: section.usecase ?? "",
    bullets: [section.description ?? "Key point"],
    paragraph: section.description ?? "",
    quote: "",
    author: "",
    metrics: [],
    image_query: section.title,
    table_rows: [],
    cta: "Learn more",
  };
}

type Content = Awaited<ReturnType<typeof generateSlideContent>>;

function fillWidgets(
  section: StorylineSection,
  templateId: string,
  content: Content,
  imageUrl?: string
): SlideWidget[] {
  const tpl = getTemplate(templateId);
  if (!tpl) return [];
  return tpl.widgets.map((w) => {
    const base: SlideWidget = { ...w };
    switch (w.slot) {
      case "title":
        base.content = content.title || section.title;
        break;
      case "subtitle":
        base.content = content.subtitle || section.usecase || "";
        break;
      case "body":
        base.content = content.paragraph;
        break;
      case "items":
      case "features":
      case "takeaways":
      case "points":
        base.content = content.bullets?.length
          ? content.bullets
          : [section.description ?? ""];
        break;
      case "quote":
        base.content = content.quote || content.paragraph;
        break;
      case "author":
        base.content = content.author || "";
        break;
      case "cta":
        base.content = content.cta || "Get started";
        break;
      case "metrics":
        base.metrics = content.metrics?.length
          ? content.metrics.slice(0, 3)
          : [
              { label: "Metric", value: "10x" },
              { label: "Metric", value: "42%" },
              { label: "Metric", value: "1.2M" },
            ];
        break;
      case "chart":
        base.chart = {
          labels: ["Q1", "Q2", "Q3", "Q4"],
          values: [20, 45, 32, 78],
          kind: "bar",
        };
        break;
      case "table":
        base.content = content.table_rows?.length
          ? content.table_rows
          : ["Col A,Col B,Col C", "Row,Data,Data"];
        break;
      case "image":
      case "image_1":
        base.imageUrl = imageUrl;
        break;
      default:
        // feature_1, feature_2, tier_1, q1, etc.
        if (w.type === "card") {
          const idx = parseInt(w.slot.split("_").pop() || "1", 10) - 1;
          const b = content.bullets?.[idx];
          base.content = b || content.paragraph || section.description || "";
        }
    }
    return base;
  });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const body = schema.safeParse(await req.json());
  if (!body.success) {
    return NextResponse.json(
      { error: "Invalid payload", details: body.error.flatten() },
      { status: 400 }
    );
  }
  const { storyline, theme } = body.data;

  const budget = await consumeTokens(userId, 1);
  if (!budget.ok) {
    return NextResponse.json(
      {
        error: `Daily token limit reached (${budget.used}/${budget.limit}).`,
        ...budget,
      },
      { status: 429 }
    );
  }

  const deck = await prisma.deck.create({
    data: {
      title: storyline.title,
      ownerId: userId,
      theme: theme || "default",
      storylineXml: JSON.stringify(storyline),
    },
  });

  const storylineTyped: Storyline = storyline as Storyline;
  const slidesPayload: SlideDoc[] = [];

  for (let i = 0; i < storylineTyped.sections.length; i++) {
    const section = storylineTyped.sections[i];
    const tpl = pickTemplate(section);
    const content = await generateSlideContent(section, storylineTyped.title);

    let imageUrl: string | undefined;
    const needsImage = tpl.widgets.some((w) => w.type === "image");
    if (needsImage) {
      try {
        const imgs = await searchUnsplash(
          content.image_query || section.title,
          1
        );
        imageUrl = imgs[0]?.url;
      } catch (e) {
        console.error("unsplash failed:", e);
      }
    }

    const widgets = fillWidgets(section, tpl.id, content, imageUrl);
    const slideDoc: SlideDoc = {
      id: `slide_${i}`,
      title: content.title || section.title,
      preset: section.preset,
      density: section.density,
      theme: theme || "default",
      widgets,
    };
    slidesPayload.push(slideDoc);

    await prisma.slide.create({
      data: {
        deckId: deck.id,
        idx: i,
        xml: JSON.stringify(slideDoc),
        preset: section.preset,
        density: section.density,
        category: section.category,
      },
    });
  }

  try {
    await upsertMemory(userId, [
      {
        id: `deck_${deck.id}`,
        text: `Deck created: ${storyline.title}. Sections: ${storyline.sections
          .map((s) => s.title)
          .join(", ")}`,
        kind: "deck_summary",
        metadata: { deckId: deck.id },
      },
    ]);
  } catch {}

  return NextResponse.json({
    deckId: deck.id,
    slides: slidesPayload,
    tokensRemaining: budget.remaining,
  });
}
