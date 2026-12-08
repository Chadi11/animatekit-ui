import { useState, useEffect } from "react";
import LiquidDomeButton from "@/components/animations/LiquidDomeButton";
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

const generateCode = (opts: {
  label: string;
  hoverLabel: string;
  buttonColor: string;
  textColor: string;
  hoverFillColor: string;
  hoverTextColor: string;
  borderColor: string;
  size: "sm" | "md" | "lg";
  elasticity: number;
}) => `import { useState, useEffect, useRef } from "react";

export interface LiquidDomeButtonProps {
  label?: string;
  hoverLabel?: string;
  buttonColor?: string;
  textColor?: string;
  hoverFillColor?: string;
  hoverTextColor?: string;
  borderColor?: string;
  size?: "sm" | "md" | "lg";
  elasticity?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_STYLES: Record<"sm" | "md" | "lg", { heightClass: string; lineHeightPx: number; textClass: string }> = {
  sm: { heightClass: "min-h-[38px] px-5", lineHeightPx: 14, textClass: "text-[11px]" },
  md: { heightClass: "min-h-[44px] px-7", lineHeightPx: 15, textClass: "text-[11.5px]" },
  lg: { heightClass: "min-h-[52px] px-9", lineHeightPx: 16, textClass: "text-[12.5px]" },
};

export const LiquidDomeButton = ({
  label = ${JSON.stringify(opts.label)},
  hoverLabel = ${JSON.stringify(opts.hoverLabel)},
  buttonColor = ${JSON.stringify(opts.buttonColor)},
  textColor = ${JSON.stringify(opts.textColor)},
  hoverFillColor = ${JSON.stringify(opts.hoverFillColor)},
  hoverTextColor = ${JSON.stringify(opts.hoverTextColor)},
  borderColor = ${JSON.stringify(opts.borderColor)},
  size = ${JSON.stringify(opts.size)},
  elasticity = ${opts.elasticity},
  onClick,
  className = "",
}: LiquidDomeButtonProps) => {
  const [hovered, setHovered] = useState(false);
  const [bounceToggle, setBounceToggle] = useState<0 | 1 | 2>(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const lastPointerTypeRef = useRef<string>("mouse");

  const cfg = SIZE_STYLES[size];
  const displayHoverLabel = hoverLabel?.trim() ? hoverLabel : label;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const triggerBounce = () => {
    if (!reducedMotion) setBounceToggle((prev) => (prev === 1 ? 2 : 1));
  };

  const scaleXPeak = (1 + 0.065 * elasticity).toFixed(3);
  const scaleYDip = Math.max(0.84, 1 - 0.08 * elasticity).toFixed(3);
  const scaleXRebound = Math.max(0.92, 1 - 0.03 * elasticity).toFixed(3);
  const scaleYRebound = (1 + 0.045 * elasticity).toFixed(3);
  const squishAnimName =
    bounceToggle === 1 ? "chadi-ldb-fluffy-a" : bounceToggle === 2 ? "chadi-ldb-fluffy-b" : "none";

  return (
    <>
      <style>{\`
        @keyframes chadi-ldb-fluffy-a {
          0% { transform: scale3d(1, 1, 1); }
          28% { transform: scale3d(var(--ldb-sx1, 1.075), var(--ldb-sy1, 0.908), 1); }
          56% { transform: scale3d(var(--ldb-sx2, 0.966), var(--ldb-sy2, 1.052), 1); }
          78% { transform: scale3d(1.02, 0.985, 1); }
          100% { transform: scale3d(1, 1, 1); }
        }
        @keyframes chadi-ldb-fluffy-b {
          0% { transform: scale3d(1, 1, 1); }
          28% { transform: scale3d(var(--ldb-sx1, 1.075), var(--ldb-sy1, 0.908), 1); }
          56% { transform: scale3d(var(--ldb-sx2, 0.966), var(--ldb-sy2, 1.052), 1); }
          78% { transform: scale3d(1.02, 0.985, 1); }
          100% { transform: scale3d(1, 1, 1); }
        }
      \`}</style>
      <button
        type="button"
        onPointerDown={(e) => { lastPointerTypeRef.current = e.pointerType || "mouse"; }}
        onPointerEnter={(e) => {
          lastPointerTypeRef.current = e.pointerType || "mouse";
          if (e.pointerType !== "touch") { setHovered(true); triggerBounce(); }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "touch") { setHovered(false); triggerBounce(); }
        }}
        onFocus={() => {
          if (lastPointerTypeRef.current !== "touch") { setHovered(true); triggerBounce(); }
        }}
        onBlur={() => setHovered(false)}
        onClick={() => {
          if (lastPointerTypeRef.current === "touch") { setHovered((p) => !p); triggerBounce(); }
          onClick?.();
        }}
        aria-label={label}
        style={{
          backgroundColor: buttonColor,
          borderColor,
          fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
          "--ldb-sx1": scaleXPeak,
          "--ldb-sy1": scaleYDip,
          "--ldb-sx2": scaleXRebound,
          "--ldb-sy2": scaleYRebound,
          animation: bounceToggle > 0 && !reducedMotion ? \`\${squishAnimName} 520ms cubic-bezier(0.22, 1, 0.36, 1)\` : "none",
        } as React.CSSProperties}
        className={\`relative overflow-hidden rounded-full border-[1.5px] \${cfg.heightClass} \${cfg.textClass} inline-flex items-center justify-center uppercase font-bold tracking-[0.06em] whitespace-nowrap shrink-0 select-none cursor-pointer touch-manipulation \${className}\`}
      >
        <span
          aria-hidden="true"
          style={{
            backgroundColor: hoverFillColor,
            transformOrigin: "26% 100%",
            transform: hovered ? "translate3d(0, 0, 0) scale(1.22)" : "translate3d(-14%, 104%, 0) scale(0.42)",
            transition: reducedMotion ? "opacity 140ms ease" : "transform 460ms cubic-bezier(0.32, 1.32, 0.54, 1)",
            opacity: reducedMotion ? (hovered ? 1 : 0) : 1,
          }}
          className="pointer-events-none absolute -bottom-[115%] -left-[22%] w-[148%] h-[230%] rounded-[50%]"
        />
        <span style={{ height: \`\${cfg.lineHeightPx}px\`, lineHeight: \`\${cfg.lineHeightPx}px\` }} className="relative z-10 overflow-hidden flex flex-col items-center justify-start">
          <span
            style={{
              color: textColor,
              height: \`\${cfg.lineHeightPx}px\`,
              transform: hovered ? "translate3d(0, -125%, 0)" : "translate3d(0, 0, 0)",
              transition: reducedMotion ? "opacity 120ms ease" : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="block"
          >
            {label}
          </span>
          <span
            aria-hidden="true"
            style={{
              color: hoverTextColor,
              height: \`\${cfg.lineHeightPx}px\`,
              transform: hovered ? "translate3d(0, -100%, 0)" : "translate3d(0, 25%, 0)",
              transition: reducedMotion ? "opacity 120ms ease" : "transform 380ms cubic-bezier(0.34, 1.4, 0.64, 1)",
            }}
            className="block"
          >
            {displayHoverLabel}
          </span>
        </span>
      </button>
    </>
  );
};

export default LiquidDomeButton;`;

