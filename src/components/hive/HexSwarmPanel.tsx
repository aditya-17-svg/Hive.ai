import { FormEvent, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Folder,
  MessageSquare,
  Pin,
  PinOff,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { HEX_CLIP_FLAT } from "./hexagon";

export type ExpandedHexMode = "pinned" | "recent" | null;

interface HexSwarmPanelProps {
  mode: ExpandedHexMode;
  bgColor: string;
  fgColor: string;
  accentColor: string;
  accentFg: string;
  items: string[];
  pinnedSet: Set<string>;
  onClose: () => void;
  onSelectChat: (title: string) => void;
  onTogglePin: (title: string) => void;
  onAddPinned: (title: string) => void;
  onDeleteRecent: (title: string) => void;
}

interface SwarmTile {
  id: string;
  leftPct: number;
  topPct: number;
  delay: number;
  rotateStart: number;
}

/** Builds a honeycomb grid of small swarming hexagons radiating out from the clicked parent hexagon. */
function buildSwarmTiles(originX: number, originY: number): SwarmTile[] {
  const cols = 8;
  const rows = 14;
  const tiles: SwarmTile[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const leftPct = c * 15 - 4;
      const topPct = r * 7.8 + (c % 2 === 1 ? 3.9 : 0) - 3;
      const dx = leftPct - originX;
      const dy = topPct - originY;
      const dist = Math.hypot(dx, dy);
      // Deterministic tiny jitter so it feels organically like a bee swarm
      const jitter = ((r * 13 + c * 7) % 10) * 0.008;
      const delay = Math.min(0.32, dist * 0.0026 + jitter);
      const rotateStart = (r + c) % 2 === 0 ? -22 : 22;

      tiles.push({
        id: `${r}-${c}`,
        leftPct,
        topPct,
        delay,
        rotateStart,
      });
    }
  }
  return tiles;
}

