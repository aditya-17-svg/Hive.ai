interface SearchSource {
  index: number;
  title: string;
  url: string;
  source: "wikipedia" | "web";
  snippet: string;
}

const USER_AGENT = "HiveAI/0.1 (Web Research Engine; https://hive-ai-liard.vercel.app)";

const QUESTION_PREFIXES =
  /^(?:what\s+is|what\s+are|what\s+was|who\s+is|who\s+was|where\s+is|when\s+was|why\s+is|how\s+does|how\s+do|how\s+to|tell\s+me\s+about|explain|define)\s+(?:a\s+|an\s+|the\s+)?/i;

const STOP_WORDS = new Set([
  "what", "is", "are", "was", "were", "the", "a", "an", "of", "in", "to", "for",
  "on", "and", "or", "how", "do", "does", "why", "when", "where", "who", "which",
  "about", "tell", "me", "explain", "define", "with", "from", "this", "that", "it",
]);

function extractTopicQuery(raw: string): string {
  const cleaned = raw.replace(/[?!.]+$/g, "").trim();
  const stripped = cleaned.replace(QUESTION_PREFIXES, "").trim();
  return stripped.length >= 2 ? stripped : cleaned;
}

function extractKeywords(query: string): string[] {
  return extractTopicQuery(query)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function cleanWikiExtract(raw: string, maxChars = 1800): string {
  // Remove empty parentheses left by Wikipedia pronunciation/IPA templates like "GitHub ()"
  const cleaned = raw
    .replace(/\(\s*[,;:\-–—]*\s*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length <= maxChars) return cleaned;

  // Trim cleanly at the last complete sentence boundary within maxChars
  const slice = cleaned.slice(0, maxChars);
  const lastEnd = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("! "), slice.lastIndexOf("? "));
  if (lastEnd > maxChars * 0.4) {
    return slice.slice(0, lastEnd + 1).trim();
  }
  return slice.trim();
}

function relevanceScore(title: string, snippet: string, keywords: string[]): number {
  if (keywords.length === 0) return 1;
  const tLower = title.toLowerCase();
  const sLower = snippet.toLowerCase();
  let matched = 0;
  let score = 0;

  for (const kw of keywords) {
    if (tLower.includes(kw)) {
      matched++;
      score += 5;
    } else if (sLower.includes(kw)) {
      matched++;
      score += 2;
    }
  }

  // Require at least half of the topic keywords to appear
  const minRequired = Math.max(1, Math.ceil(keywords.length * 0.5));
  return matched >= minRequired ? score : 0;
}

async function searchWikipedia(
  rawQuery: string,
  keywords: string[],
  limit = 3
): Promise<(Omit<SearchSource, "index"> & { _score: number })[]> {
  try {
    const topic = extractTopicQuery(rawQuery);
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      topic
    )}&srlimit=${limit + 2}&format=json`;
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

    const scored: (Omit<SearchSource, "index"> & { _score: number })[] = [];

    for (const h of hits as { pageid: number }[]) {
      const p = pages[String(h.pageid)];
      if (!p?.extract) continue;
      // Skip disambiguation stubs
      if (/may refer to:/i.test(p.extract.slice(0, 120))) continue;

      const snippet = cleanWikiExtract(p.extract, 1800);
      const score = relevanceScore(p.title, snippet, keywords);
      if (score <= 0) continue;

      scored.push({
        title: p.title,
        url: p.fullurl,
        source: "wikipedia",
        snippet,
        _score: score,
      });
    }

    scored.sort((a, b) => b._score - a._score);
    // If the top Wikipedia hit is an exact/strong match for a single-entity query, don't pad with weak unrelated pages
    if (scored.length > 1 && scored[0]._score >= 5 && scored[1]._score < scored[0]._score) {
      return [scored[0]];
    }
    return scored.slice(0, limit);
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

async function searchDuckDuckGo(
  rawQuery: string,
  keywords: string[],
  limit = 3
): Promise<(Omit<SearchSource, "index"> & { _score: number })[]> {
  try {
    const res = await fetch(
      `https://html.duckduckgo.com/html/?q=${encodeURIComponent(rawQuery)}`,
      { headers: { "User-Agent": USER_AGENT } }
    );
    if (!res.ok) return [];
    const html = await res.text();

    const results: (Omit<SearchSource, "index"> & { _score: number })[] = [];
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

      const score = relevanceScore(title, snippet, keywords);
      if (score <= 0) continue;

      results.push({ title, url: href, source: "web", snippet, _score: score });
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

  const keywords = extractKeywords(query);
  const [wiki, web] = await Promise.all([
    searchWikipedia(query, keywords, 2),
    searchDuckDuckGo(query, keywords, 3),
  ]);

  const combined: SearchSource[] = [...wiki, ...web]
    .sort((a, b) => b._score - a._score)
    .slice(0, 4)
    .map(({ _score, ...rest }, idx) => ({
      index: idx + 1,
      ...rest,
    }));

  return res.status(200).json({ query, sources: combined });
}
