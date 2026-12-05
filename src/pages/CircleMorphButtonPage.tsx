import { useState, useEffect } from "react";
import CircleMorphButton from "@/components/animations/CircleMorphButton";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw, RotateCw } from "lucide-react";

const generateCode = (
  label: string,
  buttonColor: string,
  textColor: string,
  circleColor: string,
  size: "sm" | "md" | "lg",
  durationMs: number
) => `import { useState, useEffect, useRef } from "react";

export interface CircleMorphButtonProps {
  label?: string;
  buttonColor?: string;
  textColor?: string;
  circleColor?: string;
  size?: "sm" | "md" | "lg";
  durationMs?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { height: 48, radius: 12, fontSize: 15, circleSize: 32, padOuter: 20, padCircle: 8, gap: 16, chevronSize: 14 },
  md: { height: 58, radius: 14, fontSize: 17, circleSize: 40, padOuter: 24, padCircle: 9, gap: 20, chevronSize: 16 },
  lg: { height: 68, radius: 16, fontSize: 19, circleSize: 46, padOuter: 28, padCircle: 11, gap: 24, chevronSize: 18 },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

const CircleMorphButton = ({
  label = ${JSON.stringify(label)},
  buttonColor = ${JSON.stringify(buttonColor)},
  textColor = ${JSON.stringify(textColor)},
  circleColor = ${JSON.stringify(circleColor)},
  size = ${JSON.stringify(size)},
  durationMs = ${durationMs},
  onClick,
  className = "",
}: CircleMorphButtonProps) => {
  const cfg = SIZE_CONFIG[size];
  const labelMeasureRef = useRef<HTMLSpanElement | null>(null);
  const [textWidth, setTextWidth] = useState(74);
  const [hovered, setHovered] = useState(false);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const progressRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const durationRef = useRef(durationMs);
  const lastPointerTypeRef = useRef<string>("mouse");

  durationRef.current = durationMs;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = labelMeasureRef.current;
    if (!el) return;
    const measure = () => {
      const next = Math.ceil(el.getBoundingClientRect().width);
      if (next > 0) setTextWidth(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [label, size]);

  useEffect(() => {
    targetRef.current = hovered ? 1 : 0;

    if (reducedMotion) {
      progressRef.current = targetRef.current;
      setProgress(targetRef.current);
      return;
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTimeRef.current = null;

    const tick = (now: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = now;
      const dt = Math.min(48, now - lastTimeRef.current);
      lastTimeRef.current = now;

      const target = targetRef.current;
      const current = progressRef.current;
      const step = dt / Math.max(160, durationRef.current);

      let next = current;
      if (target > current) next = Math.min(1, current + step);
      else if (target < current) next = Math.max(0, current - step);

      progressRef.current = next;
      setProgress(next);

      if (Math.abs(target - next) > 0.0005) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        progressRef.current = target;
        setProgress(target);
        rafRef.current = null;
      }
    };

    if (Math.abs(targetRef.current - progressRef.current) > 0.0005) {
      rafRef.current = requestAnimationFrame(tick);
    }

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [hovered, reducedMotion]);

  const totalWidth = cfg.padOuter + textWidth + cfg.gap + cfg.circleSize + cfg.padCircle;

  const textRestX = cfg.padOuter;
  const textHoveredX = cfg.padCircle + cfg.circleSize + cfg.gap;
  const tText = easeInOutCubic(progress);
  const currentTextX = lerp(textRestX, textHoveredX, tText);

  const rightRaw = Math.max(0, 1 - progress / 0.58);
  const rightScale = easeInOutCubic(rightRaw);
  const rightOpacity = Math.min(1, rightScale * 1.5);

  const leftRaw = Math.max(0, Math.min(1, (progress - 0.34) / 0.66));
  const leftScale = easeOutCubic(leftRaw);
  const leftOpacity = Math.min(1, leftScale * 1.5);

  const rightCircleX = totalWidth - cfg.padCircle - cfg.circleSize;
  const leftCircleX = cfg.padCircle;

  return (
    <button
      type="button"
      onPointerDown={(e) => {
        lastPointerTypeRef.current = e.pointerType || "mouse";
      }}
      onPointerEnter={(e) => {
        lastPointerTypeRef.current = e.pointerType || "mouse";
        if (e.pointerType !== "touch") setHovered(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "touch") setHovered(false);
      }}
      onFocus={() => {
        if (lastPointerTypeRef.current !== "touch") setHovered(true);
      }}
      onBlur={() => setHovered(false)}
      onClick={() => {
        if (lastPointerTypeRef.current === "touch") {
          setHovered((prev) => !prev);
        }
        onClick?.();
      }}
      className={\`relative inline-flex items-center cursor-pointer border-0 p-0 outline-none select-none overflow-hidden shadow-lg shadow-black/10 focus-visible:ring-2 focus-visible:ring-black/35 touch-manipulation \${className}\`}
      style={{
        width: totalWidth,
        height: cfg.height,
        borderRadius: cfg.radius,
        backgroundColor: buttonColor,
      }}
      aria-label={label}
    >
      <span
        ref={labelMeasureRef}
        aria-hidden="true"
        className="absolute opacity-0 pointer-events-none whitespace-nowrap font-medium tracking-[-0.015em]"
        style={{ fontSize: cfg.fontSize }}
      >
        {label}
      </span>

      <span
        aria-hidden="true"
        className="absolute top-1/2 rounded-full flex items-center justify-center pointer-events-none"
        style={{
          left: leftCircleX,
          width: cfg.circleSize,
          height: cfg.circleSize,
          backgroundColor: circleColor,
          color: textColor,
          opacity: leftOpacity,
          transform: \`translate3d(0, -50%, 0) scale(\${leftScale})\`,
        }}
      >
        <svg width={cfg.chevronSize} height={cfg.chevronSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9 6 15 12 9 18" />
        </svg>
      </span>

      <span
        aria-hidden="true"
        className="absolute top-1/2 left-0 whitespace-nowrap font-medium tracking-[-0.015em] pointer-events-none"
        style={{
          fontSize: cfg.fontSize,
          color: textColor,
          transform: \`translate3d(\${currentTextX}px, -50%, 0)\`,
        }}
      >
        {label}
      </span>

      <span
        aria-hidden="true"
        className="absolute top-1/2 rounded-full flex items-center justify-center pointer-events-none"
        style={{
          left: rightCircleX,
          width: cfg.circleSize,
          height: cfg.circleSize,
          backgroundColor: circleColor,
          color: textColor,
          opacity: rightOpacity,
          transform: \`translate3d(0, -50%, 0) scale(\${rightScale})\`,
        }}
      >
        <svg width={cfg.chevronSize} height={cfg.chevronSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9 6 15 12 9 18" />
        </svg>
      </span>
    </button>
  );
};

export default CircleMorphButton;`;

