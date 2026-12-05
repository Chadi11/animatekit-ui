import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface BouncyButtonProps {
  label?: string;
  buttonColor?: string;
  textColor?: string;
  size?: "sm" | "md" | "lg";
  tiltDeg?: number;
  stiffness?: number;
  damping?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { height: 40, fontSize: 13, paddingX: 16, gap: 4, arrowSize: 15 },
  md: { height: 48, fontSize: 15, paddingX: 20, gap: 4, arrowSize: 17 },
  lg: { height: 56, fontSize: 17, paddingX: 24, gap: 5, arrowSize: 19 },
};

const BouncyButton = ({
  label = "LEARN MORE",
  buttonColor = "#0033FF",
  textColor = "#FFFFFF",
  size = "md",
  tiltDeg = -2.8,
  stiffness = 320,
  damping = 15,
  onClick,
  className = "",
}: BouncyButtonProps) => {
  const cfg = SIZE_CONFIG[size];
  const labelMeasureRef = useRef<HTMLDivElement | null>(null);
  const [labelWidth, setLabelWidth] = useState(142);
  const [hovered, setHovered] = useState(false);
  const [springVal, setSpringVal] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const posRef = useRef(0);
  const velRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const physicsRef = useRef({ stiffness, damping });

  physicsRef.current = { stiffness, damping };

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
    const updateWidth = () => {
      const w = Math.ceil(el.getBoundingClientRect().width);
      if (w > 0) setLabelWidth(w);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, [label, size]);

  useEffect(() => {
    targetRef.current = hovered ? 1 : 0;

    if (reducedMotion) {
      posRef.current = targetRef.current;
      velRef.current = 0;
      setSpringVal(targetRef.current);
      return;
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTimeRef.current = null;

    const tick = (now: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = now;
      const dt = Math.min(0.032, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;

      const { stiffness: k, damping: d } = physicsRef.current;
      const target = targetRef.current;
      const x = posRef.current;
      const v = velRef.current;

      const force = -k * (x - target) - d * v;
      const nextVel = v + force * dt;
      const nextPos = x + nextVel * dt;

      posRef.current = nextPos;
      velRef.current = nextVel;
      setSpringVal(nextPos);

      if (Math.abs(nextPos - target) > 0.0008 || Math.abs(nextVel) > 0.002) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        posRef.current = target;
        velRef.current = 0;
        setSpringVal(target);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [hovered, reducedMotion]);

  const boxSize = cfg.height;
  const gap = cfg.gap;
  const totalWidth = boxSize + gap + labelWidth;

  // Arrow starts left (0), jumps right (labelWidth + gap)
  const arrowX = springVal * (labelWidth + gap);
  // Label starts right (boxSize + gap), jumps left (0) and tilts smoothly on spring
  const labelX = (1 - springVal) * (boxSize + gap);
  const labelRotate = springVal * tiltDeg;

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
        "relative inline-block cursor-pointer border-0 bg-transparent p-0 outline-none select-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600",
        className
      )}
      style={{ width: totalWidth, height: boxSize }}
      aria-label={label}
    >
      {/* Square Arrow Block */}
      <span
        aria-hidden="true"
        className="absolute top-0 left-0 flex items-center justify-center will-change-transform"
        style={{
          width: boxSize,
          height: boxSize,
          backgroundColor: buttonColor,
          color: textColor,
          transform: `translate3d(${arrowX}px, 0, 0)`,
        }}
      >
        <svg
          width={cfg.arrowSize}
          height={cfg.arrowSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <line x1="4" y1="12" x2="19" y2="12" />
          <polyline points="13 6 19 12 13 18" />
        </svg>
      </span>

      {/* Tilting Label Block */}
      <span
        ref={labelMeasureRef}
        className="absolute top-0 left-0 inline-flex items-center justify-center whitespace-nowrap font-bold uppercase tracking-[-0.03em] will-change-transform origin-center"
        style={{
          height: boxSize,
          paddingLeft: cfg.paddingX,
          paddingRight: cfg.paddingX,
          fontSize: cfg.fontSize,
          backgroundColor: buttonColor,
          color: textColor,
          transform: `translate3d(${labelX}px, 0, 0) rotate(${labelRotate}deg)`,
        }}
      >
        {label}
      </span>
    </button>
  );
};

export default BouncyButton;
