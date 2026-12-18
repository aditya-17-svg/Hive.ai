export type PaletteId = "default" | "palette-honey" | "palette-harbor";
export type ThemeMode = "light" | "dark";

export interface PaletteOption {
  id: PaletteId;
  name: string;
  description: string;
  swatches: [string, string, string];
}

export const PALETTE_OPTIONS: PaletteOption[] = [
  {
    id: "default",
    name: "Charcoal & Gold",
    description: "Warm cream with charcoal and honey gold",
    swatches: ["#FAF3E8", "#F4B315", "#1A141A"],
  },
  {
    id: "palette-honey",
    name: "Honey",
    description: "Golden honey warmth with deep amber",
    swatches: ["#FFF9EA", "#F2A900", "#4D2A00"],
  },
  {
    id: "palette-harbor",
    name: "Harbor",
    description: "Coastal slate blue with sunset orange",
    swatches: ["#EEE9DF", "#FFB162", "#1B2632"],
  },
];

const PALETTE_CLASSES: PaletteId[] = ["palette-honey", "palette-harbor"];
const STORAGE_PALETTE_KEY = "hive_user_palette";
const STORAGE_MODE_KEY = "hive_user_mode";

const DEFAULT_NAME = "Charcoal and gold";
const URL_PALETTES: { prefix: string; name: string; className?: PaletteId }[] = [
  { prefix: "/v1", name: "Honey", className: "palette-honey" },
  { prefix: "/v2", name: "Harbor", className: "palette-harbor" },
  { prefix: "/v3", name: DEFAULT_NAME },
];

const path = window.location.pathname;
const active = URL_PALETTES.find((p) => path === p.prefix || path.startsWith(`${p.prefix}/`));

export const PALETTE_BASENAME = active?.prefix;
export const PALETTE_NAME = active?.name ?? DEFAULT_NAME;

export function getSavedUserTheme(): { palette: PaletteId; mode: ThemeMode } {
  try {
    const savedPalette = localStorage.getItem(STORAGE_PALETTE_KEY) as PaletteId | null;
    const savedMode = localStorage.getItem(STORAGE_MODE_KEY) as ThemeMode | null;
    const validPalette: PaletteId =
      savedPalette && ["default", "palette-honey", "palette-harbor"].includes(savedPalette)
        ? savedPalette
        : active?.className ?? "default";
    const validMode: ThemeMode = savedMode === "dark" ? "dark" : "light";
    return { palette: validPalette, mode: validMode };
  } catch {
    return { palette: active?.className ?? "default", mode: "light" };
  }
}

export function applyUserTheme(palette: PaletteId, mode: ThemeMode, persist = true): void {
  const root = document.documentElement;
  PALETTE_CLASSES.forEach((cls) => root.classList.remove(cls));
  if (palette !== "default") {
    root.classList.add(palette);
  }
  root.classList.toggle("dark", mode === "dark");

  if (persist) {
    try {
      localStorage.setItem(STORAGE_PALETTE_KEY, palette);
      localStorage.setItem(STORAGE_MODE_KEY, mode);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }
}

// Apply immediately on page load so there is no flash of wrong theme
const initial = getSavedUserTheme();
applyUserTheme(initial.palette, initial.mode, false);
