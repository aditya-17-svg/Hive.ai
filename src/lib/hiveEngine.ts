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

async function queryLearnedMemory(question: string): Promise<CitedSource[]> {
  try {
    const { data, error } = await (supabase as any).rpc("search_learned_knowledge", {
      query_text: question,
      match_limit: 2,
    });
    if (error || !Array.isArray(data)) return [];
    return data.map((row: { question: string; answer: string }, idx: number) => ({
      index: idx + 1,
      title: `Learned from user: ${row.question}`,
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
  const parts: string[] = [];

  if (learned.length > 0) {
    parts.push(
      `**From Hive Learned Memory [1]:**\n${learned[0].snippet}`
    );
  }

  if (webSources.length > 0) {
    const offset = learned.length;
    const bullets = webSources.slice(0, 4).map((s, idx) => {
      const ref = offset + idx + 1;
      const clean = s.snippet.length > 260 ? `${s.snippet.slice(0, 260).trim()}…` : s.snippet;
      return `• **${s.title}** [${ref}]: ${clean}`;
    });
    parts.push(
      (learned.length > 0 ? "**Additional Live Web Findings:**\n" : `Here is what Hive found for **"${question}"**:\n\n`) +
        bullets.join("\n\n")
    );
  }

  if (parts.length === 0) {
    return {
      answer:
        "I couldn't find matching learned knowledge or web results for that yet. Click **Teach Hive** below to give me the right answer—I'll remember it immediately and use it for future ML training!",
      sources: [],
    };
  }

  return { answer: parts.join("\n\n"), sources: allSources };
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
  // 1. Check what Hive already learned from user corrections
  const learned = await queryLearnedMemory(question);

  // 2. Try user's Local Python Hive AI Server first (if configured)
  const localResult = await tryLocalPythonHive(question, modelName, webSearch, learned);

  let answer: string;
  let sources: CitedSource[];
  let engineUsed: string;

  if (localResult) {
    ({ answer, sources, engineUsed } = localResult);
  } else {
    // 3. Fallback to Vercel Serverless Live Web Search + Learned Memory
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

  // 4. Persist interaction to Supabase for ML training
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
    // non-fatal if anonymous or table not ready yet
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

  // Self-learning step: promote 👍 verified answers OR user corrections into hive_learned_knowledge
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
