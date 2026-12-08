import { useState, useEffect, useRef } from "react";

export interface CircleFloodButtonProps {
  label?: string;
  buttonColor?: string;
  floodColor?: string;
  textColor?: string;
  borderColor?: string;
  size?: "sm" | "md" | "lg";
  durationMs?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CONFIG: Record<
  "sm" | "md" | "lg",
  {
    heightClass: string;
    padClass: string;
    gapClass: string;
    textClass: string;
    orbPx: number;
    padRightPx: number;
    arrowPx: number;
  }
> = {
  sm: {
    heightClass: "h-[40px]",
    padClass: "pl-4 pr-[4px]",
    gapClass: "gap-3",
    textClass: "text-[13px]",
    orbPx: 30,
    padRightPx: 4,
    arrowPx: 14,
  },
  md: {
    heightClass: "h-[48px]",
    padClass: "pl-6 pr-[5px]",
    gapClass: "gap-4",
    textClass: "text-[15px]",
    orbPx: 36,
    padRightPx: 5,
    arrowPx: 16,
  },
  lg: {
    heightClass: "h-[56px]",
    padClass: "pl-7 pr-[6px]",
    gapClass: "gap-5",
    textClass: "text-[16.5px]",
    orbPx: 42,
    padRightPx: 6,
    arrowPx: 18,
  },
};

export const CircleFloodButton = ({
  label = "Let's Talk",
  buttonColor = "#0A0A0A",
  floodColor = "#FF4D00",
  textColor = "#FFFFFF",
  borderColor = "#0A0A0A",
  size = "md",
  durationMs = 900,
  onClick,
  className = "",
}: CircleFloodButtonProps) => {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  const [hovered, setHovered] = useState(false);
  const [buttonWidth, setButtonWidth] = useState(168);
  const [reducedMotion, setReducedMotion] = useState(false);

  const cfg = SIZE_CONFIG[size];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = buttonRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setButtonWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [label, size]);

  // Exact scale needed for the right-side orb to radially engulf the entire capsule width cleanly
  const floodScale = Math.max(5.5, (buttonWidth * 2.2) / cfg.orbPx);

  return (
    <button
      ref={buttonRef}
      type="button"
      onPointerDown={(e) => {
        lastPointerTypeRef.current = e.pointerType || "mouse";
      }}
      onPointerEnter={(e) => {
        lastPointerTypeRef.current = e.pointerType || "mouse";
        if (e.pointerType !== "touch") setHovered(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "touch") setHovered(false);
      }}
      onFocus={() => {
        if (lastPointerTypeRef.current !== "touch") setHovered(true);
      }}
      onBlur={() => setHovered(false)}
      onClick={() => {
        if (lastPointerTypeRef.current === "touch") {
          setHovered((prev) => !prev);
        }
        onClick?.();
      }}
      aria-label={label}
      style={{
        backgroundColor: buttonColor,
        borderColor,
        color: textColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={`relative overflow-hidden rounded-full border ${cfg.heightClass} ${cfg.padClass} ${cfg.gapClass} inline-flex items-center justify-between whitespace-nowrap shrink-0 select-none cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D00] focus-visible:ring-offset-2 ${className}`}
    >
      {/* Expanding Radial Orb Background: Rests at exact inset right circle, expands smoothly to flood full pill */}
      <span
        aria-hidden="true"
        style={{
          width: `${cfg.orbPx}px`,
          height: `${cfg.orbPx}px`,
          right: `${cfg.padRightPx}px`,
          top: "50%",
          backgroundColor: floodColor,
          transformOrigin: "50% 50%",
          transform: hovered
            ? `translate3d(0, -50%, 0) scale(${floodScale.toFixed(2)})`
            : "translate3d(0, -50%, 0) scale(1)",
          transition: reducedMotion
            ? "none"
            : `transform ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`,
          willChange: "transform",
        }}
        className="pointer-events-none absolute rounded-full z-0"
      />

      {/* Left Label */}
      <span className={`relative z-10 font-medium tracking-[-0.015em] leading-none ${cfg.textClass}`}>
        {label}
      </span>

      {/* Right Arrow Slot aligned identically over the resting orb center */}
      <span
        aria-hidden="true"
        style={{
          width: `${cfg.orbPx}px`,
          height: `${cfg.orbPx}px`,
        }}
        className="relative z-10 rounded-full flex items-center justify-center shrink-0"
      >
        <svg
          width={cfg.arrowPx}
          height={cfg.arrowPx}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            transform:
              hovered && !reducedMotion
                ? "translate3d(1.5px, -1.5px, 0)"
                : "translate3d(0, 0, 0)",
            transition: reducedMotion
              ? "none"
              : `transform ${Math.round(durationMs * 0.65)}ms cubic-bezier(0.22, 1, 0.36, 1)`,
          }}
        >
          <path d="M7 17L17 7" />
          <path d="M8 7h9v9" />
        </svg>
      </span>
    </button>
  );
};

export default CircleFloodButton;
