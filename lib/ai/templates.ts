// Static template library for SlideWe. Mirrors Muse's "templates in a category"
// tool. Each template describes the layout + widgets + density it supports.

import { TEMPLATE_CATEGORIES, TemplateCategory } from "./system-prompt";

export interface TemplateWidget {
  type:
    | "heading"
    | "subheading"
    | "paragraph"
    | "bullet-list"
    | "number"
    | "image"
    | "video"
    | "chart"
    | "card"
    | "quote"
    | "cta"
    | "logo-row"
    | "metric-row"
    | "timeline"
    | "table";
  slot: string;
  x: number;
  y: number;
  w: number;
  h: number;
  hint?: string;
}

export interface Template {
  id: string;
  category: TemplateCategory;
  name: string;
  density: "low" | "medium" | "high";
  layout: "left-right" | "stacked" | "centered" | "grid" | "hero" | "full-bleed";
  widgets: TemplateWidget[];
}

function t(
  id: string,
  category: TemplateCategory,
  name: string,
  density: Template["density"],
  layout: Template["layout"],
  widgets: TemplateWidget[]
): Template {
  return { id, category, name, density, layout, widgets };
}

// Canvas: 1500x850.
export const TEMPLATES: Template[] = [
  t("title-hero-center", "Title", "Centered hero title", "low", "centered", [
    { type: "heading", slot: "title", x: 150, y: 300, w: 1200, h: 140 },
    { type: "subheading", slot: "subtitle", x: 150, y: 460, w: 1200, h: 60 },
  ]),
  t("hero-split", "Hero", "Hero with image right", "low", "left-right", [
    { type: "heading", slot: "title", x: 80, y: 260, w: 700, h: 160 },
    { type: "paragraph", slot: "body", x: 80, y: 440, w: 680, h: 180 },
    { type: "image", slot: "image", x: 820, y: 120, w: 600, h: 620, hint: "editorial" },
  ]),
  t("hero-fullbleed", "Hero", "Full-bleed hero image", "low", "full-bleed", [
    { type: "image", slot: "image", x: 0, y: 0, w: 1500, h: 850, hint: "cinematic" },
    { type: "heading", slot: "title", x: 80, y: 600, w: 900, h: 140 },
  ]),
  t("agenda-list", "Agenda", "Agenda with numbered list", "medium", "stacked", [
    { type: "heading", slot: "title", x: 80, y: 80, w: 1340, h: 100 },
    { type: "bullet-list", slot: "items", x: 80, y: 220, w: 1340, h: 560 },
  ]),
  t("section-divider", "Section", "Bold section divider", "low", "centered", [
    { type: "heading", slot: "title", x: 80, y: 360, w: 1340, h: 160 },
    { type: "subheading", slot: "subtitle", x: 80, y: 520, w: 1340, h: 80 },
  ]),
  t("quote-center", "Quote", "Centered quote with attribution", "low", "centered", [
    { type: "quote", slot: "quote", x: 150, y: 280, w: 1200, h: 220 },
    { type: "subheading", slot: "author", x: 150, y: 520, w: 1200, h: 60 },
  ]),
  t("features-3col", "Features", "Three feature cards", "medium", "grid", [
    { type: "heading", slot: "title", x: 80, y: 80, w: 1340, h: 100 },
    { type: "card", slot: "feature_1", x: 80, y: 220, w: 420, h: 520 },
    { type: "card", slot: "feature_2", x: 540, y: 220, w: 420, h: 520 },
    { type: "card", slot: "feature_3", x: 1000, y: 220, w: 420, h: 520 },
  ]),
  t("features-4col", "Features", "Four feature cards", "high", "grid", [
    { type: "heading", slot: "title", x: 80, y: 60, w: 1340, h: 80 },
    { type: "card", slot: "feature_1", x: 80, y: 180, w: 320, h: 600 },
    { type: "card", slot: "feature_2", x: 420, y: 180, w: 320, h: 600 },
    { type: "card", slot: "feature_3", x: 760, y: 180, w: 320, h: 600 },
    { type: "card", slot: "feature_4", x: 1100, y: 180, w: 320, h: 600 },
  ]),
  t("benefits-list", "Benefits", "Benefits list with image", "medium", "left-right", [
    { type: "heading", slot: "title", x: 80, y: 80, w: 800, h: 100 },
    { type: "bullet-list", slot: "items", x: 80, y: 220, w: 720, h: 520 },
    { type: "image", slot: "image", x: 860, y: 120, w: 560, h: 620 },
  ]),
  t("comparison-2col", "Comparison", "Before vs after", "medium", "grid", [
    { type: "heading", slot: "title", x: 80, y: 80, w: 1340, h: 100 },
    { type: "card", slot: "left", x: 80, y: 220, w: 650, h: 520 },
    { type: "card", slot: "right", x: 770, y: 220, w: 650, h: 520 },
  ]),
  t("metrics-3", "MetricsAndData", "Three big numbers", "low", "grid", [
    { type: "heading", slot: "title", x: 80, y: 80, w: 1340, h: 80 },
    { type: "metric-row", slot: "metrics", x: 80, y: 240, w: 1340, h: 420 },
  ]),
  t("chart-slide", "MetricsAndData", "Chart with takeaways", "high", "left-right", [
    { type: "heading", slot: "title", x: 80, y: 80, w: 1340, h: 80 },
    { type: "chart", slot: "chart", x: 80, y: 200, w: 800, h: 560 },
    { type: "bullet-list", slot: "takeaways", x: 920, y: 200, w: 500, h: 560 },
  ]),
  t("toc", "TableOfContents", "Table of contents", "medium", "stacked", [
    { type: "heading", slot: "title", x: 80, y: 80, w: 1340, h: 100 },
    { type: "bullet-list", slot: "items", x: 80, y: 220, w: 1340, h: 560 },
  ]),
  t("timeline-horizontal", "Timeline", "Horizontal timeline", "high", "stacked", [
    { type: "heading", slot: "title", x: 80, y: 80, w: 1340, h: 80 },
    { type: "timeline", slot: "items", x: 80, y: 220, w: 1340, h: 500 },
  ]),
  t("process-steps", "Process", "Numbered process steps", "medium", "grid", [
    { type: "heading", slot: "title", x: 80, y: 80, w: 1340, h: 80 },
    { type: "card", slot: "step_1", x: 80, y: 220, w: 420, h: 520 },
    { type: "card", slot: "step_2", x: 540, y: 220, w: 420, h: 520 },
    { type: "card", slot: "step_3", x: 1000, y: 220, w: 420, h: 520 },
  ]),
  t("roadmap-quarters", "Roadmap", "Quarters roadmap", "high", "grid", [
    { type: "heading", slot: "title", x: 80, y: 60, w: 1340, h: 80 },
    { type: "card", slot: "q1", x: 80, y: 180, w: 320, h: 600 },
    { type: "card", slot: "q2", x: 420, y: 180, w: 320, h: 600 },
    { type: "card", slot: "q3", x: 760, y: 180, w: 320, h: 600 },
    { type: "card", slot: "q4", x: 1100, y: 180, w: 320, h: 600 },
  ]),
  t("team-grid", "Team", "Team grid", "medium", "grid", [
    { type: "heading", slot: "title", x: 80, y: 80, w: 1340, h: 80 },
    { type: "card", slot: "member_1", x: 80, y: 220, w: 320, h: 520 },
    { type: "card", slot: "member_2", x: 420, y: 220, w: 320, h: 520 },
    { type: "card", slot: "member_3", x: 760, y: 220, w: 320, h: 520 },
    { type: "card", slot: "member_4", x: 1100, y: 220, w: 320, h: 520 },
  ]),
  t("about-split", "About", "About with photo", "medium", "left-right", [
    { type: "heading", slot: "title", x: 80, y: 120, w: 680, h: 120 },
    { type: "paragraph", slot: "body", x: 80, y: 260, w: 680, h: 460 },
    { type: "image", slot: "image", x: 820, y: 120, w: 600, h: 620 },
  ]),
  t("contact-card", "Contact", "Contact with CTA", "low", "centered", [
    { type: "heading", slot: "title", x: 80, y: 280, w: 1340, h: 120 },
    { type: "paragraph", slot: "body", x: 80, y: 420, w: 1340, h: 120 },
    { type: "cta", slot: "cta", x: 600, y: 580, w: 300, h: 80 },
  ]),
  t("cta-centered", "CTA", "Centered call to action", "low", "centered", [
    { type: "heading", slot: "title", x: 80, y: 320, w: 1340, h: 160 },
    { type: "cta", slot: "cta", x: 600, y: 520, w: 300, h: 80 },
  ]),
  t("pricing-3col", "Pricing", "Three pricing tiers", "high", "grid", [
    { type: "heading", slot: "title", x: 80, y: 80, w: 1340, h: 80 },
    { type: "card", slot: "tier_1", x: 80, y: 220, w: 420, h: 560 },
    { type: "card", slot: "tier_2", x: 540, y: 200, w: 420, h: 580 },
    { type: "card", slot: "tier_3", x: 1000, y: 220, w: 420, h: 560 },
  ]),
  t("testimonial-single", "Testimonial", "Testimonial with logo", "low", "centered", [
    { type: "quote", slot: "quote", x: 150, y: 240, w: 1200, h: 240 },
    { type: "subheading", slot: "author", x: 150, y: 500, w: 1200, h: 60 },
    { type: "logo-row", slot: "logos", x: 150, y: 620, w: 1200, h: 100 },
  ]),
  t("case-study", "CaseStudy", "Case study narrative", "high", "grid", [
    { type: "heading", slot: "title", x: 80, y: 80, w: 1340, h: 80 },
    { type: "card", slot: "challenge", x: 80, y: 220, w: 420, h: 560 },
    { type: "card", slot: "approach", x: 540, y: 220, w: 420, h: 560 },
    { type: "card", slot: "impact", x: 1000, y: 220, w: 420, h: 560 },
  ]),
  t("product-showcase", "ProductShowcase", "Product showcase", "medium", "left-right", [
    { type: "heading", slot: "title", x: 80, y: 120, w: 680, h: 120 },
    { type: "paragraph", slot: "body", x: 80, y: 260, w: 680, h: 200 },
    { type: "bullet-list", slot: "features", x: 80, y: 480, w: 680, h: 240 },
    { type: "image", slot: "image", x: 820, y: 120, w: 600, h: 620 },
  ]),
  t("problem-hero", "Problem", "Problem statement", "low", "centered", [
    { type: "heading", slot: "title", x: 80, y: 280, w: 1340, h: 160 },
    { type: "paragraph", slot: "body", x: 200, y: 460, w: 1100, h: 200 },
  ]),
  t("solution-feature", "Solution", "Solution with feature list", "medium", "left-right", [
    { type: "heading", slot: "title", x: 80, y: 120, w: 800, h: 120 },
    { type: "paragraph", slot: "body", x: 80, y: 260, w: 800, h: 120 },
    { type: "bullet-list", slot: "features", x: 80, y: 400, w: 800, h: 320 },
    { type: "image", slot: "image", x: 900, y: 120, w: 520, h: 620 },
  ]),
  t("market-size", "MarketSize", "TAM/SAM/SOM", "medium", "grid", [
    { type: "heading", slot: "title", x: 80, y: 80, w: 1340, h: 80 },
    { type: "metric-row", slot: "metrics", x: 80, y: 220, w: 1340, h: 500 },
  ]),
  t("business-model", "BusinessModel", "Business model", "high", "stacked", [
    { type: "heading", slot: "title", x: 80, y: 80, w: 1340, h: 80 },
    { type: "table", slot: "table", x: 80, y: 200, w: 1340, h: 560 },
  ]),
  t("traction-chart", "Traction", "Traction chart", "medium", "left-right", [
    { type: "heading", slot: "title", x: 80, y: 80, w: 1340, h: 80 },
    { type: "chart", slot: "chart", x: 80, y: 200, w: 800, h: 560 },
    { type: "metric-row", slot: "metrics", x: 920, y: 200, w: 500, h: 560 },
  ]),
  t("risks-grid", "Risks", "Risks and mitigations", "high", "grid", [
    { type: "heading", slot: "title", x: 80, y: 80, w: 1340, h: 80 },
    { type: "table", slot: "table", x: 80, y: 200, w: 1340, h: 560 },
  ]),
  t("conclusion-summary", "Conclusion", "Summary with CTA", "medium", "stacked", [
    { type: "heading", slot: "title", x: 80, y: 120, w: 1340, h: 120 },
    { type: "bullet-list", slot: "points", x: 80, y: 260, w: 1340, h: 400 },
    { type: "cta", slot: "cta", x: 600, y: 700, w: 300, h: 80 },
  ]),
  t("appendix-table", "Appendix", "Data appendix", "high", "stacked", [
    { type: "heading", slot: "title", x: 80, y: 80, w: 1340, h: 80 },
    { type: "table", slot: "table", x: 80, y: 200, w: 1340, h: 560 },
  ]),
];

export function listCategories() {
  return TEMPLATE_CATEGORIES.map((c) => ({
    id: c,
    count: TEMPLATES.filter((t) => t.category === c).length,
  }));
}

export function templatesInCategory(cat: string) {
  return TEMPLATES.filter((t) => t.category === cat).map((t) => ({
    id: t.id,
    name: t.name,
    density: t.density,
    layout: t.layout,
    widgets: t.widgets.map((w) => ({ type: w.type, slot: w.slot })),
  }));
}

export function getTemplate(id: string) {
  return TEMPLATES.find((t) => t.id === id);
}
