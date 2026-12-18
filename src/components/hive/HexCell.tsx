import { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { HEX_CLIP_FLAT } from "./hexagon";

interface HexCellProps {
  className?: string;
  wrapperClassName?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** A flat-top hexagon panel with a black border and 3D pop-up hover lift. */
const HexCell = ({ className, wrapperClassName, style, children }: HexCellProps) => (
  <div
    className={cn(
      "relative z-10 w-[var(--hex,236px)] shrink-0 origin-center transition-all duration-300 ease-out",
      "drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]",
      "hover:z-30 hover:-translate-y-2 hover:scale-[1.055] hover:drop-shadow-[0_18px_24px_rgba(0,0,0,0.65)]",
      wrapperClassName
    )}
  >
    {/* Crisp black hexagon boundary matching the background hex grid */}
    <div
      style={{ clipPath: HEX_CLIP_FLAT, aspectRatio: "2 / 1.732" }}
      className="h-full w-full bg-black p-[2px]"
    >
      <div
        style={{ clipPath: HEX_CLIP_FLAT, ...style }}
        className={cn(
          "flex h-full w-full flex-col items-center justify-center transition-colors duration-300",
          className
        )}
      >
        {children}
      </div>
    </div>
  </div>
);

export default HexCell;
