import { useState, useEffect } from "react";
import ElasticCurtainPreloader from "@/components/animations/ElasticCurtainPreloader";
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

const generateElasticCurtainPreloaderCode = (params: {
  brandName: string;
  canvasBg: string;
  leadColor: string;
  curtainColor: string;
  typedInkColor: string;
  curtainInkColor: string;
  stepSpeed: number;
}) => `// Pairs with: LiquidMetaballNav (copy from Navigations -> Liquid Metaball Nav)
import { useState, useEffect, useRef } from "react";
import LiquidMetaballNav from "@/components/animations/LiquidMetaballNav";

export interface ElasticCurtainPreloaderProps {
  brandName?: string;
  canvasBg?: string;
  leadColor?: string;
  curtainColor?: string;
  typedInkColor?: string;
  curtainInkColor?: string;
  stepSpeed?: number;
  contained?: boolean;
  onComplete?: () => void;
  className?: string;
}

type CurtainPhase = "typing" | "rising" | "hold" | "exiting" | "done";

export const ElasticCurtainPreloader = ({
  brandName = ${JSON.stringify(params.brandName)},
  canvasBg = ${JSON.stringify(params.canvasBg)},
  leadColor = ${JSON.stringify(params.leadColor)},
  curtainColor = ${JSON.stringify(params.curtainColor)},
  typedInkColor = ${JSON.stringify(params.typedInkColor)},
  curtainInkColor = ${JSON.stringify(params.curtainInkColor)},
  stepSpeed = ${params.stepSpeed},
  contained = false,
  onComplete,
  className = "",
}: ElasticCurtainPreloaderProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1120);
  const [phase, setPhase] = useState<CurtainPhase>("typing");
  const [typedCount, setTypedCount] = useState(0);
  const [curtainSettled, setCurtainSettled] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const safeBrand = brandName.trim() || "Animate UI";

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
      setTypedCount(safeBrand.length);
      setCurtainSettled(true);
      setPhase("done");
      onComplete?.();
      return;
    }

    setPhase("typing");
    setTypedCount(0);
    setCurtainSettled(false);

    const k = Math.max(0.5, Math.min(2, stepSpeed));
    const perCharMs = Math.round(78 / k);
    const typingTotalMs = safeBrand.length * perCharMs;
    const timers: number[] = [];

    for (let i = 1; i <= safeBrand.length; i++) {
      timers.push(window.setTimeout(() => setTypedCount(i), i * perCharMs));
    }

    const tRise = typingTotalMs + Math.round(280 / k);
    const tHold = tRise + Math.round(760 / k);
    const tExit = tHold + Math.round(380 / k);
    const tDone = tExit + Math.round(820 / k);

    timers.push(window.setTimeout(() => setPhase("rising"), tRise));
    timers.push(window.setTimeout(() => { setCurtainSettled(true); setPhase("hold"); }, tHold));
    timers.push(window.setTimeout(() => setPhase("exiting"), tExit));
    timers.push(window.setTimeout(() => { setPhase("done"); onComplete?.(); }, tDone));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [onComplete, reducedMotion, safeBrand, stepSpeed]);

  const isMobile = containerWidth < 768;
  const curtainsAtCenter = phase === "rising" || phase === "hold";
  const curtainsExited = phase === "exiting" || phase === "done";
  const riseCurve = "cubic-bezier(0.32, 1.24, 0.54, 1)";
  const exitCurve = "cubic-bezier(0.66, -0.08, 0.34, 1.04)";
  const offset = curtainsAtCenter ? "translate3d(0, -10%, 0)" : curtainsExited ? "translate3d(0, -132%, 0)" : "translate3d(0, 118%, 0)";

  return (
    <div ref={rootRef} style={{ backgroundColor: canvasBg, fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }} className={\`\${contained ? "relative w-full min-h-[620px]" : "fixed inset-0 z-50"} overflow-hidden \${className}\`}>
      <div className="relative z-0 w-full h-full">
        <LiquidMetaballNav brandName={safeBrand} includeHero forceMobile={isMobile} canvasColor={canvasBg} barColor="#1A1918" accentColor={leadColor} className="min-h-[620px] h-full" />
      </div>

      {phase !== "done" && (
        <div aria-live="polite" className="absolute inset-0 z-50 overflow-hidden select-none">
          {!curtainSettled && <div style={{ backgroundColor: canvasBg }} className="absolute inset-0 z-0" />}
          <div style={{ transform: offset, transition: phase === "rising" ? \`transform 640ms \${riseCurve} 0ms\` : phase === "exiting" ? \`transform 720ms \${exitCurve} 75ms\` : "none" }} className="absolute inset-x-0 top-0 h-[126%] z-10 will-change-transform pointer-events-none">
            <div style={{ backgroundColor: leadColor }} className="relative w-full h-full">
              <div style={{ backgroundColor: leadColor }} className="absolute -top-[52px] left-[-10%] right-[-10%] h-[110px] rounded-[50%]" />
              <div style={{ backgroundColor: leadColor }} className="absolute -bottom-[52px] left-[-10%] right-[-10%] h-[110px] rounded-[50%]" />
            </div>
          </div>
          <div style={{ transform: offset, transition: phase === "rising" ? \`transform 680ms \${riseCurve} 85ms\` : phase === "exiting" ? \`transform 700ms \${exitCurve} 0ms\` : "none" }} className="absolute inset-x-0 top-0 h-[126%] z-20 will-change-transform pointer-events-none">
            <div style={{ backgroundColor: curtainColor }} className="relative w-full h-full">
              <div style={{ backgroundColor: curtainColor }} className="absolute -top-[52px] left-[-10%] right-[-10%] h-[110px] rounded-[50%]" />
              <div style={{ backgroundColor: curtainColor }} className="absolute -bottom-[52px] left-[-10%] right-[-10%] h-[110px] rounded-[50%]" />
            </div>
          </div>
          <div style={{ transform: phase === "exiting" ? "translate3d(0, -140%, 0) scale(0.96)" : curtainsAtCenter ? "translate3d(0, 0, 0) scale(1.03)" : "translate3d(0, 0, 0) scale(1)", opacity: phase === "exiting" ? 0 : 1, transition: phase === "exiting" ? \`transform 540ms \${exitCurve} 0ms, opacity 240ms ease 60ms\` : "transform 460ms cubic-bezier(0.32, 1.32, 0.54, 1)" }} className="absolute inset-0 z-30 flex items-center justify-center px-6 pointer-events-none">
            <span style={{ color: curtainsAtCenter ? curtainInkColor : typedInkColor, transition: "color 280ms ease 140ms" }} className={\`\${isMobile ? "text-4xl" : "text-5xl md:text-6xl"} font-extrabold tracking-[-0.04em] leading-none\`}>{safeBrand.slice(0, typedCount)}</span>
            <span aria-hidden="true" style={{ backgroundColor: curtainsAtCenter ? curtainInkColor : leadColor, opacity: curtainsAtCenter ? 0 : 1 }} className={\`ml-1.5 inline-block w-[3px] \${isMobile ? "h-8" : "h-11 md:h-12"} rounded-full animate-pulse\`} />
          </div>
        </div>
      )}
    </div>
  );
};

export default ElasticCurtainPreloader;`;

