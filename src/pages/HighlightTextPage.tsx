import { useState, useEffect } from "react";
import HighlightText from "@/components/animations/HighlightText";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, RotateCcw } from "lucide-react";

const generateCode = (
  text: string,
  highlightColor: string,
  textColor: string,
  duration: number,
  delay: number,
  highlightHeight: number,
  fontSize: number,
  repeat: boolean,
  showDotGrid: boolean,
  backdropColor: string
) => `import { useState, useEffect, useRef } from "react";

interface HighlightTextProps {
  text: string;
  highlightColor?: string;
  textColor?: string;
  duration?: number;
  delay?: number;
  highlightHeight?: number;
  fontSize?: number;
  repeat?: boolean;
  showDotGrid?: boolean;
  backdropColor?: string;
}

const HighlightText = ({
  text,
  highlightColor = "${highlightColor}",
  textColor = "${textColor}",
  duration = ${duration},
  delay = ${delay},
  highlightHeight = ${highlightHeight},
  fontSize = ${fontSize},
  repeat = ${repeat},
  showDotGrid = ${showDotGrid},
  backdropColor = "${backdropColor}",
}: HighlightTextProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          if (!repeat) observer.disconnect();
        } else if (repeat) {
          setActive(false);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [repeat]);

  const highlightSpan = (
    <span
      ref={ref}
      className="relative inline font-bold font-['Space_Grotesk',sans-serif]"
      style={{ fontSize, color: textColor }}
    >
      <span
        className="absolute bottom-0 left-0 rounded-sm"
        style={{
          height: \`${highlightHeight}%\`,
          width: active ? "100%" : "0%",
          background: highlightColor,
          zIndex: 0,
          transition: \`width ${duration}s ease-out ${delay}s\`,
        }}
      />
      <span className="relative z-[1]">{text}</span>
    </span>
  );

  if (!showDotGrid) return highlightSpan;

  return (
    <div
      className="w-full min-h-[260px] rounded-xl border border-black/10 flex items-center justify-center p-8"
      style={{
        backgroundColor: backdropColor,
        backgroundImage: "radial-gradient(circle, rgba(56, 25, 11, 0.14) 1px, transparent 1px)",
        backgroundSize: "18px 18px",
      }}
    >
      {highlightSpan}
    </div>
  );
};
// Usage:
// <HighlightText text="${text}" />`;

const OVERVIEW_COMPATIBILITY = {
  packages: "Zero external dependencies — built purely with React hooks, IntersectionObserver, and CSS width transitions.",
  tailwind: "Works directly with Tailwind CSS v3.4+ and v4 utility classes.",
  fontsAndAliases: "Load Space Grotesk (Google Fonts) for display emphasis. Exports as a self-contained TSX file with zero workspace path aliases.",
  frameworks: "Written for React 18/19 + TypeScript. The IntersectionObserver trigger and dot-grid backdrop port cleanly to Vue 3 or plain HTML/CSS.",
};

