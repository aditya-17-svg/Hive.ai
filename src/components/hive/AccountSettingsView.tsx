import { ComponentType, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Briefcase,
  Camera,
  Check,
  ChevronRight,
  Code2,
  Copy,
  CreditCard,
  FileText,
  Heart,
  Loader2,
  Lock,
  LogIn,
  Monitor,
  Moon,
  Palette,
  Plug,
  Search,
  Shield,
  ShieldCheck,
  Sun,
  Terminal,
  User,
  Volume2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { BeeMark } from "@/components/hive/HiveLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PALETTE_OPTIONS,
  PaletteId,
  ThemeMode,
  applyUserTheme,
  getSavedUserTheme,
} from "@/lib/palette";
import { SUPPORTED_LANGUAGES, resolveLanguage } from "@/lib/i18n";
import { getLocalServerUrl } from "@/lib/hiveEngine";
import { cn } from "@/lib/utils";

interface AccountSettingsViewProps {
  onClose: () => void;
  initialTab?: SettingsTabId;
}

export type SettingsTabId =
  | "account"
  | "billing"
  | "appearance"
  | "your-hive"
  | "capabilities"
  | "notifications"
  | "privacy"
  | "wellbeing"
  | "plugins"
  | "code"
  | "desktop";

export const DEFAULT_SIDEBAR_BG = "#343A40";

export const SIDEBAR_BG_PRESETS = [
  { name: "Carbon Black", hex: "#212529" },
  { name: "Gunmetal", hex: "#343A40" },
  { name: "Iron Grey", hex: "#495057" },
  { name: "Slate Grey", hex: "#6C757D" },
  { name: "Pale Slate", hex: "#ADB5BD" },
] as const;

export const DEFAULT_CHAT_BG = "#E8D8C3";

export const CHAT_BG_PRESETS = [
  { name: "Pale Sand", hex: "#E8D8C3" },
  { name: "Dune Cream", hex: "#F7EAD8" },
  { name: "Shell White", hex: "#FFF8EF" },
  { name: "Driftwood", hex: "#A98F78" },
  { name: "Sand Shadow", hex: "#5A4638" },
] as const;

export const DEFAULT_VOICE_NAME = "Antigravity (Default)";

export const VOICE_PERSONAS = [
  "Antigravity (Default)",
  "Nova (Warm & Clear)",
  "Orion (Deep & Calm)",
  "Lyra (Bright & Crisp)",
  "Echo (Studio Neutral)",
] as const;

export const VOICE_STYLES = ["Buttery", "Airy", "Mellow", "Glassy", "Rounded"] as const;

export interface HivePrefs {
  themeChoice: "system" | "light" | "dark";
  sidebarBgColor: string;
  sidebarBgCustomSet: boolean;
  chatBgColor: string;
  chatBgCustomSet: boolean;
  interfaceFont: string;
  responseFont: string;
  transcriptWidth: "narrow" | "standard" | "wide";
  zoom: string;
  motion: "system" | "increase";
  contrast: "system" | "increase";
  popups: "auto-dismiss" | "appear-on-screen";
  dynamicConversations: boolean;
  scrollToBottomOnSend: boolean;
  singleKeyShortcuts: boolean;
  instructions: string;
  generateMemory: boolean;
  chartsInChat: boolean;
  createEditFiles: boolean;
  internetWhileMakingFiles: boolean;
  cloudSandboxAnyOrg: boolean;
  microphone: string;
  speakers: string;
  spokenLanguage: string;
  dictationLanguage: string;
  narrationVoice: string;
  holdToRecord: boolean;
  voiceStyle: string;
  voiceSpeed: string;
  computerUse: boolean;
  connectorsInNewChats: string;
  suggestConnectors: boolean;
  switchModelsWhenFlagged: boolean;
  pushFinishedResponses: boolean;
  pushQuestionsPermissions: boolean;
  emailMentionsReplies: boolean;
  emailArtifactComments: boolean;
  emailArtifactShares: boolean;
  locationMetadata: boolean;
  helpImproveModels: boolean;
  breakReminderEnabled: boolean;
  breakInterval: string;
  breakUnit: "min" | "hours";
  quietDays: number[];
  quietStart: string;
  quietEnd: string;
  releaseChannel: string;
  runOnStartup: boolean;
  quickEntryShortcut: string;
  dictationShortcut: string;
  keepInSystemTray: boolean;
  keepComputerAwake: boolean;
  pauseMeteredDownloads: boolean;
  askWhereToSave: boolean;
  broadcastMode: boolean;
  dictateAnywhere: boolean;
}

const DEFAULT_PREFS: HivePrefs = {
  themeChoice: "system",
  sidebarBgColor: DEFAULT_SIDEBAR_BG,
  sidebarBgCustomSet: false,
  chatBgColor: DEFAULT_CHAT_BG,
  chatBgCustomSet: false,
  interfaceFont: "Default · System",
  responseFont: "Match interface",
  transcriptWidth: "narrow",
  zoom: "100%",
  motion: "system",
  contrast: "system",
  popups: "auto-dismiss",
  dynamicConversations: true,
  scrollToBottomOnSend: true,
  singleKeyShortcuts: true,
  instructions: "",
  generateMemory: false,
  chartsInChat: true,
  createEditFiles: true,
  internetWhileMakingFiles: true,
  cloudSandboxAnyOrg: false,
  microphone: "Same as system",
  speakers: "Same as system",
  spokenLanguage: "English",
  dictationLanguage: "Auto",
  narrationVoice: DEFAULT_VOICE_NAME,
  holdToRecord: true,
  voiceStyle: "Airy",
  voiceSpeed: "Normal",
  computerUse: false,
  connectorsInNewChats: "Only when a chat needs them",
  suggestConnectors: true,
  switchModelsWhenFlagged: true,
  pushFinishedResponses: true,
  pushQuestionsPermissions: true,
  emailMentionsReplies: true,
  emailArtifactComments: true,
  emailArtifactShares: true,
  locationMetadata: true,
  helpImproveModels: true,
  breakReminderEnabled: false,
  breakInterval: "45",
  breakUnit: "min",
  quietDays: [],
  quietStart: "22:00",
  quietEnd: "07:00",
  releaseChannel: "Stable",
  runOnStartup: false,
  quickEntryShortcut: "Ctrl+Alt+Space",
  dictationShortcut: "Ctrl+D",
  keepInSystemTray: true,
  keepComputerAwake: false,
  pauseMeteredDownloads: true,
  askWhereToSave: true,
  broadcastMode: false,
  dictateAnywhere: false,
};

const WORK_OPTIONS = [
  "Student",
  "Software Engineering",
  "AI / ML Research",
  "Product & Design",
  "Founder / Business",
  "Writing & Content",
  "Marketing & Sales",
  "Other",
];

const BILLING_FEATURES = [
  "Chat on web, iOS, Android, and on your desktop",
  "Generate code and visualize data",
  "Write, edit, and create content",
  "Ability to search the web",
  "Memory across conversations",
  "Create files and execute code",
  "Unlock more from Hive with desktop extensions",
  "Connect local Python ML engine & custom models",
  "Integrate any context or tool through connectors",
  "Extended thinking for complex work",
  "Hive Design, Slides, and Docs",
];

const HiveBeeNavIcon = ({ className }: { size?: number; className?: string }) => (
  <BeeMark className={cn("h-[17px] w-[17px] shrink-0", className)} />
);

type NavIconComponent = ComponentType<{ size?: number; className?: string }>;

const NAV_GROUPS: {
  items: { id: SettingsTabId; label: string; icon: NavIconComponent; keywords: string }[];
}[] = [
  {
    items: [
      { id: "account", label: "Account", icon: User, keywords: "profile name email photo security sessions 2fa" },
      { id: "billing", label: "Billing", icon: CreditCard, keywords: "plan upgrade pro free invoices subscription" },
    ],
  },
  {
    items: [
      { id: "appearance", label: "Appearance", icon: Palette, keywords: "theme dark light sidebar chat background pale sand dune cream shell white driftwood sand shadow gunmetal grey color font zoom width motion contrast popups accessibility" },
      { id: "your-hive", label: "Your Hive", icon: HiveBeeNavIcon, keywords: "instructions memory custom prompt personal" },
      { id: "capabilities", label: "Capabilities", icon: Briefcase, keywords: "charts files voice narration antigravity language spoken dictation style buttery airy mellow glassy rounded microphone speakers computer use connectors sandbox" },
      { id: "notifications", label: "Notifications", icon: Bell, keywords: "push email alerts replies artifacts" },
      { id: "privacy", label: "Privacy", icon: ShieldCheck, keywords: "data export cookies location model training delete sessions" },
      { id: "wellbeing", label: "Wellbeing", icon: Heart, keywords: "break reminders quiet hours all days focus reflect report" },
    ],
  },
  {
    items: [
      { id: "plugins", label: "Plugins", icon: Plug, keywords: "extensions python ml server integrations" },
      { id: "code", label: "Code", icon: Code2, keywords: "hive code terminal developer pro" },
    ],
  },
  {
    items: [
      { id: "desktop", label: "Desktop app", icon: Monitor, keywords: "startup tray shortcut broadcast quick write dictation" },
    ],
  },
];

