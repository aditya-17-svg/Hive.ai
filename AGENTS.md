
## Project rules

- Colours live as palette tokens (`--hive-*`) in `src/index.css`, mapped to the semantic tokens and exposed in `tailwind.config.ts`; components use token classes, never hex values — so a palette change is one edit.
- Accent text on light backgrounds uses `text-accent-strong`, not `text-accent` — the accent itself is too light to read as text.
- Brand pieces (logo, hexagon shapes, loaders, decorative hexagons) live in `src/components/hive/`; reuse `hexPoints` and `HexLoader` instead of drawing new hexagons or spinners — keeps the motif consistent.
- Leftover template artwork and videos get the `hive-tint` class rather than new colours per file.
- The chat workspace page is `src/pages/Chat.tsx` at `/chat`, a full-screen layout without the site Header/Footer; every "Start a chat" button links there — it mirrors the desktop app design, not the marketing layout.
- Hexagon-shaped boxes that hold content use `HexCell` (panels) or the `HEX_CLIP_*` clip-paths in `src/components/hive/hexagon.ts`; the chat side menu is a zig-zag honeycomb of `HexCell`s (alternating left/right, sized by `--hex` from `.hex-menu` in `src/index.css`), one per group, under a filled top bar (`bg-hive-sand`) shared by the menu and main headers — never a rectangular panel or a straight column.
- Each extra colouring of the whole site is served under its own path prefix, listed in `src/lib/palette.ts`, which reads the prefix once at load, sets the router basename and a palette class on `<html>`, and `src/index.css` overrides only the `--hive-*` values for that class — never duplicate pages per palette, and keep in-app links as `<Link>` so they stay inside the copy. The default palette is the plain `:root` block; changing the default means swapping values between `:root` and a palette class, and its old prefix stays listed without a class so shared links keep working.
