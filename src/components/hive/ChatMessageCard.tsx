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
import { DEFAULT_VOICE_NAME } from "@/components/hive/AccountSettingsView";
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
  Airy: { pitch: 1.06, rateMul: 1.02 },
  Mellow: { pitch: 0.9, rateMul: 0.93 },
  Glassy: { pitch: 1.14, rateMul: 1.04 },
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

function pickNarrationVoice(
  voices: SpeechSynthesisVoice[],
  chosenVoice: string,
  bcp47: string
): { voice?: SpeechSynthesisVoice; pitchOffset: number; rateOffset: number } {
  const langPrefix = bcp47.split("-")[0].toLowerCase();
  const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
  const pool = langVoices.length > 0 ? langVoices : voices;

  if (chosenVoice === DEFAULT_VOICE_NAME) {
    // Antigravity default: prioritize clear Google / Natural neural voices
    const voice =
      pool.find((v) => /google us english/i.test(v.name)) ||
      pool.find((v) => /microsoft aria.*natural/i.test(v.name)) ||
      pool.find((v) => /google/i.test(v.name)) ||
      pool.find((v) => /natural|neural|samantha/i.test(v.name)) ||
      pool.find((v) => v.lang.toLowerCase() === bcp47.toLowerCase()) ||
      pool[0];
    return { voice, pitchOffset: 0.02, rateOffset: 1.02 };
  }

  if (chosenVoice === "Nova (Warm & Clear)") {
    const voice =
      pool.find((v) => /aria|jenny|samantha|google us english/i.test(v.name)) || pool[0];
    return { voice, pitchOffset: 0.06, rateOffset: 0.99 };
  }
  if (chosenVoice === "Orion (Deep & Calm)") {
    const voice =
      pool.find((v) => /guy|david|daniel|google uk english male/i.test(v.name)) || pool[0];
    return { voice, pitchOffset: -0.14, rateOffset: 0.96 };
  }
  if (chosenVoice === "Lyra (Bright & Crisp)") {
    const voice =
      pool.find((v) => /zira|victoria|google uk english female/i.test(v.name)) || pool[0];
    return { voice, pitchOffset: 0.14, rateOffset: 1.04 };
  }
  if (chosenVoice === "Echo (Studio Neutral)") {
    const voice = pool.find((v) => /mark|alex|google/i.test(v.name)) || pool[0];
    return { voice, pitchOffset: 0, rateOffset: 1.0 };
  }

  // Exact system/browser voice picked by user
  const exact = voices.find((v) => v.name === chosenVoice);
  return { voice: exact || pool[0], pitchOffset: 0, rateOffset: 1.0 };
}

/** Render inline **bold**, `code`, and Gemini-style clickable [1] source pills. */
function renderInline(text: string, sources: CitedSource[]): ReactNode[] {
  const tokenRe = /(\*\*[^*]+\*\*|`[^`]+`|\[\d+\])/g;
  const parts = text.split(tokenRe);

  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={i}
          className="mx-0.5 rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[13px] text-secondary-foreground"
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
            className="ml-1.5 inline-flex align-middle items-center rounded-full bg-accent/25 px-2.5 py-0.5 text-[11px] font-medium"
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
          className="ml-1.5 inline-flex align-middle items-center rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-secondary-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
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
    <div className="space-y-4 text-[15px] leading-7">
      {blocks.map((block, bIdx) => {
        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);

        if (lines[0].startsWith("### ")) {
          const heading = lines[0].slice(4).trim();
          const rest = lines.slice(1);
          return (
            <div key={bIdx} className="space-y-2 pt-1">
              <h3 className="text-[16px] font-semibold tracking-tight">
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
              <span className="text-sm font-medium opacity-70">{num}.</span>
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
              <span className="opacity-70">•</span>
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
        <div className="max-w-[80%] rounded-3xl rounded-tr-md bg-secondary px-5 py-3 text-[15px] text-secondary-foreground shadow-sm">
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

    // Load user's Voice preferences (Narration voice, Spoken language, Style, Speed)
    let spokenLanguage = "English";
    let narrationVoice = DEFAULT_VOICE_NAME;
    let voiceStyle = "Airy";
    let voiceSpeed = "Normal";
    try {
      const raw = localStorage.getItem(`hive_prefs_${userId || "guest"}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.spokenLanguage) spokenLanguage = parsed.spokenLanguage;
        if (parsed.narrationVoice) narrationVoice = parsed.narrationVoice;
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

    const voices = window.speechSynthesis.getVoices();
    const { voice, pitchOffset, rateOffset } = pickNarrationVoice(
      voices,
      narrationVoice,
      bcp47
    );

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = bcp47;
    if (voice) utterance.voice = voice;
    utterance.rate = Math.min(2, Math.max(0.5, baseRate * styleTuning.rateMul * rateOffset));
    utterance.pitch = Math.min(2, Math.max(0.5, styleTuning.pitch + pitchOffset));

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
      <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-hive-pale text-hive-brown">
        <BeeMark className="h-5 w-5" />
      </span>

      <div className="min-w-0 flex-1 space-y-3 text-left">
        {/* Clean borderless structured answer */}
        {renderStructuredAnswer(turn.content, sources)}

        {turn.correctedAnswer && (
          <p className="inline-flex items-center gap-1.5 rounded-full bg-accent/25 px-3 py-1 text-xs font-medium">
            <Check size={12} /> Learned your correction
          </p>
        )}

        {/* Action row at the end of the answer */}
        <div className="flex flex-wrap items-center gap-1 pt-1 opacity-80">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleRate(1)}
            title="Helpful"
            aria-label="Helpful"
            className={`inline-flex items-center gap-1 rounded-full p-2 text-xs transition-colors ${
              turn.rating === 1
                ? "bg-accent/30 opacity-100"
                : "hover:bg-black/10"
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
                ? "bg-destructive/20 text-destructive"
                : "hover:bg-black/10"
            }`}
          >
            <ThumbsDown size={15} />
          </button>

          <button
            type="button"
            onClick={handleCopy}
            title="Copy answer"
            aria-label="Copy answer"
            className="inline-flex items-center gap-1 rounded-full p-2 text-xs transition-colors hover:bg-black/10"
          >
            {copied ? <Check size={15} className="text-accent-strong" /> : <Copy size={15} />}
          </button>

          {/* Read Aloud Mic Sign — Charcoal (#2B2D30) + White icon on hover */}
                    {/* Read Aloud Mic Sign — Charcoal + White on hover; steady Red clicker when speaking */}
          <button
            type="button"
            onClick={handleSpeakAloud}
            title={speaking ? "Click to stop speaking" : "Speak answer aloud"}
            aria-label={speaking ? "Stop speaking" : "Speak answer aloud"}
            className={`inline-flex items-center justify-center rounded-full p-2 text-xs transition-colors duration-200 ${
              speaking
                ? "bg-red-600 text-white shadow-sm hover:bg-red-700"
                : "hover:bg-[#2B2D30] hover:text-white"
            }`}
          >
            {speaking ? <Square size={13} className="fill-current" /> : <Mic size={15} />}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => setTeaching((v) => !v)}
            className="ml-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors hover:bg-black/10"
          >
            <GraduationCap size={14} /> Teach Hive
          </button>
        </div>

        {/* Inline Teach / Correction Box */}
        {teaching && (
          <div className="space-y-2 rounded-2xl border border-border bg-card p-3.5 text-card-foreground shadow-sm">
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