const propsData = [
  { name: "brandName", type: "string", default: '"Animate UI"', description: "Centered brand text typed out smoothly before the elastic curtain rise" },
  { name: "canvasBg", type: "string", default: '"#F4F0EC"', description: "Opening linen backdrop matching the closed Elastic Morph Navbar surface" },
  { name: "leadColor", type: "string", default: '"#FF9E00"', description: "Warm Amber leading wave surging from bottom ahead of espresso curtain" },
  { name: "curtainColor", type: "string", default: '"#38190B"', description: "Deep Espresso Elastic Morph full-open fill lifting off screen into hero" },
  { name: "curtainInkColor", type: "string", default: '"#FF9E00"', description: "Brand ink hue when surrounded by the opened espresso curtain" },
  { name: "stepSpeed", type: "number", default: "1.0", description: "Playback speed multiplier for typing and curtain transitions (0.6 – 1.8)" },
  { name: "contained", type: "boolean", default: "true", description: "Renders inline inside preview frames instead of fixed full-viewport takeover" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "Composes LiquidMetaballNav hero seamlessly beneath pure CSS + React curtain layers.",
  tailwind: "Works cleanly across Tailwind CSS v3.4+ and v4 utility projects.",
  fontsAndAliases: "Pairs Plus Jakarta Sans display typography with #F4F0EC, #FF9E00, and #38190B.",
  frameworks: "Instant Replay reset and reduced-motion bypass included.",
};

const OVERVIEW_FAQS = [
  {
    question: "How does the Liquid Metaball Navbar hero appear during the close transition?",
    answer:
      "Once the espresso curtain covers the screen completely, the opening linen sheet hides seamlessly behind it. Pulling the two-color curved curtain smoothly upward immediately reveals the live Liquid Metaball Navbar hero emerging from below.",
  },
  {
    question: "Can I customize the typed wordmark, curtain colors, and speed?",
    answer:
      "Yes. Switch to the Customize tab to update the wordmark, pick any two curtain tones, adjust speed, or hit Replay to inspect the transition cleanly.",
  },
  {
    question: "Is Elastic Curtain Preloader free?",
    answer:
      "No — Elastic Curtain Preloader is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const ElasticCurtainPreloaderPage = () => {
  const [brandName, setBrandName] = useState("Animate UI");
  const [canvasBg, setCanvasBg] = useState("#F4F0EC");
  const [leadColor, setLeadColor] = useState("#FF9E00");
  const [curtainColor, setCurtainColor] = useState("#38190B");
  const [typedInkColor, setTypedInkColor] = useState("#38190B");
  const [curtainInkColor, setCurtainInkColor] = useState("#FF9E00");
  const [stepSpeed, setStepSpeed] = useState(1.0);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Elastic Curtain Preloader — Liquid Metaball Reveal | AnimateKit";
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
    setCanvasBg("#F4F0EC");
    setLeadColor("#FF9E00");
    setCurtainColor("#38190B");
    setTypedInkColor("#38190B");
    setCurtainInkColor("#FF9E00");
    setStepSpeed(1.0);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Preloaders</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Elastic Curtain Preloader</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Types out your brand mark on warm linen before a two-color Elastic Morph Amber &amp; Espresso liquid curtain surges up from the bottom edge and glides upward to reveal the interactive Liquid Metaball Navbar hero.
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
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#F4F0EC]">
                <ElasticCurtainPreloader
                  key={`${key}-mobile`}
                  brandName={brandName}
                  canvasBg={canvasBg}
                  leadColor={leadColor}
                  curtainColor={curtainColor}
                  typedInkColor={typedInkColor}
                  curtainInkColor={curtainInkColor}
                  stepSpeed={stepSpeed}
                  contained
                  forceMobile
                />
              </div>
            ) : (
              <ElasticCurtainPreloader
                key={`${key}-desktop`}
                brandName={brandName}
                canvasBg={canvasBg}
                leadColor={leadColor}
                curtainColor={curtainColor}
                typedInkColor={typedInkColor}
                curtainInkColor={curtainInkColor}
                stepSpeed={stepSpeed}
                contained
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateElasticCurtainPreloaderCode({
              brandName,
              canvasBg,
              leadColor,
              curtainColor,
              typedInkColor,
              curtainInkColor,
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
          kicker="Two-Color Elastic Wipe"
          title="Elastic Curtain Preloader — React & Tailwind CSS Typing & Curtain Hero Reveal"
          description="Choreographs centered typewriter branding, bottom-up Amber leading Espresso elastic liquid rise, and smooth top clearance into the interactive Liquid Metaball Navbar hero."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Customize Elastic Curtain Preloader</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Brand Text (Typed)</Label>
                <Input value={brandName} onChange={(e) => { setBrandName(e.target.value); setKey((k) => k + 1); }} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Playback Speed <span className="text-primary ml-1 tabular-nums">{stepSpeed.toFixed(1)}x</span>
                </Label>
                <Slider value={[stepSpeed]} onValueChange={([v]) => { setStepSpeed(v); setKey((k) => k + 1); }} min={0.6} max={1.8} step={0.1} />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Opening Canvas</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={canvasBg} onChange={(e) => setCanvasBg(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={canvasBg} onChange={(e) => setCanvasBg(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Leading Amber Wave</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={leadColor} onChange={(e) => setLeadColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={leadColor} onChange={(e) => setLeadColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Espresso Curtain</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={curtainColor} onChange={(e) => setCurtainColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={curtainColor} onChange={(e) => setCurtainColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Curtain Ink</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={curtainInkColor} onChange={(e) => setCurtainInkColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={curtainInkColor} onChange={(e) => setCurtainInkColor(e.target.value)} className="h-8 text-xs font-mono" />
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
        <div role="dialog" aria-modal="true" aria-label="Elastic Curtain Preloader full screen preview" className="fixed inset-0 z-50 bg-neutral-950 flex items-center justify-center p-0 sm:p-4">
          <div className="fixed top-4 right-4 z-[60] flex items-center gap-2">
            <button type="button" onClick={() => setKey((k) => k + 1)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg">
              <Play className="h-3.5 w-3.5" /> Replay
            </button>
            <button type="button" onClick={() => setIsFullscreen(false)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg">
              <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
            </button>
          </div>

          {viewportMode === "mobile" ? (
            <div className="w-full max-w-[390px] h-[min(780px,calc(100vh-32px))] rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#F4F0EC]">
              <ElasticCurtainPreloader
                key={`${key}-fs-mobile`}
                brandName={brandName}
                canvasBg={canvasBg}
                leadColor={leadColor}
                curtainColor={curtainColor}
                typedInkColor={typedInkColor}
                curtainInkColor={curtainInkColor}
                stepSpeed={stepSpeed}
                contained
                forceMobile
                className="h-full min-h-0 rounded-none"
              />
            </div>
          ) : (
            <div className="w-full h-full overflow-hidden sm:rounded-2xl">
              <ElasticCurtainPreloader
                key={`${key}-fs-desktop`}
                brandName={brandName}
                canvasBg={canvasBg}
                leadColor={leadColor}
                curtainColor={curtainColor}
                typedInkColor={typedInkColor}
                curtainInkColor={curtainInkColor}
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

export default ElasticCurtainPreloaderPage;