const propsData = [
  { name: "label", type: "string", default: '"Our work"', description: "Text label that glides horizontally across the coral button." },
  { name: "buttonColor", type: "string", default: '"#FF6E57"', description: "Background fill for the rounded-rectangle CTA body." },
  { name: "textColor", type: "string", default: '"#111113"', description: "Ink color for both the label text and chevron icon." },
  { name: "circleColor", type: "string", default: '"#FFFFFF"', description: "Fill color for the shrinking right and blooming left circles." },
  { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Scales container height, corner radius, typography, and circle diameter." },
  { name: "durationMs", type: "number", default: "460", description: "Duration in milliseconds for the shrink, label glide, and bloom cycle." },
  { name: "onClick", type: "() => void", default: "undefined", description: "Optional click handler fired on press." },
  { name: "className", type: "string", default: '""', description: "Additional Tailwind CSS utility classes on the button." },
];

const FAQ_ITEMS = [
  {
    q: "How do the two white circles scale smoothly in sequence?",
    a: "A single requestAnimationFrame timeline drives staggered cubic curves: the right circle shrinks from scale(1) to 0 over the first 58% of the transition while the label glides over, and the left circle blooms cleanly from tiny to full size across the remaining phase.",
  },
  {
    q: "Does the button width change or shift layout when hovered?",
    a: "No. CircleMorphButton measures the label via ResizeObserver and locks a symmetric fixed container width so both the resting and hovered alignments stay balanced with zero page jitter.",
  },
  {
    q: "Is the light studio dot-grid background part of the copied TSX code?",
    a: "No. The light dot-grid stage is strictly for this live preview. Copying from the Code tab outputs only the standalone CircleMorphButton component.",
  },
  {
    q: "What happens when the pointer leaves midway or on mobile tap?",
    a: "Leaving reverses the exact timeline from the current progress back to rest without jumping, and touch devices cleanly toggle on tap.",
  },
];

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

const CircleMorphButtonPage = () => {
  const [label, setLabel] = useState("Our work");
  const [buttonColor, setButtonColor] = useState("#FF6E57");
  const [textColor, setTextColor] = useState("#111113");
  const [circleColor, setCircleColor] = useState("#FFFFFF");
  const [size, setSize] = useState<"sm" | "md" | "lg">("md");
  const [durationMs, setDurationMs] = useState(460);
  const [showDotGrid, setShowDotGrid] = useState(true);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Circle Morph Button — React & Tailwind CSS Interactive CTA | AnimateKit";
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
    setLabel("Our work");
    setButtonColor("#FF6E57");
    setTextColor("#111113");
    setCircleColor("#FFFFFF");
    setSize("md");
    setDurationMs(460);
    setShowDotGrid(true);
  };

  const lightStageStyle = {
    backgroundColor: "#F5F5F7",
    backgroundImage: showDotGrid
      ? "radial-gradient(circle, rgba(20, 20, 22, 0.14) 1px, transparent 1px)"
      : "none",
    backgroundSize: "18px 18px",
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Buttons</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Circle Morph Button</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Crisp coral-salmon CTA where the right chevron circle smoothly shrinks down as the label glides across and a fresh circle grows smoothly to full scale on the opposite side.
        </p>
      </div>

      {/* Preview / Code + Viewport & Full Screen Bar */}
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

      {/* Preview Canvas (with preview-only Dot Grid Stage) OR Exported Button-Only Code */}
      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <div
            className={`transition-all duration-300 ${
              viewportMode === "mobile" ? "max-w-[390px] mx-auto" : "w-full"
            }`}
          >
            <div className="rounded-xl border border-border overflow-hidden bg-card shadow-2xl shadow-black/30">
              <div className="flex items-center gap-2 px-4 py-3 bg-secondary/50 border-b border-border">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-destructive/60" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
                  <div className="w-2.5 h-2.5 rounded-full bg-orange-500/60" />
                </div>
                <div className="flex-1 flex justify-center min-w-0">
                  <div className="px-4 py-1 rounded-md bg-background/50 text-[10px] font-mono text-muted-foreground min-w-0 sm:min-w-[200px] max-w-full text-center truncate">
                    animatekit.dev/preview
                  </div>
                </div>
                <div className="w-12 flex justify-end">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setKey((k) => k + 1)}
                    className="h-6 w-6"
                    title="Replay animation"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <div
                key={key}
                className="relative overflow-hidden flex flex-col items-center justify-center min-h-[280px] sm:min-h-[340px] p-6 sm:p-10"
                style={lightStageStyle}
              >
                <CircleMorphButton
                  label={label}
                  buttonColor={buttonColor}
                  textColor={textColor}
                  circleColor={circleColor}
                  size={size}
                  durationMs={durationMs}
                />
              </div>
            </div>
          </div>
        ) : (
          <CodeBlock
            code={generateCode(label, buttonColor, textColor, circleColor, size, durationMs)}
            language="tsx"
          />
        )}
      </div>

      {/* Overview | Customize Bar */}
      <div className="px-4 sm:px-6 md:px-8 pb-5 flex justify-center">
        <div
          className="inline-flex items-center rounded-2xl p-1.5 shadow-xl"
          style={{ backgroundColor: "#141416" }}
          role="tablist"
          aria-label="Component documentation and customization"
        >
          <button
            type="button"
            role="tab"
            aria-selected={lowerTab === "overview"}
            onClick={() => setLowerTab("overview")}
            className="px-5 py-2.5 rounded-xl text-[13px] font-medium transition-colors"
            style={{
              backgroundColor: lowerTab === "overview" ? "#F44B23" : "transparent",
              color: lowerTab === "overview" ? "#FFFFFF" : "rgba(255,255,255,0.72)",
            }}
          >
            Overview
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lowerTab === "customize"}
            onClick={() => setLowerTab("customize")}
            className="px-5 py-2.5 rounded-xl text-[13px] font-medium transition-colors"
            style={{
              backgroundColor: lowerTab === "customize" ? "#F44B23" : "transparent",
              color: lowerTab === "customize" ? "#FFFFFF" : "rgba(255,255,255,0.72)",
            }}
          >
            Customize
          </button>
        </div>
      </div>

      {lowerTab === "overview" ? (
        <article className="px-4 sm:px-6 md:px-8 pb-6 space-y-6">
          <script type="application/ld+json">{JSON.stringify(FAQ_JSON_LD)}</script>

          <section className="rounded-xl border border-border bg-card p-6 space-y-5">
            <div className="space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-widest text-primary">
                Symmetric Shrink &amp; Regrow Choreography
              </p>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Circle Morph Button — React &amp; Tailwind CSS Swap CTA Component
              </h2>
              <p className="text-sm text-[#B5B5BD] leading-relaxed max-w-3xl">
                Crafted for agency showcases and crisp product CTAs, Circle Morph Button smoothly collapses the trailing white circle while translating the label across to clear space for an emerging left circle that scales up effortlessly.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Staggered Scale Swap</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Right circle contraction overlaps cleanly with the label glide before the left circle smoothly expands from a pinpoint up to full diameter.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Zero Layout Shift</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Fixed outer width auto-measured from label width guarantees mirror-symmetric padding in both rest and hovered states.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Pure Hardware Motion</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Animates strictly GPU transforms and opacity via requestAnimationFrame with reversible mid-flight exit and reduced-motion support.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                Technical Q&amp;A
              </p>
              <h3 className="text-lg font-semibold text-white">Frequently Asked Questions</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FAQ_ITEMS.map((faq) => (
                <div key={faq.q} className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                  <h4 className="text-xs font-semibold text-white leading-snug">{faq.q}</h4>
                  <p className="text-xs text-[#B5B5BD] leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        </article>
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Settings</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Button Label</Label>
                <Input
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  maxLength={32}
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Size</Label>
                <ToggleGroup
                  type="single"
                  value={size}
                  onValueChange={(v) => v && setSize(v as "sm" | "md" | "lg")}
                  className="bg-secondary rounded-lg p-1 w-fit"
                >
                  {(["sm", "md", "lg"] as const).map((s) => (
                    <ToggleGroupItem
                      key={s}
                      value={s}
                      className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3.5 py-1 text-xs uppercase rounded-md"
                    >
                      {s}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Button Fill Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={buttonColor}
                    onChange={(e) => setButtonColor(e.target.value)}
                    className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer"
                  />
                  <Input
                    value={buttonColor}
                    onChange={(e) => setButtonColor(e.target.value)}
                    className="h-8 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Text &amp; Chevron Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer"
                  />
                  <Input
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="h-8 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Circle Fill Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={circleColor}
                    onChange={(e) => setCircleColor(e.target.value)}
                    className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer"
                  />
                  <Input
                    value={circleColor}
                    onChange={(e) => setCircleColor(e.target.value)}
                    className="h-8 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Morph Duration <span className="text-primary ml-1 tabular-nums">{durationMs}ms</span>
                </Label>
                <Slider
                  value={[durationMs]}
                  onValueChange={([v]) => setDurationMs(v)}
                  min={240}
                  max={840}
                  step={20}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Preview Dot Grid Stage (Preview Only)</Label>
                <div className="flex items-center gap-3 h-8">
                  <Switch checked={showDotGrid} onCheckedChange={setShowDotGrid} />
                  <span className="text-xs text-muted-foreground">
                    {showDotGrid ? "Visible in preview" : "Solid light surface"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="px-4 sm:px-6 md:px-8 pb-8">
        <PropsTable props={propsData} />
      </div>

      {/* Full Screen Preview Modal */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto"
          style={lightStageStyle}
          role="dialog"
          aria-modal="true"
          aria-label="Full screen button preview"
        >
          <div className="fixed top-4 right-4 z-50">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsFullscreen(false)}
              className="bg-white/95 hover:bg-white text-neutral-900 border border-black/10 shadow-lg gap-1.5 text-xs"
            >
              <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
            </Button>
          </div>
          <div className="flex-1 flex items-center justify-center p-6 min-h-screen">
            <CircleMorphButton
              label={label}
              buttonColor={buttonColor}
              textColor={textColor}
              circleColor={circleColor}
              size={size}
              durationMs={durationMs}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CircleMorphButtonPage;
