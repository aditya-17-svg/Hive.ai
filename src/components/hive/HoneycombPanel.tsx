import { motion, useReducedMotion } from "framer-motion";
import { hexPoints } from "./hexagon";
import { BeeMark } from "./HiveLogo";

const W = 1280;
const H = 500;
const R = 46;
const DX = R * Math.sqrt(3);
const DY = R * 1.5;

// Honeycomb grid covering the panel
const CELLS = Array.from({ length: 9 }, (_, row) =>
  Array.from({ length: 17 }, (_, col) => ({
    x: col * DX + (row % 2 ? DX / 2 : 0) - DX / 2,
    y: row * DY - R / 2,
    delay: ((row * 7 + col * 13) % 10) * 0.45,
  })),
)
  .flat()
  // Some cells glow, but never the ones behind the bee
  .map((cell, i) => ({ ...cell, glow: i % 7 === 0 && Math.abs(cell.x - W / 2) > 260 }));

/** Honey panel with a honeycomb grid, glowing cells and the floating bee. */
const HoneycombPanel = () => {
  const reduce = useReducedMotion();
  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-[24px] bg-accent sm:h-[420px] md:h-[500px]">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {CELLS.map((cell, i) => (
          <motion.polygon
            key={i}
            points={hexPoints(cell.x, cell.y, R)}
            className={cell.glow ? "fill-hive-pale stroke-hive-brown" : "fill-transparent stroke-hive-brown"}
            strokeWidth={1}
            strokeOpacity={0.25}
            initial={{ fillOpacity: 0 }}
            animate={cell.glow && !reduce ? { fillOpacity: [0, 0.7, 0] } : { fillOpacity: 0 }}
            transition={{ duration: 4, repeat: Infinity, delay: cell.delay, ease: "easeInOut" }}
          />
        ))}
      </svg>

      <p className="absolute left-6 top-5 font-mono text-[11px] uppercase tracking-widest text-accent-foreground md:left-8 md:top-7">
        Hive / Fig. 01
      </p>
      <p className="absolute bottom-5 left-6 font-mono text-[11px] uppercase tracking-widest text-accent-foreground md:bottom-7 md:left-8">
        The geometric bee
      </p>
      <p className="absolute bottom-5 right-6 font-mono text-[11px] uppercase tracking-widest text-accent-foreground md:bottom-7 md:right-8">
        01 / 01
      </p>

      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.5, ease: "backOut" }}
      >
        <motion.div
          animate={reduce ? undefined : { y: [-10, 10, -10], rotate: [-2, 2, -2] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          <BeeMark className="h-48 w-48 text-hive-brown sm:h-64 sm:w-64 md:h-80 md:w-80" />
        </motion.div>
      </motion.div>
    </div>
  );
};

export default HoneycombPanel;
