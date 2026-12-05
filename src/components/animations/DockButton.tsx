import { useState, useEffect, useRef, useId } from "react";
import { cn } from "@/lib/utils";

export interface DockButtonProps {
  label?: string;
  pillColor?: string;
  textColor?: string;
  circleColor?: string;
  dockedCircleColor?: string;
  arrowColor?: string;
  size?: "sm" | "md" | "lg";
  durationMs?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { height: 44, fontSize: 14, paddingX: 20, insetPad: 4, gapToCircle: 14, arrowSize: 15, blur: 4.5 },
  md: { height: 54, fontSize: 16, paddingX: 26, insetPad: 5, gapToCircle: 16, arrowSize: 17, blur: 5.5 },
  lg: { height: 62, fontSize: 17.5, paddingX: 30, insetPad: 5.5, gapToCircle: 18, arrowSize: 19, blur: 6.5 },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const DockButton = ({
  label = "Explore work",
  pillColor = "#F3DFCE",
  textColor = "#3D1F0D",
  circleColor = "#4D2C18",
  dockedCircleColor = "#4A2714",
  arrowColor = "#FFFFFF",
  size = "md",
  durationMs = 560,
  onClick,
  className = "",
}: DockButtonProps) => {
  const rawId = useId();
  const filterId = `dock-liquid-${rawId.replace(/:/g, "")}`;
  const cfg = SIZE_CONFIG[size];

  const pillMeasureRef = useRef<HTMLDivElement | null>(null);
  const [pillWidth, setPillWidth] = useState(148);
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
    const el = pillMeasureRef.current;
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
      if (lastTimeRef.current === null) lastTimeRef.current = now;
      const dt = Math.min(48, now - lastTimeRef.current);
      lastTimeRef.current = now;

      const target = targetRef.current;
      const current = progressRef.current;
      const step = dt / Math.max(180, durationRef.current);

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

  const H = cfg.height;
  const R = H / 2;
  const dockDiameter = H - cfg.insetPad * 2;
  const dockRadius = dockDiameter / 2;

  // Docked pill expands just enough to cradle the inner circle with symmetric cream border
  const dockedPillWidth =
    pillWidth - cfg.paddingX + cfg.gapToCircle + dockDiameter + cfg.insetPad;
  const totalFootprintWidth = Math.max(pillWidth + H, dockedPillWidth);

  const tMove = easeInOutCubic(progress);
  const tLead = easeOutCubic(progress);

  // Cream pill width expands smoothly to swallow & cradle the docking circle
  const currentPillWidth = lerp(pillWidth, dockedPillWidth, tMove);

  // Circle slides inward from touching right rim (pillWidth + R) to docked inside right end
  const circleRestCenterX = pillWidth + R;
  const circleDockedCenterX = dockedPillWidth - cfg.insetPad - dockRadius;
  const circleCenterX = lerp(circleRestCenterX, circleDockedCenterX, tMove);
  const currentCircleDiameter = lerp(H, dockDiameter, tMove);
  const currentCircleRadius = currentCircleDiameter / 2;

  // Subtle horizontal recentering keeps the whole assembly balanced on stage
  const restVisualCenter = (pillWidth + H) / 2;
  const dockedVisualCenter = dockedPillWidth / 2;
  const assemblyShiftX = lerp(
    (totalFootprintWidth - (pillWidth + H)) / 2,
    (totalFootprintWidth - dockedPillWidth) / 2 + (restVisualCenter - dockedVisualCenter) * 0.12,
    tMove
  );

  // Organic liquid metaball bridge active strictly mid-flight so resting & docked edges remain crisp
  const useGoo = !reducedMotion && progress > 0.008 && progress < 0.992;
  const edgeRamp = Math.min(1, Math.min(progress, 1 - progress) / 0.16);
  const activeBlur = Math.max(0.5, cfg.blur * edgeRamp);

  const midArc = Math.sin(Math.PI * progress);
  const liquidLeadRadius = Math.max(dockRadius * 0.78, R * (0.76 + 0.16 * midArc));
  const liquidDropX = lerp(pillWidth - R, dockedPillWidth - R, tLead) + midArc * (R * 0.28);

  const pad = Math.ceil(cfg.blur * 4);
  const svgX = -pad;
  const svgY = -pad;
  const svgW = totalFootprintWidth + pad * 2;
  const svgH = H + pad * 2;

  // Arrow shoots out right inside the circular mask and re-enters smoothly from behind (left edge), reversing on leave
  const arrowSlide = easeInOutCubic(progress);
  const arrowTravel = currentCircleDiameter * 0.96;
  const arrowOutX = arrowSlide * arrowTravel;
  const arrowOutOpacity = Math.max(0, 1 - arrowSlide * 1.45);
  const arrowInX = (arrowSlide - 1) * arrowTravel;
  const arrowInOpacity = Math.max(0, Math.min(1, (arrowSlide - 0.18) / 0.72));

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
        "relative inline-flex items-center cursor-pointer border-0 bg-transparent p-0 outline-none select-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-full touch-manipulation",
        className
      )}
      style={{
        width: totalFootprintWidth,
        height: H,
      }}
      aria-label={label}
    >
      {/* Hidden measurement pill */}
      <div
        ref={pillMeasureRef}
        aria-hidden="true"
        className="absolute opacity-0 pointer-events-none whitespace-nowrap font-medium tracking-[-0.015em]"
        style={{
          paddingLeft: cfg.paddingX,
          paddingRight: cfg.paddingX,
          fontSize: cfg.fontSize,
        }}
      >
        {label}
      </div>

      {/* Centered Assembly */}
      <span
        aria-hidden="true"
        className="relative block pointer-events-none"
        style={{
          width: totalFootprintWidth,
          height: H,
          transform: `translate3d(${assemblyShiftX}px, 0, 0)`,
        }}
      >
        {/* Layer 1: Unified Native SVG Liquid Cream Pill + Meniscus Drop */}
        <svg
          width={svgW}
          height={svgH}
          viewBox={`${svgX} ${svgY} ${svgW} ${svgH}`}
          className="pointer-events-none block"
          style={{
            position: "absolute",
            left: svgX,
            top: svgY,
            overflow: "visible",
            filter: "drop-shadow(0 8px 20px rgba(0, 0, 0, 0.22))",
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
            <rect
              x={0}
              y={0}
              width={currentPillWidth}
              height={H}
              rx={R}
              ry={R}
              fill={pillColor}
            />
            {useGoo && (
              <circle cx={liquidDropX} cy={R} r={liquidLeadRadius} fill={pillColor} />
            )}
          </g>
        </svg>

        {/* Layer 2: Crisp Unblurred Typography */}
        <span
          className="absolute top-0 left-0 h-full inline-flex items-center whitespace-nowrap font-medium tracking-[-0.015em]"
          style={{
            paddingLeft: cfg.paddingX,
            fontSize: cfg.fontSize,
            color: textColor,
          }}
        >
          {label}
        </span>

        {/* Layer 3: Docking Circle with Masked Internal Arrow Re-entry */}
        <span
          className="absolute top-1/2 left-0 rounded-full overflow-hidden flex items-center justify-center"
          style={{
            width: currentCircleDiameter,
            height: currentCircleDiameter,
            transform: `translate3d(${circleCenterX - currentCircleRadius}px, -50%, 0)`,
          }}
        >
          {/* Translucent resting cocoa tint */}
          <span
            className="absolute inset-0 rounded-full"
            style={{
              backgroundColor: circleColor,
              opacity: lerp(0.84, 0, tMove),
            }}
          />
          {/* Solid docked espresso circle fill */}
          <span
            className="absolute inset-0 rounded-full"
            style={{
              backgroundColor: dockedCircleColor,
              opacity: tMove,
            }}
          />

          {/* Exiting Arrow (leaves right edge inside circular mask) */}
          <span
            className="absolute inset-0 flex items-center justify-center"
            style={{
              color: arrowColor,
              opacity: arrowOutOpacity,
              transform: `translate3d(${arrowOutX}px, 0, 0)`,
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

          {/* Re-entering Arrow (arrives cleanly from behind left edge inside circular mask) */}
          <span
            className="absolute inset-0 flex items-center justify-center"
            style={{
              color: arrowColor,
              opacity: arrowInOpacity,
              transform: `translate3d(${arrowInX}px, 0, 0)`,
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
      </span>
    </button>
  );
};

export default DockButton;
