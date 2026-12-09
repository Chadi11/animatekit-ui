import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

import lookbookOneImg from "@/assets/images/minimal_lookbook_one_1796492047544.jpg";
import lookbookTwoImg from "@/assets/images/minimal_lookbook_two_1796492046059.jpg";
import foundersDemoImg from "@/assets/images/founders_saas_demo_1796269194045.jpg";
import candlelitImg from "@/assets/images/quest_candlelit_dinner_1796686004332.jpg";
import campaignStudioImg from "@/assets/images/agencies_campaign_studio_1796269193796.jpg";

export interface StackedClipImageItem {
  id: string;
  title: string;
  image: string;
}

export interface StackedClipRevealProps {
  items?: StackedClipImageItem[];
  bgColor?: string;
  recedeScale?: number;
  cardRadius?: number;
  runwayHeight?: number;
  swipeDownText?: string;
  swipeUpText?: string;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  className?: string;
}

export const DEFAULT_STACKED_CLIP_ITEMS: StackedClipImageItem[] = [
  { id: "stack-1", title: "Monolith Gaze", image: lookbookOneImg },
  { id: "stack-2", title: "Close Chiaroscuro", image: lookbookTwoImg },
  { id: "stack-3", title: "Portrait Frame", image: foundersDemoImg },
  { id: "stack-4", title: "Evening Silhouette", image: candlelitImg },
  { id: "stack-5", title: "Editorial Direction", image: campaignStudioImg },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

const computeStackedFrame = (
  delta: number,
  recedeScale: number,
  cardRadius: number
) => {
  // Starts completely invisible at delta <= -0.96 so stage begins pure #F4F0EC before Image 1 emerges
  if (delta <= -0.96 || delta > 1.05) {
    return {
      visible: false,
      clipPath: `inset(100% 0% 0% 0% round ${cardRadius}px)`,
      scale: 0.85,
      translateY: delta < 0 ? 44 : -46,
      dimOpacity: 0,
      opacity: 0,
      zIndex: 1,
    };
  }

  if (delta <= 0) {
    const enterT = smoothstep(clamp01((delta + 0.96) / 0.96));
    const topClipPct = (1 - enterT) * 100;
    const translateY = (1 - enterT) * 44;
    const scale = 0.96 + 0.04 * enterT;
    const opacity = enterT > 0.01 ? 1 : 0;
    return {
      visible: opacity > 0,
      clipPath: `inset(${topClipPct.toFixed(3)}% 0% 0% 0% round ${cardRadius}px)`,
      scale,
      translateY,
      dimOpacity: 0,
      opacity,
      zIndex: 25,
    };
  }

  // delta > 0: card smoothly recedes behind while next card wipes smoothly upward in front
  const exitT = smoothstep(clamp01(delta / 0.92));
  const scale = 1 - (1 - recedeScale) * exitT;
  const translateY = -46 * exitT;
  const dimOpacity = 0.2 * exitT;
  const opacity = 1 - smoothstep(clamp01((delta - 0.65) / 0.36));

  return {
    visible: opacity > 0.01,
    clipPath: `inset(0% 0% 0% 0% round ${cardRadius}px)`,
    scale,
    translateY,
    dimOpacity,
    opacity,
    zIndex: Math.max(4, 18 - Math.round(exitT * 10)),
  };
};

const StackedClipReveal = ({
  items = DEFAULT_STACKED_CLIP_ITEMS,
  bgColor = "#F4F0EC",
  recedeScale = 0.8,
  cardRadius = 32,
  runwayHeight = 2500,
  swipeDownText = "Swipe down",
  swipeUpText = "Swipe up",
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: StackedClipRevealProps) => {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const outerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const clipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dimRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [stageWidth, setStageWidth] = useState(1100);
  const [reducedMotion, setReducedMotion] = useState(false);

  const targetRef = useRef(0);
  const smoothRef = useRef(0);

  const count = items.length;
  const startOffset = -0.96; // Completely empty canvas on entering reveal stage
  const endOffset = Math.max(0, count - 1);

  const applyStackedVisuals = useCallback(
    (pVal: number) => {
      const p = reducedMotion ? 1 : clamp01(pVal);
      const virtualIndex = startOffset + p * (endOffset - startOffset);

      for (let idx = 0; idx < count; idx++) {
        const outer = outerRefs.current[idx];
        const clip = clipRefs.current[idx];
        const dim = dimRefs.current[idx];
        if (!outer || !clip || !dim) continue;

        const frame = computeStackedFrame(
          virtualIndex - idx,
          recedeScale,
          cardRadius
        );

        outer.style.visibility = frame.visible ? "visible" : "hidden";
        outer.style.opacity = frame.opacity.toFixed(4);
        outer.style.zIndex = String(frame.zIndex);
        outer.style.transform = `translate3d(0px, ${frame.translateY.toFixed(3)}px, 0px) scale(${frame.scale.toFixed(5)})`;
        clip.style.clipPath = frame.clipPath;
        dim.style.opacity = frame.dimOpacity.toFixed(4);
      }
    },
    [cardRadius, count, endOffset, recedeScale, reducedMotion, startOffset]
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
        applyStackedVisuals(target);
        return;
      }
      const next = cur + diff * 0.12;
      smoothRef.current = next;
      applyStackedVisuals(next);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetRef.current = readTarget();
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const initial = readTarget();
    targetRef.current = initial;
    smoothRef.current = initial;
    applyStackedVisuals(initial);

    const target: EventTarget = scrollRoot ?? window;
    target.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [applyStackedVisuals, forceMobile, reducedMotion, runwayHeight, useViewportScroll]);

  const isMobile = forceMobile || stageWidth < 680;
  const frameWidthPx = isMobile ? Math.min(300, Math.round(stageWidth * 0.82)) : 430;
  const frameHeightPx = isMobile ? frameWidthPx : 430;

  // Borderless mask directly onto section background (zero box-shadow / wrapper rectangle outside clip-path)
  const stageContent = (
    <div
      ref={stageRef}
      style={{ backgroundColor: bgColor }}
      className={`sticky top-0 w-full ${
        useViewportScroll ? "h-screen" : "h-[560px] sm:h-[620px]"
      } flex items-center justify-center overflow-hidden select-none`}
    >
      <div
        style={{
          width: `${frameWidthPx}px`,
          height: `${frameHeightPx}px`,
        }}
        className="relative"
      >
        {items.map((item, idx) => (
          <div
            key={item.id}
            ref={(el) => {
              outerRefs.current[idx] = el;
            }}
            style={{
              backfaceVisibility: "hidden",
              transformOrigin: "center top",
              willChange: "transform, opacity",
            }}
            className="absolute inset-0"
          >
            <div
              ref={(el) => {
                clipRefs.current[idx] = el;
              }}
              style={{
                willChange: "clip-path",
                backfaceVisibility: "hidden",
              }}
              className="relative w-full h-full"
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
                  dimRefs.current[idx] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-black"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const swipeDownSection = (
    <div
      style={{ backgroundColor: bgColor }}
      className={`w-full ${
        useViewportScroll ? "h-[72vh]" : "h-[440px] sm:h-[490px]"
      } flex flex-col items-center justify-center gap-3 select-none`}
    >
      <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#38190B]/70">
        {swipeDownText}
      </span>
      <ArrowDown className="w-4 h-4 text-[#38190B]/55 animate-bounce" />
    </div>
  );

  const swipeUpSection = (
    <div
      style={{ backgroundColor: bgColor }}
      className={`w-full ${
        useViewportScroll ? "h-[72vh]" : "h-[440px] sm:h-[490px]"
      } flex flex-col items-center justify-center gap-3 select-none`}
    >
      <ArrowUp className="w-4 h-4 text-[#38190B]/55" />
      <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#38190B]/70">
        {swipeUpText}
      </span>
    </div>
  );

  if (useViewportScroll) {
    return (
      <div style={{ backgroundColor: bgColor }} className={`w-full ${className}`}>
        {swipeDownSection}
        <div
          ref={runwayRef}
          style={{ height: `${runwayHeight}px`, backgroundColor: bgColor }}
          className="relative w-full"
        >
          {stageContent}
        </div>
        {swipeUpSection}
      </div>
    );
  }

  return (
    <div
      ref={scrollBoxRef}
      style={{ backgroundColor: bgColor }}
      className={`relative w-full h-[560px] sm:h-[620px] overflow-y-auto rounded-2xl border border-black/10 ${className}`}
    >
      {swipeDownSection}
      <div
        ref={runwayRef}
        style={{ height: `${runwayHeight}px`, backgroundColor: bgColor }}
        className="relative w-full"
      >
        {stageContent}
      </div>
      {swipeUpSection}
    </div>
  );
};

export default StackedClipReveal;
