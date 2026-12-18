import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { BeePaths } from "./HiveLogo";
import { hexPoints } from "./hexagon";

const W = 600;
const H = 800;
const LOOP = "26s";

// The bee's route: one smooth wandering loop that ends where it starts.
const ROUTE =
  Array.from({ length: 361 }, (_, i) => {
    const t = (i / 360) * Math.PI * 2;
    const x = W / 2 + 215 * Math.sin(2 * t + 0.6);
    const y = H / 2 + 300 * Math.sin(3 * t);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ") + " Z";

// Honeycomb backdrop
const R = 46;
const CELLS: { cx: number; cy: number; key: string }[] = [];
for (let row = -1; row * R * 1.5 < H + R; row++) {
  for (let col = -1; col * R * Math.sqrt(3) < W + R; col++) {
    CELLS.push({
      cx: col * R * Math.sqrt(3) + (row % 2 ? (R * Math.sqrt(3)) / 2 : 0),
      cy: row * R * 1.5,
      key: `${row}:${col}`,
    });
  }
}
// Cells that glow softly, as [index, fill class, seconds]
const GLOW: [number, string, number][] = [
  [11, "fill-hive-honey", 5],
  [25, "fill-hive-amber", 7],
  [38, "fill-hive-umber", 6],
  [52, "fill-hive-honey", 8],
  [67, "fill-hive-amber", 5.5],
  [80, "fill-hive-tan", 7.5],
  [94, "fill-hive-honey", 6.5],
  [105, "fill-hive-umber", 9],
];

const Bee = ({ moving }: { moving: boolean }) => (
  // The logo bee points up; turned so its head leads along the route.
  <g transform="rotate(90)">
    {[-1, 1].map((side) => (
      <ellipse key={side} cx={side * 26} cy={-6} rx={20} ry={11} className="fill-hive-cream" opacity={0.28}>
        {moving && <animate attributeName="ry" values="11;3;11" dur="0.14s" repeatCount="indefinite" />}
      </ellipse>
    ))}
    <g transform="scale(2.6) translate(-90.5 -35.5)" className="text-hive-honey" fill="currentColor">
      <BeePaths />
    </g>
  </g>
);

/** Decorative panel: the Hive bee flying a loop over a honeycomb, leaving a short trail. */
const BeeFlight = ({ className }: { className?: string }) => {
  const reduce = useReducedMotion();
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      data-testid="bee-flight"
      className={cn("h-full w-full bg-primary", className)}
    >
      {CELLS.map((c) => (
        <polygon key={c.key} points={hexPoints(c.cx, c.cy, R - 3)} fill="none" strokeWidth={1.5} className="stroke-hive-cocoa" />
      ))}
      {GLOW.map(([i, fill, dur]) => {
        const c = CELLS[i % CELLS.length];
        return (
          <polygon key={i} points={hexPoints(c.cx, c.cy, R - 3)} className={fill} opacity={0.22}>
            {!reduce && <animate attributeName="opacity" values="0.06;0.4;0.06" dur={`${dur}s`} repeatCount="indefinite" />}
          </polygon>
        );
      })}

      {reduce ? (
        <g transform={`translate(${W / 2} ${H / 2}) rotate(-90)`}>
          <Bee moving={false} />
        </g>
      ) : (
        <>
          <path id="bee-route" d={ROUTE} fill="none" />
          {/* Dotted trail just behind the bee */}
          <path
            d={ROUTE}
            fill="none"
            pathLength={1000}
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray="110 890"
            className="stroke-hive-tan"
            opacity={0.55}
            mask="url(#bee-trail-dots)"
          >
            <animate attributeName="stroke-dashoffset" from="110" to="-890" dur={LOOP} repeatCount="indefinite" />
          </path>
          <mask id="bee-trail-dots">
            <path d={ROUTE} fill="none" stroke="white" strokeWidth={4} strokeLinecap="round" strokeDasharray="1 12" />
          </mask>
          <g data-testid="bee">
            <animateMotion dur={LOOP} repeatCount="indefinite" rotate="auto" calcMode="linear">
              <mpath href="#bee-route" />
            </animateMotion>
            <g>
              {/* a small bob so the flight is not perfectly smooth */}
              <animateTransform attributeName="transform" type="translate" values="0 -5;0 5;0 -5" dur="0.9s" repeatCount="indefinite" />
              <Bee moving />
            </g>
          </g>
        </>
      )}
    </svg>
  );
};

export default BeeFlight;
