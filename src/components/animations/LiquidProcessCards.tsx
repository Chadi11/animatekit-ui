import { useState, useEffect, useRef, useId } from "react";
import { ArrowRight } from "lucide-react";

export interface LiquidProcessItem {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
}

export const DEFAULT_LIQUID_PROCESS_ITEMS: LiquidProcessItem[] = [
  {
    id: "proc-1",
    stepNumber: "01",
    title: "DISCOVER",
    description:
      "Every project begins with understanding your goals. I take the time to learn about your brand, target audience, and specific requirements.",
  },
  {
    id: "proc-2",
    stepNumber: "02",
    title: "DESIGN",
    description:
      "Creating expressive, functional interfaces that align with your vision while maintaining best practices in UX hierarchy and visual craft.",
  },
  {
    id: "proc-3",
    stepNumber: "03",
    title: "DEVELOP",
    description:
      "Building robust, performant web applications using modern technologies and frameworks, ensuring scalability, smooth motion, and maintainability.",
  },
  {
    id: "proc-4",
    stepNumber: "04",
    title: "DELIVER",
    description:
      "Launching your project with comprehensive testing, documentation, and ongoing support to ensure long-term confidence and reliability.",
  },
  {
    id: "proc-5",
    stepNumber: "05",
    title: "SCALE & OPTIMIZE",
    description:
      "Refining runtime budgets, component tokens, and motion telemetry so your product evolves seamlessly as traffic and features grow.",
  },
];

export interface LiquidProcessCardsProps {
  items?: LiquidProcessItem[];
  eyebrow?: string;
  heading?: string;
  summary?: string;
  hintText?: string;
  bgColor?: string;
  cardColor?: string;
  cardTextColor?: string;
  accentColor?: string;
  durationMs?: number;
  forceMobile?: boolean;
  className?: string;
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3.0);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

interface SingleLiquidCardProps {
  item: LiquidProcessItem;
  isExpanded: boolean;
  isMobile: boolean;
  cardColor: string;
  cardTextColor: string;
  accentColor: string;
  durationMs: number;
  reducedMotion: boolean;
  onEnter: () => void;
  onLeave: () => void;
  onToggle: () => void;
}

