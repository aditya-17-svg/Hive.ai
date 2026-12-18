/** Points of a pointy-top hexagon centred on (cx, cy) with radius r, for an SVG <polygon>. */
export const hexPoints = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, k) => {
    const a = ((-90 + 60 * k) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");

/** Fill classes for the Hive palette, darkest to lightest mixed for contrast between neighbours. */
export const HEX_FILLS = [
  "fill-hive-honey",
  "fill-hive-brown",
  "fill-hive-amber",
  "fill-hive-pale",
  "fill-hive-umber",
  "fill-hive-sand",
  "fill-hive-cocoa",
] as const;

/** CSS clip-paths for hexagon-shaped boxes that hold content (buttons, panels). */
export const HEX_CLIP_POINTY = "polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)";
export const HEX_CLIP_FLAT = "polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)";
