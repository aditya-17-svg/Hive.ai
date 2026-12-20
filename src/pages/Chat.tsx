import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  ArrowUpCircle,
  AtSign,
  Check,
  ChevronDown,
  CircleHelp,
  ExternalLink,
  FileText,
  Folder,
  Github,
  Globe,
  Keyboard,
  Layers,
  Lightbulb,
  Lock,
  LogIn,
  LogOut,
  MessageSquare,
  Mic,
  Square,
  MonitorSmartphone,
  Palette,
  PanelLeft,
  Paperclip,
  Pencil,
  Pin,
  PinOff,
  Plug,
  Plus,
  Search,
  Settings,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { BeeMark } from "@/components/hive/HiveLogo";
import HexCell from "@/components/hive/HexCell";
import HexSwarmPanel, { ExpandedHexMode } from "@/components/hive/HexSwarmPanel";
import { HEX_CLIP_POINTY } from "@/components/hive/hexagon";
import AccountSettingsView, {
  DEFAULT_DARK_BG,
  DEFAULT_LIGHT_BG,
  HivePrefs,
  SettingsTabId,
  isHexColorDark,
} from "@/components/hive/AccountSettingsView";
import ChatMessageCard from "@/components/hive/ChatMessageCard";
import {
  FestivalBackdrop,
  FestivalGreetingAccent,
  FestivalInfo,
  FestivalInputAccent,
  FestivalSideFriend,
  detectActiveFestival,
} from "@/components/hive/FestivalDecorations";
import { askHive, ChatTurn, CitedSource } from "@/lib/hiveEngine";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { applyUserTheme, PaletteId, ThemeMode } from "@/lib/palette";
import {
  SUPPORTED_LANGUAGES,
  applyUserLanguage,
  getSavedUserLanguage,
  resolveLanguage,
} from "@/lib/i18n";

const STARTERS = [
  { label: "Brainstorm an idea", icon: Lightbulb, prompt: "Help me brainstorm an idea for " },
  { label: "Draft something", icon: Pencil, prompt: "Help me draft " },
  { label: "Summarize notes", icon: FileText, prompt: "Summarize these notes: " },
];

const MODELS = [
  { name: "Hive Stella", note: "Balanced for everyday work", proOnly: false },
  { name: "Hive Bolt", note: "Fastest answers", proOnly: false },
  { name: "Hive Everest", note: "Careful thinking for hard problems", proOnly: true },
];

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

const SILENCE_CUTOFF_MS = 30_000;

const menuBox = "rounded-2xl border-hive-tan p-1.5";
const menuItem =
  "cursor-pointer gap-3 rounded-lg px-3 py-2 text-sm focus:bg-secondary focus:text-foreground";
const menuSub = cn(
  menuItem,
  "data-[state=open]:bg-secondary [&>svg:last-child]:text-muted-foreground"
);

const notReady = () => toast("This part of Hive isn't ready yet.");

const sideItem =
  "flex max-w-full items-center gap-2 rounded-full px-3 py-1.5 text-[13px] text-current opacity-90 transition-colors hover:bg-white/15 hover:opacity-100";
const sideLabel = "pb-1 font-mono text-[10px] uppercase tracking-widest opacity-75";

type View = "search" | "account" | "projects" | null;

interface ProjectItem {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

type ThreadMap = Record<string, ChatTurn[]>;

/** Crisp Web Audio activation/deactivation tone for the microphone */
function playMicChime(mode: "on" | "off") {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = mode === "on" ? [523.25, 783.99] : [622.25, 415.3];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const start = now + idx * 0.085;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(mode === "on" ? 0.14 : 0.1, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.15);
    });

    window.setTimeout(() => {
      void ctx.close();
    }, 380);
  } catch {
    // ignore audio autoplay restrictions
  }
}

