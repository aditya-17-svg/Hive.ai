import { useState } from "react";
import {
  BookOpen,
  Check,
  ExternalLink,
  GraduationCap,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { BeeMark } from "@/components/hive/HiveLogo";
import { ChatTurn, submitInteractionFeedback } from "@/lib/hiveEngine";

interface ChatMessageCardProps {
  turn: ChatTurn;
  questionForTurn: string;
  userId?: string;
  onUpdated: (id: string, patch: Partial<ChatTurn>) => void;
}

const ChatMessageCard = ({ turn, questionForTurn, userId, onUpdated }: ChatMessageCardProps) => {
  const [teaching, setTeaching] = useState(false);
  const [correction, setCorrection] = useState(turn.correctedAnswer || "");
  const [saving, setSaving] = useState(false);

  if (turn.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-sm text-primary-foreground shadow-sm">
          {turn.content}
        </div>
      </div>
    );
  }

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
    <div className="flex items-start gap-3">
      <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-hive-pale">
        <BeeMark className="h-5 w-5" />
      </span>

      <div className="min-w-0 flex-1 space-y-3 rounded-2xl border border-hive-tan bg-card p-4 text-left shadow-sm">
        {/* Engine badge */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-foreground">
            <Sparkles size={11} className="text-accent-strong" />
            {turn.engineUsed || "hive-search"}
          </span>
          {turn.correctedAnswer && (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent/25 px-2.5 py-0.5 text-foreground">
              <Check size={11} /> Learned your correction
            </span>
          )}
        </div>

        {/* Answer body */}
        <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
          {turn.content}
        </div>

        {/* Source citation chips */}
        {turn.sources && turn.sources.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {turn.sources.map((src) =>
              src.source === "learned" ? (
                <span
                  key={src.index}
                  className="inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-accent/15 px-2.5 py-1 text-xs font-medium text-foreground"
                >
                  <BookOpen size={12} /> [{src.index}] Learned Memory
                </span>
              ) : (
                <a
                  key={src.index}
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex max-w-[240px] items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-2.5 py-1 text-xs text-foreground transition-colors hover:bg-secondary"
                >
                  <span className="font-semibold text-accent-strong">[{src.index}]</span>
                  <span className="truncate">{src.title}</span>
                  <ExternalLink size={11} className="shrink-0 text-muted-foreground" />
                </a>
              )
            )}
          </div>
        )}

        {/* Feedback & Self-Learning Bar */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-border/70 pt-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleRate(1)}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              turn.rating === 1
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            <ThumbsUp size={13} /> Helpful
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleRate(-1)}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              turn.rating === -1
                ? "bg-destructive/15 text-destructive"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            <ThumbsDown size={13} /> Wrong
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => setTeaching((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <GraduationCap size={14} /> Teach Hive
          </button>
        </div>

        {/* Inline Teach / Correction Drawer */}
        {teaching && (
          <div className="space-y-2 rounded-xl border border-border bg-background p-3">
            <p className="text-xs font-medium text-foreground">
              What should Hive have answered? (Saved to Learned Memory &amp; DPO training dataset)
            </p>
            <Textarea
              value={correction}
              onChange={(e) => setCorrection(e.target.value)}
              rows={3}
              placeholder="Write the newer or more accurate answer..."
              className="bg-card text-sm"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setTeaching(false)}>
                Cancel
              </Button>
              <Button type="button" size="sm" disabled={saving} onClick={handleTeachSave}>
                {saving ? "Teaching..." : "Save & Teach Hive"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessageCard;
