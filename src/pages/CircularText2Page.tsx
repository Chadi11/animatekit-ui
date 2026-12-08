import { useState, useEffect } from "react";
import CircularText2 from "@/components/animations/CircularText2";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, RotateCcw } from "lucide-react";

const generateCode = (
  text: string,
  radius: number,
  speed: number,
  direction: string,
  color: string,
  fontSize: number,
  waveIntensity: number
) => `import { useMemo, useState, useEffect, useRef, useCallback } from "react";

interface CircularText2Props {
  text: string;
  radius?: number;
  speed?: number;
  direction?: "clockwise" | "counter-clockwise";
  color?: string;
  fontSize?: number;
  waveIntensity?: number;
}

const CircularText2 = ({
  text,
  radius = ${radius},
  speed = ${speed},
  direction = "${direction}",
  color = "${color}",
  fontSize = ${fontSize},
  waveIntensity = ${waveIntensity},
}: CircularText2Props) => {
  const chars = useMemo(() => text.split(""), [text]);
  const angleStep = 360 / chars.length;
  const size = radius * 2 + fontSize * 2;

  const [activeIndex, setActiveIndex] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  const startCycle = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    let idx = direction === "clockwise" ? 0 : chars.length - 1;
    intervalRef.current = setInterval(() => {
      setActiveIndex(idx);
      if (direction === "clockwise") {
        idx = (idx + 1) % chars.length;
      } else {
        idx = idx <= 0 ? chars.length - 1 : idx - 1;
      }
    }, speed);
  }, [speed, direction, chars.length]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (inView) startCycle();
    else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setActiveIndex(0);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [inView, startCycle]);

  return (
    <div
      ref={ref}
      className="relative"
      style={{ width: size, height: size }}
    >
      {chars.map((char, i) => {
        const dist = Math.min(
          Math.abs(i - activeIndex),
          chars.length - Math.abs(i - activeIndex)
        );
        const maxDist = 3;
        const factor = dist <= maxDist ? 1 - dist / (maxDist + 1) : 0;
        const scale = 1 + factor * (waveIntensity - 1);
        const opacity = 0.4 + factor * 0.6;

        return (
          <span
            key={i}
            className="absolute left-1/2 top-1/2 font-['JetBrains_Mono',monospace] font-bold"
            style={{
              fontSize,
              color,
              transform: \`translate(-50%, -50%) rotate(\${angleStep * i}deg) translateY(-${radius}px) scale(\${scale})\`,
              transformOrigin: "center center",
              opacity,
              transition: \`transform \${speed * 1.5}ms ease, opacity \${speed * 1.5}ms ease\`,
            }}
          >
            {char}
          </span>
        );
      })}
    </div>
  );
};
// Usage:
// <CircularText2 text="${text}" radius={${radius}} speed={${speed}} direction="${direction}" waveIntensity={${waveIntensity}} />`;


const OVERVIEW_COMPATIBILITY = {
  packages: "Zero external dependencies — runs purely with React hooks, IntersectionObserver, and CSS transform transitions.",
  tailwind: "Works with Tailwind CSS v3.4+ and v4 utility classes.",
  fontsAndAliases: "Load JetBrains Mono (Google Fonts) for crisp circular glyph spacing. Standalone TSX file with zero workspace path aliases.",
  frameworks: "Built for React 18/19 + TypeScript. The cyclic character distance falloff ports directly to Vue 3 or vanilla CSS transform loops.",
};

