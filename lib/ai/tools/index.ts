import { tool } from "ai";
import { z } from "zod";
import {
  TEMPLATE_CATEGORIES,
} from "../system-prompt";
import {
  getTemplate,
  listCategories,
  templatesInCategory,
} from "../templates";
import { searchUnsplash } from "@/lib/images/unsplash";
import { queryMemory } from "@/lib/memory/pinecone";
import { generateVeoVideo } from "@/lib/videos/veo";

export function buildTools(ctx: { userId: string }) {
  return {
    get_template_categories: tool({
      description:
        "Retrieve all template categories available. Use this before picking a category if unsure.",
      parameters: z.object({}),
      execute: async () => ({ categories: listCategories() }),
    }),

    get_templates_in_category: tool({
      description:
        "Retrieve templates in a given category. Use to pick the best-fit template for a section.",
      parameters: z.object({
        category: z.enum(
          TEMPLATE_CATEGORIES as unknown as [string, ...string[]]
        ),
      }),
      execute: async ({ category }) => ({
        templates: templatesInCategory(category),
      }),
    }),

    get_template_by_id: tool({
      description:
        "Load a template by id. Use the widgets list to know which slots to fill.",
      parameters: z.object({ id: z.string() }),
      execute: async ({ id }) => {
        const t = getTemplate(id);
        if (!t) return { error: `Template ${id} not found` };
        return { template: t };
      },
    }),

    get_slide_design_skill: tool({
      description:
        "Get design rules for a given section category. Returns typography, spacing, color, and content guidance.",
      parameters: z.object({
        category: z
          .enum(TEMPLATE_CATEGORIES as unknown as [string, ...string[]])
          .optional(),
      }),
      execute: async ({ category }) => ({
        rules: [
          "Headings: sentence case, 1-8 words, no ending period.",
          "Body: max 2 sentences per paragraph, max 5 bullets per list.",
          "Numbers: round to 2 sig figs, always include unit or %.",
          "Color: default preset uses neutral gray 900 on white. Contrast uses brand on inverted. Accent uses single vivid hue.",
          "Whitespace: never fill more than 72% of canvas area.",
          "Images: landscape 3:2 or 16:9. No text baked into images.",
          "CTAs: imperative verb phrase ('Book a demo', not 'Click here').",
          category
            ? `Category focus for ${category}: lead with the highest-signal point first.`
            : "",
        ].filter(Boolean),
      }),
    }),

    search_memory: tool({
      description:
        "Search the user's persistent memory (past conversations, uploaded documents, saved templates). Use before answering open questions so you recall prior context.",
      parameters: z.object({
        query: z.string(),
        topK: z.number().int().min(1).max(12).optional(),
      }),
      execute: async ({ query, topK }) => {
        const results = await queryMemory(ctx.userId, query, topK ?? 6);
        return { results };
      },
    }),

    search_images: tool({
      description:
        "Search Unsplash for a landscape image matching the query. Returns up to 3 candidates with URLs and attribution.",
      parameters: z.object({
        query: z.string(),
        count: z.number().int().min(1).max(3).optional(),
      }),
      execute: async ({ query, count }) => {
        const images = await searchUnsplash(query, count ?? 3);
        return { images };
      },
    }),

    generate_video: tool({
      description:
        "Generate a short AI video using Veo 3. Use sparingly. Returns a task id or direct URLs.",
      parameters: z.object({
        prompt: z.string(),
        resolution: z.enum(["landscape", "portrait", "square"]).optional(),
      }),
      execute: async ({ prompt, resolution }) => {
        try {
          const res = await generateVeoVideo({ prompt, resolution });
          return { result: res };
        } catch (e) {
          return { error: (e as Error).message };
        }
      },
    }),
  };
}
