interface SearchSource {
  index: number;
  title: string;
  url: string;
  source: "wikipedia" | "web";
  snippet: string;
}

const USER_AGENT = "HiveAI/0.1 (Web Research Engine; https://hive-ai-liard.vercel.app)";

const QUESTION_PREFIXES =
  /^(?:what\s+is|what\s+are|what\s+was|who\s+is|who\s+was|where\s+is|when\s+was|why\s+is|how\s+does|how\s+do|how\s+to|tell\s+me\s+about|explain|define|give\s+me)\s+(?:the\s+name\s+of\s+)?(?:a\s+|an\s+|the\s+)?/i;

const ACRONYMS: Record<string, string> = {
  pm: "prime minister",
  cm: "chief minister",
  ceo: "chief executive officer",
  ai: "artificial intelligence",
  ml: "machine learning",
  us: "united states",
  usa: "united states",
  uk: "united kingdom",
  un: "united nations",
  eu: "european union",
  gdp: "gross domestic product",
  nasa: "nasa",
};

const STOP_WORDS = new Set([
  "what", "is", "are", "was", "were", "the", "a", "an", "of", "in", "to", "for",
  "on", "and", "or", "how", "do", "does", "why", "when", "where", "who", "which",
  "about", "tell", "me", "explain", "define", "with", "from", "this", "that", "it",
  "name", "current", "currently", "present", "now", "today",
]);

function expandAcronyms(text: string): string {
  return text.replace(/\b[a-zA-Z]{2,4}\b/g, (word) => {
    const lower = word.toLowerCase();
    return ACRONYMS[lower] ?? word;
  });
}

function extractTopicQuery(raw: string): string {
  const cleaned = raw.replace(/[?!.]+$/g, "").trim();
  const stripped = cleaned.replace(QUESTION_PREFIXES, "").trim();
  const expanded = expandAcronyms(stripped.length >= 2 ? stripped : cleaned);
  return expanded.replace(/\b(current|currently|present|name of)\b/gi, "").replace(/\s+/g, " ").trim() || expanded;
}

function extractKeywords(query: string): string[] {
  return extractTopicQuery(query)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function cleanWikiExtract(raw: string, maxChars = 2200): string {
  const cleaned = raw
    .replace(/\(\s*[,;:\-–—]*\s*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length <= maxChars) return cleaned;

  const slice = cleaned.slice(0, maxChars);
  // Find last sentence end that is NOT an initial like "P. V."
  const matches = [...slice.matchAll(/(?<!\b[A-Z])(?<!\b(?:Mr|Mrs|Ms|Dr|St|vs|etc))[.!?](?=\s|$)/g)];
  const last = matches.length > 0 ? matches[matches.length - 1].index : -1;
  if (last && last > maxChars * 0.4) {
    return slice.slice(0, last + 1).trim();
  }
  return slice.trim();
}

function relevanceScore(title: string, snippet: string, keywords: string[]): number {
  if (keywords.length === 0) return 1;
  const tLower = title.toLowerCase();
  const sLower = snippet.toLowerCase();
  let titleHits = 0;
  let totalHits = 0;
  let score = 0;

  for (const kw of keywords) {
    if (tLower.includes(kw)) {
      titleHits++;
      totalHits++;
      score += 6;
    } else if (sLower.includes(kw)) {
      totalHits++;
      score += 2;
    }
  }

  // Require ALL keywords (for <= 2 keywords) or >= 70% (for longer queries)
  const minRequired = keywords.length <= 2 ? keywords.length : Math.ceil(keywords.length * 0.7);
  if (totalHits < minRequired) return 0;
  if (titleHits === keywords.length) score += 8; // strong exact-title bonus
  return score;
}

async function searchWikipedia(
  rawQuery: string,
  keywords: string[],
  limit = 2
): Promise<(Omit<SearchSource, "index"> & { _score: number })[]> {
  try {
    const topic = extractTopicQuery(rawQuery);
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      topic
    )}&srlimit=5&format=json`;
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
      if (/may refer to:/i.test(p.extract.slice(0, 140))) continue;

      const snippet = cleanWikiExtract(p.extract, 2200);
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
    // Keep only top exact match if it clearly dominates secondary pages (drops Chief Minister when asking for PM)
    if (scored.length > 1 && scored[0]._score >= scored[1]._score + 6) {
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
  limit = 2
): Promise<(Omit<SearchSource, "index"> & { _score: number })[]> {
  try {
    const res = await fetch(
      `https://html.duckduckgo.com/html/?q=${encodeURIComponent(expandAcronyms(rawQuery))}`,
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

async function synthesizeWithGemini(
  query: string,
  sources: SearchSource[],
  learnedContext: string[]
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const contextLines: string[] = [];
  learnedContext.forEach((txt, i) => contextLines.push(`[L${i + 1}] Learned from user: ${txt}`));
  sources.forEach((s) => contextLines.push(`[${s.index}] ${s.title} (${s.url}):\n${s.snippet}`));

  const prompt =
    `Answer the user's question directly, accurately, and concisely in a clean Gemini-like style.\n` +
    `- Start with a direct 1-2 sentence answer in bold for key facts.\n` +
    `- Add a short ### Key Details section with numbered or bulleted points only if helpful.\n` +
    `- Cite sources inline with [1], [2], etc. Do NOT mention unrelated topics.\n\n` +
    `Question: ${query}\n\nSources:\n${contextLines.join("\n\n")}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 600 },
        }),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  } catch {
    return null;
  }
}

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const query = String(body.query || "").trim();
  const learnedContext: string[] = Array.isArray(body.learnedContext) ? body.learnedContext : [];
  if (!query) {
    return res.status(400).json({ error: "Query is required" });
  }

  const keywords = extractKeywords(query);
  const [wiki, web] = await Promise.all([
    searchWikipedia(query, keywords, 2),
    searchDuckDuckGo(query, keywords, 2),
  ]);

  const combined: SearchSource[] = [...wiki, ...web]
    .sort((a, b) => b._score - a._score)
    .slice(0, 3)
    .map(({ _score, ...rest }, idx) => ({
      index: idx + 1,
      ...rest,
    }));

  const synthesizedAnswer = await synthesizeWithGemini(query, combined, learnedContext);

  return res.status(200).json({
    query,
    sources: combined,
    answer: synthesizedAnswer,
  });
}
