import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Camera,
  Check,
  Copy,
  Loader2,
  LogIn,
  Moon,
  Palette,
  Shield,
  Sparkles,
  Sun,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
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

interface AccountSettingsViewProps {
  onClose: () => void;
}

const SEASONAL_STORAGE_KEY = "hive_seasonal_themes";

function getSavedSeasonalEnabled(): boolean {
  try {
    return localStorage.getItem(SEASONAL_STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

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

const ALLOWED_AVATAR_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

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

const AccountSettingsView = ({ onClose }: AccountSettingsViewProps) => {
  const { user, isLoading: authLoading } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState("");
  const [nickname, setNickname] = useState("");
  const [greetByName, setGreetByName] = useState(true);
  const [workRole, setWorkRole] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [palette, setPalette] = useState<PaletteId>(() => getSavedUserTheme().palette);
  const [mode, setMode] = useState<ThemeMode>(() => getSavedUserTheme().mode);
  const [seasonalEnabled, setSeasonalEnabled] = useState<boolean>(() =>
    getSavedSeasonalEnabled()
  );

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingEmail, setSavingEmail] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [signingOutAll, setSigningOutAll] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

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
    setMode((meta.theme_mode as ThemeMode) || saved.mode);

    if (typeof meta.seasonal_themes_enabled === "boolean") {
      setSeasonalEnabled(meta.seasonal_themes_enabled);
    }
  }, [user]);

  const updateMeta = async (patch: Record<string, unknown>, successMsg?: string) => {
    if (!user) return;
    const { error } = await supabase.auth.updateUser({ data: patch });
    if (error) {
      toast.error(error.message);
      return;
    }
    if (successMsg) toast.success(successMsg);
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
      toast.success("Verification email sent! Check your inbox to confirm the new address.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not update email.");
    } finally {
      setSavingEmail(false);
    }
  };

  const handleThemeChange = async (nextPalette: PaletteId, nextMode: ThemeMode) => {
    setPalette(nextPalette);
    setMode(nextMode);
    applyUserTheme(nextPalette, nextMode, true);
    if (user) {
      await supabase.auth.updateUser({
        data: { theme_palette: nextPalette, theme_mode: nextMode },
      });
    }
  };

  const handleSeasonalToggle = async (checked: boolean) => {
    setSeasonalEnabled(checked);
    try {
      localStorage.setItem(SEASONAL_STORAGE_KEY, checked ? "on" : "off");
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent("hive-seasonal-change", { detail: checked }));
    if (user) {
      await supabase.auth.updateUser({
        data: { seasonal_themes_enabled: checked },
      });
    }
    toast.success(checked ? "Seasonal themes turned on." : "Seasonal themes turned off.");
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

  const initial = (nickname || fullName || user?.email || "A").charAt(0).toUpperCase();

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-8 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Profile &amp; Settings</h1>
          <p className="text-sm text-muted-foreground">
            Personalize your Hive profile, theme, and security settings.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onClose}>
          Close
        </Button>
      </div>

      {/* Sign-in prompt for guests */}
      {!user && !authLoading && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-hive-tan bg-card p-5">
          <p className="text-sm text-muted-foreground">
            Sign in to edit your name, email, profile photo, and security settings. You can still
            customize your local theme below.
          </p>
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-medium text-accent-foreground transition-colors hover:bg-hive-amber"
          >
            <LogIn size={16} />
            Sign in
          </Link>
        </div>
      )}

      {/* Profile Section */}
      {user && (
        <section className="space-y-1">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">Profile</h2>
            <Button size="sm" onClick={handleSaveProfile} disabled={savingProfile}>
              {savingProfile ? "Saving..." : "Save changes"}
            </Button>
          </div>

          <div className="divide-y divide-border rounded-2xl border border-hive-tan bg-card px-5">
            {/* Profile photo */}
            <div className="flex items-center justify-between gap-4 py-4">
              <div>
                <p className="text-sm font-medium text-foreground">Profile photo</p>
                <p className="text-xs text-muted-foreground">
                  Click the circle to upload a new photo (max 3 MB)
                </p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleAvatarUpload(file);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={() => fileInputRef.current?.click()}
                  className="group relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-accent font-semibold text-accent-foreground shadow-sm transition-transform hover:scale-105"
                  title="Change profile photo"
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
            </div>

            {/* Full name */}
            <div className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
              <label htmlFor="hive-full-name" className="text-sm font-medium text-foreground">
                Full name
              </label>
              <Input
                id="hive-full-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="bg-background sm:w-72"
              />
            </div>

            {/* What should Hive call you? */}
            <div className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
              <label htmlFor="hive-nickname" className="text-sm font-medium text-foreground">
                What should Hive call you?
              </label>
              <Input
                id="hive-nickname"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="First name or nickname"
                className="bg-background sm:w-72"
              />
            </div>

            {/* Greet you by name toggle */}
            <div className="flex items-center justify-between gap-4 py-4">
              <label htmlFor="hive-greet-toggle" className="text-sm font-medium text-foreground">
                Greet you by name in this app
              </label>
              <Switch
                id="hive-greet-toggle"
                checked={greetByName}
                onCheckedChange={(checked) => {
                  setGreetByName(checked);
                  updateMeta({ greet_by_name: checked });
                }}
              />
            </div>

            {/* What best describes your work? */}
            <div className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
              <span className="text-sm font-medium text-foreground">
                What best describes your work?
              </span>
              <Select
                value={workRole}
                onValueChange={(val) => {
                  setWorkRole(val);
                  updateMeta({ work_role: val });
                }}
              >
                <SelectTrigger className="bg-background sm:w-72">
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
            </div>

            {/* Email address */}
            <div className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
              <div>
                <label htmlFor="hive-email" className="text-sm font-medium text-foreground">
                  Email address
                </label>
                <p className="text-xs text-muted-foreground">Requires email confirmation</p>
              </div>
              <div className="flex items-center gap-2 sm:w-72">
                <Input
                  id="hive-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-background"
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

            {/* Organization / Account ID */}
            <div className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center">
              <span className="text-sm font-medium text-foreground">Organization ID</span>
              <div className="flex items-center gap-2">
                <code className="text-xs text-muted-foreground">{user.id}</code>
                <button
                  type="button"
                  onClick={handleCopyId}
                  aria-label="Copy Organization ID"
                  className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  {copiedId ? (
                    <Check size={15} className="text-accent-strong" />
                  ) : (
                    <Copy size={15} />
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Personal Theme & Appearance (Per-user only) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <Palette size={17} /> Personal Theme &amp; Colours
            </h2>
            <p className="text-xs text-muted-foreground">
              Saved only for your view — does not change the theme for other users.
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-muted p-1">
            <button
              type="button"
              onClick={() => handleThemeChange(palette, "light")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === "light"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Sun size={14} /> Light
            </button>
            <button
              type="button"
              onClick={() => handleThemeChange(palette, "dark")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === "dark"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Moon size={14} /> Dark
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {PALETTE_OPTIONS.map((opt) => {
            const selected = palette === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleThemeChange(opt.id, mode)}
                className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 text-left transition-all ${
                  selected
                    ? "border-accent bg-secondary/70 ring-1 ring-accent"
                    : "border-hive-tan bg-card hover:bg-secondary/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">{opt.name}</span>
                  {selected && <Check size={15} className="text-accent-strong" />}
                </div>
                <div className="flex items-center gap-1.5">
                  {opt.swatches.map((hex) => (
                    <span
                      key={hex}
                      className="h-5 w-5 rounded-full border border-border/60"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Seasonal / Festival Themes On-Off Switch (Per-user only) */}
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-hive-tan bg-card px-5 py-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-accent-strong">
              <Sparkles size={16} />
            </span>
            <div>
              <label
                htmlFor="hive-seasonal-toggle"
                className="cursor-pointer text-sm font-medium text-foreground"
              >
                Seasonal &amp; festival themes
              </label>
              <p className="text-xs text-muted-foreground">
                Automatically show festival colors &amp; decorations during holidays (Christmas,
                Diwali, Halloween, Holi, Eid, etc.). Turn off to always use your personal theme.
              </p>
            </div>
          </div>
          <Switch
            id="hive-seasonal-toggle"
            checked={seasonalEnabled}
            onCheckedChange={(checked) => void handleSeasonalToggle(checked)}
          />
        </div>
      </section>

      {/* Two-step verification & Active Sessions */}
      {user && (
        <>
          <section className="space-y-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
                <Shield size={17} /> Two-step verification
              </h2>
              <p className="text-xs text-muted-foreground">
                Add an extra layer of security when you sign in to Hive.
              </p>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-hive-tan bg-card px-5 py-4">
              <div>
                <p className="text-sm font-medium text-foreground">
                  Authenticator / verification codes
                </p>
                <p className="text-xs text-muted-foreground">Off</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  toast.info(
                    "Enable MFA (TOTP) in Supabase Dashboard → Authentication → Multi-Factor Auth to activate 2FA."
                  )
                }
              >
                Set up
              </Button>
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-base font-semibold text-foreground">Where you’re logged in</h2>
              <Button
                variant="outline"
                size="sm"
                disabled={signingOutAll}
                onClick={handleSignOutAll}
              >
                {signingOutAll ? "Logging out..." : "Log out of all devices"}
              </Button>
            </div>
            <div className="overflow-hidden rounded-2xl border border-hive-tan bg-card">
              <div className="grid grid-cols-3 border-b border-border px-5 py-2.5 text-xs font-medium text-muted-foreground">
                <span>Device</span>
                <span>Signed in</span>
                <span className="text-right">Last active</span>
              </div>
              <div className="grid grid-cols-3 items-center px-5 py-3.5 text-sm">
                <span className="font-medium text-foreground">{detectDeviceLabel()}</span>
                <span className="text-muted-foreground">
                  {formatDateTime(user.last_sign_in_at)}
                </span>
                <span className="text-right font-medium text-accent-strong">Active now</span>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default AccountSettingsView;
