export interface UnsplashImage {
  id: string;
  url: string;
  thumb: string;
  alt: string;
  author: string;
  authorLink: string;
  link: string;
}

export async function searchUnsplash(
  query: string,
  count = 1
): Promise<UnsplashImage[]> {
  const url = new URL("https://api.unsplash.com/search/photos");
  url.searchParams.set("query", query);
  url.searchParams.set("per_page", String(Math.max(1, Math.min(10, count))));
  url.searchParams.set("orientation", "landscape");

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
      "Accept-Version": "v1",
    },
    cache: "no-store",
  });
  if (!res.ok) {
    return [];
  }
  const data = (await res.json()) as {
    results: Array<{
      id: string;
      urls: { regular: string; thumb: string };
      alt_description: string | null;
      description: string | null;
      user: { name: string; links: { html: string } };
      links: { html: string };
    }>;
  };
  return (data.results || []).map((r) => ({
    id: r.id,
    url: r.urls.regular,
    thumb: r.urls.thumb,
    alt: r.alt_description || r.description || query,
    author: r.user.name,
    authorLink: r.user.links.html,
    link: r.links.html,
  }));
}