const HexSwarmPanel = ({
  mode,
  bgColor,
  fgColor,
  accentColor,
  accentFg,
  items,
  pinnedSet,
  onClose,
  onSelectChat,
  onTogglePin,
  onAddPinned,
  onDeleteRecent,
}: HexSwarmPanelProps) => {
  const [filter, setFilter] = useState("");
  const [newPin, setNewPin] = useState("");

  // Origin coordinates roughly match the Pinned hex (right-upper) vs Recent Chats hex (left-middle)
  const tiles = useMemo(
    () => (mode === "pinned" ? buildSwarmTiles(68, 34) : buildSwarmTiles(26, 48)),
    [mode]
  );

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.toLowerCase().includes(q));
  }, [items, filter]);

  const handleAddPinSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newPin.trim();
    if (!cleaned) return;
    onAddPinned(cleaned);
    setNewPin("");
  };

  return (
    <AnimatePresence>
      {mode && (
        <motion.div
          key={mode}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 1, transition: { duration: 0.34 } }}
          className="absolute inset-0 z-40 flex flex-col overflow-hidden"
        >
          {/* Solid backdrop that fades in right as the swarming hexagons finish locking together */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.22, duration: 0.22 } }}
            exit={{ opacity: 0, transition: { duration: 0.16 } }}
            style={{ backgroundColor: bgColor }}
            className="pointer-events-none absolute inset-0"
          />

          {/* Swarm of small parent-colored hexagons radiating across the whole left sidebar */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {tiles.map((tile) => (
              <motion.span
                key={tile.id}
                initial={{ scale: 0, opacity: 0, rotate: tile.rotateStart }}
                animate={{
                  scale: 1.28,
                  opacity: 1,
                  rotate: 0,
                  transition: {
                    delay: tile.delay,
                    duration: 0.34,
                    type: "spring",
                    stiffness: 260,
                    damping: 20,
                  },
                }}
                exit={{
                  scale: 0,
                  opacity: 0,
                  rotate: -tile.rotateStart,
                  transition: {
                    delay: Math.max(0, 0.2 - tile.delay * 0.6),
                    duration: 0.22,
                    ease: "easeIn",
                  },
                }}
                style={{
                  left: `${tile.leftPct}%`,
                  top: `${tile.topPct}%`,
                  width: "21%",
                  aspectRatio: "2 / 1.7320508",
                  clipPath: HEX_CLIP_FLAT,
                  backgroundColor: bgColor,
                  boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.22)",
                }}
                className="absolute origin-center"
              />
            ))}
          </div>

          {/* Expanded Panel Content */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.24, duration: 0.22 } }}
            exit={{ opacity: 0, y: 8, transition: { duration: 0.14 } }}
            style={{ color: fgColor }}
            className="relative z-10 flex min-h-0 flex-1 flex-col p-4"
          >
            {/* Header */}
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-current/20 pb-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  style={{
                    clipPath: HEX_CLIP_FLAT,
                    backgroundColor: accentColor,
                    color: accentFg,
                  }}
                  className="flex h-8 w-9 shrink-0 items-center justify-center"
                >
                  {mode === "pinned" ? <Pin size={15} /> : <MessageSquare size={15} />}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-base font-semibold leading-tight">
                    {mode === "pinned" ? "Pinned" : "Recent chats"}
                  </h2>
                  <p className="text-[11px] opacity-75">
                    {items.length} {items.length === 1 ? "item" : "items"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Back to honeycomb"
                className="inline-flex items-center gap-1 rounded-full bg-black/20 px-3 py-1.5 text-xs font-medium text-current transition-colors hover:bg-black/35"
              >
                <ArrowLeft size={14} />
                Back
              </button>
            </div>

            {/* Quick Add Pin (for Pinned panel) */}
            {mode === "pinned" && (
              <form onSubmit={handleAddPinSubmit} className="mb-3 flex gap-2">
                <input
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder="Pin a topic or project..."
                  className="min-w-0 flex-1 rounded-xl border border-current/25 bg-black/15 px-3 py-2 text-xs text-current placeholder:text-current/60 focus:border-current/50 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!newPin.trim()}
                  style={{ backgroundColor: accentColor, color: accentFg }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-xs font-medium transition-opacity hover:opacity-90 disabled:opacity-40"
                >
                  <Plus size={14} />
                  Pin
                </button>
              </form>
            )}

            {/* Quick Filter */}
            {items.length > 3 && (
              <div className="relative mb-3">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 opacity-70"
                />
                <input
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder={`Filter ${mode === "pinned" ? "pinned" : "recent chats"}...`}
                  className="w-full rounded-xl border border-current/20 bg-black/15 py-1.5 pl-8 pr-8 text-xs text-current placeholder:text-current/60 focus:border-current/45 focus:outline-none"
                />
                {filter && (
                  <button
                    type="button"
                    onClick={() => setFilter("")}
                    aria-label="Clear filter"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-75 hover:opacity-100"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            )}

            {/* Full Scrollable List */}
            <div className="flex-1 overflow-y-auto pr-1 [scrollbar-width:thin]">
              {filtered.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center px-4 py-12 text-center opacity-80">
                  {mode === "pinned" ? (
                    <>
                      <Pin size={26} className="mb-2 opacity-70" />
                      <p className="text-sm font-medium">No pinned items yet</p>
                      <p className="mt-1 text-xs opacity-75">
                        Add one above or pin any chat from Recent chats.
                      </p>
                    </>
                  ) : (
                    <>
                      <MessageSquare size={26} className="mb-2 opacity-70" />
                      <p className="text-sm font-medium">
                        {filter ? "No matching chats" : "No recent chats yet"}
                      </p>
                      <p className="mt-1 text-xs opacity-75">
                        {filter
                          ? "Try a different keyword."
                          : "Start asking Hive questions and your chats will appear here."}
                      </p>
                    </>
                  )}
                </div>
              ) : (
                <ul className="space-y-1.5">
                  {filtered.map((item) => {
                    const isPinned = pinnedSet.has(item);
                    return (
                      <li
                        key={item}
                        className="group flex items-center gap-1.5 rounded-xl bg-black/15 px-2.5 py-2 transition-colors hover:bg-black/25"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectChat(item);
                            onClose();
                          }}
                          className="flex min-w-0 flex-1 items-center gap-2.5 text-left text-xs font-medium"
                        >
                          {mode === "pinned" ? (
                            <Folder size={14} className="shrink-0 opacity-85" />
                          ) : (
                            <MessageSquare size={14} className="shrink-0 opacity-85" />
                          )}
                          <span className="truncate">{item}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onTogglePin(item)}
                          title={isPinned ? "Unpin" : "Pin"}
                          aria-label={isPinned ? `Unpin ${item}` : `Pin ${item}`}
                          className="rounded-lg p-1.5 opacity-70 transition-opacity hover:bg-black/20 hover:opacity-100"
                        >
                          {isPinned ? <PinOff size={13} /> : <Pin size={13} />}
                        </button>

                        {mode === "recent" && (
                          <button
                            type="button"
                            onClick={() => onDeleteRecent(item)}
                            title="Delete from recent"
                            aria-label={`Delete ${item}`}
                            className="rounded-lg p-1.5 opacity-60 transition-opacity hover:bg-black/20 hover:opacity-100"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default HexSwarmPanel;
