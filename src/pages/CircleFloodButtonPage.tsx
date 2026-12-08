import { useState, useEffect } from "react";
import CircleFloodButton from "@/components/animations/CircleFloodButton";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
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
  floodColor: string,
  textColor: string,
  borderColor: string,
  size: "sm" | "md" | "lg",
  durationMs: number
) => `import { useState, useEffect, useRef } from "react";

export interface CircleFloodButtonProps {
  label?: string;
  buttonColor?: string;
  floodColor?: string;
  textColor?: string;
  borderColor?: string;
  size?: "sm" | "md" | "lg";
  durationMs?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CONFIG: Record<
  "sm" | "md" | "lg",
  {
    heightClass: string;
    padClass: string;
    gapClass: string;
    textClass: string;
    orbPx: number;
    padRightPx: number;
    arrowPx: number;
  }
> = {
  sm: { heightClass: "h-[40px]", padClass: "pl-4 pr-[4px]", gapClass: "gap-3", textClass: "text-[13px]", orbPx: 30, padRightPx: 4, arrowPx: 14 },
  md: { heightClass: "h-[48px]", padClass: "pl-6 pr-[5px]", gapClass: "gap-4", textClass: "text-[15px]", orbPx: 36, padRightPx: 5, arrowPx: 16 },
  lg: { heightClass: "h-[56px]", padClass: "pl-7 pr-[6px]", gapClass: "gap-5", textClass: "text-[16.5px]", orbPx: 42, padRightPx: 6, arrowPx: 18 },
};

export const CircleFloodButton = ({
  label = ${JSON.stringify(label)},
  buttonColor = ${JSON.stringify(buttonColor)},
  floodColor = ${JSON.stringify(floodColor)},
  textColor = ${JSON.stringify(textColor)},
  borderColor = ${JSON.stringify(borderColor)},
  size = ${JSON.stringify(size)},
  durationMs = ${durationMs},
  onClick,
  className = "",
}: CircleFloodButtonProps) => {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  const [hovered, setHovered] = useState(false);
  const [buttonWidth, setButtonWidth] = useState(168);
  const [reducedMotion, setReducedMotion] = useState(false);

  const cfg = SIZE_CONFIG[size];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = buttonRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setButtonWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [label, size]);

  const floodScale = Math.max(5.5, (buttonWidth * 2.2) / cfg.orbPx);

  return (
    <button
      ref={buttonRef}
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
      aria-label={label}
      style={{
        backgroundColor: buttonColor,
        borderColor,
        color: textColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={\`relative overflow-hidden rounded-full border \${cfg.heightClass} \${cfg.padClass} \${cfg.gapClass} inline-flex items-center justify-between whitespace-nowrap shrink-0 select-none cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D00] focus-visible:ring-offset-2 \${className}\`}
    >
      <span
        aria-hidden="true"
        style={{
          width: \`\${cfg.orbPx}px\`,
          height: \`\${cfg.orbPx}px\`,
          right: \`\${cfg.padRightPx}px\`,
          top: "50%",
          backgroundColor: floodColor,
          transformOrigin: "50% 50%",
          transform: hovered
            ? \`translate3d(0, -50%, 0) scale(\${floodScale.toFixed(2)})\`
            : "translate3d(0, -50%, 0) scale(1)",
          transition: reducedMotion
            ? "none"
            : \`transform \${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1)\`,
          willChange: "transform",
        }}
        className="pointer-events-none absolute rounded-full z-0"
      />

      <span className={\`relative z-10 font-medium tracking-[-0.015em] leading-none \${cfg.textClass}\`}>
        {label}
      </span>

      <span
        aria-hidden="true"
        style={{ width: \`\${cfg.orbPx}px\`, height: \`\${cfg.orbPx}px\` }}
        className="relative z-10 rounded-full flex items-center justify-center shrink-0"
      >
        <svg
          width={cfg.arrowPx}
          height={cfg.arrowPx}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            transform: hovered && !reducedMotion ? "translate3d(1.5px, -1.5px, 0)" : "translate3d(0, 0, 0)",
            transition: reducedMotion ? "none" : \`transform \${Math.round(durationMs * 0.65)}ms cubic-bezier(0.22, 1, 0.36, 1)\`,
          }}
        >
          <path d="M7 17L17 7" />
          <path d="M8 7h9v9" />
        </svg>
      </span>
    </button>
  );
};

export default CircleFloodButton;`;

