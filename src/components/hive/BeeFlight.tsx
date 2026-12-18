import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { BeePaths } from "./HiveLogo";
import { hexPoints } from "./hexagon";

const W = 600;
const H = 800;
const LOOP_MS = 24000;
const TRAIL_COUNT = 18;
const TRAIL_STEP = 0.011;

// Tighter Lissajous route so the bee stays cleanly inside widescreen viewports
function sampleRoute(t: number) {
  const x = W / 2 + 185 * Math.sin(2 * t + 0.6);
  const y = H / 2 + 205 * Math.sin(3 * t);
  const vx = 185 * 2 * Math.cos(2 * t + 0.6);
  const vy = 205 * 3 * Math.cos(3 * t);
  return { x, y, vx, vy };
}

// Honeycomb grid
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

const Bee = ({ moving }: { moving: boolean }) => (
  <g>
    {/* Subtle golden halo */}
    <circle cx={0} cy={0} r={42} fill="url(#bee-halo)" />
    {/* Soft fluttering wings */}
    {[-1, 1].map((side) => (
      <ellipse
        key={side}
        cx={side * 24}
        cy={-4}
        rx={19}
        ry={10}
        className="fill-hive-cream"
        opacity={0.32}
      >
        {moving && (
          <animate
            attributeName="ry"
            values="10;3.5;10"
            dur="0.13s"
            repeatCount="indefinite"
          />
        )}
      </ellipse>
    ))}
    <g
      transform="scale(2.5) translate(-90.5 -35.5)"
      className="text-hive-honey"
      fill="currentColor"
      filter="url(#bee-shadow)"
    >
      <BeePaths />
    </g>
  </g>
);

/** Decorative panel: the Hive bee flying over a reactive, softly glowing honeycomb. */
const BeeFlight = ({ className }: { className?: string }) => {
  const reduce = useReducedMotion();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const beeRef = useRef<SVGGElement | null>(null);
  const glowRef = useRef<SVGCircleElement | null>(null);
  const cellRefs = useRef<(SVGPolygonElement | null)[]>([]);
  const trailRefs = useRef<(SVGCircleElement | null)[]>([]);
  const pointerRef = useRef({ x: -999, y: -999, active: false });

  useEffect(() => {
    if (reduce) return;

    let rafId = 0;
    const start = performance.now();

    const frame = (now: number) => {
      const elapsed = now - start;
      const t = ((elapsed % LOOP_MS) / LOOP_MS) * Math.PI * 2;
      const { x, y, vx, vy } = sampleRoute(t);
      const bob = Math.sin(elapsed * 0.0065) * 4.5;
      const angleDeg = (Math.atan2(vy, vx) * 180) / Math.PI + 90;

      if (beeRef.current) {
        beeRef.current.setAttribute(
          "transform",
          `translate(${x.toFixed(1)} ${(y + bob).toFixed(1)}) rotate(${angleDeg.toFixed(1)})`
        );
      }

      if (glowRef.current) {
        glowRef.current.setAttribute("cx", x.toFixed(1));
        glowRef.current.setAttribute("cy", (y + bob).toFixed(1));
      }

      // Update tapered honey trail behind the bee
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const dot = trailRefs.current[i];
        if (!dot) continue;
        const sample = sampleRoute(t - (i + 1.5) * TRAIL_STEP);
        const fade = 1 - i / TRAIL_COUNT;
        dot.setAttribute("cx", sample.x.toFixed(1));
        dot.setAttribute("cy", sample.y.toFixed(1));
        dot.setAttribute("r", (1.2 + fade * 2.6).toFixed(2));
        dot.setAttribute("opacity", (fade * fade * 0.72).toFixed(3));
      }

      // Light up honeycomb cells under the bee and near the cursor
      const ptr = pointerRef.current;
      for (let i = 0; i < CELLS.length; i++) {
        const poly = cellRefs.current[i];
        if (!poly) continue;
        const c = CELLS[i];

        const dBee = Math.hypot(c.cx - x, c.cy - y);
        let intensity = Math.max(0, 1 - dBee / 170);
        intensity = intensity * intensity * 0.42;

        if (ptr.active) {
          const dPtr = Math.hypot(c.cx - ptr.x, c.cy - ptr.y);
          const hoverGlow = Math.max(0, 1 - dPtr / 150);
          intensity = Math.max(intensity, hoverGlow * hoverGlow * 0.34);
        }

        // Subtle ambient breathing on a few cells
        const ambient = i % 13 === 0 ? 0.04 + 0.05 * (0.5 + 0.5 * Math.sin(elapsed * 0.0012 + i)) : 0;
        poly.setAttribute("fill-opacity", (intensity + ambient).toFixed(3));
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [reduce]);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const loc = pt.matrixTransform(ctm.inverse());
    pointerRef.current = { x: loc.x, y: loc.y, active: true };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      data-testid="bee-flight"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn("h-full w-full bg-primary", className)}
    >
      <defs>
        <radialGradient id="bee-spotlight" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="hsl(var(--hive-honey))" stopOpacity="0.22" />
          <stop offset="55%" stopColor="hsl(var(--hive-amber))" stopOpacity="0.06" />
          <stop offset="100%" stopColor="hsl(var(--hive-amber))" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="bee-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="hsl(var(--hive-honey))" stopOpacity="0.35" />
          <stop offset="100%" stopColor="hsl(var(--hive-honey))" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="hive-vignette" cx="50%" cy="50%" r="72%">
          <stop offset="55%" stopColor="hsl(var(--hive-brown))" stopOpacity="0" />
          <stop offset="100%" stopColor="hsl(var(--hive-brown))" stopOpacity="0.72" />
        </radialGradient>

        <filter id="bee-shadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="5"
            floodColor="hsl(var(--hive-honey))"
            floodOpacity="0.35"
          />
        </filter>
      </defs>

      {/* Reactive honeycomb cells */}
      {CELLS.map((c, idx) => (
        <polygon
          key={c.key}
          ref={(el) => {
            cellRefs.current[idx] = el;
          }}
          points={hexPoints(c.cx, c.cy, R - 3)}
          fill="hsl(var(--hive-honey))"
          fillOpacity={0}
          strokeWidth={1.35}
          className="stroke-hive-cocoa"
        />
      ))}

      {/* Soft moving honey spotlight */}
      {!reduce && <circle ref={glowRef} cx={W / 2} cy={H / 2} r={190} fill="url(#bee-spotlight)" />}

      {/* Edge vignette for depth */}
      <rect x={0} y={0} width={W} height={H} fill="url(#hive-vignette)" pointerEvents="none" />

      {reduce ? (
        <g transform={`translate(${W / 2} ${H / 2})`}>
          <Bee moving={false} />
        </g>
      ) : (
        <>
          {/* Fading pollen trail */}
          {Array.from({ length: TRAIL_COUNT }, (_, i) => (
            <circle
              key={i}
              ref={(el) => {
                trailRefs.current[i] = el;
              }}
              cx={W / 2}
              cy={H / 2}
              r={2}
              fill="hsl(var(--hive-honey))"
              opacity={0}
            />
          ))}

          {/* Bee */}
          <g ref={beeRef} data-testid="bee" transform={`translate(${W / 2} ${H / 2})`}>
            <Bee moving />
          </g>
        </>
      )}
    </svg>
  );
};

export default BeeFlight;
