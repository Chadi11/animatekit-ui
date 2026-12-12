import { useState, useEffect, useRef } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

export interface KineticLetterScrollProps {
  eyebrow?: string;
  statement?: string;
  scrollDownLabel?: string;
  scrollUpTitle?: string;
  scrollUpSubtitle?: string;
  bgColor?: string;
  unrevealedColor?: string;
  activeOrangeColor?: string;
  settledColor?: string;
  popHeightPx?: number;
  runwayVh?: number;
  showScrollCue?: boolean;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  className?: string;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const parseHexRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  return [255, 85, 0];
};

const mixRgb = (a: [number, number, number], b: [number, number, number], t: number) => {
  const f = clamp01(t);
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * f)}, ${Math.round(a[1] + (b[1] - a[1]) * f)}, ${Math.round(a[2] + (b[2] - a[2]) * f)})`;
};

export const KineticLetterScroll = ({
  eyebrow = "STUDIO MANIFESTO",
  statement = "We craft interfaces built to feel alive in your hands. Every detail earns attention through rhythm, tactile pacing, and clean precision — turning ordinary products into unforgettable experiences.",
  scrollDownLabel = "Scroll down",
  scrollUpTitle = "Scroll up",
  scrollUpSubtitle = "Reverse smoothly through every letter back to the top",
  bgColor = "#FBF2EB",
  unrevealedColor = "#FBB08C",
  activeOrangeColor = "#FF5500",
  settledColor = "#0D0D0F",
  popHeightPx = 11,
  runwayVh = 240,
  showScrollCue = true,
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: KineticLetterScrollProps) => {
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [progress, setProgress] = useState(0);
  const [containerWidth, setContainerWidth] = useState(1120);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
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

  const isMobile = forceMobile || containerWidth < 720;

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

    const scrollRoot =
      showScrollCue && !useViewportScroll
        ? scrollBoxRef.current
        : findScrollParent(runwayEl);

    const activeScrollTarget: HTMLElement | Window = scrollRoot ?? window;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rRect = runwayEl.getBoundingClientRect();
      if (activeScrollTarget === window) {
        const vh = window.innerHeight || 800;
        const maxTravel = Math.max(1, runwayEl.offsetHeight - vh);
        setProgress(clamp01(-rRect.top / maxTravel));
      } else {
        const boxEl = activeScrollTarget as HTMLElement;
        const boxRect = boxEl.getBoundingClientRect();
        const viewH = Math.max(240, boxRect.height);
        const maxTravel = Math.max(1, runwayEl.offsetHeight - viewH);
        setProgress(clamp01((boxRect.top - rRect.top) / maxTravel));
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    activeScrollTarget.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      activeScrollTarget.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [showScrollCue, useViewportScroll, runwayVh, forceMobile]);

  const handleScrollUp = () => {
    if (showScrollCue && !useViewportScroll && scrollBoxRef.current) {
      scrollBoxRef.current.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = runwayRef.current;
    let cur = el?.parentElement ?? null;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      const oy = window.getComputedStyle(cur).overflowY;
      if (oy === "auto" || oy === "scroll" || oy === "overlay") {
        cur.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      cur = cur.parentElement;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const unrevealedRgb = parseHexRgb(unrevealedColor);
  const orangeRgb = parseHexRgb(activeOrangeColor);
  const settledRgb = parseHexRgb(settledColor);
  // Rich ember intermediate tone while orange cools into solid black
  const emberRgb: [number, number, number] = [
    Math.round(orangeRgb[0] * 0.45),
    Math.round(orangeRgb[1] * 0.42),
    Math.round(orangeRgb[2] * 0.25),
  ];

  // Tokenize by words while keeping per-character global index for smooth wave sweep
  const words = statement.split(/(\s+)/);
  let totalChars = 0;
  for (const w of words) {
    if (!/^\s+$/.test(w)) totalChars += w.length;
  }

  const p = reducedMotion ? 1 : progress;
  // Active sweep window across characters:
  // Leading 18% of wave lifts character upward in vivid Orange, trailing 18% cools to Black and lands back
  const windowSpan = 0.2;
  const travelSpan = 1 - windowSpan;
  let globalIdx = 0;

  const stickyHeightClass =
    showScrollCue && !useViewportScroll ? "h-[590px] sm:h-[630px]" : "h-screen";
  const runwayStyle =
    useViewportScroll || !showScrollCue
      ? { height: `${runwayVh}vh` }
      : { height: `${Math.round(620 * (runwayVh / 100))}px` };

  const content = (
    <div style={{ backgroundColor: bgColor }} className={`w-full select-none shrink-0 ${className}`}>
      {/* Sticky Kinetic Statement Runway */}
      <section ref={runwayRef} style={runwayStyle} className="relative w-full">
        <div
          ref={stageRef}
          className={`sticky top-0 w-full ${stickyHeightClass} flex flex-col items-center justify-center overflow-hidden ${
            isMobile ? "px-5 py-8" : "px-8 md:px-14 py-12"
          }`}
        >
          <div className="w-full max-w-[1040px] mx-auto flex flex-col items-center text-center">
            <p
              style={{
                color: settledColor,
                fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
              }}
              className={`font-bold uppercase tracking-[0.2em] ${
                isMobile ? "text-[11px] mb-5" : "text-xs mb-7"
              }`}
            >
              {eyebrow}
            </p>

            <h2
              style={{
                fontFamily: "'Bricolage Grotesque', 'Plus Jakarta Sans', system-ui, sans-serif",
                textWrap: "balance",
              }}
              className={`font-bold tracking-[-0.03em] leading-[1.08] ${
                isMobile
                  ? "text-[26px] sm:text-[32px]"
                  : "text-[34px] md:text-[46px] lg:text-[54px]"
              }`}
            >
              {words.map((token, tokenIdx) => {
                if (/^\s+$/.test(token)) {
                  return <span key={`sp-${tokenIdx}`}>{" "}</span>;
                }
                const chars = Array.from(token);
                return (
                  <span key={`w-${tokenIdx}`} className="inline-block whitespace-nowrap">
                    {chars.map((ch, charPos) => {
                      const idx = globalIdx++;
                      const normStart =
                        totalChars > 1 ? (idx / (totalChars - 1)) * travelSpan : 0;
                      const localT = clamp01((p - normStart) / windowSpan);

                      let color = unrevealedColor;
                      let liftY = 0;
                      let scale = 1;

                      if (localT > 0 && localT < 1) {
                        if (localT <= 0.42) {
                          const upT = localT / 0.42;
                          const easeOut = 1 - Math.pow(1 - upT, 2.4);
                          color = mixRgb(unrevealedRgb, orangeRgb, easeOut);
                          liftY = -popHeightPx * easeOut;
                          scale = 1 + 0.08 * easeOut;
                        } else if (localT <= 0.72) {
                          const holdT = (localT - 0.42) / 0.3;
                          color = mixRgb(orangeRgb, emberRgb, holdT);
                          liftY = -popHeightPx * (1 - holdT * 0.45);
                          scale = 1 + 0.08 * (1 - holdT * 0.45);
                        } else {
                          const settleT = (localT - 0.72) / 0.28;
                          const easeSettle = settleT * settleT * (3 - 2 * settleT);
                          color = mixRgb(emberRgb, settledRgb, easeSettle);
                          liftY = -popHeightPx * 0.55 * (1 - easeSettle);
                          scale = 1 + 0.044 * (1 - easeSettle);
                        }
                      } else if (localT >= 1) {
                        color = settledColor;
                      }

                      return (
                        <span
                          key={`c-${tokenIdx}-${charPos}`}
                          style={{
                            display: "inline-block",
                            color,
                            transform: `translate3d(0, ${liftY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
                            transformOrigin: "50% 70%",
                            willChange: "transform, color",
                          }}
                        >
                          {ch}
                        </span>
                      );
                    })}
                  </span>
                );
              })}
            </h2>
          </div>

          {/* Initial Scroll Cue — fades away cleanly once scrolling starts */}
          <div
            style={{
              opacity: p < 0.05 ? 1 : Math.max(0, 1 - (p - 0.05) * 14),
            }}
            className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#7A6356] pointer-events-none"
          >
            <span>{scrollDownLabel}</span>
            <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
          </div>
        </div>
      </section>

      {/* Closing Next Section: Equal Size, Single Label + Up Arrow */}
      <section
        style={{
          backgroundColor: settledColor,
          color: bgColor,
          fontFamily: "'Bricolage Grotesque', 'Plus Jakarta Sans', system-ui, sans-serif",
        }}
        className={`w-full ${stickyHeightClass} flex items-center justify-center text-center px-6`}
      >
        <button
          type="button"
          onClick={handleScrollUp}
          className="group inline-flex items-center gap-3 text-current hover:text-[#FF5500] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5500] rounded-lg px-3 py-2"
        >
          <ArrowUp
            className={`transition-transform duration-300 group-hover:-translate-y-1 ${
              isMobile ? "w-5 h-5" : "w-6 h-6"
            }`}
          />
          <span
            className={`font-bold tracking-[-0.025em] ${
              isMobile ? "text-2xl" : "text-3xl md:text-4xl"
            }`}
          >
            {scrollUpTitle}
          </span>
        </button>
      </section>
    </div>
  );

  if (showScrollCue && !useViewportScroll) {
    return (
      <div
        ref={scrollBoxRef}
        className="w-full h-[590px] sm:h-[630px] overflow-y-auto overscroll-contain relative rounded-xl"
      >
        {content}
      </div>
    );
  }

  return content;
};

export default KineticLetterScroll;