/** Antigravity-style orbital pulse + staggered floating wave + thought shimmer bars */
const HiveThinkingLoader = () => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -4 }}
    transition={{ duration: 0.25, ease: "easeOut" }}
    className="flex items-start gap-3.5 py-2"
  >
    <div className="relative mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center">
      <motion.span
        animate={{ rotate: 360 }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg, #F4B315 130deg, #ADB5BD 240deg, transparent 360deg)",
        }}
        className="absolute inset-0 rounded-full opacity-90"
      />
      <span className="relative flex h-[30px] w-[30px] items-center justify-center rounded-full bg-hive-pale text-foreground shadow-sm">
        <BeeMark className="h-4 w-4" />
      </span>
    </div>

    <div className="min-w-0 flex-1 space-y-2.5 pt-1">
      <div className="inline-flex items-center gap-2.5 rounded-full border border-border/70 bg-card/85 px-3.5 py-1.5 shadow-sm backdrop-blur-sm">
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              animate={{
                y: [0, -4, 0],
                opacity: [0.35, 1, 0.35],
                scale: [0.85, 1.15, 0.85],
              }}
              transition={{
                duration: 1.05,
                repeat: Infinity,
                delay: i * 0.16,
                ease: "easeInOut",
              }}
              className="h-1.5 w-1.5 rounded-full bg-accent-strong"
            />
          ))}
        </div>
        <motion.span
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="text-xs font-medium tracking-wide text-foreground"
        >
          Thinking… searching memory &amp; web
        </motion.span>
      </div>

      <div className="max-w-md space-y-2 pl-1">
        <motion.div
          animate={{ opacity: [0.22, 0.55, 0.22] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          className="h-2.5 w-4/5 rounded-full bg-current/20"
        />
        <motion.div
          animate={{ opacity: [0.16, 0.45, 0.16] }}
          transition={{ duration: 1.4, repeat: Infinity, delay: 0.25, ease: "easeInOut" }}
          className="h-2.5 w-3/5 rounded-full bg-current/15"
        />
      </div>
    </div>
  </motion.div>
);

function loadUserList(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function saveUserList(key: string, items: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

function loadUserProjects(key: string): ProjectItem[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((p) => p && typeof p.id === "string" && typeof p.name === "string")
      : [];
  } catch {
    return [];
  }
}

function saveUserProjects(key: string, projects: ProjectItem[]) {
  try {
    localStorage.setItem(key, JSON.stringify(projects));
  } catch {
    // ignore storage quota errors
  }
}

function loadUserThreads(key: string): ThreadMap {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? (parsed as ThreadMap) : {};
  } catch {
    return {};
  }
}

function saveUserThreads(key: string, threads: ThreadMap) {
  try {
    localStorage.setItem(key, JSON.stringify(threads));
  } catch {
    // ignore storage quota errors
  }
}

function readStoredPrefs(scope: string): Partial<HivePrefs> {
  try {
    const raw = localStorage.getItem(`hive_prefs_${scope}`);
    return raw ? (JSON.parse(raw) as Partial<HivePrefs>) : {};
  } catch {
    return {};
  }
}

function toSpeechLocale(langNameOrCode: string | undefined, fallbackCode: string): string {
  if (!langNameOrCode || langNameOrCode.toLowerCase() === "auto") {
    return SPEECH_LOCALE_MAP[fallbackCode] || navigator.language || "en-US";
  }
  const resolved = resolveLanguage(langNameOrCode);
  const code = resolved?.code || fallbackCode;
  return SPEECH_LOCALE_MAP[code] || code || "en-US";
}

function isWithinQuietHours(prefs: Partial<HivePrefs>): boolean {
  const days = prefs.quietDays ?? [];
  if (days.length === 0) return false;
  const now = new Date();
  if (!days.includes(now.getDay())) return false;
  const start = prefs.quietStart || "22:00";
  const end = prefs.quietEnd || "07:00";
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const curMins = now.getHours() * 60 + now.getMinutes();
  const startMins = sh * 60 + sm;
  const endMins = eh * 60 + em;
  if (startMins <= endMins) return curMins >= startMins && curMins <= endMins;
  return curMins >= startMins || curMins <= endMins;
}

function pickGreeting(
  festival: FestivalInfo | null,
  exclude?: string,
  preferFestivalFirst = false
): string {
  if (preferFestivalFirst && festival?.greetings.length && !exclude) {
    return festival.greetings[0];
  }

  const now = new Date();
  const hour = now.getHours();
  const m = now.getMonth() + 1;
  const d = now.getDate();

  let pool: string[];
  if (hour >= 5 && hour < 12) {
    pool = ["Good morning", "Rise and shine", "Fresh start today", "Ready to build"];
  } else if (hour >= 12 && hour < 17) {
    pool = [
      "Good afternoon",
      "Hope your day is going well",
      "Ready to dive in",
      "Let's create something great",
    ];
  } else if (hour >= 17 && hour < 22) {
    pool = ["Good evening", "Good to see you tonight", "Ready to explore", "Welcome back"];
  } else {
    pool = ["Welcome back, night owl", "Late-night inspiration", "Quiet hours, big ideas"];
  }

  const festivePool = [...(festival?.greetings ?? [])];
  if (festival) {
    if ((m === 12 && d === 31) || (m === 1 && d <= 3)) {
      festivePool.push("Happy New Year");
    }
    if (m === 1 && d === 26) festivePool.push("Happy Republic Day");
    if (m === 8 && d === 15) festivePool.push("Happy Independence Day");
  }

  const combined = [...festivePool, ...festivePool, ...pool];
  const choices = combined.filter((g) => g !== exclude);
  return choices[Math.floor(Math.random() * choices.length)] || "Good evening";
}

function computeHexPx(): number {
  return window.innerWidth >= 1024
    ? 212
    : Math.min(196, (window.innerWidth - 30) / 1.75);
}

const Chat = () => {
  const navigate = useNavigate();
  const { user, isAdmin, signOut } = useAuth();
  const [params, setParams] = useSearchParams();
  const festivalOverride = params.get("festival");
  const activeFestival = detectActiveFestival(new Date(), festivalOverride);

  const storageScope = user?.id || "guest";

  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );
  useEffect(() => {
    const obs = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => obs.disconnect();
  }, []);

  const [userPrefs, setUserPrefs] = useState<Partial<HivePrefs>>(() =>
    readStoredPrefs(storageScope)
  );
  const [menuOpen, setMenuOpen] = useState(() => window.innerWidth >= 1024);
  const [expandedHex, setExpandedHex] = useState<ExpandedHexMode>(null);
  const [settingsTab, setSettingsTab] = useState<SettingsTabId>("account");

  // Exact pixel lattice geometry so all 4 hexagons align 0.00px with the background hex grid
  const [hexPx, setHexPx] = useState(() => computeHexPx());
  useEffect(() => {
    const onResize = () => setHexPx(computeHexPx());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const hexH = hexPx * 0.8660254;
  const hexTileW = hexPx * 1.5;
  const gridOriginX = 15;
  const gridOriginY = 16;

  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<string[]>([]);
  const [webSearch, setWebSearch] = useState(true);
  const [model, setModel] = useState(MODELS[0].name);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  // Voice Dictation (Mic chime + 30s silence auto-cutoff)
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const speechPrefixRef = useRef("");
  const latestTextRef = useRef("");
  const silenceTimerRef = useRef<number | null>(null);
  const lastSpeechAtRef = useRef<number>(0);
  const shouldKeepListeningRef = useRef(false);

  // Saved conversation threads & active thread state
  const [chatThreads, setChatThreads] = useState<ThreadMap>({});
  const [activeChatTitle, setActiveChatTitle] = useState<string | null>(null);
  const activeChatTitleRef = useRef<string | null>(null);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [isReplying, setIsReplying] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const [greetingBase, setGreetingBase] = useState(() =>
    pickGreeting(activeFestival, undefined, Boolean(festivalOverride))
  );

  const [pinned, setPinned] = useState<string[]>([]);
  const [recentChats, setRecentChats] = useState<string[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");
  const pinnedSet = useMemo(() => new Set(pinned), [pinned]);

  const [languageModalOpen, setLanguageModalOpen] = useState(false);
  const [languageInput, setLanguageInput] = useState("");
  const [activeLanguage, setActiveLanguage] = useState(() => getSavedUserLanguage());
  const [translating, setTranslating] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const searching = params.get("view") === "search";
  const onAccount = params.get("view") === "account";
  const onProjects = params.get("view") === "projects";
  const query = params.get("q") ?? "";

  const planLabel = isAdmin ? "Pro plan" : "Free plan";

  useEffect(() => {
    activeChatTitleRef.current = activeChatTitle;
  }, [activeChatTitle]);

  // Helper to persist a conversation thread by title
  const saveThread = (title: string, nextTurns: ChatTurn[]) => {
    setChatThreads((prev) => {
      const next = { ...prev, [title]: nextTurns };
      saveUserThreads(`hive_threads_${storageScope}`, next);
      return next;
    });
  };

  // Sync per-user preferences live
  useEffect(() => {
    setUserPrefs(readStoredPrefs(storageScope));
  }, [storageScope]);

  useEffect(() => {
    const onPrefsChange = (e: Event) => {
      const detail = (e as CustomEvent<HivePrefs>).detail;
      if (detail) setUserPrefs(detail);
      else setUserPrefs(readStoredPrefs(storageScope));
    };
    window.addEventListener("hive-prefs-change", onPrefsChange);
    return () => window.removeEventListener("hive-prefs-change", onPrefsChange);
  }, [storageScope]);

  // Active Break Reminder timer (user-adjustable in Settings → Wellbeing)
  useEffect(() => {
    if (!userPrefs.breakReminderEnabled) return;
    const rawNum = parseInt(userPrefs.breakInterval || "45", 10);
    if (Number.isNaN(rawNum) || rawNum <= 0) return;
    const ms =
      userPrefs.breakUnit === "hours" ? rawNum * 60 * 60 * 1000 : rawNum * 60 * 1000;
    const timer = window.setInterval(() => {
      if (!isWithinQuietHours(userPrefs)) {
        toast.info(
          `Time for a quick break! You've been focusing with Hive for ${rawNum} ${
            userPrefs.breakUnit || "min"
          }.`
        );
      }
    }, ms);
    return () => window.clearInterval(timer);
  }, [
    userPrefs.breakReminderEnabled,
    userPrefs.breakInterval,
    userPrefs.breakUnit,
    userPrefs.quietDays,
    userPrefs.quietStart,
    userPrefs.quietEnd,
  ]);

  const clearSilenceTimer = () => {
    if (silenceTimerRef.current !== null) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  const stopVoiceInput = (reason?: "silence" | "manual") => {
    shouldKeepListeningRef.current = false;
    clearSilenceTimer();
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setListening(false);
    if (reason) playMicChime("off");
    if (reason === "silence") {
      toast("Mic turned off automatically after 30 seconds of silence.");
    }
  };

  const resetSilenceTimer = () => {
    lastSpeechAtRef.current = Date.now();
    clearSilenceTimer();
    silenceTimerRef.current = window.setTimeout(() => {
      if (shouldKeepListeningRef.current) {
        stopVoiceInput("silence");
      }
    }, SILENCE_CUTOFF_MS);
  };

  useEffect(() => {
    return () => {
      shouldKeepListeningRef.current = false;
      clearSilenceTimer();
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const setView = (view: View) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("q");
      if (view) next.set("view", view);
      else next.delete("view");
      return next;
    });

  const openSettingsTab = (tab: SettingsTabId = "account") => {
    setSettingsTab(tab);
    setView("account");
    closeOnPhone();
  };

  useEffect(() => {
    setGreetingBase(
      pickGreeting(activeFestival, undefined, Boolean(festivalOverride))
    );
  }, [festivalOverride]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns, isReplying]);

  // Load user's saved pinned items, recent chats, projects, and conversation threads
  useEffect(() => {
    if (!user?.id) {
      setPinned([]);
      setRecentChats([]);
      setProjects([]);
      setChatThreads({});
      setActiveChatTitle(null);
      setTurns([]);
      return;
    }
    setPinned(loadUserList(`hive_pinned_${user.id}`));
    setRecentChats(loadUserList(`hive_recent_${user.id}`));
    setProjects(loadUserProjects(`hive_projects_${user.id}`));
    setChatThreads(loadUserThreads(`hive_threads_${user.id}`));
  }, [user?.id]);

  useEffect(() => {
    const meta = (user?.user_metadata ?? {}) as Record<string, unknown>;
    const metaPalette = meta.theme_palette as PaletteId | undefined;
    const metaMode = meta.theme_mode as ThemeMode | undefined;
    if (metaPalette || metaMode) {
      applyUserTheme(metaPalette || "default", metaMode || "light", true);
    }
    setUserPrefs((prev) => ({
      ...prev,
      lightBgColor:
        typeof meta.light_bg_color === "string" && meta.light_bg_color
          ? (meta.light_bg_color as string)
          : prev.lightBgColor,
      darkBgColor:
        typeof meta.dark_bg_color === "string" && meta.dark_bg_color
          ? (meta.dark_bg_color as string)
          : prev.darkBgColor,
    }));
    if (typeof meta.language_code === "string") {
      const found = resolveLanguage(meta.language_code);
      if (found && found.code !== activeLanguage.code) {
        setActiveLanguage(found);
        void applyUserLanguage(found, true);
      }
    }
  }, [user]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && expandedHex) {
        setExpandedHex(null);
        return;
      }
      if (!(e.ctrlKey || e.metaKey)) return;
      if (e.key.toLowerCase() === "u") {
        e.preventDefault();
        fileRef.current?.click();
      } else if (e.key === ",") {
        e.preventDefault();
        setSettingsTab("account");
        setView("account");
      } else if (e.key === "/") {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expandedHex]);

  const meta = (user?.user_metadata ?? {}) as Record<string, unknown>;
  const displayName =
    (meta.nickname as string) ||
    (meta.full_name as string) ||
    (meta.name as string) ||
    user?.email?.split("@")[0] ||
    "";
  const avatarUrl = (meta.avatar_url as string) || "";
  const greetByName = meta.greet_by_name !== false;
  const initials = displayName.slice(0, 2).toUpperCase();

  const toggleVoiceInput = () => {
    if (listening) {
      stopVoiceInput("manual");
      return;
    }

    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      toast.error("Voice input is not supported in this browser. Try Chrome or Edge.");
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = toSpeechLocale(userPrefs.dictationLanguage, activeLanguage.code);

      speechPrefixRef.current = message.trim() ? `${message.trim()} ` : "";
      latestTextRef.current = message;
      shouldKeepListeningRef.current = true;

      recognition.onstart = () => {
        setListening(true);
        resetSilenceTimer();
      };

      recognition.onspeechstart = () => {
        resetSilenceTimer();
      };

      recognition.onresult = (event: any) => {
        resetSilenceTimer();
        let transcript = "";
        for (let i = 0; i < event.results.length; i += 1) {
          transcript += event.results[i][0].transcript;
        }
        const combined = `${speechPrefixRef.current}${transcript.trim()}`;
        latestTextRef.current = combined;
        setMessage(combined);
      };

      recognition.onerror = (event: any) => {
        if (event.error === "no-speech") {
          return;
        }
        shouldKeepListeningRef.current = false;
        clearSilenceTimer();
        setListening(false);
        if (event.error === "not-allowed") {
          toast.error("Microphone permission denied. Allow mic access in your browser.");
        } else if (event.error !== "aborted") {
          toast.error(`Voice input error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        const elapsedSilence = Date.now() - lastSpeechAtRef.current;
        if (shouldKeepListeningRef.current && elapsedSilence < SILENCE_CUTOFF_MS - 300) {
          speechPrefixRef.current = latestTextRef.current.trim()
            ? `${latestTextRef.current.trim()} `
            : "";
          try {
            recognition.start();
            return;
          } catch {
            // fall through to clean stop
          }
        }
        shouldKeepListeningRef.current = false;
        clearSilenceTimer();
        setListening(false);
      };

      recognitionRef.current = recognition;
      playMicChime("on");
      recognition.start();
      toast("Listening… (auto-stops after 30s of silence)");
    } catch {
      shouldKeepListeningRef.current = false;
      clearSilenceTimer();
      setListening(false);
      toast.error("Could not start microphone listening.");
    }
  };

  const togglePin = (item: string) => {
    setPinned((prev) => {
      const exists = prev.includes(item);
      const next = exists ? prev.filter((x) => x !== item) : [item, ...prev];
      if (user?.id) saveUserList(`hive_pinned_${storageScope}`, next);
      toast(exists ? "Removed from Pinned" : "Pinned to sidebar");
      return next;
    });
  };

  const addPinnedItem = (item: string) => {
    setPinned((prev) => {
      if (prev.includes(item)) return prev;
      const next = [item, ...prev];
      if (user?.id) saveUserList(`hive_pinned_${storageScope}`, next);
      toast.success(`Pinned "${item}"`);
      return next;
    });
  };

  const deleteRecentChat = (item: string) => {
    setRecentChats((prev) => {
      const next = prev.filter((x) => x !== item);
      if (user?.id) saveUserList(`hive_recent_${storageScope}`, next);
      return next;
    });
    if (!pinnedSet.has(item)) {
      setChatThreads((prev) => {
        if (!(item in prev)) return prev;
        const copy = { ...prev };
        delete copy[item];
        saveUserThreads(`hive_threads_${storageScope}`, copy);
        return copy;
      });
    }
    if (activeChatTitle === item) {
      setActiveChatTitle(null);
      setTurns([]);
    }
  };

  const handleCreateProject = (e: FormEvent) => {
    e.preventDefault();
    const name = newProjectName.trim();
    if (!name) return;
    if (projects.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
      toast.error("A project with that name already exists.");
      return;
    }
    const created: ProjectItem = {
      id: crypto.randomUUID(),
      name,
      description: newProjectDesc.trim(),
      createdAt: new Date().toISOString(),
    };
    setProjects((prev) => {
      const next = [created, ...prev];
      if (user?.id) saveUserProjects(`hive_projects_${storageScope}`, next);
      return next;
    });
    setNewProjectName("");
    setNewProjectDesc("");
    toast.success(`Project "${name}" created!`);
  };

  const handleDeleteProject = (id: string, name: string) => {
    setProjects((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (user?.id) saveUserProjects(`hive_projects_${storageScope}`, next);
      return next;
    });
    toast(`Deleted project "${name}"`);
  };

  const handleApplyLanguage = async (rawText: string) => {
    const matched = resolveLanguage(rawText);
    if (!matched) {
      toast.error(
        `Couldn't recognize "${rawText}". Try e.g. French, Español, Hindi, Arabic, Japanese.`
      );
      return;
    }
    setTranslating(true);
    try {
      setActiveLanguage(matched);
      await applyUserLanguage(matched, true);
      if (user) {
        await supabase.auth.updateUser({
          data: { language_code: matched.code, language: matched.name },
        });
      }
      setLanguageModalOpen(false);
      setLanguageInput("");
      toast.success(`Website language changed to ${matched.name} (${matched.nativeName})`);
    } finally {
      setTranslating(false);
    }
  };

  const setQuery = (q: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (q) next.set("q", q);
        else next.delete("q");
        return next;
      },
      { replace: true }
    );

  const matches = (name: string) => name.toLowerCase().includes(query.trim().toLowerCase());
  const allProjectNames = useMemo(
    () => Array.from(new Set([...projects.map((p) => p.name), ...pinned])),
    [projects, pinned]
  );
  const foundProjects = allProjectNames.filter(matches);
  const foundChats = recentChats.filter(matches);

  const closeOnPhone = () => {
    if (window.innerWidth < 1024) setMenuOpen(false);
  };

  /** Start a fresh chat or prefill composer with a starter/project prompt */
  const fill = (text: string) => {
    if (!text) {
      setActiveChatTitle(null);
      setTurns([]);
      setGreetingBase((prev) => pickGreeting(activeFestival, prev));
    }
    setMessage(text);
    setExpandedHex(null);
    closeOnPhone();
    if (searching || onAccount || onProjects) setView(null);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  /** Open an existing Pinned or Recent chat thread (loads local history or fetches from Supabase) */
  const openChat = async (title: string) => {
    setExpandedHex(null);
    closeOnPhone();
    if (searching || onAccount || onProjects) setView(null);
    setMessage("");

    // 1. Instant open from locally saved conversation threads
    const savedLocal = chatThreads[title];
    if (savedLocal && savedLocal.length > 0) {
      setActiveChatTitle(title);
      setTurns(savedLocal);
      requestAnimationFrame(() => inputRef.current?.focus());
      return;
    }

    // 2. Fallback for older chats stored in Supabase `hive_interactions`
    if (user?.id) {
      setLoadingChat(true);
      setActiveChatTitle(title);
      setTurns([]);
      try {
        const cleanPrefix = title.replace(/…$/, "").trim();
        const { data } = await (supabase as any)
          .from("hive_interactions")
          .select("*")
          .eq("user_id", user.id)
          .ilike("question", `${cleanPrefix}%`)
          .order("created_at", { ascending: true })
          .limit(6);

        if (Array.isArray(data) && data.length > 0) {
          const reconstructed: ChatTurn[] = [];
          for (const row of data) {
            reconstructed.push({
              id: `${row.id}-user`,
              role: "user",
              content: String(row.question || title),
              createdAt: row.created_at || new Date().toISOString(),
            });
            reconstructed.push({
              id: `${row.id}-assistant`,
              interactionId: row.id,
              role: "assistant",
              content: String(row.corrected_answer || row.answer || ""),
              sources: Array.isArray(row.sources) ? (row.sources as CitedSource[]) : [],
              engineUsed: row.engine_used || undefined,
              rating: row.rating === 1 || row.rating === -1 ? row.rating : null,
              correctedAnswer: row.corrected_answer || undefined,
              createdAt: row.created_at || new Date().toISOString(),
            });
          }
          setTurns(reconstructed);
          saveThread(title, reconstructed);
          return;
        }
      } catch {
        // non-fatal; fall through to ready state
      } finally {
        setLoadingChat(false);
      }
    }

    // 3. If it's a pinned project or brand-new pinned topic with no messages yet
    setActiveChatTitle(title);
    setTurns([]);
    const isProject = projects.some((p) => p.name === title);
    if (isProject) {
      setMessage(`[Project: ${title}] `);
    }
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (listening) {
      stopVoiceInput("manual");
    }
    const trimmed = message.trim();
    if (!trimmed || isReplying) return;

    const targetTitle =
      activeChatTitle || (trimmed.length > 48 ? `${trimmed.slice(0, 48)}…` : trimmed);

    if (!activeChatTitle) {
      setActiveChatTitle(targetTitle);
      activeChatTitleRef.current = targetTitle;
    }

    const userTurn: ChatTurn = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    const withUserTurn = [...turns, userTurn];
    setTurns(withUserTurn);
    saveThread(targetTitle, withUserTurn);
    setMessage("");
    setIsReplying(true);

    setRecentChats((prev) => {
      const next = [targetTitle, ...prev.filter((item) => item !== targetTitle)].slice(0, 50);
      if (user?.id) saveUserList(`hive_recent_${user.id}`, next);
      return next;
    });

    try {
      const res = await askHive({
        question: trimmed,
        modelName: model,
        webSearch,
        userId: user?.id,
      });
      const assistantTurn: ChatTurn = {
        id: crypto.randomUUID(),
        interactionId: res.interactionId,
        role: "assistant",
        content: res.answer,
        sources: res.sources,
        engineUsed: res.engineUsed,
        createdAt: new Date().toISOString(),
      };
      const withAssistantTurn = [...withUserTurn, assistantTurn];
      saveThread(targetTitle, withAssistantTurn);
      if (activeChatTitleRef.current === targetTitle) {
        setTurns(withAssistantTurn);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Hive failed to answer.");
    } finally {
      setIsReplying(false);
    }
  };

  // Resolve exact parent hexagon colors from active palette
  const swarmBg =
    expandedHex === "pinned" ? "hsl(var(--hive-umber))" : "hsl(var(--hive-cocoa))";
  const swarmFg = "hsl(var(--hive-cream))";
  const swarmAccent = "hsl(var(--accent))";
  const swarmAccentFg = "hsl(var(--accent-foreground))";

  // Unified Common Background for BOTH Chat Page & Left Sidebar
  const activeBgColor = isDark
    ? userPrefs.darkBgColor || DEFAULT_DARK_BG
    : userPrefs.lightBgColor || DEFAULT_LIGHT_BG;

  const activeBgDark = isHexColorDark(activeBgColor);

  const composerBox = (
    <motion.form
      layout
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
      onSubmit={send}
      className="relative w-full rounded-2xl border border-hive-tan bg-card p-4 text-left text-card-foreground shadow-sm transition-shadow focus-within:shadow-md"
    >
      <FestivalInputAccent festival={activeFestival} />
      <FestivalSideFriend festival={activeFestival} />

      <textarea
        ref={inputRef}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) void send(e);
        }}
        rows={turns.length === 0 ? 2 : 1}
        aria-label="Message"
        placeholder={listening ? "Listening… speak now" : "Ask Hive anything…"}
        className="w-full resize-none bg-transparent text-base placeholder:text-muted-foreground focus:outline-none"
      />
      <input
        ref={fileRef}
        type="file"
        multiple
        aria-label="Upload files"
        className="hidden"
        onChange={(e) => {
          const names = Array.from(e.target.files ?? []).map((f) => f.name);
          setFiles((prev) => [...prev, ...names.filter((n) => !prev.includes(n))]);
          e.target.value = "";
        }}
      />
      {files.length > 0 && (
        <ul className="mt-1 flex flex-wrap gap-2">
          {files.map((name) => (
            <li
              key={name}
              className="inline-flex max-w-[220px] items-center gap-1.5 rounded-full bg-hive-pale py-1 pl-3 pr-1.5 text-xs font-medium text-foreground"
            >
              <Paperclip size={12} className="shrink-0" />
              <span className="truncate">{name}</span>
              <button
                type="button"
                aria-label={`Remove ${name}`}
                onClick={() => setFiles((prev) => prev.filter((n) => n !== name))}
                className="rounded-full p-0.5 transition-colors hover:bg-background"
              >
                <X size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-2 flex items-center justify-between">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-secondary data-[state=open]:bg-secondary"
            >
              <Paperclip size={14} />
              Attach
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="top"
            align="start"
            sideOffset={8}
            className={cn(menuBox, "w-60")}
          >
            <DropdownMenuItem className={menuItem} onSelect={() => fileRef.current?.click()}>
              <Upload size={16} />
              Upload
              <span className="ml-auto text-xs text-muted-foreground">Ctrl+U</span>
            </DropdownMenuItem>
            <DropdownMenuItem className={menuItem} onSelect={notReady}>
              <AtSign size={16} />
              Add files
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className={menuSub}>
                <Layers size={16} />
                Add to project
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className={cn(menuBox, "w-48")}>
                {projects.length === 0 ? (
                  <DropdownMenuItem className={menuItem} onSelect={() => setView("projects")}>
                    <Plus size={15} />
                    Create a project
                  </DropdownMenuItem>
                ) : (
                  projects.map((proj) => (
                    <DropdownMenuItem
                      key={proj.id}
                      className={menuItem}
                      onSelect={() => fill(`[Project: ${proj.name}] `)}
                    >
                      <Folder size={16} />
                      <span className="truncate">{proj.name}</span>
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuItem className={menuItem} onSelect={notReady}>
              <Github size={16} />
              Add from GitHub
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className={menuSub}>
                <Palette size={16} />
                Design system
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className={cn(menuBox, "w-48")}>
                <DropdownMenuItem disabled className={menuItem}>
                  None added yet
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className={menuSub}>
                <Plug size={16} />
                Plugins
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className={cn(menuBox, "w-48")}>
                <DropdownMenuItem disabled className={menuItem}>
                  None added yet
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuCheckboxItem
              checked={webSearch}
              onCheckedChange={setWebSearch}
              onSelect={(e) => e.preventDefault()}
              className={cn(
                menuItem,
                "[&>span:first-child]:left-auto [&>span:first-child]:right-3 [&>span:first-child]:text-accent-strong"
              )}
            >
              <Globe size={16} />
              Web search
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex items-center gap-2 sm:gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={`Model: ${model}`}
                className="group inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors hover:bg-secondary data-[state=open]:bg-secondary"
              >
                {model}
                <ChevronDown
                  size={14}
                  className="transition-transform group-data-[state=open]:rotate-180"
                />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side="top"
              align="end"
              sideOffset={8}
              className={cn(menuBox, "w-64")}
            >
              {MODELS.map(({ name, note, proOnly }) => {
                const locked = proOnly && !isAdmin;
                return (
                  <DropdownMenuItem
                    key={name}
                    className={cn(menuItem, locked && "opacity-70")}
                    onSelect={() => {
                      if (locked) {
                        toast.info("Hive Everest is a Pro model — paid plans are locked for new accounts.");
                        return;
                      }
                      setModel(name);
                    }}
                  >
                    <span className="flex flex-col">
                      <span className="flex items-center gap-1.5 font-medium">
                        {name}
                        {locked && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground">
                            <Lock size={9} /> Pro
                          </span>
                        )}
                      </span>
                      <span className="text-xs text-muted-foreground">{note}</span>
                    </span>
                    {model === name && !locked && (
                      <Check size={16} className="ml-auto shrink-0 text-accent-strong" />
                    )}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Voice Input Mic Button — Charcoal (#2B2D30) + White icon on hover */}
                   {/* Voice Input Mic Button — Charcoal + White on hover; steady Red clicker when active */}
          <button
            type="button"
            onClick={toggleVoiceInput}
            aria-label={listening ? "Stop voice input" : "Speak a question"}
            title={listening ? "Click to stop listening" : "Speak to ask Hive"}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              listening
                ? "border-red-600 bg-red-600 text-white shadow-sm hover:border-red-700 hover:bg-red-700"
                : "border-border bg-background/60 text-muted-foreground hover:border-[#2B2D30] hover:bg-[#2B2D30] hover:text-white"
            )}
          >
            {listening ? <Square size={13} className="fill-current" /> : <Mic size={17} />}
          </button>

          <button
            type="submit"
            aria-label="Send"
            disabled={!message.trim() || isReplying}
            style={{ clipPath: HEX_CLIP_POINTY }}
            className="flex h-11 w-[38px] items-center justify-center bg-accent text-accent-foreground transition-all hover:bg-hive-amber focus-visible:outline-none disabled:opacity-50"
          >
            {isReplying ? (
              <span className="flex items-center gap-0.5">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    animate={{ scale: [0.6, 1.2, 0.6], opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                    className="h-1.5 w-1.5 rounded-full bg-current"
                  />
                ))}
              </span>
            ) : (
              <ArrowUp size={18} />
            )}
          </button>
        </div>
      </div>
    </motion.form>
  );

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      {menuOpen && (
        <button
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-primary/40 lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        aria-label="Workspace"
        className={cn(
          "hex-menu z-40 flex h-full w-[calc(var(--hex)*1.75_+_30px)] shrink-0 flex-col border-r border-black/15 bg-background transition-[margin,transform] duration-300 dark:border-white/15",
          "fixed lg:static",
          menuOpen
            ? "translate-x-0 lg:ml-0"
            : "-translate-x-full lg:translate-x-0 lg:-ml-[calc(var(--hex)*1.75_+_30px)]"
        )}
      >
        {/* Left Sidebar Header — matches the active chat/sidebar background */}
        <div
          style={{
            backgroundColor: activeBgColor,
            color: activeBgDark ? "#F1F3F5" : "#1A141A",
          }}
          className="z-20 flex h-16 shrink-0 items-center justify-between border-b border-current/10 px-4 transition-colors duration-300"
        >
          <Link to="/" aria-label="Hive home" className="flex items-center gap-2.5">
            <span
              style={{ clipPath: HEX_CLIP_POINTY }}
              className="flex h-11 w-[38px] items-center justify-center bg-accent text-accent-foreground shadow-sm"
            >
              <BeeMark className="h-7 w-7" />
            </span>
            <span className="text-2xl font-semibold">Hive</span>
          </Link>
          <button
            aria-label="Hide menu"
            onClick={() => setMenuOpen(false)}
            className="rounded-lg p-2 text-current transition-colors hover:bg-black/10 dark:hover:bg-white/10"
          >
            <PanelLeft size={18} />
          </button>
        </div>

        {/* Full-Size Hexagonal Grid Background — matches active Light or Dark theme background */}
        <div
          style={{ backgroundColor: activeBgColor }}
          className="relative flex min-h-0 flex-1 flex-col overflow-hidden transition-colors duration-300"
        >
          <nav className="relative flex-1 overflow-y-auto [scrollbar-width:none]">
            <div
              style={{
                paddingLeft: gridOriginX,
                paddingRight: gridOriginX,
                paddingTop: gridOriginY,
                paddingBottom: 24,
              }}
              className="relative flex min-h-full w-full flex-col items-start"
            >
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <pattern
                    id="hive-sidebar-hex-grid"
                    x={gridOriginX}
                    y={gridOriginY}
                    width={hexTileW}
                    height={hexH}
                    patternUnits="userSpaceOnUse"
                  >
                    <polygon
                      points={`${hexPx * 0.25},0 ${hexPx * 0.75},0 ${hexPx},${hexH * 0.5} ${hexPx * 0.75},${hexH} ${hexPx * 0.25},${hexH} 0,${hexH * 0.5}`}
                      fill="none"
                      stroke={activeBgDark ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.22)"}
                      strokeWidth="1.5"
                    />
                    <line
                      x1={hexPx}
                      y1={hexH * 0.5}
                      x2={hexTileW}
                      y2={hexH * 0.5}
                      stroke={activeBgDark ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.22)"}
                      strokeWidth="1.5"
                    />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#hive-sidebar-hex-grid)" />
              </svg>

              {/* Hex 1 — New chat / Search / Projects */}
              <HexCell
                wrapperStyle={{ width: hexPx, height: hexH }}
                className="gap-1 bg-hive-brown text-hive-cream"
              >
                <button
                  onClick={() => fill("")}
                  className="mb-1 flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
                >
                  <Plus size={16} />
                  New chat
                </button>
                <button
                  onClick={() => {
                    setExpandedHex(null);
                    setView("search");
                    closeOnPhone();
                  }}
                  aria-current={searching ? "page" : undefined}
                  className={cn(sideItem, searching && "bg-white/15 opacity-100")}
                >
                  <Search size={15} />
                  Search
                </button>
                <button
                  onClick={() => {
                    setExpandedHex(null);
                    setView("projects");
                    closeOnPhone();
                  }}
                  aria-current={onProjects ? "page" : undefined}
                  className={cn(sideItem, onProjects && "bg-white/15 opacity-100")}
                >
                  <Folder size={15} />
                  Projects
                </button>
              </HexCell>

              {/* Hex 2 — Pinned */}
              <HexCell
                onClick={() => setExpandedHex("pinned")}
                title="Click to expand all pinned items"
                wrapperStyle={{
                  width: hexPx,
                  height: hexH,
                  marginLeft: hexPx * 0.75,
                  marginTop: -hexH * 0.5,
                }}
                className="gap-0.5 bg-hive-umber px-4 text-hive-cream"
              >
                <p className={sideLabel}>Pinned</p>
                {pinned.length === 0 ? (
                  <p className="px-4 text-center text-xs opacity-75">
                    No pinned items yet
                  </p>
                ) : (
                  <>
                    {pinned.slice(0, 3).map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void openChat(name);
                        }}
                        className={cn(
                          sideItem,
                          "py-1",
                          activeChatTitle === name && "bg-white/20 opacity-100"
                        )}
                      >
                        <Folder size={14} className="shrink-0" />
                        <span className="truncate">{name}</span>
                      </button>
                    ))}
                    {pinned.length > 3 && (
                      <span className="pt-0.5 text-[10px] font-medium opacity-75">
                        +{pinned.length - 3} more
                      </span>
                    )}
                  </>
                )}
              </HexCell>

              {/* Hex 3 — Recent chats */}
              <HexCell
                onClick={() => setExpandedHex("recent")}
                title="Click to expand all recent chats"
                wrapperStyle={{
                  width: hexPx,
                  height: hexH,
                  marginTop: -hexH * 0.5,
                }}
                className="bg-hive-cocoa px-4 text-hive-cream"
              >
                <p className={sideLabel}>Recent chats</p>
                {recentChats.length === 0 ? (
                  <p className="px-3 text-center text-xs opacity-75">
                    No recent chats yet
                  </p>
                ) : (
                  <>
                    {recentChats.slice(0, 3).map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void openChat(name);
                        }}
                        className={cn(
                          sideItem,
                          "py-1",
                          activeChatTitle === name && "bg-white/20 opacity-100"
                        )}
                      >
                        <MessageSquare size={14} className="shrink-0" />
                        <span className="truncate">{name}</span>
                      </button>
                    ))}
                    {recentChats.length > 3 && (
                      <span className="pt-0.5 text-[10px] font-medium opacity-75">
                        +{recentChats.length - 3} more
                      </span>
                    )}
                  </>
                )}
              </HexCell>

              {/* Hex 4 — Account / Profile */}
              <HexCell
                wrapperStyle={{
                  width: hexPx,
                  height: hexH,
                  marginLeft: hexPx * 0.75,
                  marginTop: -hexH * 0.5,
                }}
                className={cn(
                  "bg-hive-pale text-foreground transition-colors",
                  onAccount ? "bg-accent text-accent-foreground" : "hover:opacity-95"
                )}
              >
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label="Open account menu"
                      className="group flex flex-col items-center gap-1 rounded-2xl px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-hive-brown text-xs font-semibold text-hive-cream transition-transform group-hover:scale-110">
                        {avatarUrl ? (
                          <img
                            src={avatarUrl}
                            alt={displayName || "Profile"}
                            className="h-full w-full object-cover"
                          />
                        ) : user && initials ? (
                          initials
                        ) : (
                          <User size={16} />
                        )}
                      </span>
                      <span className="max-w-[130px] truncate text-[13px] font-medium leading-tight">
                        {user && displayName ? displayName : "Personal workspace"}
                      </span>
                      <span className="text-xs opacity-75">{planLabel}</span>
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent
                    side="top"
                    align="start"
                    sideOffset={10}
                    className={cn(menuBox, "w-64")}
                  >
                    <DropdownMenuLabel className="truncate px-3 py-2 text-xs font-medium text-muted-foreground">
                      {user?.email || "Not signed in"}
                    </DropdownMenuLabel>

                    <DropdownMenuItem
                      className={menuItem}
                      onSelect={() => openSettingsTab("account")}
                    >
                      <Settings size={16} />
                      Settings
                      <span className="ml-auto text-xs text-muted-foreground">Ctrl+,</span>
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      className={menuItem}
                      onSelect={() => {
                        setLanguageInput("");
                        setLanguageModalOpen(true);
                      }}
                    >
                      <Globe size={16} />
                      Language
                      <span className="ml-auto text-xs text-muted-foreground">
                        {activeLanguage.name}
                      </span>
                    </DropdownMenuItem>

                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger className={menuSub}>
                        <CircleHelp size={16} />
                        Help
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent className={cn(menuBox, "w-56")}>
                        <DropdownMenuItem className={menuItem} onSelect={() => navigate("/contact")}>
                          Get help
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className={menuItem}
                          onSelect={() => setShortcutsOpen(true)}
                        >
                          Keyboard shortcuts
                          <span className="ml-auto text-xs text-muted-foreground">Ctrl+/</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-border" />
                        <DropdownMenuItem className={menuItem} onSelect={() => navigate("/about")}>
                          About Hive
                          <ExternalLink size={14} className="ml-auto text-muted-foreground" />
                        </DropdownMenuItem>
                        <DropdownMenuItem className={menuItem} onSelect={() => navigate("/blog")}>
                          Hive Academy
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-border" />
                        <DropdownMenuItem
                          className={menuItem}
                          onSelect={() => openSettingsTab("privacy")}
                        >
                          Your privacy choices
                        </DropdownMenuItem>
                        <DropdownMenuSub>
                          <DropdownMenuSubTrigger className={menuSub}>Legal</DropdownMenuSubTrigger>
                          <DropdownMenuSubContent className={cn(menuBox, "w-44")}>
                            <DropdownMenuItem className={menuItem} onSelect={() => navigate("/about")}>
                              Terms of Service
                            </DropdownMenuItem>
                            <DropdownMenuItem className={menuItem} onSelect={() => navigate("/about")}>
                              Privacy Policy
                            </DropdownMenuItem>
                          </DropdownMenuSubContent>
                        </DropdownMenuSub>
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>

                    <DropdownMenuSeparator className="bg-border" />

                    <DropdownMenuItem
                      className={menuItem}
                      onSelect={() => openSettingsTab("billing")}
                    >
                      <ArrowUpCircle size={16} />
                      {isAdmin ? "Pro plan · Owner" : "Upgrade plan"}
                      {!isAdmin && <Lock size={13} className="ml-auto text-muted-foreground" />}
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      className={menuItem}
                      onSelect={() => openSettingsTab("desktop")}
                    >
                      <MonitorSmartphone size={16} />
                      Get apps and extensions
                    </DropdownMenuItem>

                    <DropdownMenuSeparator className="bg-border" />

                    {user ? (
                      <DropdownMenuItem
                        className={menuItem}
                        onSelect={async () => {
                          await signOut();
                          toast("You’re signed out.");
                        }}
                      >
                        <LogOut size={16} />
                        Log out
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem
                        className={menuItem}
                        onSelect={() => navigate("/admin/login")}
                      >
                        <LogIn size={16} />
                        Sign in
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </HexCell>
            </div>
          </nav>

          {/* Swarming Mini-Hexagon Full Sidebar Expansion for Pinned & Recent Chats */}
          <HexSwarmPanel
            mode={expandedHex}
            bgColor={swarmBg}
            fgColor={swarmFg}
            accentColor={swarmAccent}
            accentFg={swarmAccentFg}
            items={expandedHex === "pinned" ? pinned : recentChats}
            pinnedSet={pinnedSet}
            onClose={() => setExpandedHex(null)}
            onSelectChat={(title) => void openChat(title)}
            onTogglePin={togglePin}
            onAddPinned={addPinnedItem}
            onDeleteRecent={deleteRecentChat}
          />
        </div>
      </aside>

      {/* Main Chat Canvas — shares the exact same Light or Dark background color as the Sidebar */}
      <main
        id="main-content"
        style={{
          backgroundColor: activeBgColor,
          color: activeBgDark ? "#F1F3F5" : "#1A141A",
        }}
        className="relative flex min-w-0 flex-1 flex-col transition-colors duration-300"
      >
        {/* Page-Matched Top Header */}
        <header className="z-20 flex h-16 shrink-0 items-center justify-between border-b border-current/10 bg-transparent px-4 text-current transition-colors duration-300 md:px-6">
          <div className="flex min-w-0 items-center gap-2 text-sm">
            {!menuOpen && (
              <button
                aria-label="Show menu"
                onClick={() => setMenuOpen(true)}
                className="-ml-2 rounded-lg p-2 text-current transition-colors hover:bg-black/10 dark:hover:bg-white/10"
              >
                <PanelLeft size={18} />
              </button>
            )}
            <span className="shrink-0 opacity-65">Workspace</span>
            <span className="shrink-0 opacity-65">/</span>
            <span className="truncate font-semibold">
              {searching
                ? "Search"
                : onProjects
                  ? "Projects"
                  : activeChatTitle || "New chat"}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => openSettingsTab("billing")}
              className="rounded-full border border-current/20 bg-card/85 px-3 py-1 text-xs font-medium text-card-foreground shadow-sm transition-all hover:bg-card"
            >
              {planLabel}
            </button>
            <button
              type="button"
              onClick={() => (onAccount ? setView(null) : openSettingsTab("account"))}
              aria-label="Settings"
              className="rounded-full p-1.5 text-current transition-colors hover:bg-black/10 dark:hover:bg-white/10"
              title="Settings (Ctrl+,)"
            >
              <Settings size={18} />
            </button>
            <Link
              to="/contact"
              aria-label="Help"
              className="rounded-full p-1 text-current transition-colors hover:bg-black/10 dark:hover:bg-white/10"
            >
              <CircleHelp size={18} />
            </Link>
          </div>
        </header>

        {/* Seasonal Corner Art, Sparkles & Particles */}
        {!searching && !onProjects && <FestivalBackdrop festival={activeFestival} />}

        {searching ? (
          <motion.section
            aria-label="Search"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="shrink-0 border-b border-current/10 px-4 py-4 md:px-6">
              <div className="mx-auto flex w-full max-w-[760px] items-center gap-3">
                <label className="flex flex-1 items-center gap-3 rounded-full border border-hive-tan bg-card px-4 py-2.5 text-card-foreground shadow-sm transition-shadow focus-within:shadow-md">
                  <Search size={18} className="shrink-0 text-muted-foreground" />
                  <input
                    type="search"
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label="Search chats and projects"
                    placeholder="Search chats and projects…"
                    className="w-full bg-transparent text-base placeholder:text-muted-foreground focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                  />
                  {query && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setQuery("")}
                      className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    >
                      <X size={16} />
                    </button>
                  )}
                </label>
                <button
                  type="button"
                  onClick={() => setView(null)}
                  className="rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-black/10"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-6 md:px-6">
              <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6">
                {foundProjects.length + foundChats.length === 0 ? (
                  <p role="status" className="py-16 text-center opacity-75">
                    {query.trim()
                      ? `Nothing matches “${query.trim()}”.`
                      : "No chats or projects yet."}
                  </p>
                ) : (
                  [
                    {
                      title: "Projects",
                      items: foundProjects,
                      icon: Folder,
                      open: (name: string) => void openChat(name),
                    },
                    {
                      title: "Chats",
                      items: foundChats,
                      icon: MessageSquare,
                      open: (name: string) => void openChat(name),
                    },
                  ]
                    .filter((group) => group.items.length > 0)
                    .map(({ title, items, icon: Icon, open }) => (
                      <div key={title}>
                        <h2 className="mb-2 font-mono text-[11px] uppercase tracking-widest opacity-70">
                          {title}
                        </h2>
                        <ul className="overflow-hidden rounded-2xl border border-hive-tan bg-card text-card-foreground">
                          {items.map((name) => (
                            <li key={name} className="border-b border-border last:border-b-0">
                              <button
                                type="button"
                                onClick={() => open(name)}
                                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium transition-colors hover:bg-secondary"
                              >
                                <Icon size={16} className="shrink-0 text-accent-strong" />
                                <span className="truncate">{name}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))
                )}
              </div>
            </div>
          </motion.section>
        ) : onProjects ? (
          <motion.section
            aria-label="Projects"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="min-h-0 flex-1 overflow-y-auto px-4 py-8 md:px-6"
          >
            <div className="mx-auto flex w-full max-w-[780px] flex-col gap-6 pb-10">
              <div className="flex items-center justify-between border-b border-current/15 pb-4">
                <div>
                  <h1 className="flex items-center gap-2 text-2xl font-semibold">
                    <Folder size={22} className="text-accent-strong" />
                    Projects
                  </h1>
                  <p className="text-sm opacity-75">
                    Organize your topics, research, and work into dedicated Hive projects.
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setView(null)}>
                  Back to chat
                </Button>
              </div>

              <form
                onSubmit={handleCreateProject}
                className="flex flex-col gap-3 rounded-2xl border border-hive-tan bg-card p-5 text-card-foreground shadow-sm"
              >
                <p className="text-sm font-medium text-foreground">Create a new project</p>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <Input
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    placeholder="Project name (e.g. ML Research, Exam Notes)"
                    className="bg-background sm:flex-1"
                  />
                  <Input
                    value={newProjectDesc}
                    onChange={(e) => setNewProjectDesc(e.target.value)}
                    placeholder="Short description (optional)"
                    className="bg-background sm:flex-1"
                  />
                  <Button
                    type="submit"
                    disabled={!newProjectName.trim()}
                    className="shrink-0 gap-1.5 bg-accent text-accent-foreground hover:bg-hive-amber"
                  >
                    <Plus size={15} />
                    Create
                  </Button>
                </div>
              </form>

              {projects.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-hive-tan bg-card/70 px-6 py-16 text-center text-card-foreground">
                  <Folder size={34} className="mb-3 text-muted-foreground/70" />
                  <p className="text-base font-medium text-foreground">No projects yet</p>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    Create your first project above to keep related chats and research organized.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {projects.map((proj) => {
                    const isPinned = pinnedSet.has(proj.name);
                    return (
                      <div
                        key={proj.id}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-hive-tan bg-card p-5 text-card-foreground shadow-sm transition-shadow hover:shadow-md"
                      >
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2">
                              <Folder size={17} className="shrink-0 text-accent-strong" />
                              <h2 className="truncate text-base font-semibold text-foreground">
                                {proj.name}
                              </h2>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() => togglePin(proj.name)}
                                title={isPinned ? "Unpin from sidebar" : "Pin to sidebar"}
                                aria-label={isPinned ? `Unpin ${proj.name}` : `Pin ${proj.name}`}
                                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                              >
                                {isPinned ? <PinOff size={15} /> : <Pin size={15} />}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProject(proj.id, proj.name)}
                                title="Delete project"
                                aria-label={`Delete ${proj.name}`}
                                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </div>
                          {proj.description && (
                            <p className="line-clamp-2 text-xs text-muted-foreground">
                              {proj.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[11px] text-muted-foreground">
                            {new Date(proj.createdAt).toLocaleDateString()}
                          </span>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void openChat(proj.name)}
                            className="gap-1.5"
                          >
                            <MessageSquare size={13} />
                            Open chat
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.section>
        ) : turns.length === 0 && !loadingChat ? (
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="flex w-full max-w-[760px] flex-col items-center text-center"
            >
              <motion.span
                initial={{ scale: 0.6, rotate: -12 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ duration: 0.6, ease: "backOut" }}
                className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-hive-pale text-foreground shadow-sm"
              >
                <BeeMark className="h-12 w-12" />
              </motion.span>
              <h1 className="relative mb-8 text-[34px] font-semibold leading-tight sm:text-[48px]">
                <FestivalGreetingAccent festival={activeFestival} />
                <span key={greetingBase}>{greetingBase}</span>
                {user && greetByName && displayName && (
                  <span data-no-translate="true">, {displayName}</span>
                )}
              </h1>

              {composerBox}

              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {STARTERS.map(({ label, icon: Icon, prompt }, i) => (
                  <motion.button
                    key={label}
                    type="button"
                    onClick={() => fill(prompt)}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.3 + i * 0.1 }}
                    className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium text-card-foreground shadow-sm transition-colors hover:bg-secondary"
                  >
                    <Icon size={15} />
                    {label}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </div>
        ) : (
          <div className="relative z-10 flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-6">
              <div className="mx-auto flex w-full max-w-[760px] flex-col gap-5 text-left">
                {turns.map((turn, idx) => (
                  <ChatMessageCard
                    key={turn.id}
                    turn={turn}
                    questionForTurn={idx > 0 ? turns[idx - 1].content : ""}
                    userId={user?.id}
                    onUpdated={(id, patch) => {
                      setTurns((prev) => {
                        const updated = prev.map((t) =>
                          t.id === id ? { ...t, ...patch } : t
                        );
                        if (activeChatTitle) saveThread(activeChatTitle, updated);
                        return updated;
                      });
                    }}
                  />
                ))}

                {/* Antigravity-style loading animation before answer or saved chat loads */}
                <AnimatePresence>
                  {(isReplying || loadingChat) && <HiveThinkingLoader />}
                </AnimatePresence>

                <div ref={bottomRef} />
              </div>
            </div>

            <div
              style={{
                background: `linear-gradient(to top, ${activeBgColor} 75%, transparent)`,
              }}
              className="shrink-0 px-4 pb-2 pt-4"
            >
              <div className="mx-auto w-full max-w-[760px]">{composerBox}</div>
            </div>
          </div>
        )}

        <p className="relative z-10 shrink-0 px-4 pb-3 pt-1 text-center text-xs opacity-70">
          Hive can make mistakes. Double-check important information.
        </p>
      </main>

      {/* Floating Island Settings Modal */}
      <AnimatePresence>
        {onAccount && (
          <AccountSettingsView
            initialTab={settingsTab}
            onClose={() => setView(null)}
          />
        )}
      </AnimatePresence>

      {/* Keyboard Shortcuts Dialog (Ctrl+/) */}
      <Dialog open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Keyboard size={18} /> Keyboard shortcuts
            </DialogTitle>
            <DialogDescription>Quick shortcuts inside the Hive chat workspace.</DialogDescription>
          </DialogHeader>
          <div className="divide-y divide-border text-sm">
            {[
              ["Open Profile & Settings", "Ctrl + ,"],
              ["Show Keyboard Shortcuts", "Ctrl + /"],
              ["Upload Files", "Ctrl + U"],
              ["Send Message", "Enter"],
              ["New Line in Message", "Shift + Enter"],
            ].map(([label, keys]) => (
              <div key={label} className="flex items-center justify-between py-2.5">
                <span className="text-muted-foreground">{label}</span>
                <kbd className="rounded-md border border-border bg-muted px-2 py-0.5 font-mono text-xs text-foreground">
                  {keys}
                </kbd>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Language Input Dialog (no dropdown — user types their language) */}
      <Dialog open={languageModalOpen} onOpenChange={setLanguageModalOpen}>
        <DialogContent className="sm:max-w-md" data-no-translate="true">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Globe size={18} /> Choose your language
            </DialogTitle>
            <DialogDescription>
              Type any major world language below. This translates the whole website for your view
              only.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleApplyLanguage(languageInput);
            }}
            className="space-y-4"
          >
            <Input
              autoFocus
              value={languageInput}
              onChange={(e) => setLanguageInput(e.target.value)}
              placeholder="ex- French, Español, Hindi, Arabic, 日本語..."
              className="bg-background"
            />

            <div className="flex flex-wrap gap-1.5">
              {(languageInput.trim()
                ? SUPPORTED_LANGUAGES.filter((l) => {
                    const q = languageInput.trim().toLowerCase();
                    return (
                      l.name.toLowerCase().includes(q) ||
                      l.nativeName.toLowerCase().includes(q) ||
                      l.aliases?.some((a) => a.toLowerCase().includes(q))
                    );
                  }).slice(0, 6)
                : SUPPORTED_LANGUAGES.slice(0, 8)
              ).map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => void handleApplyLanguage(lang.name)}
                  className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                    activeLanguage.code === lang.code
                      ? "border-accent bg-accent/20 font-medium text-foreground"
                      : "border-border bg-secondary/40 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {lang.name} · {lang.nativeName}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2">
              {activeLanguage.code !== "en" ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={translating}
                  onClick={() => void handleApplyLanguage("English")}
                >
                  Reset to English
                </Button>
              ) : (
                <span className="text-xs text-muted-foreground">
                  Current: {activeLanguage.name}
                </span>
              )}
              <Button type="submit" disabled={translating || !languageInput.trim()}>
                {translating ? "Translating..." : "Apply language"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Chat;
