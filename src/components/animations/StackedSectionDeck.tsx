import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowRight } from "lucide-react";

import archStudioImg from "@/assets/images/hero_arch_studio_1796481750945.jpg";
import foundersDemoImg from "@/assets/images/founders_saas_demo_1796269194045.jpg";
import campaignStudioImg from "@/assets/images/agencies_campaign_studio_1796269193796.jpg";

export interface DeckSectionRow {
  code: string;
  label: string;
  detail: string;
}

export interface StackedSectionItem {
  id: string;
  number: string;
  tag: string;
  chapterTag: string;
  title: string;
  subtitle: string;
  description: string;
  color: string;
  image: string;
  rows: DeckSectionRow[];
}

export interface StackedSectionDeckProps {
  baseKicker?: string;
  baseTag?: string;
  baseHeadlineTop?: string;
  baseHeadlineBottom?: string;
  baseLeftCopy?: string;
  baseRightCopy?: string;
  exploreLabel?: string;
  baseBgColor?: string;
  baseTextColor?: string;
  baseAccentColor?: string;
  sections?: StackedSectionItem[];
  cornerRadius?: number;
  rimPeekPx?: number;
  runwayHeight?: number;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  className?: string;
}

export const DEFAULT_STACKED_SECTIONS: StackedSectionItem[] = [
  {
    id: "deck-sec-2",
    number: "(02)",
    tag: "EXHIBITS",
    chapterTag: "Chapter 02",
    title: "SPRINT\nSYSTEMS",
    subtitle: "Focused forty-eight hour build cycles designed to carry sharp ideas straight to launch.",
    description:
      "Every module pairs clean architectural grids with kinetic choreography built for tactile presence without visual clutter.",
    color: "#EFEBE6",
    image: foundersDemoImg,
    rows: [
      {
        code: "01",
        label: "Layout Discipline",
        detail: "Asymmetric splits balanced around clean spatial hierarchy.",
      },
      {
        code: "02",
        label: "Motion Rhythm",
        detail: "Scroll-scrubbed transforms with GPU smoothness across viewports.",
      },
    ],
  },
  {
    id: "deck-sec-3",
    number: "(03)",
    tag: "IDENTITY",
    chapterTag: "Chapter 03",
    title: "BRAND\nWORLDS",
    subtitle: "Editorial design languages balancing warm earth tones, expressive typography, and pace.",
    description:
      "We shape voice, photography direction, and bespoke interactive sequences so flagship pages stay unmistakable.",
    color: "#38190B",
    image: campaignStudioImg,
    rows: [
      {
        code: "01",
        label: "Tone & Palette",
        detail: "Espresso, linen, and warm amber calibrated for high contrast.",
      },
      {
        code: "02",
        label: "Editorial Flow",
        detail: "Structured chapters inviting deep inspection as sections layer.",
      },
    ],
  },
  {
    id: "deck-sec-4",
    number: "(04)",
    tag: "EDITIONS",
    chapterTag: "Chapter 04",
    title: "STUDIO\nRELEASE",
    subtitle: "Complete launch systems ready to inspect, customize, and drop directly into production.",
    description:
      "Built for fast iteration with clean responsive scaling across desktop studios and handheld touch displays.",
    color: "#FF9E00",
    image: archStudioImg,
    rows: [
      {
        code: "01",
        label: "Zero Dependencies",
        detail: "Pure React hooks, ResizeObserver, and lean SVG/CSS layers.",
      },
      {
        code: "02",
        label: "Live Code Export",
        detail: "Every palette, section title, and image slot syncs cleanly.",
      },
    ],
  },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

const isDarkHex = (hex: string) => {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6 && clean.length !== 3) return false;
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.38;
};

