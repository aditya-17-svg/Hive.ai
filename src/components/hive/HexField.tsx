import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { hexPoints } from "./hexagon";

// Drifting hexagons kept to the sides so the headline stays clear
const HEXES = [
  { left: "4%", top: "8%", size: 72, fill: "fill-hive-honey", duration: 7, delay: 0 },
  { left: "13%", top: "46%", size: 40, fill: "fill-hive-brown", duration: 9, delay: 0.3 },
  { left: "2%", top: "72%", size: 56, fill: "fill-hive-pale", duration: 8, delay: 0.6 },
  { left: "22%", top: "16%", size: 28, fill: "fill-hive-amber", duration: 6, delay: 0.2, wide: true },
  { left: "24%", top: "78%", size: 34, fill: "fill-hive-sand", duration: 10, delay: 0.8, wide: true },
  { left: "90%", top: "6%", size: 64, fill: "fill-hive-brown", duration: 8, delay: 0.1 },
  { left: "82%", top: "44%", size: 44, fill: "fill-hive-honey", duration: 7, delay: 0.5 },
  { left: "93%", top: "68%", size: 52, fill: "fill-hive-amber", duration: 9, delay: 0.4 },
  { left: "74%", top: "14%", size: 30, fill: "fill-hive-pale", duration: 6, delay: 0.7, wide: true },
  { left: "72%", top: "80%", size: 36, fill: "fill-hive-umber", duration: 10, delay: 0.9, wide: true },
];

/** Decorative floating hexagons in the palette colours. */
const HexField = ({ className }: { className?: string }) => {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {HEXES.map((hex, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 100 100"
          width={hex.size}
          height={hex.size}
          className={cn("absolute", hex.wide && "hidden md:block")}
          style={{ left: hex.left, top: hex.top }}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={
            reduce
              ? { opacity: 0.9, scale: 1 }
              : { opacity: 0.9, scale: 1, y: [0, -18, 0], rotate: [0, 14, 0] }
          }
          transition={{
            opacity: { duration: 0.6, delay: hex.delay },
            scale: { duration: 0.6, delay: hex.delay, ease: "backOut" },
            y: { duration: hex.duration, repeat: Infinity, ease: "easeInOut", delay: hex.delay },
            rotate: { duration: hex.duration * 1.5, repeat: Infinity, ease: "easeInOut", delay: hex.delay },
          }}
        >
          <polygon points={hexPoints(50, 50, 48)} className={hex.fill} />
        </motion.svg>
      ))}
    </div>
  );
};

export default HexField;
