import { useState, useEffect, useRef } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

export interface KineticLetterPopProps {
  eyebrow?: string;
  statement?: string;
  scrollDownLabel?: string;
  scrollUpLabel?: string;
  bgColor?: string;
  unrevealedColor?: string;
  activeOrangeColor?: string;
  settledColor?: string;
  popScale?: number;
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

export const KineticLetterPop = ({
  eyebrow = "STUDIO MANIFESTO",
  statement = "We craft interfaces built to feel alive in your hands. Every detail earns attention through rhythm, tactile pacing, and clean precision — turning ordinary products into unforgettable experiences.",
  scrollDownLabel = "Scroll down",
  scrollUpLabel = "Scroll up",
  bgColor = "#FBF2EB",
  unrevealedColor = "#FBB08C",
  activeOrangeColor = "#FF5500",
  settledColor = "#0D0D0F",
  popScale = 1.44,
  popHeightPx = 12,
  runwayVh = 260,
  showScrollCue = true,
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: KineticLetterPopProps) => {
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
      if (
        (oy === "auto" || oy === "scroll" || oy === "overlay") &&
        cur.scrollHeight > cur.clientHeight + 2
      ) {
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

  const words = statement.split(/(\s+)/);
  let totalChars = 0;
  for (const w of words) {
    if (!/^\s+$/.test(w)) totalChars += w.length;
  }

  const p = reducedMotion ? 1 : progress;

  // Keep approximately 2 words illuminated in vivid orange while single letters scale-pop at the crest.
  // Once a letter trails past the 2-word orange band, it drops cleanly back to normal scale in solid black.
  const orangeSpanChars = Math.max(8, Math.min(13, Math.round(totalChars * 0.085)));
  const totalWaveSpan = totalChars + orangeSpanChars + 1.5;
  const headPos = p * totalWaveSpan - 0.6;
  const maxExtraScale = Math.max(0.15, popScale - 1);

  let globalIdx = 0;

  const stickyHeightClass =
    showScrollCue && !useViewportScroll ? "h-[590px] sm:h-[630px]" : "h-screen";
  const runwayStyle =
    useViewportScroll || !showScrollCue
      ? { height: `${runwayVh}vh` }
      : { height: `${Math.round(620 * (runwayVh / 100))}px` };

  const content = (
    <div style={{ backgroundColor: bgColor }} className={`w-full select-none shrink-0 ${className}`}>
      {/* Sticky Per-Letter Pop Statement Runway */}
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
              className={`font-bold tracking-[-0.025em] leading-[1.24] ${
                isMobile
                  ? "text-[25px] sm:text-[31px]"
                  : "text-[34px] md:text-[45px] lg:text-[52px]"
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
                      const delta = headPos - idx;

                      let color = unrevealedColor;
                      let scale = 1;
                      let liftY = 0;
                      let zIndex = 1;

                      if (delta >= 0 && delta < orangeSpanChars + 1.2) {
                        if (delta < 1.0) {
                          // Sharp single-letter orange pop-up crest
                          const enterT = clamp01(delta / 0.85);
                          const popEase = 1 - Math.pow(1 - enterT, 2.2);
                          color = mixRgb(unrevealedRgb, orangeRgb, popEase);
                          scale = 1 + maxExtraScale * popEase;
                          liftY = -popHeightPx * popEase;
                          zIndex = 20;
                        } else if (delta <= orangeSpanChars) {
                          // Hold vivid orange across the active ~2-word band while swelling letters touch cleanly
                          const bandT = (delta - 1.0) / Math.max(1, orangeSpanChars - 1.0);
                          color = activeOrangeColor;
                          // Subtle step down across the trailing orange span before snapping back to resting black
                          const waveEnvelope = Math.max(0.28, 1 - bandT * 0.65);
                          scale = 1 + maxExtraScale * waveEnvelope;
                          liftY = -popHeightPx * waveEnvelope;
                          zIndex = Math.round(18 - bandT * 10);
                        } else {
                          // Trailing single-letter settle back down into crisp black resting size
                          const settleT = clamp01((delta - orangeSpanChars) / 1.15);
                          const settleEase = settleT * settleT * (3 - 2 * settleT);
                          color = mixRgb(orangeRgb, settledRgb, settleEase);
                          const rem = 0.28 * (1 - settleEase);
                          scale = 1 + maxExtraScale * rem;
                          liftY = -popHeightPx * rem;
                          zIndex = Math.round(8 * (1 - settleEase));
                        }
                      } else if (delta >= orangeSpanChars + 1.2) {
                        color = settledColor;
                        scale = 1;
                        liftY = 0;
                        zIndex = 1;
                      }

                      return (
                        <span
                          key={`c-${tokenIdx}-${charPos}`}
                          style={{
                            position: "relative",
                            display: "inline-block",
                            color,
                            zIndex,
                            transform: `translate3d(0, ${liftY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
                            transformOrigin: "50% 68%",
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
            {scrollUpLabel}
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

export default KineticLetterPop;
