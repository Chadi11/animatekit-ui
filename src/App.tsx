import { Component, Suspense, lazy as reactLazy, type ComponentType, type ReactNode } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet, Navigate, useLocation } from "react-router-dom";
import ComponentSidebar, { MobileNavBar } from "@/components/ComponentSidebar";
import LandingPage from "./pages/LandingPage";

const CHUNK_RELOAD_KEY = "animatekit_chunk_reload_at";

function lazy<T extends ComponentType<object>>(
  factory: () => Promise<{ default: T }>
) {
  return reactLazy(async () => {
    try {
      const mod = await factory();
      if (typeof window !== "undefined") {
        sessionStorage.removeItem(CHUNK_RELOAD_KEY);
      }
      return mod;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const isChunkError =
        message.includes("Importing a module script failed") ||
        message.includes("Failed to fetch dynamically imported module") ||
        message.includes("error loading dynamically imported module") ||
        message.includes("Outdated Optimize Dep");

      if (isChunkError && typeof window !== "undefined") {
        try {
          const retryMod = await factory();
          sessionStorage.removeItem(CHUNK_RELOAD_KEY);
          return retryMod;
        } catch {
          const lastReload = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) || "0");
          if (Date.now() - lastReload > 10_000) {
            sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
            window.location.reload();
            return new Promise<{ default: T }>(() => {});
          }
        }
      }
      throw err;
    }
  });
}