const propsData = [
  { name: "label", type: "string", default: '"Let\'s Talk"', description: "Text label anchored on the left side of the capsule." },
  { name: "buttonColor", type: "string", default: '"#0A0A0A"', description: "Resting dark pill background behind the label." },
  { name: "floodColor", type: "string", default: '"#FF4D00"', description: "Vermilion orb color that expands smoothly across the entire pill on hover." },
  { name: "textColor", type: "string", default: '"#FFFFFF"', description: "Foreground color shared by the label and diagonal arrow icon." },
  { name: "borderColor", type: "string", default: '"#0A0A0A"', description: "Crisp 1px outer hairline border retained throughout the flood state." },
  { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls pill height, orb diameter, typography, and horizontal spacing." },
  { name: "durationMs", type: "number", default: "900", description: "Transition duration in ms for the radial circle expansion." },
  { name: "onClick", type: "() => void", default: "undefined", description: "Optional click handler fired on activation." },
  { name: "className", type: "string", default: '""', description: "Additional Tailwind utility classes on the button wrapper." },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "Zero external dependencies — uses pure React state, ResizeObserver, inline SVG arrow icon, and CSS transforms.",
  tailwind: "Compatible with Tailwind CSS v3.4+ and v4 utility classes.",
  fontsAndAliases: "Inherits your project font stack automatically. Copy directly into any component file with zero path aliases.",
  frameworks: "Written for React 18/19 + TypeScript. The width-measured orb scale factor ports cleanly to Vue 3 or vanilla CSS buttons.",
};

const OVERVIEW_FAQS = [
  {
    question: "Can I customize this without editing code?",
    answer:
      "Yes. Open the Customize tab below to edit Button Label, Size (sm, md, lg), Resting Pill Color, Circle & Hover Flood Color, Label & Arrow Color, Outer Border Color, Flood Duration (ms), and toggle the preview stage dot grid before copying your TSX code.",
  },
  {
    question: "How does the trailing arrow circle flood edge-to-edge while preserving the dark border?",
    answer:
      "A ResizeObserver computes the exact radial scale needed from live pill width, while the 1px border stays on the outer overflow-hidden capsule wrapper above a z-0 expanding orb—keeping the outline razor-sharp at every label length.",
  },
  {
    question: "Do I need extra libraries or get the preview dot grid included in exported code?",
    answer:
      "No extra packages are required, and the Code tab exports only the standalone CircleFloodButton component without the white dot-grid preview stage.",
  },
  {
    question: "Is Circle Flood Button free?",
    answer:
      "No — Circle Flood Button is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: OVERVIEW_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

const CircleFloodButtonPage = () => {
  const [label, setLabel] = useState("Let's Talk");
  const [buttonColor, setButtonColor] = useState("#0A0A0A");
  const [floodColor, setFloodColor] = useState("#FF4D00");
  const [textColor, setTextColor] = useState("#FFFFFF");
  const [borderColor, setBorderColor] = useState("#0A0A0A");
  const [size, setSize] = useState<"sm" | "md" | "lg">("md");
  const [durationMs, setDurationMs] = useState(900);
  const [showDotGrid, setShowDotGrid] = useState(true);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Circle Flood Button — React & Tailwind Radial Orb CTA | AnimateKit";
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
    setLabel("Let's Talk");
    setButtonColor("#0A0A0A");
    setFloodColor("#FF4D00");
    setTextColor("#FFFFFF");
    setBorderColor("#0A0A0A");
    setSize("md");
    setDurationMs(900);
    setShowDotGrid(true);
  };

  const stageStyle = {
    backgroundColor: "#FAFAFA",
    backgroundImage: showDotGrid
      ? "radial-gradient(circle, rgba(10, 10, 10, 0.12) 1px, transparent 1px)"
      : "none",
    backgroundSize: "18px 18px",
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Buttons</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Circle Flood Button</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Sleek black capsule CTA with an inset vermilion arrow circle that expands radially on hover to flood the entire pill cleanly inside a crisp hairline border.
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

      {/* Preview Canvas OR Copyable Code */}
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
                    title="Reload preview"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <div
                key={key}
                className="relative overflow-hidden flex flex-col items-center justify-center min-h-[280px] sm:min-h-[340px] p-6 sm:p-10"
                style={stageStyle}
              >
                <CircleFloodButton
                  label={label}
                  buttonColor={buttonColor}
                  floodColor={floodColor}
                  textColor={textColor}
                  borderColor={borderColor}
                  size={size}
                  durationMs={durationMs}
                />
              </div>
            </div>
          </div>
        ) : (
          <CodeBlock
            code={generateCode(label, buttonColor, floodColor, textColor, borderColor, size, durationMs)}
            language="tsx"
          />
        )}
      </div>

      {/* Overview | Customize Bar */}
      <div className="px-4 sm:px-6 md:px-8 pb-5 flex justify-center">
        <div
          className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-lg shadow-black/20"
          role="tablist"
          aria-label="Component documentation and customization"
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
          kicker="Radial Orb Expansion Mechanics"
          title="Circle Flood Button — React & Tailwind CSS Radial Pill CTA"
          description="Built for hero calls-to-action and studio contact triggers, Circle Flood Button turns the trailing vermilion arrow orb into an expanding radial flood fill that smoothly covers the entire pill on hover while keeping crisp typography and a razor-sharp outer border."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
          schemaJsonLd={FAQ_JSON_LD}
        />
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
                <Label className="text-xs text-muted-foreground">Resting Pill Color</Label>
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
                <Label className="text-xs text-muted-foreground">Circle &amp; Hover Flood Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={floodColor}
                    onChange={(e) => setFloodColor(e.target.value)}
                    className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer"
                  />
                  <Input
                    value={floodColor}
                    onChange={(e) => setFloodColor(e.target.value)}
                    className="h-8 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Label &amp; Arrow Color</Label>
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
                <Label className="text-xs text-muted-foreground">Outer Border Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={borderColor}
                    onChange={(e) => setBorderColor(e.target.value)}
                    className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer"
                  />
                  <Input
                    value={borderColor}
                    onChange={(e) => setBorderColor(e.target.value)}
                    className="h-8 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Flood Duration <span className="text-primary ml-1 tabular-nums">{durationMs}ms</span>
                </Label>
                <Slider
                  value={[durationMs]}
                  onValueChange={([v]) => setDurationMs(v)}
                  min={220}
                  max={1400}
                  step={20}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">White Stage Dot Grid (Preview Only)</Label>
                <div className="flex items-center gap-3 h-8">
                  <Switch checked={showDotGrid} onCheckedChange={setShowDotGrid} />
                  <span className="text-xs text-muted-foreground">
                    {showDotGrid ? "Subtle dot grid" : "Clean solid white"}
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
          style={stageStyle}
          role="dialog"
          aria-modal="true"
          aria-label="Full screen Circle Flood Button preview"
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
            <CircleFloodButton
              label={label}
              buttonColor={buttonColor}
              floodColor={floodColor}
              textColor={textColor}
              borderColor={borderColor}
              size={size}
              durationMs={durationMs}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CircleFloodButtonPage;
