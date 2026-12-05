import { useState, useEffect } from "react";
import ArrowRevealButton from "@/components/animations/ArrowRevealButton";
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
  size: "sm" | "md" | "lg",
  durationMs: number
) => `import { useState, useEffect, useRef, useId } from "react";

export interface ArrowRevealButtonProps {
  label?: string;
  buttonColor?: string;
  textColor?: string;
  size?: "sm" | "md" | "lg";
  durationMs?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { restHeight: 48, hoverHeight: 40, restPadX: 28, hoverPadX: 18, fontSize: 13.5, hoverFontSize: 13, gap: 5, arrowSize: 14, blur: 5 },
  md: { restHeight: 58, hoverHeight: 48, restPadX: 36, hoverPadX: 22, fontSize: 15.5, hoverFontSize: 14.5, gap: 6, arrowSize: 16, blur: 5.5 },
  lg: { restHeight: 66, hoverHeight: 54, restPadX: 42, hoverPadX: 26, fontSize: 17, hoverFontSize: 15.5, gap: 6, arrowSize: 18, blur: 6 },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutQuart = (t: number) =>
  t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
const easeOutBack = (t: number) => {
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const ArrowRevealButton = ({
  label = ${JSON.stringify(label)},
  buttonColor = ${JSON.stringify(buttonColor)},
  textColor = ${JSON.stringify(textColor)},
  size = ${JSON.stringify(size)},
  durationMs = ${durationMs},
  onClick,
  className = "",
}: ArrowRevealButtonProps) => {
  const rawId = useId();
  const filterId = \`arrow-reveal-goo-\${rawId.replace(/:/g, "")}\`;
  const cfg = SIZE_CONFIG[size];

  const textMeasureRef = useRef<HTMLSpanElement | null>(null);
  const [textWidth, setTextWidth] = useState(96);
  const [hovered, setHovered] = useState(false);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const progressRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const durationRef = useRef(durationMs);

  durationRef.current = durationMs;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = textMeasureRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.ceil(el.getBoundingClientRect().width);
      if (w > 0) setTextWidth(w);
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
      const step = dt / Math.max(200, durationRef.current);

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
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [hovered, reducedMotion]);

  const tShape = easeInOutQuart(progress);
  const tBud = Math.min(1.06, easeOutBack(progress));

  const restWidth = textWidth + cfg.restPadX * 2;
  const hoverPillWidth = textWidth + cfg.hoverPadX * 2;
  const currentPillWidth = lerp(restWidth, hoverPillWidth, tShape);
  const currentPillHeight = lerp(cfg.restHeight, cfg.hoverHeight, tShape);
  const currentFontSize = lerp(cfg.fontSize, cfg.hoverFontSize, tShape);

  const circleDiameter = lerp(cfg.hoverHeight * 0.56, cfg.hoverHeight, Math.min(1, tBud * 1.05));
  const circleRadius = circleDiameter / 2;

  const startCenterX = currentPillWidth - circleRadius * 1.15;
  const endCenterX = currentPillWidth + cfg.gap + cfg.hoverHeight / 2;
  const circleCenterX = lerp(startCenterX, endCenterX, Math.max(0, tBud));

  const totalHoverWidth = hoverPillWidth + cfg.gap + cfg.hoverHeight;
  const maxFootprintWidth = Math.max(restWidth, totalHoverWidth);
  const shiftLeftForCenter = lerp(
    (maxFootprintWidth - restWidth) / 2,
    (maxFootprintWidth - totalHoverWidth) / 2,
    tShape
  );

  const useGoo = progress > 0.02 && progress < 0.94;
  const arrowProgress = Math.max(0, Math.min(1, (progress - 0.54) / 0.42));
  const arrowScale = 0.45 + 0.55 * arrowProgress;

  return (
    <button
      type="button"
      onClick={(e) => {
        if ((e.nativeEvent as PointerEvent).pointerType === "touch") setHovered((prev) => !prev);
        onClick?.();
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className={\`relative inline-flex items-center cursor-pointer border-0 bg-transparent p-0 outline-none select-none focus-visible:ring-2 focus-visible:ring-black/40 rounded-full \${className}\`}
      style={{ width: maxFootprintWidth, height: cfg.restHeight }}
      aria-label={label}
    >
      <span ref={textMeasureRef} aria-hidden="true" className="absolute opacity-0 pointer-events-none whitespace-nowrap font-medium tracking-[-0.01em]" style={{ fontSize: cfg.fontSize }}>
        {label}
      </span>
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id={filterId} x="-30%" y="-60%" width="180%" height="220%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={cfg.blur} result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11" result="goo" />
          </filter>
        </defs>
      </svg>
      <span aria-hidden="true" className="relative block" style={{ width: maxFootprintWidth, height: cfg.restHeight, transform: \`translate3d(\${shiftLeftForCenter}px, 0, 0)\` }}>
        <span className="absolute left-0 top-1/2 -translate-y-1/2 block" style={{ width: maxFootprintWidth, height: cfg.restHeight, filter: useGoo ? \`url(#\${filterId})\` : "none" }}>
          <span className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full" style={{ width: currentPillWidth, height: currentPillHeight, backgroundColor: buttonColor }} />
          {progress > 0.01 && (
            <span className="absolute top-1/2 rounded-full" style={{ width: circleDiameter, height: circleDiameter, left: 0, backgroundColor: buttonColor, transform: \`translate3d(\${circleCenterX - circleRadius}px, -50%, 0)\` }} />
          )}
        </span>
        <span className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center justify-center whitespace-nowrap font-medium tracking-[-0.01em] pointer-events-none" style={{ width: currentPillWidth, height: currentPillHeight, fontSize: currentFontSize, color: textColor }}>
          {label}
        </span>
        <span className="absolute top-1/2 left-0 flex items-center justify-center pointer-events-none" style={{ width: circleDiameter, height: circleDiameter, color: textColor, opacity: arrowProgress, transform: \`translate3d(\${circleCenterX - circleRadius}px, -50%, 0) scale(\${arrowScale})\` }}>
          <svg width={cfg.arrowSize} height={cfg.arrowSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="13 6 19 12 13 18" />
          </svg>
        </span>
      </span>
    </button>
  );
};

export default ArrowRevealButton;`;

