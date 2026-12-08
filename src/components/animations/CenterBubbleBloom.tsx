import { useState, useEffect, useRef } from "react";
import TopMorphingNavigation, {
  DEFAULT_TOP_MORPH_LINKS,
  DEFAULT_TOP_MORPH_HIGHLIGHTS,
  TopMorphNavLink,
  TopMorphNavHighlight,
} from "@/components/animations/TopMorphingNavigation";
import { DEFAULT_ARCHITECTURAL_HERO } from "@/components/animations/MorphingNavigation";

export interface CenterBubbleBloomProps {
  brandName?: string;
  heroTitle?: string;
  heroDescription?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  heroImageUrl?: string;
  barColor?: string;
  barTextColor?: string;
  inkColor?: string;
  links?: TopMorphNavLink[];
  highlights?: [TopMorphNavHighlight, TopMorphNavHighlight];
  heroContent?: React.ReactNode;
  secondSectionText?: string;
  secondSectionBgColor?: string;
  secondSectionInkColor?: string;
  waveIntensity?: number;
  runwayVh?: number;
  showScrollCue?: boolean;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  className?: string;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

const ptsToPoly = (pts: Array<[number, number]>) =>
  `polygon(${pts.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(", ")})`;

const ptsToClosedSvgPath = (pts: Array<[number, number]>) =>
  pts.length === 0
    ? ""
    : `M ${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(" L ")} Z`;

const computeCenterBubbleGeometry = (
  bloomT: number,
  aspect: number,
  waveIntensity: number
) => {
  const safeAspect = Math.max(0.42, Math.min(2.3, aspect));

  if (bloomT <= 0.004) {
    return {
      bubbleVisible: false,
      fullyCovered: false,
      bubblePolygon: "polygon(50% 50%, 50% 50%, 50% 50%)",
      bubbleRimPath: "",
    };
  }

  if (bloomT >= 0.985) {
    return {
      bubbleVisible: true,
      fullyCovered: true,
      bubblePolygon: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
      bubbleRimPath: "",
    };
  }

  // Stage A (0 -> 0.34): Pure centered bubble emerges from radius 0% up to ~16% right in screen middle (zero bottom wave)
  // Stage B (0.34 -> 0.985): Expands smoothly outward with organic multi-wave lobes covering every edge
  const centerR = 16;
  const maxCornerDist = Math.hypot(50 * safeAspect, 50) + 28;
  const pts: Array<[number, number]> = [];
  const steps = 96;

  if (bloomT < 0.34) {
    const ut = smoothstep(bloomT / 0.34);
    const rBase = lerp(0.2, centerR, ut);
    const subtleBreath = Math.sin(ut * Math.PI) * 0.04 * waveIntensity;

    for (let i = 0; i < steps; i++) {
      const theta = (i / steps) * Math.PI * 2;
      const harmonic =
        0.55 * Math.cos(3 * theta - ut * 3.8) +
        0.45 * Math.sin(5 * theta + ut * 4.4);
      const r = rBase * (1 + subtleBreath * harmonic);
      pts.push([50 + (Math.cos(theta) * r) / safeAspect, 50 + Math.sin(theta) * r]);
    }
  } else {
    const wt = clamp01((bloomT - 0.34) / 0.645);
    const radiusEase = wt < 0.5 ? 2 * wt * wt : 1 - Math.pow(-2 * wt + 2, 2) / 2;
    const rY = lerp(centerR, maxCornerDist, radiusEase);
    const waveEnvelope =
      Math.sin(clamp01(wt / 0.95) * Math.PI) * (0.24 + 0.1 * (1 - wt)) * waveIntensity;

    for (let i = 0; i < steps; i++) {
      const theta = (i / steps) * Math.PI * 2;
      const unevenWave =
        0.46 * Math.sin(3 * theta + 0.6 + wt * 4.2) +
        0.32 * Math.cos(5 * theta - 1.1 - wt * 4.9) +
        0.22 * Math.sin(7 * theta + wt * 6.2);
      const r = rY * (1 + waveEnvelope * unevenWave);
      pts.push([50 + (Math.cos(theta) * r) / safeAspect, 50 + Math.sin(theta) * r]);
    }
  }

  return {
    bubbleVisible: true,
    fullyCovered: false,
    bubblePolygon: ptsToPoly(pts),
    bubbleRimPath: ptsToClosedSvgPath(pts),
  };
};

export const CenterBubbleBloom = ({
  brandName = "Atelier Kanso",
  heroTitle = "Spaces shaped by quiet light",
  heroDescription = "Architectural environments crafted from raw stone, warm timber, and measured daylight for contemporary living and cultural institutions.",
  primaryCtaLabel = "Explore projects",
  secondaryCtaLabel = "Book studio visit",
  heroImageUrl = DEFAULT_ARCHITECTURAL_HERO,
  barColor = "#FAF6F0",
  barTextColor = "#141311",
  inkColor = "#FAF6F0",
  links = DEFAULT_TOP_MORPH_LINKS,
  highlights = DEFAULT_TOP_MORPH_HIGHLIGHTS,
  heroContent,
  secondSectionText = "This is the second section",
  secondSectionBgColor = "#FFFFFF",
  secondSectionInkColor = "#141311",
  waveIntensity = 1,
  runwayVh = 380,
  showScrollCue = true,
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: CenterBubbleBloomProps) => {
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [progress, setProgress] = useState(0);
  const [stageSize, setStageSize] = useState({ width: 1120, height: 630 });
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
      const rect = sEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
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

  const isMobile = forceMobile || stageSize.width < 760;
  const p = reducedMotion ? 1 : progress;

  // Pure Center Bubble Bloom progression (0.06 -> 0.78)
  const bloomT = clamp01((p - 0.06) / 0.72);
  const aspect = stageSize.width / Math.max(240, stageSize.height);
  const { bubbleVisible, fullyCovered, bubblePolygon, bubbleRimPath } =
    computeCenterBubbleGeometry(bloomT, aspect, waveIntensity);

  const heroEase = smoothstep(bloomT);
  const heroScale = 1 - heroEase * 0.035;
  const heroDim = heroEase * 0.16;

  // Subtle scale settle for centered heading inside the revealed white section
  const textScale = lerp(0.92, 1, smoothstep((bloomT - 0.28) / 0.65));

  const stickyHeightClass =
    showScrollCue && !useViewportScroll
      ? isMobile
        ? "h-[640px]"
        : "h-[600px] sm:h-[640px]"
      : "h-screen";

  const runwayStyle =
    useViewportScroll || !showScrollCue
      ? { height: `${runwayVh}vh` }
      : { height: `${Math.round((isMobile ? 640 : 620) * (runwayVh / 100))}px` };

  const stickySection = (
    <section
      ref={runwayRef}
      style={{
        ...runwayStyle,
        backgroundColor: "#151412",
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={`relative w-full select-none ${className}`}
    >
      <style>{`
        @keyframes cbb-cue-bob {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, 5px, 0); }
        }
      `}</style>

      <div
        ref={stageRef}
        className={`sticky top-0 w-full ${stickyHeightClass} overflow-hidden`}
      >
        {/* Layer 1: Top Morphing Navigation Hero */}
        <div
          style={{
            transform: `scale(${heroScale.toFixed(4)})`,
            transformOrigin: "center center",
          }}
          className="relative z-10 w-full h-full will-change-transform"
        >
          {heroContent ? (
            <div className="w-full h-full">{heroContent}</div>
          ) : (
            <TopMorphingNavigation
              brandName={brandName}
              heroTitle={heroTitle}
              heroDescription={heroDescription}
              primaryCtaLabel={primaryCtaLabel}
              secondaryCtaLabel={secondaryCtaLabel}
              heroImageUrl={heroImageUrl}
              barColor={barColor}
              barTextColor={barTextColor}
              inkColor={inkColor}
              links={links}
              highlights={highlights}
              includeHero
              forceMobile={isMobile}
              className="h-full min-h-full rounded-none"
            />
          )}

          <div
            aria-hidden="true"
            style={{ opacity: heroDim }}
            className="pointer-events-none absolute inset-0 bg-black z-30"
          />

          <div
            aria-hidden="true"
            style={{ opacity: clamp01(1 - p / 0.08) }}
            className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 backdrop-blur-sm border border-white/15 shadow-sm"
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/90 whitespace-nowrap">
              Scroll to bloom
            </span>
          </div>
        </div>

        {/* Layer 2: Center-Emerging Bubble -> Organic Liquid Wave Expansion (No Bottom Wave) */}
        <div
          aria-hidden={!bubbleVisible}
          style={{
            visibility: bubbleVisible ? "visible" : "hidden",
            clipPath: bubblePolygon,
            backgroundColor: secondSectionBgColor,
            pointerEvents: bloomT > 0.55 ? "auto" : "none",
          }}
          className="absolute inset-0 z-20 flex items-center justify-center px-6 sm:px-12 overflow-hidden"
        >
          <h2
            style={{
              color: secondSectionInkColor,
              transform: `scale(${textScale.toFixed(4)})`,
            }}
            className={`${
              isMobile ? "text-[34px] leading-[1.06]" : "text-[44px] sm:text-[60px] lg:text-[72px] leading-[1.03]"
            } font-bold tracking-[-0.04em] text-center max-w-4xl [text-wrap:balance] will-change-transform`}
          >
            {secondSectionText}
          </h2>
        </div>

        {/* Crisp Delicate Rim Stroke Along Expanding Bubble Wave */}
        {bubbleVisible && !fullyCovered && bubbleRimPath && (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full z-30"
          >
            <path
              d={bubbleRimPath}
              fill="none"
              stroke={secondSectionInkColor}
              strokeOpacity="0.16"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}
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
          animation: reducedMotion ? "none" : "cbb-cue-bob 1.8s ease-in-out infinite",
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
        isMobile ? "h-[640px]" : "h-[600px] sm:h-[640px]"
      } overflow-y-auto overscroll-contain rounded-2xl bg-white border border-black/10`}
    >
      {stickySection}
      {scrollUpCue}
    </div>
  );
};

export default CenterBubbleBloom;
