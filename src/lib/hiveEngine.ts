import { supabase } from "@/integrations/supabase/client";

export interface CitedSource {
  index: number;
  title: string;
  url: string;
  source: "learned" | "wikipedia" | "youtube" | "web";
  snippet: string;
}

export interface ChatTurn {
  id: string;
  interactionId?: string;
  role: "user" | "assistant";
  content: string;
  sources?: CitedSource[];
  engineUsed?: string;
  rating?: 1 | -1 | null;
  correctedAnswer?: string;
  createdAt: string;
}

const LOCAL_URL_KEY = "hive_local_api_url";

const MODEL_TO_TIER: Record<string, "cpu" | "gpu-mid" | "gpu-high"> = {
  "Hive Bolt": "cpu",
  "Hive Stella": "gpu-mid",
  "Hive Everest": "gpu-high",
};

const STOP_WORDS = new Set([
  "what", "is", "the", "of", "in", "to", "a", "an", "and", "or", "for", "on",
  "how", "do", "does", "are", "was", "were", "can", "you", "me", "about", "tell",
  "why", "when", "where", "who", "which", "with", "from", "this", "that",
]);

export function getLocalServerUrl(): string {
  try {
    return (
      localStorage.getItem(LOCAL_URL_KEY) ||
      (import.meta.env.VITE_HIVE_API_URL as string | undefined) ||
      ""
    ).replace(/\/+$/, "");
  } catch {
    return "";
  }
}

export function setLocalServerUrl(url: string): void {
  try {
    const clean = url.trim().replace(/\/+$/, "");
    if (clean) localStorage.setItem(LOCAL_URL_KEY, clean);
    else localStorage.removeItem(LOCAL_URL_KEY);
  } catch {
    // ignore
  }
}

export function getSourceChipLabel(src: CitedSource): string {
  if (src.source === "learned") return "Learned";
  if (src.source === "wikipedia") return "Wikipedia";
  if (src.source === "youtube") return "YouTube";
  try {
    const host = new URL(src.url).hostname.replace(/^www\./, "");
    const parts = host.split(".");
    const main = parts.length >= 2 ? parts[parts.length - 2] : host;
    return main.charAt(0).toUpperCase() + main.slice(1);
  } catch {
    return "Web";
  }
}

function extractCompleteSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const raw = cleaned.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) ?? [cleaned];
  return raw
    .map((s) => s.trim())
    .filter((s) => s.length >= 25 && /[.!?]$/.test(s));
}

function scoreSentence(sentence: string, keywords: string[]): number {
  const lower = sentence.toLowerCase();
  let score = 0;
  for (const kw of keywords) {
    if (lower.includes(kw)) score += 2;
  }
  // Prefer crisp, informative sentences over very long ones
  if (sentence.length >= 40 && sentence.length <= 210) score += 1;
  return score;
}

async function queryLearnedMemory(question: string): Promise<CitedSource[]> {
  try {
    const { data, error } = await (supabase as any).rpc("search_learned_knowledge", {
      query_text: question,
      match_limit: 2,
    });
    if (error || !Array.isArray(data)) return [];
    return data.map((row: { question: string; answer: string }, idx: number) => ({
      index: idx + 1,
      title: row.question,
      url: "#learned-memory",
      source: "learned" as const,
      snippet: row.answer,
    }));
  } catch {
    return [];
  }
}

async function tryLocalPythonHive(
  question: string,
  modelName: string,
  webSearch: boolean,
  learned: CitedSource[]
): Promise<{ answer: string; sources: CitedSource[]; engineUsed: string } | null> {
  const baseUrl = getLocalServerUrl();
  if (!baseUrl) return null;

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);
    const res = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        question,
        tier: MODEL_TO_TIER[modelName] || "cpu",
        live_scan: webSearch,
        learned_context: learned.map((l) => l.snippet),
      }),
    });
    window.clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    const sources: CitedSource[] = (data.citations || []).map((c: any, idx: number) => ({
      index: idx + 1,
      title: c.title || "Source",
      url: c.url || "#",
      source: c.source || "web",
      snippet: c.snippet || "",
    }));
    return {
      answer: data.answer,
      sources: [...learned, ...sources].map((s, i) => ({ ...s, index: i + 1 })),
      engineUsed: `local-python:${data.model_used || MODEL_TO_TIER[modelName]}`,
    };
  } catch {
    return null;
  }
}

