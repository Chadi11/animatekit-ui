import { useState, useEffect } from "react";
import ClipsoMorphPreloader, {
  DEFAULT_CLIPSO_STAGES,
} from "@/components/animations/ClipsoMorphPreloader";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
import {
  MINIMAL_TOP_MORPH_COMPANION_CODE,
  CIRCLE_FLOOD_BUTTON_COMPANION_CODE,
} from "@/data/companionCodeSnippets";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw, Play } from "lucide-react";

const generateSplitPortalCode = (params: {
  brandName: string;
  heroTitle: string;
  heroDescription: string;
  ctaLabel: string;
  canvasBg: string;
  inkColor: string;
  stepDurationMs: number;
}) => `import { useState, useEffect, useRef } from "react";
import MinimalTopMorphNavigation from "@/components/animations/MinimalTopMorphNavigation";
import CircleFloodButton from "@/components/animations/CircleFloodButton";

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
  onComplete?: () => void;
  className?: string;
}

const DEFAULT_STAGES: SplitPortalStageItem[] = [
  { label: "AI Video", image: "/images/stage-ai-video.jpg" },
  { label: "Demo SaaS", image: "/images/stage-demo-saas.jpg" },
  { label: "AI Images", image: "/images/stage-ai-images.jpg" },
  { label: "Motion", image: "/images/stage-motion-hero.jpg" },
];

export const SplitPortalReveal = ({
  brandName = ${JSON.stringify(params.brandName)},
  stages = DEFAULT_STAGES,
  heroTitle = ${JSON.stringify(params.heroTitle)},
  heroDescription = ${JSON.stringify(params.heroDescription)},
  ctaLabel = ${JSON.stringify(params.ctaLabel)},
  canvasBg = ${JSON.stringify(params.canvasBg)},
  inkColor = ${JSON.stringify(params.inkColor)},
  stepDurationMs = ${params.stepDurationMs},
  contained = false,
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
  }, []);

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

    if (stages.length > 1) timers.push(window.setTimeout(() => setStageIndex(1), step));
    if (stages.length > 2) timers.push(window.setTimeout(() => setStageIndex(2), step * 2));
    timers.push(window.setTimeout(() => setStageIndex(Math.max(0, stages.length - 1)), step * 3));
    timers.push(window.setTimeout(() => setExpandedAll(true), step * 3 + 220));
    timers.push(window.setTimeout(() => setHeroRevealStep(1), step * 3 + 760));
    timers.push(window.setTimeout(() => setHeroRevealStep(2), step * 3 + 980));
    timers.push(window.setTimeout(() => { setHeroRevealStep(3); onComplete?.(); }, step * 3 + 1200));

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [stages.length, stepDurationMs, reducedMotion, onComplete]);

  const isMobile = containerWidth < 740;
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

  const desktopSideOffset =
    stageIndex === 0 ? "13.5%" : stageIndex === 1 ? "25.5%" : stageIndex === 2 ? "33%" : "38%";
  const activeStage = stages[stageIndex] ?? stages[0];

  return (
    <div
      ref={rootRef}
      style={{ backgroundColor: canvasBg, fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={\`\${contained ? "relative w-full min-h-[600px] sm:min-h-[640px] rounded-2xl" : "fixed inset-0 z-[90]"} overflow-hidden select-none flex flex-col justify-between \${className}\`}
    >
      <div
        aria-hidden="true"
        style={{
          clipPath: getPortalClipPath(),
          transition: reducedMotion ? "none" : "clip-path 860ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="absolute inset-0 z-10 overflow-hidden bg-[#1D1B1A]"
      >
        {stages.map((item, idx) => (
          <img
            key={item.label}
            src={item.image}
            alt={item.label}
            referrerPolicy="no-referrer"
            style={{
              opacity: idx === stageIndex ? 1 : 0,
              transform: idx === stageIndex ? "scale(1.01)" : "scale(1.07)",
              transition: reducedMotion ? "none" : "opacity 620ms cubic-bezier(0.22, 1, 0.36, 1), transform 1100ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ))}
        <div style={{ opacity: expandedAll ? 1 : 0, transition: "opacity 640ms ease 180ms" }} className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/45" />
      </div>

      <div style={{ opacity: expandedAll ? 0 : 1, transition: "opacity 360ms ease" }} className="pointer-events-none absolute inset-0 z-20">
        {isMobile ? (
          <div className="h-full w-full flex flex-col items-center justify-between py-12 px-5">
            <div style={{ color: inkColor }} className="mt-6 text-[34px] font-semibold tracking-[-0.035em]">{brandName}</div>
            <div className="mb-6">
              <span style={{ backgroundColor: inkColor, color: canvasBg }} className="inline-flex px-5 py-2.5 rounded-full text-[15px] font-medium">
                {activeStage?.label}
              </span>
            </div>
          </div>
        ) : (
          <div className="relative h-full w-full">
            <div style={{ right: \`calc(50% + \${desktopSideOffset})\`, top: "50%", transform: "translate3d(0,-50%,0)", color: inkColor, transition: "right 820ms cubic-bezier(0.22,1,0.36,1)" }} className="absolute text-right">
              <span className="text-[36px] lg:text-[46px] font-semibold tracking-[-0.035em] whitespace-nowrap">{brandName}</span>
            </div>
            <div style={{ left: \`calc(50% + \${desktopSideOffset})\`, top: "50%", transform: "translate3d(0,-50%,0)", transition: "left 820ms cubic-bezier(0.22,1,0.36,1)" }} className="absolute">
              <span style={{ backgroundColor: inkColor, color: canvasBg }} className="inline-flex px-6 py-2.5 rounded-full text-[18px] lg:text-[21px] font-medium whitespace-nowrap">
                {activeStage?.label}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className={\`relative z-30 flex-1 flex flex-col justify-between \${heroRevealStep >= 1 ? "pointer-events-auto" : "pointer-events-none"}\`}>
        <div style={{ opacity: heroRevealStep >= 1 ? 1 : 0, transform: heroRevealStep >= 1 ? "translate3d(0,0,0)" : "translate3d(0,-18px,0)", transition: "opacity 520ms ease, transform 620ms cubic-bezier(0.22,1,0.36,1)" }}>
          <MinimalTopMorphNavigation brandName={brandName} includeHero={false} transparentBg defaultTheme="dark" headerCtaLabel="Book Demo" forceMobile={isMobile} />
        </div>

        <div className={\`px-5 sm:px-9 pb-7 sm:pb-10 pt-8 flex \${isMobile ? "flex-col items-start gap-5" : "items-end justify-between gap-8"}\`}>
          <div style={{ opacity: heroRevealStep >= 2 ? 1 : 0, transform: heroRevealStep >= 2 ? "translate3d(0,0,0)" : "translate3d(0,22px,0)", transition: "opacity 560ms ease, transform 680ms cubic-bezier(0.22,1,0.36,1)" }} className="max-w-xl">
            <h1 className={\`\${isMobile ? "text-[30px]" : "text-[40px] lg:text-[52px]"} font-semibold text-white tracking-[-0.03em] leading-[1.04]\`}>{heroTitle}</h1>
            <p className="mt-3 text-[13.5px] sm:text-[15.5px] leading-[1.55] text-white/80 max-w-md">{heroDescription}</p>
          </div>
          <div style={{ opacity: heroRevealStep >= 3 ? 1 : 0, transform: heroRevealStep >= 3 ? "translate3d(0,0,0)" : "translate3d(0,18px,0)", transition: "opacity 500ms ease, transform 620ms cubic-bezier(0.22,1,0.36,1)" }} className="shrink-0">
            <CircleFloodButton label={ctaLabel} buttonColor="#0A0A0A" floodColor="#FF4D00" textColor="#FFFFFF" size={isMobile ? "md" : "lg"} durationMs={900} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SplitPortalReveal;`;

