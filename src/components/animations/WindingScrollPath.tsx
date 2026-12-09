import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

export interface WindingStepItem {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
  image: string;
}

export interface WindingScrollPathProps {
  items?: WindingStepItem[];
  headerTitle?: string;
  headerDescription?: string;
  ctaLabel?: string;
  scrollDownText?: string;
  scrollUpText?: string;
  bgColor?: string;
  textColor?: string;
  mutedColor?: string;
  accentColor?: string;
  titleColor?: string;
  strokeWidth?: number;
  runwayHeight?: number;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  className?: string;
}

export const DEFAULT_WINDING_STEPS: WindingStepItem[] = [
  {
    id: "winding-1",
    stepNumber: "1",
    title: "Discovery & Brief",
    description:
      "Clarify audience intent, spatial hierarchy, and the core visual narrative before layout begins.",
    image: "",
  },
  {
    id: "winding-2",
    stepNumber: "2",
    title: "Structure & Rhythm",
    description:
      "Establish balanced proportions, modular grids, and smooth pacing across every scrolling chapter.",
    image: "",
  },
  {
    id: "winding-3",
    stepNumber: "3",
    title: "Interactive Motion",
    description:
      "Bind SVG strokes, badges, and reveal timing to scrubbed compositor transforms with zero jank.",
    image: "",
  },
  {
    id: "winding-4",
    stepNumber: "4",
    title: "Craft & Refinement",
    description:
      "Tune contrast, micro-curves, and responsive transitions so desktop and mobile feel equally intentional.",
    image: "",
  },
  {
    id: "winding-5",
    stepNumber: "5",
    title: "Production Launch",
    description:
      "Ship accessible, dependency-light React code tuned for instant loads and crisp edge-to-edge delivery.",
    image: "",
  },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

interface StepAnchor {
  x: number;
  y: number;
  side: "left" | "right";
  badgeOffsetPx: number;
  probeX: number;
  probeY: number;
}

const buildDesktopPath = (w: number, h: number) => {
  const cx = w * 0.5;
  const rx = w * 0.91;
  const lx = w * 0.065;

  const y1Top = h * 0.245;
  const y2Bot = h * 0.435;
  const y3Bot = h * 0.605;
  const y4Bot = h * 0.775;
  const y5Exit = h * 0.945;

  const loop1X = w * 0.51;
  const loop2X = w * 0.51;
  const loopR = Math.min(34, Math.max(22, w * 0.025));

  return [
    // Enter straight down from top-center edge (y = 0)
    `M ${cx.toFixed(1)} 0`,
    `L ${cx.toFixed(1)} ${(h * 0.14).toFixed(1)}`,
    // Sweep cleanly underneath Step 1 (top-right) toward right turn
    `C ${cx.toFixed(1)} ${y1Top.toFixed(1)}, ${(w * 0.62).toFixed(1)} ${y1Top.toFixed(1)}, ${(w * 0.85).toFixed(1)} ${y1Top.toFixed(1)}`,
    // Smooth turnaround at right edge down to pass over/around Step 2 lane
    `C ${rx.toFixed(1)} ${y1Top.toFixed(1)}, ${rx.toFixed(1)} ${(y1Top + h * 0.045).toFixed(1)}, ${(w * 0.84).toFixed(1)} ${(y1Top + h * 0.045).toFixed(1)}`,
    // Sweep leftward across center toward left turnaround above Step 2
    `L ${(w * 0.14).toFixed(1)} ${(y1Top + h * 0.045).toFixed(1)}`,
    // Smooth left turnaround framing Step 2 inside (no self-loop on this turn)
    `C ${lx.toFixed(1)} ${(y1Top + h * 0.045).toFixed(1)}, ${lx.toFixed(1)} ${y2Bot.toFixed(1)}, ${(w * 0.15).toFixed(1)} ${y2Bot.toFixed(1)}`,
    // Head rightward toward center loop #1
    `L ${(loop1X - loopR).toFixed(1)} ${y2Bot.toFixed(1)}`,
    // Cursive loop-on-itself: rises up, arcs left over top, drops cleanly back rightward
    `C ${(loop1X + loopR * 0.35).toFixed(1)} ${y2Bot.toFixed(1)}, ${(loop1X + loopR * 0.85).toFixed(1)} ${(y2Bot - loopR * 1.45).toFixed(1)}, ${loop1X.toFixed(1)} ${(y2Bot - loopR * 1.45).toFixed(1)}`,
    `C ${(loop1X - loopR * 0.85).toFixed(1)} ${(y2Bot - loopR * 1.45).toFixed(1)}, ${(loop1X - loopR * 0.35).toFixed(1)} ${y2Bot.toFixed(1)}, ${(loop1X + loopR).toFixed(1)} ${y2Bot.toFixed(1)}`,
    // Continue rightward over Step 3 (right)
    `L ${(w * 0.85).toFixed(1)} ${y2Bot.toFixed(1)}`,
    // Turn around right edge framing Step 3 inside
    `C ${rx.toFixed(1)} ${y2Bot.toFixed(1)}, ${rx.toFixed(1)} ${y3Bot.toFixed(1)}, ${(w * 0.84).toFixed(1)} ${y3Bot.toFixed(1)}`,
    // Sweep leftward across center to frame Step 4 (left)
    `L ${(w * 0.14).toFixed(1)} ${y3Bot.toFixed(1)}`,
    // Turn around left edge framing Step 4 inside
    `C ${lx.toFixed(1)} ${y3Bot.toFixed(1)}, ${lx.toFixed(1)} ${y4Bot.toFixed(1)}, ${(w * 0.15).toFixed(1)} ${y4Bot.toFixed(1)}`,
    // Head rightward toward center loop #2
    `L ${(loop2X - loopR).toFixed(1)} ${y4Bot.toFixed(1)}`,
    // Second cursive loop-on-itself before Step 5
    `C ${(loop2X + loopR * 0.35).toFixed(1)} ${y4Bot.toFixed(1)}, ${(loop2X + loopR * 0.85).toFixed(1)} ${(y4Bot - loopR * 1.45).toFixed(1)}, ${loop2X.toFixed(1)} ${(y4Bot - loopR * 1.45).toFixed(1)}`,
    `C ${(loop2X - loopR * 0.85).toFixed(1)} ${(y4Bot - loopR * 1.45).toFixed(1)}, ${(loop2X - loopR * 0.35).toFixed(1)} ${y4Bot.toFixed(1)}, ${(loop2X + loopR).toFixed(1)} ${y4Bot.toFixed(1)}`,
    // Continue rightward past Step 5
    `L ${(w * 0.85).toFixed(1)} ${y4Bot.toFixed(1)}`,
    // Turn around Step 5 bottom edge
    `C ${rx.toFixed(1)} ${y4Bot.toFixed(1)}, ${rx.toFixed(1)} ${y5Exit.toFixed(1)}, ${(w * 0.82).toFixed(1)} ${y5Exit.toFixed(1)}`,
    // Exit all the way smoothly across to the left outer edge (x = 0)
    `L 0 ${y5Exit.toFixed(1)}`,
  ].join(" ");
};

const buildMobilePath = (w: number, h: number) => {
  const cx = w * 0.5;
  const spineX = 24;
  return [
    // Enters from exact top center edge, glides over to left margin spine
    `M ${cx.toFixed(1)} 0`,
    `C ${cx.toFixed(1)} ${(h * 0.08).toFixed(1)}, ${spineX} ${(h * 0.11).toFixed(1)}, ${spineX} ${(h * 0.21).toFixed(1)}`,
    `L ${spineX} ${(h * 0.43).toFixed(1)}`,
    // Subtle small left-margin loop accent midway down
    `C ${spineX} ${(h * 0.465).toFixed(1)}, ${spineX + 20} ${(h * 0.465).toFixed(1)}, ${spineX + 20} ${(h * 0.45).toFixed(1)}`,
    `C ${spineX + 20} ${(h * 0.435).toFixed(1)}, ${spineX} ${(h * 0.435).toFixed(1)}, ${spineX} ${(h * 0.48).toFixed(1)}`,
    `L ${spineX} ${(h * 0.90).toFixed(1)}`,
    // Curves across bottom and shoots off right outer edge (x = w)
    `C ${spineX} ${(h * 0.96).toFixed(1)}, ${(w * 0.36).toFixed(1)} ${(h * 0.965).toFixed(1)}, ${w.toFixed(1)} ${(h * 0.965).toFixed(1)}`,
  ].join(" ");
};

const WindingScrollPath = ({
  items = DEFAULT_WINDING_STEPS,
  headerTitle = "How Every Project Flows",
  headerDescription = "Follow a five-step creative rhythm built for visual clarity, kinetic balance, and effortless launches.",
  ctaLabel = "See steps",
  scrollDownText = "Scroll down",
  scrollUpText = "Scroll up",
  bgColor = "#F4F4F2",
  textColor = "#121213",
  mutedColor = "#66666D",
  accentColor = "#FF5A00",
  titleColor = "#FF5A00",
  strokeWidth = 2.5,
  runwayHeight = 3200,
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: WindingScrollPathProps) => {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  const badgeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stepCopyRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [stageSize, setStageSize] = useState({ width: 1120, height: 640 });
  const [reducedMotion, setReducedMotion] = useState(false);

  const targetRef = useRef(0);
  const smoothRef = useRef(0);
  const pathLengthRef = useRef(1);
  const stepTriggersRef = useRef<number[]>([0.07, 0.29, 0.52, 0.71, 0.85]);

  const isMobile = forceMobile || stageSize.width < 680;

  const svgPathD = useMemo(() => {
    const { width, height } = stageSize;
    return isMobile
      ? buildMobilePath(width, height)
      : buildDesktopPath(width, height);
  }, [isMobile, stageSize]);

  const stepAnchors: StepAnchor[] = useMemo(() => {
    const { width: w, height: h } = stageSize;
    if (isMobile) {
      return [0.24, 0.39, 0.54, 0.69, 0.84].map((ny) => ({
        x: 42,
        y: ny * h,
        side: "right" as const,
        badgeOffsetPx: 0,
        probeX: 24,
        probeY: ny * h,
      }));
    }
    return [
      // Step 1: Right upper pocket above y1Top (0.245h)
      {
        x: w * 0.585,
        y: h * 0.065,
        side: "right",
        badgeOffsetPx: 0,
        probeX: w * 0.68,
        probeY: h * 0.245,
      },
      // Step 2: Left pocket framed neatly between y1Turn (0.29h) and y2Bot (0.435h)
      {
        x: w * 0.135,
        y: h * 0.312,
        side: "left",
        badgeOffsetPx: 0,
        probeX: w * 0.14,
        probeY: h * 0.37,
      },
      // Step 3: Right pocket framed neatly between y2Bot (0.435h) and y3Bot (0.605h)
      {
        x: w * 0.59,
        y: h * 0.455,
        side: "right",
        badgeOffsetPx: 0,
        probeX: w * 0.85,
        probeY: h * 0.52,
      },
      // Step 4: Left pocket framed neatly between y3Bot (0.605h) and y4Bot (0.775h)
      {
        x: w * 0.135,
        y: h * 0.625,
        side: "left",
        badgeOffsetPx: 0,
        probeX: w * 0.14,
        probeY: h * 0.70,
      },
      // Step 5: Right pocket framed neatly between y4Bot (0.775h) and y5Exit (0.945h)
      {
        x: w * 0.59,
        y: h * 0.795,
        side: "right",
        badgeOffsetPx: 0,
        probeX: w * 0.86,
        probeY: h * 0.86,
      },
    ];
  }, [isMobile, stageSize]);

  const applyScrollVisuals = useCallback(
    (pRaw: number) => {
      const p = reducedMotion ? 1 : clamp01(pRaw);
      const totalLen = Math.max(1, pathLengthRef.current);

      if (pathRef.current) {
        pathRef.current.style.strokeDashoffset = (totalLen * (1 - p)).toFixed(2);
      }

      const triggers = stepTriggersRef.current;
      for (let i = 0; i < items.length; i++) {
        const startT = triggers[i] ?? Math.min(0.88, 0.1 + i * 0.18);
        const reveal = smoothstep((p - startT) / 0.10);

        const badgeEl = badgeRefs.current[i];
        const copyEl = stepCopyRefs.current[i];

        if (badgeEl) {
          const bScale = 0.25 + 0.75 * reveal;
          badgeEl.style.opacity = Math.min(1, reveal * 1.35).toFixed(4);
          badgeEl.style.transform = `scale(${bScale.toFixed(4)})`;
        }

        if (copyEl) {
          const ty = (1 - reveal) * 12;
          copyEl.style.opacity = reveal.toFixed(4);
          copyEl.style.transform = `translate3d(0px, ${ty.toFixed(2)}px, 0px)`;
        }
      }
    },
    [items.length, reducedMotion]
  );

  // Calibrate path length and find exact normalized fractions along path where stroke crosses each step probe
  useEffect(() => {
    const pEl = pathRef.current;
    if (!pEl) return;
    const total = pEl.getTotalLength();
    if (!Number.isFinite(total) || total <= 0) return;

    pathLengthRef.current = total;
    pEl.style.strokeDasharray = total.toFixed(2);

    const samples = 140;
    const points = Array.from({ length: samples + 1 }, (_, k) => {
      const d = (k / samples) * total;
      return { frac: k / samples, pt: pEl.getPointAtLength(d) };
    });

    const nextTriggers = stepAnchors.map((anchor, idx) => {
      let bestFrac = 0.08 + idx * 0.18;
      let bestDist = Infinity;
      const minFloor = idx === 0 ? 0.02 : Math.min(0.75, idx * 0.16);
      for (const s of points) {
        if (s.frac < minFloor) continue;
        const dx = s.pt.x - anchor.probeX;
        const dy = s.pt.y - anchor.probeY;
        const dist = dx * dx + dy * dy;
        if (dist < bestDist) {
          bestDist = dist;
          bestFrac = s.frac;
        }
      }
      return Math.max(0.02, Math.min(0.88, bestFrac - 0.035));
    });

    // Enforce strictly ascending triggers so steps never fire out of sequence
    for (let i = 1; i < nextTriggers.length; i++) {
      if (nextTriggers[i] <= nextTriggers[i - 1] + 0.07) {
        nextTriggers[i] = Math.min(0.9, nextTriggers[i - 1] + 0.09);
      }
    }
    stepTriggersRef.current = nextTriggers;
    applyScrollVisuals(smoothRef.current);
  }, [applyScrollVisuals, stepAnchors, svgPathD]);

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
      const maxTravel = Math.max(1, rEl.offsetHeight - viewHeight);
      return clamp01((rootRect.top - runwayRect.top) / maxTravel);
    };

    const tick = () => {
      rafId = 0;
      const target = targetRef.current;
      const cur = smoothRef.current;
      const diff = target - cur;
      if (reducedMotion || Math.abs(diff) < 0.00015) {
        smoothRef.current = target;
        applyScrollVisuals(target);
        return;
      }
      const next = cur + diff * 0.14;
      smoothRef.current = next;
      applyScrollVisuals(next);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetRef.current = readTarget();
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const initial = readTarget();
    targetRef.current = initial;
    smoothRef.current = initial;
    applyScrollVisuals(initial);

    const listenerTarget: EventTarget = scrollRoot ?? window;
    listenerTarget.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      listenerTarget.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [applyScrollVisuals, forceMobile, reducedMotion, runwayHeight, useViewportScroll]);

  const scrollLeadIn = (
    <div
      style={{ backgroundColor: bgColor }}
      className={`w-full ${
        useViewportScroll ? "h-[46vh]" : "h-[240px] sm:h-[260px]"
      } flex flex-col items-center justify-center gap-3 select-none border-b border-black/5`}
    >
      <span
        style={{ color: mutedColor }}
        className="font-mono text-xs uppercase tracking-[0.22em]"
      >
        {scrollDownText}
      </span>
      <ArrowDown className="w-4 h-4 opacity-60 animate-bounce" style={{ color: textColor }} />
    </div>
  );

  const scrollOutro = (
    <div
      style={{ backgroundColor: bgColor }}
      className={`w-full ${
        useViewportScroll ? "h-[48vh]" : "h-[250px] sm:h-[280px]"
      } flex flex-col items-center justify-center gap-3 select-none border-t border-black/5`}
    >
      <ArrowUp className="w-4 h-4 opacity-60 animate-bounce" style={{ color: textColor }} />
      <span
        style={{ color: mutedColor }}
        className="font-mono text-xs uppercase tracking-[0.22em]"
      >
        {scrollUpText}
      </span>
    </div>
  );

  const stage = (
    <div
      ref={stageRef}
      style={{
        backgroundColor: bgColor,
        color: textColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
      className={`sticky top-0 w-full ${
        useViewportScroll ? "h-screen" : "h-[640px]"
      } overflow-hidden select-none`}
    >
      {/* Full-Bleed Continuous Winding SVG Stroke Entering Top-Center Edge & Exiting Outer Side Edge */}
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
          stroke={textColor}
          strokeOpacity={0.07}
          strokeWidth={Math.max(1.5, strokeWidth - 0.5)}
          strokeLinecap="round"
        />
        <path
          ref={pathRef}
          d={svgPathD}
          fill="none"
          stroke={accentColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Editorial Header Block with Title, Description, & "See steps" */}
      <div
        className={`relative z-20 ${
          isMobile
            ? "px-5 pt-4 max-w-[290px]"
            : "absolute left-[5.5%] top-[6%] max-w-[35%] pr-4"
        }`}
      >
        <h2
          className={`${
            isMobile ? "text-xl" : "text-2xl md:text-3xl lg:text-4xl"
          } font-bold tracking-[-0.025em] leading-[1.08]`}
        >
          {headerTitle}
        </h2>
        <p
          style={{ color: mutedColor }}
          className={`${
            isMobile ? "text-[11px] mt-1.5" : "text-xs md:text-[13px] mt-2.5"
          } leading-relaxed`}
        >
          {headerDescription}
        </p>
        <div
          style={{ color: accentColor }}
          className="inline-flex items-center gap-1.5 mt-2.5 text-[11px] font-mono font-semibold uppercase tracking-[0.16em]"
        >
          <span>{ctaLabel}</span>
          <ArrowDown className="w-3 h-3" />
        </div>
      </div>

      {/* 5 Winding Zigzag Step Nodes with Scaling Square Badges Beside Line */}
      {items.slice(0, 5).map((item, idx) => {
        const anchor = stepAnchors[idx];
        if (!anchor) return null;

        return (
          <div
            key={item.id}
            style={{
              left: `${Math.round(anchor.x)}px`,
              top: `${Math.round(anchor.y)}px`,
              maxWidth: isMobile ? "calc(100% - 58px)" : `${Math.round(stageSize.width * 0.34)}px`,
            }}
            className="absolute z-20 flex items-start gap-3"
          >
            <div
              ref={(el) => {
                badgeRefs.current[idx] = el;
              }}
              style={{ backgroundColor: accentColor, opacity: 0 }}
              className={`${
                isMobile ? "w-6 h-6 text-[11px]" : "w-7 h-7 text-xs"
              } shrink-0 rounded-[2px] flex items-center justify-center text-white font-semibold tabular-nums shadow-sm will-change-transform`}
            >
              {item.stepNumber}
            </div>

            <div
              ref={(el) => {
                stepCopyRefs.current[idx] = el;
              }}
              style={{ opacity: 0 }}
              className="min-w-0 will-change-transform"
            >
              <h3
                style={{ color: titleColor }}
                className={`${
                  isMobile ? "text-[13px]" : "text-[15px] md:text-base"
                } font-bold tracking-tight leading-snug`}
              >
                {item.title}
              </h3>
              <p
                style={{ color: mutedColor }}
                className={`${
                  isMobile ? "text-[11px] leading-snug line-clamp-2" : "text-xs leading-relaxed mt-0.5 line-clamp-2"
                }`}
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
      <div style={{ backgroundColor: bgColor }} className={`w-full ${className}`}>
        {scrollLeadIn}
        <div
          ref={runwayRef}
          style={{ height: `${runwayHeight}px`, backgroundColor: bgColor }}
          className="relative w-full"
        >
          {stage}
        </div>
        {scrollOutro}
      </div>
    );
  }

  return (
    <div
      ref={scrollBoxRef}
      style={{ backgroundColor: bgColor }}
      className={`relative w-full h-[640px] overflow-y-auto ${className}`}
    >
      {scrollLeadIn}
      <div
        ref={runwayRef}
        style={{ height: `${runwayHeight}px`, backgroundColor: bgColor }}
        className="relative w-full"
      >
        {stage}
      </div>
      {scrollOutro}
    </div>
  );
};

export default WindingScrollPath;