const SingleLiquidProcessCard = ({
  item,
  isExpanded,
  isMobile,
  cardColor,
  cardTextColor,
  accentColor,
  durationMs,
  reducedMotion,
  onEnter,
  onLeave,
  onToggle,
}: SingleLiquidCardProps) => {
  const rawId = useId();
  const filterId = `liquid-card-goo-${rawId.replace(/:/g, "")}`;
  const cardRef = useRef<HTMLDivElement | null>(null);
  const descRef = useRef<HTMLParagraphElement | null>(null);

  const [cardWidth, setCardWidth] = useState(540);
  const [descHeight, setDescHeight] = useState(64);
  const [progress, setProgress] = useState(0);

  const progressRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const lastPointerRef = useRef<string>("mouse");

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setCardWidth(w);
      if (descRef.current) {
        const dh = descRef.current.scrollHeight;
        if (dh > 0) setDescHeight(dh);
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (descRef.current) ro.observe(descRef.current);
    return () => ro.disconnect();
  }, [item.description, isMobile]);

  useEffect(() => {
    targetRef.current = isExpanded ? 1 : 0;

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
      const step = dt / Math.max(180, durationMs);
      let next = current;

      if (target > current) {
        next = Math.min(1, current + step);
      } else if (target < current) {
        next = Math.max(0, current - step);
      }

      progressRef.current = next;
      setProgress(next);

      if (next !== target) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    if (progressRef.current !== targetRef.current) {
      rafRef.current = requestAnimationFrame(tick);
    }

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isExpanded, durationMs, reducedMotion]);

  const orbSize = isMobile ? 42 : 48;
  const closedHeight = isMobile ? 68 : 76;
  const openExtra = descHeight + (isMobile ? 28 : 34);
  const currentHeight = closedHeight + openExtra * easeInOutCubic(progress);

  // Liquid metaball geometry (Liquid Arrow Button physics adapted horizontally & vertically for card opening):
  // Stage 1: orb stretches a gooey neck while melting into the expanding rounded card
  // Stage 2: card opens downward smoothly while orb emerges docked cleanly on the bottom-right corner
  const bodyT = easeInOutCubic(progress);
  const orbGapRest = 10;
  const bodyWidthRest = Math.max(180, cardWidth - orbSize - orbGapRest);
  const bodyWidthOpen = cardWidth;
  const currentBodyW = bodyWidthRest + (bodyWidthOpen - bodyWidthRest) * easeOutCubic(Math.min(1, progress * 1.35));

  // Orb position glides across the right flank like liquid water pinching and re-emerging inside the opened card
  const orbRestX = cardWidth - orbSize * 0.5;
  const orbOpenX = cardWidth - orbSize * 0.5 - (isMobile ? 18 : 24);
  const orbX = orbRestX + (orbOpenX - orbRestX) * bodyT;
  const orbRestY = closedHeight * 0.5;
  const orbOpenY = currentHeight - orbSize * 0.5 - (isMobile ? 16 : 20);
  const orbY = orbRestY + (orbOpenY - orbRestY) * bodyT;

  const orbScale =
    progress < 0.45
      ? 1 - 0.16 * Math.sin((progress / 0.45) * Math.PI)
      : 1 + 0.06 * Math.sin(((progress - 0.45) / 0.55) * Math.PI);

  const revealOpacity = Math.max(0, Math.min(1, (progress - 0.28) / 0.52));
  const revealY = (1 - revealOpacity) * 14;
  const arrowRotateDeg = bodyT * 45;

  return (
    <div
      ref={cardRef}
      role="button"
      tabIndex={0}
      aria-expanded={isExpanded}
      onPointerDown={(e) => {
        lastPointerRef.current = e.pointerType || "mouse";
      }}
      onMouseEnter={() => {
        if (lastPointerRef.current === "mouse" && !isMobile) onEnter();
      }}
      onMouseLeave={() => {
        if (lastPointerRef.current === "mouse" && !isMobile) onLeave();
      }}
      onClick={() => onToggle()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggle();
        }
      }}
      style={{ height: `${currentHeight.toFixed(1)}px` }}
      className="relative w-full cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A00] rounded-[28px]"
    >
      {/* Layer 1: SVG Metaball Gooey Liquid Card & Orb Backdrop (shapes only so text never blurs) */}
      <svg
        width={cardWidth}
        height={Math.ceil(currentHeight)}
        viewBox={`0 0 ${cardWidth} ${Math.ceil(currentHeight)}`}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
      >
        <defs>
          <filter id={filterId} x="-15%" y="-25%" width="130%" height="150%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6.5" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>

        <g filter={`url(#${filterId})`}>
          {/* Expanding rounded card shell */}
          <rect
            x={0}
            y={0}
            width={Math.max(40, currentBodyW)}
            height={Math.max(closedHeight, currentHeight)}
            rx={28}
            ry={28}
            fill={cardColor}
          />
          {/* Viscous liquid orb bridging from outside right into docked corner */}
          <circle
            cx={orbX}
            cy={orbY}
            r={(orbSize * 0.5) * orbScale}
            fill={cardColor}
          />
        </g>
      </svg>

      {/* Layer 2: Crisp Foreground Typography & Accent Orb Overlay */}
      <div
        style={{
          color: cardTextColor,
          paddingRight: progress > 0.45 ? (isMobile ? "20px" : "28px") : `${orbSize + 24}px`,
        }}
        className={`relative z-10 h-full flex flex-col justify-start ${
          isMobile ? "px-5 py-5" : "px-7 py-[22px]"
        }`}
      >
        {/* Top Compact Row: Visible at rest & open */}
        <div className="flex items-center gap-3.5 min-h-[32px]">
          <span
            style={{ color: accentColor }}
            className="text-xs sm:text-sm font-mono font-semibold tabular-nums tracking-wider shrink-0"
          >
            {item.stepNumber}
          </span>
          <h3
            className={`font-bold tracking-[-0.02em] leading-none truncate ${
              isMobile ? "text-base sm:text-lg" : "text-lg sm:text-xl"
            }`}
          >
            {item.title}
          </h3>
        </div>

        {/* Expanded Body Copy: Smoothly reveals as card flows open */}
        <div
          aria-hidden={!isExpanded && progress < 0.08}
          style={{
            opacity: revealOpacity,
            transform: `translate3d(0, ${revealY.toFixed(2)}px, 0)`,
            pointerEvents: isExpanded ? "auto" : "none",
          }}
          className={`mt-3 overflow-hidden ${isMobile ? "pr-12" : "pr-16"}`}
        >
          <p
            ref={descRef}
            style={{ color: cardTextColor, opacity: 0.78 }}
            className={`leading-relaxed ${isMobile ? "text-xs sm:text-sm" : "text-sm sm:text-[15px]"}`}
          >
            {item.description}
          </p>
        </div>
      </div>

      {/* Layer 3: Sharp Interactive Directional Arrow Inside Liquid Orb */}
      <div
        aria-hidden="true"
        style={{
          width: `${orbSize}px`,
          height: `${orbSize}px`,
          left: `${orbX - orbSize * 0.5}px`,
          top: `${orbY - orbSize * 0.5}px`,
          backgroundColor: progress > 0.35 ? accentColor : "transparent",
          color: progress > 0.35 ? "#FFFFFF" : cardTextColor,
          transform: `scale(${orbScale.toFixed(3)})`,
          transition: "background-color 220ms ease, color 220ms ease",
        }}
        className="absolute z-20 rounded-full flex items-center justify-center pointer-events-none"
      >
        <ArrowRight
          style={{ transform: `rotate(${arrowRotateDeg.toFixed(1)}deg)` }}
          className="w-4 h-4 sm:w-[18px] sm:h-[18px]"
        />
      </div>
    </div>
  );
};