const propsData = [
  { name: "brandName", type: "string", default: '"Clipso"', description: "Sample SaaS wordmark anchored left (or top on mobile) during the split morph" },
  { name: "stages", type: "SplitPortalStageItem[]", default: "AI Video → Motion", description: "4 sequential labels and full-resolution photography portals" },
  { name: "heroTitle", type: "string", default: '"Cinema-grade motion..."', description: "Hero display title revealed after Stage 4 fills all corners" },
  { name: "heroDescription", type: "string", default: '"Turn rough scripts..."', description: "Concise supporting hero value proposition below the headline" },
  { name: "ctaLabel", type: "string", default: '"Start Creating"', description: "Label rendered inside the Circle Flood Button hero CTA" },
  { name: "canvasBg", type: "string", default: '"#F3F1ED"', description: "Warm alabaster stone backdrop before full-bleed hero reveal" },
  { name: "inkColor", type: "string", default: '"#38190B"', description: "Espresso ink color for left wordmark and filled pill badge" },
  { name: "stepDurationMs", type: "number", default: "950", description: "Dwell duration per stage before morphing wider across the screen" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "lucide-react for icons inside the Minimal Top Morph companion header; zero external motion runtimes.",
  tailwind: "Works cleanly with Tailwind CSS v3.4+ and v4 utilities including CSS clip-path insets and backdrop blur.",
  fontsAndAliases: "Load Plus Jakarta Sans (Google Fonts). Save companion files under @/components/animations/ and update DEFAULT_STAGES image paths or external HTTPS URLs.",
  frameworks: "Built for React 18/19 + TypeScript. The timed inset-portal sequence and staggered hero reveal translate cleanly to Vue 3 or CSS keyframes.",
};

const OVERVIEW_FAQS = [
  {
    question: "Can I customize this without editing code?",
    answer:
      "Yes. Open the Customize tab below to edit Brand Wordmark, CTA Label, Hero Headline, Hero Description, Stage Pacing (ms), Canvas background color, and Brand / Pill Ink color live. Note on images: default stages use bundled studio assets—any external HTTPS stage image URLs remain in exported code, while locally hosted images belong inside public/images.",
  },
  {
    question: "Do I need extra dependencies or specific framework versions?",
    answer:
      "Save SplitPortalReveal alongside the two bundled companion files below (MinimalTopMorphNavigation and CircleFloodButton). Only React 18+, Tailwind CSS, and lucide-react are needed.",
  },
  {
    question: "Is Split Portal Reveal free?",
    answer:
      "No — Split Portal Reveal is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
  {
    question: "How does it adapt on mobile and reduced motion?",
    answer:
      "Below 740px (or when forceMobile is active), the brand wordmark locks cleanly above the expanding center portal while the active pill badge aligns beneath it. Reduced motion skips straight to the settled Motion hero so headline, navbar, and CTA are immediately accessible.",
  },
];

const ClipsoMorphPreloaderPage = () => {
  const [brandName, setBrandName] = useState("Clipso");
  const [heroTitle, setHeroTitle] = useState("Cinema-grade motion, shipped in minutes.");
  const [heroDescription, setHeroDescription] = useState(
    "Turn rough scripts, live SaaS screens, and studio stills into fluid launch films without complex keyframes."
  );
  const [ctaLabel, setCtaLabel] = useState("Start Creating");
  const [canvasBg, setCanvasBg] = useState("#F3F1ED");
  const [inkColor, setInkColor] = useState("#38190B");
  const [stepDurationMs, setStepDurationMs] = useState(950);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Split Portal Reveal — 4-Stage Split Morph to Full Hero | AnimateKit";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  const resetDefaults = () => {
    setBrandName("Clipso");
    setHeroTitle("Cinema-grade motion, shipped in minutes.");
    setHeroDescription(
      "Turn rough scripts, live SaaS screens, and studio stills into fluid launch films without complex keyframes."
    );
    setCtaLabel("Start Creating");
    setCanvasBg("#F3F1ED");
    setInkColor("#38190B");
    setStepDurationMs(950);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Preloaders</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Split Portal Reveal</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          4-stage editorial SaaS reveal pairing a split brand wordmark and #38190B pill labels (AI Video → Demo SaaS → AI Images → Motion) around an expanding photo portal that blooms edge-to-edge into Minimal Top Morph and Circle Flood Button.
        </p>
      </div>

      {/* Toolbar */}
      <div className="px-4 sm:px-6 md:px-8 pb-4 flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup
          type="single"
          value={view}
          onValueChange={(v) => v && setView(v as "preview" | "code")}
          className="bg-secondary rounded-lg p-1 w-fit"
        >
          <ToggleGroupItem
            value="preview"
            className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5"
          >
            <Eye className="h-3.5 w-3.5" /> Preview
          </ToggleGroupItem>
          <ToggleGroupItem
            value="code"
            className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5"
          >
            <Code className="h-3.5 w-3.5" /> Code
          </ToggleGroupItem>
        </ToggleGroup>

        {view === "preview" && (
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setKey((k) => k + 1)}
              className="h-8 text-xs gap-1.5"
            >
              <Play className="h-3.5 w-3.5" /> Replay Reveal
            </Button>

            <ToggleGroup
              type="single"
              value={viewportMode}
              onValueChange={(v) => v && setViewportMode(v as "desktop" | "mobile")}
              className="bg-secondary rounded-lg p-1"
            >
              <ToggleGroupItem
                value="desktop"
                aria-label="Desktop viewport"
                className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3 py-1.5 text-xs rounded-md gap-1.5"
              >
                <Monitor className="h-3.5 w-3.5" /> Desktop
              </ToggleGroupItem>
              <ToggleGroupItem
                value="mobile"
                aria-label="Mobile viewport"
                className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3 py-1.5 text-xs rounded-md gap-1.5"
              >
                <Smartphone className="h-3.5 w-3.5" /> Mobile
              </ToggleGroupItem>
            </ToggleGroup>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFullscreen(true)}
              className="h-8 text-xs gap-1.5"
            >
              <Maximize2 className="h-3.5 w-3.5" /> Full Screen
            </Button>
          </div>
        )}
      </div>

      {/* Preview / Code */}
      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame onReload={() => setKey((k) => k + 1)}>
            {viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden">
                <ClipsoMorphPreloader
                  key={`${key}-mobile`}
                  brandName={brandName}
                  stages={DEFAULT_CLIPSO_STAGES}
                  heroTitle={heroTitle}
                  heroDescription={heroDescription}
                  ctaLabel={ctaLabel}
                  canvasBg={canvasBg}
                  inkColor={inkColor}
                  stepDurationMs={stepDurationMs}
                  contained
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <ClipsoMorphPreloader
                key={`${key}-desktop`}
                brandName={brandName}
                stages={DEFAULT_CLIPSO_STAGES}
                heroTitle={heroTitle}
                heroDescription={heroDescription}
                ctaLabel={ctaLabel}
                canvasBg={canvasBg}
                inkColor={inkColor}
                stepDurationMs={stepDurationMs}
                contained
              />
            )}
          </PreviewFrame>
        ) : (
          <div className="space-y-6">
            <CodeBlock
              code={generateSplitPortalCode({
                brandName,
                heroTitle,
                heroDescription,
                ctaLabel,
                canvasBg,
                inkColor,
                stepDurationMs,
              })}
              language="tsx"
            />

            <div className="space-y-4 pt-2">
              <div className="space-y-1">
                <p className="text-[10px] font-mono uppercase tracking-widest text-primary">
                  Companion Sub-Components (Required for Revealed Hero)
                </p>
                <p className="text-xs text-[#B5B5BD] max-w-2xl leading-relaxed">
                  Save these two companion components at the imported paths above so the revealed Minimal Top Morph navbar and Circle Flood CTA compile immediately.
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-mono text-zinc-300">src/components/animations/MinimalTopMorphNavigation.tsx</p>
                <CodeBlock code={MINIMAL_TOP_MORPH_COMPANION_CODE} language="tsx" />
              </div>
              <div className="space-y-2">
                <p className="text-xs font-mono text-zinc-300">src/components/animations/CircleFloodButton.tsx</p>
                <CodeBlock code={CIRCLE_FLOOD_BUTTON_COMPANION_CODE} language="tsx" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Overview / Customize Switcher */}
      <div className="px-4 sm:px-6 md:px-8 pb-6 flex justify-center">
        <div
          role="tablist"
          aria-label="Component documentation and customization"
          className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-lg shadow-black/20"
        >
          <button
            type="button"
            role="tab"
            aria-selected={lowerTab === "overview"}
            onClick={() => setLowerTab("overview")}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              lowerTab === "overview"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lowerTab === "customize"}
            onClick={() => setLowerTab("customize")}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              lowerTab === "customize"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
            }`}
          >
            Customize
          </button>
        </div>
      </div>

      {lowerTab === "overview" ? (
        <ProOverviewSection
          kicker="4-Stage Progressive Reveal"
          title="Split Portal Reveal — Expanding Showcase to Full Hero"
          description="Designed for high-craft SaaS launches, Split Portal Reveal opens with a centered photo portal flanked by a split brand wordmark and #38190B pill labels, widens horizontally through Demo SaaS and AI Images, and blooms across all four corners into Minimal Top Morph and Circle Flood Button."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                Customize Split Portal Reveal
              </h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Brand Wordmark</Label>
                <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} maxLength={24} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">CTA Label</Label>
                <Input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} maxLength={28} className="h-8 text-xs" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Hero Headline</Label>
                <Input value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} maxLength={80} className="h-8 text-xs" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Hero Description</Label>
                <Input value={heroDescription} onChange={(e) => setHeroDescription(e.target.value)} maxLength={160} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Stage Pacing <span className="text-primary ml-1 tabular-nums">{stepDurationMs}ms</span>
                </Label>
                <Slider value={[stepDurationMs]} onValueChange={([v]) => { setStepDurationMs(v); setKey((k) => k + 1); }} min={550} max={1600} step={50} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Canvas</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={canvasBg} onChange={(e) => setCanvasBg(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={canvasBg} onChange={(e) => setCanvasBg(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Brand / Pill Ink</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={inkColor} onChange={(e) => setInkColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={inkColor} onChange={(e) => setInkColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="px-4 sm:px-6 md:px-8 pb-12">
        <PropsTable props={propsData} />
      </div>

      {/* Full Screen Overlay */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Split Portal Reveal full screen preview"
          className="fixed inset-0 z-50 bg-neutral-950 flex items-center justify-center p-0 sm:p-4"
        >
          <div className="fixed top-4 right-4 z-[60] flex items-center gap-2">
            <button
              type="button"
              onClick={() => setKey((k) => k + 1)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg"
            >
              <Play className="h-3.5 w-3.5" /> Replay
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg"
            >
              <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
            </button>
          </div>

          {viewportMode === "mobile" ? (
            <div className="w-full max-w-[390px] h-[min(780px,calc(100vh-32px))] rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden">
              <ClipsoMorphPreloader
                key={`${key}-fs-mobile`}
                brandName={brandName}
                stages={DEFAULT_CLIPSO_STAGES}
                heroTitle={heroTitle}
                heroDescription={heroDescription}
                ctaLabel={ctaLabel}
                canvasBg={canvasBg}
                inkColor={inkColor}
                stepDurationMs={stepDurationMs}
                contained
                forceMobile
                className="h-full min-h-0 rounded-none"
              />
            </div>
          ) : (
            <div className="w-full h-full overflow-hidden sm:rounded-2xl">
              <ClipsoMorphPreloader
                key={`${key}-fs-desktop`}
                brandName={brandName}
                stages={DEFAULT_CLIPSO_STAGES}
                heroTitle={heroTitle}
                heroDescription={heroDescription}
                ctaLabel={ctaLabel}
                canvasBg={canvasBg}
                inkColor={inkColor}
                stepDurationMs={stepDurationMs}
                contained
                className="h-full min-h-0"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ClipsoMorphPreloaderPage;
