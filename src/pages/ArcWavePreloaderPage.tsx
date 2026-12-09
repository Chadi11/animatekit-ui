import { useState, useEffect } from "react";
import ArcWavePreloader from "@/components/animations/ArcWavePreloader";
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
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw, Play } from "lucide-react";

const generateArcWavePreloaderCode = (params: {
  brandName: string;
  espressoBg: string;
  amberColor: string;
  creamRibbonColor: string;
  heroCanvasBg: string;
  wordmarkColor: string;
  stepSpeed: number;
}) => `// Pairs with: LiquidMetaballNav (copy from Navigations -> Liquid Metaball Nav)
import { useState, useEffect, useRef } from "react";
import LiquidMetaballNav from "@/components/animations/LiquidMetaballNav";

export interface ArcWavePreloaderProps {
  brandName?: string;
  espressoBg?: string;
  amberColor?: string;
  creamRibbonColor?: string;
  heroCanvasBg?: string;
  wordmarkColor?: string;
  stepSpeed?: number;
  contained?: boolean;
  onComplete?: () => void;
  className?: string;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOutCubic = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

interface CurveEdge { tx: number; midX: number; bx: number; }
const buildBandPath = (left: CurveEdge, right: CurveEdge, h: number) => {
  const y1 = (h * 0.16).toFixed(1), y2 = (h * 0.84).toFixed(1), hStr = h.toFixed(1);
  return [
    \`M \${left.tx.toFixed(1)} 0\`,
    \`C \${left.midX.toFixed(1)} \${y1}, \${left.midX.toFixed(1)} \${y2}, \${left.bx.toFixed(1)} \${hStr}\`,
    \`L \${right.bx.toFixed(1)} \${hStr}\`,
    \`C \${right.midX.toFixed(1)} \${y2}, \${right.midX.toFixed(1)} \${y1}, \${right.tx.toFixed(1)} 0\`,
    "Z",
  ].join(" ");
};

const computeWaveEdges = (u: number, w: number, h: number) => {
  const t = clamp01(u);
  const bowFlip = t < 0.48 ? lerp(0.24, 0.15, t / 0.48) : lerp(0.15, -0.15, easeInOutCubic((t - 0.48) / 0.52));
  const amberP = clamp01(t * 1.12);
  const amberTx = lerp(-w * 0.22, w * 1.38, amberP), amberBx = lerp(-w * 0.08, w * 1.46, amberP);
  const amberMidX = (amberTx + amberBx) * 0.5 + w * (bowFlip * 1.05);
  const whiteP = clamp01((t - 0.07) / 0.93);
  const whiteTx = lerp(-w * 0.24, w * 1.32, whiteP), whiteBx = lerp(-w * 0.12, w * 1.4, whiteP);
  const whiteMidX = (whiteTx + whiteBx) * 0.5 + w * (bowFlip * 0.95);
  const heroP = clamp01((t - 0.16) / 0.84);
  const heroTx = lerp(-w * 0.22, w * 1.24, heroP), heroBx = lerp(-w * 0.14, w * 1.3, heroP);
  const heroBow = t < 0.55 ? lerp(0.2, 0.12, t / 0.55) : lerp(0.12, -0.06, easeInOutCubic((t - 0.55) / 0.45));
  const heroMidX = (heroTx + heroBx) * 0.5 + w * heroBow;
  const rightOuter: CurveEdge = { tx: w + 180, midX: w + 180, bx: w + 180 };
  const leftEdge: CurveEdge = { tx: heroTx, midX: heroMidX, bx: heroBx };
  return {
    bgCover: buildBandPath(leftEdge, rightOuter, h),
    amberBand: buildBandPath(leftEdge, { tx: amberTx, midX: amberMidX, bx: amberBx }, h),
    whiteBand: buildBandPath(leftEdge, { tx: whiteTx, midX: whiteMidX, bx: whiteBx }, h),
  };
};

export const ArcWavePreloader = ({
  brandName = ${JSON.stringify(params.brandName)},
  espressoBg = ${JSON.stringify(params.espressoBg)},
  amberColor = ${JSON.stringify(params.amberColor)},
  creamRibbonColor = ${JSON.stringify(params.creamRibbonColor)},
  heroCanvasBg = ${JSON.stringify(params.heroCanvasBg)},
  wordmarkColor = ${JSON.stringify(params.wordmarkColor)},
  stepSpeed = ${params.stepSpeed},
  contained = false,
  onComplete,
  className = "",
}: ArcWavePreloaderProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const bgPathRef = useRef<SVGPathElement>(null);
  const amberPathRef = useRef<SVGPathElement>(null);
  const whitePathRef = useRef<SVGPathElement>(null);
  const [stageSize, setStageSize] = useState({ width: 1120, height: 620 });
  const [phase, setPhase] = useState<"letters" | "sweep" | "done">("letters");
  const [reducedMotion, setReducedMotion] = useState(false);
  const safeBrand = brandName.trim() || "Animate UI";
  const chars = safeBrand.split("");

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
    const measure = () => { const r = el.getBoundingClientRect(); if (r.width > 0 && r.height > 0) setStageSize({ width: Math.round(r.width), height: Math.round(r.height) }); };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion) { setPhase("done"); onComplete?.(); return; }
    setPhase("letters");
    const k = Math.max(0.5, Math.min(2, stepSpeed));
    const letterLeadMs = Math.round((chars.length * 48 + 680) / k);
    const sweepDurationMs = Math.round(1350 / k);
    let rafId = 0;
    const paintPaths = (u: number) => {
      const p = computeWaveEdges(u, stageSize.width, stageSize.height);
      if (bgPathRef.current) bgPathRef.current.setAttribute("d", p.bgCover);
      if (amberPathRef.current) amberPathRef.current.setAttribute("d", p.amberBand);
      if (whitePathRef.current) whitePathRef.current.setAttribute("d", p.whiteBand);
      if (wordmarkRef.current) wordmarkRef.current.style.opacity = clamp01(1 - (u - 0.1) / 0.25).toFixed(4);
    };
    paintPaths(0);
    const timer = window.setTimeout(() => {
      setPhase("sweep");
      const startTime = performance.now();
      const frame = (now: number) => {
        const raw = (now - startTime) / sweepDurationMs;
        paintPaths(easeInOutCubic(clamp01(raw)));
        if (raw < 1) rafId = requestAnimationFrame(frame);
        else { setPhase("done"); onComplete?.(); }
      };
      rafId = requestAnimationFrame(frame);
    }, letterLeadMs);
    return () => { window.clearTimeout(timer); if (rafId) cancelAnimationFrame(rafId); };
  }, [chars.length, onComplete, reducedMotion, stageSize.height, stageSize.width, stepSpeed]);

  const isMobile = stageSize.width < 768;

  return (
    <div ref={rootRef} style={{ backgroundColor: heroCanvasBg, fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }} className={\`\${contained ? "relative w-full min-h-[620px]" : "fixed inset-0 z-50"} overflow-hidden \${className}\`}>
      <style>{\`
        @keyframes ak-arc-fluffy-drop {
          0% { transform: translate3d(0, -155%, 0) scaleY(1.34) scaleX(0.76); opacity: 0; }
          48% { transform: translate3d(0, 7px, 0) scaleY(0.72) scaleX(1.26); opacity: 1; }
          70% { transform: translate3d(0, -5px, 0) scaleY(1.12) scaleX(0.91); opacity: 1; }
          86% { transform: translate3d(0, 2px, 0) scaleY(0.95) scaleX(1.04); opacity: 1; }
          100% { transform: translate3d(0, 0, 0) scaleY(1) scaleX(1); opacity: 1; }
        }
      \`}</style>
      <div className="relative z-0 w-full h-full">
        <LiquidMetaballNav brandName={safeBrand} includeHero forceMobile={isMobile} canvasColor={heroCanvasBg} barColor="#1A1918" accentColor={amberColor} className="min-h-[620px] h-full" />
      </div>
      {phase !== "done" && (
        <div aria-live="polite" className="absolute inset-0 z-50 overflow-hidden select-none pointer-events-none">
          <svg width={stageSize.width} height={stageSize.height} viewBox={\`0 0 \${stageSize.width} \${stageSize.height}\`} className="absolute inset-0 w-full h-full z-10" aria-hidden="true">
            <path ref={bgPathRef} fill={espressoBg} />
            <path ref={amberPathRef} fill={amberColor} />
            <path ref={whitePathRef} fill={creamRibbonColor} />
          </svg>
          <div ref={wordmarkRef} className="absolute inset-0 z-20 flex items-center justify-center px-6">
            <div className="flex items-baseline justify-center overflow-hidden py-4 px-2">
              {chars.map((ch, idx) => (
                <span key={\`\${safeBrand}-\${idx}\`} style={{ color: wordmarkColor, animation: reducedMotion ? "none" : \`ak-arc-fluffy-drop 660ms cubic-bezier(0.22, 1, 0.36, 1) \${idx * 48}ms both\` }} className={\`inline-block origin-bottom will-change-transform \${isMobile ? "text-4xl" : "text-5xl md:text-6xl"} font-extrabold tracking-[-0.04em] leading-none\`}>
                  {ch === " " ? "\\u00A0" : ch}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ArcWavePreloader;`;

