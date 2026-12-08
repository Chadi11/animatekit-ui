import { useState, useEffect } from "react";
import ScrollMorphFaq, {
  DEFAULT_SCROLL_MORPH_STAGES,
  DEFAULT_SCROLL_MORPH_FAQS,
  ScrollMorphFaqItem,
} from "@/components/animations/ScrollMorphFaq";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw } from "lucide-react";

const generateScrollMorphFaqCode = (params: {
  brandName: string;
  faqHeading: string;
  faqSubheading: string;
  canvasBg: string;
  inkColor: string;
  runwayVh: number;
  faqs: ScrollMorphFaqItem[];
}) => `import { useState, useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";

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
  className?: string;
}

const DEFAULT_STAGES: ScrollMorphStage[] = [
  { label: "AI Video", image: "/images/stage-ai-video.jpg" },
  { label: "Demo SaaS", image: "/images/stage-demo-saas.jpg" },
  { label: "AI Images", image: "/images/stage-ai-images.jpg" },
  { label: "Motion", image: "/images/stage-motion-bg.jpg" },
];

const DEFAULT_FAQS: ScrollMorphFaqItem[] = ${JSON.stringify(params.faqs, null, 2)};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const ScrollMorphFaq = ({
  brandName = ${JSON.stringify(params.brandName)},
  stages = DEFAULT_STAGES,
  faqHeading = ${JSON.stringify(params.faqHeading)},
  faqSubheading = ${JSON.stringify(params.faqSubheading)},
  faqs = DEFAULT_FAQS,
  canvasBg = ${JSON.stringify(params.canvasBg)},
  inkColor = ${JSON.stringify(params.inkColor)},
  runwayVh = ${params.runwayVh},
  className = "",
}: ScrollMorphFaqProps) => {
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
    const measure = () => { if (sEl.clientWidth > 0) setStageWidth(sEl.clientWidth); };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(sEl);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const runwayEl = runwayRef.current;
    if (!runwayEl) return;
    let rafId = 0;

    const updateScroll = () => {
      const rEl = runwayRef.current;
      if (!rEl) return;
      const viewHeight = Math.max(240, window.innerHeight);
      const runwayRect = rEl.getBoundingClientRect();
      const maxTravel = Math.max(1, rEl.offsetHeight - viewHeight);
      setProgress(clamp01(-runwayRect.top / maxTravel));
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const isMobile = stageWidth < 760;
  const p = reducedMotion ? 1 : progress;
  const stageIdx = p < 0.18 ? 0 : p < 0.36 ? 1 : p < 0.54 ? 2 : Math.min(3, stages.length - 1);
  const activeStage = stages[stageIdx] ?? stages[0];

  let topPct = 0;
  let horizPct = 0;
  let radiusPx = 0;

  if (isMobile) {
    if (p < 0.22) { const t = clamp01(p / 0.22); topPct = lerp(34, 30, t); horizPct = lerp(22, 10, t); radiusPx = 14; }
    else if (p < 0.45) { const t = clamp01((p - 0.22) / 0.23); topPct = lerp(30, 21, t); horizPct = lerp(10, 7, t); radiusPx = lerp(14, 16, t); }
    else if (p < 0.72) { const t = clamp01((p - 0.45) / 0.27); topPct = lerp(21, 0, t); horizPct = lerp(7, 0, t); radiusPx = lerp(16, 0, t); }
  } else {
    if (p < 0.22) { const t = clamp01(p / 0.22); topPct = lerp(30, 24, t); horizPct = lerp(39, 21, t); radiusPx = lerp(14, 16, t); }
    else if (p < 0.45) { const t = clamp01((p - 0.22) / 0.23); topPct = lerp(24, 14, t); horizPct = lerp(21, 12, t); radiusPx = lerp(16, 18, t); }
    else if (p < 0.72) { const t = clamp01((p - 0.45) / 0.27); topPct = lerp(14, 0, t); horizPct = lerp(12, 0, t); radiusPx = lerp(18, 0, t); }
  }

  const portalClipPath = \`inset(\${topPct.toFixed(2)}% \${horizPct.toFixed(2)}% \${topPct.toFixed(2)}% \${horizPct.toFixed(2)}% round \${radiusPx.toFixed(1)}px)\`;
  const sideGapPct = 51.5 - horizPct;
  const splitOpacity = 1 - clamp01((p - 0.56) / 0.14);
  const scrimOpacity = clamp01((p - 0.58) / 0.18);
  const faqReveal = clamp01((p - 0.72) / 0.16);

  return (
    <section
      ref={runwayRef}
      style={{ height: \`\${runwayVh}vh\`, backgroundColor: canvasBg, fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={\`relative w-full select-none \${className}\`}
    >
      <div ref={stageRef} className="sticky top-0 w-full h-screen overflow-hidden flex items-center justify-center">
        <div aria-hidden="true" style={{ clipPath: portalClipPath }} className="absolute inset-0 z-10 overflow-hidden bg-[#1D1B1A]">
          {stages.map((item, idx) => (
            <img
              key={item.label}
              src={item.image}
              alt={item.label}
              referrerPolicy="no-referrer"
              style={{ opacity: idx === stageIdx ? 1 : 0, transition: reducedMotion ? "none" : "opacity 420ms ease" }}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ))}
          <div style={{ opacity: scrimOpacity }} className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/62 to-black/68" />
        </div>

        <div style={{ opacity: splitOpacity }} className="pointer-events-none absolute inset-0 z-20">
          {isMobile ? (
            <div className="h-full w-full flex flex-col items-center justify-between py-10 px-5">
              <div style={{ color: inkColor }} className="mt-4 text-[32px] font-semibold tracking-[-0.035em]">{brandName}</div>
              <span style={{ backgroundColor: inkColor, color: canvasBg }} className="mb-4 inline-flex px-5 py-2 rounded-full text-[14px] font-medium">{activeStage?.label}</span>
            </div>
          ) : (
            <div className="relative h-full w-full">
              <div style={{ right: \`calc(50% + \${sideGapPct.toFixed(2)}%)\`, top: "50%", transform: "translate3d(0,-50%,0)", color: inkColor }} className="absolute text-right">
                <span className="text-[36px] lg:text-[44px] font-semibold tracking-[-0.035em] whitespace-nowrap">{brandName}</span>
              </div>
              <div style={{ left: \`calc(50% + \${sideGapPct.toFixed(2)}%)\`, top: "50%", transform: "translate3d(0,-50%,0)" }} className="absolute">
                <span style={{ backgroundColor: inkColor, color: canvasBg }} className="inline-flex px-6 py-2.5 rounded-full text-[18px] lg:text-[20px] font-medium whitespace-nowrap">{activeStage?.label}</span>
              </div>
            </div>
          )}
        </div>

        <div
          style={{
            opacity: faqReveal,
            transform: \`translate3d(0, \${((1 - faqReveal) * 32).toFixed(1)}px, 0)\`,
            pointerEvents: faqReveal > 0.35 ? "auto" : "none",
          }}
          className="relative z-30 w-full max-w-[920px] mx-auto px-4 sm:px-8 py-6 max-h-full overflow-y-auto"
        >
          <div className="text-center mb-5 sm:mb-7">
            <h2 className={\`\${isMobile ? "text-[24px]" : "text-[34px] lg:text-[42px]"} font-semibold text-white tracking-[-0.03em]\`}>{faqHeading}</h2>
            <p className="mt-2 text-[12.5px] sm:text-[14.5px] text-white/75 max-w-lg mx-auto">{faqSubheading}</p>
          </div>
          <div className="space-y-2.5 sm:space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.question}
                  style={{
                    backgroundColor: isOpen ? "rgba(24,24,28,0.72)" : "rgba(18,18,22,0.54)",
                    backdropFilter: "blur(22px) saturate(135%)",
                    WebkitBackdropFilter: "blur(22px) saturate(135%)",
                  }}
                  className="rounded-2xl border border-white/[0.11] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-[14px] sm:text-[15px] font-medium text-white">{item.question}</span>
                    <ChevronDown className={\`w-4 h-4 text-white/70 shrink-0 transition-transform \${isOpen ? "rotate-180 text-white" : ""}\`} />
                  </button>
                  {isOpen && <div className="px-5 pb-4 text-[13px] text-white/78 leading-relaxed">{item.answer}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ScrollMorphFaq;`;