const OVERVIEW_FAQS = [
  {
    question: "Can I customize this without editing code?",
    answer:
      "Yes. Open the Customize tab below to edit Text Content, Radius (105px default), Wave Speed (130ms default), Font Size (28px default), Wave Intensity (1.8x default), Orbit Direction (Clockwise or Counter-clockwise), and Text Color before copying your TSX code.",
  },
  {
    question: "How does the circular wave pause automatically offscreen?",
    answer:
      "An IntersectionObserver tracks visibility with a 0.3 threshold so the timer only ticks when the ring is in view, saving CPU cycles offscreen.",
  },
  {
    question: "Do I need extra animation libraries or specific framework versions?",
    answer:
      "No extra animation packages are required—just React 18+ and Tailwind CSS with JetBrains Mono loaded in your typography setup.",
  },
  {
    question: "Is Circular Text 2 free?",
    answer:
      "No — Circular Text 2 is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const CircularText2Page = () => {
  const [text, setText] = useState("WAVE · ORBIT · TEXT · ");
  const [radius, setRadius] = useState(105);
  const [speed, setSpeed] = useState(130);
  const [direction, setDirection] = useState("clockwise");
  const [color, setColor] = useState("#f97316");
  const [fontSize, setFontSize] = useState(28);
  const [waveIntensity, setWaveIntensity] = useState(1.8);
  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [previewKey, setPreviewKey] = useState(0);
  const resetPreview = () => setPreviewKey((k) => k + 1);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Circular Text 2 — Orbiting Character Wave Ring | AnimateKit";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const resetDefaults = () => {
    setText("WAVE · ORBIT · TEXT · ");
    setRadius(105);
    setSpeed(130);
    setDirection("clockwise");
    setColor("#f97316");
    setFontSize(28);
    setWaveIntensity(1.8);
    resetPreview();
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">
          Text Animations
        </p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Circular Text 2</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          A wave of scale and opacity pulses around a circular text ring over a deep obsidian backdrop.
        </p>
      </div>

      <div className="px-4 sm:px-6 md:px-8 pb-4">
        <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v as "preview" | "code")} className="bg-secondary rounded-lg p-1 w-fit">
          <ToggleGroupItem value="preview" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5">
            <Eye className="h-3.5 w-3.5" /> Preview
          </ToggleGroupItem>
          <ToggleGroupItem value="code" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5">
            <Code className="h-3.5 w-3.5" /> Code
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame>
            <div className="w-full min-h-[340px] rounded-xl bg-black border border-white/10 flex items-center justify-center p-6 overflow-hidden">
              <CircularText2
                key={previewKey}
                text={text}
                radius={radius}
                speed={speed}
                direction={direction as "clockwise" | "counter-clockwise"}
                color={color}
                fontSize={fontSize}
                waveIntensity={waveIntensity}
              />
            </div>
          </PreviewFrame>
        ) : (
          <CodeBlock code={generateCode(text, radius, speed, direction, color, fontSize, waveIntensity)} language="React / TypeScript" />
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
          kicker="Radial Character Wave"
          title="Circular Text 2 — Orbiting Monospace Wave Ring"
          description="Sends a harmonic pulse of scale and luminosity traveling smoothly around a calibrated circular glyph ring set against a deep black backdrop."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-8">
          <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Settings</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Text Content</Label>
                <Input value={text} onChange={(e) => { setText(e.target.value); resetPreview(); }} className="bg-background font-mono text-sm" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Radius <span className="text-primary ml-1">{radius}px</span></Label>
                <Slider value={[radius]} onValueChange={([v]) => { setRadius(v); resetPreview(); }} min={50} max={200} step={5} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Wave Speed <span className="text-primary ml-1">{speed}ms</span></Label>
                <Slider value={[speed]} onValueChange={([v]) => { setSpeed(v); resetPreview(); }} min={20} max={200} step={5} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Font Size <span className="text-primary ml-1">{fontSize}px</span></Label>
                <Slider value={[fontSize]} onValueChange={([v]) => { setFontSize(v); resetPreview(); }} min={10} max={36} step={1} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Wave Intensity <span className="text-primary ml-1">{waveIntensity}x</span></Label>
                <Slider value={[waveIntensity * 10]} onValueChange={([v]) => { setWaveIntensity(v / 10); resetPreview(); }} min={10} max={30} step={1} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Direction</Label>
                <ToggleGroup type="single" value={direction} onValueChange={(v) => { if (v) { setDirection(v); resetPreview(); } }} className="justify-start">
                  <ToggleGroupItem value="clockwise" className="text-xs px-3 py-1">Clockwise</ToggleGroupItem>
                  <ToggleGroupItem value="counter-clockwise" className="text-xs px-3 py-1">Counter-clockwise</ToggleGroupItem>
                </ToggleGroup>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Text Color</Label>
                <div className="flex items-center gap-3">
                  <input type="color" value={color} onChange={(e) => { setColor(e.target.value); resetPreview(); }} className="w-8 h-8 rounded border border-border cursor-pointer bg-transparent" />
                  <span className="text-xs font-mono text-muted-foreground">{color}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CircularText2Page;