const StackedSectionDeck = ({
  baseKicker = "Studio Sprint",
  baseTag = "Chapter 01",
  baseHeadlineTop = "SPRINT STARTED.",
  baseHeadlineBottom = "STAGE IS LIVE.",
  baseLeftCopy = "Now there is a crisp frame around the build. Open room, bold numerals, and clear pacing before the layered chapters rise over the canvas.",
  baseRightCopy = "Scroll down to watch three full-size rounded sections sweep smoothly upward while keeping every earlier edge visibly stacked above.",
  exploreLabel = "Explore more",
  baseBgColor = "#09090B",
  baseTextColor = "#EFEBE6",
  baseAccentColor = "#FF9E00",
  sections = DEFAULT_STACKED_SECTIONS,
  cornerRadius = 32,
  rimPeekPx = 18,
  runwayHeight = 3100,
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: StackedSectionDeckProps) => {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const baseLayerRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [stageSize, setStageSize] = useState({ width: 1120, height: 640 });
  const [timerSec, setTimerSec] = useState(48);
  const [reducedMotion, setReducedMotion] = useState(false);

  const targetRef = useRef(0);
  const smoothRef = useRef(0);

  const count = sections.length;

  const applyProgress = useCallback(
    (pRaw: number) => {
      const p = reducedMotion ? 1 : clamp01(pRaw);
      const isNarrow = forceMobile || stageSize.width < 720;
      const effectiveRim = isNarrow ? Math.max(10, Math.round(rimPeekPx * 0.68)) : rimPeekPx;

      setTimerSec(Math.max(10, 48 - Math.round(clamp01(p / 0.25) * 22)));

      // Section 1 stays pinned underneath while subtly receding depth-wise only via slight dim
      const firstEnter = smoothstep((p - 0.04) / 0.26);
      if (baseLayerRef.current) {
        baseLayerRef.current.style.opacity = (1 - firstEnter * 0.28).toFixed(4);
      }

      const span = 0.88 / Math.max(1, count);

      for (let i = 0; i < count; i++) {
        const el = layerRefs.current[i];
        if (!el) continue;

        const winStart = 0.06 + i * span;
        const enter = smoothstep((p - winStart) / (span * 0.88));

        // Each rising full-size rounded section stops slightly offset down from top so earlier edges stay visibly stacked
        const landedTopPx = (i + 1) * effectiveRim;
        const travelPx = Math.max(stageSize.height + 40, 720);
        const tyPx = (1 - enter) * travelPx;

        let aboveCount = 0;
        for (let j = i + 1; j < count; j++) {
          const jStart = 0.06 + j * span;
          aboveCount += smoothstep((p - jStart) / (span * 0.88));
        }

        const scale = 1 - aboveCount * 0.015;
        el.style.zIndex = String(20 + i);
        el.style.top = `${landedTopPx}px`;
        el.style.transform = `translate3d(0px, ${tyPx.toFixed(1)}px, 0px) scale(${scale.toFixed(4)})`;
        el.style.transformOrigin = "top center";
        el.style.visibility = enter > 0.004 ? "visible" : "hidden";
      }
    },
    [count, forceMobile, reducedMotion, rimPeekPx, stageSize.height, stageSize.width]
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
      const r = sEl.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setStageSize({ width: Math.round(r.width), height: Math.round(r.height) });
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
        if (oy === "auto" || oy === "scroll" || oy === "overlay") return cur;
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
      return clamp01((rootRect.top - rEl.getBoundingClientRect().top) / Math.max(1, rEl.offsetHeight - viewHeight));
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

  const handleExploreClick = () => {
    const rEl = runwayRef.current;
    if (!rEl) return;
    if (!useViewportScroll && scrollBoxRef.current) {
      const maxS = scrollBoxRef.current.scrollHeight - scrollBoxRef.current.clientHeight;
      scrollBoxRef.current.scrollTo({ top: Math.round(maxS * 0.34), behavior: "smooth" });
      return;
    }
    const rTop = window.scrollY + rEl.getBoundingClientRect().top;
    const targetY = rTop + Math.round((rEl.offsetHeight - window.innerHeight) * 0.34);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const isMobile = forceMobile || stageSize.width < 720;
  const timerString = `47:58:${String(timerSec).padStart(2, "0")}`;

  const stage = (
    <div
      ref={stageRef}
      style={{
        backgroundColor: baseBgColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
      className={`sticky top-0 w-full ${
        useViewportScroll ? "h-screen" : "h-[630px] sm:h-[660px]"
      } overflow-hidden select-none`}
    >
      {/* SECTION 01: Fixed Pinned Chapter 1 Base Layer (no middle card, no pill CTA — Explore more arrow text) */}
      <div
        ref={baseLayerRef}
        style={{
          background: `radial-gradient(circle at 50% 42%, #24130A 0%, ${baseBgColor} 78%)`,
          color: baseTextColor,
        }}
        className="absolute inset-0 z-10 flex flex-col justify-between px-5 sm:px-10 py-5 sm:py-7 will-change-[opacity]"
      >
        {/* Top Corners */}
        <div className="flex items-center justify-between text-[11px] font-medium opacity-80">
          <span>{baseKicker}</span>
          <span>{baseTag}</span>
        </div>

        {/* Display Headline + Open Background Tabular Numerals (zero center card) */}
        <div className="relative flex-1 flex flex-col items-center justify-center text-center my-2">
          <h2
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            className={`${
              isMobile ? "text-3xl" : "text-4xl md:text-5xl lg:text-6xl"
            } relative z-10 font-normal uppercase tracking-[-0.025em] leading-[0.98]`}
          >
            <span className="block">{baseHeadlineTop}</span>
            <span className="block" style={{ color: baseAccentColor }}>
              {baseHeadlineBottom}
            </span>
          </h2>

          <div
            aria-hidden="true"
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            className={`pointer-events-none mt-4 font-normal tracking-[-0.04em] leading-none opacity-[0.18] tabular-nums ${
              isMobile ? "text-[66px]" : "text-[128px] lg:text-[168px]"
            }`}
          >
            {timerString}
          </div>

          <div className="w-full max-w-4xl mt-4 border-t border-white/15" />
        </div>

        {/* Bottom Two-Column Narrative + Explore more -> text action */}
        <div className="space-y-4">
          <div
            className={`grid ${
              isMobile ? "grid-cols-1 gap-2" : "grid-cols-2 items-end gap-12"
            } text-xs sm:text-[13px] leading-relaxed`}
          >
            <p className="max-w-md font-medium opacity-90">{baseLeftCopy}</p>
            <p className={`max-w-md opacity-70 ${isMobile ? "" : "justify-self-end text-right"}`}>
              {baseRightCopy}
            </p>
          </div>

          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={handleExploreClick}
              style={{ color: baseAccentColor }}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-tight hover:opacity-80 transition-opacity cursor-pointer"
            >
              <span>{exploreLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* SECTIONS 02–04: 3 Full-Size Rounded Sections Rising Over Fixed Base with Peeking Top Rims */}
      {sections.map((sec, idx) => {
        const dark = isDarkHex(sec.color);
        const ink = dark ? "#F4F0EC" : "#141210";
        const muted = dark ? "rgba(244, 240, 236, 0.72)" : "rgba(20, 18, 16, 0.72)";
        const hairline = dark ? "rgba(244, 240, 236, 0.14)" : "rgba(20, 18, 16, 0.14)";
        const accent = sec.color === "#FF9E00" ? "#38190B" : "#FF9E00";

        return (
          <div
            key={sec.id}
            ref={(el) => {
              layerRefs.current[idx] = el;
            }}
            style={{
              backgroundColor: sec.color,
              color: ink,
              borderTopLeftRadius: `${cornerRadius}px`,
              borderTopRightRadius: `${cornerRadius}px`,
              bottom: 0,
              left: 0,
              right: 0,
              boxShadow: "0 -18px 48px -12px rgba(0, 0, 0, 0.45)",
              visibility: "hidden",
            }}
            className="absolute overflow-hidden flex flex-col justify-between px-5 sm:px-10 py-5 sm:py-7 will-change-transform"
          >
            {/* Top Meta Row */}
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.14em]">
              <div className="flex items-center gap-4">
                <span className="font-mono">{sec.number}</span>
                <span>{sec.tag}</span>
              </div>
              <span style={{ color: muted }}>{sec.chapterTag}</span>
            </div>

            {/* Hybrid Center Hero: Alternating Stack Bold Type + Media Frame */}
            <div
              className={`my-auto grid ${
                isMobile ? "grid-cols-1 gap-3.5 py-2" : "grid-cols-12 items-center gap-8 py-4"
              }`}
            >
              <div className={isMobile ? "space-y-2" : "col-span-7 space-y-3"}>
                <h3
                  className={`${
                    isMobile ? "text-3xl" : "text-5xl lg:text-6xl"
                  } font-black uppercase tracking-[-0.035em] leading-[0.92] whitespace-pre-line`}
                >
                  {sec.title}
                </h3>
                <p className="text-xs sm:text-sm font-semibold leading-snug max-w-lg">
                  {sec.subtitle}
                </p>
                {!isMobile && (
                  <p style={{ color: muted }} className="text-xs leading-relaxed max-w-md">
                    {sec.description}
                  </p>
                )}
              </div>

              <div
                className={`${
                  isMobile ? "w-full h-[145px]" : "col-span-5 h-[220px] lg:h-[250px]"
                } rounded-2xl overflow-hidden bg-black/15 shadow-lg`}
              >
                <img
                  src={sec.image}
                  alt={sec.title.replace(/\n/g, " ")}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover pointer-events-none select-none"
                />
              </div>
            </div>

            {/* Bottom Slanted Chapter Structured Rows filling Full-Section Height Cleanly */}
            <div style={{ borderColor: hairline }} className="border-t pt-3 sm:pt-4 space-y-2.5">
              {sec.rows.slice(0, 2).map((row) => (
                <div
                  key={row.code}
                  style={{ borderColor: hairline }}
                  className={`grid ${
                    isMobile ? "grid-cols-[26px_1fr] gap-2" : "grid-cols-12 items-center gap-4"
                  } pb-2 border-b last:border-b-0 last:pb-0`}
                >
                  <span
                    style={{ color: accent }}
                    className="col-span-1 font-mono text-[11px] font-bold tabular-nums"
                  >
                    {row.code}
                  </span>
                  <span className={isMobile ? "text-xs font-bold" : "col-span-4 text-xs sm:text-sm font-bold"}>
                    {row.label}
                  </span>
                  <p
                    style={{ color: muted }}
                    className={isMobile ? "col-span-2 text-[11px] leading-snug" : "col-span-7 text-xs text-right"}
                  >
                    {row.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );

  if (useViewportScroll) {
    return (
      <section
        ref={runwayRef}
        style={{ height: `${runwayHeight}px`, backgroundColor: baseBgColor }}
        className={`relative w-full ${className}`}
      >
        {stage}
      </section>
    );
  }

  return (
    <div
      ref={scrollBoxRef}
      style={{ backgroundColor: baseBgColor }}
      className={`relative w-full h-[630px] sm:h-[660px] overflow-y-auto overscroll-contain ${className}`}
    >
      <div ref={runwayRef} style={{ height: `${runwayHeight}px` }} className="relative w-full">
        {stage}
      </div>
    </div>
  );
};

export default StackedSectionDeck;
