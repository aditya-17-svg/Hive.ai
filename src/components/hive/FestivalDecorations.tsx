import { motion, useReducedMotion } from "framer-motion";

export type FestivalId =
  | "christmas"
  | "diwali"
  | "halloween"
  | "holi"
  | "eid"
  | "makar-sankranti"
  | "day-of-the-dead"
  | "pongal"
  | "guru-nanak-jayanti"
  | "easter"
  | "hanukkah";

export interface FestivalInfo {
  id: FestivalId;
  label: string;
  greetings: string[];
}

const FESTIVALS: Record<FestivalId, FestivalInfo> = {
  christmas: {
    id: "christmas",
    label: "Christmas",
    greetings: ["Merry Christmas", "Happy Holidays", "Season's greetings"],
  },
  diwali: {
    id: "diwali",
    label: "Diwali",
    greetings: ["Happy Diwali", "Wishing you a bright and joyful Diwali"],
  },
  halloween: {
    id: "halloween",
    label: "Halloween",
    greetings: ["Happy Halloween", "Spooky greetings"],
  },
  holi: {
    id: "holi",
    label: "Holi",
    greetings: ["Happy Holi", "Wishing you a colorful Holi"],
  },
  eid: {
    id: "eid",
    label: "Eid",
    greetings: ["Eid Mubarak", "Wishing you a blessed Eid"],
  },
  "makar-sankranti": {
    id: "makar-sankranti",
    label: "Makar Sankranti",
    greetings: ["Happy Makar Sankranti", "Wishing you soaring heights this Sankranti"],
  },
  "day-of-the-dead": {
    id: "day-of-the-dead",
    label: "Día de los Muertos",
    greetings: ["Feliz Día de los Muertos", "Warm wishes this Day of the Dead"],
  },
  pongal: {
    id: "pongal",
    label: "Pongal",
    greetings: ["Happy Pongal", "Wishing you abundance this Pongal"],
  },
  "guru-nanak-jayanti": {
    id: "guru-nanak-jayanti",
    label: "Guru Nanak Jayanti",
    greetings: ["Happy Guru Nanak Jayanti", "Warm Gurpurab wishes"],
  },
  easter: {
    id: "easter",
    label: "Easter",
    greetings: ["Happy Easter", "Wishing you a joyful Easter"],
  },
  hanukkah: {
    id: "hanukkah",
    label: "Hanukkah",
    greetings: ["Happy Hanukkah", "Chag Sameach"],
  },
};

function inRange(m: number, d: number, sm: number, sd: number, em: number, ed: number): boolean {
  const cur = m * 100 + d;
  const start = sm * 100 + sd;
  const end = em * 100 + ed;
  if (start <= end) return cur >= start && cur <= end;
  return cur >= start || cur <= end;
}