const propsData = [
  { name: "brandName", type: "string", default: '"Clipso"', description: "Left (or mobile top) brand wordmark displayed during the scroll split morph" },
  { name: "stages", type: "ScrollMorphStage[]", default: "AI Video → Motion", description: "4 sequential scroll-scrubbed labels and photo frames" },
  { name: "faqHeading", type: "string", default: '"Questions, answered clearly."', description: "Display title revealed over the expanded fourth background image" },
  { name: "faqSubheading", type: "string", default: '"Everything product teams ask..."', description: "Supporting subtitle above the frosted glass FAQ stack" },
  { name: "faqs", type: "ScrollMorphFaqItem[]", default: "4 interactive FAQs", description: "Interactive frosted glass accordion questions and answers" },
  { name: "canvasBg", type: "string", default: '"#F3F1ED"', description: "Warm stone pre-expansion backdrop color" },
  { name: "inkColor", type: "string", default: '"#38190B"', description: "Espresso ink color for left brand wordmark and morphing pill badge" },
  { name: "runwayVh", type: "number", default: "440", description: "Total sticky scroll distance driving morph expansion through FAQ reveal" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "lucide-react for the accordion chevron indicator; zero external animation or scroll libraries.",
  tailwind: "Works cleanly with Tailwind CSS v3.4+ and v4 utility classes including backdrop-blur glass surfaces.",
  fontsAndAliases: "Load Plus Jakarta Sans (Google Fonts) and point stage image URLs in DEFAULT_STAGES (or the stages prop) to your hosted or public/images assets.",
  frameworks: "Built for React 18/19 + TypeScript. Scroll-driven clip-path insets and glass accordions map cleanly to Vue 3 or standard DOM listeners.",
};

const OVERVIEW_FAQS = [
  {
    question: "Can I customize this without editing code?",
    answer:
      "Yes. Use the Customize tab below to edit Brand Wordmark, FAQ Heading, FAQ Subheading, Scroll Runway Depth (vh), Canvas background color, and Brand / Pill Ink color live. Note on images: default stage frames use bundled studio assets—when you swap in custom image URLs via props or code, external HTTPS URLs stay directly inside your copied TSX, whereas any locally imported file should be hosted or placed in public/images.",
  },
  {
    question: "Do I need extra dependencies or specific framework versions?",
    answer:
      "Only React 18+, Tailwind CSS, and lucide-react are needed. Scroll scrubbing, 4-stage photo transitions, and frosted dark glass accordions run purely on native browser compositing.",
  },
  {
    question: "Is Scroll Morph FAQ free?",
    answer:
      "No — Scroll Morph FAQ is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
  {
    question: "How does it differ from Split Portal Reveal?",
    answer:
      "While Split Portal Reveal runs automatically on load into a full hero, Scroll Morph FAQ binds the 4-stage portal expansion directly to sticky scroll progress in both directions before revealing frosted glass FAQ accordions.",
  },
];

const ScrollMorphFaqPage = () => {
  const [brandName, setBrandName] = useState("Clipso");
  const [faqHeading, setFaqHeading] = useState("Questions, answered clearly.");
  const [faqSubheading, setFaqSubheading] = useState(
    "Everything product teams ask before shipping."
  );
  const [canvasBg, setCanvasBg] = useState("#F3F1ED");
  const [inkColor, setInkColor] = useState("#38190B");
  const [runwayVh, setRunwayVh] = useState(440);
  const [faqs, setFaqs] = useState<ScrollMorphFaqItem[]>(DEFAULT_SCROLL_MORPH_FAQS);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Scroll Morph FAQ — Scroll Portal Expansion & Frosted Glass Accordion | AnimateKit";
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
    setFaqHeading("Questions, answered clearly.");
    setFaqSubheading("Everything product teams ask before shipping.");
    setCanvasBg("#F3F1ED");
    setInkColor("#38190B");
    setRunwayVh(440);
    setFaqs(DEFAULT_SCROLL_MORPH_FAQS);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Section Transitions</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Scroll Morph FAQ</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Scroll-driven sticky section pairing a 4-stage split-morph portal expansion with interactive frosted dark glass FAQ accordions over the full-bleed final backdrop.
        </p>
      </div>

      {/* Preview / Code + Viewport Switcher */}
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
          <div className="flex items-center gap-2">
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
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-white">
                <ScrollMorphFaq
                  key={`${key}-mobile`}
                  brandName={brandName}
                  stages={DEFAULT_SCROLL_MORPH_STAGES}
                  faqHeading={faqHeading}
                  faqSubheading={faqSubheading}
                  faqs={faqs}
                  canvasBg={canvasBg}
                  inkColor={inkColor}
                  runwayVh={runwayVh}
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <ScrollMorphFaq
                key={`${key}-desktop`}
                brandName={brandName}
                stages={DEFAULT_SCROLL_MORPH_STAGES}
                faqHeading={faqHeading}
                faqSubheading={faqSubheading}
                faqs={faqs}
                canvasBg={canvasBg}
                inkColor={inkColor}
                runwayVh={runwayVh}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateScrollMorphFaqCode({
              brandName,
              faqHeading,
              faqSubheading,
              canvasBg,
              inkColor,
              runwayVh,
              faqs,
            })}
            language="tsx"
          />
        )}
      </div>

      {/* Overview / Customize */}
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
          kicker="Scroll-Driven Split Morph into FAQ"
          title="Scroll Morph FAQ — Reversible 4-Stage Expansion & Glass Accordion"
          description="Binds every frame of horizontal split-morph expansion and four-stage photo cross-fading directly to sticky scroll position—filling all four corners edge-to-edge before revealing interactive frosted glass FAQ accordions."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                Customize Scroll Morph FAQ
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
                <Label className="text-xs text-muted-foreground">FAQ Heading</Label>
                <Input value={faqHeading} onChange={(e) => setFaqHeading(e.target.value)} maxLength={60} className="h-8 text-xs" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">FAQ Subheading</Label>
                <Input value={faqSubheading} onChange={(e) => setFaqSubheading(e.target.value)} maxLength={120} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Scroll Runway Depth <span className="text-primary ml-1 tabular-nums">{runwayVh}vh</span>
                </Label>
                <Slider value={[runwayVh]} onValueChange={([v]) => setRunwayVh(v)} min={300} max={620} step={20} />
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

      {/* Full Screen Overlay (Desktop or Centered Mobile 390px Frame) */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Scroll Morph FAQ full screen preview"
          className={`fixed inset-0 z-50 overflow-y-auto flex flex-col ${
            viewportMode === "mobile" ? "bg-neutral-950 items-center" : "bg-white"
          }`}
        >
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="fixed top-4 right-4 z-[60] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Exit Full Screen
          </button>

          {viewportMode === "mobile" ? (
            <div className="w-full max-w-[390px] mx-auto bg-white sm:border-x-[6px] sm:border-neutral-800 shadow-2xl overflow-x-clip shrink-0">
              <ScrollMorphFaq
                key={`${key}-fs-mobile`}
                brandName={brandName}
                stages={DEFAULT_SCROLL_MORPH_STAGES}
                faqHeading={faqHeading}
                faqSubheading={faqSubheading}
                faqs={faqs}
                canvasBg={canvasBg}
                inkColor={inkColor}
                runwayVh={runwayVh}
                forceMobile
                useViewportScroll
              />
            </div>
          ) : (
            <ScrollMorphFaq
              key={`${key}-fs-desktop`}
              brandName={brandName}
              stages={DEFAULT_SCROLL_MORPH_STAGES}
              faqHeading={faqHeading}
              faqSubheading={faqSubheading}
              faqs={faqs}
              canvasBg={canvasBg}
              inkColor={inkColor}
              runwayVh={runwayVh}
              useViewportScroll
            />
          )}
        </div>
      )}
    </div>
  );
};

export default ScrollMorphFaqPage;