const ALLOWED_AVATAR_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

export function isHexColorDark(hex: string): boolean {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5;
}

function detectDeviceLabel(): string {
  const ua = navigator.userAgent;
  const browser = ua.includes("Edg/")
    ? "Edge"
    : ua.includes("Chrome/")
      ? "Chrome"
      : ua.includes("Firefox/")
        ? "Firefox"
        : ua.includes("Safari/")
          ? "Safari"
          : "Browser";
  const os = ua.includes("Windows")
    ? "Windows"
    : ua.includes("Mac OS")
      ? "macOS"
      : ua.includes("Android")
        ? "Android"
        : ua.includes("iPhone") || ua.includes("iPad")
          ? "iOS"
          : ua.includes("Linux")
            ? "Linux"
            : "Web";
  return `${browser} (${os})`;
}

const formatDateTime = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "—";

function loadPrefs(key: string): HivePrefs {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    const merged: HivePrefs = { ...DEFAULT_PREFS, ...parsed };
    if (!merged.sidebarBgColor) merged.sidebarBgColor = DEFAULT_SIDEBAR_BG;
    if (!merged.chatBgColor || !merged.chatBgCustomSet) merged.chatBgColor = DEFAULT_CHAT_BG;
    if (!merged.narrationVoice) merged.narrationVoice = DEFAULT_VOICE_NAME;
    if (merged.breakInterval === "none" || !merged.breakInterval) merged.breakInterval = "45";
    if ((merged.breakUnit as string) === "none" || !merged.breakUnit) merged.breakUnit = "min";
    if (!VOICE_STYLES.includes(merged.voiceStyle as (typeof VOICE_STYLES)[number])) {
      merged.voiceStyle = "Airy";
    }
    return merged;
  } catch {
    return DEFAULT_PREFS;
  }
}

/** Only mutate DOM attributes/styles when values actually change (prevents full-page reflow jank) */
function applyVisualPrefs(p: HivePrefs) {
  const root = document.documentElement;
  if (root.dataset.contrast !== p.contrast) root.dataset.contrast = p.contrast;
  if (root.dataset.motion !== p.motion) root.dataset.motion = p.motion;
  if (root.dataset.popups !== p.popups) root.dataset.popups = p.popups;

  const zoomNum = parseInt(p.zoom, 10);
  if (!Number.isNaN(zoomNum) && zoomNum >= 80 && zoomNum <= 150) {
    const nextSize = `${zoomNum}%`;
    if (root.style.fontSize !== nextSize) root.style.fontSize = nextSize;
  }

  const nextFont =
    p.interfaceFont === "Monospace"
      ? "ui-monospace, SFMono-Regular, Menlo, monospace"
      : p.interfaceFont === "Serif"
        ? "Georgia, Cambria, serif"
        : "'Outfit', system-ui, sans-serif";
  if (document.body.style.fontFamily !== nextFont) {
    document.body.style.fontFamily = nextFont;
  }
}

