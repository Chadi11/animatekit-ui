import { useState, useEffect, useRef } from "react";

export interface LiquidDomeButtonProps {
  label?: string;
  hoverLabel?: string;
  buttonColor?: string;
  textColor?: string;
  hoverFillColor?: string;
  hoverTextColor?: string;
  borderColor?: string;
  size?: "sm" | "md" | "lg";
  elasticity?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_STYLES: Record<"sm" | "md" | "lg", { heightClass: string; lineHeightPx: number; textClass: string }> = {
  sm: { heightClass: "min-h-[38px] px-5", lineHeightPx: 14, textClass: "text-[11px]" },
  md: { heightClass: "min-h-[44px] px-7", lineHeightPx: 15, textClass: "text-[11.5px]" },
  lg: { heightClass: "min-h-[52px] px-9", lineHeightPx: 16, textClass: "text-[12.5px]" },
};

export const LiquidDomeButton = ({
  label = "Book a Call",
  hoverLabel,
  buttonColor = "#38190B",
  textColor = "#FFFFFF",
  hoverFillColor = "#FFFFFF",
  hoverTextColor = "#38190B",
  borderColor = "#38190B",
  size = "md",
  elasticity = 1.15,
  onClick,
  className = "",
}: LiquidDomeButtonProps) => {
  const [hovered, setHovered] = useState(false);
  const [bounceToggle, setBounceToggle] = useState<0 | 1 | 2>(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const lastPointerTypeRef = useRef<string>("mouse");

  const cfg = SIZE_STYLES[size];
  const displayHoverLabel = hoverLabel?.trim() ? hoverLabel : label;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const triggerBounce = () => {
    if (!reducedMotion) {
      setBounceToggle((prev) => (prev === 1 ? 2 : 1));
    }
  };

  const scaleXPeak = (1 + 0.065 * elasticity).toFixed(3);
  const scaleYDip = Math.max(0.84, 1 - 0.08 * elasticity).toFixed(3);
  const scaleXRebound = Math.max(0.92, 1 - 0.03 * elasticity).toFixed(3);
  const scaleYRebound = (1 + 0.045 * elasticity).toFixed(3);

  const squishAnimName =
    bounceToggle === 1 ? "chadi-ldb-fluffy-a" : bounceToggle === 2 ? "chadi-ldb-fluffy-b" : "none";

  return (
    <>
      <style>{`
        @keyframes chadi-ldb-fluffy-a {
          0% { transform: scale3d(1, 1, 1); }
          28% { transform: scale3d(var(--ldb-sx1, 1.075), var(--ldb-sy1, 0.908), 1); }
          56% { transform: scale3d(var(--ldb-sx2, 0.966), var(--ldb-sy2, 1.052), 1); }
          78% { transform: scale3d(1.02, 0.985, 1); }
          100% { transform: scale3d(1, 1, 1); }
        }
        @keyframes chadi-ldb-fluffy-b {
          0% { transform: scale3d(1, 1, 1); }
          28% { transform: scale3d(var(--ldb-sx1, 1.075), var(--ldb-sy1, 0.908), 1); }
          56% { transform: scale3d(var(--ldb-sx2, 0.966), var(--ldb-sy2, 1.052), 1); }
          78% { transform: scale3d(1.02, 0.985, 1); }
          100% { transform: scale3d(1, 1, 1); }
        }
      `}</style>
      <button
        type="button"
        onPointerDown={(e) => {
          lastPointerTypeRef.current = e.pointerType || "mouse";
        }}
        onPointerEnter={(e) => {
          lastPointerTypeRef.current = e.pointerType || "mouse";
          if (e.pointerType !== "touch") {
            setHovered(true);
            triggerBounce();
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "touch") {
            setHovered(false);
            triggerBounce();
          }
        }}
        onFocus={() => {
          if (lastPointerTypeRef.current !== "touch") {
            setHovered(true);
            triggerBounce();
          }
        }}
        onBlur={() => {
          setHovered(false);
        }}
        onClick={() => {
          if (lastPointerTypeRef.current === "touch") {
            setHovered((p) => !p);
            triggerBounce();
          }
          onClick?.();
        }}
        aria-label={label}
        style={
          {
            backgroundColor: buttonColor,
            borderColor,
            fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
            "--ldb-sx1": scaleXPeak,
            "--ldb-sy1": scaleYDip,
            "--ldb-sx2": scaleXRebound,
            "--ldb-sy2": scaleYRebound,
            animation:
              bounceToggle > 0 && !reducedMotion
                ? `${squishAnimName} 520ms cubic-bezier(0.22, 1, 0.36, 1)`
                : "none",
          } as React.CSSProperties
        }
        className={`relative overflow-hidden rounded-full border-[1.5px] ${cfg.heightClass} ${cfg.textClass} inline-flex items-center justify-center uppercase font-bold tracking-[0.06em] whitespace-nowrap shrink-0 select-none cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9E00] shadow-md shadow-black/10 ${className}`}
      >
        {/* Off-center bottom-edge rising liquid dome */}
        <span
          aria-hidden="true"
          style={{
            backgroundColor: hoverFillColor,
            transformOrigin: "26% 100%",
            transform: hovered
              ? "translate3d(0, 0, 0) scale(1.22)"
              : "translate3d(-14%, 104%, 0) scale(0.42)",
            transition: reducedMotion
              ? "opacity 140ms ease"
              : "transform 460ms cubic-bezier(0.32, 1.32, 0.54, 1)",
            opacity: reducedMotion ? (hovered ? 1 : 0) : 1,
          }}
          className="pointer-events-none absolute -bottom-[115%] -left-[22%] w-[148%] h-[230%] rounded-[50%]"
        />

        {/* Synchronized dual-layer vertical text roll */}
        <span
          style={{ height: `${cfg.lineHeightPx}px`, lineHeight: `${cfg.lineHeightPx}px` }}
          className="relative z-10 overflow-hidden flex flex-col items-center justify-start"
        >
          <span
            style={{
              color: textColor,
              height: `${cfg.lineHeightPx}px`,
              transform: hovered ? "translate3d(0, -125%, 0)" : "translate3d(0, 0, 0)",
              transition: reducedMotion
                ? "opacity 120ms ease"
                : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="block"
          >
            {label}
          </span>
          <span
            aria-hidden="true"
            style={{
              color: hoverTextColor,
              height: `${cfg.lineHeightPx}px`,
              transform: hovered ? "translate3d(0, -100%, 0)" : "translate3d(0, 25%, 0)",
              transition: reducedMotion
                ? "opacity 120ms ease"
                : "transform 380ms cubic-bezier(0.34, 1.4, 0.64, 1)",
            }}
            className="block"
          >
            {displayHoverLabel}
          </span>
        </span>
      </button>
    </>
  );
};

export default LiquidDomeButton;
