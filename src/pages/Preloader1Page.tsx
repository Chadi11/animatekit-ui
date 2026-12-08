import { useState, useEffect } from "react";
import Preloader1 from "@/components/animations/Preloader1";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, Play, RotateCcw } from "lucide-react";

const generateCode = (intervalMs: number, stripColor: string, stripCount: number) =>
  `import { useState, useEffect, useRef } from "react";

export interface SplitCurtainRevealProps {
  onComplete?: () => void;
  greetings?: { text: string; lang: string }[];
  intervalMs?: number;
  stripColor?: string;
  stripCount?: number;
  landingContent?: React.ReactNode;
  contained?: boolean;
  forceMobile?: boolean;
  className?: string;
}

const DEFAULT_GREETINGS = [
  { text: "Hello", lang: "en" },
  { text: "你好", lang: "zh" },
  { text: "مرحبًا", lang: "ar" },
  { text: "Hola", lang: "es" },
  { text: "こんにちは", lang: "ja" },
];

export const SplitCurtainReveal = ({
  onComplete,
  greetings = DEFAULT_GREETINGS,
  intervalMs = ${intervalMs},
  stripColor = "${stripColor}",
  stripCount = ${stripCount},
  landingContent,
  contained = false,
  forceMobile = false,
  className = "",
}: SplitCurtainRevealProps) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRevealing, setIsRevealing] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [containerWidth, setContainerWidth] = useState(960);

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
    let revealDoneTimer: number | undefined;
    if (currentIndex < greetings.length - 1) {
      const t = window.setTimeout(() => setCurrentIndex((p) => p + 1), intervalMs);
      return () => window.clearTimeout(t);
    } else {
      const t = window.setTimeout(() => {
        setIsRevealing(true);
        revealDoneTimer = window.setTimeout(() => {
          setIsDone(true);
          onComplete?.();
        }, 1400);
      }, 800);
      return () => {
        window.clearTimeout(t);
        if (revealDoneTimer !== undefined) window.clearTimeout(revealDoneTimer);
      };
    }
  }, [currentIndex, greetings.length, intervalMs, onComplete]);

  const isMobile = forceMobile || containerWidth < 640;

  return (
    <div
      ref={rootRef}
      className={\`\${
        contained ? "relative isolate z-0 w-full min-h-[540px] sm:min-h-[600px] rounded-2xl" : "fixed inset-0 z-[100]"
      } overflow-hidden select-none \${className}\`}
    >
      <div
        className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center z-[1]"
        style={{
          background: "#FAF8F5",
          opacity: isDone ? 1 : isRevealing ? 1 : 0,
          transition: "opacity 0.45s ease 0.2s",
        }}
      >
        {landingContent ?? (
          <div className="max-w-lg space-y-3">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#38190B]/55">
              Welcome Inside
            </p>
            <h2 className={\`\${isMobile ? "text-[26px]" : "text-[34px] sm:text-[42px]"} font-bold text-[#1A1411] tracking-[-0.03em] leading-[1.08]\`}>
              Your experience begins here
            </h2>
          </div>
        )}
      </div>

      {!isDone && (
        <div className="absolute inset-0 z-50 pointer-events-none">
          {Array.from({ length: stripCount }).map((_, i) => (
            <div
              key={i}
              className="absolute inset-0"
              style={{
                backgroundColor: stripColor,
                clipPath: \`polygon(\${i * (100 / stripCount)}% 0%, \${(i + 1) * (100 / stripCount)}% 0%, \${(i + 1) * (100 / stripCount)}% 100%, \${i * (100 / stripCount)}% 100%)\`,
                transform: isRevealing ? "translateY(-100%)" : "translateY(0)",
                transition: "transform 0.72s cubic-bezier(0.76,0,0.24,1)",
                transitionDelay: isRevealing ? \`\${i * 75}ms\` : "0ms",
              }}
            />
          ))}
        </div>
      )}

      {!isDone && (
        <div
          className="absolute inset-0 z-[60] flex items-center justify-center pointer-events-none"
          style={{ opacity: isRevealing ? 0 : 1, transition: "opacity 0.48s ease" }}
        >
          {greetings.map((greeting, index) => (
            <div
              key={index}
              className="absolute inset-0 flex items-center justify-center px-4 text-center"
              style={{
                opacity: index === currentIndex ? 1 : 0,
                transform:
                  index === currentIndex
                    ? "scale(1) translateY(0)"
                    : index < currentIndex
                      ? "scale(0.92) translateY(-16px)"
                      : "scale(1.08) translateY(16px)",
                transition: "opacity 0.48s ease, transform 0.48s ease",
              }}
            >
              <h1
                className="font-black m-0 text-white"
                style={{
                  fontSize: isMobile ? "44px" : "clamp(54px, 9vw, 96px)",
                  letterSpacing: "-2px",
                  textShadow: "0 4px 30px rgba(0,0,0,0.12)",
                }}
              >
                {greeting.text}
              </h1>
            </div>
          ))}

          <div className="absolute bottom-14 sm:bottom-20 left-1/2 -translate-x-1/2 flex items-center gap-2.5">
            {greetings.map((_, i) => (
              <div
                key={i}
                className="h-1.5 rounded-sm"
                style={{
                  width: i === currentIndex ? (isMobile ? 28 : 40) : 8,
                  background: i === currentIndex ? "#fff" : "rgba(255,255,255,0.32)",
                  transition: "width 0.3s ease, background 0.3s ease",
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};`;

