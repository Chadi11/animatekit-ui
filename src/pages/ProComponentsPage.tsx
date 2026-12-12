import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Crown, Check } from "lucide-react";
import ProBadge from "@/components/ProBadge";
import { PRO_ACCESS_STATUS, PRO_COMPONENTS } from "@/data/proCatalog";
import MegaMenuNavbar from "@/components/animations/MegaMenuNavbar";
import AudienceDeckShowcase from "@/components/animations/AudienceDeckShowcase";
import LiquidArrowButton from "@/components/animations/LiquidArrowButton";
import BouncyButton from "@/components/animations/BouncyButton";
import ArrowShiftButton from "@/components/animations/ArrowShiftButton";
import ArrowRevealButton from "@/components/animations/ArrowRevealButton";
import DockButton from "@/components/animations/DockButton";
import CircleMorphButton from "@/components/animations/CircleMorphButton";
import MorphingNavigation from "@/components/animations/MorphingNavigation";
import TopMorphingNavigation from "@/components/animations/TopMorphingNavigation";
import BottomMorphingNavigation from "@/components/animations/BottomMorphingNavigation";
import DiagonalFullScreenNavigation from "@/components/animations/DiagonalFullScreenNavigation";
import PushDownDrawerNavigation from "@/components/animations/PushDownDrawerNavigation";
import PageDropNavigation from "@/components/animations/PageDropNavigation";
import MinimalTopMorphNavigation from "@/components/animations/MinimalTopMorphNavigation";
import ElasticMorphNavbar from "@/components/animations/ElasticMorphNavbar";
import DetachedStudioNavbar from "@/components/animations/DetachedStudioNavbar";
import LiquidMetaballNav from "@/components/animations/LiquidMetaballNav";
import LiquidDomeButton from "@/components/animations/LiquidDomeButton";
import CircleFloodButton from "@/components/animations/CircleFloodButton";
import LiquidRiseFooter from "@/components/animations/LiquidRiseFooter";
import DotMatrixWaveFooter from "@/components/animations/DotMatrixWaveFooter";
import LiquidGlassTestimonials from "@/components/animations/LiquidGlassTestimonials";
import LiquidToolkitScroller from "@/components/animations/LiquidToolkitScroller";
import ClipsoMorphPreloader from "@/components/animations/ClipsoMorphPreloader";
import ScrollMorphFaq from "@/components/animations/ScrollMorphFaq";
import LiquidWaveTransition from "@/components/animations/LiquidWaveTransition";
import DarkObsidianWaveTransition from "@/components/animations/DarkObsidianWaveTransition";
import SlantedChapterReveal from "@/components/animations/SlantedChapterReveal";
import CenterBubbleBloom from "@/components/animations/CenterBubbleBloom";
import Preloader1 from "@/components/animations/Preloader1";
import HighlightText from "@/components/animations/HighlightText";
import CircularText2 from "@/components/animations/CircularText2";
import MotionTrailImage from "@/components/animations/MotionTrailImage";
import KineticPortraitDock from "@/components/animations/KineticPortraitDock";
import SwipePeekDeck from "@/components/animations/SwipePeekDeck";
import ClipPathScrollReveal from "@/components/animations/ClipPathScrollReveal";
import StackedClipReveal from "@/components/animations/StackedClipReveal";
import CurvedCardWheel from "@/components/animations/CurvedCardWheel";
import FocusBlurCarousel from "@/components/animations/FocusBlurCarousel";
import ZigzagFlipCards from "@/components/animations/ZigzagFlipCards";
import AlternatingStackReveal from "@/components/animations/AlternatingStackReveal";
import ScrollTimelineSteps from "@/components/animations/ScrollTimelineSteps";
import WindingScrollPath from "@/components/animations/WindingScrollPath";
import ElasticStepList from "@/components/animations/ElasticStepList";
import ElasticCurtainPreloader from "@/components/animations/ElasticCurtainPreloader";
import ArcWavePreloader from "@/components/animations/ArcWavePreloader";
import DualWipeText from "@/components/animations/DualWipeText";
import CurveTraceSteps from "@/components/animations/CurveTraceSteps";
import StackedSectionDeck from "@/components/animations/StackedSectionDeck";
import ScribbleWipeTransition from "@/components/animations/ScribbleWipeTransition";
import KineticLetterScroll from "@/components/animations/KineticLetterScroll";
import LiquidProcessCards from "@/components/animations/LiquidProcessCards";
import KineticLetterPop from "@/components/animations/KineticLetterPop";
import RibbonScribbleTransition from "@/components/animations/RibbonScribbleTransition";
import botanicalBackdropImg from "@/assets/images/botanical_glass_backdrop_1796471739017.jpg";

const ProComponentsPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Pro Components — Flagship React & Tailwind UI Showcase | AnimateKit";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const renderPreview = (id: string) => {
    if (id === "mega-menu-navbar") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#82CC44]">
          <MegaMenuNavbar />
        </div>
      );
    }

    if (id === "morphing-navigation") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#151412]">
          <MorphingNavigation />
        </div>
      );
    }

    if (id === "top-morphing-navigation") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#151412]">
          <TopMorphingNavigation />
        </div>
      );
    }

    if (id === "bottom-morphing-navigation") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#151412]">
          <BottomMorphingNavigation />
        </div>
      );
    }

    if (id === "diagonal-full-screen") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#141312]">
          <DiagonalFullScreenNavigation />
        </div>
      );
    }

    if (id === "push-down-drawer") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#0C0C0E]">
          <PushDownDrawerNavigation />
        </div>
      );
    }

    if (id === "page-drop-navigation") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#EAEDF2]">
          <PageDropNavigation />
        </div>
      );
    }

    if (id === "minimal-top-morph") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#FAFAFA]">
          <MinimalTopMorphNavigation />
        </div>
      );
    }

    if (id === "elastic-morph-navbar") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#EFEBE6]">
          <ElasticMorphNavbar />
        </div>
      );
    }

    if (id === "detached-studio-navbar") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#0D0D0D]">
          <DetachedStudioNavbar />
        </div>
      );
    }

    if (id === "liquid-metaball-nav") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#F4F0EC]">
          <LiquidMetaballNav />
        </div>
      );
    }

    if (id === "audience-deck-showcase") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border">
          <AudienceDeckShowcase />
        </div>
      );
    }

    if (id === "bouncy-button") {
      return (
        <div
          className="w-full min-h-[260px] rounded-xl border border-black/10 flex flex-col items-center justify-center p-8"
          style={{
            backgroundColor: "#EBEBEB",
            backgroundImage: "radial-gradient(circle, rgba(20, 20, 22, 0.16) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        >
          <BouncyButton />
        </div>
      );
    }

    if (id === "arrow-shift-button") {
      return (
        <div
          className="relative w-full min-h-[260px] rounded-xl border border-white/10 overflow-hidden flex flex-col items-center justify-center p-8"
          style={{
            background: "radial-gradient(circle at 35% 30%, #243825 0%, #141a14 55%, #0c0c0f 100%)",
          }}
        >
          <img
            src={botanicalBackdropImg}
            alt="Moody botanical glass preview backdrop"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-90 pointer-events-none select-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/20 pointer-events-none"
          />
          <div className="relative z-10">
            <ArrowShiftButton />
          </div>
        </div>
      );
    }

    if (id === "arrow-reveal-button") {
      return (
        <div
          className="w-full min-h-[260px] rounded-xl border border-black/10 flex flex-col items-center justify-center p-8"
          style={{
            backgroundColor: "#F5F5F7",
            backgroundImage: "radial-gradient(circle, rgba(20, 20, 22, 0.14) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        >
          <ArrowRevealButton />
        </div>
      );
    }

    if (id === "dock-button") {
      return (
        <div
          className="w-full min-h-[260px] rounded-xl border border-white/10 flex flex-col items-center justify-center p-8"
          style={{
            backgroundColor: "#2D1709",
            backgroundImage:
              "radial-gradient(circle at 50% 45%, rgba(92, 50, 24, 0.55) 0%, rgba(45, 23, 9, 0.95) 68%, #1E0E05 100%)",
          }}
        >
          <DockButton />
        </div>
      );
    }

    if (id === "circle-morph-button") {
      return (
        <div
          className="w-full min-h-[260px] rounded-xl border border-black/10 flex flex-col items-center justify-center p-8"
          style={{
            backgroundColor: "#F5F5F7",
            backgroundImage: "radial-gradient(circle, rgba(20, 20, 22, 0.14) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        >
          <CircleMorphButton />
        </div>
      );
    }

    if (id === "liquid-dome-button") {
      return (
        <div
          className="w-full min-h-[260px] rounded-xl border border-black/10 flex flex-col items-center justify-center p-8"
          style={{
            backgroundColor: "#EFEBE6",
            backgroundImage: "radial-gradient(circle, rgba(56, 25, 11, 0.12) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        >
          <LiquidDomeButton />
        </div>
      );
    }

    if (id === "circle-flood-button") {
      return (
        <div
          className="w-full min-h-[260px] rounded-xl border border-black/10 flex flex-col items-center justify-center p-8"
          style={{
            backgroundColor: "#FAFAFA",
            backgroundImage: "radial-gradient(circle, rgba(20, 20, 22, 0.1) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        >
          <CircleFloodButton />
        </div>
      );
    }

    if (id === "liquid-rise-footer") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-white">
          <LiquidRiseFooter />
        </div>
      );
    }

    if (id === "dot-matrix-wave-footer") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#0A0A0B]">
          <DotMatrixWaveFooter showScrollLeadIn={false} />
        </div>
      );
    }

    if (id === "liquid-glass-testimonials") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-white">
          <LiquidGlassTestimonials />
        </div>
      );
    }

    if (id === "liquid-toolkit-scroller") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-white">
          <LiquidToolkitScroller />
        </div>
      );
    }

    if (id === "split-portal-reveal") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#F3F1ED]">
          <ClipsoMorphPreloader contained />
        </div>
      );
    }

    if (id === "scroll-morph-faq") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-white">
          <ScrollMorphFaq />
        </div>
      );
    }

    if (id === "liquid-bubble-bloom") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-white">
          <LiquidWaveTransition />
        </div>
      );
    }

    if (id === "dark-obsidian-wave") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-white">
          <DarkObsidianWaveTransition />
        </div>
      );
    }

    if (id === "slanted-chapter-reveal") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-white">
          <SlantedChapterReveal />
        </div>
      );
    }

    if (id === "center-bubble-bloom") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-white">
          <CenterBubbleBloom />
        </div>
      );
    }

    if (id === "split-curtain-reveal") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border">
          <Preloader1 contained />
        </div>
      );
    }

    if (id === "highlight-text") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border">
          <HighlightText text="Highlight Me" textColor="#38190B" showDotGrid />
        </div>
      );
    }

    if (id === "circular-text-2") {
      return (
        <div className="w-full min-h-[320px] rounded-xl bg-black border border-white/10 flex items-center justify-center p-6 overflow-hidden">
          <CircularText2
            text="WAVE · ORBIT · TEXT · "
            radius={105}
            speed={130}
            fontSize={28}
            waveIntensity={1.8}
            color="#f97316"
          />
        </div>
      );
    }

    if (id === "motion-trail-image") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border">
          <MotionTrailImage />
        </div>
      );
    }

    if (id === "kinetic-portrait-dock") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#121213]">
          <KineticPortraitDock />
        </div>
      );
    }

    if (id === "swipe-peek-deck") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#38190B]">
          <SwipePeekDeck />
        </div>
      );
    }

    if (id === "clip-path-scroll-reveal") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#38190B]">
          <ClipPathScrollReveal />
        </div>
      );
    }

    if (id === "stacked-clip-reveal") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#F4F0EC]">
          <StackedClipReveal />
        </div>
      );
    }

    if (id === "curved-card-wheel") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-white">
          <CurvedCardWheel />
        </div>
      );
    }

    if (id === "focus-blur-carousel") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#0D0D0F]">
          <FocusBlurCarousel />
        </div>
      );
    }

    if (id === "zigzag-flip-cards") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#09090B]">
          <ZigzagFlipCards />
        </div>
      );
    }

    if (id === "alternating-stack-reveal") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#09090B]">
          <AlternatingStackReveal />
        </div>
      );
    }

    if (id === "scroll-timeline-steps") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#F4F4F2]">
          <ScrollTimelineSteps />
        </div>
      );
    }

    if (id === "winding-scroll-path") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#F4F4F2]">
          <WindingScrollPath />
        </div>
      );
    }

    if (id === "elastic-step-list") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#F4F0EC]">
          <ElasticStepList />
        </div>
      );
    }

    if (id === "elastic-curtain-preloader") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#F4F0EC]">
          <ElasticCurtainPreloader contained />
        </div>
      );
    }

    if (id === "arc-wave-preloader") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#EFEBE6]">
          <ArcWavePreloader contained />
        </div>
      );
    }

    if (id === "dual-wipe-text") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#F4F0EC]">
          <DualWipeText />
        </div>
      );
    }

    if (id === "curve-trace-steps") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#09090B]">
          <CurveTraceSteps />
        </div>
      );
    }

    if (id === "stacked-section-deck") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#09090B]">
          <StackedSectionDeck />
        </div>
      );
    }

    if (id === "scribble-wipe-transition") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#0A0A0B]">
          <ScribbleWipeTransition />
        </div>
      );
    }

    if (id === "kinetic-letter-scroll") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#FBF2EB]">
          <KineticLetterScroll />
        </div>
      );
    }

    if (id === "liquid-process-cards") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#0B0B0D]">
          <LiquidProcessCards />
        </div>
      );
    }

    if (id === "kinetic-letter-pop") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#FBF2EB]">
          <KineticLetterPop />
        </div>
      );
    }

    if (id === "ribbon-scribble-transition") {
      return (
        <div className="w-full overflow-hidden rounded-xl border border-border bg-[#09090B]">
          <RibbonScribbleTransition />
        </div>
      );
    }

    return (
      <div
        className="w-full min-h-[260px] rounded-xl border border-black/10 flex flex-col items-center justify-center p-8"
        style={{
          backgroundColor: "#EBEBEB",
          backgroundImage: "radial-gradient(circle, rgba(20, 20, 22, 0.16) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      >
        <LiquidArrowButton />
      </div>
    );
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Header */}
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-6 border-b border-border">
        <div className="flex items-center gap-2 text-[#E8B938] text-[11px] font-mono uppercase tracking-widest mb-1.5">
          <Crown className="h-3.5 w-3.5" />
          <span>Pro Collection</span>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            Pro Components
          </h1>
          <ProBadge size="md" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-2 max-w-2xl leading-relaxed">
          High-craft navigation systems, interactive feature sections, and signature micro-interactions built with zero external animation dependencies.
        </p>

        {/* Open Early Access Notice */}
        <div className="mt-5 rounded-xl border border-[#E8B938]/35 bg-[#E8B938]/[0.06] px-4 py-3.5 max-w-3xl">
          <p className="text-xs font-semibold text-[#F9E076]">
            {PRO_ACCESS_STATUS.bannerHeadline}
          </p>
          <p className="text-xs text-[#B5B5BD] mt-1 leading-relaxed">
            {PRO_ACCESS_STATUS.bannerCopy}
          </p>
        </div>
      </div>

      {/* Pro Components Gallery */}
      <div className="px-4 sm:px-6 md:px-8 py-8 space-y-10">
        {PRO_COMPONENTS.map((item, idx) => (
          <section
            key={item.id}
            className="rounded-2xl border border-border bg-card overflow-hidden"
          >
            <div className="p-5 sm:p-6 border-b border-border flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-[#B5B5BD]">
                  <span className="font-mono text-[#E8B938] tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.category}</span>
                </div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    {item.name}
                  </h2>
                  <ProBadge size="sm" />
                </div>
                <p className="text-sm text-[#B5B5BD] max-w-2xl leading-relaxed">
                  {item.description}
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1">
                  {item.highlights.map((h) => (
                    <span
                      key={h}
                      className="inline-flex items-center gap-1.5 text-xs text-zinc-300"
                    >
                      <Check className="h-3.5 w-3.5 text-[#E8B938]" />
                      {h}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(item.path)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#F9E076] via-[#E8B938] to-[#D4971F] text-[#1A1302] font-semibold text-xs hover:brightness-105 transition-all whitespace-nowrap shrink-0 self-start lg:self-center shadow-md shadow-[#E8B938]/15"
              >
                Inspect &amp; Copy Code
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 bg-background/40">
              {renderPreview(item.id)}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export default ProComponentsPage;