export const LiquidProcessCards = ({
  items = DEFAULT_LIQUID_PROCESS_ITEMS,
  eyebrow = "01 – 05 · WORKFLOW",
  heading = "How ideas become resilient products.",
  summary = "Every engagement follows five focused stages—combining strategy, bespoke interaction design, clean engineering, and long-term optimization.",
  hintText = "Hover or tap a stage to unfold",
  bgColor = "#0B0B0D",
  cardColor = "#F4F0EC",
  cardTextColor = "#111114",
  accentColor = "#FF5A00",
  durationMs = 560,
  forceMobile = false,
  className = "",
}: LiquidProcessCardsProps) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(1120);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setContainerWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isMobile = forceMobile || containerWidth < 760;
  const activeIdx = hoveredIdx !== null ? hoveredIdx : pinnedIdx;

  return (
    <section
      ref={sectionRef}
      style={{
        backgroundColor: bgColor,
        color: "#F4F0EC",
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={`w-full ${isMobile ? "px-4 py-10" : "px-8 md:px-14 py-16 lg:py-24"} ${className}`}
    >
      <div
        className={`max-w-[1160px] mx-auto grid items-start ${
          isMobile ? "grid-cols-1 gap-8" : "grid-cols-12 gap-10 lg:gap-14"
        }`}
      >
        {/* Left Editorial Narrative Column */}
        <div className={`${isMobile ? "" : "col-span-5 sticky top-12"} space-y-4`}>
          <p
            style={{ color: accentColor }}
            className="text-xs font-mono uppercase tracking-[0.2em]"
          >
            {eyebrow}
          </p>
          <h2
            style={{
              fontFamily: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif",
              textWrap: "balance",
            }}
            className={`font-bold tracking-[-0.03em] leading-[1.06] text-white ${
              isMobile ? "text-3xl" : "text-4xl lg:text-[46px]"
            }`}
          >
            {heading}
          </h2>
          <p
            className={`text-zinc-400 leading-relaxed max-w-md ${
              isMobile ? "text-sm" : "text-base"
            }`}
          >
            {summary}
          </p>
          <p className="pt-2 text-xs font-mono uppercase tracking-[0.16em] text-zinc-500">
            {hintText}
          </p>
        </div>

        {/* Right Stack of 5 Rounded Liquid-Expand Cards */}
        <div className={`${isMobile ? "" : "col-span-7"} flex flex-col gap-3.5`}>
          {items.map((item, idx) => (
            <SingleLiquidProcessCard
              key={item.id}
              item={item}
              isExpanded={activeIdx === idx}
              isMobile={isMobile}
              cardColor={cardColor}
              cardTextColor={cardTextColor}
              accentColor={accentColor}
              durationMs={durationMs}
              reducedMotion={reducedMotion}
              onEnter={() => setHoveredIdx(idx)}
              onLeave={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
              onToggle={() => setPinnedIdx((prev) => (prev === idx ? null : idx))}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default LiquidProcessCards;
