import { useState, useEffect, useRef } from "react";
import MinimalTopMorphNavigation from "@/components/animations/MinimalTopMorphNavigation";
import CircleFloodButton from "@/components/animations/CircleFloodButton";
import aiVideoImg from "@/assets/images/sat_commercial_ad_shoot_1796271662782.jpg";
import demoSaasImg from "@/assets/images/sat_saas_screen_demo_1796271662444.jpg";
import aiImagesImg from "@/assets/images/sat_ai_storyboard_1796271662029.jpg";
import motionHeroImg from "@/assets/images/hero_open_sky_arch_1796489806915.jpg";

export interface SplitPortalStageItem {
  label: string;
  image: string;
}

export interface SplitPortalRevealProps {
  brandName?: string;
  stages?: SplitPortalStageItem[];
  heroTitle?: string;
  heroDescription?: string;
  ctaLabel?: string;
  canvasBg?: string;
  inkColor?: string;
  stepDurationMs?: number;
  contained?: boolean;
  forceMobile?: boolean;
  onComplete?: () => void;
  className?: string;
}

export type ClipsoMorphStageItem = SplitPortalStageItem;
export type ClipsoMorphPreloaderProps = SplitPortalRevealProps;

export const DEFAULT_SPLIT_PORTAL_STAGES: SplitPortalStageItem[] = [
  { label: "AI Video", image: aiVideoImg },
  { label: "Demo SaaS", image: demoSaasImg },
  { label: "AI Images", image: aiImagesImg },
  { label: "Motion", image: motionHeroImg },
];

export const DEFAULT_CLIPSO_STAGES = DEFAULT_SPLIT_PORTAL_STAGES;

