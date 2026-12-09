import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";

export interface CurveTraceStepItem {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
  image: string;
}

export interface CurveTraceStepsProps {
  items?: CurveTraceStepItem[];
  kickerText?: string;
  headerTitle?: string;
  headerDescription?: string;
  ctaLabel?: string;
  scrollDownText?: string;
  bgColor?: string;
  textColor?: string;
  mutedColor?: string;
  accentColor?: string;
  secondaryAccentColor?: string;
  trackColor?: string;
  strokeWidth?: number;
  runwayHeight?: number;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  className?: string;
}

export const DEFAULT_CURVE_TRACE_STEPS: CurveTraceStepItem[] = [
  {
    id: "ct-1",
    stepNumber: "01",
    title: "Spark",
    description: "Align goals, core audience, and creative direction.",
    image: "",
  },
  {
    id: "ct-2",
    stepNumber: "02",
    title: "Architecture",
    description: "Shape clear grid rhythm and component hierarchy.",
    image: "",
  },
  {
    id: "ct-3",
    stepNumber: "03",
    title: "Choreography",
    description: "Sculpt tactile hover and scroll-scrubbed motion.",
    image: "",
  },
  {
    id: "ct-4",
    stepNumber: "04",
    title: "Release",
    description: "Polish contrast, accessibility, and responsive speed.",
    image: "",
  },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

// Soft pop curve for milestone emblems & text cards on line arrival
const popEase = (t: number) => {
  const c = clamp01(t);
  const c1 = 1.35;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
};

const StepIcon = ({ index, stroke }: { index: number; stroke: string }) => {
  if (index === 0) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M9 18h6" />
        <path d="M10 22h4" />
        <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2h6c0-.8.4-1.5 1-2A7 7 0 0 0 12 2Z" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <path d="M14 17.5h7" />
        <path d="M17.5 14v7" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M4 17c3.5-8 6-8 8 0s4.5 8 8 0" />
        <circle cx="12" cy="7" r="2.2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <path d="M5 12h14" />
      <path d="m13 5 7 7-7 7" />
    </svg>
  );
};

interface CurveNode {
  x: number;
  y: number;
}

const buildSmoothDesktopPath = (w: number, h: number): { d: string; nodes: CurveNode[] } => {
  const topStartX = w * 0.51;
  const rightCrestX = w * 0.67;
  const leftBendX = w * 0.45;
  const exitX = w * 0.56;

  const y1 = h * 0.19;
  const y2 = h * 0.43;
  const y3 = h * 0.66;
  const y4 = h * 0.87;

  const d = [
    `M ${topStartX.toFixed(1)} 0`,
    `C ${(w * 0.56).toFixed(1)} ${(h * 0.08).toFixed(1)}, ${rightCrestX.toFixed(1)} ${(h * 0.10).toFixed(1)}, ${rightCrestX.toFixed(1)} ${y1.toFixed(1)}`,
    `C ${rightCrestX.toFixed(1)} ${(h * 0.30).toFixed(1)}, ${leftBendX.toFixed(1)} ${(h * 0.32).toFixed(1)}, ${leftBendX.toFixed(1)} ${y2.toFixed(1)}`,
    `C ${leftBendX.toFixed(1)} ${(h * 0.54).toFixed(1)}, ${rightCrestX.toFixed(1)} ${(h * 0.55).toFixed(1)}, ${rightCrestX.toFixed(1)} ${y3.toFixed(1)}`,
    `C ${rightCrestX.toFixed(1)} ${(h * 0.76).toFixed(1)}, ${leftBendX.toFixed(1)} ${(h * 0.77).toFixed(1)}, ${leftBendX.toFixed(1)} ${y4.toFixed(1)}`,
    `C ${leftBendX.toFixed(1)} ${(h * 0.94).toFixed(1)}, ${(w * 0.52).toFixed(1)} ${(h * 0.97).toFixed(1)}, ${exitX.toFixed(1)} ${h.toFixed(1)}`,
  ].join(" ");

  return {
    d,
    nodes: [
      { x: rightCrestX, y: y1 },
      { x: leftBendX, y: y2 },
      { x: rightCrestX, y: y3 },
      { x: leftBendX, y: y4 },
    ],
  };
};

