import { useState, useEffect, useRef, useId } from "react";
import { cn } from "@/lib/utils";

export interface LiquidArrowButtonProps {
  label?: string;
  buttonColor?: string;
  textColor?: string;
  size?: "sm" | "md" | "lg";
  durationMs?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { height: 44, fontSize: 14, paddingX: 22, arrowSize: 16, blur: 5.5 },
  md: { height: 54, fontSize: 16, paddingX: 28, arrowSize: 19, blur: 6.5 },
  lg: { height: 62, fontSize: 17, paddingX: 32, arrowSize: 21, blur: 7.5 },
};

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3.1);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeInCubic = (t: number) => Math.pow(t, 3.1);

const LiquidArrowButton = ({
  label = "Get started for free",
  buttonColor = "#FFFFFF",
  textColor = "#111113",
  size = "md",
  durationMs = 640,
  onClick,
  className = "",
}: LiquidArrowButtonProps) => {
  const rawId = useId();
  const filterId = `liquid-goo-${rawId.replace(/:/g, "")}`;
  const cfg = SIZE_CONFIG[size];

  const pillRef = useRef<HTMLDivElement | null>(null);
  const [pillWidth, setPillWidth] = useState(210);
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
    const el = pillRef.current;
    if (!el) return;
    const measure = () => {
      const nextWidth = Math.ceil(el.getBoundingClientRect().width);
      if (nextWidth > 0) setPillWidth(nextWidth);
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
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      }
      const dt = Math.min(48, now - lastTimeRef.current);
      lastTimeRef.current = now;

      const target = targetRef.current;
      const current = progressRef.current;
      const step = dt / Math.max(180, durationRef.current);

      let next = current;
      if (target > current) {
        next = Math.min(1, current + step);
      } else if (target < current) {
        next = Math.max(0, current - step);
      }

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

  const H = cfg.height;
  const R = H / 2;
  const dropletSize = Math.round(H * 0.66);
  const dropletRadius = dropletSize / 2;

  const xRight = pillWidth + R;
  const xLeft = -R;
  const travelDistance = xRight - xLeft;

  const pLead = easeOutCubic(progress);
  const pMain = easeInOutCubic(progress);
  const pTrail = easeInCubic(progress);

  const xLead = xRight - pLead * travelDistance;
  const xMain = xRight - pMain * travelDistance;
  const xTrail = xRight - pTrail * travelDistance;

  const midPulse = Math.sin(Math.PI * progress);
  const orbScaleX = 1 + 0.14 * midPulse;
  const orbScaleY = 1 - 0.08 * midPulse;

  // Keep edges crisp and touching at rest; engage SVG metaball filter smoothly only while moving
  const useGoo = !reducedMotion && progress > 0.008 && progress < 0.992;
  const edgeRamp = Math.min(1, Math.min(progress, 1 - progress) / 0.16);
  const activeBlur = Math.max(0.5, cfg.blur * edgeRamp);

  const pad = Math.ceil(cfg.blur * 4);
  const svgX = -H - pad;
  const svgY = -pad;
  const svgW = pillWidth + H * 2 + pad * 2;
  const svgH = H + pad * 2;

  const rightArrowOpacity = progress < 0.28 ? Math.max(0, 1 - progress / 0.25) : 0;
  const rightArrowScale = 1 - Math.min(1, progress / 0.28) * 0.35;
  const rightArrowShift = -Math.min(1, progress / 0.28) * 14;

  const leftArrowOpacity = progress > 0.72 ? Math.min(1, (progress - 0.72) / 0.25) : 0;
  const leftArrowScale = 0.65 + Math.max(0, (progress - 0.72) / 0.28) * 0.35;
  const leftArrowShift = (1 - Math.max(0, (progress - 0.72) / 0.28)) * 14;

  return (
    <div
      className={cn("relative inline-flex items-center justify-center select-none", className)}
      style={{ paddingLeft: H, paddingRight: H }}
    >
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
        className="relative inline-flex items-center cursor-pointer border-0 bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-black/30 rounded-full touch-manipulation"
        style={{
          width: pillWidth,
          height: H,
        }}
        aria-label={label}
      >
        {/* Invisible anti-flicker hit area spanning pill + resting right side + hovered left side */}
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0"
          style={{
            left: hovered ? -H : 0,
            right: -H,
          }}
        />

        {/* Layer 1: Unified Native SVG Liquid Shape Layer (prevents DOM tile compositing flashes) */}
        <svg
          aria-hidden="true"
          width={svgW}
          height={svgH}
          viewBox={`${svgX} ${svgY} ${svgW} ${svgH}`}
          className="pointer-events-none block"
          style={{
            position: "absolute",
            left: svgX,
            top: svgY,
            overflow: "visible",
            filter: "drop-shadow(0 8px 18px rgba(17, 17, 19, 0.08))",
          }}
        >
          <defs>
            <filter
              id={filterId}
              filterUnits="userSpaceOnUse"
              x={svgX}
              y={svgY}
              width={svgW}
              height={svgH}
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur in="SourceGraphic" stdDeviation={activeBlur} result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11"
                result="goo"
              />
            </filter>
          </defs>

          <g filter={useGoo ? `url(#${filterId})` : undefined}>
            <rect x={0} y={0} width={pillWidth} height={H} rx={R} ry={R} fill={buttonColor} />
            {progress > 0.008 && progress < 0.992 && (
              <circle cx={xLead} cy={R} r={dropletRadius} fill={buttonColor} />
            )}
            <ellipse
              cx={xMain}
              cy={R}
              rx={R * orbScaleX}
              ry={R * orbScaleY}
              fill={buttonColor}
            />
            {progress > 0.008 && progress < 0.992 && (
              <circle cx={xTrail} cy={R} r={dropletRadius} fill={buttonColor} />
            )}
          </g>
        </svg>

        {/* Layer 2: Crisp Unblurred Typography & Diagonal Arrow Overlay */}
        <div
          ref={pillRef}
          className="relative w-max h-full inline-flex items-center justify-center whitespace-nowrap font-medium tracking-[-0.015em] pointer-events-none"
          style={{
            paddingLeft: cfg.paddingX,
            paddingRight: cfg.paddingX,
            fontSize: cfg.fontSize,
            color: textColor,
          }}
        >
          {label}
        </div>

        {/* Right Resting Arrow (melts cleanly as orb enters pill) */}
        <span
          aria-hidden="true"
          className="absolute top-0 flex items-center justify-center pointer-events-none"
          style={{
            width: H,
            height: H,
            left: pillWidth,
            color: textColor,
            opacity: rightArrowOpacity,
            transform: `translate3d(${rightArrowShift}px, 0, 0) scale(${rightArrowScale})`,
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
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="8 7 17 7 17 16" />
          </svg>
        </span>

        {/* Left Hovered Arrow (emerges cleanly once orb settles on left) */}
        <span
          aria-hidden="true"
          className="absolute top-0 flex items-center justify-center pointer-events-none"
          style={{
            width: H,
            height: H,
            left: -H,
            color: textColor,
            opacity: leftArrowOpacity,
            transform: `translate3d(${leftArrowShift}px, 0, 0) scale(${leftArrowScale})`,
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
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="8 7 17 7 17 16" />
          </svg>
        </span>
      </button>
    </div>
  );
};

export default LiquidArrowButton;
