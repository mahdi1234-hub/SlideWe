import { TEMPLATES } from "@/lib/ai/templates";

export default function TemplatesPage() {
  return (
    <div className="h-full w-full overflow-y-auto px-8 py-6">
      <h1 className="text-xl font-semibold">Templates</h1>
      <p className="text-sm text-muted-foreground">
        {TEMPLATES.length} layouts across {new Set(TEMPLATES.map((t) => t.category)).size}{" "}
        categories. Muse picks the best fit for each storyline section.
      </p>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {TEMPLATES.map((t) => (
          <div
            key={t.id}
            className="flex flex-col overflow-hidden rounded-xl border bg-background shadow-sm"
          >
            <div className="flex h-40 items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 p-3">
              <span className="text-base font-semibold">{t.name}</span>
            </div>
            <div className="flex items-center justify-between border-t p-3 text-xs">
              <span className="font-medium">{t.category}</span>
              <span className="text-muted-foreground">density: {t.density}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
