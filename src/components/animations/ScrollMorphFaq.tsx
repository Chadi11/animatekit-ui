import { useState, useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import aiVideoImg from "@/assets/images/sat_commercial_ad_shoot_1796271662782.jpg";
import demoSaasImg from "@/assets/images/sat_saas_screen_demo_1796271662444.jpg";
import aiImagesImg from "@/assets/images/sat_ai_storyboard_1796271662029.jpg";
import motionHeroImg from "@/assets/images/hero_open_sky_arch_1796489806915.jpg";

export interface ScrollMorphStage {
  label: string;
  image: string;
}

export interface ScrollMorphFaqItem {
  question: string;
  answer: string;
}

export interface ScrollMorphFaqProps {
  brandName?: string;
  stages?: ScrollMorphStage[];
  faqHeading?: string;
  faqSubheading?: string;
  faqs?: ScrollMorphFaqItem[];
  canvasBg?: string;
  inkColor?: string;
  runwayVh?: number;
  showScrollLeadIn?: boolean;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  className?: string;
}

export const DEFAULT_SCROLL_MORPH_STAGES: ScrollMorphStage[] = [
  { label: "AI Video", image: aiVideoImg },
  { label: "Demo SaaS", image: demoSaasImg },
  { label: "AI Images", image: aiImagesImg },
  { label: "Motion", image: motionHeroImg },
];

export const DEFAULT_SCROLL_MORPH_FAQS: ScrollMorphFaqItem[] = [
  {
    question: "How fast can we launch an interactive reveal?",
    answer:
      "Most product teams go from raw SaaS screen recordings and copy to a finished 60fps launch reel in under fifteen minutes with zero manual keyframing.",
  },
  {
    question: "Can we customize fonts, brand colors, and interactive pacing?",
    answer:
      "Every preset exports clean React and Tailwind tokens so typography, dark/light surfaces, and easing timing adapt directly to your design system.",
  },
  {
    question: "How do mobile viewports handle the split morph sequence?",
    answer:
      "Below 760px the wordmark locks cleanly above the expanding frame and pill labels tuck neatly underneath, keeping every headline crisp without edge collisions.",
  },
  {
    question: "Does the frosted FAQ panel work without external animation packages?",
    answer:
      "Yes. Scroll scrubbing, clip-path corner expansion, and frosted glass accordion transitions run purely on browser compositing and CSS backdrop filters.",
  },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const ScrollMorphFaq = ({
  brandName = "Clipso",
  stages = DEFAULT_SCROLL_MORPH_STAGES,
  faqHeading = "Questions, answered clearly.",
  faqSubheading = "Everything product teams ask before shipping.",
  faqs = DEFAULT_SCROLL_MORPH_FAQS,
  canvasBg = "#F3F1ED",
  inkColor = "#38190B",
  runwayVh = 440,
  showScrollLeadIn = true,
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: ScrollMorphFaqProps) => {
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [progress, setProgress] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [stageWidth, setStageWidth] = useState(1080);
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
      showScrollLeadIn && !useViewportScroll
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
  }, [showScrollLeadIn, useViewportScroll, forceMobile, runwayVh]);

  const isMobile = forceMobile || stageWidth < 760;
  const effectiveProgress = reducedMotion ? 1 : progress;

  // Map scroll progress (0 -> 1) across 4 photo stages, full-corner bleed, and FAQ reveal
  const stageIdx =
    effectiveProgress < 0.18
      ? 0
      : effectiveProgress < 0.36
        ? 1
        : effectiveProgress < 0.54
          ? 2
          : Math.min(3, stages.length - 1);

  const activeStage = stages[stageIdx] ?? stages[0];

  // Smooth continuous interpolation of clip-path inset boundaries
  let topPct: number;
  let horizPct: number;
  let radiusPx: number;

  if (isMobile) {
    if (effectiveProgress < 0.22) {
      const t = clamp01(effectiveProgress / 0.22);
      topPct = lerp(34, 30, t);
      horizPct = lerp(22, 10, t);
      radiusPx = 14;
    } else if (effectiveProgress < 0.45) {
      const t = clamp01((effectiveProgress - 0.22) / 0.23);
      topPct = lerp(30, 21, t);
      horizPct = lerp(10, 7, t);
      radiusPx = lerp(14, 16, t);
    } else if (effectiveProgress < 0.72) {
      const t = clamp01((effectiveProgress - 0.45) / 0.27);
      topPct = lerp(21, 0, t);
      horizPct = lerp(7, 0, t);
      radiusPx = lerp(16, 0, t);
    } else {
      topPct = 0;
      horizPct = 0;
      radiusPx = 0;
    }
  } else {
    if (effectiveProgress < 0.22) {
      const t = clamp01(effectiveProgress / 0.22);
      topPct = lerp(30, 24, t);
      horizPct = lerp(39, 21, t);
      radiusPx = lerp(14, 16, t);
    } else if (effectiveProgress < 0.45) {
      const t = clamp01((effectiveProgress - 0.22) / 0.23);
      topPct = lerp(24, 14, t);
      horizPct = lerp(21, 12, t);
      radiusPx = lerp(16, 18, t);
    } else if (effectiveProgress < 0.72) {
      const t = clamp01((effectiveProgress - 0.45) / 0.27);
      topPct = lerp(14, 0, t);
      horizPct = lerp(12, 0, t);
      radiusPx = lerp(18, 0, t);
    } else {
      topPct = 0;
      horizPct = 0;
      radiusPx = 0;
    }
  }

  const portalClipPath = `inset(${topPct.toFixed(2)}% ${horizPct.toFixed(2)}% ${topPct.toFixed(2)}% ${horizPct.toFixed(2)}% round ${radiusPx.toFixed(1)}px)`;

  // Split text gently moves outward as portal widens, then fades cleanly as portal hits corners
  const sideGapPct = 51.5 - horizPct;
  const splitOpacity = 1 - clamp01((effectiveProgress - 0.56) / 0.14);
  const scrimOpacity = clamp01((effectiveProgress - 0.58) / 0.18);
  const faqReveal = clamp01((effectiveProgress - 0.72) / 0.16);

  const stickyHeightClass =
    showScrollLeadIn && !useViewportScroll
      ? "h-[560px] sm:h-[620px]"
      : "h-screen";

  const runwayHeightPx = Math.round(
    (useViewportScroll || !showScrollLeadIn ? 900 : 620) * (runwayVh / 100)
  );

  const stickySection = (
    <section
      ref={runwayRef}
      style={{
        height: `${runwayHeightPx}px`,
        backgroundColor: canvasBg,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={`relative w-full select-none ${className}`}
    >
      <style>{`
        @keyframes chadi-smf-cue-bob {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, 6px, 0); }
        }
      `}</style>

      {/* Pinned Sticky Stage */}
      <div
        ref={stageRef}
        className={`sticky top-0 w-full ${stickyHeightClass} overflow-hidden flex items-center justify-center`}
      >
        {/* Scroll-Driven 4-Stage Expanding Photo Portal */}
        <div
          aria-hidden="true"
          style={{
            clipPath: portalClipPath,
            willChange: "clip-path",
          }}
          className="absolute inset-0 z-10 overflow-hidden bg-[#1D1B1A]"
        >
          {stages.map((item, idx) => {
            const visible = idx === stageIdx;
            return (
              <img
                key={`${item.label}-${idx}`}
                src={item.image}
                alt={item.label}
                referrerPolicy="no-referrer"
                style={{
                  opacity: visible ? 1 : 0,
                  transform: visible ? "scale(1.01)" : "scale(1.06)",
                  transition: reducedMotion
                    ? "none"
                    : "opacity 420ms ease, transform 700ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className="absolute inset-0 w-full h-full object-cover"
              />
            );
          })}

          {/* Dark Scrim Fades In When Background Expands Full-Bleed */}
          <div
            style={{ opacity: scrimOpacity }}
            className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/62 to-black/68 pointer-events-none"
          />
        </div>

        {/* Split Morph Wordmark & Pill Label Overlay */}
        <div
          aria-hidden={splitOpacity <= 0.05}
          style={{ opacity: splitOpacity }}
          className="pointer-events-none absolute inset-0 z-20"
        >
          {isMobile ? (
            <div className="h-full w-full flex flex-col items-center justify-between py-10 px-5">
              <div
                style={{ color: inkColor }}
                className="mt-4 text-[32px] font-semibold tracking-[-0.035em] leading-none"
              >
                {brandName}
              </div>
              <div className="mb-4">
                <span
                  style={{ backgroundColor: inkColor, color: canvasBg }}
                  className="inline-flex items-center px-5 py-2 rounded-full text-[14px] font-medium whitespace-nowrap shadow-md"
                >
                  {activeStage?.label}
                </span>
              </div>
            </div>
          ) : (
            <div className="relative h-full w-full">
              <div
                style={{
                  right: `calc(50% + ${sideGapPct.toFixed(2)}%)`,
                  top: "50%",
                  transform: "translate3d(0, -50%, 0)",
                  color: inkColor,
                }}
                className="absolute text-right"
              >
                <span className="text-[36px] lg:text-[44px] font-semibold tracking-[-0.035em] leading-none whitespace-nowrap">
                  {brandName}
                </span>
              </div>

              <div
                style={{
                  left: `calc(50% + ${sideGapPct.toFixed(2)}%)`,
                  top: "50%",
                  transform: "translate3d(0, -50%, 0)",
                }}
                className="absolute text-left"
              >
                <span
                  style={{ backgroundColor: inkColor, color: canvasBg }}
                  className="inline-flex items-center px-6 py-2.5 rounded-full text-[18px] lg:text-[20px] font-medium whitespace-nowrap shadow-md"
                >
                  {activeStage?.label}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Frosted Glass FAQ Accordion Overlay Revealed Over Full-Bleed Image 4 */}
        <div
          style={{
            opacity: faqReveal,
            transform: `translate3d(0, ${((1 - faqReveal) * 32).toFixed(1)}px, 0)`,
            pointerEvents: faqReveal > 0.35 ? "auto" : "none",
          }}
          className="relative z-30 w-full max-w-[920px] mx-auto px-4 sm:px-8 py-6 max-h-full overflow-y-auto no-scrollbar"
        >
          <div className="text-center mb-5 sm:mb-7">
            <h2
              className={`${
                isMobile ? "text-[24px]" : "text-[34px] lg:text-[42px]"
              } font-semibold text-white tracking-[-0.03em] leading-[1.08] [text-wrap:balance]`}
            >
              {faqHeading}
            </h2>
            <p className="mt-2 text-[12.5px] sm:text-[14.5px] text-white/75 max-w-lg mx-auto">
              {faqSubheading}
            </p>
          </div>

          <div className="space-y-2.5 sm:space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.question}
                  style={{
                    backgroundColor: isOpen
                      ? "rgba(24, 24, 28, 0.72)"
                      : "rgba(18, 18, 22, 0.54)",
                    backdropFilter: "blur(22px) saturate(135%)",
                    WebkitBackdropFilter: "blur(22px) saturate(135%)",
                    boxShadow:
                      "inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 14px 36px rgba(0, 0, 0, 0.38)",
                  }}
                  className="rounded-2xl border border-white/[0.11] transition-colors duration-200 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 sm:py-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                  >
                    <span className="text-[13px] sm:text-[15px] font-medium text-white tracking-[-0.01em] leading-snug">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-white/70 shrink-0 transition-transform duration-300 ${
                        isOpen ? "rotate-180 text-white" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-4 sm:px-6 pb-4 pt-0.5 text-[12.5px] sm:text-[13.5px] leading-[1.58] text-white/78">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );

  if (!showScrollLeadIn) {
    return stickySection;
  }

  const cueHeightClass = useViewportScroll ? "min-h-screen" : "h-full min-h-full";

  const scrollDownCue = (
    <div
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={`relative w-full ${cueHeightClass} bg-white flex flex-col items-center justify-center px-6 text-center select-none`}
    >
      <p className="text-sm sm:text-base font-medium text-[#71717A] tracking-tight">
        Scroll down to morph into FAQ
      </p>
      <svg
        viewBox="0 0 24 38"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="mt-4 w-5 h-8 text-[#A1A1AA]"
        style={{
          animation: reducedMotion ? "none" : "chadi-smf-cue-bob 1.8s ease-in-out infinite",
        }}
      >
        <path d="M12 2v32" />
        <path d="M6 28l6 6 6-6" />
      </svg>
    </div>
  );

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
          animation: reducedMotion ? "none" : "chadi-smf-cue-bob 1.8s ease-in-out infinite",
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
        {scrollDownCue}
        {stickySection}
        {scrollUpCue}
      </div>
    );
  }

  return (
    <div
      ref={scrollBoxRef}
      className={`relative w-full ${
        isMobile ? "h-[560px]" : "h-[560px] sm:h-[620px]"
      } overflow-y-auto overscroll-contain rounded-2xl bg-white border border-black/10`}
    >
      {scrollDownCue}
      {stickySection}
      {scrollUpCue}
    </div>
  );
};

export default ScrollMorphFaq;
