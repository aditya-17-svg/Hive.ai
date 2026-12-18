import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { HEX_CLIP_FLAT } from "./hexagon";

interface HexCellProps {
  className?: string;
  children: ReactNode;
}

/** A flat-top hexagon panel; cells interlock like honeycomb. Width comes from the --hex variable (see .hex-menu); set colours with className. */
const HexCell = ({ className, children }: HexCellProps) => (
  <div
    style={{ clipPath: HEX_CLIP_FLAT, aspectRatio: "2 / 1.732" }}
    className={cn("flex w-[var(--hex,236px)] shrink-0 flex-col items-center justify-center", className)}
  >
    {children}
  </div>
);

export default HexCell;
