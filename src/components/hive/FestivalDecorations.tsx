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

export interface FestivalColors {
  canvasBg: string;
  headerBg: string;
  headerFg: string;
  headerMuted: string;
  sidebarBg: string;
  /** 2nd darkest colour of the theme, filling the black-bordered sidebar hex grid */
  hexGridBg: string;
  hex1Bg: string;
  hex1Fg: string;
  hex2Bg: string;
  hex2Fg: string;
  hex3Bg: string;
  hex3Fg: string;
  hex4Bg: string;
  hex4Fg: string;
  cardBg: string;
  border: string;
  accent: string;
  accentFg: string;
  heading: string;
  muted: string;
  beeTileBg: string;
  sparkleColors: [string, string, string];
}

export interface FestivalInfo {
  id: FestivalId;
  label: string;
  greetings: string[];
  light: FestivalColors;
  dark: FestivalColors;
}

const FESTIVALS: Record<FestivalId, FestivalInfo> = {
  // Photo 2 — Halloween (#FFB45F, #FF6900, #D94700, #A90000, #5E0505, #4B164C, #641A70, #32113D, #120506)
  // 2nd darkest: #32113D
  halloween: {
    id: "halloween",
    label: "Halloween",
    greetings: ["Happy Halloween", "Spooky greetings"],
    light: {
      canvasBg: "#FFA875",
      headerBg: "#E68249",
      headerFg: "#120506",
      headerMuted: "#4B164C",
      sidebarBg: "#32113D",
      hexGridBg: "#32113D",
      hex1Bg: "#120506",
      hex1Fg: "#FFB45F",
      hex2Bg: "#D94700",
      hex2Fg: "#FFF7ED",
      hex3Bg: "#641A70",
      hex3Fg: "#FFE4C7",
      hex4Bg: "#ECE5F5",
      hex4Fg: "#32113D",
      cardBg: "#FFFFFF",
      border: "#641A70",
      accent: "#FF6900",
      accentFg: "#120506",
      heading: "#050505",
      muted: "#4B164C",
      beeTileBg: "#ECE5F5",
      sparkleColors: ["#FF6900", "#D94700", "#641A70"],
    },
    dark: {
      canvasBg: "#120506",
      headerBg: "#050505",
      headerFg: "#FFB45F",
      headerMuted: "#D9A8E3",
      sidebarBg: "#32113D",
      hexGridBg: "#32113D",
      hex1Bg: "#120506",
      hex1Fg: "#FFB45F",
      hex2Bg: "#5E0505",
      hex2Fg: "#FFB45F",
      hex3Bg: "#4B164C",
      hex3Fg: "#FFE4C7",
      hex4Bg: "#641A70",
      hex4Fg: "#FFF7ED",
      cardBg: "#220B29",
      border: "#641A70",
      accent: "#FF6900",
      accentFg: "#120506",
      heading: "#FFB45F",
      muted: "#D9A8E3",
      beeTileBg: "#32113D",
      sparkleColors: ["#FF6900", "#FFB45F", "#A90000"],
    },
  },

  // Photo 3 — Christmas (#FFFBE9, #8F0500, #044529, #FFECC5, #562400)
  // 2nd darkest: #562400 (Hot Cacao)
  christmas: {
    id: "christmas",
    label: "Christmas",
    greetings: ["Merry Christmas", "Happy Holidays", "Season's greetings"],
    light: {
      canvasBg: "#FFECC5",
      headerBg: "#DFBE86",
      headerFg: "#562400",
      headerMuted: "#044529",
      sidebarBg: "#562400",
      hexGridBg: "#562400",
      hex1Bg: "#044529",
      hex1Fg: "#FFFBE9",
      hex2Bg: "#8F0500",
      hex2Fg: "#FFFBE9",
      hex3Bg: "#2E1200",
      hex3Fg: "#FFECC5",
      hex4Bg: "#FFFBE9",
      hex4Fg: "#562400",
      cardBg: "#FFFBE9",
      border: "#044529",
      accent: "#8F0500",
      accentFg: "#FFFBE9",
      heading: "#562400",
      muted: "#044529",
      beeTileBg: "#FFFBE9",
      sparkleColors: ["#FFFFFF", "#8F0500", "#044529"],
    },
    dark: {
      canvasBg: "#04331F",
      headerBg: "#021F12",
      headerFg: "#FFFBE9",
      headerMuted: "#FFECC5",
      sidebarBg: "#562400",
      hexGridBg: "#562400",
      hex1Bg: "#044529",
      hex1Fg: "#FFFBE9",
      hex2Bg: "#8F0500",
      hex2Fg: "#FFFBE9",
      hex3Bg: "#2E1200",
      hex3Fg: "#FFECC5",
      hex4Bg: "#FFECC5",
      hex4Fg: "#562400",
      cardBg: "#044529",
      border: "#FFECC5",
      accent: "#8F0500",
      accentFg: "#FFFBE9",
      heading: "#FFFBE9",
      muted: "#FFECC5",
      beeTileBg: "#562400",
      sparkleColors: ["#FFFBE9", "#FFECC5", "#8F0500"],
    },
  },

  // Photo 4 — Diwali (#590202, #BF0404, #D93D04, #F28729, #F2C879)
  // 2nd darkest: #BF0404
  diwali: {
    id: "diwali",
    label: "Diwali",
    greetings: ["Happy Diwali", "Wishing you a bright Diwali"],
    light: {
      canvasBg: "#F2C879",
      headerBg: "#DCA348",
      headerFg: "#590202",
      headerMuted: "#8C1F03",
      sidebarBg: "#BF0404",
      hexGridBg: "#BF0404",
      hex1Bg: "#590202",
      hex1Fg: "#F2C879",
      hex2Bg: "#D93D04",
      hex2Fg: "#FFFBF2",
      hex3Bg: "#F28729",
      hex3Fg: "#590202",
      hex4Bg: "#FFF3D6",
      hex4Fg: "#590202",
      cardBg: "#FFFBF2",
      border: "#D93D04",
      accent: "#BF0404",
      accentFg: "#FFFBF2",
      heading: "#590202",
      muted: "#8C1F03",
      beeTileBg: "#FFE6B5",
      sparkleColors: ["#F28729", "#BF0404", "#D93D04"],
    },
    dark: {
      canvasBg: "#2B0202",
      headerBg: "#1A0101",
      headerFg: "#F2C879",
      headerMuted: "#F28729",
      sidebarBg: "#BF0404",
      hexGridBg: "#BF0404",
      hex1Bg: "#590202",
      hex1Fg: "#F2C879",
      hex2Bg: "#D93D04",
      hex2Fg: "#FFFBF2",
      hex3Bg: "#8F0A02",
      hex3Fg: "#F2C879",
      hex4Bg: "#F2C879",
      hex4Fg: "#590202",
      cardBg: "#590202",
      border: "#F28729",
      accent: "#F28729",
      accentFg: "#2B0202",
      heading: "#F2C879",
      muted: "#F4B97B",
      beeTileBg: "#7D0808",
      sparkleColors: ["#F2C879", "#F28729", "#BF0404"],
    },
  },

  // Photo 5 — Easter (#CF3A61, #120D0E, #7D443A, #264660, #1D2C3B, #F1D7C4, #DF9B46)
  // 2nd darkest: #1D2C3B
  easter: {
    id: "easter",
    label: "Easter",
    greetings: ["Happy Easter", "Wishing you a joyful Easter"],
    light: {
      canvasBg: "#F1D7C4",
      headerBg: "#D9B298",
      headerFg: "#120D0E",
      headerMuted: "#7D443A",
      sidebarBg: "#1D2C3B",
      hexGridBg: "#1D2C3B",
      hex1Bg: "#264660",
      hex1Fg: "#FFFBF8",
      hex2Bg: "#CF3A61",
      hex2Fg: "#FFFFFF",
      hex3Bg: "#7D443A",
      hex3Fg: "#F1D7C4",
      hex4Bg: "#FFFBF8",
      hex4Fg: "#120D0E",
      cardBg: "#FFFBF8",
      border: "#CF3A61",
      accent: "#CF3A61",
      accentFg: "#FFFFFF",
      heading: "#120D0E",
      muted: "#7D443A",
      beeTileBg: "#FCE9DD",
      sparkleColors: ["#CF3A61", "#DF9B46", "#264660"],
    },
    dark: {
      canvasBg: "#1D2C3B",
      headerBg: "#111A24",
      headerFg: "#F1D7C4",
      headerMuted: "#DF9B46",
      sidebarBg: "#1D2C3B",
      hexGridBg: "#1D2C3B",
      hex1Bg: "#264660",
      hex1Fg: "#F1D7C4",
      hex2Bg: "#CF3A61",
      hex2Fg: "#FFFFFF",
      hex3Bg: "#7D443A",
      hex3Fg: "#F1D7C4",
      hex4Bg: "#DF9B46",
      hex4Fg: "#120D0E",
      cardBg: "#264660",
      border: "#DF9B46",
      accent: "#CF3A61",
      accentFg: "#FFFFFF",
      heading: "#F1D7C4",
      muted: "#DF9B46",
      beeTileBg: "#7D443A",
      sparkleColors: ["#CF3A61", "#F1D7C4", "#DF9B46"],
    },
  },

  // Photo 6 — Eid (#073325, #1E5539, #B9A165, #5E8734, #2F4618)
  // 2nd darkest: #2F4618
  eid: {
    id: "eid",
    label: "Eid",
    greetings: ["Eid Mubarak", "Wishing you a blessed Eid"],
    light: {
      canvasBg: "#EAE7DB",
      headerBg: "#CEC6AD",
      headerFg: "#073325",
      headerMuted: "#2F4618",
      sidebarBg: "#2F4618",
      hexGridBg: "#2F4618",
      hex1Bg: "#073325",
      hex1Fg: "#FFFDF7",
      hex2Bg: "#1E5539",
      hex2Fg: "#FFFDF7",
      hex3Bg: "#5E8734",
      hex3Fg: "#FFFDF7",
      hex4Bg: "#FFFDF7",
      hex4Fg: "#073325",
      cardBg: "#FFFDF7",
      border: "#1E5539",
      accent: "#B9A165",
      accentFg: "#073325",
      heading: "#073325",
      muted: "#2F4618",
      beeTileBg: "#E2EBD9",
      sparkleColors: ["#B9A165", "#5E8734", "#1E5539"],
    },
    dark: {
      canvasBg: "#073325",
      headerBg: "#041F16",
      headerFg: "#F7F1E1",
      headerMuted: "#B9A165",
      sidebarBg: "#2F4618",
      hexGridBg: "#2F4618",
      hex1Bg: "#073325",
      hex1Fg: "#F7F1E1",
      hex2Bg: "#1E5539",
      hex2Fg: "#F7F1E1",
      hex3Bg: "#5E8734",
      hex3Fg: "#FFFDF7",
      hex4Bg: "#B9A165",
      hex4Fg: "#073325",
      cardBg: "#1E5539",
      border: "#B9A165",
      accent: "#B9A165",
      accentFg: "#073325",
      heading: "#F7F1E1",
      muted: "#D6C596",
      beeTileBg: "#2F4618",
      sparkleColors: ["#B9A165", "#5E8734", "#F7F1E1"],
    },
  },

  // Photo 7 — Pongal (#E5A924, #D96523, #9F1F24, #4B6E2A, #EDE0CC, #6E3F1E)
  // 2nd darkest: #9F1F24
  pongal: {
    id: "pongal",
    label: "Pongal",
    greetings: ["Happy Pongal", "Wishing you abundance this Pongal"],
    light: {
      canvasBg: "#EDE0CC",
      headerBg: "#D4BD9C",
      headerFg: "#6E3F1E",
      headerMuted: "#4B6E2A",
      sidebarBg: "#9F1F24",
      hexGridBg: "#9F1F24",
      hex1Bg: "#6E3F1E",
      hex1Fg: "#FFFDF7",
      hex2Bg: "#D96523",
      hex2Fg: "#FFFDF7",
      hex3Bg: "#4B6E2A",
      hex3Fg: "#FFFDF7",
      hex4Bg: "#FFFDF7",
      hex4Fg: "#6E3F1E",
      cardBg: "#FFFDF7",
      border: "#D96523",
      accent: "#E5A924",
      accentFg: "#3D200C",
      heading: "#6E3F1E",
      muted: "#4B6E2A",
      beeTileBg: "#F7E7C4",
      sparkleColors: ["#E5A924", "#D96523", "#4B6E2A"],
    },
    dark: {
      canvasBg: "#2A170B",
      headerBg: "#1B0E06",
      headerFg: "#F5E7CF",
      headerMuted: "#E5A924",
      sidebarBg: "#9F1F24",
      hexGridBg: "#9F1F24",
      hex1Bg: "#6E3F1E",
      hex1Fg: "#F5E7CF",
      hex2Bg: "#D96523",
      hex2Fg: "#FFFDF7",
      hex3Bg: "#4B6E2A",
      hex3Fg: "#FFFDF7",
      hex4Bg: "#E5A924",
      hex4Fg: "#2A170B",
      cardBg: "#492914",
      border: "#E5A924",
      accent: "#D96523",
      accentFg: "#FFFDF7",
      heading: "#F5E7CF",
      muted: "#E5A924",
      beeTileBg: "#4B6E2A",
      sparkleColors: ["#E5A924", "#D96523", "#9F1F24"],
    },
  },

  // Photo 8 — Holi (#65082A, #B31695, #F5D6D6, #430F71, #FEFAD2, #F16920, #FCBA38, #56837A, #054F4E)
  // 2nd darkest: #65082A
  holi: {
    id: "holi",
    label: "Holi",
    greetings: ["Happy Holi", "Wishing you a colorful Holi"],
    light: {
      canvasBg: "#F5D6D6",
      headerBg: "#E0AEBE",
      headerFg: "#430F71",
      headerMuted: "#65082A",
      sidebarBg: "#65082A",
      hexGridBg: "#65082A",
      hex1Bg: "#430F71",
      hex1Fg: "#FEFAD2",
      hex2Bg: "#B31695",
      hex2Fg: "#FFFFFF",
      hex3Bg: "#054F4E",
      hex3Fg: "#FEFAD2",
      hex4Bg: "#FEFAD2",
      hex4Fg: "#430F71",
      cardBg: "#FFFDFB",
      border: "#B31695",
      accent: "#F16920",
      accentFg: "#FFFFFF",
      heading: "#430F71",
      muted: "#65082A",
      beeTileBg: "#FEFAD2",
      sparkleColors: ["#B31695", "#F16920", "#054F4E"],
    },
    dark: {
      canvasBg: "#1F0635",
      headerBg: "#130321",
      headerFg: "#FEFAD2",
      headerMuted: "#F5D6D6",
      sidebarBg: "#65082A",
      hexGridBg: "#65082A",
      hex1Bg: "#430F71",
      hex1Fg: "#FEFAD2",
      hex2Bg: "#B31695",
      hex2Fg: "#FFFFFF",
      hex3Bg: "#054F4E",
      hex3Fg: "#FEFAD2",
      hex4Bg: "#FCBA38",
      hex4Fg: "#1F0635",
      cardBg: "#360D59",
      border: "#B31695",
      accent: "#FCBA38",
      accentFg: "#1F0635",
      heading: "#FEFAD2",
      muted: "#F5D6D6",
      beeTileBg: "#65082A",
      sparkleColors: ["#FCBA38", "#B31695", "#56837A"],
    },
  },

  // Photo 9 — Hanukkah (#FFC24F, #1F3B60, #F5EAD8)
  // 2nd darkest: #1F3B60 (Deep Ocean Blue)
  hanukkah: {
    id: "hanukkah",
    label: "Hanukkah",
    greetings: ["Happy Hanukkah", "Chag Sameach"],
    light: {
      canvasBg: "#F5EAD8",
      headerBg: "#DECAA9",
      headerFg: "#1F3B60",
      headerMuted: "#39567D",
      sidebarBg: "#1F3B60",
      hexGridBg: "#1F3B60",
      hex1Bg: "#12253E",
      hex1Fg: "#FFFDF9",
      hex2Bg: "#2E5280",
      hex2Fg: "#FFFDF9",
      hex3Bg: "#FFC24F",
      hex3Fg: "#1F3B60",
      hex4Bg: "#FFFDF9",
      hex4Fg: "#1F3B60",
      cardBg: "#FFFDF9",
      border: "#1F3B60",
      accent: "#FFC24F",
      accentFg: "#1F3B60",
      heading: "#1F3B60",
      muted: "#39567D",
      beeTileBg: "#E6EEF8",
      sparkleColors: ["#FFC24F", "#1F3B60", "#E0A632"],
    },
    dark: {
      canvasBg: "#12253E",
      headerBg: "#0A1728",
      headerFg: "#F5EAD8",
      headerMuted: "#FFC24F",
      sidebarBg: "#1F3B60",
      hexGridBg: "#1F3B60",
      hex1Bg: "#12253E",
      hex1Fg: "#F5EAD8",
      hex2Bg: "#2B4D7A",
      hex2Fg: "#FFFDF9",
      hex3Bg: "#162C4A",
      hex3Fg: "#F5EAD8",
      hex4Bg: "#FFC24F",
      hex4Fg: "#12253E",
      cardBg: "#1F3B60",
      border: "#FFC24F",
      accent: "#FFC24F",
      accentFg: "#12253E",
      heading: "#F5EAD8",
      muted: "#FFC24F",
      beeTileBg: "#2B4D7A",
      sparkleColors: ["#FFC24F", "#F5EAD8", "#60A5FA"],
    },
  },

  // Makar Sankranti — 2nd darkest: #9A3412
  "makar-sankranti": {
    id: "makar-sankranti",
    label: "Makar Sankranti",
    greetings: ["Happy Makar Sankranti", "Soaring wishes this Sankranti"],
    light: {
      canvasBg: "#FCE3B4",
      headerBg: "#E8BF78",
      headerFg: "#7C2D12",
      headerMuted: "#9A3412",
      sidebarBg: "#9A3412",
      hexGridBg: "#9A3412",
      hex1Bg: "#7C2D12",
      hex1Fg: "#FFFDF8",
      hex2Bg: "#EA580C",
      hex2Fg: "#FFFFFF",
      hex3Bg: "#C2410C",
      hex3Fg: "#FEF3C7",
      hex4Bg: "#FFFDF8",
      hex4Fg: "#7C2D12",
      cardBg: "#FFFDF8",
      border: "#EA580C",
      accent: "#F97316",
      accentFg: "#FFFFFF",
      heading: "#7C2D12",
      muted: "#9A3412",
      beeTileBg: "#FEF3C7",
      sparkleColors: ["#F97316", "#EC4899", "#0284C7"],
    },
    dark: {
      canvasBg: "#1C1427",
      headerBg: "#120C1A",
      headerFg: "#FEF3C7",
      headerMuted: "#FDBA74",
      sidebarBg: "#312345",
      hexGridBg: "#312345",
      hex1Bg: "#4B2C5E",
      hex1Fg: "#FEF3C7",
      hex2Bg: "#9A3412",
      hex2Fg: "#FFFDF8",
      hex3Bg: "#1C1427",
      hex3Fg: "#FDBA74",
      hex4Bg: "#FACC15",
      hex4Fg: "#1C1427",
      cardBg: "#312345",
      border: "#F97316",
      accent: "#FACC15",
      accentFg: "#1C1427",
      heading: "#FEF3C7",
      muted: "#FDBA74",
      beeTileBg: "#4B2C5E",
      sparkleColors: ["#FACC15", "#F97316", "#EC4899"],
    },
  },

  // Day of the Dead — 2nd darkest: #831843
  "day-of-the-dead": {
    id: "day-of-the-dead",
    label: "Día de los Muertos",
    greetings: ["Feliz Día de los Muertos", "Warm wishes this Day of the Dead"],
    light: {
      canvasBg: "#FCD5A8",
      headerBg: "#E6AE70",
      headerFg: "#3B0764",
      headerMuted: "#831843",
      sidebarBg: "#831843",
      hexGridBg: "#831843",
      hex1Bg: "#3B0764",
      hex1Fg: "#FDE68A",
      hex2Bg: "#BE185D",
      hex2Fg: "#FFFFFF",
      hex3Bg: "#C2410C",
      hex3Fg: "#FFFBF5",
      hex4Bg: "#FFFBF5",
      hex4Fg: "#3B0764",
      cardBg: "#FFFBF5",
      border: "#BE185D",
      accent: "#EA580C",
      accentFg: "#FFFFFF",
      heading: "#3B0764",
      muted: "#831843",
      beeTileBg: "#FCE7F3",
      sparkleColors: ["#EA580C", "#EC4899", "#14B8A6"],
    },
    dark: {
      canvasBg: "#1E0930",
      headerBg: "#130520",
      headerFg: "#FDE68A",
      headerMuted: "#FDBA74",
      sidebarBg: "#351252",
      hexGridBg: "#351252",
      hex1Bg: "#4C1D70",
      hex1Fg: "#FDE68A",
      hex2Bg: "#9D174D",
      hex2Fg: "#FFFBF5",
      hex3Bg: "#1E0930",
      hex3Fg: "#FDBA74",
      hex4Bg: "#F97316",
      hex4Fg: "#1E0930",
      cardBg: "#351252",
      border: "#F97316",
      accent: "#EC4899",
      accentFg: "#FFFFFF",
      heading: "#FDE68A",
      muted: "#FDBA74",
      beeTileBg: "#4C1D70",
      sparkleColors: ["#F97316", "#EC4899", "#2DD4BF"],
    },
  },

  // Guru Nanak Jayanti — 2nd darkest: #2D4A73
  "guru-nanak-jayanti": {
    id: "guru-nanak-jayanti",
    label: "Guru Nanak Jayanti",
    greetings: ["Happy Guru Nanak Jayanti", "Warm Gurpurab wishes"],
    light: {
      canvasBg: "#FBF0D9",
      headerBg: "#E4CC9E",
      headerFg: "#1E3A5F",
      headerMuted: "#92400E",
      sidebarBg: "#2D4A73",
      hexGridBg: "#2D4A73",
      hex1Bg: "#1E3A5F",
      hex1Fg: "#FEF3C7",
      hex2Bg: "#D97706",
      hex2Fg: "#FFFFFF",
      hex3Bg: "#92400E",
      hex3Fg: "#FEF3C7",
      hex4Bg: "#FFFDF8",
      hex4Fg: "#1E3A5F",
      cardBg: "#FFFDF8",
      border: "#D97706",
      accent: "#F59E0B",
      accentFg: "#1E293B",
      heading: "#1E3A5F",
      muted: "#92400E",
      beeTileBg: "#FEF3C7",
      sparkleColors: ["#F59E0B", "#D97706", "#1E3A5F"],
    },
    dark: {
      canvasBg: "#132238",
      headerBg: "#0B1524",
      headerFg: "#FEF3C7",
      headerMuted: "#FCD34D",
      sidebarBg: "#21385A",
      hexGridBg: "#21385A",
      hex1Bg: "#132238",
      hex1Fg: "#FEF3C7",
      hex2Bg: "#B45309",
      hex2Fg: "#FFFDF8",
      hex3Bg: "#2D4A73",
      hex3Fg: "#FEF3C7",
      hex4Bg: "#FBBF24",
      hex4Fg: "#132238",
      cardBg: "#21385A",
      border: "#F59E0B",
      accent: "#FBBF24",
      accentFg: "#132238",
      heading: "#FEF3C7",
      muted: "#FCD34D",
      beeTileBg: "#2D4A73",
      sparkleColors: ["#FBBF24", "#FEF3C7", "#F59E0B"],
    },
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

  if (inRange(m, d, 1, 11, 1, 14)) return FESTIVALS["makar-sankranti"];
  if (inRange(m, d, 1, 15, 1, 18)) return FESTIVALS.pongal;

  if (
    (y === 2026 && inRange(m, d, 3, 1, 3, 6)) ||
    (y === 2027 && inRange(m, d, 3, 19, 3, 24)) ||
    (y === 2028 && inRange(m, d, 3, 8, 3, 13)) ||
    (y === 2029 && inRange(m, d, 2, 26, 3, 3)) ||
    (y === 2030 && inRange(m, d, 3, 17, 3, 22))
  ) {
    return FESTIVALS.holi;
  }

  if (
    (y === 2026 && (inRange(m, d, 3, 18, 3, 22) || inRange(m, d, 5, 25, 5, 29))) ||
    (y === 2027 && (inRange(m, d, 3, 8, 3, 12) || inRange(m, d, 5, 15, 5, 19))) ||
    (y === 2028 && (inRange(m, d, 2, 25, 2, 29) || inRange(m, d, 5, 3, 5, 7))) ||
    (y === 2029 && (inRange(m, d, 2, 13, 2, 17) || inRange(m, d, 4, 22, 4, 26)))
  ) {
    return FESTIVALS.eid;
  }

  if (
    (y === 2026 && inRange(m, d, 4, 1, 4, 7)) ||
    (y === 2027 && inRange(m, d, 3, 25, 3, 30)) ||
    (y === 2028 && inRange(m, d, 4, 13, 4, 18)) ||
    (y === 2029 && inRange(m, d, 3, 29, 4, 3))
  ) {
    return FESTIVALS.easter;
  }

  if (
    (y === 2026 && inRange(m, d, 11, 5, 11, 11)) ||
    (y === 2027 && inRange(m, d, 10, 26, 10, 30)) ||
    (y === 2028 && inRange(m, d, 10, 14, 10, 19)) ||
    (y === 2029 && inRange(m, d, 11, 2, 11, 7)) ||
    (y === 2030 && inRange(m, d, 10, 23, 10, 28))
  ) {
    return FESTIVALS.diwali;
  }

  if (inRange(m, d, 10, 20, 10, 31)) return FESTIVALS.halloween;
  if (inRange(m, d, 11, 1, 11, 3)) return FESTIVALS["day-of-the-dead"];

  if (
    (y === 2026 && inRange(m, d, 11, 22, 11, 26)) ||
    (y === 2027 && inRange(m, d, 11, 12, 11, 16)) ||
    (y === 2028 && inRange(m, d, 11, 1, 11, 4)) ||
    (y === 2029 && inRange(m, d, 11, 19, 11, 23))
  ) {
    return FESTIVALS["guru-nanak-jayanti"];
  }

  if (
    (y === 2026 && inRange(m, d, 12, 4, 12, 12)) ||
    (y === 2027 && inRange(m, d, 12, 25, 1, 1)) ||
    (y === 2028 && inRange(m, d, 12, 12, 12, 20)) ||
    (y === 2029 && inRange(m, d, 12, 1, 12, 9))
  ) {
    return FESTIVALS.hanukkah;
  }

  if (inRange(m, d, 12, 13, 12, 27)) return FESTIVALS.christmas;
  return null;
}

/* ---------- Custom SVG Festival Art (Photo 1 style!) ---------- */

const PumpkinDuoSvg = () => (
  <svg viewBox="0 0 96 56" className="h-12 w-20 drop-shadow-sm" fill="none">
    <path d="M71 21 C71 17, 74 16, 75 18" stroke="#4B164C" strokeWidth="2.6" strokeLinecap="round" />
    <ellipse cx="66" cy="37" rx="10" ry="13" fill="#D94700" />
    <ellipse cx="78" cy="37" rx="10" ry="13" fill="#D94700" />
    <ellipse cx="72" cy="37" rx="10" ry="13.5" fill="#FF6900" />
    <path d="M38 14 C38 7, 43 5, 46 9" stroke="#4B164C" strokeWidth="3.5" strokeLinecap="round" />
    <ellipse cx="26" cy="34" rx="15" ry="18" fill="#D94700" />
    <ellipse cx="50" cy="34" rx="15" ry="18" fill="#D94700" />
    <ellipse cx="38" cy="35" rx="16" ry="19" fill="#FF6900" />
    <polygon points="28,30 33,24 36,30" fill="#120506" />
    <polygon points="40,30 44,24 48,30" fill="#120506" />
    <polygon points="36,35 38,32 40,35" fill="#120506" />
    <path d="M26 39 Q32 45 38 41 Q44 45 50 39 Q44 48 38 46 Q32 48 26 39 Z" fill="#120506" />
  </svg>
);

const BatSvg = () => (
  <svg viewBox="0 0 64 36" className="h-8 w-12" fill="none">
    <path
      d="M32 14 C28 11, 20 8, 6 12 C12 18, 13 24, 18 26 C21 22, 26 23, 32 27 C38 23, 43 22, 46 26 C51 24, 52 18, 58 12 C44 8, 36 11, 32 14 Z"
      fill="#4B164C"
    />
    <polygon points="28,12 29,6 31,11" fill="#4B164C" />
    <polygon points="36,12 35,6 33,11" fill="#4B164C" />
    <circle cx="29.5" cy="15.5" r="1.2" fill="#FFB45F" />
    <circle cx="34.5" cy="15.5" r="1.2" fill="#FFB45F" />
  </svg>
);

const GhostSvg = () => (
  <svg viewBox="0 0 48 56" className="h-11 w-9 drop-shadow-sm" fill="none">
    <path
      d="M24 6 C13 6, 8 15, 8 26 L8 46 Q13 42 16 46 Q20 50 24 46 Q28 50 32 46 Q35 42 40 46 L40 26 C40 15, 35 6, 24 6 Z"
      fill="#F5F3FF"
      stroke="#641A70"
      strokeWidth="1.8"
    />
    <circle cx="19" cy="24" r="2.2" fill="#32113D" />
    <circle cx="29" cy="24" r="2.2" fill="#32113D" />
    <ellipse cx="24" cy="30" rx="2" ry="2.4" fill="#641A70" fillOpacity="0.45" />
  </svg>
);

const CobwebCornerSvg = () => (
  <svg viewBox="0 0 120 120" className="h-28 w-28 opacity-45" fill="none">
    <path d="M120 0 L20 0 M120 0 L35 45 M120 0 L68 82 M120 0 L105 110" stroke="#641A70" strokeWidth="1.2" />
    <path d="M90 0 Q85 18 70 28 Q56 42 42 45" stroke="#641A70" strokeWidth="1.1" />
    <path d="M62 0 Q60 32 40 52 Q24 68 8 76" stroke="#641A70" strokeWidth="1.1" />
    <path d="M36 0 Q38 46 14 74" stroke="#641A70" strokeWidth="1.1" />
  </svg>
);

const ChristmasRimSvg = () => (
  <svg viewBox="0 0 88 58" className="h-12 w-20 drop-shadow-sm" fill="none">
    <rect x="40" y="45" width="8" height="10" rx="2" fill="#562400" />
    <polygon points="44,12 24,33 64,33" fill="#044529" />
    <polygon points="44,21 20,42 68,42" fill="#044529" />
    <polygon points="44,29 17,49 71,49" fill="#033620" />
    <polygon points="44,4 46,9.5 52,10 47.5,13.8 49,19.5 44,16.5 39,19.5 40.5,13.8 36,10 42,9.5" fill="#FFECC5" />
    <circle cx="37" cy="31" r="2.8" fill="#8F0500" />
    <circle cx="51" cy="37" r="2.8" fill="#FFECC5" />
    <circle cx="34" cy="44" r="2.8" fill="#8F0500" />
    <rect x="65" y="40" width="16" height="14" rx="2" fill="#8F0500" />
    <line x1="73" y1="40" x2="73" y2="54" stroke="#FFECC5" strokeWidth="2.2" />
    <line x1="65" y1="47" x2="81" y2="47" stroke="#FFECC5" strokeWidth="2.2" />
  </svg>
);

const DiyaRimSvg = () => (
  <svg viewBox="0 0 88 56" className="h-12 w-20 drop-shadow-sm" fill="none">
    <path d="M38 8 C44 19, 44 27, 38 32 C32 27, 32 19, 38 8 Z" fill="#F28729">
      <animate attributeName="opacity" values="0.85;1;0.85" dur="1.3s" repeatCount="indefinite" />
    </path>
    <path d="M38 15 C41 21, 41 26, 38 30 C35 26, 35 21, 38 15 Z" fill="#F2C879" />
    <path d="M16 35 Q38 43 60 35 Q53 53 38 54 Q23 53 16 35 Z" fill="#BF0404" />
    <path d="M21 36 Q38 42 55 36" stroke="#F2C879" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M71 20 C74 26, 74 31, 71 34 C68 31, 68 26, 71 20 Z" fill="#F2C879" />
    <path d="M58 37 Q71 42 84 37 Q79 50 71 51 Q63 50 58 37 Z" fill="#D93D04" />
  </svg>
);

const EasterRimSvg = () => (
  <svg viewBox="0 0 88 56" className="h-12 w-20 drop-shadow-sm" fill="none">
    <path d="M32 12 C42 12, 47 28, 47 38 C47 48, 40 53, 32 53 C24 53, 17 48, 17 38 C17 28, 22 12, 32 12 Z" fill="#CF3A61" />
    <path d="M18 33 L25 28 L32 33 L39 28 L46 33" stroke="#F1D7C4" strokeWidth="2.8" strokeLinecap="round" />
    <path d="M59 18 C67 18, 72 31, 72 40 C72 48, 66 53, 59 53 C52 53, 46 48, 46 40 C46 31, 51 18, 59 18 Z" fill="#DF9B46" />
    <circle cx="55" cy="36" r="2.6" fill="#264660" />
    <circle cx="63" cy="41" r="2.6" fill="#F1D7C4" />
  </svg>
);

const EidRimSvg = () => (
  <svg viewBox="0 0 88 58" className="h-12 w-20 drop-shadow-sm" fill="none">
    <path d="M36 14 L46 8 L56 14 Z" fill="#1E5539" />
    <rect x="35" y="14" width="22" height="28" rx="5" fill="#B9A165" stroke="#073325" strokeWidth="2" />
    <circle cx="46" cy="28" r="6" fill="#FFFBE9" />
    <path d="M38 42 L54 42 L50 50 L42 50 Z" fill="#1E5539" />
    <path d="M72 16 A12 12 0 1 0 72 38 A9 9 0 1 1 72 16 Z" fill="#B9A165" />
  </svg>
);

const PongalRimSvg = () => (
  <svg viewBox="0 0 88 58" className="h-12 w-20 drop-shadow-sm" fill="none">
    <line x1="65" y1="8" x2="55" y2="52" stroke="#4B6E2A" strokeWidth="4" strokeLinecap="round" />
    <line x1="74" y1="12" x2="64" y2="52" stroke="#4B6E2A" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M27 21 C29 12, 36 12, 38 17 C41 11, 47 13, 49 21 Z" fill="#FFFDF7" />
    <ellipse cx="38" cy="39" rx="18" ry="15" fill="#D96523" />
    <rect x="26" y="20" width="24" height="6" rx="3" fill="#9F1F24" />
    <path d="M22 37 Q38 43 54 37" stroke="#E5A924" strokeWidth="3" strokeDasharray="4 4" />
  </svg>
);

const HoliRimSvg = () => (
  <svg viewBox="0 0 88 56" className="h-12 w-20 drop-shadow-sm" fill="none">
    <circle cx="28" cy="30" r="14" fill="#B31695" fillOpacity="0.9" />
    <circle cx="47" cy="24" r="13" fill="#FCBA38" fillOpacity="0.92" />
    <circle cx="58" cy="37" r="12" fill="#054F4E" fillOpacity="0.88" />
    <circle cx="40" cy="40" r="11" fill="#F16920" fillOpacity="0.9" />
    <circle cx="15" cy="43" r="4.5" fill="#430F71" />
    <circle cx="74" cy="24" r="4.5" fill="#B31695" />
  </svg>
);

const HanukkahRimSvg = () => (
  <svg viewBox="0 0 88 58" className="h-12 w-20 drop-shadow-sm" fill="none">
    <path d="M44 16 L44 52 M32 52 L56 52" stroke="#1F3B60" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M18 24 C18 39, 70 39, 70 24" stroke="#1F3B60" strokeWidth="2.8" fill="none" />
    <path d="M28 24 C28 34, 60 34, 60 24" stroke="#1F3B60" strokeWidth="2.8" fill="none" />
    {[18, 28, 44, 60, 70].map((cx) => (
      <circle key={cx} cx={cx} cy={cx === 44 ? 11 : 19} r="3" fill="#FFC24F">
        <animate attributeName="opacity" values="0.7;1;0.7" dur="1.3s" repeatCount="indefinite" />
      </circle>
    ))}
  </svg>
);

const KiteRimSvg = () => (
  <svg viewBox="0 0 88 56" className="h-12 w-20 drop-shadow-sm" fill="none">
    <polygon points="44,6 64,26 44,46 24,26" fill="#F97316" />
    <polygon points="44,6 64,26 44,26" fill="#FACC15" />
    <polygon points="44,26 24,26 44,46" fill="#EC4899" />
    <path d="M44 46 Q37 52 46 56" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const SkullRimSvg = () => (
  <svg viewBox="0 0 88 56" className="h-12 w-20 drop-shadow-sm" fill="none">
    <circle cx="24" cy="39" r="9" fill="#F97316" />
    <circle cx="64" cy="39" r="9" fill="#FACC15" />
    <path d="M30 26 C30 12, 58 12, 58 26 C58 35, 53 39, 52 45 L52 50 L36 50 L36 45 C35 39, 30 35, 30 26 Z" fill="#FFFBF5" stroke="#BE185D" strokeWidth="2" />
    <circle cx="38" cy="27" r="4.5" fill="#EC4899" />
    <circle cx="50" cy="27" r="4.5" fill="#14B8A6" />
    <polygon points="44,32 41,37 47,37" fill="#F97316" />
  </svg>
);

const SparkleGroup = ({ colors }: { colors: [string, string, string] }) => (
  <svg viewBox="0 0 56 44" className="h-10 w-12" fill="none">
    <path d="M28 4 L30.5 11.5 L38 14 L30.5 16.5 L28 24 L25.5 16.5 L18 14 L25.5 11.5 Z" fill={colors[0]} />
    <path d="M12 22 L13.6 26.4 L18 28 L13.6 29.6 L12 34 L10.4 29.6 L6 28 L10.4 26.4 Z" fill={colors[1]} />
    <circle cx="42" cy="28" r="2.2" fill={colors[2]} />
  </svg>
);

/** Corner ornament + gentle ambient snowflakes/particles across the chat canvas (Photo 1 style). */
export const FestivalBackdrop = ({
  festival,
  colors,
}: {
  festival: FestivalInfo | null;
  colors: FestivalColors | null;
}) => {
  const reduce = useReducedMotion();
  if (!festival || !colors) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-10">
      <div className="absolute right-0 top-0">
        {festival.id === "halloween" ? (
          <CobwebCornerSvg />
        ) : (
          <svg viewBox="0 0 120 120" className="h-28 w-28 opacity-25" fill="none">
            <circle cx="110" cy="10" r="55" stroke={colors.border} strokeWidth="1.5" strokeDasharray="5 5" />
            <circle cx="110" cy="10" r="34" stroke={colors.accent} strokeWidth="1.5" />
          </svg>
        )}
      </div>

      <div className="hidden md:block absolute left-[14%] top-[56%] opacity-85">
        <SparkleGroup colors={colors.sparkleColors} />
      </div>
      <div className="hidden md:block absolute right-[13%] top-[24%] opacity-85">
        <SparkleGroup colors={colors.sparkleColors} />
      </div>

      {!reduce &&
        (festival.id === "christmas" || festival.id === "holi" || festival.id === "diwali") &&
        [10, 24, 39, 58, 74, 89].map((leftPct, idx) => (
          <motion.span
            key={leftPct}
            initial={{ y: -12, opacity: 0 }}
            animate={{ y: ["0vh", "90vh"], x: [0, idx % 2 ? -14 : 14, 0], opacity: [0, 0.75, 0.75, 0] }}
            transition={{ duration: 9 + idx * 1.1, delay: idx * 1.3, repeat: Infinity, ease: "linear" }}
            className="absolute top-0 rounded-full"
            style={{
              left: `${leftPct}%`,
              width: festival.id === "christmas" ? 6 : 5,
              height: festival.id === "christmas" ? 6 : 5,
              backgroundColor: colors.sparkleColors[idx % 3],
            }}
          />
        ))}
    </div>
  );
};

/** Playful floater perched to the top-left of the greeting (like the purple bat in Photo 1). */
export const FestivalGreetingAccent = ({ festival }: { festival: FestivalInfo | null }) => {
  const reduce = useReducedMotion();
  if (!festival) return null;

  return (
    <motion.span
      aria-hidden="true"
      animate={reduce ? undefined : { y: [0, -5, 0] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      className="pointer-events-none absolute -left-10 -top-6 hidden sm:inline-block select-none"
    >
      {festival.id === "halloween" ? (
        <BatSvg />
      ) : festival.id === "eid" ? (
        <svg viewBox="0 0 40 40" className="h-8 w-8" fill="none">
          <path d="M24 8 A12 12 0 1 0 24 32 A9 9 0 1 1 24 8 Z" fill="#B9A165" />
        </svg>
      ) : (
        <SparkleGroup colors={festival.light.sparkleColors} />
      )}
    </motion.span>
  );
};

/** Right-side floating friend beside the chat box (like the cute white ghost in Photo 1). */
export const FestivalSideFriend = ({ festival }: { festival: FestivalInfo | null }) => {
  const reduce = useReducedMotion();
  if (!festival) return null;

  return (
    <motion.span
      aria-hidden="true"
      animate={reduce ? undefined : { y: [0, -7, 0] }}
      transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
      className="pointer-events-none absolute -right-14 -top-10 hidden md:inline-block select-none"
    >
      {festival.id === "halloween" ? (
        <GhostSvg />
      ) : festival.id === "christmas" ? (
        <svg viewBox="0 0 40 40" className="h-9 w-9" fill="none">
          <path d="M20 4 L20 36 M4 20 L36 20 M9 9 L31 31 M31 9 L9 31" stroke="#FFFBE9" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      ) : (
        <SparkleGroup colors={festival.light.sparkleColors} />
      )}
    </motion.span>
  );
};

/** Main miniature charm sitting cleanly on the TOP-RIGHT rim of the chat input box (Photo 1 style!). */
export const FestivalInputAccent = ({ festival }: { festival: FestivalInfo | null }) => {
  if (!festival) return null;

  const renderRimCharm = () => {
    switch (festival.id) {
      case "halloween":
        return <PumpkinDuoSvg />;
      case "christmas":
        return <ChristmasRimSvg />;
      case "diwali":
        return <DiyaRimSvg />;
      case "easter":
        return <EasterRimSvg />;
      case "eid":
        return <EidRimSvg />;
      case "pongal":
        return <PongalRimSvg />;
      case "holi":
        return <HoliRimSvg />;
      case "hanukkah":
        return <HanukkahRimSvg />;
      case "makar-sankranti":
        return <KiteRimSvg />;
      case "day-of-the-dead":
        return <SkullRimSvg />;
      case "guru-nanak-jayanti":
        return <DiyaRimSvg />;
    }
  };

  return (
    <span
      aria-hidden="true"
      title={festival.label}
      className="pointer-events-none absolute -top-9 right-5 select-none z-20"
    >
      {renderRimCharm()}
    </span>
  );
};
