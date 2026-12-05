import { useState, useEffect, useRef, useId } from "react";
import { cn } from "@/lib/utils";

export interface ArrowRevealButtonProps {
  label?: string;
  buttonColor?: string;
  textColor?: string;
  size?: "sm" | "md" | "lg";
  durationMs?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { restHeight: 48, hoverHeight: 40, restPadX: 28, hoverPadX: 18, fontSize: 13.5, hoverFontSize: 13, gap: 5, arrowSize: 14, blur: 5 },
  md: { restHeight: 58, hoverHeight: 48, restPadX: 36, hoverPadX: 22, fontSize: 15.5, hoverFontSize: 14.5, gap: 6, arrowSize: 16, blur: 5.5 },
  lg: { restHeight: 66, hoverHeight: 54, restPadX: 42, hoverPadX: 26, fontSize: 17, hoverFontSize: 15.5, gap: 6, arrowSize: 18, blur: 6 },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutQuart = (t: number) =>
  t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
const easeOutBack = (t: number) => {
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const ArrowRevealButton = ({
  label = "Discover now",
  buttonColor = "#0D0D0F",
  textColor = "#FFFFFF",
  size = "md",
  durationMs = 560,
  onClick,
  className = "",
}: ArrowRevealButtonProps) => {
  const rawId = useId();
  const filterId = `arrow-reveal-goo-${rawId.replace(/:/g, "")}`;
  const cfg = SIZE_CONFIG[size];

  const textMeasureRef = useRef<HTMLSpanElement | null>(null);
  const [textWidth, setTextWidth] = useState(96);
  const [hovered, setHovered] = useState(false);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const progressRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const durationRef = useRef(durationMs);

  durationRef.current = durationMs;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = textMeasureRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.ceil(el.getBoundingClientRect().width);
      if (w > 0) setTextWidth(w);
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
      const step = dt / Math.max(200, durationRef.current);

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

  const tShape = easeInOutQuart(progress);
  const tBud = Math.min(1.06, easeOutBack(progress));

  const restWidth = textWidth + cfg.restPadX * 2;
  const hoverPillWidth = textWidth + cfg.hoverPadX * 2;

  // Volume-conserving contraction: as the circle grows out, the main pill becomes visibly shorter & slimmer
  const currentPillWidth = lerp(restWidth, hoverPillWidth, tShape);
  const currentPillHeight = lerp(cfg.restHeight, cfg.hoverHeight, tShape);
  const currentFontSize = lerp(cfg.fontSize, cfg.hoverFontSize, tShape);

  // Circle buds out from inside the pill's right flank and separates cleanly to gap + hoverHeight
  const circleDiameter = lerp(cfg.hoverHeight * 0.56, cfg.hoverHeight, Math.min(1, tBud * 1.05));
  const circleRadius = circleDiameter / 2;

  const startCenterX = currentPillWidth - circleRadius * 1.15;
  const endCenterX = currentPillWidth + cfg.gap + cfg.hoverHeight / 2;
  const circleCenterX = lerp(startCenterX, endCenterX, Math.max(0, tBud));

  // Total footprint stays centered visually as circle + compact pill take roughly the same combined span
  const totalHoverWidth = hoverPillWidth + cfg.gap + cfg.hoverHeight;
  const maxFootprintWidth = Math.max(restWidth, totalHoverWidth);
  const shiftLeftForCenter = lerp(
    (maxFootprintWidth - restWidth) / 2,
    (maxFootprintWidth - totalHoverWidth) / 2,
    tShape
  );

  // Activate SVG gooey metaball bridge strictly during budding/pinch-off; crisp edges at rest & settled
  const useGoo = progress > 0.02 && progress < 0.94;

  // Arrow fades & scales smoothly into the emerging orb once separated cleanly past the budding neck
  const arrowProgress = Math.max(0, Math.min(1, (progress - 0.54) / 0.42));
  const arrowScale = 0.45 + 0.55 * arrowProgress;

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
        "relative inline-flex items-center cursor-pointer border-0 bg-transparent p-0 outline-none select-none focus-visible:ring-2 focus-visible:ring-black/40 rounded-full",
        className
      )}
      style={{
        width: maxFootprintWidth,
        height: cfg.restHeight,
      }}
      aria-label={label}
    >
      {/* Hidden Measurement Span */}
      <span
        ref={textMeasureRef}
        aria-hidden="true"
        className="absolute opacity-0 pointer-events-none whitespace-nowrap font-medium tracking-[-0.01em]"
        style={{ fontSize: cfg.fontSize }}
      >
        {label}
      </span>

      {/* Hidden SVG Gooey Metaball Filter */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id={filterId} x="-30%" y="-60%" width="180%" height="220%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={cfg.blur} result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11"
              result="goo"
            />
          </filter>
        </defs>
      </svg>

      {/* Visual Centered Assembly */}
      <span
        aria-hidden="true"
        className="relative block"
        style={{
          width: maxFootprintWidth,
          height: cfg.restHeight,
          transform: `translate3d(${shiftLeftForCenter}px, 0, 0)`,
        }}
      >
        {/* Layer 1: Liquid Morphing Pill + Emerging Circle */}
        <span
          className="absolute left-0 top-1/2 -translate-y-1/2 block"
          style={{
            width: maxFootprintWidth,
            height: cfg.restHeight,
            filter: useGoo ? `url(#${filterId})` : "none",
          }}
        >
          {/* Contracting Pill Body */}
          <span
            className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full"
            style={{
              width: currentPillWidth,
              height: currentPillHeight,
              backgroundColor: buttonColor,
            }}
          />

          {/* Emerging Circle Orb */}
          {progress > 0.01 && (
            <span
              className="absolute top-1/2 rounded-full"
              style={{
                width: circleDiameter,
                height: circleDiameter,
                left: 0,
                backgroundColor: buttonColor,
                transform: `translate3d(${circleCenterX - circleRadius}px, -50%, 0)`,
              }}
            />
          )}
        </span>

        {/* Layer 2: Crisp Unblurred Typography Inside Contracting Pill */}
        <span
          className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center justify-center whitespace-nowrap font-medium tracking-[-0.01em] pointer-events-none"
          style={{
            width: currentPillWidth,
            height: currentPillHeight,
            fontSize: currentFontSize,
            color: textColor,
          }}
        >
          {label}
        </span>

        {/* Crisp Arrow Icon Inside Budded Circle */}
        <span
          className="absolute top-1/2 left-0 flex items-center justify-center pointer-events-none"
          style={{
            width: circleDiameter,
            height: circleDiameter,
            color: textColor,
            opacity: arrowProgress,
            transform: `translate3d(${circleCenterX - circleRadius}px, -50%, 0) scale(${arrowScale})`,
          }}
        >
          <svg
            width={cfg.arrowSize}
            height={cfg.arrowSize}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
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

export default ArrowRevealButton;
