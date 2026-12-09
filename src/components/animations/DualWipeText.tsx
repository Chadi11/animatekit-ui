import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowDown } from "lucide-react";

export interface DualWipeTextProps {
  text?: string;
  subtitle?: string;
  scrollDownText?: string;
  leadColor?: string;
  followColor?: string;
  textColor?: string;
  backdropColor?: string;
  showDotGrid?: boolean;
  fontSize?: number;
  runwayHeight?: number;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  className?: string;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOutCubic = (t: number) => {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

const DualWipeText = ({
  text = "Animate UI",
  subtitle = "Scroll-triggered dual block sweep",
  scrollDownText = "Scroll down",
  leadColor = "#FF9E00",
  followColor = "#38190B",
  textColor = "#38190B",
  backdropColor = "#F4F0EC",
  showDotGrid = true,
  fontSize = 84,
  runwayHeight = 1450,
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: DualWipeTextProps) => {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const leadPlaneRef = useRef<HTMLSpanElement>(null);
  const followPlaneRef = useRef<HTMLSpanElement>(null);
  const textLayerRef = useRef<HTMLSpanElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);

  const [stageWidth, setStageWidth] = useState(1120);
  const [reducedMotion, setReducedMotion] = useState(false);

  const targetRef = useRef(0);
  const smoothRef = useRef(0);

  const applyProgress = useCallback(
    (pRaw: number) => {
      const p = reducedMotion ? 1 : clamp01(pRaw);

      // Continuous non-elastic glide: Warm Amber leads cleanly, Deep Espresso chases behind
      const leadT = easeInOutCubic((p - 0.04) / 0.78);
      const followT = easeInOutCubic((p - 0.16) / 0.78);

      const leadX = -104 + leadT * 208;
      const followX = -104 + followT * 208;

      if (leadPlaneRef.current) {
        leadPlaneRef.current.style.transform = `translate3d(${leadX.toFixed(2)}%, 0, 0)`;
      }
      if (followPlaneRef.current) {
        followPlaneRef.current.style.transform = `translate3d(${followX.toFixed(2)}%, 0, 0)`;
      }

      // Reveal title text pixel-for-pixel behind the departing trailing edge of Deep Espresso
      const uncoveredPct = p >= 0.96 || reducedMotion ? 100 : clamp01(followX / 100) * 100;
      const rightInset = Math.max(0, 100 - uncoveredPct);

      if (textLayerRef.current) {
        textLayerRef.current.style.clipPath = `inset(0 ${rightInset.toFixed(2)}% 0 0)`;
        textLayerRef.current.style.opacity = uncoveredPct > 0.2 ? "1" : "0";
      }

      if (subtitleRef.current) {
        const subReveal = easeInOutCubic((p - 0.72) / 0.22);
        subtitleRef.current.style.opacity = subReveal.toFixed(4);
        subtitleRef.current.style.transform = `translate3d(0, ${((1 - subReveal) * 10).toFixed(2)}px, 0)`;
      }
    },
    [reducedMotion]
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
        applyProgress(target);
        return;
      }
      const next = cur + diff * 0.16;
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

  const isMobile = forceMobile || stageWidth < 680;
  const computedFontSize = isMobile
    ? Math.min(46, Math.round(fontSize * 0.56))
    : Math.min(fontSize, Math.max(36, Math.round(stageWidth * 0.088)));

  const dotStyle = showDotGrid
    ? {
        backgroundColor: backdropColor,
        backgroundImage: "radial-gradient(circle, rgba(56, 25, 11, 0.14) 1px, transparent 1px)",
        backgroundSize: "18px 18px",
      }
    : { backgroundColor: backdropColor };

  const scrollLeadIn = (
    <div
      style={dotStyle}
      className={`w-full ${
        useViewportScroll ? "h-[46vh]" : "h-[240px] sm:h-[260px]"
      } flex flex-col items-center justify-center gap-3 select-none border-b border-black/5`}
    >
      <span
        style={{ color: textColor }}
        className="font-mono text-xs uppercase tracking-[0.22em] opacity-75"
      >
        {scrollDownText}
      </span>
      <ArrowDown className="w-4 h-4 opacity-65 animate-bounce" style={{ color: textColor }} />
    </div>
  );

  const stage = (
    <div
      ref={stageRef}
      style={{
        ...dotStyle,
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
      className={`sticky top-0 w-full ${
        useViewportScroll ? "h-screen" : "h-[480px] sm:h-[520px]"
      } flex flex-col items-center justify-center overflow-hidden select-none px-5 sm:px-10`}
    >
      <div className="max-w-4xl w-full flex flex-col items-center text-center">
        {/* Dual Color Block Sweep Headline Box */}
        <div className="relative inline-block overflow-hidden px-3 sm:px-5 py-1.5 sm:py-2.5">
          {/* Revealed Crisp Display Headline (uncovered cleanly behind Deep Espresso trailing edge) */}
          <span
            ref={textLayerRef}
            style={{
              fontSize: `${computedFontSize}px`,
              color: textColor,
              opacity: 0,
              clipPath: "inset(0 100% 0 0)",
            }}
            className="relative z-[1] block font-extrabold tracking-[-0.04em] leading-[1.04] whitespace-nowrap will-change-[clip-path,opacity]"
          >
            {text}
          </span>

          {/* Layer 1: Leading Smooth Wipe Block (Warm Amber) */}
          <span
            ref={leadPlaneRef}
            aria-hidden="true"
            style={{
              backgroundColor: leadColor,
              transform: "translate3d(-104%, 0, 0)",
            }}
            className="pointer-events-none absolute inset-0 z-10 will-change-transform"
          />

          {/* Layer 2: Chasing Smooth Wipe Block (Deep Espresso) */}
          <span
            ref={followPlaneRef}
            aria-hidden="true"
            style={{
              backgroundColor: followColor,
              transform: "translate3d(-104%, 0, 0)",
            }}
            className="pointer-events-none absolute inset-0 z-20 will-change-transform"
          />
        </div>

        <p
          ref={subtitleRef}
          style={{ color: textColor, opacity: 0 }}
          className="mt-4 text-xs sm:text-sm font-medium tracking-wide opacity-70 will-change-transform"
        >
          {subtitle}
        </p>
      </div>
    </div>
  );

  if (useViewportScroll) {
    return (
      <div style={dotStyle} className={`w-full ${className}`}>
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
      style={dotStyle}
      className={`relative w-full h-[480px] sm:h-[520px] overflow-y-auto rounded-xl border border-black/10 ${className}`}
    >
      {scrollLeadIn}
      <div ref={runwayRef} style={{ height: `${runwayHeight}px` }} className="relative w-full">
        {stage}
      </div>
    </div>
  );
};

export default DualWipeText;