const DecryptedTextPage = lazy(() => import("./pages/DecryptedTextPage"));
const BlurTextPage = lazy(() => import("./pages/BlurTextPage"));
const BlurText2Page = lazy(() => import("./pages/BlurText2Page"));
const CircularTextPage = lazy(() => import("./pages/CircularTextPage"));
const CircularText2Page = lazy(() => import("./pages/CircularText2Page"));
const ShinyTextPage = lazy(() => import("./pages/ShinyTextPage"));
const CurvedLoopPage = lazy(() => import("./pages/CurvedLoopPage"));
const CurvedLoop2Page = lazy(() => import("./pages/CurvedLoop2Page"));
const FuzzyTextPage = lazy(() => import("./pages/FuzzyTextPage"));
const ScrollTextPage = lazy(() => import("./pages/ScrollTextPage"));
const GradientTextPage = lazy(() => import("./pages/GradientTextPage"));
const CountingNumberPage = lazy(() => import("./pages/CountingNumberPage"));
const MorphingText2Page = lazy(() => import("./pages/MorphingText2Page"));
const Preloader8Page = lazy(() => import("./pages/Preloader8Page"));
const ImageFollowCardPage = lazy(() => import("./pages/ImageFollowCardPage"));
const AnimatedCircularProgressPage = lazy(() => import("./pages/AnimatedCircularProgressPage"));
const ScrollText2Page = lazy(() => import("./pages/ScrollText2Page"));
const RotatingTextPage = lazy(() => import("./pages/RotatingTextPage"));
const RotatingText2Page = lazy(() => import("./pages/RotatingText2Page"));
const RollingTextPage = lazy(() => import("./pages/RollingTextPage"));
const HighlightTextPage = lazy(() => import("./pages/HighlightTextPage"));
const DualWipeTextPage = lazy(() => import("./pages/DualWipeTextPage"));
const HighlightTextDrawPage = lazy(() => import("./pages/HighlightTextDrawPage"));
const UnderlineDrawPage = lazy(() => import("./pages/UnderlineDrawPage"));
const CircleDrawPage = lazy(() => import("./pages/CircleDrawPage"));
const VideoTextPage = lazy(() => import("./pages/VideoTextPage"));
const VideoText2Page = lazy(() => import("./pages/VideoText2Page"));
const TypingTextPage = lazy(() => import("./pages/TypingTextPage"));
const TypingText2Page = lazy(() => import("./pages/TypingText2Page"));
const SparklesTextPage = lazy(() => import("./pages/SparklesTextPage"));
const SparklesText2Page = lazy(() => import("./pages/SparklesText2Page"));
const SparklesText3Page = lazy(() => import("./pages/SparklesText3Page"));
const RippleEffectPage = lazy(() => import("./pages/RippleEffectPage"));
const RippleEffect2Page = lazy(() => import("./pages/RippleEffect2Page"));
const AuroraBackgroundPage = lazy(() => import("./pages/AuroraBackgroundPage"));
const ParticlesFloatPage = lazy(() => import("./pages/ParticlesFloatPage"));
const VenomLinesPage = lazy(() => import("./pages/VenomLinesPage"));
const LiquidVenomPage = lazy(() => import("./pages/LiquidVenomPage"));
const AuroraFlowPage = lazy(() => import("./pages/AuroraFlowPage"));
const GlareCardPage = lazy(() => import("./pages/GlareCardPage"));
const FlashSweepCardPage = lazy(() => import("./pages/FlashSweepCardPage"));
const TooltipCardPage = lazy(() => import("./pages/TooltipCardPage"));
const CardStackPage = lazy(() => import("./pages/CardStackPage"));
const Preloader1Page = lazy(() => import("./pages/Preloader1Page"));
const Preloader2Page = lazy(() => import("./pages/Preloader2Page"));
const Preloader3Page = lazy(() => import("./pages/Preloader3Page"));
const Preloader4Page = lazy(() => import("./pages/Preloader4Page"));
const Preloader5Page = lazy(() => import("./pages/Preloader5Page"));
const Preloader6Page = lazy(() => import("./pages/Preloader6Page"));
const Preloader7Page = lazy(() => import("./pages/Preloader7Page"));
const Loader1Page = lazy(() => import("./pages/Loader1Page"));
const Loader2Page = lazy(() => import("./pages/Loader2Page"));
const Loader3Page = lazy(() => import("./pages/Loader3Page"));
const Loader3DPage = lazy(() => import("./pages/Loader3DPage"));
const Loader4Page = lazy(() => import("./pages/Loader4Page"));
const Loader5Page = lazy(() => import("./pages/Loader5Page"));
const SpotlightCardPage = lazy(() => import("./pages/SpotlightCardPage"));
const BreathingGlowButtonPage = lazy(() => import("./pages/BreathingGlowButtonPage"));
const LaserTraceButtonPage = lazy(() => import("./pages/LaserTraceButtonPage"));
const MagneticFillButtonPage = lazy(() => import("./pages/MagneticFillButtonPage"));
const RainbowOrbitButtonPage = lazy(() => import("./pages/RainbowOrbitButtonPage"));
const NeonFlickerButtonPage = lazy(() => import("./pages/NeonFlickerButtonPage"));
const ParticleBurstButtonPage = lazy(() => import("./pages/ParticleBurstButtonPage"));
const ShockwaveRippleButtonPage = lazy(() => import("./pages/ShockwaveRippleButtonPage"));
const TypewriterBorderButtonPage = lazy(() => import("./pages/TypewriterBorderButtonPage"));
const TextFlipButtonPage = lazy(() => import("./pages/TextFlipButtonPage"));
const RippleFlipButtonPage = lazy(() => import("./pages/RippleFlipButtonPage"));
const MagneticButtonPage = lazy(() => import("./pages/MagneticButtonPage"));
const ParticleBurstButton2Page = lazy(() => import("./pages/ParticleBurstButton2Page"));
const FlipButtonPage = lazy(() => import("./pages/FlipButtonPage"));
const NeonWaveButtonPage = lazy(() => import("./pages/NeonWaveButtonPage"));
const RippleWaveButtonPage = lazy(() => import("./pages/RippleWaveButtonPage"));
const SliceRevealButtonPage = lazy(() => import("./pages/SliceRevealButtonPage"));
const BouncePopButtonPage = lazy(() => import("./pages/BouncePopButtonPage"));
const OrbitalSpinnerButtonPage = lazy(() => import("./pages/OrbitalSpinnerButtonPage"));
const MotionTrailImagePage = lazy(() => import("./pages/MotionTrailImagePage"));
const HoverRevealListPage = lazy(() => import("./pages/HoverRevealListPage"));
const ScrollSnapListPage = lazy(() => import("./pages/ScrollSnapListPage"));
const TiltHoverCardPage = lazy(() => import("./pages/TiltHoverCardPage"));
const MagneticBentoPage = lazy(() => import("./pages/MagneticBentoPage"));
const LiquidRevealPage = lazy(() => import("./pages/LiquidRevealPage"));
const Marquee3DPage = lazy(() => import("./pages/Marquee3DPage"));
const CursorAttractorFieldPage = lazy(() => import("./pages/CursorAttractorFieldPage"));
const KineticPortraitDockPage = lazy(() => import("./pages/KineticPortraitDockPage"));
const SwipePeekDeckPage = lazy(() => import("./pages/SwipePeekDeckPage"));
const ClipPathScrollRevealPage = lazy(() => import("./pages/ClipPathScrollRevealPage"));
const StackedClipRevealPage = lazy(() => import("./pages/StackedClipRevealPage"));
const CurvedCardWheelPage = lazy(() => import("./pages/CurvedCardWheelPage"));
const FocusBlurCarouselPage = lazy(() => import("./pages/FocusBlurCarouselPage"));
const AudienceDeckShowcasePage = lazy(() => import("./pages/AudienceDeckShowcasePage"));
const MegaMenuNavbarPage = lazy(() => import("./pages/MegaMenuNavbarPage"));
const MorphingNavigationPage = lazy(() => import("./pages/MorphingNavigationPage"));
const TopMorphingNavigationPage = lazy(() => import("./pages/TopMorphingNavigationPage"));
const BottomMorphingNavigationPage = lazy(() => import("./pages/BottomMorphingNavigationPage"));
const DiagonalFullScreenNavigationPage = lazy(() => import("./pages/DiagonalFullScreenNavigationPage"));
const PushDownDrawerNavigationPage = lazy(() => import("./pages/PushDownDrawerNavigationPage"));
const PageDropNavigationPage = lazy(() => import("./pages/PageDropNavigationPage"));
const MinimalTopMorphNavigationPage = lazy(() => import("./pages/MinimalTopMorphNavigationPage"));
const ElasticMorphNavbarPage = lazy(() => import("./pages/ElasticMorphNavbarPage"));
const DetachedStudioNavbarPage = lazy(() => import("./pages/DetachedStudioNavbarPage"));
const LiquidMetaballNavPage = lazy(() => import("./pages/LiquidMetaballNavPage"));
const LiquidArrowButtonPage = lazy(() => import("./pages/LiquidArrowButtonPage"));
const BouncyButtonPage = lazy(() => import("./pages/BouncyButtonPage"));
const ArrowShiftButtonPage = lazy(() => import("./pages/ArrowShiftButtonPage"));
const ArrowRevealButtonPage = lazy(() => import("./pages/ArrowRevealButtonPage"));
const DockButtonPage = lazy(() => import("./pages/DockButtonPage"));
const CircleMorphButtonPage = lazy(() => import("./pages/CircleMorphButtonPage"));
const LiquidDomeButtonPage = lazy(() => import("./pages/LiquidDomeButtonPage"));
const CircleFloodButtonPage = lazy(() => import("./pages/CircleFloodButtonPage"));
const LiquidRiseFooterPage = lazy(() => import("./pages/LiquidRiseFooterPage"));
const DotMatrixWaveFooterPage = lazy(() => import("./pages/DotMatrixWaveFooterPage"));
const LiquidGlassTestimonialsPage = lazy(() => import("./pages/LiquidGlassTestimonialsPage"));
const LiquidToolkitScrollerPage = lazy(() => import("./pages/LiquidToolkitScrollerPage"));
const ZigzagFlipCardsPage = lazy(() => import("./pages/ZigzagFlipCardsPage"));
const AlternatingStackRevealPage = lazy(() => import("./pages/AlternatingStackRevealPage"));
const ScrollTimelineStepsPage = lazy(() => import("./pages/ScrollTimelineStepsPage"));
const WindingScrollPathPage = lazy(() => import("./pages/WindingScrollPathPage"));
const ElasticStepListPage = lazy(() => import("./pages/ElasticStepListPage"));
const CurveTraceStepsPage = lazy(() => import("./pages/CurveTraceStepsPage"));
const StackedSectionDeckPage = lazy(() => import("./pages/StackedSectionDeckPage"));
const KineticLetterScrollPage = lazy(() => import("./pages/KineticLetterScrollPage"));
const KineticLetterPopPage = lazy(() => import("./pages/KineticLetterPopPage"));
const LiquidProcessCardsPage = lazy(() => import("./pages/LiquidProcessCardsPage"));
const ClipsoMorphPreloaderPage = lazy(() => import("./pages/ClipsoMorphPreloaderPage"));
const ElasticCurtainPreloaderPage = lazy(() => import("./pages/ElasticCurtainPreloaderPage"));
const ArcWavePreloaderPage = lazy(() => import("./pages/ArcWavePreloaderPage"));
const ScrollMorphFaqPage = lazy(() => import("./pages/ScrollMorphFaqPage"));
const LiquidWaveTransitionPage = lazy(() => import("./pages/LiquidWaveTransitionPage"));
const DarkObsidianWaveTransitionPage = lazy(() => import("./pages/DarkObsidianWaveTransitionPage"));
const SlantedChapterRevealPage = lazy(() => import("./pages/SlantedChapterRevealPage"));
const CenterBubbleBloomPage = lazy(() => import("./pages/CenterBubbleBloomPage"));
const ScribbleWipeTransitionPage = lazy(() => import("./pages/ScribbleWipeTransitionPage"));
const RibbonScribbleTransitionPage = lazy(() => import("./pages/RibbonScribbleTransitionPage"));
const ProComponentsPage = lazy(() => import("./pages/ProComponentsPage"));

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