const buildSmoothMobilePath = (_w: number, h: number): { d: string; nodes: CurveNode[] } => {
  const xA = 44;
  const xB = 30;
  const y0 = h * 0.31;
  const y1 = h * 0.41;
  const y2 = h * 0.57;
  const y3 = h * 0.73;
  const y4 = h * 0.89;

  const d = [
    `M 96 ${y0.toFixed(1)}`,
    `C 64 ${y0.toFixed(1)}, ${xA} ${(y0 + h * 0.04).toFixed(1)}, ${xA} ${y1.toFixed(1)}`,
    `C ${xA} ${(y1 + h * 0.08).toFixed(1)}, ${xB} ${(y2 - h * 0.08).toFixed(1)}, ${xB} ${y2.toFixed(1)}`,
    `C ${xB} ${(y2 + h * 0.08).toFixed(1)}, ${xA} ${(y3 - h * 0.08).toFixed(1)}, ${xA} ${y3.toFixed(1)}`,
    `C ${xA} ${(y3 + h * 0.08).toFixed(1)}, ${xB} ${(y4 - h * 0.08).toFixed(1)}, ${xB} ${y4.toFixed(1)}`,
    `C ${xB} ${(h * 0.95).toFixed(1)}, 42 ${h.toFixed(1)}, 52 ${h.toFixed(1)}`,
  ].join(" ");

  return {
    d,
    nodes: [
      { x: xA, y: y1 },
      { x: xB, y: y2 },
      { x: xA, y: y3 },
      { x: xB, y: y4 },
    ],
  };
};