const propsData = [
  { name: "brandName", type: "string", default: '"Animate UI"', description: "Centered brand text dropping letter-by-letter with fluffy liquid dome bounce" },
  { name: "espressoBg", type: "string", default: '"#38190B"', description: "Opening deep espresso background swept outward by the liquid arc wave" },
  { name: "amberColor", type: "string", default: '"#FF9E00"', description: "Warm Amber leading curvilinear wave pushing smoothly across Color 1" },
  { name: "creamRibbonColor", type: "string", default: '"#FFFFFF"', description: "Trailing crisp white/cream liquid band flipping curvature past center" },
  { name: "heroCanvasBg", type: "string", default: '"#EFEBE6"', description: "Warm linen hero canvas revealed alongside Liquid Metaball Nav underneath" },
  { name: "wordmarkColor", type: "string", default: '"#EFEBE6"', description: "Display text color for the dropping brand typography" },
  { name: "stepSpeed", type: "number", default: "1.0", description: "Speed multiplier pacing letter drop and sweeping arc transition (0.6 – 1.8)" },
  { name: "contained", type: "boolean", default: "true", description: "Renders inline inside preview frames instead of fixed full-viewport takeover" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "Pure React + RAF cubic-Bezier SVG paths composing LiquidMetaballNav hero.",
  tailwind: "Works cleanly across Tailwind CSS v3.4+ and v4 utility projects.",
  fontsAndAliases: "Uses Alternating Stack Reveal colors (#38190B, #FF9E00, #EFEBE6) and #FFFFFF.",
  frameworks: "Seamless ResizeObserver responsive arcs across 16:9 desktop and 390px mobile.",
};

const OVERVIEW_FAQS = [
  {
    question: "How does the three-color sweeping wave invert smoothly past the center?",
    answer:
      "Using requestAnimationFrame, the SVG Bezier midpoint bows outward convex right during entry as Amber leads Cream across Deep Espresso—then passes smoothly through zero curvature at center and bows gently concave left while revealing the live Liquid Metaball Navbar hero on the left.",
  },
  {
    question: "How does the letter drop-in feel extra fluffy compared to Liquid Dome Button?",
    answer:
      "Each character falls sequentially from above using an exaggerated stretch-and-squash curve (1.34x vertical stretch transitioning into 0.72x cushion squash on landing) with gentle rebound settle.",
  },
  {
    question: "Is Arc Wave Preloader free?",
    answer:
      "No — Arc Wave Preloader is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const ArcWavePreloaderPage = () => {
  const [brandName, setBrandName] = useState("Animate UI");
  const [espressoBg, setEspressoBg] = useState("#38190B");
  const [amberColor, setAmberColor] = useState("#FF9E00");
  const [creamRibbonColor, setCreamRibbonColor] = useState("#FFFFFF");
  const [heroCanvasBg, setHeroCanvasBg] = useState("#EFEBE6");
  const [wordmarkColor, setWordmarkColor] = useState("#EFEBE6");
  const [stepSpeed, setStepSpeed] = useState(1.0);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Arc Wave Preloader — Tri-Color Liquid Reveal | AnimateKit";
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
    setBrandName("Animate UI");
    setEspressoBg("#38190B");
    setAmberColor("#FF9E00");
    setCreamRibbonColor("#FFFFFF");
    setHeroCanvasBg("#EFEBE6");
    setWordmarkColor("#EFEBE6");
    setStepSpeed(1.0);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Preloaders</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Arc Wave Preloader</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Drops brand letters down with fluffy stretch-and-squash elasticity over Deep Espresso before two curvilinear Amber and Cream liquid arcs sweep from bottom-left, invert cleanly past center, and reveal the Liquid Metaball Navbar hero.
        </p>
      </div>

      <div className="px-4 sm:px-6 md:px-8 pb-4 flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v as "preview" | "code")} className="bg-secondary rounded-lg p-1 w-fit">
          <ToggleGroupItem value="preview" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5">
            <Eye className="h-3.5 w-3.5" /> Preview
          </ToggleGroupItem>
          <ToggleGroupItem value="code" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5">
            <Code className="h-3.5 w-3.5" /> Code
          </ToggleGroupItem>
        </ToggleGroup>

        {view === "preview" && (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setKey((k) => k + 1)} className="h-8 text-xs gap-1.5">
              <Play className="h-3.5 w-3.5" /> Replay
            </Button>
            <ToggleGroup type="single" value={viewportMode} onValueChange={(v) => v && setViewportMode(v as "desktop" | "mobile")} className="bg-secondary rounded-lg p-1">
              <ToggleGroupItem value="desktop" aria-label="Desktop viewport" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3 py-1.5 text-xs rounded-md gap-1.5">
                <Monitor className="h-3.5 w-3.5" /> Desktop
              </ToggleGroupItem>
              <ToggleGroupItem value="mobile" aria-label="Mobile viewport" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3 py-1.5 text-xs rounded-md gap-1.5">
                <Smartphone className="h-3.5 w-3.5" /> Mobile
              </ToggleGroupItem>
            </ToggleGroup>
            <Button variant="outline" size="sm" onClick={() => setIsFullscreen(true)} className="h-8 text-xs gap-1.5">
              <Maximize2 className="h-3.5 w-3.5" /> Full Screen
            </Button>
          </div>
        )}
      </div>

      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame flush={viewportMode === "desktop"} onReload={() => setKey((k) => k + 1)}>
            {viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#EFEBE6]">
                <ArcWavePreloader
                  key={`${key}-mobile`}
                  brandName={brandName}
                  espressoBg={espressoBg}
                  amberColor={amberColor}
                  creamRibbonColor={creamRibbonColor}
                  heroCanvasBg={heroCanvasBg}
                  wordmarkColor={wordmarkColor}
                  stepSpeed={stepSpeed}
                  contained
                  forceMobile
                />
              </div>
            ) : (
              <ArcWavePreloader
                key={`${key}-desktop`}
                brandName={brandName}
                espressoBg={espressoBg}
                amberColor={amberColor}
                creamRibbonColor={creamRibbonColor}
                heroCanvasBg={heroCanvasBg}
                wordmarkColor={wordmarkColor}
                stepSpeed={stepSpeed}
                contained
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateArcWavePreloaderCode({
              brandName,
              espressoBg,
              amberColor,
              creamRibbonColor,
              heroCanvasBg,
              wordmarkColor,
              stepSpeed,
            })}
            language="tsx"
          />
        )}
      </div>

      <div className="px-4 sm:px-6 md:px-8 pb-6 flex justify-center">
        <div role="tablist" aria-label="Component overview and customization" className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-lg shadow-black/20">
          <button type="button" role="tab" aria-selected={lowerTab === "overview"} onClick={() => setLowerTab("overview")} className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors ${lowerTab === "overview" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
            Overview
          </button>
          <button type="button" role="tab" aria-selected={lowerTab === "customize"} onClick={() => setLowerTab("customize")} className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors ${lowerTab === "customize" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
            Customize
          </button>
        </div>
      </div>

      {lowerTab === "overview" ? (
        <ProOverviewSection
          kicker="Tri-Color Curvilinear Sweep"
          title="Arc Wave Preloader — React & Tailwind CSS Liquid Arc Hero Intro"
          description="Combines fluffy elastic letter drops over Deep Espresso with Warm Amber and Cream sweeping arcs that reverse curvature seamlessly into the Liquid Metaball Navbar hero."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Customize Arc Wave Preloader</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Brand Text (Fluffy Drop)</Label>
                <Input value={brandName} onChange={(e) => { setBrandName(e.target.value); setKey((k) => k + 1); }} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Sweep Speed <span className="text-primary ml-1 tabular-nums">{stepSpeed.toFixed(1)}x</span>
                </Label>
                <Slider value={[stepSpeed]} onValueChange={([v]) => { setStepSpeed(v); setKey((k) => k + 1); }} min={0.6} max={1.8} step={0.1} />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Color 1 (Espresso)</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={espressoBg} onChange={(e) => setEspressoBg(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={espressoBg} onChange={(e) => setEspressoBg(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Color 2 (Amber)</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={amberColor} onChange={(e) => setAmberColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={amberColor} onChange={(e) => setAmberColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Color 3 (White Ribbon)</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={creamRibbonColor} onChange={(e) => setCreamRibbonColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={creamRibbonColor} onChange={(e) => setCreamRibbonColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Hero Canvas</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={heroCanvasBg} onChange={(e) => setHeroCanvasBg(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={heroCanvasBg} onChange={(e) => setHeroCanvasBg(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="px-4 sm:px-6 md:px-8 pb-12">
        <PropsTable props={propsData} />
      </div>

      {isFullscreen && (
        <div role="dialog" aria-modal="true" aria-label="Arc Wave Preloader full screen preview" className="fixed inset-0 z-50 bg-neutral-950 flex items-center justify-center p-0 sm:p-4">
          <div className="fixed top-4 right-4 z-[60] flex items-center gap-2">
            <button type="button" onClick={() => setKey((k) => k + 1)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg">
              <Play className="h-3.5 w-3.5" /> Replay
            </button>
            <button type="button" onClick={() => setIsFullscreen(false)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg">
              <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
            </button>
          </div>

          {viewportMode === "mobile" ? (
            <div className="w-full max-w-[390px] h-[min(780px,calc(100vh-32px))] rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#EFEBE6]">
              <ArcWavePreloader
                key={`${key}-fs-mobile`}
                brandName={brandName}
                espressoBg={espressoBg}
                amberColor={amberColor}
                creamRibbonColor={creamRibbonColor}
                heroCanvasBg={heroCanvasBg}
                wordmarkColor={wordmarkColor}
                stepSpeed={stepSpeed}
                contained
                forceMobile
                className="h-full min-h-0 rounded-none"
              />
            </div>
          ) : (
            <div className="w-full h-full overflow-hidden sm:rounded-2xl">
              <ArcWavePreloader
                key={`${key}-fs-desktop`}
                brandName={brandName}
                espressoBg={espressoBg}
                amberColor={amberColor}
                creamRibbonColor={creamRibbonColor}
                heroCanvasBg={heroCanvasBg}
                wordmarkColor={wordmarkColor}
                stepSpeed={stepSpeed}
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

export default ArcWavePreloaderPage;
