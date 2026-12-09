import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowDown } from "lucide-react";

import archStudioImg from "@/assets/images/hero_arch_studio_1796481750945.jpg";
import archPavilionsImg from "@/assets/images/nav_arch_pavilions_1796481752397.jpg";
import archCulturalImg from "@/assets/images/nav_arch_cultural_1796481751969.jpg";

export interface TimelineStepItem {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
  image: string;
}

export interface ScrollTimelineStepsProps {
  items?: TimelineStepItem[];
  bgColor?: string;
  textColor?: string;
  mutedColor?: string;
  accentColor?: string;
  scrollDownText?: string;
  cardRadius?: number;
  runwayHeight?: number;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  className?: string;
}

export const DEFAULT_TIMELINE_STEPS: TimelineStepItem[] = [
  {
    id: "step-1",
    stepNumber: "1",
    title: "Spatial Foundation",
    description:
      "Every section begins from proportion and daylight clarity, establishing clean structure before motion ever enters.",
    image: archStudioImg,
  },
  {
    id: "step-2",
    stepNumber: "2",
    title: "Kinetic Flow",
    description:
      "Transitions scrub strictly on compositor transforms and opacity so forward and reverse scrolling stays feather-light.",
    image: archPavilionsImg,
  },
  {
    id: "step-3",
    stepNumber: "3",
    title: "Editorial Finish",
    description:
      "Precision pacing links typographic rhythm with architectural imagery across desktop canvases and handheld viewports alike.",
    image: archCulturalImg,
  },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

const ScrollTimelineSteps = ({
  items = DEFAULT_TIMELINE_STEPS,
  bgColor = "#F4F4F2",
  textColor = "#121213",
  mutedColor = "#66666D",
  accentColor = "#FF5A00",
  scrollDownText = "Scroll down",
  cardRadius = 14,
  runwayHeight = 2500,
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: ScrollTimelineStepsProps) => {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const badgeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const topImgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bottomCopyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hLineRef = useRef<HTMLDivElement>(null);
  const vLineRef = useRef<HTMLDivElement>(null);

  const [stageWidth, setStageWidth] = useState(1180);
  const [reducedMotion, setReducedMotion] = useState(false);

  const targetRef = useRef(0);
  const smoothRef = useRef(0);

  const count = items.length;

  const applyTimelineVisuals = useCallback(
    (pRaw: number) => {
      const p = reducedMotion ? 1 : clamp01(pRaw);

      let lineScale = 0;
      if (p > 0.14 && p <= 0.44) {
        lineScale = 0.345 * smoothstep((p - 0.14) / 0.3);
      } else if (p > 0.44 && p <= 0.54) {
        lineScale = 0.345;
      } else if (p > 0.54 && p <= 0.78) {
        lineScale = 0.345 + 0.34 * smoothstep((p - 0.54) / 0.24);
      } else if (p > 0.78 && p <= 0.84) {
        lineScale = 0.685;
      } else if (p > 0.84) {
        lineScale = 0.685 + 0.315 * smoothstep((p - 0.84) / 0.16);
      }

      if (hLineRef.current) {
        hLineRef.current.style.transform = `scaleX(${lineScale.toFixed(4)})`;
      }
      if (vLineRef.current) {
        vLineRef.current.style.transform = `scaleY(${lineScale.toFixed(4)})`;
      }

      const stepStarts = [0.02, 0.42, 0.76];

      for (let i = 0; i < count; i++) {
        const sStart = stepStarts[i] ?? Math.min(0.85, i * 0.34);
        const revealT = smoothstep((p - sStart) / 0.15);

        const badgeEl = badgeRefs.current[i];
        const imgEl = topImgRefs.current[i];
        const copyEl = bottomCopyRefs.current[i];

        if (badgeEl) {
          const bScale = 0.25 + 0.75 * revealT;
          const bOpacity = Math.min(1, revealT * 1.3);
          badgeEl.style.opacity = bOpacity.toFixed(4);
          badgeEl.style.transform = `scale(${bScale.toFixed(4)})`;
        }

        if (imgEl) {
          const iScale = 0.94 + 0.06 * revealT;
          const iY = (1 - revealT) * 16;
          imgEl.style.opacity = revealT.toFixed(4);
          imgEl.style.transform = `translate3d(0px, ${iY.toFixed(2)}px, 0px) scale(${iScale.toFixed(4)})`;
        }

        if (copyEl) {
          const cY = (1 - revealT) * 14;
          copyEl.style.opacity = revealT.toFixed(4);
          copyEl.style.transform = `translate3d(0px, ${cY.toFixed(2)}px, 0px)`;
        }
      }
    },
    [count, reducedMotion]
  );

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
      const w = sEl.getBoundingClientRect().width;
      if (w > 0) setStageWidth(w);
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
        applyTimelineVisuals(target);
        return;
      }
      const next = cur + diff * 0.14;
      smoothRef.current = next;
      applyTimelineVisuals(next);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetRef.current = readTarget();
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const initial = readTarget();
    targetRef.current = initial;
    smoothRef.current = initial;
    applyTimelineVisuals(initial);

    const listenerTarget: EventTarget = scrollRoot ?? window;
    listenerTarget.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      listenerTarget.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [applyTimelineVisuals, forceMobile, reducedMotion, runwayHeight, useViewportScroll]);

  const isMobile = forceMobile || stageWidth < 680;

  const scrollLeadIn = (
    <div
      style={{ backgroundColor: bgColor }}
      className={`w-full ${
        useViewportScroll ? "h-[46vh]" : "h-[240px] sm:h-[260px]"
      } flex flex-col items-center justify-center gap-3 select-none`}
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

  const stage = (
    <div
      ref={stageRef}
      style={{
        backgroundColor: bgColor,
        color: textColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
      className={`sticky top-0 w-full ${
        useViewportScroll ? "h-screen" : "h-[620px]"
      } flex items-center justify-center overflow-hidden select-none ${
        isMobile ? "px-4 py-5" : "px-8 md:px-14 py-10"
      }`}
    >
      {isMobile ? (
        /* Large-Format Vertical Timeline Matching Desktop Connector Sequence */
        <div className="relative w-full max-w-[360px]">
          {/* Subtle base vertical spine aligned to the 28px badge center (left: 14px) */}
          <div className="pointer-events-none absolute left-[13px] top-[14px] bottom-[8px] w-[2px] bg-black/10" />

          {/* Live animated vertical orange spine connecting [1] -> [2] -> [3] */}
          <div
            ref={vLineRef}
            style={{
              backgroundColor: accentColor,
              transformOrigin: "top center",
              transform: "scaleY(0)",
            }}
            className="pointer-events-none absolute left-[12.5px] top-[14px] bottom-[8px] w-[3px] z-10 will-change-transform"
          />

          <div className="space-y-4">
            {items.map((item, idx) => (
              <div key={item.id} className="relative z-20 flex items-start gap-3.5">
                <div
                  ref={(el) => {
                    badgeRefs.current[idx] = el;
                  }}
                  style={{ backgroundColor: accentColor }}
                  className="w-7 h-7 shrink-0 rounded-[2px] flex items-center justify-center text-white font-semibold text-xs tabular-nums shadow-sm will-change-transform"
                >
                  {item.stepNumber}
                </div>

                <div className="flex-1 min-w-0">
                  <div
                    ref={(el) => {
                      topImgRefs.current[idx] = el;
                    }}
                    style={{ borderRadius: `${Math.max(8, cardRadius)}px` }}
                    className="w-full h-[108px] overflow-hidden bg-black/5 will-change-transform"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover pointer-events-none select-none"
                    />
                  </div>
                  <div
                    ref={(el) => {
                      bottomCopyRefs.current[idx] = el;
                    }}
                    className="mt-2 will-change-transform"
                  >
                    <h3 className="text-[15px] font-bold tracking-tight leading-snug">
                      {item.title}
                    </h3>
                    <p
                      style={{ color: mutedColor }}
                      className="text-xs leading-snug mt-0.5 line-clamp-2"
                    >
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* 3-Column Connected Horizontal Timeline Stage */
        <div className="w-full max-w-[1160px] mx-auto">
          <div className="grid grid-cols-3 gap-8 md:gap-12 mb-7">
            {items.map((item, idx) => (
              <div
                key={`img-${item.id}`}
                ref={(el) => {
                  topImgRefs.current[idx] = el;
                }}
                style={{ borderRadius: `${cardRadius}px` }}
                className="w-full aspect-[16/10] overflow-hidden bg-black/5 will-change-transform"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover pointer-events-none select-none"
                />
              </div>
            ))}
          </div>

          <div className="relative flex items-center my-4">
            <div className="pointer-events-none absolute left-[14px] right-0 top-1/2 -translate-y-1/2 h-[2px] bg-black/6" />
            <div
              ref={hLineRef}
              style={{
                backgroundColor: accentColor,
                transformOrigin: "left center",
                transform: "scaleX(0)",
              }}
              className="pointer-events-none absolute left-[14px] right-0 top-1/2 -translate-y-1/2 h-[3px] z-10 will-change-transform"
            />

            <div className="relative z-20 grid grid-cols-3 gap-8 md:gap-12 w-full">
              {items.map((item, idx) => (
                <div key={`badge-${item.id}`} className="flex items-center">
                  <div
                    ref={(el) => {
                      badgeRefs.current[idx] = el;
                    }}
                    style={{ backgroundColor: accentColor }}
                    className="w-7 h-7 rounded-[2px] flex items-center justify-center text-white font-semibold text-xs tabular-nums shadow-sm will-change-transform"
                  >
                    {item.stepNumber}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-8 md:gap-12 mt-7">
            {items.map((item, idx) => (
              <div
                key={`copy-${item.id}`}
                ref={(el) => {
                  bottomCopyRefs.current[idx] = el;
                }}
                className="will-change-transform pr-2"
              >
                <h3 className="text-lg md:text-xl font-bold tracking-tight leading-snug">
                  {item.title}
                </h3>
                <p
                  style={{ color: mutedColor }}
                  className="text-xs md:text-[13px] leading-relaxed mt-2"
                >
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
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
      </div>
    );
  }

  return (
    <div
      ref={scrollBoxRef}
      style={{ backgroundColor: bgColor }}
      className={`relative w-full h-[620px] overflow-y-auto ${className}`}
    >
      {scrollLeadIn}
      <div
        ref={runwayRef}
        style={{ height: `${runwayHeight}px`, backgroundColor: bgColor }}
        className="relative w-full"
      >
        {stage}
      </div>
    </div>
  );
};

export default ScrollTimelineSteps;
