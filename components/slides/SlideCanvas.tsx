"use client";
import { cn } from "@/lib/utils";

export interface SlideWidget {
  type: string;
  slot: string;
  x: number;
  y: number;
  w: number;
  h: number;
  content?: string | string[];
  imageUrl?: string;
  videoUrl?: string;
  chart?: { labels: string[]; values: number[]; kind: "bar" | "line" | "pie" };
  metrics?: { label: string; value: string; sub?: string }[];
}

export interface SlideDoc {
  id: string;
  title: string;
  preset: "default" | "contrast" | "accent";
  density: "low" | "medium" | "high";
  theme?: string;
  widgets: SlideWidget[];
}

const CANVAS_W = 1500;
const CANVAS_H = 850;

export function SlideCanvas({
  slide,
  scale = 1,
}: {
  slide: SlideDoc;
  scale?: number;
}) {
  const w = CANVAS_W * scale;
  const h = CANVAS_H * scale;

  const presetClass =
    slide.preset === "contrast"
      ? "bg-[#0b0b10] text-white"
      : slide.preset === "accent"
      ? "bg-[#fff7ed] text-[#111827]"
      : "bg-white text-[#111827]";

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl shadow ring-1 ring-black/5",
        presetClass
      )}
      style={{ width: w, height: h }}
    >
      {slide.widgets.map((widget, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: widget.x * scale,
            top: widget.y * scale,
            width: widget.w * scale,
            height: widget.h * scale,
          }}
        >
          <WidgetRenderer widget={widget} preset={slide.preset} scale={scale} />
        </div>
      ))}
    </div>
  );
}