const propsData = [
  { name: "label", type: "string", default: '"Book a Call"', description: "Primary uppercase label centered at rest inside the pill button." },
  { name: "hoverLabel", type: "string", default: '"Book a Call"', description: "Label that rolls up cleanly from below on hover; falls back to label if omitted." },
  { name: "buttonColor", type: "string", default: '"#38190B"', description: "Resting espresso background fill of the button." },
  { name: "textColor", type: "string", default: '"#FFFFFF"', description: "Ink color of the resting label rolling upward." },
  { name: "hoverFillColor", type: "string", default: '"#FFFFFF"', description: "Fill color of the bottom-left liquid dome rising to flood the pill." },
  { name: "hoverTextColor", type: "string", default: '"#38190B"', description: "Ink color of the incoming label rising into the center." },
  { name: "borderColor", type: "string", default: '"#38190B"', description: "Outer 1.5px stroke outline around the pill capsule." },
  { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls button height, horizontal padding, and typography size." },
  { name: "elasticity", type: "number", default: "1.15", description: "Scales the rubbery squash-and-rebound keyframe intensity on hover enter and leave." },
  { name: "onClick", type: "() => void", default: "undefined", description: "Optional press handler triggered on click or tap." },
];

const FAQ_ITEMS = [
  {
    q: "How does the liquid dome rise from the lower edge instead of the center?",
    a: "An oversized circular layer rests just below the lower-left edge with transformOrigin anchored at 26% 100%, scaling cleanly upward on hover to saturate the capsule smoothly along a curved meniscus.",
  },
  {
    q: "Why does the button flex softly on both mouse enter and leave?",
    a: "Hover enter and leave alternate between two identical keyframe aliases (chadi-ldb-fluffy-a and chadi-ldb-fluffy-b), re-triggering the CSS rubber squash-and-rebound spring reliably without remounting DOM nodes.",
  },
  {
    q: "Can I show a different label when the liquid fill completes?",
    a: "Yes. Pass hoverLabel to switch copy mid-roll (for example Book a Call rolling into Let's Talk) while matching colors cleanly.",
  },
  {
    q: "Is the warm linen preview backdrop part of the copied code?",
    a: "No. The #EFEBE6 linen preview canvas is only used on this showcase stage; copying from Code outputs purely the standalone LiquidDomeButton component.",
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

const LiquidDomeButtonPage = () => {
  const [label, setLabel] = useState("Book a Call");
  const [hoverLabel, setHoverLabel] = useState("Book a Call");
  const [buttonColor, setButtonColor] = useState("#38190B");
  const [textColor, setTextColor] = useState("#FFFFFF");
  const [hoverFillColor, setHoverFillColor] = useState("#FFFFFF");
  const [hoverTextColor, setHoverTextColor] = useState("#38190B");
  const [borderColor, setBorderColor] = useState("#38190B");
  const [size, setSize] = useState<"sm" | "md" | "lg">("md");
  const [elasticity, setElasticity] = useState(1.15);
  const [warmLinenStage, setWarmLinenStage] = useState(true);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Liquid Dome Button — Elastic Edge Fill CTA | AnimateKit";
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
    setLabel("Book a Call");
    setHoverLabel("Book a Call");
    setButtonColor("#38190B");
    setTextColor("#FFFFFF");
    setHoverFillColor("#FFFFFF");
    setHoverTextColor("#38190B");
    setBorderColor("#38190B");
    setSize("md");
    setElasticity(1.15);
    setWarmLinenStage(true);
  };

  const stageStyle = warmLinenStage
    ? { backgroundColor: "#EFEBE6" }
    : {
        backgroundColor: "#F5F5F7",
        backgroundImage: "radial-gradient(circle, rgba(20, 20, 22, 0.14) 1px, transparent 1px)",
        backgroundSize: "18px 18px",
      };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Buttons</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Liquid Dome Button</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Extracted straight from the Elastic Morph hero Book a Call pill: an espresso button with an off-center bottom-edge rising liquid dome fill, dual-layer text roll, and rubbery squash-and-rebound physics.
        </p>
      </div>

      {/* Preview / Code + Viewport / Full Screen Bar */}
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
          <div className={`transition-all duration-300 ${viewportMode === "mobile" ? "max-w-[390px] mx-auto" : "w-full"}`}>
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
                  <Button variant="ghost" size="icon" onClick={() => setKey((k) => k + 1)} className="h-6 w-6" title="Replay animation">
                    <RotateCw className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <div
                key={key}
                className="relative overflow-hidden flex flex-col items-center justify-center min-h-[280px] sm:min-h-[340px] p-6 sm:p-10"
                style={stageStyle}
              >
                <LiquidDomeButton
                  label={label}
                  hoverLabel={hoverLabel}
                  buttonColor={buttonColor}
                  textColor={textColor}
                  hoverFillColor={hoverFillColor}
                  hoverTextColor={hoverTextColor}
                  borderColor={borderColor}
                  size={size}
                  elasticity={elasticity}
                />
              </div>
            </div>
          </div>
        ) : (
          <CodeBlock
            code={generateCode({
              label,
              hoverLabel,
              buttonColor,
              textColor,
              hoverFillColor,
              hoverTextColor,
              borderColor,
              size,
              elasticity,
            })}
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
                Bottom-Edge Dome Fill &amp; Elastic Rebound
              </p>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Liquid Dome Button — React &amp; Tailwind CSS Tactile CTA
              </h2>
              <p className="text-sm text-[#B5B5BD] leading-relaxed max-w-3xl">
                Built around warm editorial contrast and tactile elasticity, Liquid Dome Button rises an off-center dome wave smoothly from the lower border edge while rolling the label vertically and flexing the pill shell cleanly on enter and exit.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Off-Center Liquid Meniscus</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  A curved circular layer anchored along the bottom-left border sweeps upward smoothly to flood the capsule without harsh linear edges.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Dual-Layer Label Roll</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Masked vertical text tracks translate the resting copy upward while springing fresh contrasting copy seamlessly into the center.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Fluffy Squash Bounce</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Alternating CSS scale3d keyframes flex the entire capsule horizontally and vertically on every hover entry and leave.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-6 space-y-4">
            <h3 className="text-lg font-semibold text-white">Frequently Asked Questions</h3>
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
                <Label className="text-xs text-muted-foreground">Resting Label</Label>
                <Input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={32} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hovered Label</Label>
                <Input value={hoverLabel} onChange={(e) => setHoverLabel(e.target.value)} maxLength={32} className="h-8 text-xs" />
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
                    <ToggleGroupItem key={s} value={s} className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3.5 py-1 text-xs uppercase rounded-md">
                      {s}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs text-muted-foreground">Elasticity Bounce</Label>
                  <span className="text-xs font-mono text-primary tabular-nums">{elasticity.toFixed(2)}×</span>
                </div>
                <Slider value={[elasticity]} onValueChange={([v]) => setElasticity(v)} min={0.6} max={1.8} step={0.05} />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Resting Pill Fill</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={buttonColor} onChange={(e) => { setButtonColor(e.target.value); setBorderColor(e.target.value); }} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={buttonColor} onChange={(e) => { setButtonColor(e.target.value); setBorderColor(e.target.value); }} className="h-8 text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hover Dome Fill</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={hoverFillColor} onChange={(e) => setHoverFillColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={hoverFillColor} onChange={(e) => setHoverFillColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Resting Text Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={textColor} onChange={(e) => setTextColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hovered Text Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={hoverTextColor} onChange={(e) => setHoverTextColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={hoverTextColor} onChange={(e) => setHoverTextColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Preview Stage Surface (Preview Only)</Label>
                <div className="flex items-center gap-3 h-8">
                  <Switch checked={warmLinenStage} onCheckedChange={setWarmLinenStage} />
                  <span className="text-xs text-muted-foreground">
                    {warmLinenStage ? "Warm Linen #EFEBE6 (Elastic Hero Style)" : "Studio Light Dot Grid"}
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
          aria-label="Full screen liquid dome button preview"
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
            <LiquidDomeButton
              label={label}
              hoverLabel={hoverLabel}
              buttonColor={buttonColor}
              textColor={textColor}
              hoverFillColor={hoverFillColor}
              hoverTextColor={hoverTextColor}
              borderColor={borderColor}
              size={size}
              elasticity={elasticity}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default LiquidDomeButtonPage;
