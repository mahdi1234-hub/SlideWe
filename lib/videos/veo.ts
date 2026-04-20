// Wrapper around RapidAPI Veo 3 unlimited.
export interface VeoGenerateOptions {
  prompt: string;
  model?: "Veo 3.1 - Fast" | "Veo 3.1" | "Veo 3";
  resolution?: "landscape" | "portrait" | "square";
  videoCount?: number;
}

export async function generateVeoVideo(opts: VeoGenerateOptions) {
  const host = process.env.RAPIDAPI_VEO_HOST || "veo-3-api-unlimited.p.rapidapi.com";
  const res = await fetch(`https://${host}/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-rapidapi-host": host,
      "x-rapidapi-key": process.env.RAPIDAPI_KEY!,
    },
    body: JSON.stringify({
      input: opts.prompt,
      model: opts.model ?? "Veo 3.1 - Fast",
      videoCount: String(opts.videoCount ?? 1),
      type: "text/video",
      resolution: opts.resolution ?? "landscape",
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Veo video generation failed: ${res.status} ${text}`);
  }
  return (await res.json()) as {
    taskId?: string;
    videos?: string[];
    status?: string;
    message?: string;
    [k: string]: unknown;
  };
}
