import { useState, useEffect } from "react";
import CenterBubbleBloom from "@/components/animations/CenterBubbleBloom";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
import { TOP_MORPHING_NAVIGATION_COMPANION_CODE } from "@/data/companionCodeSnippets";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw } from "lucide-react";

const generateCenterBubbleBloomCode = (params: {
  brandName: string;
  heroTitle: string;
  heroDescription: string;
  secondSectionText: string;
  secondSectionBgColor: string;
  secondSectionInkColor: string;
  barColor: string;
  waveIntensity: number;
  runwayVh: number;
}) => `import { useState, useEffect, useRef } from "react";
import TopMorphingNavigation from "@/components/animations/TopMorphingNavigation";

export interface CenterBubbleBloomProps {
  brandName?: string;
  heroTitle?: string;
  heroDescription?: string;
  barColor?: string;
  heroContent?: React.ReactNode;
  secondSectionText?: string;
  secondSectionBgColor?: string;
  secondSectionInkColor?: string;
  waveIntensity?: number;
  runwayVh?: number;
  className?: string;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (t: number) => { const c = clamp01(t); return c * c * (3 - 2 * c); };
const ptsToPoly = (pts: Array<[number, number]>) =>
  \`polygon(\${pts.map(([x, y]) => \`\${x.toFixed(2)}% \${y.toFixed(2)}%\`).join(", ")})\`;

const computeCenterBubbleGeometry = (bloomT: number, aspect: number, waveIntensity: number) => {
  const safeAspect = Math.max(0.42, Math.min(2.3, aspect));
  if (bloomT <= 0.004) return { bubbleVisible: false, bubblePolygon: "polygon(50% 50%, 50% 50%, 50% 50%)" };
  if (bloomT >= 0.985) return { bubbleVisible: true, bubblePolygon: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" };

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
      const harmonic = 0.55 * Math.cos(3 * theta - ut * 3.8) + 0.45 * Math.sin(5 * theta + ut * 4.4);
      const r = rBase * (1 + subtleBreath * harmonic);
      pts.push([50 + (Math.cos(theta) * r) / safeAspect, 50 + Math.sin(theta) * r]);
    }
  } else {
    const wt = clamp01((bloomT - 0.34) / 0.645);
    const radiusEase = wt < 0.5 ? 2 * wt * wt : 1 - Math.pow(-2 * wt + 2, 2) / 2;
    const rY = lerp(centerR, maxCornerDist, radiusEase);
    const waveEnvelope = Math.sin(clamp01(wt / 0.95) * Math.PI) * (0.24 + 0.1 * (1 - wt)) * waveIntensity;
    for (let i = 0; i < steps; i++) {
      const theta = (i / steps) * Math.PI * 2;
      const unevenWave = 0.46 * Math.sin(3 * theta + 0.6 + wt * 4.2) + 0.32 * Math.cos(5 * theta - 1.1 - wt * 4.9) + 0.22 * Math.sin(7 * theta + wt * 6.2);
      const r = rY * (1 + waveEnvelope * unevenWave);
      pts.push([50 + (Math.cos(theta) * r) / safeAspect, 50 + Math.sin(theta) * r]);
    }
  }

  return { bubbleVisible: true, bubblePolygon: ptsToPoly(pts) };
};

export const CenterBubbleBloom = ({
  brandName = ${JSON.stringify(params.brandName)},
  heroTitle = ${JSON.stringify(params.heroTitle)},
  heroDescription = ${JSON.stringify(params.heroDescription)},
  barColor = ${JSON.stringify(params.barColor)},
  heroContent,
  secondSectionText = ${JSON.stringify(params.secondSectionText)},
  secondSectionBgColor = ${JSON.stringify(params.secondSectionBgColor)},
  secondSectionInkColor = ${JSON.stringify(params.secondSectionInkColor)},
  waveIntensity = ${params.waveIntensity},
  runwayVh = ${params.runwayVh},
  className = "",
}: CenterBubbleBloomProps) => {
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
      if (rect.width > 0 && rect.height > 0) setStageSize({ width: rect.width, height: rect.height });
    };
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

  const p = reducedMotion ? 1 : progress;
  const bloomT = clamp01((p - 0.06) / 0.72);
  const aspect = stageSize.width / Math.max(240, stageSize.height);
  const { bubbleVisible, bubblePolygon } = computeCenterBubbleGeometry(bloomT, aspect, waveIntensity);
  const heroEase = smoothstep(bloomT);

  return (
    <section
      ref={runwayRef}
      style={{ height: \`\${runwayVh}vh\`, backgroundColor: "#151412", fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={\`relative w-full select-none \${className}\`}
    >
      <div ref={stageRef} className="sticky top-0 w-full h-screen overflow-hidden">
        <div style={{ transform: \`scale(\${(1 - heroEase * 0.035).toFixed(4)})\`, transformOrigin: "center center" }} className="relative z-10 w-full h-full">
          {heroContent ?? (
            <TopMorphingNavigation
              brandName={brandName}
              heroTitle={heroTitle}
              heroDescription={heroDescription}
              barColor={barColor}
              includeHero
              className="h-full min-h-full rounded-none"
            />
          )}
          <div aria-hidden="true" style={{ opacity: heroEase * 0.16 }} className="pointer-events-none absolute inset-0 bg-black z-30" />
        </div>

        <div
          style={{
            visibility: bubbleVisible ? "visible" : "hidden",
            clipPath: bubblePolygon,
            backgroundColor: secondSectionBgColor,
            pointerEvents: bloomT > 0.55 ? "auto" : "none",
          }}
          className="absolute inset-0 z-20 flex items-center justify-center px-6 sm:px-12 overflow-hidden"
        >
          <h2
            style={{ color: secondSectionInkColor, transform: \`scale(\${lerp(0.92, 1, smoothstep((bloomT - 0.28) / 0.65)).toFixed(4)})\` }}
            className="text-[38px] sm:text-[60px] lg:text-[72px] leading-[1.04] font-bold tracking-[-0.04em] text-center max-w-4xl [text-wrap:balance]"
          >
            {secondSectionText}
          </h2>
        </div>
      </div>
    </section>
  );
};`;

