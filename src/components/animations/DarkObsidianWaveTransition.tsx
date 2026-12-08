import { useState, useEffect, useRef } from "react";
import MinimalTopMorphNavigation from "@/components/animations/MinimalTopMorphNavigation";
import CircleFloodButton from "@/components/animations/CircleFloodButton";
import heroArchStudioImg from "@/assets/images/hero_arch_studio_1796481750945.jpg";

export interface DarkObsidianWaveTransitionProps {
  brandName?: string;
  heroHeadline?: string;
  heroSubheadline?: string;
  ctaLabel?: string;
  heroImageUrl?: string;
  heroContent?: React.ReactNode;
  sectionKicker?: string;
  statements?: string[];
  obsidianBgColor?: string;
  mutedInkColor?: string;
  goldInkColor?: string;
  ivoryInkColor?: string;
  runwayVh?: number;
  showScrollCue?: boolean;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  className?: string;
}

export const DEFAULT_OBSIDIAN_STATEMENTS: string[] = [
  "Motion is never ornament. It is spatial clarity in real time.",
  "Gold ink meets obsidian weight—every curve responds directly to human touch.",
  "Built without heavy runtimes so interfaces stay razor fast across every viewport.",
];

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
  return [232, 185, 56];
};

const mixRgb = (a: [number, number, number], b: [number, number, number], t: number) => {
  const f = clamp01(t);
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * f)}, ${Math.round(a[1] + (b[1] - a[1]) * f)}, ${Math.round(a[2] + (b[2] - a[2]) * f)})`;
};

const sampleCubic = (p0: number, p1: number, p2: number, p3: number, t: number) => {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
};

const buildObsidianWaveMask = (sidePct: number, peakPct: number) => {
  const pts: string[] = [];
  const halfSteps = 28;
  for (let i = 0; i <= halfSteps; i++) {
    const t = i / halfSteps;
    const x = sampleCubic(0, 22, 35, 50, t);
    const y = sampleCubic(sidePct, sidePct, peakPct, peakPct, t);
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  for (let i = 1; i <= halfSteps; i++) {
    const t = i / halfSteps;
    const x = sampleCubic(50, 65, 78, 100, t);
    const y = sampleCubic(peakPct, peakPct, sidePct, sidePct, t);
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  pts.push("100% 104%", "0% 104%");

  const s = sidePct.toFixed(2);
  const k = peakPct.toFixed(2);
  return {
    clipPolygon: `polygon(${pts.join(", ")})`,
    strokePath: `M 0 ${s} C 22 ${s}, 35 ${k}, 50 ${k} C 65 ${k}, 78 ${s}, 100 ${s}`,
  };
};

export const DarkObsidianWaveTransition = ({
  brandName = "ChaDi Studio",
  heroHeadline = "ARCHITECTURAL MOTION SYSTEMS",
  heroSubheadline = "Where obsidian depth meets luminous gold ink craft",
  ctaLabel = "Start a Project",
  heroImageUrl = heroArchStudioImg,
  heroContent,
  sectionKicker = "Studio Manifesto",
  statements = DEFAULT_OBSIDIAN_STATEMENTS,
  obsidianBgColor = "#090A0C",
  mutedInkColor = "#3A3E4A",
  goldInkColor = "#E8B938",
  ivoryInkColor = "#F4F3EF",
  runwayVh = 420,
  showScrollCue = true,
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: DarkObsidianWaveTransitionProps) => {
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [progress, setProgress] = useState(0);
  const [stageWidth, setStageWidth] = useState(1120);
  const [reducedMotion, setReducedMotion] = useState(false);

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
      if (sEl.clientWidth > 0) setStageWidth(sEl.clientWidth);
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

    const scrollRoot =
      showScrollCue && !useViewportScroll
        ? scrollBoxRef.current
        : findScrollParent(runwayEl);

    let rafId = 0;

    const updateScroll = () => {
      const rEl = runwayRef.current;
      if (!rEl) return;
      const rootRect = scrollRoot
        ? scrollRoot.getBoundingClientRect()
        : { top: 0, bottom: window.innerHeight };
      const viewHeight = Math.max(240, rootRect.bottom - rootRect.top);
      const runwayRect = rEl.getBoundingClientRect();
      const maxTravel = Math.max(1, rEl.offsetHeight - viewHeight);
      const raw = (rootRect.top - runwayRect.top) / maxTravel;
      setProgress(clamp01(raw));
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScroll);
    };

    updateScroll();
    const target: EventTarget = scrollRoot ?? window;
    target.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [showScrollCue, useViewportScroll, forceMobile, runwayVh]);

  const isMobile = forceMobile || stageWidth < 760;
  const p = reducedMotion ? 1 : progress;

  // Phase 1 (0 -> 0.48): Smooth inline-polygon obsidian crest with synchronized gold rim
  const waveT = clamp01(p / 0.48);
  const easedWave = waveT < 0.5 ? 2 * waveT * waveT : 1 - Math.pow(-2 * waveT + 2, 2) / 2;
  const crestLiftPct = Math.sin(Math.pow(waveT, 0.76) * Math.PI) * 24;

  const sidePct = Math.max(-2, 102 - easedWave * 104);
  const peakPct = Math.max(-2, sidePct - crestLiftPct);

  const waveActive = waveT > 0.004;
  const fullyCovered = waveT >= 0.992;
  const { clipPolygon, strokePath } = buildObsidianWaveMask(sidePct, peakPct);

  // Phase 2 (0.40 -> 0.94): Sequential Gold & Ivory letter-by-letter reveal
  const inkPhase = clamp01((p - 0.4) / 0.54);
  const mutedRgb = parseHexRgb(mutedInkColor);
  const goldRgb = parseHexRgb(goldInkColor);
  const ivoryRgb = parseHexRgb(ivoryInkColor);

  const offsets = statements.reduce<number[]>((acc, _, idx) => {
    if (idx === 0) return [0];
    return [...acc, acc[idx - 1] + statements[idx - 1].length + 4];
  }, []);

  const totalUnits = statements.reduce(
    (sum, text, idx) => sum + text.length + (idx < statements.length - 1 ? 4 : 0),
    0
  );

  const stickyHeightClass =
    showScrollCue && !useViewportScroll ? "h-[590px] sm:h-[630px]" : "h-screen";

  const runwayStyle =
    useViewportScroll || !showScrollCue
      ? { height: `${runwayVh}vh` }
      : { height: `${Math.round(620 * (runwayVh / 100))}px` };

  const stickySection = (
    <section
      ref={runwayRef}
      style={{
        ...runwayStyle,
        backgroundColor: "#121110",
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={`relative w-full select-none ${className}`}
    >
      <style>{`
        @keyframes chadi-ow-cue-bob {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, 5px, 0); }
        }
      `}</style>

      <div
        ref={stageRef}
        className={`sticky top-0 w-full ${stickyHeightClass} overflow-hidden`}
      >
        {/* Layer 1: Dark Architectural Studio Hero */}
        <div
          style={{
            transform: `scale(${(1 - easedWave * 0.04).toFixed(4)})`,
            transformOrigin: "center top",
          }}
          className="relative z-10 w-full h-full flex flex-col justify-between overflow-hidden bg-[#121110] will-change-transform"
        >
          {heroContent ? (
            <div className="w-full h-full">{heroContent}</div>
          ) : (
            <>
              <img
                src={heroImageUrl}
                alt="Architectural studio backdrop"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-55"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/48 to-black/65"
              />

              <div className="relative z-30">
                <MinimalTopMorphNavigation
                  brandName={brandName}
                  includeHero={false}
                  transparentBg
                  defaultTheme="dark"
                  headerCtaLabel={ctaLabel}
                  forceMobile={isMobile}
                />
              </div>

              <div
                className={`relative z-20 px-6 sm:px-12 lg:px-16 pb-10 sm:pb-14 flex ${
                  isMobile ? "flex-col items-start gap-6" : "items-end justify-between gap-8"
                }`}
              >
                <div className="max-w-xl">
                  <h1
                    className={`${
                      isMobile ? "text-[31px]" : "text-[42px] lg:text-[54px]"
                    } font-extrabold uppercase tracking-[-0.035em] leading-[0.98] text-white [text-wrap:balance]`}
                  >
                    {heroHeadline}
                  </h1>
                  <p
                    style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                    className="mt-3 italic text-[19px] sm:text-[24px] text-[#E8B938] leading-[1.2] max-w-md"
                  >
                    {heroSubheadline}
                  </p>
                </div>

                <div className="shrink-0">
                  <CircleFloodButton
                    label={ctaLabel}
                    buttonColor="#0A0A0A"
                    floodColor="#A16207"
                    textColor="#FFFFFF"
                    borderColor="rgba(232, 185, 56, 0.35)"
                    size={isMobile ? "md" : "lg"}
                    durationMs={900}
                  />
                </div>
              </div>
            </>
          )}

          <div
            aria-hidden="true"
            style={{ opacity: clamp01(1 - p / 0.08) }}
            className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 backdrop-blur-sm border border-white/15"
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E8B938] whitespace-nowrap">
              Scroll to reveal
            </span>
          </div>
        </div>

        {/* Fine Luminous Gold Wave Rim Following Crest */}
        {waveActive && !fullyCovered && (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full z-30"
          >
            <path
              d={strokePath}
              fill="none"
              stroke={goldInkColor}
              strokeOpacity="0.65"
              strokeWidth="1.8"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}

        {/* Layer 2: Obsidian Architectural Statement Canvas clipped purely by inline polygon() */}
        <div
          aria-hidden={!waveActive}
          style={{
            visibility: waveActive ? "visible" : "hidden",
            clipPath: !waveActive
              ? "polygon(0% 102%, 100% 102%, 100% 102%, 0% 102%)"
              : fullyCovered
                ? "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)"
                : clipPolygon,
            backgroundColor: obsidianBgColor,
            pointerEvents: waveT > 0.25 ? "auto" : "none",
          }}
          className="absolute inset-0 z-20 flex flex-col justify-between overflow-hidden"
        >
          {/* Gold-tinted Hairline Architecture Grid & + Crosshairs */}
          <div
            aria-hidden="true"
            style={{ borderColor: "rgba(232, 185, 56, 0.14)" }}
            className={`pointer-events-none absolute inset-y-0 ${
              isMobile ? "left-4 right-4" : "left-10 lg:left-20 right-10 lg:right-20"
            } border-x`}
          >
            <div
              style={{ borderColor: "rgba(232, 185, 56, 0.14)" }}
              className={`absolute inset-x-0 ${
                isMobile ? "top-[72px]" : "top-[104px]"
              } border-t`}
            >
              <span
                style={{ color: goldInkColor }}
                className="absolute -left-[5px] -top-[7px] text-[13px] font-mono leading-none opacity-75"
              >
                +
              </span>
              <span
                style={{ color: goldInkColor }}
                className="absolute -right-[5px] -top-[7px] text-[13px] font-mono leading-none opacity-75"
              >
                +
              </span>
            </div>
          </div>

          {/* Header Bar Inside Obsidian Reveal */}
          <div
            style={{ opacity: clamp01((waveT - 0.55) / 0.35) }}
            className={`relative z-10 flex items-center justify-between ${
              isMobile ? "px-8 pt-6" : "px-16 lg:px-28 pt-9"
            }`}
          >
            <span
              style={{ color: ivoryInkColor }}
              className="text-[18px] sm:text-[21px] font-extrabold tracking-[-0.04em]"
            >
              {brandName}
            </span>
            <span
              style={{ color: goldInkColor }}
              className="text-[11px] font-mono uppercase tracking-[0.16em] opacity-85"
            >
              {sectionKicker}
            </span>
          </div>

          {/* Spaced Editorial Statements — Alternating Ivory & Gold Letter-by-Letter Sweep */}
          <div
            className={`relative z-10 flex-1 flex flex-col justify-center ${
              isMobile ? "px-8 py-6 gap-5" : "px-16 lg:px-28 py-10 gap-7"
            }`}
          >
            <div className={`w-full ${isMobile ? "max-w-[320px]" : "max-w-[620px]"} mx-auto space-y-5 sm:space-y-7`}>
              {statements.map((statement, pIdx) => {
                const startOffset = offsets[pIdx] ?? 0;
                const targetRgb = pIdx === 1 ? goldRgb : ivoryRgb;

                return (
                  <p
                    key={`st-${pIdx}`}
                    style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                    className={`${
                      isMobile
                        ? "text-[18px] leading-[1.34]"
                        : "text-[25px] sm:text-[29px] lg:text-[32px] leading-[1.24]"
                    } font-normal tracking-[-0.015em]`}
                  >
                    {statement.split("").map((char, cIdx) => {
                      const threshold = (startOffset + cIdx) / Math.max(1, totalUnits);
                      const feather = 4 / Math.max(1, totalUnits);
                      const lit = clamp01((inkPhase - threshold) / feather);
                      return (
                        <span key={cIdx} style={{ color: mixRgb(mutedRgb, targetRgb, lit) }}>
                          {char}
                        </span>
                      );
                    })}
                  </p>
                );
              })}
            </div>
          </div>

          <div className={isMobile ? "h-6" : "h-10"} />
        </div>
      </div>
    </section>
  );

  if (!showScrollCue) {
    return stickySection;
  }

  const cueHeightClass = useViewportScroll ? "min-h-screen" : "h-full min-h-full";

  const scrollUpCue = (
    <div
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={`relative w-full ${cueHeightClass} bg-white flex flex-col items-center justify-center px-6 text-center select-none`}
    >
      <svg
        viewBox="0 0 24 38"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="mb-4 w-5 h-8 text-[#A1A1AA]"
        style={{
          animation: reducedMotion ? "none" : "chadi-ow-cue-bob 1.8s ease-in-out infinite",
        }}
      >
        <path d="M12 36V4" />
        <path d="M6 10l6-6 6 6" />
      </svg>
      <p className="text-sm sm:text-base font-medium text-[#71717A] tracking-tight">
        Scroll up
      </p>
    </div>
  );

  if (useViewportScroll) {
    return (
      <div className="relative w-full bg-white">
        {stickySection}
        {scrollUpCue}
      </div>
    );
  }

  return (
    <div
      ref={scrollBoxRef}
      className={`relative w-full ${
        isMobile ? "h-[590px]" : "h-[590px] sm:h-[630px]"
      } overflow-y-auto overscroll-contain rounded-2xl bg-white border border-black/10`}
    >
      {stickySection}
      {scrollUpCue}
    </div>
  );
};

export default DarkObsidianWaveTransition;