async function queryVercelSearch(question: string): Promise<CitedSource[]> {
  try {
    const res = await fetch("/api/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: question }),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.sources) ? data.sources : [];
  } catch {
    return [];
  }
}

function synthesizeGroundedAnswer(
  question: string,
  learned: CitedSource[],
  webSources: CitedSource[]
): { answer: string; sources: CitedSource[] } {
  const allSources = [...learned, ...webSources].map((s, i) => ({ ...s, index: i + 1 }));

  if (allSources.length === 0) {
    return {
      answer:
        "I don't have enough verified information for that yet. Click **Teach Hive** below to provide the right answer—I'll remember it immediately and use it for future training.",
      sources: [],
    };
  }

  const keywords = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));

  const sections: string[] = [];

  // 1. Direct Lead Answer (Gemini-style opening paragraph)
  if (learned.length > 0) {
    sections.push(`${learned[0].snippet.trim()} [1]`);
  } else {
    const primary = allSources[0];
    const primarySentences = extractCompleteSentences(primary.snippet);
    if (primarySentences.length > 0) {
      // Pick the best-matching lead sentence + optionally 1 supporting sentence
      const ranked = [...primarySentences].sort(
        (a, b) => scoreSentence(b, keywords) - scoreSentence(a, keywords)
      );
      const lead = ranked[0];
      sections.push(`${lead} [${primary.index}]`);

      const remainingPrimary = primarySentences.filter((s) => s !== lead).slice(0, 3);
      if (remainingPrimary.length > 0) {
        sections.push(
          `### ${primary.title}\n` +
            remainingPrimary.map((s, idx) => `${idx + 1}. ${s} [${primary.index}]`).join("\n")
        );
      }
    } else {
      sections.push(`${primary.snippet.trim()} [${primary.index}]`);
    }
  }

  // 2. Additional Relevant Context from remaining sources (complete sentences only)
  const extraStart = learned.length > 0 ? learned.length : 1;
  const extraBullets: string[] = [];

  for (const src of allSources.slice(extraStart, 4)) {
    const sents = extractCompleteSentences(src.snippet);
    const best =
      sents.sort((a, b) => scoreSentence(b, keywords) - scoreSentence(a, keywords))[0] ||
      src.snippet.trim();
    if (!best) continue;
    extraBullets.push(`- **${src.title}:** ${best} [${src.index}]`);
  }

  if (extraBullets.length > 0) {
    sections.push(`### Related Context\n${extraBullets.join("\n")}`);
  }

  return {
    answer: sections.join("\n\n"),
    sources: allSources,
  };
}

export async function askHive({
  question,
  modelName,
  webSearch,
  userId,
}: {
  question: string;
  modelName: string;
  webSearch: boolean;
  userId?: string;
}): Promise<{
  interactionId?: string;
  answer: string;
  sources: CitedSource[];
  engineUsed: string;
}> {
  const learned = await queryLearnedMemory(question);
  const localResult = await tryLocalPythonHive(question, modelName, webSearch, learned);

  let answer: string;
  let sources: CitedSource[];
  let engineUsed: string;

  if (localResult) {
    ({ answer, sources, engineUsed } = localResult);
  } else {
    const webSources = webSearch ? await queryVercelSearch(question) : [];
    const synth = synthesizeGroundedAnswer(question, learned, webSources);
    answer = synth.answer;
    sources = synth.sources;
    engineUsed =
      learned.length > 0 && webSources.length > 0
        ? "learned+web-search"
        : learned.length > 0
          ? "learned-memory"
          : webSearch
            ? "vercel-web-search"
            : "offline-memory";
  }

  let interactionId: string | undefined;
  try {
    const { data } = await (supabase as any)
      .from("hive_interactions")
      .insert({
        user_id: userId || null,
        question,
        model_name: modelName,
        engine_used: engineUsed,
        web_search: webSearch,
        sources,
        answer,
      })
      .select("id")
      .single();
    interactionId = data?.id;
  } catch {
    // non-fatal
  }

  return { interactionId, answer, sources, engineUsed };
}

export async function submitInteractionFeedback({
  interactionId,
  question,
  answer,
  rating,
  correctedAnswer,
  userId,
}: {
  interactionId?: string;
  question: string;
  answer: string;
  rating: 1 | -1;
  correctedAnswer?: string;
  userId?: string;
}): Promise<void> {
  if (interactionId) {
    const patch: Record<string, unknown> = { rating };
    if (correctedAnswer?.trim()) {
      patch.corrected_answer = correctedAnswer.trim();
    }
    const { error } = await (supabase as any)
      .from("hive_interactions")
      .update(patch)
      .eq("id", interactionId);
    if (error) throw error;
  }

  if (userId && (correctedAnswer?.trim() || rating === 1)) {
    const learnedAnswer = correctedAnswer?.trim() || answer;
    await (supabase as any).from("hive_learned_knowledge").insert({
      question,
      answer: learnedAnswer,
      source_interaction_id: interactionId || null,
      created_by: userId,
    });
  }
}

export function downloadJsonl(filename: string, records: unknown[]): void {
  const content = records.map((r) => JSON.stringify(r)).join("\n") + (records.length ? "\n" : "");
  const blob = new Blob([content], { type: "application/jsonl;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
