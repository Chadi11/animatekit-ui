import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface ArrowShiftButtonProps {
  label?: string;
  glassColor?: string;
  textColor?: string;
  size?: "sm" | "md" | "lg";
  durationMs?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { height: 42, fontSize: 14, paddingX: 20, arrowSize: 15, arrowGap: 10 },
  md: { height: 50, fontSize: 16, paddingX: 24, arrowSize: 17, arrowGap: 12 },
  lg: { height: 58, fontSize: 17, paddingX: 28, arrowSize: 19, arrowGap: 14 },
};

const hexToRgba = (hex: string, alpha: number) => {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return hex;
};

const ArrowShiftButton = ({
  label = "Join for free",
  glassColor = "#141416",
  textColor = "#FFFFFF",
  size = "md",
  durationMs = 460,
  onClick,
  className = "",
}: ArrowShiftButtonProps) => {
  const cfg = SIZE_CONFIG[size];
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const [labelWidth, setLabelWidth] = useState(96);
  const [hovered, setHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = labelRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.ceil(el.getBoundingClientRect().width);
      if (w > 0) setLabelWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [label, size]);

  const slotWidth = cfg.arrowSize + cfg.arrowGap;
  const contentWidth = labelWidth + slotWidth;
  const clipOutDistance = cfg.paddingX + cfg.arrowSize + 10;
  const easing = "cubic-bezier(0.22, 1, 0.36, 1)";
  const transitionDuration = reducedMotion ? "0ms" : `${durationMs}ms`;

  const bgRgba = glassColor.startsWith("#") ? hexToRgba(glassColor, 0.56) : glassColor;

  return (
    <button
      type="button"
      onClick={(e) => {
        if ((e.nativeEvent as PointerEvent).pointerType === "touch") {
          setHovered((prev) => !prev);
        }
        onClick?.();
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className={cn(
        "relative inline-flex items-center justify-center rounded-full overflow-hidden cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-white/60",
        className
      )}
      style={{
        height: cfg.height,
        paddingLeft: cfg.paddingX,
        paddingRight: cfg.paddingX,
        backgroundColor: bgRgba,
        color: textColor,
        backdropFilter: "blur(14px) saturate(140%)",
        WebkitBackdropFilter: "blur(14px) saturate(140%)",
        border: "1px solid rgba(255, 255, 255, 0.16)",
        boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 12px 30px rgba(0, 0, 0, 0.28)",
      }}
      aria-label={label}
    >
      <span
        className="relative inline-flex items-center"
        style={{ width: contentWidth, height: cfg.height }}
      >
        {/* Incoming Left Arrow (slides in smoothly from the clipped left edge) */}
        <span
          aria-hidden="true"
          className="absolute left-0 top-1/2 flex items-center justify-center will-change-transform"
          style={{
            width: cfg.arrowSize,
            height: cfg.arrowSize,
            transform: hovered
              ? "translate3d(0, -50%, 0)"
              : `translate3d(-${clipOutDistance}px, -50%, 0)`,
            opacity: hovered ? 1 : 0.35,
            transition: `transform ${transitionDuration} ${easing}, opacity ${transitionDuration} ${easing}`,
          }}
        >
          <svg
            width={cfg.arrowSize}
            height={cfg.arrowSize}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="13 6 19 12 13 18" />
          </svg>
        </span>

        {/* Label Text (glides smoothly right to make room for incoming left arrow) */}
        <span
          ref={labelRef}
          className="inline-block whitespace-nowrap font-medium tracking-[-0.01em] will-change-transform"
          style={{
            fontSize: cfg.fontSize,
            transform: hovered ? `translate3d(${slotWidth}px, 0, 0)` : "translate3d(0, 0, 0)",
            transition: `transform ${transitionDuration} ${easing}`,
          }}
        >
          {label}
        </span>

        {/* Exiting Right Arrow (slides smoothly out past the clipped right edge) */}
        <span
          aria-hidden="true"
          className="absolute right-0 top-1/2 flex items-center justify-center will-change-transform"
          style={{
            width: cfg.arrowSize,
            height: cfg.arrowSize,
            transform: hovered
              ? `translate3d(${clipOutDistance}px, -50%, 0)`
              : "translate3d(0, -50%, 0)",
            opacity: hovered ? 0.35 : 1,
            transition: `transform ${transitionDuration} ${easing}, opacity ${transitionDuration} ${easing}`,
          }}
        >
          <svg
            width={cfg.arrowSize}
            height={cfg.arrowSize}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="13 6 19 12 13 18" />
          </svg>
        </span>
      </span>
    </button>
  );
};

export default ArrowShiftButton;
