import { useState, useEffect, useRef, useCallback } from "react";

import archStudioImg from "@/assets/images/hero_arch_studio_1796481750945.jpg";
import archPavilionsImg from "@/assets/images/nav_arch_pavilions_1796481752397.jpg";
import archCulturalImg from "@/assets/images/nav_arch_cultural_1796481751969.jpg";
import archInteriorsImg from "@/assets/images/nav_arch_interiors_1796481752452.jpg";
import archResidencesImg from "@/assets/images/nav_arch_residences_1796481751465.jpg";

export interface ScrollRevealImageItem {
  id: string;
  title: string;
  category: string;
  image: string;
}

export type ClipRevealStyle = "cinema-inset" | "shutter-band" | "wide-curtain";

export interface ClipPathScrollRevealProps {
  items?: ScrollRevealImageItem[];
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  runwayHeight?: number;
  minRecedeScale?: number;
  cardRadius?: number;
  revealStyle?: ClipRevealStyle;
  useViewportScroll?: boolean;
  showScrollCue?: boolean;
  forceMobile?: boolean;
  className?: string;
}

export const DEFAULT_CLIP_REVEAL_ITEMS: ScrollRevealImageItem[] = [
  {
    id: "reveal-1",
    title: "Monolith Concrete Atrium",
    category: "Spatial Architecture",
    image: archStudioImg,
  },
  {
    id: "reveal-2",
    title: "Cantilever Timber Pavilion",
    category: "Structural Form",
    image: archPavilionsImg,
  },
  {
    id: "reveal-3",
    title: "Limestone Light Gallery",
    category: "Cultural Space",
    image: archCulturalImg,
  },
  {
    id: "reveal-4",
    title: "Sculpted Plaster Lounge",
    category: "Interior Study",
    image: archInteriorsImg,
  },
  {
    id: "reveal-5",
    title: "Courtyard Horizon Villa",
    category: "Private Residence",
    image: archResidencesImg,
  },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

const computeFrameStyle = (
  delta: number,
  minRecedeScale: number,
  cardRadius: number,
  revealStyle: ClipRevealStyle
) => {
  if (delta < -0.95 || delta > 1.05) {
    return {
      visible: false,
      clipPath: `inset(42% 32% 42% 32% round ${cardRadius}px)`,
      scale: 0.78,
      translateY: delta < 0 ? 46 : -42,
      dimOpacity: 0.72,
      opacity: 0,
      zIndex: 1,
    };
  }

  if (delta <= 0) {
    const enterT = smoothstep(clamp01(1 + delta / 0.88));
    let topPct = 36 * (1 - enterT);
    let sidePct = 24 * (1 - enterT);
    if (revealStyle === "shutter-band") {
      topPct = 43 * (1 - enterT);
      sidePct = 6 * (1 - enterT);
    } else if (revealStyle === "wide-curtain") {
      topPct = 8 * (1 - enterT);
      sidePct = 38 * (1 - enterT);
    }

    const scale = 0.84 + 0.16 * enterT;
    const translateY = (1 - enterT) * 34;
    const dimOpacity = 0.62 * (1 - enterT);
    const opacity = clamp01(enterT * 1.45);
    return {
      visible: true,
      clipPath: `inset(${topPct.toFixed(3)}% ${sidePct.toFixed(3)}% ${topPct.toFixed(3)}% ${sidePct.toFixed(3)}% round ${cardRadius}px)`,
      scale,
      translateY,
      dimOpacity,
      opacity,
      zIndex: 20 + Math.round(enterT * 20),
    };
  }

  const exitT = smoothstep(clamp01(delta / 0.92));
  const scale = 1 - (1 - minRecedeScale) * exitT;
  const translateY = -34 * exitT;
  const dimOpacity = 0.72 * exitT;
  const opacity = 1 - smoothstep(clamp01((delta - 0.42) / 0.56));
  const subtleClip = 4 * exitT;

  return {
    visible: opacity > 0.01,
    clipPath: `inset(${subtleClip.toFixed(3)}% ${subtleClip.toFixed(3)}% ${subtleClip.toFixed(3)}% ${subtleClip.toFixed(3)}% round ${cardRadius}px)`,
    scale,
    translateY,
    dimOpacity,
    opacity,
    zIndex: Math.max(2, 18 - Math.round(exitT * 14)),
  };
};

const ClipPathScrollReveal = ({
  items = DEFAULT_CLIP_REVEAL_ITEMS,
  bgColor = "#38190B",
  textColor = "#F4F0EC",
  accentColor = "#FF9E00",
  runwayHeight = 2600,
  minRecedeScale = 0.7,
  cardRadius = 22,
  revealStyle = "cinema-inset",
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: ClipPathScrollRevealProps) => {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Separate DOM refs keep transform, clip-path, and dimming isolated so scrolling never jitters
  const cardOuterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardClipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardDimRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressBarFillRef = useRef<HTMLDivElement | null>(null);

  const [stageWidth, setStageWidth] = useState(1100);
  const [activeStep, setActiveStep] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const activeStepRef = useRef(0);
  const targetProgressRef = useRef(0);
  const smoothedProgressRef = useRef(0);
  const scrollRootRef = useRef<HTMLElement | null>(null);

  const count = items.length;
  const startOffset = -0.34;
  const endOffset = Math.max(0, count - 1);

  const applyFrameVisuals = useCallback(
    (pVal: number) => {
      const p = reducedMotion ? 1 : clamp01(pVal);
      const virtualIndex = startOffset + p * (endOffset - startOffset);

      if (progressBarFillRef.current) {
        progressBarFillRef.current.style.height = `${Math.max(4, p * 100).toFixed(2)}%`;
      }

      const nextStep = Math.max(
        0,
        Math.min(count - 1, Math.round(Math.max(0, virtualIndex)))
      );
      if (nextStep !== activeStepRef.current) {
        activeStepRef.current = nextStep;
        setActiveStep(nextStep);
      }

      for (let idx = 0; idx < count; idx++) {
        const outer = cardOuterRefs.current[idx];
        const clip = cardClipRefs.current[idx];
        const dim = cardDimRefs.current[idx];
        if (!outer || !clip || !dim) continue;

        const frame = computeFrameStyle(
          virtualIndex - idx,
          minRecedeScale,
          cardRadius,
          revealStyle
        );

        outer.style.zIndex = String(frame.zIndex);
        outer.style.opacity = frame.visible ? frame.opacity.toFixed(4) : "0";
        outer.style.transform = `translate3d(0px, ${frame.translateY.toFixed(3)}px, 0px) scale(${frame.scale.toFixed(5)})`;
        outer.style.visibility = frame.visible ? "visible" : "hidden";
        clip.style.clipPath = frame.clipPath;
        dim.style.opacity = frame.dimOpacity.toFixed(4);
      }
    },
    [cardRadius, count, endOffset, minRecedeScale, reducedMotion, revealStyle, startOffset]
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
        if (
          (oy === "auto" || oy === "scroll" || oy === "overlay") &&
          cur.scrollHeight > cur.clientHeight + 2
        ) {
          return cur;
        }
        cur = cur.parentElement;
      }
      return null;
    };

    const scrollRoot = !useViewportScroll
      ? scrollBoxRef.current
      : findScrollParent(runwayEl);
    scrollRootRef.current = scrollRoot;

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
      const target = targetProgressRef.current;
      const cur = smoothedProgressRef.current;
      const diff = target - cur;
      if (reducedMotion || Math.abs(diff) < 0.00015) {
        smoothedProgressRef.current = target;
        applyFrameVisuals(target);
        return;
      }
      const next = cur + diff * 0.12;
      smoothedProgressRef.current = next;
      applyFrameVisuals(next);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetProgressRef.current = readTarget();
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const initial = readTarget();
    targetProgressRef.current = initial;
    smoothedProgressRef.current = initial;
    applyFrameVisuals(initial);

    const target: EventTarget = scrollRoot ?? window;
    target.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [applyFrameVisuals, forceMobile, reducedMotion, runwayHeight, useViewportScroll]);

  const scrollToTrackPosition = useCallback((clientY: number, trackEl: HTMLDivElement) => {
    const runwayEl = runwayRef.current;
    if (!runwayEl) return;
    const rect = trackEl.getBoundingClientRect();
    const targetProgress = clamp01((clientY - rect.top) / Math.max(1, rect.height));
    const root = scrollRootRef.current;
    if (root) {
      const maxTravel = Math.max(1, runwayEl.offsetHeight - root.clientHeight);
      root.scrollTo({
        top: runwayEl.offsetTop + targetProgress * maxTravel,
        behavior: "smooth",
      });
    } else {
      const maxTravel = Math.max(1, runwayEl.offsetHeight - window.innerHeight);
      const runwayTop = runwayEl.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: runwayTop + targetProgress * maxTravel,
        behavior: "smooth",
      });
    }
  }, []);

  const isMobile = forceMobile || stageWidth < 680;
  const activeItem = items[activeStep] ?? items[0];

  const stageContent = (
    <div
      ref={stageRef}
      style={{
        backgroundColor: bgColor,
        color: textColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
      className={`sticky top-0 w-full ${
        useViewportScroll ? "h-screen" : "h-[560px] sm:h-[620px]"
      } flex flex-col justify-center overflow-hidden select-none ${
        isMobile ? "px-4 py-8" : "px-10 md:px-14 py-10"
      }`}
    >
      {/* Subtle top title & category (without 01-05 numbers or loading stats) */}
      <div className="relative z-40 w-full max-w-[820px] mx-auto mb-4 sm:mb-6">
        <span
          style={{ color: accentColor }}
          className="text-[10px] font-mono uppercase tracking-[0.2em] block"
        >
          {activeItem?.category ?? "Showcase"}
        </span>
        <h3
          className={`${
            isMobile ? "text-lg" : "text-2xl"
          } font-bold tracking-tight truncate mt-0.5`}
        >
          {activeItem?.title}
        </h3>
      </div>

      {/* Centered Jitter-Free Clip-Path Reveal Stage */}
      <div
        className={`relative z-20 w-full max-w-[820px] mx-auto ${
          isMobile ? "h-[310px]" : "h-[390px] md:h-[430px]"
        }`}
      >
        {items.map((item, idx) => (
          <div
            key={item.id}
            ref={(el) => {
              cardOuterRefs.current[idx] = el;
            }}
            style={{
              backfaceVisibility: "hidden",
              transformOrigin: "center center",
              willChange: "transform, opacity",
            }}
            className="absolute inset-0 shadow-2xl"
          >
            <div
              ref={(el) => {
                cardClipRefs.current[idx] = el;
              }}
              style={{
                willChange: "clip-path",
                backfaceVisibility: "hidden",
              }}
              className="relative w-full h-full overflow-hidden bg-black/35"
            >
              <img
                src={item.image}
                alt={item.title}
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover select-none pointer-events-none"
              />
              <div
                ref={(el) => {
                  cardDimRefs.current[idx] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-black"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 to-transparent"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Slim Right-Side Vertical Progress Line (Desktop/Laptop Only — hidden on Mobile) */}
      {!isMobile && (
        <div
          role="slider"
          aria-label="Scroll reveal progress"
          aria-valuemin={0}
          aria-valuemax={100}
          tabIndex={0}
          onClick={(e) => scrollToTrackPosition(e.clientY, e.currentTarget)}
          className="absolute right-5 md:right-7 top-1/2 -translate-y-1/2 z-40 w-[3px] h-28 rounded-full bg-white/15 overflow-hidden cursor-pointer"
        >
          <div
            ref={progressBarFillRef}
            style={{
              backgroundColor: accentColor,
              height: "4%",
            }}
            className="w-full rounded-full"
          />
        </div>
      )}
    </div>
  );

  if (useViewportScroll) {
    return (
      <div
        ref={runwayRef}
        style={{ height: `${runwayHeight}px`, backgroundColor: bgColor }}
        className={`relative w-full ${className}`}
      >
        {stageContent}
      </div>
    );
  }

  return (
    <div
      ref={scrollBoxRef}
      style={{ backgroundColor: bgColor }}
      className={`relative w-full h-[560px] sm:h-[620px] overflow-y-auto rounded-2xl border border-white/10 ${className}`}
    >
      <div
        ref={runwayRef}
        style={{ height: `${runwayHeight}px`, backgroundColor: bgColor }}
        className="relative w-full"
      >
        {stageContent}
      </div>
    </div>
  );
};

export default ClipPathScrollReveal;