export const SplitPortalReveal = ({
  brandName = "Clipso",
  stages = DEFAULT_SPLIT_PORTAL_STAGES,
  heroTitle = "Cinema-grade motion, shipped in minutes.",
  heroDescription = "Turn rough scripts, live SaaS screens, and studio stills into fluid launch films without complex keyframes.",
  ctaLabel = "Start Creating",
  canvasBg = "#F3F1ED",
  inkColor = "#38190B",
  stepDurationMs = 950,
  contained = true,
  forceMobile = false,
  onComplete,
  className = "",
}: SplitPortalRevealProps) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [stageIndex, setStageIndex] = useState(0);
  const [expandedAll, setExpandedAll] = useState(false);
  const [heroRevealStep, setHeroRevealStep] = useState<0 | 1 | 2 | 3>(0);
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
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setContainerWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [forceMobile]);

  useEffect(() => {
    if (reducedMotion) {
      setStageIndex(Math.max(0, stages.length - 1));
      setExpandedAll(true);
      setHeroRevealStep(3);
      onComplete?.();
      return;
    }

    setStageIndex(0);
    setExpandedAll(false);
    setHeroRevealStep(0);

    const timers: number[] = [];
    const step = Math.max(480, stepDurationMs);

    // Stage 0 -> 1 -> 2 -> 3 progression
    if (stages.length > 1) {
      timers.push(window.setTimeout(() => setStageIndex(1), step));
    }
    if (stages.length > 2) {
      timers.push(window.setTimeout(() => setStageIndex(2), step * 2));
    }
    const finalStageIdx = Math.max(0, stages.length - 1);
    timers.push(
      window.setTimeout(() => {
        setStageIndex(finalStageIdx);
      }, step * 3)
    );
    // Stage 3 blooms smoothly out to cover all four corners
    timers.push(
      window.setTimeout(() => {
        setExpandedAll(true);
      }, step * 3 + 220)
    );
    // Staggered Hero Reveal over expanded backdrop: Navbar -> Title/Copy -> CircleFloodButton
    timers.push(window.setTimeout(() => setHeroRevealStep(1), step * 3 + 760));
    timers.push(window.setTimeout(() => setHeroRevealStep(2), step * 3 + 980));
    timers.push(
      window.setTimeout(() => {
        setHeroRevealStep(3);
        onComplete?.();
      }, step * 3 + 1200)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [stages.length, stepDurationMs, reducedMotion, onComplete]);

  const isMobile = forceMobile || containerWidth < 740;

  // Compute portal clip-path inset per stage (blooms wider horizontally on stage 1, larger on stage 2, full bleed when expanded)
  const getPortalClipPath = () => {
    if (expandedAll) return "inset(0% 0% 0% 0% round 0px)";
    if (isMobile) {
      if (stageIndex === 0) return "inset(33% 21% 33% 21% round 14px)";
      if (stageIndex === 1) return "inset(30% 10% 30% 10% round 14px)";
      if (stageIndex === 2) return "inset(21% 7% 21% 7% round 16px)";
      return "inset(14% 4% 14% 4% round 18px)";
    }
    if (stageIndex === 0) return "inset(29% 39% 29% 39% round 14px)";
    if (stageIndex === 1) return "inset(24% 21% 24% 21% round 16px)";
    if (stageIndex === 2) return "inset(15% 13% 15% 13% round 18px)";
    return "inset(8% 7% 8% 7% round 20px)";
  };

  // Dynamic positioning offsets so left brand and right pill part smoothly as the image widens
  const desktopSideOffset =
    stageIndex === 0 ? "13.5%" : stageIndex === 1 ? "25.5%" : stageIndex === 2 ? "33%" : "38%";

  const activeStage = stages[stageIndex] ?? stages[0];

  return (
    <div
      ref={rootRef}
      style={{
        backgroundColor: canvasBg,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={`${
        contained ? "relative w-full min-h-[600px] sm:min-h-[640px] rounded-2xl" : "fixed inset-0 z-[90]"
      } overflow-hidden select-none flex flex-col justify-between ${className}`}
    >
      {/* Expanding 4-Image Portal Layer (Cross-fades smoothly + expands clip-path out to all 4 corners) */}
      <div
        aria-hidden="true"
        style={{
          clipPath: getPortalClipPath(),
          transition: reducedMotion
            ? "none"
            : "clip-path 860ms cubic-bezier(0.22, 1, 0.36, 1)",
          willChange: "clip-path",
        }}
        className="absolute inset-0 z-10 overflow-hidden bg-[#1D1B1A]"
      >
        {stages.map((item, idx) => {
          const visible = idx === stageIndex;
          return (
            <img
              key={`${item.label}-${idx}`}
              src={item.image}
              alt={item.label}
              referrerPolicy="no-referrer"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "scale(1.01)" : "scale(1.07)",
                transition: reducedMotion
                  ? "none"
                  : "opacity 620ms cubic-bezier(0.22, 1, 0.36, 1), transform 1100ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className="absolute inset-0 w-full h-full object-cover"
            />
          );
        })}

        {/* Measured Contrast Scrim Fades In When Image 4 Covers Full Hero */}
        <div
          style={{
            opacity: expandedAll ? 1 : 0,
            transition: reducedMotion ? "none" : "opacity 640ms ease 180ms",
          }}
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/45 pointer-events-none"
        />
      </div>

      {/* Split-Morph Typography Overlay (Desktop: Left Logo + Right Pill; Mobile: Top Logo + Bottom Pill) */}
      <div
        aria-hidden={expandedAll}
        style={{
          opacity: expandedAll ? 0 : 1,
          transition: reducedMotion ? "none" : "opacity 360ms ease",
        }}
        className="pointer-events-none absolute inset-0 z-20"
      >
        {isMobile ? (
          <div className="h-full w-full flex flex-col items-center justify-between py-12 px-5">
            {/* Top Mobile Wordmark */}
            <div
              style={{
                color: inkColor,
                transform: stageIndex >= 2 ? "translate3d(0, -10px, 0)" : "translate3d(0, 0, 0)",
                transition: "transform 680ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className="mt-6 text-[34px] font-semibold tracking-[-0.035em] leading-none"
            >
              {brandName}
            </div>

            {/* Bottom Mobile Morphing Pill Label */}
            <div
              style={{
                transform: stageIndex >= 2 ? "translate3d(0, 10px, 0)" : "translate3d(0, 0, 0)",
                transition: "transform 680ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className="mb-6"
            >
              <span
                key={`m-pill-${stageIndex}`}
                style={{
                  backgroundColor: inkColor,
                  color: canvasBg,
                  animation: reducedMotion ? "none" : "split-portal-pill-swap 460ms cubic-bezier(0.22, 1, 0.36, 1) both",
                }}
                className="inline-flex items-center px-5 py-2.5 rounded-full text-[15px] font-medium tracking-[-0.015em] shadow-md whitespace-nowrap"
              >
                {activeStage?.label}
              </span>
            </div>
          </div>
        ) : (
          <div className="relative h-full w-full">
            {/* Left Desktop Brand Logo */}
            <div
              style={{
                right: `calc(50% + ${desktopSideOffset})`,
                top: "50%",
                transform: "translate3d(0, -50%, 0)",
                color: inkColor,
                transition: reducedMotion
                  ? "none"
                  : "right 820ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className="absolute text-right"
            >
              <span className="text-[36px] lg:text-[46px] font-semibold tracking-[-0.035em] leading-none whitespace-nowrap">
                {brandName}
              </span>
            </div>

            {/* Right Desktop Morphing Pill Fill Label */}
            <div
              style={{
                left: `calc(50% + ${desktopSideOffset})`,
                top: "50%",
                transform: "translate3d(0, -50%, 0)",
                transition: reducedMotion
                  ? "none"
                  : "left 820ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className="absolute text-left"
            >
              <span
                key={`d-pill-${stageIndex}`}
                style={{
                  backgroundColor: inkColor,
                  color: canvasBg,
                  animation: reducedMotion ? "none" : "split-portal-pill-swap 460ms cubic-bezier(0.22, 1, 0.36, 1) both",
                }}
                className="inline-flex items-center px-6 py-2.5 rounded-full text-[18px] lg:text-[21px] font-medium tracking-[-0.02em] shadow-md whitespace-nowrap"
              >
                {activeStage?.label}
              </span>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes split-portal-pill-swap {
          0% {
            opacity: 0;
            transform: translate3d(0, 10px, 0) scale(0.92);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1);
          }
        }
      `}</style>

      {/* Revealed Hero Stage Over Expanded 4th Background Image */}
      <div
        className={`relative z-30 flex-1 flex flex-col justify-between ${
          heroRevealStep >= 1 ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        {/* Minimal Top Morph Pro Navbar Revealed First */}
        <div
          style={{
            opacity: heroRevealStep >= 1 ? 1 : 0,
            transform: heroRevealStep >= 1 ? "translate3d(0, 0, 0)" : "translate3d(0, -18px, 0)",
            transition: reducedMotion
              ? "none"
              : "opacity 520ms ease, transform 620ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <MinimalTopMorphNavigation
            brandName={brandName}
            includeHero={false}
            transparentBg
            defaultTheme="dark"
            headerCtaLabel="Book Demo"
            forceMobile={isMobile}
            primaryLinks={[
              { label: "AI Video", href: "#ai-video" },
              { label: "Demo SaaS", href: "#demo-saas" },
              { label: "AI Images", href: "#ai-images" },
              { label: "Motion", href: "#motion" },
            ]}
          />
        </div>

        {/* Bottom Hero Copy & Circle Flood Button Pro CTA */}
        <div className={`px-5 sm:px-9 pb-7 sm:pb-10 pt-8 flex ${isMobile ? "flex-col items-start gap-5" : "items-end justify-between gap-8"}`}>
          <div
            style={{
              opacity: heroRevealStep >= 2 ? 1 : 0,
              transform: heroRevealStep >= 2 ? "translate3d(0, 0, 0)" : "translate3d(0, 22px, 0)",
              transition: reducedMotion
                ? "none"
                : "opacity 560ms ease, transform 680ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="max-w-xl"
          >
            <h1
              className={`${
                isMobile ? "text-[30px]" : "text-[40px] lg:text-[52px]"
              } font-semibold text-white tracking-[-0.03em] leading-[1.04] [text-wrap:balance]`}
            >
              {heroTitle}
            </h1>
            <p className="mt-3 text-[13.5px] sm:text-[15.5px] leading-[1.55] text-white/80 max-w-md">
              {heroDescription}
            </p>
          </div>

          <div
            style={{
              opacity: heroRevealStep >= 3 ? 1 : 0,
              transform: heroRevealStep >= 3 ? "translate3d(0, 0, 0)" : "translate3d(0, 18px, 0)",
              transition: reducedMotion
                ? "none"
                : "opacity 500ms ease, transform 620ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="shrink-0"
          >
            <CircleFloodButton
              label={ctaLabel}
              buttonColor="#0A0A0A"
              floodColor="#FF4D00"
              textColor="#FFFFFF"
              borderColor="rgba(255,255,255,0.22)"
              size={isMobile ? "md" : "lg"}
              durationMs={900}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const ClipsoMorphPreloader = SplitPortalReveal;
export default SplitPortalReveal;