const CurveTraceSteps = ({
  items = DEFAULT_CURVE_TRACE_STEPS,
  kickerText = "PROCESS",
  headerTitle = "From spark to launch,\nstage by stage.",
  headerDescription = "One dedicated crew from discovery call through release day. Clear checkpoints, zero surprises.",
  ctaLabel = "Explore how we build",
  scrollDownText = "Scroll down",
  bgColor = "#09090B",
  textColor = "#EFEBE6",
  mutedColor = "#A89F98",
  accentColor = "#FF9E00",
  secondaryAccentColor = "#38190B",
  trackColor = "#2A2421",
  strokeWidth = 7,
  runwayHeight = 2500,
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: CurveTraceStepsProps) => {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const activePathRef = useRef<SVGPathElement>(null);

  const iconRefs = useRef<(HTMLDivElement | null)[]>([]);
  const copyRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [stageSize, setStageSize] = useState({ width: 1120, height: 640 });
  const [reducedMotion, setReducedMotion] = useState(false);

  const targetRef = useRef(0);
  const smoothRef = useRef(0);
  const pathLengthRef = useRef(1);
  const triggersRef = useRef<number[]>([0.14, 0.40, 0.64, 0.84]);

  const isMobile = forceMobile || stageSize.width < 700;

  const { d: svgPathD, nodes: curveNodes } = useMemo(() => {
    const { width, height } = stageSize;
    return isMobile
      ? buildSmoothMobilePath(width, height)
      : buildSmoothDesktopPath(width, height);
  }, [isMobile, stageSize]);

  const applyProgress = useCallback(
    (pRaw: number) => {
      const p = reducedMotion ? 1 : clamp01(pRaw);
      const totalLen = Math.max(1, pathLengthRef.current);

      if (activePathRef.current) {
        activePathRef.current.style.strokeDashoffset = (totalLen * (1 - p)).toFixed(2);
      }

      const triggers = triggersRef.current;
      for (let i = 0; i < items.length; i++) {
        const startT = triggers[i] ?? Math.min(0.86, 0.14 + i * 0.22);
        const raw = clamp01((p - startT) / 0.12);
        const reveal = smoothstep(raw);
        const poppedScale = raw > 0 ? 0.62 + 0.38 * popEase(raw) : 0.62;

        const iconEl = iconRefs.current[i];
        const copyEl = copyRefs.current[i];

        if (iconEl) {
          iconEl.style.opacity = Math.min(1, reveal * 1.45).toFixed(4);
          iconEl.style.transform = `scale(${poppedScale.toFixed(4)})`;
        }
        if (copyEl) {
          const ty = (1 - popEase(raw)) * 14;
          copyEl.style.opacity = reveal.toFixed(4);
          copyEl.style.transform = `translate3d(0px, ${ty.toFixed(2)}px, 0px)`;
        }
      }
    },
    [items.length, reducedMotion]
  );

  // Measure path length and calibrate trigger fractions precisely where active stroke passes each curve node
  useEffect(() => {
    const pEl = activePathRef.current;
    if (!pEl) return;
    const total = pEl.getTotalLength();
    if (!Number.isFinite(total) || total <= 0) return;

    pathLengthRef.current = total;
    pEl.style.strokeDasharray = total.toFixed(2);

    const samples = 140;
    const points = Array.from({ length: samples + 1 }, (_, k) => ({
      frac: k / samples,
      pt: pEl.getPointAtLength((k / samples) * total),
    }));

    const nextTriggers = curveNodes.map((node, idx) => {
      let bestFrac = 0.14 + idx * 0.22;
      let bestDist = Infinity;
      const minFloor = idx === 0 ? 0.04 : Math.min(0.78, idx * 0.2);
      for (const s of points) {
        if (s.frac < minFloor) continue;
        const dx = s.pt.x - node.x;
        const dy = s.pt.y - node.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestDist) {
          bestDist = d2;
          bestFrac = s.frac;
        }
      }
      return Math.max(0.04, Math.min(0.88, bestFrac - 0.035));
    });

    for (let i = 1; i < nextTriggers.length; i++) {
      if (nextTriggers[i] <= nextTriggers[i - 1] + 0.09) {
        nextTriggers[i] = Math.min(0.9, nextTriggers[i - 1] + 0.1);
      }
    }

    triggersRef.current = nextTriggers;
    applyProgress(smoothRef.current);
  }, [applyProgress, curveNodes, svgPathD]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const sEl = stageRef.current;
    if (!sEl) return;
    const measure = () => {
      const rect = sEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: Math.round(rect.width), height: Math.round(rect.height) });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(sEl);
    return () => ro.disconnect();
  }, [forceMobile, useViewportScroll]);

  useEffect(() => {
    const runwayEl = runwayRef.current;
    if (!runwayEl) return;

    const findScrollParent = (el: HTMLElement | null): HTMLElement | null => {
      let cur = el?.parentElement ?? null;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        const oy = window.getComputedStyle(cur).overflowY;
        if (oy === "auto" || oy === "scroll" || oy === "overlay") {
          return cur;
        }
        cur = cur.parentElement;
      }
      return null;
    };

    const scrollRoot = !useViewportScroll
      ? scrollBoxRef.current
      : findScrollParent(runwayEl);

    let rafId = 0;

    const readTarget = () => {
      const rEl = runwayRef.current;
      if (!rEl) return 0;
      const rootRect = scrollRoot
        ? scrollRoot.getBoundingClientRect()
        : { top: 0, bottom: window.innerHeight };
      const viewHeight = Math.max(240, rootRect.bottom - rootRect.top);
      const runwayRect = rEl.getBoundingClientRect();
      return clamp01((rootRect.top - runwayRect.top) / Math.max(1, rEl.offsetHeight - viewHeight));
    };

    const tick = () => {
      rafId = 0;
      const target = targetRef.current;
      const cur = smoothRef.current;
      const diff = target - cur;
      if (reducedMotion || Math.abs(diff) < 0.00015) {
        smoothRef.current = target;
        applyProgress(target);
        return;
      }
      const next = cur + diff * 0.14;
      smoothRef.current = next;
      applyProgress(next);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetRef.current = readTarget();
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const initial = readTarget();
    targetRef.current = initial;
    smoothRef.current = initial;
    applyProgress(initial);

    const listenerTarget: EventTarget = scrollRoot ?? window;
    listenerTarget.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      listenerTarget.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [applyProgress, forceMobile, reducedMotion, runwayHeight, useViewportScroll]);

  const gridStyle = {
    backgroundColor: bgColor,
    backgroundImage:
      "linear-gradient(to right, rgba(239, 235, 230, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(239, 235, 230, 0.055) 1px, transparent 1px)",
    backgroundSize: "56px 56px",
  };

  const scrollLeadIn = (
    <div
      style={gridStyle}
      className={`w-full ${
        useViewportScroll ? "h-[46vh]" : "h-[240px] sm:h-[260px]"
      } flex flex-col items-center justify-center gap-3 select-none border-b border-white/10`}
    >
      <span
        style={{ color: mutedColor }}
        className="font-mono text-xs uppercase tracking-[0.22em]"
      >
        {scrollDownText}
      </span>
      <ArrowDown className="w-4 h-4 opacity-70 animate-bounce" style={{ color: accentColor }} />
    </div>
  );

  const stage = (
    <div
      ref={stageRef}
      style={{
        ...gridStyle,
        color: textColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
      className={`sticky top-0 w-full ${
        useViewportScroll ? "h-screen" : "h-[640px]"
      } overflow-hidden select-none`}
    >
      {/* Pre-Drawn Smooth Base Rail + Glowing Thick Accent Trace Overlay (No Self-Loops) */}
      <svg
        width={stageSize.width}
        height={stageSize.height}
        viewBox={`0 0 ${stageSize.width} ${stageSize.height}`}
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
        aria-hidden="true"
      >
        <path
          d={svgPathD}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          ref={activePathRef}
          d={svgPathD}
          fill="none"
          stroke={accentColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Editorial Left Column Header */}
      <div
        className={`relative z-20 ${
          isMobile
            ? "px-5 pt-6 max-w-full"
            : "absolute left-[5.5%] top-[18%] max-w-[35%]"
        }`}
      >
        <div
          style={{ color: accentColor }}
          className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.18em] mb-3"
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
            <circle cx="10" cy="10" r="7" />
            <path d="M10 3v4M10 13v4M3 10h4M13 10h4" />
          </svg>
          <span>{kickerText}</span>
        </div>

        <h2
          className={`${
            isMobile ? "text-2xl" : "text-3xl md:text-4xl lg:text-[46px]"
          } font-bold tracking-[-0.03em] leading-[1.06] whitespace-pre-line`}
        >
          {headerTitle}
        </h2>

        <p
          style={{ color: mutedColor }}
          className={`${
            isMobile ? "text-xs mt-2.5" : "text-sm md:text-[15px] mt-4 max-w-sm"
          } leading-relaxed`}
        >
          {headerDescription}
        </p>

        <div
          style={{ color: accentColor }}
          className="inline-flex items-center gap-2 mt-5 text-xs font-semibold tracking-tight"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>

      {/* Milestone Badges Positioned Along Smooth Curve Crests */}
      {items.slice(0, 4).map((item, idx) => {
        const node = curveNodes[idx];
        if (!node) return null;

        const iconSize = isMobile ? 38 : 44;

        return (
          <div
            key={item.id}
            style={{
              left: `${Math.round(node.x - iconSize / 2)}px`,
              top: `${Math.round(node.y - iconSize / 2)}px`,
            }}
            className="absolute z-20 flex items-center gap-4"
          >
            <div
              ref={(el) => {
                iconRefs.current[idx] = el;
              }}
              style={{
                width: `${iconSize}px`,
                height: `${iconSize}px`,
                backgroundColor: secondaryAccentColor,
                borderColor: accentColor,
                opacity: 0,
              }}
              className="shrink-0 rounded-full border-2 shadow-[0_10px_28px_rgba(0,0,0,0.55)] flex items-center justify-center will-change-transform"
            >
              <StepIcon index={idx} stroke="#EFEBE6" />
            </div>

            <div
              ref={(el) => {
                copyRefs.current[idx] = el;
              }}
              style={{
                opacity: 0,
                maxWidth: isMobile
                  ? `${Math.max(180, stageSize.width - node.x - 42)}px`
                  : `${Math.max(190, Math.round(stageSize.width - node.x - 48))}px`,
              }}
              className="min-w-0 will-change-transform"
            >
              <span
                style={{ color: accentColor }}
                className="block font-mono text-[10px] font-bold tracking-[0.16em] tabular-nums"
              >
                {item.stepNumber}
              </span>
              <h3 className={`${isMobile ? "text-base" : "text-lg md:text-xl"} font-bold tracking-tight leading-snug`}>
                {item.title}
              </h3>
              <p
                style={{ color: mutedColor }}
                className="text-[11px] sm:text-xs leading-snug mt-0.5 line-clamp-2"
              >
                {item.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );

  if (useViewportScroll) {
    return (
      <div style={gridStyle} className={`w-full ${className}`}>
        {scrollLeadIn}
        <div ref={runwayRef} style={{ height: `${runwayHeight}px` }} className="relative w-full">
          {stage}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={scrollBoxRef}
      style={gridStyle}
      className={`relative w-full h-[640px] overflow-y-auto ${className}`}
    >
      {scrollLeadIn}
      <div ref={runwayRef} style={{ height: `${runwayHeight}px` }} className="relative w-full">
        {stage}
      </div>
    </div>
  );
};

export default CurveTraceSteps;