export function detectActiveFestival(
  now: Date = new Date(),
  override?: string | null
): FestivalInfo | null {
  if (override) {
    const key = override.trim().toLowerCase() as FestivalId;
    if (key in FESTIVALS) return FESTIVALS[key];
  }

  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const d = now.getDate();

  // Makar Sankranti (Jan 11 – Jan 14) & Pongal (Jan 15 – Jan 18)
  if (inRange(m, d, 1, 11, 1, 14)) return FESTIVALS["makar-sankranti"];
  if (inRange(m, d, 1, 15, 1, 18)) return FESTIVALS.pongal;

  // Holi (2026–2030 lunar dates)
  if (
    (y === 2026 && inRange(m, d, 3, 1, 3, 6)) ||
    (y === 2027 && inRange(m, d, 3, 19, 3, 24)) ||
    (y === 2028 && inRange(m, d, 3, 8, 3, 13)) ||
    (y === 2029 && inRange(m, d, 2, 26, 3, 3)) ||
    (y === 2030 && inRange(m, d, 3, 17, 3, 22))
  ) {
    return FESTIVALS.holi;
  }

  // Eid al-Fitr & Eid al-Adha (2026–2029 lunar dates)
  if (
    (y === 2026 && (inRange(m, d, 3, 18, 3, 22) || inRange(m, d, 5, 25, 5, 29))) ||
    (y === 2027 && (inRange(m, d, 3, 8, 3, 12) || inRange(m, d, 5, 15, 5, 19))) ||
    (y === 2028 && (inRange(m, d, 2, 25, 2, 29) || inRange(m, d, 5, 3, 5, 7))) ||
    (y === 2029 && (inRange(m, d, 2, 13, 2, 17) || inRange(m, d, 4, 22, 4, 26)))
  ) {
    return FESTIVALS.eid;
  }

  // Easter (2026–2029)
  if (
    (y === 2026 && inRange(m, d, 4, 1, 4, 7)) ||
    (y === 2027 && inRange(m, d, 3, 25, 3, 30)) ||
    (y === 2028 && inRange(m, d, 4, 13, 4, 18)) ||
    (y === 2029 && inRange(m, d, 3, 29, 4, 3))
  ) {
    return FESTIVALS.easter;
  }

  // Diwali (2026–2030)
  if (
    (y === 2026 && inRange(m, d, 11, 5, 11, 11)) ||
    (y === 2027 && inRange(m, d, 10, 26, 10, 30)) ||
    (y === 2028 && inRange(m, d, 10, 14, 10, 19)) ||
    (y === 2029 && inRange(m, d, 11, 2, 11, 7)) ||
    (y === 2030 && inRange(m, d, 10, 23, 10, 28))
  ) {
    return FESTIVALS.diwali;
  }

  // Halloween (Oct 20 – Oct 31)
  if (inRange(m, d, 10, 20, 10, 31)) return FESTIVALS.halloween;

  // Day of the Dead (Nov 1 – Nov 3)
  if (inRange(m, d, 11, 1, 11, 3)) return FESTIVALS["day-of-the-dead"];

  // Guru Nanak Jayanti (2026–2029)
  if (
    (y === 2026 && inRange(m, d, 11, 22, 11, 26)) ||
    (y === 2027 && inRange(m, d, 11, 12, 11, 16)) ||
    (y === 2028 && inRange(m, d, 11, 1, 11, 4)) ||
    (y === 2029 && inRange(m, d, 11, 19, 11, 23))
  ) {
    return FESTIVALS["guru-nanak-jayanti"];
  }

  // Hanukkah (2026–2029)
  if (
    (y === 2026 && inRange(m, d, 12, 4, 12, 12)) ||
    (y === 2027 && inRange(m, d, 12, 25, 1, 1)) ||
    (y === 2028 && inRange(m, d, 12, 12, 12, 20)) ||
    (y === 2029 && inRange(m, d, 12, 1, 12, 9))
  ) {
    return FESTIVALS.hanukkah;
  }

  // Christmas (Dec 13 – Dec 27)
  if (inRange(m, d, 12, 13, 12, 27)) return FESTIVALS.christmas;

  return null;
}

/* ---------- Reusable Miniature SVG Charms ---------- */