const SettingRow = ({
  title,
  description,
  badge,
  children,
}: {
  title: string;
  description?: string;
  badge?: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-center justify-between gap-4 border-b border-border/50 py-3.5 transition-colors duration-150 last:border-b-0">
    <div className="min-w-0 space-y-0.5">
      <div className="flex items-center gap-2">
        <p className="text-sm font-medium text-foreground">{title}</p>
        {badge && (
          <span className="rounded-md bg-accent/15 px-1.5 py-0.5 text-[10px] font-semibold text-accent-strong">
            {badge}
          </span>
        )}
      </div>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
    </div>
    <div className="shrink-0">{children}</div>
  </div>
);

/** Free-type language fill box (no dropdown list) matching the Hexagon language picker */
const LanguageFillBox = ({
  value,
  allowAuto = false,
  placeholder = "ex- English",
  onCommit,
}: {
  value: string;
  allowAuto?: boolean;
  placeholder?: string;
  onCommit: (nextLang: string) => void;
}) => {
  const [text, setText] = useState(value);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    setText(value);
  }, [value]);

  const suggestions = useMemo(() => {
    const q = text.trim().toLowerCase();
    if (!q || q === value.toLowerCase()) return [];
    return SUPPORTED_LANGUAGES.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.aliases?.some((a) => a.toLowerCase().includes(q))
    ).slice(0, 5);
  }, [text, value]);

  const commit = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      setText(value);
      return;
    }
    if (allowAuto && trimmed.toLowerCase() === "auto") {
      onCommit("Auto");
      setText("Auto");
      return;
    }
    const matched = resolveLanguage(trimmed);
    if (matched) {
      onCommit(matched.name);
      setText(matched.name);
      toast.success(`Language set to ${matched.name} (${matched.nativeName})`);
    } else {
      toast.error(`Couldn't recognize "${trimmed}". Try e.g. English, Hindi, Español, French.`);
      setText(value);
    }
  };

  return (
    <div className="flex w-52 flex-col items-end gap-1.5 sm:w-64" data-no-translate="true">
      <Input
        value={text}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setTimeout(() => setFocused(false), 150);
          if (text.trim().toLowerCase() !== value.toLowerCase()) {
            commit(text);
          }
        }}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit(text);
            (e.target as HTMLInputElement).blur();
          }
        }}
        placeholder={placeholder}
        className="h-8 w-full bg-background/70 text-xs transition-colors"
      />
      {focused && (suggestions.length > 0 || (allowAuto && text.trim() === "")) && (
        <div className="flex flex-wrap justify-end gap-1">
          {allowAuto && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                commit("Auto");
                setFocused(false);
              }}
              className="rounded-full border border-border bg-secondary/70 px-2 py-0.5 text-[11px] text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Auto
            </button>
          )}
          {suggestions.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                commit(lang.name);
                setFocused(false);
              }}
              className="rounded-full border border-border bg-secondary/70 px-2 py-0.5 text-[11px] text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              {lang.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const AccountSettingsView = ({
  onClose,
  initialTab = "account",
}: AccountSettingsViewProps) => {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentScrollRef = useRef<HTMLDivElement>(null);
  const prefsKey = `hive_prefs_${user?.id || "guest"}`;

  const [activeTab, setActiveTab] = useState<SettingsTabId>(initialTab);
  const [navSearch, setNavSearch] = useState("");

  const [fullName, setFullName] = useState("");
  const [nickname, setNickname] = useState("");
  const [greetByName, setGreetByName] = useState(true);
  const [workRole, setWorkRole] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [palette, setPalette] = useState<PaletteId>(() => getSavedUserTheme().palette);
  const [prefs, setPrefs] = useState<HivePrefs>(() => loadPrefs(prefsKey));
  const [systemVoices, setSystemVoices] = useState<SpeechSynthesisVoice[]>([]);

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingEmail, setSavingEmail] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [signingOutAll, setSigningOutAll] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  // Smoothly return right scroll pane to top whenever switching tabs
  useEffect(() => {
    contentScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeTab]);

  // Load installed browser/OS narration voices dynamically
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const syncVoices = () => {
      const list = window.speechSynthesis.getVoices();
      const deduped = Array.from(new Map(list.map((v) => [v.name, v])).values()).slice(0, 28);
      setSystemVoices(deduped);
    };
    syncVoices();
    window.speechSynthesis.onvoiceschanged = syncVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Close floating island on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    const loaded = loadPrefs(prefsKey);
    const savedTheme = getSavedUserTheme();
    const merged: HivePrefs = {
      ...loaded,
      themeChoice:
        loaded.themeChoice === "system" ? "system" : savedTheme.mode,
    };
    setPrefs(merged);
    applyVisualPrefs(merged);
  }, [prefsKey]);

  useEffect(() => {
    if (!user) return;
    const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
    setFullName((meta.full_name as string) || "");
    setNickname((meta.nickname as string) || (meta.full_name as string) || "");
    setGreetByName(meta.greet_by_name !== false);
    setWorkRole((meta.work_role as string) || "");
    setEmail(user.email || "");
    setAvatarUrl((meta.avatar_url as string) || "");

    const saved = getSavedUserTheme();
    setPalette((meta.theme_palette as PaletteId) || saved.palette);

    setPrefs((prev) => ({
      ...prev,
      sidebarBgColor:
        typeof meta.sidebar_bg_color === "string" && meta.sidebar_bg_color
          ? (meta.sidebar_bg_color as string)
          : prev.sidebarBgColor,
      sidebarBgCustomSet:
        typeof meta.sidebar_bg_color === "string" && meta.sidebar_bg_color
          ? true
          : prev.sidebarBgCustomSet,
      chatBgColor:
        typeof meta.chat_bg_color === "string" && meta.chat_bg_color
          ? (meta.chat_bg_color as string)
          : prev.chatBgColor,
      chatBgCustomSet:
        typeof meta.chat_bg_color === "string" && meta.chat_bg_color
          ? true
          : prev.chatBgCustomSet,
    }));
  }, [user]);

  const setPref = <K extends keyof HivePrefs>(key: K, value: HivePrefs[K]) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem(prefsKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      applyVisualPrefs(next);
      window.dispatchEvent(new CustomEvent("hive-prefs-change", { detail: next }));
      return next;
    });
  };

  const updateMeta = async (patch: Record<string, unknown>, successMsg?: string) => {
    if (!user) return;
    const { error } = await supabase.auth.updateUser({ data: patch });
    if (error) {
      toast.error(error.message);
      return;
    }
    if (successMsg) toast.success(successMsg);
  };

  const handleThemeChoice = async (
    nextPalette: PaletteId,
    choice: "system" | "light" | "dark"
  ) => {
    const resolvedMode: ThemeMode =
      choice === "system"
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : choice;
    setPalette(nextPalette);
    setPref("themeChoice", choice);
    applyUserTheme(nextPalette, resolvedMode, true);
    if (user) {
      await supabase.auth.updateUser({
        data: { theme_palette: nextPalette, theme_mode: resolvedMode },
      });
    }
  };

  const handleSidebarBgChange = (hex: string, markCustom = true) => {
    setPrefs((prev) => {
      const next: HivePrefs = {
        ...prev,
        sidebarBgColor: hex,
        sidebarBgCustomSet: markCustom,
      };
      try {
        localStorage.setItem(prefsKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      window.dispatchEvent(new CustomEvent("hive-prefs-change", { detail: next }));
      return next;
    });
    if (user) {
      void supabase.auth.updateUser({
        data: { sidebar_bg_color: markCustom ? hex : "" },
      });
    }
  };

  const handleChatBgChange = (hex: string, markCustom = true) => {
    setPrefs((prev) => {
      const next: HivePrefs = {
        ...prev,
        chatBgColor: hex,
        chatBgCustomSet: markCustom,
        sidebarBgColor: hex,
        sidebarBgCustomSet: false,
      };
      try {
        localStorage.setItem(prefsKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      window.dispatchEvent(new CustomEvent("hive-prefs-change", { detail: next }));
      return next;
    });
    if (user) {
      void supabase.auth.updateUser({
        data: {
          chat_bg_color: markCustom ? hex : "",
          sidebar_bg_color: "",
        },
      });
    }
  };

  const handlePreviewVoice = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Voice preview is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      "Hello, I am Hive AI. Here is how your answers will sound aloud."
    );
    const voices = window.speechSynthesis.getVoices();
    const chosen = prefs.narrationVoice || DEFAULT_VOICE_NAME;

    if (chosen === DEFAULT_VOICE_NAME) {
      const preferred =
        voices.find((v) => /google us english/i.test(v.name)) ||
        voices.find((v) => /microsoft aria.*natural/i.test(v.name)) ||
        voices.find((v) => /google uk english female/i.test(v.name)) ||
        voices.find((v) => /natural|neural|google/i.test(v.name) && v.lang.startsWith("en")) ||
        voices.find((v) => v.lang.startsWith("en"));
      if (preferred) utterance.voice = preferred;
      utterance.pitch = 1.02;
      utterance.rate = 1.02;
    } else if (chosen === "Nova (Warm & Clear)") {
      const v = voices.find((x) => /aria|jenny|samantha|google us english/i.test(x.name));
      if (v) utterance.voice = v;
      utterance.pitch = 1.08;
      utterance.rate = 0.99;
    } else if (chosen === "Orion (Deep & Calm)") {
      const v = voices.find((x) => /guy|david|daniel|google uk english male/i.test(x.name));
      if (v) utterance.voice = v;
      utterance.pitch = 0.86;
      utterance.rate = 0.96;
    } else if (chosen === "Lyra (Bright & Crisp)") {
      const v = voices.find((x) => /zira|victoria|google uk english female/i.test(x.name));
      if (v) utterance.voice = v;
      utterance.pitch = 1.16;
      utterance.rate = 1.05;
    } else if (chosen === "Echo (Studio Neutral)") {
      const v = voices.find((x) => /mark|alex|google/i.test(x.name));
      if (v) utterance.voice = v;
      utterance.pitch = 0.98;
      utterance.rate = 1.0;
    } else {
      const exact = voices.find((v) => v.name === chosen);
      if (exact) utterance.voice = exact;
    }

    window.speechSynthesis.speak(utterance);
  };

  const handleAvatarUpload = async (file: File) => {
    if (!user) return;
    const ext = ALLOWED_AVATAR_TYPES[file.type];
    if (!ext) {
      toast.error("Please upload a JPG, PNG, WEBP, or GIF image.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error("Image must be smaller than 3 MB.");
      return;
    }
    setUploadingAvatar(true);
    try {
      const filePath = `${user.id}/avatar-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
      await updateMeta({ avatar_url: data.publicUrl }, "Profile photo updated!");
      setAvatarUrl(data.publicUrl);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to upload photo.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    setSavingProfile(true);
    try {
      await updateMeta(
        {
          full_name: fullName.trim(),
          nickname: nickname.trim(),
          greet_by_name: greetByName,
          work_role: workRole,
        },
        "Profile saved!"
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdateEmail = async () => {
    if (!user) return;
    const trimmed = email.trim();
    if (!trimmed || trimmed === user.email) {
      toast.info("Enter a different email address to update.");
      return;
    }
    setSavingEmail(true);
    try {
      const { error } = await supabase.auth.updateUser({ email: trimmed });
      if (error) throw error;
      toast.success("Verification email sent! Check your inbox to confirm.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not update email.");
    } finally {
      setSavingEmail(false);
    }
  };

  const handleCopyId = async () => {
    if (!user?.id) return;
    await navigator.clipboard.writeText(user.id);
    setCopiedId(true);
    toast.success("Organization ID copied!");
    setTimeout(() => setCopiedId(false), 1800);
  };

  const handleSignOutAll = async () => {
    setSigningOutAll(true);
    try {
      const { error } = await supabase.auth.signOut({ scope: "global" });
      if (error) throw error;
      toast.success("Logged out of all devices.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to log out everywhere.");
    } finally {
      setSigningOutAll(false);
    }
  };

  const handleExportData = () => {
    const scope = user?.id || "guest";
    const payload = {
      exportedAt: new Date().toISOString(),
      email: user?.email || null,
      plan: isAdmin ? "owner-pro" : "free",
      preferences: prefs,
      pinned: JSON.parse(localStorage.getItem(`hive_pinned_${scope}`) || "[]"),
      recentChats: JSON.parse(localStorage.getItem(`hive_recent_${scope}`) || "[]"),
      projects: JSON.parse(localStorage.getItem(`hive_projects_${scope}`) || "[]"),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hive-ai-my-data.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported your Hive data!");
  };

  const filteredGroups = useMemo(() => {
    const q = navSearch.trim().toLowerCase();
    if (!q) return NAV_GROUPS;
    return NAV_GROUPS.map((g) => ({
      items: g.items.filter(
        (item) => item.label.toLowerCase().includes(q) || item.keywords.includes(q)
      ),
    })).filter((g) => g.items.length > 0);
  }, [navSearch]);

  const initial = (nickname || fullName || user?.email || "A").charAt(0).toUpperCase();
  const localServerUrl = getLocalServerUrl();
  const allDaysSelected = prefs.quietDays.length === 7;

  const lockedPlanNotice = () =>
    toast.info("Paid plans are currently locked for new accounts while Hive is in private rollout.");

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-[4px] sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{
          type: "spring",
          stiffness: 340,
          damping: 32,
          mass: 0.85,
        }}
        onClick={(e) => e.stopPropagation()}
        className="flex h-[min(86vh,720px)] w-full max-w-[920px] transform-gpu flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl will-change-transform"
      >
        {/* Top Floating Island Header */}
        <div className="flex h-13 shrink-0 items-center justify-between border-b border-border/70 px-5 py-3">
          <h1 className="text-base font-semibold text-foreground">Settings</h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-lg p-1.5 text-muted-foreground transition-all duration-150 hover:bg-secondary hover:text-foreground active:scale-95"
          >
            <X size={18} />
          </button>
        </div>

        {/* Two-Column Island Body */}
        <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
          {/* Left Settings Navigation with Smooth Sliding Active Pill */}
          <aside className="flex w-full shrink-0 flex-col border-b border-border/70 bg-background/40 p-3 sm:w-56 sm:border-b-0 sm:border-r">
            <div className="relative mb-3">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                value={navSearch}
                onChange={(e) => setNavSearch(e.target.value)}
                placeholder="Search"
                className="w-full rounded-lg border border-border/70 bg-background/70 py-1.5 pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus:border-accent focus:outline-none"
              />
            </div>

            <nav className="flex gap-1 overflow-x-auto scroll-smooth overscroll-contain sm:flex-1 sm:flex-col sm:overflow-y-auto [scrollbar-width:none]">
              {filteredGroups.map((group, gIdx) => (
                <div
                  key={gIdx}
                  className={cn(
                    "flex gap-1 sm:flex-col",
                    gIdx > 0 && "sm:mt-2 sm:border-t sm:border-border/50 sm:pt-2"
                  )}
                >
                  {group.items.map(({ id, label, icon: Icon }) => {
                    const active = activeTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setActiveTab(id)}
                        className={cn(
                          "relative flex shrink-0 items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors duration-150 active:scale-[0.98] sm:text-[13px]",
                          active
                            ? "text-foreground"
                            : "text-muted-foreground hover:bg-secondary/45 hover:text-foreground"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="hive-settings-active-pill"
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                            className="absolute inset-0 rounded-lg bg-secondary shadow-sm"
                          />
                        )}
                        <span className="relative z-10 flex items-center gap-2.5 truncate">
                          <Icon size={15} className="shrink-0" />
                          <span className="truncate">{label}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>
          </aside>

          {/* Right Settings Content — Smooth Scrolling & Tab Crossfade */}
          <div
            ref={contentScrollRef}
            className="min-h-0 flex-1 transform-gpu overflow-y-auto scroll-smooth overscroll-contain px-5 py-5 [scrollbar-width:thin] sm:px-7"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* 1. ACCOUNT */}
                {activeTab === "account" && (
                  <div className="space-y-6">
                    {!user && !authLoading && (
                      <div className="flex flex-col items-start gap-3 rounded-xl border border-border bg-background/60 p-4">
                        <p className="text-xs text-muted-foreground">
                          Sign in to edit your profile, email, and security settings.
                        </p>
                        <Link
                          to="/admin/login"
                          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-1.5 text-xs font-medium text-accent-foreground"
                        >
                          <LogIn size={14} /> Sign in
                        </Link>
                      </div>
                    )}

                    {user && (
                      <>
                        <div className="flex items-center justify-between">
                          <h2 className="text-sm font-semibold text-foreground">Profile</h2>
                          <Button size="sm" onClick={handleSaveProfile} disabled={savingProfile}>
                            {savingProfile ? "Saving..." : "Save changes"}
                          </Button>
                        </div>

                        <div className="divide-y divide-border/50">
                          <div className="flex items-center justify-between gap-4 py-3.5">
                            <div>
                              <p className="text-sm font-medium">Profile photo</p>
                              <p className="text-xs text-muted-foreground">JPG, PNG, WEBP or GIF (max 3 MB)</p>
                            </div>
                            <input
                              ref={fileInputRef}
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) void handleAvatarUpload(file);
                                e.target.value = "";
                              }}
                            />
                            <button
                              type="button"
                              disabled={uploadingAvatar}
                              onClick={() => fileInputRef.current?.click()}
                              className="group relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-accent font-semibold text-accent-foreground transition-transform active:scale-95"
                            >
                              {avatarUrl ? (
                                <img src={avatarUrl} alt="Profile" className="h-full w-full object-cover" />
                              ) : (
                                <span>{initial}</span>
                              )}
                              <span className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                                {uploadingAvatar ? (
                                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                                ) : (
                                  <Camera className="h-4 w-4 text-white" />
                                )}
                              </span>
                            </button>
                          </div>

                          <div className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center">
                            <label htmlFor="hive-full-name" className="text-sm font-medium">
                              Full name
                            </label>
                            <Input
                              id="hive-full-name"
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                              placeholder="Your full name"
                              className="h-9 bg-background/70 sm:w-64"
                            />
                          </div>

                          <div className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center">
                            <label htmlFor="hive-nickname" className="text-sm font-medium">
                              What should Hive call you?
                            </label>
                            <Input
                              id="hive-nickname"
                              value={nickname}
                              onChange={(e) => setNickname(e.target.value)}
                              placeholder="First name or nickname"
                              className="h-9 bg-background/70 sm:w-64"
                            />
                          </div>

                          <SettingRow title="Greet you by name in this app">
                            <Switch
                              checked={greetByName}
                              onCheckedChange={(checked) => {
                                setGreetByName(checked);
                                void updateMeta({ greet_by_name: checked });
                              }}
                            />
                          </SettingRow>

                          <SettingRow title="What best describes your work?">
                            <Select
                              value={workRole}
                              onValueChange={(val) => {
                                setWorkRole(val);
                                void updateMeta({ work_role: val });
                              }}
                            >
                              <SelectTrigger className="h-9 w-52 bg-background/70 text-xs">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <SelectContent>
                                {WORK_OPTIONS.map((opt) => (
                                  <SelectItem key={opt} value={opt}>
                                    {opt}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </SettingRow>

                          <div className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center">
                            <div>
                              <p className="text-sm font-medium">Email address</p>
                              <p className="text-xs text-muted-foreground">Requires email confirmation</p>
                            </div>
                            <div className="flex items-center gap-2 sm:w-64">
                              <Input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="h-9 bg-background/70 text-xs"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={savingEmail}
                                onClick={handleUpdateEmail}
                              >
                                {savingEmail ? "..." : "Update"}
                              </Button>
                            </div>
                          </div>

                          <div className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center">
                            <span className="text-sm font-medium">Organization ID</span>
                            <div className="flex items-center gap-1.5">
                              <code className="text-[11px] text-muted-foreground">{user.id}</code>
                              <button
                                type="button"
                                onClick={handleCopyId}
                                className="rounded p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                              >
                                {copiedId ? <Check size={14} className="text-accent-strong" /> : <Copy size={14} />}
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2 pt-2">
                          <h3 className="flex items-center gap-2 text-sm font-semibold">
                            <Shield size={15} /> Two-step verification
                          </h3>
                          <div className="flex items-center justify-between rounded-xl border border-border/70 bg-background/50 px-4 py-3">
                            <div>
                              <p className="text-sm font-medium">Authenticator codes</p>
                              <p className="text-xs text-muted-foreground">Off</p>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                toast.info("Enable MFA (TOTP) in Supabase Dashboard → Authentication → MFA.")
                              }
                            >
                              Set up
                            </Button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold">Where you’re logged in</h3>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={signingOutAll}
                              onClick={handleSignOutAll}
                            >
                              {signingOutAll ? "Logging out..." : "Log out of all devices"}
                            </Button>
                          </div>
                          <div className="overflow-hidden rounded-xl border border-border/70 bg-background/50 text-xs">
                            <div className="grid grid-cols-3 border-b border-border/50 px-4 py-2 text-muted-foreground">
                              <span>Device</span>
                              <span>Signed in</span>
                              <span className="text-right">Status</span>
                            </div>
                            <div className="grid grid-cols-3 items-center px-4 py-3">
                              <span className="font-medium">{detectDeviceLabel()}</span>
                              <span className="text-muted-foreground">
                                {formatDateTime(user.last_sign_in_at)}
                              </span>
                              <span className="text-right font-medium text-accent-strong">Active now</span>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* 2. BILLING (Main Hive Bee Logo + Paid plan locked for all new users except owner) */}
                {activeTab === "billing" && (
                  <div className="space-y-6">
                    <div className="flex items-start justify-between gap-4 border-b border-border/50 pb-5">
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-hive-pale text-hive-brown shadow-sm dark:bg-secondary dark:text-foreground">
                          <BeeMark className="h-8 w-8" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="text-base font-semibold text-foreground">
                              {isAdmin ? "Pro plan · Owner" : "Free plan"}
                            </h2>
                            {isAdmin ? (
                              <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground">
                                Unlocked
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                                <Lock size={10} /> Paid locked
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {isAdmin
                              ? "Owner account — full Pro access to all Hive models & tools."
                              : "Try Hive · Paid upgrades are locked for new accounts."}
                          </p>
                        </div>
                      </div>

                      {isAdmin ? (
                        <span className="rounded-lg border border-accent/50 bg-accent/15 px-3 py-1.5 text-xs font-medium text-accent-strong">
                          Owner Pro Active
                        </span>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={lockedPlanNotice}
                          className="gap-1.5 opacity-80"
                        >
                          <Lock size={13} />
                          Upgrade plan
                        </Button>
                      )}
                    </div>

                    <ul className="space-y-2.5 text-xs text-muted-foreground sm:text-sm">
                      {BILLING_FEATURES.map((feat) => (
                        <li key={feat} className="flex items-center gap-2.5">
                          <Check size={15} className="shrink-0 text-accent-strong" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="border-t border-border/50 pt-5">
                      <h3 className="mb-6 text-sm font-semibold text-foreground">Invoices</h3>
                      <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                        <FileText size={26} className="mb-2 opacity-60" />
                        <p className="text-xs font-medium">No invoices to show.</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. APPEARANCE */}
                {activeTab === "appearance" && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="mb-2 text-sm font-semibold text-foreground">General</h2>

                      <SettingRow title="Theme">
                        <div className="flex items-center gap-1 rounded-lg border border-border bg-background/70 p-1">
                          {(
                            [
                              { id: "system", icon: Monitor, label: "System" },
                              { id: "light", icon: Sun, label: "Light" },
                              { id: "dark", icon: Moon, label: "Dark" },
                            ] as const
                          ).map(({ id, icon: Icon, label }) => (
                            <button
                              key={id}
                              type="button"
                              title={label}
                              aria-label={label}
                              onClick={() => void handleThemeChoice(palette, id)}
                              className={cn(
                                "rounded-md p-1.5 transition-all duration-150 active:scale-95",
                                prefs.themeChoice === id
                                  ? "bg-secondary text-foreground shadow-sm"
                                  : "text-muted-foreground hover:text-foreground"
                              )}
                            >
                              <Icon size={15} />
                            </button>
                          ))}
                        </div>
                      </SettingRow>

                      <SettingRow
                        title="Color palette"
                        description="Saved only for your view"
                      >
                        <div className="flex items-center gap-2">
                          {PALETTE_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => void handleThemeChoice(opt.id, prefs.themeChoice)}
                              className={cn(
                                "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all duration-150 active:scale-95",
                                palette === opt.id
                                  ? "border-accent bg-secondary text-foreground"
                                  : "border-border/70 bg-background/50 text-muted-foreground hover:text-foreground"
                              )}
                            >
                              <span
                                className="h-3 w-3 rounded-full"
                                style={{ backgroundColor: opt.swatches[1] }}
                              />
                              <span>{opt.name.split(" ")[0]}</span>
                            </button>
                          ))}
                        </div>
                      </SettingRow>

                      {/* Chat Background Color Customization (also updates sidebar automatically) */}
                      <div className="border-b border-border/50 py-3.5">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                          <div className="space-y-0.5">
                            <p className="text-sm font-medium text-foreground">Chat background</p>
                            <p className="text-xs text-muted-foreground">
                              Default is Pale Sand (#E8D8C3). Changes both chat &amp; sidebar together.
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {CHAT_BG_PRESETS.map((swatch) => {
                              const active =
                                prefs.chatBgColor.toLowerCase() === swatch.hex.toLowerCase();
                              const darkSwatch = isHexColorDark(swatch.hex);
                              return (
                                <button
                                  key={swatch.hex}
                                  type="button"
                                  title={`${swatch.name} (${swatch.hex})`}
                                  aria-label={`${swatch.name} (${swatch.hex})`}
                                  onClick={() => handleChatBgChange(swatch.hex, true)}
                                  style={{ backgroundColor: swatch.hex }}
                                  className={cn(
                                    "relative flex h-7 w-7 items-center justify-center rounded-full border-2 transition-transform duration-150 hover:scale-110 active:scale-95",
                                    active
                                      ? "border-accent ring-2 ring-accent/40"
                                      : "border-black/30"
                                  )}
                                >
                                  {active && (
                                    <Check
                                      size={13}
                                      className={darkSwatch ? "text-white" : "text-black"}
                                    />
                                  )}
                                </button>
                              );
                            })}

                            <label
                              title="Pick any custom chat background color"
                              className="flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background/70 px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                            >
                              <input
                                type="color"
                                value={prefs.chatBgColor}
                                onChange={(e) => handleChatBgChange(e.target.value, true)}
                                aria-label="Custom chat background color"
                                className="h-4 w-4 cursor-pointer rounded-full border-0 bg-transparent p-0"
                              />
                              <span>Custom</span>
                            </label>

                            {prefs.chatBgCustomSet && (
                              <button
                                type="button"
                                onClick={() => handleChatBgChange(DEFAULT_CHAT_BG, false)}
                                className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                              >
                                Reset
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Sidebar Honeycomb Background Color Override */}
                      <div className="border-b border-border/50 py-3.5">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                          <div className="space-y-0.5">
                            <p className="text-sm font-medium text-foreground">Sidebar background</p>
                            <p className="text-xs text-muted-foreground">
                              Automatically matches your chat background, or pick a separate sidebar color.
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {SIDEBAR_BG_PRESETS.map((swatch) => {
                              const active =
                                prefs.sidebarBgCustomSet &&
                                prefs.sidebarBgColor.toLowerCase() === swatch.hex.toLowerCase();
                              return (
                                <button
                                  key={swatch.hex}
                                  type="button"
                                  title={`${swatch.name} (${swatch.hex})`}
                                  aria-label={`${swatch.name} (${swatch.hex})`}
                                  onClick={() => handleSidebarBgChange(swatch.hex, true)}
                                  style={{ backgroundColor: swatch.hex }}
                                  className={cn(
                                    "relative flex h-7 w-7 items-center justify-center rounded-full border-2 transition-transform duration-150 hover:scale-110 active:scale-95",
                                    active
                                      ? "border-accent ring-2 ring-accent/40"
                                      : "border-black/40"
                                  )}
                                >
                                  {active && (
                                    <Check
                                      size={13}
                                      className={
                                        swatch.hex === "#ADB5BD" ? "text-black" : "text-white"
                                      }
                                    />
                                  )}
                                </button>
                              );
                            })}

                            <label
                              title="Pick any custom sidebar color"
                              className="flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background/70 px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                            >
                              <input
                                type="color"
                                value={prefs.sidebarBgColor}
                                onChange={(e) => handleSidebarBgChange(e.target.value, true)}
                                aria-label="Custom sidebar color"
                                className="h-4 w-4 cursor-pointer rounded-full border-0 bg-transparent p-0"
                              />
                              <span>Custom</span>
                            </label>

                            {prefs.sidebarBgCustomSet && (
                              <button
                                type="button"
                                onClick={() => handleSidebarBgChange(prefs.chatBgColor, false)}
                                className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                              >
                                Match chat
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      <SettingRow title="Interface font">
                        <Select
                          value={prefs.interfaceFont}
                          onValueChange={(v) => setPref("interfaceFont", v)}
                        >
                          <SelectTrigger className="h-8 w-44 border-transparent bg-transparent text-xs hover:bg-secondary/60">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Default · System">Default · System</SelectItem>
                            <SelectItem value="Serif">Serif</SelectItem>
                            <SelectItem value="Monospace">Monospace</SelectItem>
                          </SelectContent>
                        </Select>
                      </SettingRow>

                      <SettingRow title="Response font">
                        <Select
                          value={prefs.responseFont}
                          onValueChange={(v) => setPref("responseFont", v)}
                        >
                          <SelectTrigger className="h-8 w-44 border-transparent bg-transparent text-xs hover:bg-secondary/60">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Match interface">Match interface</SelectItem>
                            <SelectItem value="Sans-serif">Sans-serif</SelectItem>
                            <SelectItem value="Serif">Serif</SelectItem>
                            <SelectItem value="Monospace">Monospace</SelectItem>
                          </SelectContent>
                        </Select>
                      </SettingRow>

                      <SettingRow title="Transcript width">
                        <Select
                          value={prefs.transcriptWidth}
                          onValueChange={(v) =>
                            setPref("transcriptWidth", v as HivePrefs["transcriptWidth"])
                          }
                        >
                          <SelectTrigger className="h-8 w-36 border-transparent bg-transparent text-xs hover:bg-secondary/60">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="narrow">Narrow</SelectItem>
                            <SelectItem value="standard">Standard</SelectItem>
                            <SelectItem value="wide">Wide</SelectItem>
                          </SelectContent>
                        </Select>
                      </SettingRow>

                      <SettingRow title="Zoom">
                        <Select value={prefs.zoom} onValueChange={(v) => setPref("zoom", v)}>
                          <SelectTrigger className="h-8 w-28 border-transparent bg-transparent text-xs hover:bg-secondary/60">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="90%">90%</SelectItem>
                            <SelectItem value="100%">100%</SelectItem>
                            <SelectItem value="110%">110%</SelectItem>
                            <SelectItem value="125%">125%</SelectItem>
                          </SelectContent>
                        </Select>
                      </SettingRow>
                    </div>

                    <div>
                      <h2 className="mb-2 text-sm font-semibold text-foreground">Accessibility</h2>

                      <SettingRow title="Motion">
                        <Select
                          value={prefs.motion}
                          onValueChange={(v) => setPref("motion", v as HivePrefs["motion"])}
                        >
                          <SelectTrigger className="h-8 w-36 border-transparent bg-transparent text-xs hover:bg-secondary/60">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="system">System</SelectItem>
                            <SelectItem value="increase">Increase</SelectItem>
                          </SelectContent>
                        </Select>
                      </SettingRow>

                      <SettingRow title="Contrast">
                        <Select
                          value={prefs.contrast}
                          onValueChange={(v) => setPref("contrast", v as HivePrefs["contrast"])}
                        >
                          <SelectTrigger className="h-8 w-36 border-transparent bg-transparent text-xs hover:bg-secondary/60">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="system">System</SelectItem>
                            <SelectItem value="increase">Increase</SelectItem>
                          </SelectContent>
                        </Select>
                      </SettingRow>

                      <SettingRow title="Popups">
                        <Select
                          value={prefs.popups}
                          onValueChange={(v) => setPref("popups", v as HivePrefs["popups"])}
                        >
                          <SelectTrigger className="h-8 w-44 border-transparent bg-transparent text-xs hover:bg-secondary/60">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="auto-dismiss">Auto-dismiss</SelectItem>
                            <SelectItem value="appear-on-screen">Appear on screen</SelectItem>
                          </SelectContent>
                        </Select>
                      </SettingRow>

                      <SettingRow
                        title="Dynamic conversations (virtualization)"
                        description="Screen readers can't reach unloaded messages. Press Ctrl+K to access conversation outline."
                      >
                        <Switch
                          checked={prefs.dynamicConversations}
                          onCheckedChange={(v) => setPref("dynamicConversations", v)}
                        />
                      </SettingRow>

                      <SettingRow
                        title="Scroll to the bottom on send"
                        description="Turn this off to stay where you are reading."
                      >
                        <Switch
                          checked={prefs.scrollToBottomOnSend}
                          onCheckedChange={(v) => setPref("scrollToBottomOnSend", v)}
                        />
                      </SettingRow>

                      <SettingRow
                        title="Single-key shortcuts"
                        description="Start typing anywhere to write a message, and press / to search a list."
                      >
                        <Switch
                          checked={prefs.singleKeyShortcuts}
                          onCheckedChange={(v) => setPref("singleKeyShortcuts", v)}
                        />
                      </SettingRow>
                    </div>
                  </div>
                )}

                {/* 4. YOUR HIVE */}
                {activeTab === "your-hive" && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <BeeMark className="h-5 w-5 text-foreground" />
                        <h2 className="text-sm font-semibold text-foreground">Instructions</h2>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Hive will keep these in mind across your chats and projects.
                      </p>
                      <Textarea
                        rows={4}
                        value={prefs.instructions}
                        onChange={(e) => setPref("instructions", e.target.value)}
                        placeholder="e.g. keep explanations brief and to the point"
                        className="bg-background/60 text-sm"
                      />
                    </div>

                    <div className="space-y-1">
                      <h2 className="mb-2 text-sm font-semibold text-foreground">Memory</h2>
                      <SettingRow
                        title="Generate memory from chats"
                        description="Allow Hive to generate memory from your chats and self-learning feedback."
                      >
                        <Switch
                          checked={prefs.generateMemory}
                          onCheckedChange={(v) => setPref("generateMemory", v)}
                        />
                      </SettingRow>
                      <SettingRow
                        title="Hive’s memory"
                        description="View, add to, edit, or delete what’s in learned memory."
                      >
                        {isAdmin ? (
                          <Link
                            to="/admin/training"
                            onClick={onClose}
                            className="inline-flex h-8 items-center rounded-lg border border-border bg-secondary/70 px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
                          >
                            Open
                          </Link>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toast.info("Your personal memory is currently empty.")}
                          >
                            Open
                          </Button>
                        )}
                      </SettingRow>
                    </div>
                  </div>
                )}

                {/* 5. CAPABILITIES */}
                {activeTab === "capabilities" && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="mb-2 text-sm font-semibold text-foreground">Capabilities</h2>
                      <SettingRow title="Charts and diagrams in chat">
                        <Switch
                          checked={prefs.chartsInChat}
                          onCheckedChange={(v) => setPref("chartsInChat", v)}
                        />
                      </SettingRow>
                      <SettingRow title="Create and edit files">
                        <Switch
                          checked={prefs.createEditFiles}
                          onCheckedChange={(v) => setPref("createEditFiles", v)}
                        />
                      </SettingRow>
                      <div className="pl-4">
                        <SettingRow
                          title="Use the internet while making files"
                          description="Allow Hive to look up libraries and web references for data analysis and file processing."
                        >
                          <Switch
                            checked={prefs.internetWhileMakingFiles}
                            onCheckedChange={(v) => setPref("internetWhileMakingFiles", v)}
                          />
                        </SettingRow>
                      </div>
                    </div>

                    <div>
                      <h2 className="mb-2 text-sm font-semibold text-foreground">Cloud sandboxes</h2>
                      <SettingRow
                        title="Allow API keys and sign-ins from any organization"
                        badge="Not recommended"
                        description="Malicious code could send data to someone else's account."
                      >
                        <Switch
                          checked={prefs.cloudSandboxAnyOrg}
                          onCheckedChange={(v) => setPref("cloudSandboxAnyOrg", v)}
                        />
                      </SettingRow>
                    </div>

                    <div>
                      <h2 className="mb-2 text-sm font-semibold text-foreground">Voice</h2>
                      <SettingRow title="Microphone">
                        <Select value={prefs.microphone} onValueChange={(v) => setPref("microphone", v)}>
                          <SelectTrigger className="h-8 w-40 border-transparent bg-transparent text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Same as system">Same as system</SelectItem>
                            <SelectItem value="Default microphone">Default microphone</SelectItem>
                          </SelectContent>
                        </Select>
                      </SettingRow>
                      <SettingRow title="Speakers">
                        <Select value={prefs.speakers} onValueChange={(v) => setPref("speakers", v)}>
                          <SelectTrigger className="h-8 w-40 border-transparent bg-transparent text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Same as system">Same as system</SelectItem>
                            <SelectItem value="Default speakers">Default speakers</SelectItem>
                          </SelectContent>
                        </Select>
                      </SettingRow>

                      <SettingRow
                        title="Narration voice"
                        description="Default matches Antigravity's clear AI voice — switch anytime"
                      >
                        <div className="flex items-center gap-1.5">
                          <Select
                            value={prefs.narrationVoice}
                            onValueChange={(v) => setPref("narrationVoice", v)}
                          >
                            <SelectTrigger className="h-8 w-48 bg-background/70 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="max-h-64">
                              {VOICE_PERSONAS.map((persona) => (
                                <SelectItem key={persona} value={persona}>
                                  {persona}
                                </SelectItem>
                              ))}
                              {systemVoices.map((v) => (
                                <SelectItem key={v.name} value={v.name}>
                                  {v.name} ({v.lang})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handlePreviewVoice}
                            title="Preview selected voice"
                            className="h-8 px-2.5"
                          >
                            <Volume2 size={14} />
                          </Button>
                        </div>
                      </SettingRow>

                      <SettingRow
                        title="Spoken language"
                        description="Type any major world language for spoken answers"
                      >
                        <LanguageFillBox
                          value={prefs.spokenLanguage}
                          placeholder="ex- English"
                          onCommit={(lang) => setPref("spokenLanguage", lang)}
                        />
                      </SettingRow>

                      <SettingRow
                        title="Dictation language"
                        description="Type Auto or any world language for voice input"
                      >
                        <LanguageFillBox
                          value={prefs.dictationLanguage}
                          allowAuto
                          placeholder="ex- English"
                          onCommit={(lang) => setPref("dictationLanguage", lang)}
                        />
                      </SettingRow>

                      <SettingRow title="Hold to record">
                        <Switch
                          checked={prefs.holdToRecord}
                          onCheckedChange={(v) => setPref("holdToRecord", v)}
                        />
                      </SettingRow>

                      <SettingRow title="Style">
                        <Select value={prefs.voiceStyle} onValueChange={(v) => setPref("voiceStyle", v)}>
                          <SelectTrigger className="h-8 w-32 border-transparent bg-transparent text-xs hover:bg-secondary/60">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {VOICE_STYLES.map((style) => (
                              <SelectItem key={style} value={style}>
                                {style}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </SettingRow>

                      <SettingRow title="Speed">
                        <Select value={prefs.voiceSpeed} onValueChange={(v) => setPref("voiceSpeed", v)}>
                          <SelectTrigger className="h-8 w-32 border-transparent bg-transparent text-xs hover:bg-secondary/60">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Slow">Slow</SelectItem>
                            <SelectItem value="Normal">Normal</SelectItem>
                            <SelectItem value="Fast">Fast</SelectItem>
                          </SelectContent>
                        </Select>
                      </SettingRow>
                    </div>

                    <div>
                      <div className="mb-2 flex items-center gap-2">
                        <h2 className="text-sm font-semibold text-foreground">Computer use</h2>
                        <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                          Beta
                        </span>
                      </div>
                      <SettingRow
                        title="Enable computer use"
                        description="Hive can see and assist with the apps you allow."
                      >
                        <Switch
                          checked={prefs.computerUse}
                          onCheckedChange={(v) => setPref("computerUse", v)}
                        />
                      </SettingRow>
                    </div>

                    <div>
                      <h2 className="mb-2 text-sm font-semibold text-foreground">Advanced</h2>
                      <SettingRow title="Connectors in new chats">
                        <Select
                          value={prefs.connectorsInNewChats}
                          onValueChange={(v) => setPref("connectorsInNewChats", v)}
                        >
                          <SelectTrigger className="h-8 w-52 border-transparent bg-transparent text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Only when a chat needs them">
                              Only when a chat needs them
                            </SelectItem>
                            <SelectItem value="Always">Always</SelectItem>
                            <SelectItem value="Ask first">Ask first</SelectItem>
                          </SelectContent>
                        </Select>
                      </SettingRow>
                      <SettingRow title="Suggest connectors when they'd help">
                        <Switch
                          checked={prefs.suggestConnectors}
                          onCheckedChange={(v) => setPref("suggestConnectors", v)}
                        />
                      </SettingRow>
                      <SettingRow
                        title="Switch models when a message is flagged"
                        description="When off, the session pauses."
                      >
                        <Switch
                          checked={prefs.switchModelsWhenFlagged}
                          onCheckedChange={(v) => setPref("switchModelsWhenFlagged", v)}
                        />
                      </SettingRow>
                    </div>
                  </div>
                )}

                {/* 6. NOTIFICATIONS */}
                {activeTab === "notifications" && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="mb-2 text-sm font-semibold text-foreground">Push notifications</h2>
                      <SettingRow title="Finished responses">
                        <Switch
                          checked={prefs.pushFinishedResponses}
                          onCheckedChange={(v) => setPref("pushFinishedResponses", v)}
                        />
                      </SettingRow>
                      <SettingRow title="Questions and permission requests in chats and meetings">
                        <Switch
                          checked={prefs.pushQuestionsPermissions}
                          onCheckedChange={(v) => setPref("pushQuestionsPermissions", v)}
                        />
                      </SettingRow>
                    </div>

                    <div>
                      <h2 className="mb-2 text-sm font-semibold text-foreground">Email notifications</h2>
                      <SettingRow title="Mentions and replies">
                        <Switch
                          checked={prefs.emailMentionsReplies}
                          onCheckedChange={(v) => setPref("emailMentionsReplies", v)}
                        />
                      </SettingRow>
                      <SettingRow
                        title="Comments on your artifacts"
                        description='When someone comments on an artifact you own, even if you are not mentioned.'
                      >
                        <Switch
                          checked={prefs.emailArtifactComments}
                          onCheckedChange={(v) => setPref("emailArtifactComments", v)}
                        />
                      </SettingRow>
                      <SettingRow title="Artifacts shared with you">
                        <Switch
                          checked={prefs.emailArtifactShares}
                          onCheckedChange={(v) => setPref("emailArtifactShares", v)}
                        />
                      </SettingRow>
                    </div>
                  </div>
                )}

                {/* 7. PRIVACY */}
                {activeTab === "privacy" && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h2 className="text-sm font-semibold text-foreground">Privacy</h2>
                      <p className="text-xs text-muted-foreground">
                        Hive believes in transparent data practices. Learn how your information is protected.
                      </p>
                      <div className="divide-y divide-border/50 pt-1">
                        {["How we protect your data", "How we use your data"].map((label) => (
                          <button
                            key={label}
                            type="button"
                            onClick={() => toast.info("Your data is stored privately in your Supabase project.")}
                            className="flex w-full items-center justify-between py-3 text-left text-sm font-medium transition-colors hover:text-accent-strong"
                          >
                            <span>{label}</span>
                            <ChevronRight size={15} className="text-muted-foreground" />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h2 className="mb-2 text-sm font-semibold text-foreground">Preferences</h2>
                      <SettingRow
                        title="Location metadata"
                        description="Uses your city or region to improve product experiences."
                      >
                        <Switch
                          checked={prefs.locationMetadata}
                          onCheckedChange={(v) => setPref("locationMetadata", v)}
                        />
                      </SettingRow>
                      <SettingRow title="Your privacy choices">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">All cookies on</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toast.info("Only essential local preferences are stored.")}
                          >
                            Manage
                          </Button>
                        </div>
                      </SettingRow>
                      <SettingRow
                        title="Help improve our AI models"
                        description="Allow your feedback and Teach Hive corrections to train and improve Hive AI."
                      >
                        <Switch
                          checked={prefs.helpImproveModels}
                          onCheckedChange={(v) => setPref("helpImproveModels", v)}
                        />
                      </SettingRow>
                    </div>

                    <div>
                      <h2 className="mb-2 text-sm font-semibold text-foreground">Your data</h2>
                      <SettingRow title="Export data">
                        <Button variant="outline" size="sm" onClick={handleExportData}>
                          Export data
                        </Button>
                      </SettingRow>
                      {[
                        "Shared chats",
                        "Shared artifacts",
                        "Uploaded files",
                        "Your feedback",
                        "Quick write",
                        "Memory preferences",
                      ].map((item) => (
                        <SettingRow key={item} title={item}>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toast.info(`No saved ${item.toLowerCase()} to manage yet.`)}
                          >
                            Manage
                          </Button>
                        </SettingRow>
                      ))}
                      <SettingRow
                        title="Delete sessions stored by Hive"
                        description="Permanently clears your local saved chat history on this device."
                      >
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            const scope = user?.id || "guest";
                            localStorage.removeItem(`hive_recent_${scope}`);
                            toast.success("Cleared local chat sessions.");
                          }}
                        >
                          Delete...
                        </Button>
                      </SettingRow>
                    </div>
                  </div>
                )}

                {/* 8. WELLBEING */}
                {activeTab === "wellbeing" && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="mb-2 text-sm font-semibold text-foreground">Time and focus</h2>

                      <div className="border-b border-border/50 py-3.5">
                        <div className="flex items-center justify-between gap-4">
                          <div className="space-y-0.5">
                            <p className="text-sm font-medium text-foreground">Break reminders</p>
                            <p className="text-xs text-muted-foreground">
                              {prefs.breakReminderEnabled
                                ? `Active — Hive will remind you every ${prefs.breakInterval || "45"} ${prefs.breakUnit}.`
                                : "Get a nudge to take a break from Hive. Set any custom interval below."}
                            </p>
                          </div>
                          <Switch
                            checked={prefs.breakReminderEnabled}
                            onCheckedChange={(v) => {
                              setPref("breakReminderEnabled", v);
                              if (v) {
                                toast.success(
                                  `Break reminders enabled (every ${prefs.breakInterval || "45"} ${prefs.breakUnit})`
                                );
                              }
                            }}
                          />
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span className="text-xs text-muted-foreground">Remind me every</span>
                          <Input
                            type="number"
                            min={1}
                            max={480}
                            value={prefs.breakInterval}
                            onChange={(e) => {
                              const cleaned = e.target.value.replace(/[^0-9]/g, "");
                              setPref("breakInterval", cleaned);
                            }}
                            onBlur={() => {
                              const num = parseInt(prefs.breakInterval, 10);
                              if (Number.isNaN(num) || num < 1) setPref("breakInterval", "30");
                              else if (num > 480) setPref("breakInterval", "480");
                            }}
                            aria-label="Break reminder interval"
                            className="h-8 w-20 bg-background/70 text-center text-xs"
                          />
                          <Select
                            value={prefs.breakUnit}
                            onValueChange={(v) => setPref("breakUnit", v as "min" | "hours")}
                          >
                            <SelectTrigger className="h-8 w-24 bg-background/70 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="min">min</SelectItem>
                              <SelectItem value="hours">hours</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="border-b border-border/50 py-3.5">
                        <p className="text-sm font-medium text-foreground">Quiet hours</p>
                        <p className="mb-3 text-xs text-muted-foreground">
                          Choose which days to pause nudges and set your quiet window.
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          {DAY_LABELS.map((day, idx) => {
                            const active = prefs.quietDays.includes(idx);
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  const next = active
                                    ? prefs.quietDays.filter((d) => d !== idx)
                                    : [...prefs.quietDays, idx].sort((a, b) => a - b);
                                  setPref("quietDays", next);
                                }}
                                className={cn(
                                  "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-medium transition-all duration-150 active:scale-90",
                                  active
                                    ? "border-accent bg-accent text-accent-foreground"
                                    : "border-border bg-secondary/60 text-muted-foreground hover:text-foreground"
                                )}
                              >
                                {day}
                              </button>
                            );
                          })}

                          <button
                            type="button"
                            onClick={() => setPref("quietDays", allDaysSelected ? [] : ALL_DAYS)}
                            title={allDaysSelected ? "Clear all days" : "Select all days"}
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-full border text-[11px] font-semibold transition-all duration-150 active:scale-90",
                              allDaysSelected
                                ? "border-accent bg-accent text-accent-foreground"
                                : "border-border bg-secondary/60 text-muted-foreground hover:text-foreground"
                            )}
                          >
                            All
                          </button>
                        </div>

                        {prefs.quietDays.length > 0 && (
                          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span>From</span>
                            <Input
                              type="time"
                              value={prefs.quietStart}
                              onChange={(e) => setPref("quietStart", e.target.value)}
                              className="h-8 w-28 bg-background/70 text-xs text-foreground"
                            />
                            <span>to</span>
                            <Input
                              type="time"
                              value={prefs.quietEnd}
                              onChange={(e) => setPref("quietEnd", e.target.value)}
                              className="h-8 w-28 bg-background/70 text-xs text-foreground"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h2 className="mb-2 text-sm font-semibold text-foreground">Reflect</h2>
                      <SettingRow
                        title="Your report"
                        description="Look back on what you used Hive for and how you worked with it."
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            toast.info("Your weekly Hive focus report will appear once you log more chats.")
                          }
                        >
                          View
                        </Button>
                      </SettingRow>
                    </div>
                  </div>
                )}

                {/* 9. PLUGINS */}
                {activeTab === "plugins" && (
                  <div className="space-y-4">
                    <h2 className="text-sm font-semibold text-foreground">Plugins &amp; Local Engine</h2>
                    <div className="rounded-xl border border-border/70 bg-background/50 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            Local Python Hive AI Server
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {localServerUrl
                              ? `Connected URL: ${localServerUrl}`
                              : "Not connected yet (configure in /admin/training)."}
                          </p>
                        </div>
                        {isAdmin ? (
                          <Link
                            to="/admin/training"
                            onClick={onClose}
                            className="rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary/80"
                          >
                            Configure
                          </Link>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] text-muted-foreground">
                            <Lock size={11} /> Owner only
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* 10. CODE */}
                {activeTab === "code" && (
                  <div className="space-y-4">
                    <div className="flex flex-col justify-between gap-5 rounded-2xl border border-border/80 bg-background/70 p-5 sm:flex-row sm:items-center">
                      <div className="space-y-3">
                        <div>
                          <h2 className="text-base font-semibold text-foreground">Hive Code</h2>
                          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                            Hive understands your codebase and helps you build, debug, and ship faster.
                            {isAdmin
                              ? " Owner Pro access is active on your account."
                              : " Paid plans are currently locked for new accounts."}
                          </p>
                        </div>
                        {isAdmin ? (
                          <Button
                            size="sm"
                            onClick={() => {
                              toast.success("Hive Code is unlocked for your Owner account!");
                              onClose();
                            }}
                            className="bg-accent text-accent-foreground hover:bg-hive-amber"
                          >
                            Open Hive Code
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={lockedPlanNotice}
                            className="gap-1.5"
                          >
                            <Lock size={13} />
                            Upgrade to Pro, Max, or Ultra
                          </Button>
                        )}
                      </div>

                      <div className="w-full max-w-[200px] shrink-0 rounded-xl border border-border/70 bg-[#1A1A1F] p-3 font-mono text-[10px] text-[#F0D9B5] shadow-inner">
                        <div className="mb-2 flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-red-500/80" />
                          <span className="h-2 w-2 rounded-full bg-yellow-400/80" />
                          <span className="h-2 w-2 rounded-full bg-green-500/80" />
                        </div>
                        <div className="flex items-center gap-1.5 text-[#F4A62A]">
                          <Terminal size={11} />
                          <span>hive-ai serve</span>
                        </div>
                        <p className="mt-1 text-[9px] text-[#A678B9]">
                          &gt; Ready on 127.0.0.1:8000
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 11. DESKTOP APP */}
                {activeTab === "desktop" && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="mb-2 text-sm font-semibold text-foreground">Desktop app</h2>
                      <SettingRow title="Desktop app version">
                        <span className="font-mono text-xs text-muted-foreground">1.0.0-web</span>
                      </SettingRow>
                      <SettingRow title="Release channel">
                        <Select
                          value={prefs.releaseChannel}
                          onValueChange={(v) => setPref("releaseChannel", v)}
                        >
                          <SelectTrigger className="h-8 w-28 bg-background/70 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Stable">Stable</SelectItem>
                            <SelectItem value="Beta">Beta</SelectItem>
                          </SelectContent>
                        </Select>
                      </SettingRow>
                      <SettingRow title="Run on startup">
                        <Switch
                          checked={prefs.runOnStartup}
                          onCheckedChange={(v) => setPref("runOnStartup", v)}
                        />
                      </SettingRow>
                      <SettingRow
                        title="Quick Entry keyboard shortcut"
                        description="Quickly open Hive from anywhere."
                      >
                        <kbd className="rounded-lg border border-border bg-background/80 px-3 py-1 font-mono text-xs">
                          {prefs.quickEntryShortcut}
                        </kbd>
                      </SettingRow>
                      <SettingRow title="Start or stop dictation in Hive">
                        <Select
                          value={prefs.dictationShortcut}
                          onValueChange={(v) => setPref("dictationShortcut", v)}
                        >
                          <SelectTrigger className="h-8 w-28 bg-background/70 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Ctrl+D">Ctrl+D</SelectItem>
                            <SelectItem value="Ctrl+Shift+V">Ctrl+Shift+V</SelectItem>
                          </SelectContent>
                        </Select>
                      </SettingRow>
                      <SettingRow title="Keyboard shortcuts">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toast.info("Press Ctrl+/ in chat to view all shortcuts.")}
                        >
                          Manage
                        </Button>
                      </SettingRow>
                      <SettingRow title="Keep Hive running in the system tray">
                        <Switch
                          checked={prefs.keepInSystemTray}
                          onCheckedChange={(v) => setPref("keepInSystemTray", v)}
                        />
                      </SettingRow>
                      <SettingRow
                        title="Keep computer awake"
                        description="Closing the lid still puts it to sleep."
                      >
                        <Switch
                          checked={prefs.keepComputerAwake}
                          onCheckedChange={(v) => setPref("keepComputerAwake", v)}
                        />
                      </SettingRow>
                      <SettingRow title="Pause downloads on metered connections">
                        <Switch
                          checked={prefs.pauseMeteredDownloads}
                          onCheckedChange={(v) => setPref("pauseMeteredDownloads", v)}
                        />
                      </SettingRow>
                      <SettingRow title="Ask where to save downloads">
                        <Switch
                          checked={prefs.askWhereToSave}
                          onCheckedChange={(v) => setPref("askWhereToSave", v)}
                        />
                      </SettingRow>
                      <SettingRow title="Space Hive uses on this computer">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toast.info("Hive web storage is using under 1 MB.")}
                        >
                          Manage
                        </Button>
                      </SettingRow>
                      <SettingRow
                        title="Broadcast mode"
                        badge="Beta"
                        description="Hide email addresses, payment settings, and API keys on screen."
                      >
                        <Switch
                          checked={prefs.broadcastMode}
                          onCheckedChange={(v) => setPref("broadcastMode", v)}
                        />
                      </SettingRow>
                    </div>

                    <div>
                      <div className="mb-2 flex items-center gap-2">
                        <h2 className="text-sm font-semibold text-foreground">Quick write</h2>
                        <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                          Beta
                        </span>
                      </div>
                      <SettingRow
                        title="Dictate anywhere"
                        description="Hold a key in almost any app and talk. What you say is typed at your cursor."
                      >
                        <Switch
                          checked={prefs.dictateAnywhere}
                          onCheckedChange={(v) => setPref("dictateAnywhere", v)}
                        />
                      </SettingRow>
                      <SettingRow
                        title="Extensions"
                        description="Allow Hive to directly interact with apps, data, and tools on your computer."
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toast.info("Hive desktop extensions are coming soon.")}
                        >
                          Manage
                        </Button>
                      </SettingRow>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default AccountSettingsView;
