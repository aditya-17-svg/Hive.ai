import { useEffect, useRef, useState } from "react";
import { Camera, Check, Loader2, Mail, Moon, Palette, Sun, User } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import AdminSheet from "@/components/admin/AdminSheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  PALETTE_OPTIONS,
  PaletteId,
  ThemeMode,
  applyUserTheme,
  getSavedUserTheme,
} from "@/lib/palette";

interface ProfileSettingsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ALLOWED_AVATAR_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const ProfileSettingsSheet = ({ open, onOpenChange }: ProfileSettingsSheetProps) => {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [palette, setPalette] = useState<PaletteId>(() => getSavedUserTheme().palette);
  const [mode, setMode] = useState<ThemeMode>(() => getSavedUserTheme().mode);

  const [savingName, setSavingName] = useState(false);
  const [savingEmail, setSavingEmail] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFullName((user.user_metadata?.full_name as string) || "");
    setEmail(user.email || "");
    setAvatarUrl((user.user_metadata?.avatar_url as string) || "");

    const saved = getSavedUserTheme();
    const metaPalette = (user.user_metadata?.theme_palette as PaletteId) || saved.palette;
    const metaMode = (user.user_metadata?.theme_mode as ThemeMode) || saved.mode;
    setPalette(metaPalette);
    setMode(metaMode);
  }, [user, open]);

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
      const publicUrl = data.publicUrl;

      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: publicUrl },
      });
      if (updateError) throw updateError;

      setAvatarUrl(publicUrl);
      toast.success("Profile picture updated!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to upload avatar.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = fullName.trim();
    if (!trimmed) {
      toast.error("Name cannot be empty.");
      return;
    }
    setSavingName(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: { full_name: trimmed },
      });
      if (error) throw error;
      toast.success("Display name updated!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update name.");
    } finally {
      setSavingName(false);
    }
  };

  const handleSaveEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || trimmed === user?.email) {
      toast.info("Enter a new email address to update.");
      return;
    }
    setSavingEmail(true);
    try {
      const { error } = await supabase.auth.updateUser({ email: trimmed });
      if (error) throw error;
      toast.success("Confirmation link sent! Check your email inbox to confirm the new address.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update email.");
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

  const initial = (fullName || user?.email || "A").charAt(0).toUpperCase();

  return (
    <AdminSheet open={open} onOpenChange={onOpenChange} title="Profile & Appearance">
      <div className="flex flex-col h-full bg-background">
        <div className="px-6 py-5 border-b border-border">
          <h2 className="text-xl font-semibold text-foreground">Profile & Appearance</h2>
          <p className="text-sm text-muted-foreground">
            Customize your account details and personal theme (only affects your view).
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
          {/* 1. Profile Picture */}
          <section className="space-y-3">
            <Label className="text-sm font-medium text-foreground">Profile Picture</Label>
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 rounded-full bg-accent flex items-center justify-center overflow-hidden border border-border shrink-0">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-accent-foreground font-semibold text-xl">{initial}</span>
                )}
              </div>
              <div className="space-y-1.5">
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
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploadingAvatar}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploadingAvatar ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Camera className="w-4 h-4 mr-2" />
                  )}
                  {uploadingAvatar ? "Uploading..." : "Change photo"}
                </Button>
                <p className="text-xs text-muted-foreground">JPG, PNG, WEBP or GIF up to 3 MB.</p>
              </div>
            </div>
          </section>

          {/* 2. Edit Name */}
          <form onSubmit={handleSaveName} className="space-y-3">
            <Label htmlFor="profile-name" className="flex items-center gap-2 text-sm font-medium">
              <User className="w-4 h-4" /> Display Name
            </Label>
            <div className="flex gap-2">
              <Input
                id="profile-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
                className="bg-background"
              />
              <Button type="submit" disabled={savingName}>
                {savingName ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>

          {/* 3. Change Email */}
          <form onSubmit={handleSaveEmail} className="space-y-3">
            <Label htmlFor="profile-email" className="flex items-center gap-2 text-sm font-medium">
              <Mail className="w-4 h-4" /> Email Address
            </Label>
            <div className="flex gap-2">
              <Input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="bg-background"
              />
              <Button type="submit" variant="outline" disabled={savingEmail}>
                {savingEmail ? "Sending..." : "Update"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Supabase will send a verification link to confirm your new email address.
            </p>
          </form>

          {/* 4. Personal Theme & Mode */}
          <section className="space-y-4 pt-2 border-t border-border">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2 text-sm font-medium">
                <Palette className="w-4 h-4" /> Personal Theme
              </Label>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-muted">
                <button
                  type="button"
                  onClick={() => handleThemeChange(palette, "light")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    mode === "light"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" /> Light
                </button>
                <button
                  type="button"
                  onClick={() => handleThemeChange(palette, "dark")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    mode === "dark"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" /> Dark
                </button>
              </div>
            </div>

            <div className="grid gap-3">
              {PALETTE_OPTIONS.map((opt) => {
                const selected = palette === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleThemeChange(opt.id, mode)}
                    className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition-all ${
                      selected
                        ? "border-accent bg-secondary/70 ring-1 ring-accent"
                        : "border-border hover:bg-secondary/40"
                    }`}
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium text-foreground flex items-center gap-2">
                        {opt.name}
                        {selected && <Check className="w-4 h-4 text-accent-strong" />}
                      </p>
                      <p className="text-xs text-muted-foreground">{opt.description}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {opt.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="w-5 h-5 rounded-full border border-border/60"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </AdminSheet>
  );
};

export default ProfileSettingsSheet;
