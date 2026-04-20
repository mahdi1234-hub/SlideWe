import type { Storyline, StorylineSection } from "../store";

const ALLOWED_PRESETS = new Set(["default", "contrast", "accent"]);
const ALLOWED_DENSITIES = new Set(["low", "medium", "high"]);

// Extract the first <storyline>...</storyline> block from a text stream.
export function extractStorylineBlock(text: string): string | null {
  const m = text.match(/<storyline[\s\S]*?<\/storyline>/i);
  return m ? m[0] : null;
}

function getAttr(tag: string, name: string): string | undefined {
  const m = tag.match(
    new RegExp(`${name}\\s*=\\s*"([^"]*)"|${name}\\s*=\\s*'([^']*)'`, "i")
  );
  if (!m) return undefined;
  return (m[1] ?? m[2]) || undefined;
}

export function parseStoryline(xml: string): Storyline | null {
  const openMatch = xml.match(/<storyline\b([^>]*)>/i);
  if (!openMatch) return null;
  const rootAttrs = openMatch[1];
  const version = getAttr(`<storyline ${rootAttrs}>`, "version") || "1";
  const title = getAttr(`<storyline ${rootAttrs}>`, "title") || "Untitled";

  const sections: StorylineSection[] = [];
  const sectionRegex = /<section\b([^>]*)>([\s\S]*?)<\/section>/gi;
  let m: RegExpExecArray | null;
  while ((m = sectionRegex.exec(xml)) !== null) {
    const attrs = m[1];
    const body = m[2].trim();
    const tag = `<section ${attrs}>`;
    const sTitle = getAttr(tag, "title") || "Untitled section";
    const category = getAttr(tag, "category") || "Hero";
    const usecase = getAttr(tag, "usecase");
    const presetRaw = (getAttr(tag, "preset") || "default").toLowerCase();
    const densityRaw = (getAttr(tag, "density") || "medium").toLowerCase();
    const preset = (ALLOWED_PRESETS.has(presetRaw)
      ? presetRaw
      : "default") as StorylineSection["preset"];
    const density = (ALLOWED_DENSITIES.has(densityRaw)
      ? densityRaw
      : "medium") as StorylineSection["density"];
    sections.push({
      title: sTitle,
      category,
      usecase,
      preset,
      density,
      description: body.replace(/\s+/g, " ").trim(),
    });
  }
  if (!sections.length) return null;
  return { version, title, sections };
}

// Strip an XML block from a text so the chat bubble does not show the raw XML.
export function stripStorylineBlock(text: string): string {
  return text.replace(/<storyline[\s\S]*?<\/storyline>/gi, "").trim();
}

// Detect if the text contains a storyline reference chip.
// The chat will render a <storyline-chip /> whenever any <storyline> is present.
export function hasStoryline(text: string): boolean {
  return /<storyline\b/i.test(text);
}
