import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface CircleMorphButtonProps {
  label?: string;
  buttonColor?: string;
  textColor?: string;
  circleColor?: string;
  size?: "sm" | "md" | "lg";
  durationMs?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { height: 48, radius: 12, fontSize: 15, circleSize: 32, padOuter: 20, padCircle: 8, gap: 16, chevronSize: 14 },
  md: { height: 58, radius: 14, fontSize: 17, circleSize: 40, padOuter: 24, padCircle: 9, gap: 20, chevronSize: 16 },
  lg: { height: 68, radius: 16, fontSize: 19, circleSize: 46, padOuter: 28, padCircle: 11, gap: 24, chevronSize: 18 },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

const CircleMorphButton = ({
  label = "Our work",
  buttonColor = "#FF6E57",
  textColor = "#111113",
  circleColor = "#FFFFFF",
  size = "md",
  durationMs = 460,
  onClick,
  className = "",
}: CircleMorphButtonProps) => {
  const cfg = SIZE_CONFIG[size];
  const labelMeasureRef = useRef<HTMLSpanElement | null>(null);
  const [textWidth, setTextWidth] = useState(74);
  const [hovered, setHovered] = useState(false);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const progressRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const durationRef = useRef(durationMs);
  const lastPointerTypeRef = useRef<string>("mouse");

  durationRef.current = durationMs;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = labelMeasureRef.current;
    if (!el) return;
    const measure = () => {
      const next = Math.ceil(el.getBoundingClientRect().width);
      if (next > 0) setTextWidth(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [label, size]);

  useEffect(() => {
    targetRef.current = hovered ? 1 : 0;

    if (reducedMotion) {
      progressRef.current = targetRef.current;
      setProgress(targetRef.current);
      return;
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTimeRef.current = null;

    const tick = (now: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = now;
      const dt = Math.min(48, now - lastTimeRef.current);
      lastTimeRef.current = now;

      const target = targetRef.current;
      const current = progressRef.current;
      const step = dt / Math.max(160, durationRef.current);

      let next = current;
      if (target > current) next = Math.min(1, current + step);
      else if (target < current) next = Math.max(0, current - step);

      progressRef.current = next;
      setProgress(next);

      if (Math.abs(target - next) > 0.0005) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        progressRef.current = target;
        setProgress(target);
        rafRef.current = null;
      }
    };

    if (Math.abs(targetRef.current - progressRef.current) > 0.0005) {
      rafRef.current = requestAnimationFrame(tick);
    }

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [hovered, reducedMotion]);

  // Fixed button width keeps rest & hovered states mirror-symmetric with zero layout shift
  const totalWidth = cfg.padOuter + textWidth + cfg.gap + cfg.circleSize + cfg.padCircle;

  const textRestX = cfg.padOuter;
  const textHoveredX = cfg.padCircle + cfg.circleSize + cfg.gap;
  const tText = easeInOutCubic(progress);
  const currentTextX = lerp(textRestX, textHoveredX, tText);

  // Right white circle smoothly shrinks small (scale 1 -> 0) and fades as hover begins
  const rightRaw = Math.max(0, 1 - progress / 0.58);
  const rightScale = easeInOutCubic(rightRaw);
  const rightOpacity = Math.min(1, rightScale * 1.5);

  // Left white circle appears small and grows smoothly up to full size
  const leftRaw = Math.max(0, Math.min(1, (progress - 0.34) / 0.66));
  const leftScale = easeOutCubic(leftRaw);
  const leftOpacity = Math.min(1, leftScale * 1.5);

  const rightCircleX = totalWidth - cfg.padCircle - cfg.circleSize;
  const leftCircleX = cfg.padCircle;

  return (
    <button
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
      className={cn(
        "relative inline-flex items-center cursor-pointer border-0 p-0 outline-none select-none overflow-hidden shadow-lg shadow-black/10 focus-visible:ring-2 focus-visible:ring-black/35 touch-manipulation",
        className
      )}
      style={{
        width: totalWidth,
        height: cfg.height,
        borderRadius: cfg.radius,
        backgroundColor: buttonColor,
      }}
      aria-label={label}
    >
      {/* Hidden measurement label */}
      <span
        ref={labelMeasureRef}
        aria-hidden="true"
        className="absolute opacity-0 pointer-events-none whitespace-nowrap font-medium tracking-[-0.015em]"
        style={{ fontSize: cfg.fontSize }}
      >
        {label}
      </span>

      {/* Growing Left Circle (appears small and smoothly expands to full size on hover) */}
      <span
        aria-hidden="true"
        className="absolute top-1/2 rounded-full flex items-center justify-center pointer-events-none"
        style={{
          left: leftCircleX,
          width: cfg.circleSize,
          height: cfg.circleSize,
          backgroundColor: circleColor,
          color: textColor,
          opacity: leftOpacity,
          transform: `translate3d(0, -50%, 0) scale(${leftScale})`,
        }}
      >
        <svg
          width={cfg.chevronSize}
          height={cfg.chevronSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="9 6 15 12 9 18" />
        </svg>
      </span>

      {/* Gliding Button Text */}
      <span
        aria-hidden="true"
        className="absolute top-1/2 left-0 whitespace-nowrap font-medium tracking-[-0.015em] pointer-events-none"
        style={{
          fontSize: cfg.fontSize,
          color: textColor,
          transform: `translate3d(${currentTextX}px, -50%, 0)`,
        }}
      >
        {label}
      </span>

      {/* Shrinking Right Circle (scales smoothly down to zero on hover) */}
      <span
        aria-hidden="true"
        className="absolute top-1/2 rounded-full flex items-center justify-center pointer-events-none"
        style={{
          left: rightCircleX,
          width: cfg.circleSize,
          height: cfg.circleSize,
          backgroundColor: circleColor,
          color: textColor,
          opacity: rightOpacity,
          transform: `translate3d(0, -50%, 0) scale(${rightScale})`,
        }}
      >
        <svg
          width={cfg.chevronSize}
          height={cfg.chevronSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="9 6 15 12 9 18" />
        </svg>
      </span>
    </button>
  );
};

export default CircleMorphButton;