const propsData = [
  { name: "onComplete", type: "() => void", default: "—", description: "Called when the curtain reveal completes" },
  { name: "greetings", type: "{ text: string; lang: string }[]", default: "5 greetings", description: "Array of multilingual greeting objects to cycle through" },
  { name: "intervalMs", type: "number", default: "700", description: "Time between greeting transitions in ms" },
  { name: "stripColor", type: "string", default: '"#f97316"', description: "Background color of the vertical wipe strips" },
  { name: "stripCount", type: "number", default: "8", description: "Number of vertical curtain strips for the wipe reveal" },
  { name: "landingContent", type: "ReactNode", default: "—", description: "Custom content revealed underneath the rising curtain" },
  { name: "contained", type: "boolean", default: "false", description: "Render inside a bounded container rather than fixed fullscreen" },
  { name: "forceMobile", type: "boolean", default: "false", description: "Locks greeting type scale and progress dots to compact mobile proportions" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "Zero external dependencies — built with React hooks, ResizeObserver, CSS clip-path strips, and cubic-bezier transitions.",
  tailwind: "Works directly with Tailwind CSS v3.4+ and v4 utility classes.",
  fontsAndAliases: "Uses system display fonts by default and exports as a self-contained TSX file with zero workspace path-alias imports.",
  frameworks: "Built for React 18/19 + TypeScript. The timed greeting index and vertical polygon strip offsets translate cleanly to Vue 3 or vanilla JS.",
};

const OVERVIEW_FAQS = [
  {
    question: "Can I customize this without editing code?",
    answer:
      "Yes. Open the Customize tab below to adjust Interval (ms), Strip Color, and Strip Count (4–12 curtains) with instant live replay, then copy your generated TSX. To swap the greeting list or place custom hero imagery inside the landing reveal, pass greetings or external image URLs in landingContent—hosted URLs stay directly inside your JSX.",
  },
  {
    question: "Does it work on both full-screen page loads and responsive mobile viewports?",
    answer:
      "Yes. By default SplitCurtainReveal renders full-bleed fixed over the viewport before fading out and calling onComplete, and ResizeObserver automatically scales greeting typography and progress bars across desktop and 390px mobile screens.",
  },
  {
    question: "Do I need extra animation libraries or specific framework versions?",
    answer:
      "Zero external packages are needed. Every wipe panel animates GPU transform opacity and CSS polygon clip-path inside standard React 18+ and Tailwind CSS.",
  },
  {
    question: "Is Split Curtain Reveal free?",
    answer:
      "No — Split Curtain Reveal is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const Preloader1Page = () => {
  const [intervalMs, setIntervalMs] = useState(700);
  const [stripColor, setStripColor] = useState("#f97316");
  const [stripCount, setStripCount] = useState(8);
  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [preloaderKey, setPreloaderKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Split Curtain Reveal — Multilingual Strip Preloader | AnimateKit";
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
    setIntervalMs(700);
    setStripColor("#f97316");
    setStripCount(8);
    setPreloaderKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Preloaders</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Split Curtain Reveal</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Multilingual greeting preloader that cycles across five languages before parting upwards in staggered vertical strips to reveal your hero canvas.
        </p>
      </div>

      {/* Preview / Code + Desktop / Mobile / Fullscreen Controls */}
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
              onClick={() => setPreloaderKey((k) => k + 1)}
              className="h-8 text-xs gap-1.5"
            >
              <Play className="h-3.5 w-3.5" /> Replay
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

      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame onReload={() => setPreloaderKey((k) => k + 1)}>
            {isFullscreen ? (
              <div className="w-full min-h-[540px] sm:min-h-[600px] rounded-2xl bg-[#111113]/5 flex items-center justify-center text-xs text-muted-foreground">
                Playing in Full Screen preview...
              </div>
            ) : viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden">
                <Preloader1
                  key={`${preloaderKey}-mobile`}
                  intervalMs={intervalMs}
                  stripColor={stripColor}
                  stripCount={stripCount}
                  contained
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <Preloader1
                key={`${preloaderKey}-desktop`}
                intervalMs={intervalMs}
                stripColor={stripColor}
                stripCount={stripCount}
                contained
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock code={generateCode(intervalMs, stripColor, stripCount)} language="tsx" />
        )}
      </div>

      {/* Overview | Customize Bar */}
      <div className="px-4 sm:px-6 md:px-8 pb-5 flex justify-center">
        <div
          role="tablist"
          aria-label="Component overview and settings"
          className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-lg shadow-black/20"
        >
          <button
            type="button"
            role="tab"
            aria-selected={lowerTab === "overview"}
            onClick={() => setLowerTab("overview")}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              lowerTab === "overview" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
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
              lowerTab === "customize" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Customize
          </button>
        </div>
      </div>

      {lowerTab === "overview" ? (
        <ProOverviewSection
          kicker="Multilingual Curtain Entrance"
          title="Split Curtain Reveal — Staggered Vertical Strip Intro"
          description="Cycles sequentially across five multilingual greetings with animated progress bars before parting upwards in staggered vertical curtain strips to reveal your landing stage."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between gap-3 mb-5">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Settings</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Interval (ms) <span className="text-primary ml-1 tabular-nums">{intervalMs}</span>
                </Label>
                <Slider
                  value={[intervalMs]}
                  onValueChange={([v]) => {
                    setIntervalMs(v);
                    setPreloaderKey((k) => k + 1);
                  }}
                  min={300}
                  max={1200}
                  step={50}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Strip Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={stripColor}
                    onChange={(e) => setStripColor(e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                  />
                  <Input value={stripColor} onChange={(e) => setStripColor(e.target.value)} className="h-8 text-xs font-mono flex-1" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Strip Count <span className="text-primary ml-1 tabular-nums">{stripCount}</span>
                </Label>
                <Slider
                  value={[stripCount]}
                  onValueChange={([v]) => {
                    setStripCount(v);
                    setPreloaderKey((k) => k + 1);
                  }}
                  min={4}
                  max={12}
                  step={1}
                />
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
          aria-label="Split Curtain Reveal full screen preview"
          className="fixed inset-0 z-50 bg-neutral-950 flex items-center justify-center p-0 sm:p-4"
        >
          <div className="fixed top-4 right-4 z-[60] flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreloaderKey((k) => k + 1)}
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
              <Preloader1
                key={`${preloaderKey}-fs-mobile`}
                intervalMs={intervalMs}
                stripColor={stripColor}
                stripCount={stripCount}
                contained
                forceMobile
                className="h-full min-h-0 rounded-none"
              />
            </div>
          ) : (
            <div className="w-full h-full overflow-hidden sm:rounded-2xl">
              <Preloader1
                key={`${preloaderKey}-fs-desktop`}
                intervalMs={intervalMs}
                stripColor={stripColor}
                stripCount={stripCount}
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

export default Preloader1Page;