const propsData = [
  { name: "label", type: "string", default: '"Discover now"', description: "Text label inside the morphing obsidian pill." },
  { name: "buttonColor", type: "string", default: '"#0D0D0F"', description: "Fill color shared by the contracting pill and budding arrow circle." },
  { name: "textColor", type: "string", default: '"#FFFFFF"', description: "Ink color for the label and revealed arrow." },
  { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Scales resting pill height, hover compact height, and orb diameter." },
  { name: "durationMs", type: "number", default: "560", description: "Duration in milliseconds for the circle bud pinch-off and tuck-back." },
  { name: "onClick", type: "() => void", default: "undefined", description: "Optional click handler invoked when pressed." },
];

const FAQ_ITEMS = [
  {
    q: "Why does the main pill shrink slightly when the round arrow circle appears?",
    a: "Arrow Reveal Button models physical volume conservation: as the circular arrow buds out from the right flank via an SVG gooey bridge, the resting pill contracts both in height and horizontal padding so the circle feels drawn right out of the button itself, then swells back cleanly when you leave.",
  },
  {
    q: "How does it avoid blurry text during the liquid pinch-off?",
    a: "The SVG gooey filter runs exclusively on the solid black shape layer underneath while the button label and arrow icon render on a crisp unblurred overlay layer above.",
  },
  {
    q: "Is the light dot-grid preview background included in the exported Code?",
    a: "No. The dot-grid stage is strictly for previewing here. Copying from the Code tab exports only the standalone ArrowRevealButton component.",
  },
  {
    q: "Does Arrow Reveal Button work on mobile and reduced-motion setups?",
    a: "Yes. Touch taps toggle between the compact revealed state and resting pill, and prefers-reduced-motion switches cleanly without wobble.",
  },
];

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

const ArrowRevealButtonPage = () => {
  const [label, setLabel] = useState("Discover now");
  const [buttonColor, setButtonColor] = useState("#0D0D0F");
  const [textColor, setTextColor] = useState("#FFFFFF");
  const [size, setSize] = useState<"sm" | "md" | "lg">("md");
  const [durationMs, setDurationMs] = useState(560);
  const [showDotGrid, setShowDotGrid] = useState(true);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Arrow Reveal Button — React & Tailwind Liquid Bud CTA | AnimateKit";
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
    setLabel("Discover now");
    setButtonColor("#0D0D0F");
    setTextColor("#FFFFFF");
    setSize("md");
    setDurationMs(560);
    setShowDotGrid(true);
  };

  const stageStyle = {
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
          <h1 className="text-2xl font-bold text-foreground">Arrow Reveal Button</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Volume-conserving CTA pill where hovering buds a round arrow out of the right side as the pill smoothly contracts—then tucks it cleanly back inside on mouse leave.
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

            <Button variant="outline" size="sm" onClick={() => setIsFullscreen(true)} className="h-8 text-xs gap-1.5">
              <Maximize2 className="h-3.5 w-3.5" /> Full Screen
            </Button>
          </div>
        )}
      </div>

      {/* Preview Canvas OR Button-Only Code */}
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
                className="relative overflow-hidden flex items-center justify-center min-h-[280px] sm:min-h-[340px] p-6 sm:p-10"
                style={stageStyle}
              >
                <ArrowRevealButton
                  label={label}
                  buttonColor={buttonColor}
                  textColor={textColor}
                  size={size}
                  durationMs={durationMs}
                />
              </div>
            </div>
          </div>
        ) : (
          <CodeBlock code={generateCode(label, buttonColor, textColor, size, durationMs)} language="tsx" />
        )}
      </div>

      {/* Overview | Customize Bar */}
      <div className="px-4 sm:px-6 md:px-8 pb-5 flex justify-center">
        <div className="inline-flex items-center rounded-2xl p-1.5 shadow-xl" style={{ backgroundColor: "#141416" }} role="tablist">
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
              <p className="text-[10px] font-mono uppercase tracking-widest text-primary">Volume-Conserving Bud Reveal</p>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Arrow Reveal Button — React &amp; Tailwind Pinch-Off CTA
              </h2>
              <p className="text-sm text-[#B5B5BD] leading-relaxed max-w-3xl">
                Built for clean editorial product pages and minimalist SaaS launches, Arrow Reveal Button starts as a generous, taller dark pill and dynamically contracts its silhouette as a circular arrow pinches off from its right edge with liquid surface tension—then absorbs it back smoothly on leave.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Proportional Shrink &amp; Bud</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Height and horizontal padding taper cleanly in sync with the emerging circle so the orb genuinely looks carved out of the resting pill.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Gooey Neck Snap</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  An SVG metaball filter creates an organic liquid meniscus during separation and switches cleanly to crisp vector edges at rest and settled hover.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Stable Footprint</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Reserved hitbox width prevents layout shifts on surrounding elements and eliminates pointer flicker near the emerging arrow circle.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">Technical Q&amp;A</p>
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
                <Input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={32} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Size</Label>
                <ToggleGroup type="single" value={size} onValueChange={(v) => v && setSize(v as "sm" | "md" | "lg")} className="bg-secondary rounded-lg p-1 w-fit">
                  {(["sm", "md", "lg"] as const).map((s) => (
                    <ToggleGroupItem key={s} value={s} className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3.5 py-1 text-xs uppercase rounded-md">
                      {s}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Pill &amp; Circle Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={buttonColor} onChange={(e) => setButtonColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={buttonColor} onChange={(e) => setButtonColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Label &amp; Arrow Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={textColor} onChange={(e) => setTextColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Reveal Duration <span className="text-primary ml-1 tabular-nums">{durationMs}ms</span>
                </Label>
                <Slider value={[durationMs]} onValueChange={([v]) => setDurationMs(v)} min={320} max={900} step={20} />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Preview Dot Grid (Preview Only)</Label>
                <div className="flex items-center gap-3 h-8">
                  <Switch checked={showDotGrid} onCheckedChange={setShowDotGrid} />
                  <span className="text-xs text-muted-foreground">{showDotGrid ? "Visible in preview" : "Solid studio gray"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="px-4 sm:px-6 md:px-8 pb-8">
        <PropsTable props={propsData} />
      </div>

      {isFullscreen && (
        <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto" style={stageStyle} role="dialog" aria-modal="true" aria-label="Full screen button preview">
          <div className="fixed top-4 right-4 z-50">
            <Button variant="secondary" size="sm" onClick={() => setIsFullscreen(false)} className="bg-white/95 hover:bg-white text-neutral-900 border border-black/10 shadow-lg gap-1.5 text-xs">
              <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
            </Button>
          </div>
          <div className="flex-1 flex items-center justify-center p-6 min-h-screen">
            <ArrowRevealButton label={label} buttonColor={buttonColor} textColor={textColor} size={size} durationMs={durationMs} />
          </div>
        </div>
      )}
    </div>
  );
};

export default ArrowRevealButtonPage;
