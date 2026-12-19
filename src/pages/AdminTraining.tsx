import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Brain, Download, MessageSquare, Server, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import {
  downloadJsonl,
  getLocalServerUrl,
  setLocalServerUrl,
} from "@/lib/hiveEngine";

const AdminTraining = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [serverUrl, setServerUrl] = useState(() => getLocalServerUrl());

  const { data: interactions = [] } = useQuery({
    queryKey: ["hive-interactions"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("hive_interactions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data as any[];
    },
  });

  const { data: learned = [] } = useQuery({
    queryKey: ["hive-learned"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("hive_learned_knowledge")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data as any[];
    },
  });

  const positiveCount = interactions.filter((i) => i.rating === 1).length;
  const dpoPairs = interactions.filter((i) => i.corrected_answer);

  const exportSft = () => {
    const records = interactions
      .filter((i) => i.rating === 1 || i.corrected_answer)
      .map((i) => ({
        messages: [
          {
            role: "system",
            content:
              "You are Hive AI, a grounded research assistant trained on verified web sources and user feedback.",
          },
          { role: "user", content: i.question },
          { role: "assistant", content: i.corrected_answer || i.answer },
        ],
      }));

    if (!records.length) {
      toast.info("No 👍 rated or corrected interactions to export yet.");
      return;
    }
    downloadJsonl("hive_sft_train.jsonl", records);
    toast.success(`Downloaded ${records.length} SFT examples for LoRA / QLoRA training!`);
  };

  const exportDpo = () => {
    const records = dpoPairs.map((i) => ({
      prompt: i.question,
      chosen: i.corrected_answer,
      rejected: i.answer,
    }));

    if (!records.length) {
      toast.info("No user corrections yet. Use 'Teach Hive' in /chat to create DPO pairs.");
      return;
    }
    downloadJsonl("hive_dpo_preferences.jsonl", records);
    toast.success(`Downloaded ${records.length} DPO preference pairs!`);
  };

  const handleDeleteLearned = async (id: string) => {
    const { error } = await (supabase as any)
      .from("hive_learned_knowledge")
      .delete()
      .eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Removed learned item.");
    queryClient.invalidateQueries({ queryKey: ["hive-learned"] });
  };

  return (
    <AdminLayout
      title="ML Training & Self-Learning"
      description="Export user feedback & corrections into LoRA/QLoRA & DPO training datasets."
    >
      <div className="space-y-6 max-w-5xl">
        {/* Back Navigation Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/chat"))}
            className="gap-1.5"
          >
            <ArrowLeft size={15} />
            Back
          </Button>
          <Button asChild variant="ghost" size="sm" className="gap-1.5">
            <Link to="/chat">
              <MessageSquare size={15} />
              Back to Hive Chat
            </Link>
          </Button>
        </div>

        {/* Metrics */}
        <div className="grid gap-4 sm:grid-cols-4">
          {[
            ["Total Interactions", interactions.length],
            ["👍 SFT Ready", positiveCount],
            ["✏️ DPO Pairs", dpoPairs.length],
            ["Learned Memory", learned.length],
          ].map(([label, val]) => (
            <div key={label as string} className="rounded-2xl border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="mt-1 text-2xl font-semibold text-foreground">{val}</p>
            </div>
          ))}
        </div>

        {/* Local Python Hive Server Connector */}
        <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <Server size={17} /> Local Python Hive AI Server (Optional)
          </h2>
          <p className="text-xs text-muted-foreground">
            Point this browser to your local Python <code>hive-ai</code> server (e.g.{" "}
            <code>http://127.0.0.1:8000</code> or a tunnel URL) to run Ollama / HuggingFace +
            YouTube/Wikipedia/Web scanning directly. Leave blank to use Vercel Live Search + Learned
            Memory.
          </p>
          <div className="flex gap-2 max-w-xl">
            <Input
              value={serverUrl}
              onChange={(e) => setServerUrl(e.target.value)}
              placeholder="http://127.0.0.1:8000"
              className="bg-background"
            />
            <Button
              onClick={() => {
                setLocalServerUrl(serverUrl);
                toast.success(
                  serverUrl.trim()
                    ? `Connected /chat to ${serverUrl.trim()}`
                    : "Switched /chat to Vercel Live Search + Learned Memory"
                );
              }}
            >
              Save URL
            </Button>
          </div>
        </div>

        {/* Dataset Export Actions */}
        <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <Brain size={17} /> Export Training Datasets
          </h2>
          <p className="text-sm text-muted-foreground">
            Feed these JSONL files straight into <code>python -m hive_ai train</code> or{" "}
            <code>notebooks/finetune_colab.ipynb</code> to update your open-weight model.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={exportSft}>
              <Download size={15} className="mr-2" /> Download SFT Dataset (hive_sft_train.jsonl)
            </Button>
            <Button variant="outline" onClick={exportDpo}>
              <Download size={15} className="mr-2" /> Download DPO Pairs (hive_dpo_preferences.jsonl)
            </Button>
          </div>
        </div>

        {/* Curated Learned Knowledge */}
        <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <h2 className="text-base font-semibold">Active Learned Memory ({learned.length})</h2>
          {learned.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No learned items yet. Ask a question in <code>/chat</code> and click 👍 Helpful or
              Teach Hive!
            </p>
          ) : (
            <div className="divide-y divide-border">
              {learned.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-4 py-3">
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-medium text-foreground">{item.question}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2">{item.answer}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteLearned(item.id)}
                    aria-label="Delete learned item"
                    className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminTraining;