function WidgetRenderer({
  widget,
  preset,
  scale,
}: {
  widget: SlideWidget;
  preset: "default" | "contrast" | "accent";
  scale: number;
}) {
  const muted = preset === "contrast" ? "text-white/70" : "text-gray-600";
  const accent =
    preset === "accent"
      ? "text-orange-600"
      : preset === "contrast"
      ? "text-amber-300"
      : "text-blue-700";
  const bg =
    preset === "contrast"
      ? "bg-white/5 border-white/10"
      : preset === "accent"
      ? "bg-white/70 border-orange-200"
      : "bg-gray-50 border-gray-200";
  const base = {
    fontSize: 16 * scale,
  } as React.CSSProperties;

  switch (widget.type) {
    case "heading":
      return (
        <h1
          style={{ ...base, fontSize: 64 * scale, fontWeight: 700, letterSpacing: -0.5 }}
          className={accent}
        >
          {String(widget.content || "Untitled")}
        </h1>
      );
    case "subheading":
      return (
        <p style={{ ...base, fontSize: 24 * scale }} className={muted}>
          {String(widget.content || "")}
        </p>
      );
    case "paragraph":
      return (
        <p style={{ ...base, fontSize: 18 * scale, lineHeight: 1.5 }}>
          {String(widget.content || "")}
        </p>
      );
    case "bullet-list": {
      const items = Array.isArray(widget.content)
        ? widget.content
        : String(widget.content || "").split(/\n|•/).filter(Boolean);
      return (
        <ul className="space-y-2">
          {items.slice(0, 8).map((b, i) => (
            <li
              key={i}
              className="flex items-start gap-2"
              style={{ fontSize: 18 * scale }}
            >
              <span
                className={accent + " flex-shrink-0"}
                style={{ fontSize: 20 * scale }}
              >
                •
              </span>
              <span>{b.trim()}</span>
            </li>
          ))}
        </ul>
      );
    }
    case "quote":
      return (
        <blockquote
          className="h-full border-l-4 pl-6"
          style={{ borderColor: preset === "contrast" ? "#fbbf24" : "#1e40af" }}
        >
          <p style={{ fontSize: 36 * scale, fontWeight: 500, lineHeight: 1.3 }}>
            “{String(widget.content || "")}”
          </p>
        </blockquote>
      );
    case "cta":
      return (
        <button
          className="h-full w-full rounded-lg bg-primary text-primary-foreground"
          style={{ fontSize: 20 * scale, fontWeight: 600 }}
        >
          {String(widget.content || "Get started")}
        </button>
      );
    case "image":
      return (
        <div
          className={cn("h-full w-full overflow-hidden rounded-lg border", bg)}
        >
          {widget.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={widget.imageUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div
              className={cn("flex h-full w-full items-center justify-center", muted)}
              style={{ fontSize: 14 * scale }}
            >
              image
            </div>
          )}
        </div>
      );
    case "video":
      return (
        <div
          className={cn("h-full w-full overflow-hidden rounded-lg border", bg)}
        >
          {widget.videoUrl ? (
            <video
              src={widget.videoUrl}
              controls
              className="h-full w-full object-cover"
            />
          ) : (
            <div
              className={cn("flex h-full w-full items-center justify-center", muted)}
              style={{ fontSize: 14 * scale }}
            >
              video
            </div>
          )}
        </div>
      );
    case "card":
      return (
        <div
          className={cn("h-full w-full rounded-xl border p-4", bg)}
          style={{ fontSize: 16 * scale }}
        >
          <div
            className={accent}
            style={{ fontSize: 14 * scale, fontWeight: 600, marginBottom: 8 }}
          >
            {widget.slot.replace(/_/g, " ")}
          </div>
          {Array.isArray(widget.content) ? (
            <ul className="space-y-1">
              {widget.content.slice(0, 6).map((b, i) => (
                <li key={i} className="flex gap-1.5">
                  <span>•</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ lineHeight: 1.5 }}>{String(widget.content || "")}</p>
          )}
        </div>
      );
    case "metric-row": {
      const metrics = widget.metrics || [
        { label: "Metric 1", value: "10x" },
        { label: "Metric 2", value: "32%" },
        { label: "Metric 3", value: "1.2M" },
      ];
      return (
        <div className="grid h-full grid-cols-3 gap-6">
          {metrics.slice(0, 3).map((m, i) => (
            <div key={i} className="flex flex-col justify-center">
              <div
                className={accent}
                style={{ fontSize: 72 * scale, fontWeight: 700, lineHeight: 1 }}
              >
                {m.value}
              </div>
              <div
                className={muted}
                style={{ fontSize: 18 * scale, marginTop: 8 }}
              >
                {m.label}
              </div>
            </div>
          ))}
        </div>
      );
    }
    case "chart": {
      const data = widget.chart || {
        labels: ["Q1", "Q2", "Q3", "Q4"],
        values: [20, 45, 32, 78],
        kind: "bar" as const,
      };
      const max = Math.max(...data.values, 1);
      return (
        <div className={cn("h-full w-full rounded-lg border p-4", bg)}>
          <div className="flex h-[80%] items-end gap-3">
            {data.values.map((v, i) => (
              <div
                key={i}
                className="flex flex-1 flex-col items-center justify-end gap-1"
              >
                <div
                  className="w-full rounded-t bg-blue-500"
                  style={{ height: `${(v / max) * 100}%` }}
                />
                <div
                  className={muted}
                  style={{ fontSize: 12 * scale }}
                >
                  {data.labels[i]}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }
    case "timeline": {
      const items = Array.isArray(widget.content)
        ? widget.content
        : String(widget.content || "").split("\n").filter(Boolean);
      return (
        <div className="flex h-full items-center">
          <div className="relative w-full">
            <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-gray-300" />
            <div className="relative grid grid-cols-4 gap-6">
              {items.slice(0, 4).map((it, i) => (
                <div key={i} className="flex flex-col items-center">
                  <div
                    className="h-3 w-3 rounded-full bg-blue-600"
                    style={{ marginBottom: 12 }}
                  />
                  <div
                    className="text-center"
                    style={{ fontSize: 14 * scale }}
                  >
                    {it}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }
    case "table": {
      const rows = Array.isArray(widget.content)
        ? widget.content
        : ["Col A,Col B,Col C", "Row 1,Data,Data", "Row 2,Data,Data"];
      return (
        <div className="h-full w-full overflow-hidden rounded-lg border">
          <table className="w-full border-collapse" style={{ fontSize: 14 * scale }}>
            <tbody>
              {rows.map((r, i) => (
                <tr
                  key={i}
                  className={i === 0 ? "bg-gray-100 font-medium" : "border-t"}
                >
                  {r.split(",").map((c, j) => (
                    <td key={j} className="px-3 py-2">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "logo-row":
      return (
        <div className={cn("flex h-full items-center justify-around", muted)}>
          {["Acme", "Globex", "Initech", "Hooli"].map((l) => (
            <div
              key={l}
              style={{ fontSize: 24 * scale, fontWeight: 600, opacity: 0.5 }}
            >
              {l}
            </div>
          ))}
        </div>
      );
    default:
      return (
        <div className={cn("h-full w-full rounded border", bg)}>
          <span className={muted} style={{ fontSize: 12 * scale }}>
            {widget.type} · {widget.slot}
          </span>
        </div>
      );
  }
}