const PumpkinSvg = ({ className = "h-9 w-9" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none">
    <path d="M31 15 C31 9, 36 7, 38 11" stroke="#4D7C0F" strokeWidth="4" strokeLinecap="round" />
    <ellipse cx="22" cy="36" rx="13" ry="18" fill="#EA580C" />
    <ellipse cx="42" cy="36" rx="13" ry="18" fill="#EA580C" />
    <ellipse cx="32" cy="37" rx="14" ry="19" fill="#F97316" />
    <polygon points="23,31 27,26 30,31" fill="#FEF08A" />
    <polygon points="34,31 37,26 41,31" fill="#FEF08A" />
    <path d="M22 41 Q27 46 32 42 Q37 46 42 41 Q37 49 32 47 Q27 49 22 41 Z" fill="#FEF08A" />
  </svg>
);

const ChristmasTreeSvg = ({ className = "h-10 w-10" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none">
    <rect x="28" y="49" width="8" height="10" rx="2" fill="#78350F" />
    <polygon points="32,12 14,34 50,34" fill="#15803D" />
    <polygon points="32,21 11,43 53,43" fill="#166534" />
    <polygon points="32,30 9,51 55,51" fill="#14532D" />
    <polygon points="32,5 34.2,10.2 39.8,10.6 35.5,14.2 36.8,19.6 32,16.7 27.2,19.6 28.5,14.2 24.2,10.6 29.8,10.2" fill="#FACC15" />
    <circle cx="26" cy="31" r="2.6" fill="#EF4444" />
    <circle cx="38" cy="38" r="2.6" fill="#FACC15" />
    <circle cx="24" cy="45" r="2.6" fill="#38BDF8" />
    <circle cx="40" cy="47" r="2.6" fill="#EF4444" />
  </svg>
);

const DiyaSvg = ({ className = "h-9 w-9" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none">
    <path d="M32 10 C38 20, 38 28, 32 32 C26 28, 26 20, 32 10 Z" fill="#F59E0B">
      <animate attributeName="opacity" values="0.85;1;0.85" dur="1.4s" repeatCount="indefinite" />
    </path>
    <path d="M32 16 C35 22, 35 27, 32 30 C29 27, 29 22, 32 16 Z" fill="#FEF08A" />
    <path d="M12 36 Q32 43 52 36 Q46 53 32 54 Q18 53 12 36 Z" fill="#B45309" />
    <path d="M16 37 Q32 42 48 37" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

const KiteSvg = ({ className = "h-10 w-10" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none">
    <polygon points="32,8 52,28 32,48 12,28" fill="#F97316" />
    <polygon points="32,8 52,28 32,28" fill="#FACC15" />
    <polygon points="32,28 12,28 32,48" fill="#EC4899" />
    <path d="M32 48 Q26 55 34 60" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const PongalPotSvg = ({ className = "h-10 w-10" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none">
    <path d="M22 22 C24 14, 30 14, 32 19 C34 13, 40 14, 42 22 Z" fill="#FFFBEB" />
    <ellipse cx="32" cy="40" rx="17" ry="15" fill="#C2410C" />
    <rect x="21" y="21" width="22" height="6" rx="3" fill="#9A3412" />
    <path d="M17 38 Q32 44 47 38" stroke="#FACC15" strokeWidth="3" strokeDasharray="4 4" />
  </svg>
);

const LanternSvg = ({ className = "h-10 w-10" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none">
    <line x1="32" y1="4" x2="32" y2="14" stroke="#D97706" strokeWidth="2.5" />
    <path d="M22 20 L32 13 L42 20 Z" fill="#B45309" />
    <rect x="21" y="20" width="22" height="26" rx="5" fill="#F59E0B" fillOpacity="0.88" stroke="#92400E" strokeWidth="2" />
    <circle cx="32" cy="33" r="6" fill="#FEF08A" />
    <path d="M24 46 L40 46 L35 53 L29 53 Z" fill="#B45309" />
  </svg>
);

const SugarSkullSvg = ({ className = "h-9 w-9" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none">
    <path d="M16 28 C16 14, 48 14, 48 28 C48 37, 43 41, 42 46 L42 52 L22 52 L22 46 C21 41, 16 37, 16 28 Z" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
    <circle cx="25" cy="30" r="5" fill="#EC4899" />
    <circle cx="39" cy="30" r="5" fill="#14B8A6" />
    <polygon points="32,35 29,40 35,40" fill="#F59E0B" />
    <line x1="26" y1="46" x2="38" y2="46" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
    <circle cx="32" cy="21" r="3" fill="#F97316" />
  </svg>
);

const EasterEggSvg = ({ className = "h-9 w-9" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none">
    <path d="M32 10 C44 10, 50 28, 50 40 C50 51, 42 56, 32 56 C22 56, 14 51, 14 40 C14 28, 20 10, 32 10 Z" fill="#F9A8D4" />
    <path d="M16 34 L24 29 L32 34 L40 29 L48 34" stroke="#FEF08A" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="25" cy="43" r="3" fill="#93C5FD" />
    <circle cx="39" cy="43" r="3" fill="#86EFAC" />
  </svg>
);

const MenorahSvg = ({ className = "h-10 w-10" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none">
    <path d="M32 16 L32 54 M22 54 L42 54" stroke="#2563EB" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M12 24 C12 38, 52 38, 52 24" stroke="#2563EB" strokeWidth="2.8" fill="none" />
    <path d="M20 24 C20 33, 44 33, 44 24" stroke="#2563EB" strokeWidth="2.8" fill="none" />
    {[12, 20, 32, 44, 52].map((cx) => (
      <circle key={cx} cx={cx} cy={cx === 32 ? 12 : 20} r="2.6" fill="#FACC15">
        <animate attributeName="opacity" values="0.7;1;0.7" dur="1.3s" repeatCount="indefinite" />
      </circle>
    ))}
  </svg>
);

const HoliSplashSvg = ({ className = "h-9 w-9" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none">
    <circle cx="24" cy="28" r="11" fill="#EC4899" fillOpacity="0.82" />
    <circle cx="40" cy="26" r="10" fill="#FACC15" fillOpacity="0.85" />
    <circle cx="33" cy="40" r="11" fill="#06B6D4" fillOpacity="0.8" />
    <circle cx="17" cy="44" r="5" fill="#A855F7" fillOpacity="0.85" />
    <circle cx="48" cy="41" r="4.5" fill="#22C55E" fillOpacity="0.85" />
  </svg>
);

const GoldenLampSvg = ({ className = "h-9 w-9" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none">
    <circle cx="32" cy="24" r="14" fill="#FACC15" fillOpacity="0.22" />
    <path d="M32 12 C37 20, 37 27, 32 31 C27 27, 27 20, 32 12 Z" fill="#F59E0B" />
    <path d="M16 36 Q32 42 48 36 L42 50 L22 50 Z" fill="#D97706" />
  </svg>
);

/* ---------- Ambient Particle Config per Festival ---------- */
const PARTICLE_COLORS: Record<FestivalId, string[]> = {
  christmas: ["#FFFFFF", "#E0F2FE", "#FDE68A"],
  diwali: ["#FACC15", "#F97316", "#FEF08A"],
  halloween: ["#F97316", "#A855F7", "#FACC15"],
  holi: ["#EC4899", "#FACC15", "#06B6D4", "#22C55E", "#A855F7"],
  eid: ["#FACC15", "#FDE68A", "#38BDF8"],
  "makar-sankranti": ["#F97316", "#FACC15", "#EC4899", "#06B6D4"],
  "day-of-the-dead": ["#F97316", "#EC4899", "#FACC15", "#14B8A6"],
  pongal: ["#F59E0B", "#22C55E", "#FDE68A"],
  "guru-nanak-jayanti": ["#FACC15", "#F59E0B", "#FEF08A"],
  easter: ["#F9A8D4", "#93C5FD", "#86EFAC", "#FDE68A"],
  hanukkah: ["#60A5FA", "#FACC15", "#DBEAFE"],
};

const PARTICLES = [
  { left: "8%", delay: 0, dur: 9, size: 6 },
  { left: "18%", delay: 2.2, dur: 11, size: 5 },
  { left: "31%", delay: 1.1, dur: 10, size: 7 },
  { left: "47%", delay: 3.4, dur: 12, size: 5 },
  { left: "63%", delay: 0.7, dur: 9.5, size: 6 },
  { left: "76%", delay: 2.8, dur: 11.5, size: 7 },
  { left: "88%", delay: 1.6, dur: 10.5, size: 6 },
  { left: "94%", delay: 4.0, dur: 9, size: 5 },
];

/** Top-right corner seasonal emblem + subtle floating particles across the chat canvas. */
export const FestivalBackdrop = ({ festival }: { festival: FestivalInfo | null }) => {
  const reduce = useReducedMotion();
  if (!festival) return null;

  const colors = PARTICLE_COLORS[festival.id];

  const renderTopRight = () => {
    switch (festival.id) {
      case "christmas":
        return (
          <div className="flex items-center gap-2">
            <ChristmasTreeSvg className="h-12 w-12 drop-shadow-sm" />
          </div>
        );
      case "halloween":
        return <PumpkinSvg className="h-12 w-12 drop-shadow-sm" />;
      case "diwali":
        return <DiyaSvg className="h-12 w-12 drop-shadow-sm" />;
      case "holi":
        return <HoliSplashSvg className="h-12 w-12" />;
      case "eid":
        return <LanternSvg className="h-12 w-12 drop-shadow-sm" />;
      case "makar-sankranti":
        return <KiteSvg className="h-12 w-12 drop-shadow-sm" />;
      case "pongal":
        return <PongalPotSvg className="h-12 w-12 drop-shadow-sm" />;
      case "day-of-the-dead":
        return <SugarSkullSvg className="h-12 w-12 drop-shadow-sm" />;
      case "guru-nanak-jayanti":
        return <GoldenLampSvg className="h-12 w-12 drop-shadow-sm" />;
      case "easter":
        return <EasterEggSvg className="h-12 w-12 drop-shadow-sm" />;
      case "hanukkah":
        return <MenorahSvg className="h-12 w-12 drop-shadow-sm" />;
    }
  };

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-10">
      {/* Top-right festival decoration */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 0.92, y: 0 }}
        transition={{ duration: 0.6 }}
        className="absolute right-4 top-3 flex flex-col items-end gap-1"
      >
        {renderTopRight()}
      </motion.div>

      {/* Gentle ambient falling/drifting seasonal particles */}
      {!reduce &&
        PARTICLES.map((p, idx) => (
          <motion.span
            key={idx}
            initial={{ y: -16, opacity: 0 }}
            animate={{
              y: ["0vh", "92vh"],
              x: [0, idx % 2 === 0 ? 18 : -18, 0],
              opacity: [0, 0.7, 0.7, 0],
            }}
            transition={{
              duration: p.dur,
              delay: p.delay,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute top-0 rounded-full"
            style={{
              left: p.left,
              width: p.size,
              height: p.size,
              backgroundColor: colors[idx % colors.length],
              boxShadow:
                festival.id === "christmas"
                  ? "0 0 6px rgba(255,255,255,0.8)"
                  : undefined,
            }}
          />
        ))}
    </div>
  );
};

/** Small seasonal charm perched cleanly at the bottom-left corner of the chat bar near Attach. */
export const FestivalInputAccent = ({ festival }: { festival: FestivalInfo | null }) => {
  if (!festival) return null;

  const renderCharm = () => {
    switch (festival.id) {
      case "christmas":
        return <ChristmasTreeSvg className="h-8 w-8" />;
      case "halloween":
        return <PumpkinSvg className="h-8 w-8" />;
      case "diwali":
        return <DiyaSvg className="h-8 w-8" />;
      case "holi":
        return <HoliSplashSvg className="h-8 w-8" />;
      case "eid":
        return <LanternSvg className="h-8 w-8" />;
      case "makar-sankranti":
        return <KiteSvg className="h-8 w-8" />;
      case "pongal":
        return <PongalPotSvg className="h-8 w-8" />;
      case "day-of-the-dead":
        return <SugarSkullSvg className="h-8 w-8" />;
      case "guru-nanak-jayanti":
        return <GoldenLampSvg className="h-8 w-8" />;
      case "easter":
        return <EasterEggSvg className="h-8 w-8" />;
      case "hanukkah":
        return <MenorahSvg className="h-8 w-8" />;
    }
  };

  return (
    <span
      aria-hidden="true"
      title={festival.label}
      className="pointer-events-none absolute -top-6 left-3 select-none drop-shadow-sm"
    >
      {renderCharm()}
    </span>
  );
};
