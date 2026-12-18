import { cn } from "@/lib/utils";
import { HEX_FILLS, hexPoints } from "./hexagon";

const R = 26;
const GAP = R * Math.sqrt(3) * 1.12;

// One hexagon in the middle and six around it, each in a different palette colour
const CELLS = [
  { x: 0, y: 0 },
  ...Array.from({ length: 6 }, (_, k) => {
    const a = (k * 60 * Math.PI) / 180;
    return { x: GAP * Math.cos(a), y: GAP * Math.sin(a) };
  }),
];

interface HexLoaderProps {
  className?: string;
  label?: string;
}

/** Honeycomb loading animation: seven hexagons pulsing one after another. */
const HexLoader = ({ className, label = "Loading" }: HexLoaderProps) => (
  <div role="status" className={cn("inline-flex h-24 w-24", className)}>
    <svg viewBox="-90 -90 180 180" className="h-full w-full" aria-hidden="true">
      {CELLS.map((cell, i) => (
        <polygon
          key={i}
          points={hexPoints(cell.x, cell.y, R)}
          className={cn(HEX_FILLS[i], "animate-hex-pulse motion-reduce:animate-none")}
          style={{ animationDelay: `${i * 0.14}s`, transformBox: "fill-box", transformOrigin: "center" }}
        />
      ))}
    </svg>
    <span className="sr-only">{label}</span>
  </div>
);

export default HexLoader;
