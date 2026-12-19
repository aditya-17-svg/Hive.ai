import { ReactNode, useEffect, useState } from "react";
import {
  Check,
  Copy,
  GraduationCap,
  Mic,
  Square,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { BeeMark } from "@/components/hive/HiveLogo";
import {
  ChatTurn,
  CitedSource,
  getSourceChipLabel,
  submitInteractionFeedback,
} from "@/lib/hiveEngine";
import { resolveLanguage } from "@/lib/i18n";

interface ChatMessageCardProps {
  turn: ChatTurn;
  questionForTurn: string;
  userId?: string;
  onUpdated: (id: string, patch: Partial<ChatTurn>) => void;
}

const SPEECH_LOCALE_MAP: Record<string, string> = {
  en: "en-US",
  hi: "hi-IN",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  it: "it-IT",
  pt: "pt-BR",
  ru: "ru-RU",
  ja: "ja-JP",
  ko: "ko-KR",
  zh: "zh-CN",
  ar: "ar-SA",
  bn: "bn-IN",
  ta: "ta-IN",
  te: "te-IN",
  mr: "mr-IN",
  gu: "gu-IN",
  pa: "pa-IN",
  ur: "ur-PK",
  tr: "tr-TR",
  nl: "nl-NL",
  pl: "pl-PL",
  vi: "vi-VN",
  th: "th-TH",
  id: "id-ID",
};

const VOICE_STYLE_TUNING: Record<string, { pitch: number; rateMul: number }> = {
  Buttery: { pitch: 0.96, rateMul: 0.96 },
  Airy: { pitch: 1.12, rateMul: 1.02 },
  Mellow: { pitch: 0.88, rateMul: 0.92 },
  Glassy: { pitch: 1.18, rateMul: 1.04 },
  Rounded: { pitch: 1.0, rateMul: 0.98 },
};

function stripMarkdownForSpeech(text: string): string {
  return text
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s*\[\d+\]/g, "")
    .replace(/^[-•*]\s+/gm, "")
    .replace(/\n{2,}/g, ". ")
    .replace(/\n/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Render inline **bold**, `code`, and Gemini-style clickable [1] source pills. */
function renderInline(text: string, sources: CitedSource[]): ReactNode[] {
  const tokenRe = /(\*\*[^*]+\*\*|`[^`]+`|\[\d+\])/g;
  const parts = text.split(tokenRe);

  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={i}
          className="mx-0.5 rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[13px] text-foreground"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    const citeMatch = part.match(/^\[(\d+)\]$/);
    if (citeMatch) {
      const idx = Number(citeMatch[1]);
      const src = sources.find((s) => s.index === idx);
      if (!src) return null;
      const label = getSourceChipLabel(src);

      if (src.source === "learned" || !src.url || src.url.startsWith("#")) {
        return (
          <span
            key={i}
            title={src.title}
            className="ml-1.5 inline-flex align-middle items-center rounded-full bg-accent/20 px-2.5 py-0.5 text-[11px] font-medium text-foreground"
          >
            {label}
          </span>
        );
      }

      return (
        <a
          key={i}
          href={src.url}
          target="_blank"
          rel="noreferrer"
          title={src.title}
          className="ml-1.5 inline-flex align-middle items-center rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent/25 hover:text-foreground"
        >
          {label}
        </a>
      );
    }

    return <span key={i}>{part}</span>;
  });
}

/** Render Gemini-style structured blocks: paragraphs, ### headings, numbered & bulleted lists. */
function renderStructuredAnswer(content: string, sources: CitedSource[]): ReactNode {
  const blocks = content
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-4 text-[15px] leading-7 text-foreground/95">
      {blocks.map((block, bIdx) => {
        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);

        if (lines[0].startsWith("### ")) {
          const heading = lines[0].slice(4).trim();
          const rest = lines.slice(1);
          return (
            <div key={bIdx} className="space-y-2 pt-1">
              <h3 className="text-[16px] font-semibold tracking-tight text-foreground">
                {renderInline(heading, sources)}
              </h3>
              {rest.length > 0 && renderLines(rest, sources)}
            </div>
          );
        }

        return <div key={bIdx}>{renderLines(lines, sources)}</div>;
      })}
    </div>
  );
}

function renderLines(lines: string[], sources: CitedSource[]): ReactNode {
  const isOrdered = lines.every((l) => /^\d+\.\s+/.test(l));
  if (isOrdered) {
    return (
      <ol className="space-y-2.5 pl-1">
        {lines.map((line, i) => {
          const match = line.match(/^(\d+)\.\s+(.*)$/);
          const num = match?.[1] ?? String(i + 1);
          const body = match?.[2] ?? line;
          return (
            <li key={i} className="grid grid-cols-[1.5rem_1fr] items-baseline gap-1">
              <span className="text-sm font-medium text-muted-foreground">{num}.</span>
              <span>{renderInline(body, sources)}</span>
            </li>
          );
        })}
      </ol>
    );
  }

  const isBullet = lines.every((l) => /^[-•*]\s+/.test(l));
  if (isBullet) {
    return (
      <ul className="space-y-2.5 pl-1">
        {lines.map((line, i) => {
          const body = line.replace(/^[-•*]\s+/, "");
          return (
            <li key={i} className="grid grid-cols-[1.25rem_1fr] items-baseline gap-1">
              <span className="text-muted-foreground">•</span>
              <span>{renderInline(body, sources)}</span>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="space-y-2">
      {lines.map((line, i) => (
        <p key={i}>{renderInline(line, sources)}</p>
      ))}
    </div>
  );
}

const ChatMessageCard = ({ turn, questionForTurn, userId, onUpdated }: ChatMessageCardProps) => {
  const [teaching, setTeaching] = useState(false);
  const [correction, setCorrection] = useState(turn.correctedAnswer || "");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  // Stop speech if card unmounts
  useEffect(() => {
    return () => {
      if (speaking && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speaking]);

  // User prompt bubble (right-aligned pill)
  if (turn.role === "user") {
    return (
      <div className="flex justify-end py-1">
        <div className="max-w-[80%] rounded-3xl rounded-tr-md bg-secondary px-5 py-3 text-[15px] text-foreground shadow-sm">
          {turn.content}
        </div>
      </div>
    );
  }

  const sources = turn.sources ?? [];

  const handleCopy = async () => {
    const plain = turn.content.replace(/\*\*/g, "").replace(/\s*\[\d+\]/g, "");
    await navigator.clipboard.writeText(plain);
    setCopied(true);
    toast.success("Copied answer");
    setTimeout(() => setCopied(false), 1600);
  };

  const handleSpeakAloud = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Read aloud is not supported in this browser.");
      return;
    }

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const cleanText = stripMarkdownForSpeech(turn.content);
    if (!cleanText) return;

    // Load user's Voice preferences (Spoken language, Style, Speed)
    let spokenLanguage = "English";
    let voiceStyle = "Airy";
    let voiceSpeed = "Normal";
    try {
      const raw = localStorage.getItem(`hive_prefs_${userId || "guest"}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.spokenLanguage) spokenLanguage = parsed.spokenLanguage;
        if (parsed.voiceStyle) voiceStyle = parsed.voiceStyle;
        if (parsed.voiceSpeed) voiceSpeed = parsed.voiceSpeed;
      }
    } catch {
      // ignore
    }

    const resolvedLang = resolveLanguage(spokenLanguage);
    const bcp47 =
      (resolvedLang && SPEECH_LOCALE_MAP[resolvedLang.code]) ||
      resolvedLang?.code ||
      "en-US";

    const baseRate =
      voiceSpeed === "Slow" ? 0.84 : voiceSpeed === "Fast" ? 1.24 : 1.0;
    const styleTuning = VOICE_STYLE_TUNING[voiceStyle] || VOICE_STYLE_TUNING.Airy;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = bcp47;
    utterance.rate = Math.min(2, Math.max(0.5, baseRate * styleTuning.rateMul));
    utterance.pitch = styleTuning.pitch;

    const voices = window.speechSynthesis.getVoices();
    const langPrefix = bcp47.split("-")[0].toLowerCase();
    const matchingVoice =
      voices.find((v) => v.lang.toLowerCase() === bcp47.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (matchingVoice) utterance.voice = matchingVoice;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const handleRate = async (rating: 1 | -1) => {
    setSaving(true);
    try {
      await submitInteractionFeedback({
        interactionId: turn.interactionId,
        question: questionForTurn,
        answer: turn.content,
        rating,
        userId,
      });
      onUpdated(turn.id, { rating });
      toast.success(
        rating === 1
          ? "Saved as positive training example & learned memory!"
          : "Marked for improvement — click Teach Hive to show the proper answer."
      );
      if (rating === -1) setTeaching(true);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not save feedback.");
    } finally {
      setSaving(false);
    }
  };

  const handleTeachSave = async () => {
    if (!correction.trim()) {
      toast.error("Write the better answer first.");
      return;
    }
    setSaving(true);
    try {
      await submitInteractionFeedback({
        interactionId: turn.interactionId,
        question: questionForTurn,
        answer: turn.content,
        rating: -1,
        correctedAnswer: correction.trim(),
        userId,
      });
      onUpdated(turn.id, { rating: -1, correctedAnswer: correction.trim() });
      setTeaching(false);
      toast.success("Hive learned your answer! It will use this immediately and in ML training.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not save correction.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-start gap-3.5 py-2">
      <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-hive-pale">
        <BeeMark className="h-5 w-5" />
      </span>

      <div className="min-w-0 flex-1 space-y-3 text-left">
        {/* Clean borderless structured answer */}
        {renderStructuredAnswer(turn.content, sources)}

        {turn.correctedAnswer && (
          <p className="inline-flex items-center gap-1.5 rounded-full bg-accent/20 px-3 py-1 text-xs font-medium text-foreground">
            <Check size={12} /> Learned your correction
          </p>
        )}

        {/* Action row at the end of the answer (includes Mic / Speak Aloud button) */}
        <div className="flex flex-wrap items-center gap-1 pt-1 text-muted-foreground">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleRate(1)}
            title="Helpful"
            aria-label="Helpful"
            className={`inline-flex items-center gap-1 rounded-full p-2 text-xs transition-colors ${
              turn.rating === 1
                ? "bg-accent/25 text-foreground"
                : "hover:bg-secondary hover:text-foreground"
            }`}
          >
            <ThumbsUp size={15} />
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleRate(-1)}
            title="Wrong / Needs work"
            aria-label="Wrong"
            className={`inline-flex items-center gap-1 rounded-full p-2 text-xs transition-colors ${
              turn.rating === -1
                ? "bg-destructive/15 text-destructive"
                : "hover:bg-secondary hover:text-foreground"
            }`}
          >
            <ThumbsDown size={15} />
          </button>

          <button
            type="button"
            onClick={handleCopy}
            title="Copy answer"
            aria-label="Copy answer"
            className="inline-flex items-center gap-1 rounded-full p-2 text-xs transition-colors hover:bg-secondary hover:text-foreground"
          >
            {copied ? <Check size={15} className="text-accent-strong" /> : <Copy size={15} />}
          </button>

          {/* Read Aloud / Speak Answer Mic Sign */}
          <button
            type="button"
            onClick={handleSpeakAloud}
            title={speaking ? "Stop speaking" : "Speak answer aloud"}
            aria-label={speaking ? "Stop speaking" : "Speak answer aloud"}
            className={`inline-flex items-center gap-1 rounded-full p-2 text-xs transition-colors ${
              speaking
                ? "animate-pulse bg-accent/25 text-accent-strong"
                : "hover:bg-secondary hover:text-foreground"
            }`}
          >
            {speaking ? <Square size={14} /> : <Mic size={15} />}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => setTeaching((v) => !v)}
            className="ml-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors hover:bg-secondary hover:text-foreground"
          >
            <GraduationCap size={14} /> Teach Hive
          </button>
        </div>

        {/* Inline Teach / Correction Box */}
        {teaching && (
          <div className="space-y-2 rounded-2xl border border-border bg-card p-3.5 shadow-sm">
            <p className="text-xs font-medium text-foreground">
              Teach Hive the better answer (saved immediately to Learned Memory &amp; DPO dataset)
            </p>
            <Textarea
              value={correction}
              onChange={(e) => setCorrection(e.target.value)}
              rows={3}
              placeholder="Write the clearer or more accurate answer..."
              className="bg-background text-sm"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setTeaching(false)}>
                Cancel
              </Button>
              <Button type="button" size="sm" disabled={saving} onClick={handleTeachSave}>
                {saving ? "Saving..." : "Save & Teach Hive"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessageCard;