const OVERVIEW_FAQS = [
  {
    question: "Can I customize this without editing code?",
    answer:
      "Yes. Open the Customize tab below to edit Text Content, Duration (0.3s–3s), Delay (0s–1s), Highlight Height (20%–100%), Font Size (16px–64px), Repeat on Scroll, Dots Background toggle, and live colors for Highlight, Text (#38190B default), and Canvas Backdrop (#FAF8F5 default) before copying your TSX code.",
  },
  {
    question: "How does the marker sweep trigger without causing text layout shift?",
    answer:
      "The colored highlighter bar sits absolutely positioned behind a z-1 text span, animating strictly horizontal width inside the inline anchor when IntersectionObserver detects it in view.",
  },
  {
    question: "Do I need extra animation libraries or specific framework versions?",
    answer:
      "No third-party animation or UI dependencies are needed—just React 18+ and Tailwind CSS, plus Space Grotesk loaded in your project CSS or head tag.",
  },
  {
    question: "Is Highlight Text free?",
    answer:
      "No — Highlight Text is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const HighlightTextPage = () => {
  const [text, setText] = useState("Highlight Me");
  const [highlightColor, setHighlightColor] = useState("#f97316");
  const [textColor, setTextColor] = useState("#38190B");
  const [duration, setDuration] = useState(1);
  const [delay, setDelay] = useState(0.2);
  const [highlightHeight, setHighlightHeight] = useState(40);
  const [fontSize, setFontSize] = useState(32);
  const [repeat, setRepeat] = useState(false);
  const [showDotGrid, setShowDotGrid] = useState(true);
  const [backdropColor, setBackdropColor] = useState("#FAF8F5");
  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [previewKey, setPreviewKey] = useState(0);
  const resetPreview = () => setPreviewKey((k) => k + 1);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Highlight Text — Animated Marker Sweep Effect | AnimateKit";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const resetDefaults = () => {
    setText("Highlight Me");
    setHighlightColor("#f97316");
    setTextColor("#38190B");
    setDuration(1);
    setDelay(0.2);
    setHighlightHeight(40);
    setFontSize(32);
    setRepeat(false);
    setShowDotGrid(true);
    setBackdropColor("#FAF8F5");
    resetPreview();
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">
          Text Animations
        </p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Highlight Text</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          An animated highlighter pen effect in warm #38190B espresso ink over a crisp editorial dot-grid stage.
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
            <HighlightText
              key={previewKey}
              text={text}
              highlightColor={highlightColor}
              textColor={textColor}
              duration={duration}
              delay={delay}
              highlightHeight={highlightHeight}
              fontSize={fontSize}
              repeat={repeat}
              showDotGrid={showDotGrid}
              backdropColor={backdropColor}
            />
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateCode(
              text,
              highlightColor,
              textColor,
              duration,
              delay,
              highlightHeight,
              fontSize,
              repeat,
              showDotGrid,
              backdropColor
            )}
            language="React / TypeScript"
          />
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
          kicker="Editorial Marker Sweep"
          title="Highlight Text — Animated Marker Sweep in Espresso Ink"
          description="Draws a smooth marker highlight horizontally behind Space Grotesk headlines on scroll entrance over an optional warm linen dot-grid stage."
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
                <Label className="text-xs text-muted-foreground">Duration <span className="text-primary ml-1">{duration}s</span></Label>
                <Slider value={[duration]} onValueChange={([v]) => { setDuration(v); resetPreview(); }} min={0.3} max={3} step={0.1} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Delay <span className="text-primary ml-1">{delay}s</span></Label>
                <Slider value={[delay]} onValueChange={([v]) => { setDelay(v); resetPreview(); }} min={0} max={1} step={0.1} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Highlight Height <span className="text-primary ml-1">{highlightHeight}%</span></Label>
                <Slider value={[highlightHeight]} onValueChange={([v]) => { setHighlightHeight(v); resetPreview(); }} min={20} max={100} step={5} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Font Size <span className="text-primary ml-1">{fontSize}px</span></Label>
                <Slider value={[fontSize]} onValueChange={([v]) => { setFontSize(v); resetPreview(); }} min={16} max={64} step={2} />
              </div>
              <div className="flex items-center gap-6">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground block">Repeat on Scroll</Label>
                  <Switch checked={repeat} onCheckedChange={(v) => { setRepeat(v); resetPreview(); }} />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground block">Dots Background</Label>
                  <Switch checked={showDotGrid} onCheckedChange={(v) => { setShowDotGrid(v); resetPreview(); }} />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Highlight Color</Label>
                <div className="flex items-center gap-3">
                  <input type="color" value={highlightColor} onChange={(e) => { setHighlightColor(e.target.value); resetPreview(); }} className="w-8 h-8 rounded border border-border cursor-pointer bg-transparent" />
                  <span className="text-xs font-mono text-muted-foreground">{highlightColor}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Text Color</Label>
                  <div className="flex items-center gap-3">
                    <input type="color" value={textColor} onChange={(e) => { setTextColor(e.target.value); resetPreview(); }} className="w-8 h-8 rounded border border-border cursor-pointer bg-transparent" />
                    <span className="text-xs font-mono text-muted-foreground">{textColor}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Canvas Color</Label>
                  <div className="flex items-center gap-3">
                    <input type="color" value={backdropColor} onChange={(e) => { setBackdropColor(e.target.value); resetPreview(); }} className="w-8 h-8 rounded border border-border cursor-pointer bg-transparent" />
                    <span className="text-xs font-mono text-muted-foreground">{backdropColor}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HighlightTextPage;
