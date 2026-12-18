interface SearchSource {
  index: number;
  title: string;
  url: string;
  source: "wikipedia" | "web";
  snippet: string;
}

const USER_AGENT = "HiveAI/0.1 (Web Research Engine; https://hive-ai-liard.vercel.app)";

async function searchWikipedia(query: string, limit = 2): Promise<Omit<SearchSource, "index">[]> {
  try {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      query
    )}&srlimit=${limit}&format=json`;
    const sr = await fetch(searchUrl, { headers: { "User-Agent": USER_AGENT } });
    if (!sr.ok) return [];
    const srJson = await sr.json();
    const hits = srJson?.query?.search ?? [];
    if (!hits.length) return [];

    const pageIds = hits.map((h: { pageid: number }) => h.pageid).join("|");
    const pageUrl = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts|info&exintro=1&explaintext=1&inprop=url&pageids=${pageIds}&format=json`;
    const pr = await fetch(pageUrl, { headers: { "User-Agent": USER_AGENT } });
    if (!pr.ok) return [];
    const prJson = await pr.json();
    const pages = prJson?.query?.pages ?? {};

    return hits
      .map((h: { pageid: number }) => pages[String(h.pageid)])
      .filter((p: { extract?: string }) => p?.extract)
      .map((p: { title: string; fullurl: string; extract: string }) => ({
        title: p.title,
        url: p.fullurl,
        source: "wikipedia" as const,
        snippet: p.extract.replace(/\s+/g, " ").trim().slice(0, 650),
      }));
  } catch {
    return [];
  }
}

function decodeHtml(str: string): string {
  return str
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

async function searchDuckDuckGo(query: string, limit = 3): Promise<Omit<SearchSource, "index">[]> {
  try {
    const res = await fetch(
      `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`,
      { headers: { "User-Agent": USER_AGENT } }
    );
    if (!res.ok) return [];
    const html = await res.text();

    const results: Omit<SearchSource, "index">[] = [];
    const blockRe =
      /<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?(?:class="result__snippet"[^>]*>([\s\S]*?)<\/a>|class="result__snippet"[^>]*>([\s\S]*?)<\/div>)/gi;

    let match: RegExpExecArray | null;
    while ((match = blockRe.exec(html)) !== null && results.length < limit) {
      let href = match[1];
      const title = decodeHtml(match[2]);
      const snippet = decodeHtml(match[3] || match[4] || "");

      if (href.startsWith("//")) href = `https:${href}`;
      if (href.includes("uddg=")) {
        const uddg = new URL(href).searchParams.get("uddg");
        if (uddg) href = decodeURIComponent(uddg);
      }
      if (!href.startsWith("http") || !title || !snippet) continue;
      if (href.includes("wikipedia.org")) continue;

      results.push({ title, url: href, source: "web", snippet: snippet.slice(0, 420) });
    }
    return results;
  } catch {
    return [];
  }
}

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const query = String(body.query || "").trim();
  if (!query) {
    return res.status(400).json({ error: "Query is required" });
  }

  const [wiki, web] = await Promise.all([
    searchWikipedia(query, 2),
    searchDuckDuckGo(query, 3),
  ]);

  const combined: SearchSource[] = [...wiki, ...web].map((item, idx) => ({
    index: idx + 1,
    ...item,
  }));

  return res.status(200).json({ query, sources: combined });
}