const propsData = [
  { name: "brandName", type: "string", default: '"Atelier Kanso"', description: "Wordmark inside the Top Morphing Navigation floating capsule" },
  { name: "heroTitle", type: "string", default: '"Spaces shaped by quiet light"', description: "Hero display title rendered inside the opening Top Morphing hero" },
  { name: "heroDescription", type: "string", default: '"Architectural environments..."', description: "Hero subcopy rendered below the opening display title" },
  { name: "barColor", type: "string", default: '"#FAF6F0"', description: "Background fill of the expanding Top Morphing Navigation pill" },
  { name: "heroContent", type: "ReactNode", default: "undefined", description: "Optional custom hero JSX overriding the built-in Top Morphing Navigation hero" },
  { name: "secondSectionText", type: "string", default: '"This is the second section"', description: "Centered display headline revealed inside the expanding center bubble" },
  { name: "secondSectionBgColor", type: "string", default: '"#FFFFFF"', description: "Surface fill of the center-emerging bubble and final revealed second section" },
  { name: "secondSectionInkColor", type: "string", default: '"#141311"', description: "Ink color for the large centered text in the second section" },
  { name: "waveIntensity", type: "number", default: "1", description: "Multiplier controlling how pronounced the organic multi-lobe wave perimeter ripples during expansion" },
  { name: "runwayVh", type: "number", default: "380", description: "Total sticky scroll distance controlling the center bubble bloom pacing" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "Zero external animation or scroll libraries — built with React 18+ hooks and CSS clip-path geometry.",
  tailwind: "Works directly with Tailwind CSS v3.4+ and v4 utility classes including backdrop-blur and CSS polygon masks.",
  fontsAndAliases: "Load Plus Jakarta Sans (Google Fonts). Save TopMorphingNavigation at @/components/animations/TopMorphingNavigation or pass heroContent.",
  frameworks: "Ready for React 18/19 + TypeScript. The 96-vertex polar harmonic solver runs cleanly at 60fps.",
};

const OVERVIEW_FAQS = [
  {
    question: "Can I customize this without editing code?",
    answer:
      "Yes. Switch to the Customize tab below to edit Brand Wordmark, Hero Title, Hero Description, Second Section Text, Wave Intensity, Scroll Runway Depth (vh), and live color pickers for Second Bg, Second Ink, and Morph Bar before copying.",
  },
  {
    question: "Do I need extra dependencies or specific framework versions?",
    answer:
      "Copy CenterBubbleBloom plus the bundled TopMorphingNavigation companion file below (or pass your own JSX hero via heroContent). No Motion or GSAP packages are needed.",
  },
  {
    question: "Is Center Bubble Bloom free?",
    answer:
      "No — Center Bubble Bloom is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
  {
    question: "How is Center Bubble Bloom different from Liquid Bubble Bloom?",
    answer:
      "Center Bubble Bloom skips the bottom water wave altogether: scrolling opens a clean circular portal right from the middle of the Top Morphing Navigation hero, grows it smoothly, and blooms outward in fluid harmonic waves to unveil a pure white centered second section—reversing seamlessly on scroll up.",
  },
];

const CenterBubbleBloomPage = () => {
  const [brandName, setBrandName] = useState("Atelier Kanso");
  const [heroTitle, setHeroTitle] = useState("Spaces shaped by quiet light");
  const [heroDescription, setHeroDescription] = useState(
    "Architectural environments crafted from raw stone, warm timber, and measured daylight for contemporary living and cultural institutions."
  );
  const [secondSectionText, setSecondSectionText] = useState("This is the second section");
  const [secondSectionBgColor, setSecondSectionBgColor] = useState("#FFFFFF");
  const [secondSectionInkColor, setSecondSectionInkColor] = useState("#141311");
  const [barColor, setBarColor] = useState("#FAF6F0");
  const [waveIntensity, setWaveIntensity] = useState(1);
  const [runwayVh, setRunwayVh] = useState(380);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Center Bubble Bloom — Pure Center-Emerging Wave Transition | AnimateKit";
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
    setBrandName("Atelier Kanso");
    setHeroTitle("Spaces shaped by quiet light");
    setHeroDescription(
      "Architectural environments crafted from raw stone, warm timber, and measured daylight for contemporary living and cultural institutions."
    );
    setSecondSectionText("This is the second section");
    setSecondSectionBgColor("#FFFFFF");
    setSecondSectionInkColor("#141311");
    setBarColor("#FAF6F0");
    setWaveIntensity(1);
    setRunwayVh(380);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">
          Section Transitions
        </p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Center Bubble Bloom</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Top Morphing Navigation hero pierced from dead center by a pure liquid portal that grows smoothly without a bottom wave, blooms outward in organic uneven waves, and unveils a clean white second section.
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

      {/* Stage / Code */}
      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame onReload={() => setKey((k) => k + 1)}>
            {viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-white">
                <CenterBubbleBloom
                  key={`${key}-mobile`}
                  brandName={brandName}
                  heroTitle={heroTitle}
                  heroDescription={heroDescription}
                  barColor={barColor}
                  secondSectionText={secondSectionText}
                  secondSectionBgColor={secondSectionBgColor}
                  secondSectionInkColor={secondSectionInkColor}
                  waveIntensity={waveIntensity}
                  runwayVh={runwayVh}
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <CenterBubbleBloom
                key={`${key}-desktop`}
                brandName={brandName}
                heroTitle={heroTitle}
                heroDescription={heroDescription}
                barColor={barColor}
                secondSectionText={secondSectionText}
                secondSectionBgColor={secondSectionBgColor}
                secondSectionInkColor={secondSectionInkColor}
                waveIntensity={waveIntensity}
                runwayVh={runwayVh}
              />
            )}
          </PreviewFrame>
        ) : (
          <div className="space-y-6">
            <CodeBlock
              code={generateCenterBubbleBloomCode({
                brandName,
                heroTitle,
                heroDescription,
                secondSectionText,
                secondSectionBgColor,
                secondSectionInkColor,
                barColor,
                waveIntensity,
                runwayVh,
              })}
              language="tsx"
            />

            <div className="space-y-3 pt-2">
              <div className="space-y-1">
                <p className="text-[10px] font-mono uppercase tracking-widest text-primary">
                  Companion Sub-Component (Required Unless Passing heroContent)
                </p>
                <p className="text-xs text-[#B5B5BD] max-w-2xl leading-relaxed">
                  Save this companion hero module at the imported path below, or pass your own custom hero section via <code className="text-foreground">heroContent</code>.
                </p>
              </div>
              <p className="text-xs font-mono text-zinc-300">src/components/animations/TopMorphingNavigation.tsx</p>
              <CodeBlock code={TOP_MORPHING_NAVIGATION_COMPANION_CODE} language="tsx" />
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
          kicker="No-Wave Center Portal + Wave Bloom"
          title="Center Bubble Bloom — Top Morphing Hero to Clean Centered Section"
          description="Starts with Top Morphing Navigation in full hero mode, then opens a center-origin circular bubble right in the middle of the frame—gradually widening and rippling outward across every screen edge until a minimal white second section settles cleanly."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                Customize Center Bubble Bloom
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
                <Label className="text-xs text-muted-foreground">Second Section Text</Label>
                <Input value={secondSectionText} onChange={(e) => setSecondSectionText(e.target.value)} maxLength={80} className="h-8 text-xs" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Hero Title</Label>
                <Input value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} maxLength={72} className="h-8 text-xs" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Hero Description</Label>
                <Input value={heroDescription} onChange={(e) => setHeroDescription(e.target.value)} maxLength={180} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Wave Intensity <span className="text-primary ml-1 tabular-nums">{waveIntensity.toFixed(1)}x</span>
                </Label>
                <Slider value={[waveIntensity]} onValueChange={([v]) => setWaveIntensity(v)} min={0.4} max={1.8} step={0.1} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Scroll Runway Depth <span className="text-primary ml-1 tabular-nums">{runwayVh}vh</span>
                </Label>
                <Slider value={[runwayVh]} onValueChange={([v]) => setRunwayVh(v)} min={240} max={560} step={20} />
              </div>
              <div className="grid grid-cols-3 gap-3 md:col-span-2">
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Second Bg</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={secondSectionBgColor} onChange={(e) => setSecondSectionBgColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={secondSectionBgColor} onChange={(e) => setSecondSectionBgColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Second Ink</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={secondSectionInkColor} onChange={(e) => setSecondSectionInkColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={secondSectionInkColor} onChange={(e) => setSecondSectionInkColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Morph Bar</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={barColor} onChange={(e) => setBarColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={barColor} onChange={(e) => setBarColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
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

      {/* Full Screen Overlay (Desktop or Mobile 390px Frame) */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Center Bubble Bloom full screen preview"
          className={`fixed inset-0 z-50 overflow-y-auto flex flex-col ${
            viewportMode === "mobile" ? "bg-neutral-950 items-center p-4 sm:p-6" : "bg-white"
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
            <div className="w-full max-w-[390px] mx-auto bg-white rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-x-clip shrink-0">
              <CenterBubbleBloom
                key={`${key}-fs-mobile`}
                brandName={brandName}
                heroTitle={heroTitle}
                heroDescription={heroDescription}
                barColor={barColor}
                secondSectionText={secondSectionText}
                secondSectionBgColor={secondSectionBgColor}
                secondSectionInkColor={secondSectionInkColor}
                waveIntensity={waveIntensity}
                runwayVh={runwayVh}
                forceMobile
                useViewportScroll
              />
            </div>
          ) : (
            <CenterBubbleBloom
              key={`${key}-fs-desktop`}
              brandName={brandName}
              heroTitle={heroTitle}
              heroDescription={heroDescription}
              barColor={barColor}
              secondSectionText={secondSectionText}
              secondSectionBgColor={secondSectionBgColor}
              secondSectionInkColor={secondSectionInkColor}
              waveIntensity={waveIntensity}
              runwayVh={runwayVh}
              useViewportScroll
            />
          )}
        </div>
      )}
    </div>
  );
};

export default CenterBubbleBloomPage;
