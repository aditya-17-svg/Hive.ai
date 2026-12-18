/**
 * The site exists in several colourings. Each extra one is the same pages under its own
 * address prefix; the prefix picks the palette once, when the page loads.
 * A prefix without a class shows the default palette (kept so links already shared still open).
 */
const DEFAULT_NAME = "Charcoal and gold";
const PALETTES: { prefix: string; name: string; className?: string }[] = [
  { prefix: "/v1", name: "Honey", className: "palette-honey" },
  { prefix: "/v2", name: "Harbor", className: "palette-harbor" },
  { prefix: "/v3", name: DEFAULT_NAME },
];

const path = window.location.pathname;
const active = PALETTES.find((p) => path === p.prefix || path.startsWith(`${p.prefix}/`));

/** Router basename, so every in-app link stays inside the copy being viewed. */
export const PALETTE_BASENAME = active?.prefix;

/** Name of the colouring being viewed, for display. */
export const PALETTE_NAME = active?.name ?? DEFAULT_NAME;

// The class goes on <html>, where the semantic tokens are resolved from the palette.
if (active?.className) document.documentElement.classList.add(active.className);