class RouteErrorBoundary extends Component<
  { children: ReactNode; resetKey?: string },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      message: error?.message || "Failed to load component view.",
    };
  }

  componentDidUpdate(prevProps: { resetKey?: string }) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, message: "" });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex-1 min-h-[60vh] flex flex-col items-center justify-center px-6 text-center gap-4">
          <div className="space-y-1.5 max-w-md">
            <p className="text-sm font-semibold text-foreground">Component module needs a refresh</p>
            <p className="text-xs text-muted-foreground">{this.state.message}</p>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity"
          >
            Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const SidebarLayout = () => {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen w-full bg-background">
      <ComponentSidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <MobileNavBar />
        <RouteErrorBoundary resetKey={pathname}>
          <Suspense fallback={<div className="flex-1 min-h-[60vh] flex items-center justify-center text-sm text-muted-foreground">Loading component...</div>}>
            <Outlet />
          </Suspense>
        </RouteErrorBoundary>
      </div>
    </div>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<SidebarLayout />}>
            <Route path="/text-animations/decrypted-text" element={<DecryptedTextPage />} />
            <Route path="/text-animations/blur-text" element={<BlurTextPage />} />
            <Route path="/text-animations/blur-text-2" element={<BlurText2Page />} />
            <Route path="/text-animations/circular-text" element={<CircularTextPage />} />
            <Route path="/text-animations/circular-text-2" element={<CircularText2Page />} />
            <Route path="/text-animations/shiny-text" element={<ShinyTextPage />} />
            <Route path="/text-animations/curved-loop" element={<CurvedLoopPage />} />
            <Route path="/text-animations/curved-loop-2" element={<CurvedLoop2Page />} />
            <Route path="/text-animations/fuzzy-text" element={<FuzzyTextPage />} />
            <Route path="/text-animations/scroll-text" element={<ScrollTextPage />} />
            <Route path="/text-animations/gradient-text" element={<GradientTextPage />} />
            <Route path="/text-animations/counting-number" element={<CountingNumberPage />} />
            <Route path="/text-animations/morphing-text-2" element={<MorphingText2Page />} />
            <Route path="/text-animations/scroll-text-2" element={<ScrollText2Page />} />
            <Route path="/text-animations/rotating-text" element={<RotatingTextPage />} />
            <Route path="/text-animations/rotating-text-2" element={<RotatingText2Page />} />
            <Route path="/text-animations/rolling-text" element={<RollingTextPage />} />
            <Route path="/text-animations/highlight-text" element={<HighlightTextPage />} />
            <Route path="/text-animations/dual-wipe-text" element={<DualWipeTextPage />} />
            <Route path="/text-animations/highlight-text-draw" element={<HighlightTextDrawPage />} />
            <Route path="/text-animations/underline-draw" element={<UnderlineDrawPage />} />
            <Route path="/text-animations/circle-draw" element={<CircleDrawPage />} />
            <Route path="/text-animations/video-text" element={<VideoTextPage />} />
            <Route path="/text-animations/video-text-2" element={<VideoText2Page />} />
            <Route path="/text-animations/typing-text" element={<TypingTextPage />} />
            <Route path="/text-animations/typing-text-2" element={<TypingText2Page />} />
            <Route path="/text-animations/sparkles-text" element={<SparklesTextPage />} />
            <Route path="/text-animations/sparkles-text-2" element={<SparklesText2Page />} />
            <Route path="/text-animations/sparkles-text-3" element={<SparklesText3Page />} />
            <Route path="/backgrounds/ripple-effect" element={<RippleEffectPage />} />
            <Route path="/backgrounds/ripple-effect-2" element={<RippleEffect2Page />} />
            <Route path="/backgrounds/aurora-background" element={<AuroraBackgroundPage />} />
            <Route path="/backgrounds/particles-float" element={<ParticlesFloatPage />} />
            <Route path="/backgrounds/venom-lines" element={<VenomLinesPage />} />
            <Route path="/backgrounds/liquid-venom" element={<LiquidVenomPage />} />
            <Route path="/backgrounds/aurora-flow" element={<AuroraFlowPage />} />
            <Route path="/cards/glare-card" element={<GlareCardPage />} />
            <Route path="/cards/flash-sweep-card" element={<FlashSweepCardPage />} />
            <Route path="/cards/tooltip-card" element={<TooltipCardPage />} />
            <Route path="/cards/card-stack" element={<CardStackPage />} />
            <Route path="/preloaders/split-curtain-reveal" element={<Preloader1Page />} />
            <Route path="/preloaders/preloader-1" element={<Navigate to="/preloaders/split-curtain-reveal" replace />} />
            <Route path="/preloaders/preloader-2" element={<Preloader2Page />} />
            <Route path="/preloaders/preloader-3" element={<Preloader3Page />} />
            <Route path="/preloaders/preloader-4" element={<Preloader4Page />} />
            <Route path="/preloaders/preloader-5" element={<Preloader5Page />} />
            <Route path="/preloaders/preloader-6" element={<Preloader6Page />} />
            <Route path="/preloaders/preloader-7" element={<Preloader7Page />} />
            <Route path="/preloaders/preloader-8" element={<Preloader8Page />} />
            <Route path="/preloaders/split-portal-reveal" element={<ClipsoMorphPreloaderPage />} />
            <Route path="/preloaders/elastic-curtain-preloader" element={<ElasticCurtainPreloaderPage />} />
            <Route path="/preloaders/arc-wave-preloader" element={<ArcWavePreloaderPage />} />
            <Route path="/preloaders/clipso-morph" element={<Navigate to="/preloaders/split-portal-reveal" replace />} />
            <Route path="/loaders/loader-1" element={<Loader1Page />} />
            <Route path="/loaders/loader-2" element={<Loader2Page />} />
            <Route path="/loaders/loader-3" element={<Loader3Page />} />
            <Route path="/loaders/loader-3d" element={<Loader3DPage />} />
            <Route path="/loaders/loader-4" element={<Loader4Page />} />
            <Route path="/loaders/loader-5" element={<Loader5Page />} />
            <Route path="/buttons/breathing-glow" element={<BreathingGlowButtonPage />} />
            <Route path="/buttons/laser-trace" element={<LaserTraceButtonPage />} />
            <Route path="/buttons/magnetic-fill" element={<MagneticFillButtonPage />} />
            <Route path="/buttons/rainbow-orbit" element={<RainbowOrbitButtonPage />} />
            <Route path="/buttons/neon-flicker" element={<NeonFlickerButtonPage />} />
            <Route path="/buttons/particle-burst" element={<ParticleBurstButtonPage />} />
            <Route path="/buttons/shockwave-ripple" element={<ShockwaveRippleButtonPage />} />
            <Route path="/buttons/typewriter-border" element={<TypewriterBorderButtonPage />} />
            <Route path="/buttons/text-flip" element={<TextFlipButtonPage />} />
            <Route path="/buttons/ripple-flip" element={<RippleFlipButtonPage />} />
            <Route path="/buttons/magnetic-button" element={<MagneticButtonPage />} />
            <Route path="/buttons/particle-burst-2" element={<ParticleBurstButton2Page />} />
            <Route path="/buttons/flip-button" element={<FlipButtonPage />} />
            <Route path="/buttons/neon-wave" element={<NeonWaveButtonPage />} />
            <Route path="/buttons/ripple-wave" element={<RippleWaveButtonPage />} />
            <Route path="/buttons/slice-reveal" element={<SliceRevealButtonPage />} />
            <Route path="/buttons/bounce-pop" element={<BouncePopButtonPage />} />
            <Route path="/buttons/orbital-spinner" element={<OrbitalSpinnerButtonPage />} />
            <Route path="/buttons/liquid-arrow" element={<LiquidArrowButtonPage />} />
            <Route path="/buttons/bouncy-button" element={<BouncyButtonPage />} />
            <Route path="/buttons/arrow-shift" element={<ArrowShiftButtonPage />} />
            <Route path="/buttons/arrow-reveal" element={<ArrowRevealButtonPage />} />
            <Route path="/buttons/dock-button" element={<DockButtonPage />} />
            <Route path="/buttons/circle-morph" element={<CircleMorphButtonPage />} />
            <Route path="/buttons/liquid-dome" element={<LiquidDomeButtonPage />} />
            <Route path="/buttons/circle-flood" element={<CircleFloodButtonPage />} />
            <Route path="/interactive/motion-trail-image" element={<MotionTrailImagePage />} />
            <Route path="/interactive/hover-reveal-list" element={<HoverRevealListPage />} />
            <Route path="/interactive/scroll-snap-list" element={<ScrollSnapListPage />} />
            <Route path="/interactive/tilt-hover-card" element={<TiltHoverCardPage />} />
            <Route path="/interactive/image-follow-card" element={<ImageFollowCardPage />} />
            <Route path="/interactive/circular-progress" element={<AnimatedCircularProgressPage />} />
            <Route path="/interactive/spotlight-card" element={<SpotlightCardPage />} />
            <Route path="/interactive/magnetic-bento" element={<MagneticBentoPage />} />
            <Route path="/interactive/liquid-reveal" element={<LiquidRevealPage />} />
            <Route path="/interactive/marquee-3d" element={<Marquee3DPage />} />
            <Route path="/interactive/cursor-attractor-field" element={<CursorAttractorFieldPage />} />
            <Route path="/interactive/kinetic-portrait-dock" element={<KineticPortraitDockPage />} />
            <Route path="/interactive/swipe-peek-deck" element={<SwipePeekDeckPage />} />
            <Route path="/interactive/clip-path-scroll-reveal" element={<ClipPathScrollRevealPage />} />
            <Route path="/interactive/stacked-clip-reveal" element={<StackedClipRevealPage />} />
            <Route path="/interactive/curved-card-wheel" element={<CurvedCardWheelPage />} />
            <Route path="/interactive/focus-blur-carousel" element={<FocusBlurCarouselPage />} />
            <Route path="/interactive/audience-deck-showcase" element={<Navigate to="/sections/audience-deck-showcase" replace />} />
            <Route path="/sections/audience-deck-showcase" element={<AudienceDeckShowcasePage />} />
            <Route path="/sections/liquid-rise-footer" element={<LiquidRiseFooterPage />} />
            <Route path="/sections/dot-matrix-wave-footer" element={<DotMatrixWaveFooterPage />} />
            <Route path="/sections/liquid-glass-testimonials" element={<LiquidGlassTestimonialsPage />} />
            <Route path="/sections/liquid-toolkit-scroller" element={<LiquidToolkitScrollerPage />} />
            <Route path="/sections/zigzag-flip-cards" element={<ZigzagFlipCardsPage />} />
            <Route path="/sections/alternating-stack-reveal" element={<AlternatingStackRevealPage />} />
            <Route path="/sections/scroll-timeline-steps" element={<ScrollTimelineStepsPage />} />
            <Route path="/sections/winding-scroll-path" element={<WindingScrollPathPage />} />
            <Route path="/sections/elastic-step-list" element={<ElasticStepListPage />} />
            <Route path="/sections/curve-trace-steps" element={<CurveTraceStepsPage />} />
            <Route path="/sections/stacked-section-deck" element={<StackedSectionDeckPage />} />
            <Route path="/sections/kinetic-letter-scroll" element={<KineticLetterScrollPage />} />
            <Route path="/sections/kinetic-letter-pop" element={<KineticLetterPopPage />} />
            <Route path="/sections/liquid-process-cards" element={<LiquidProcessCardsPage />} />
            <Route path="/sections/scroll-morph-faq" element={<Navigate to="/section-transitions/scroll-morph-faq" replace />} />
            <Route path="/section-transitions/scroll-morph-faq" element={<ScrollMorphFaqPage />} />
            <Route path="/section-transitions/liquid-bubble-bloom" element={<LiquidWaveTransitionPage />} />
            <Route path="/section-transitions/liquid-wave" element={<Navigate to="/section-transitions/liquid-bubble-bloom" replace />} />
            <Route path="/section-transitions/dark-obsidian-wave" element={<DarkObsidianWaveTransitionPage />} />
            <Route path="/section-transitions/slanted-chapter-reveal" element={<SlantedChapterRevealPage />} />
            <Route path="/section-transitions/center-bubble-bloom" element={<CenterBubbleBloomPage />} />
            <Route path="/section-transitions/scribble-wipe-transition" element={<ScribbleWipeTransitionPage />} />
            <Route path="/section-transitions/ribbon-scribble-transition" element={<RibbonScribbleTransitionPage />} />
            <Route path="/sections/elastic-footer" element={<Navigate to="/sections/liquid-rise-footer" replace />} />
            <Route path="/navigations/mega-menu-navbar" element={<MegaMenuNavbarPage />} />
            <Route path="/navigations/morphing-navigation" element={<MorphingNavigationPage />} />
            <Route path="/navigations/top-morphing-navigation" element={<TopMorphingNavigationPage />} />
            <Route path="/navigations/bottom-morphing-navigation" element={<BottomMorphingNavigationPage />} />
            <Route path="/navigations/diagonal-full-screen" element={<DiagonalFullScreenNavigationPage />} />
            <Route path="/navigations/push-down-drawer" element={<PushDownDrawerNavigationPage />} />
            <Route path="/navigations/page-drop-navigation" element={<PageDropNavigationPage />} />
            <Route path="/navigations/minimal-top-morph" element={<MinimalTopMorphNavigationPage />} />
            <Route path="/navigations/elastic-morph-navbar" element={<ElasticMorphNavbarPage />} />
            <Route path="/navigations/detached-studio-navbar" element={<DetachedStudioNavbarPage />} />
            <Route path="/navigations/liquid-metaball-nav" element={<LiquidMetaballNavPage />} />
            <Route path="/pro" element={<ProComponentsPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
