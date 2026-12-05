import { useState, useEffect } from "react";
import LiquidArrowButton from "@/components/animations/LiquidArrowButton";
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

export interface LiquidArrowButtonProps {
  label?: string;
  buttonColor?: string;
  textColor?: string;
  size?: "sm" | "md" | "lg";
  durationMs?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { height: 44, fontSize: 14, paddingX: 22, arrowSize: 16, blur: 5.5 },
  md: { height: 54, fontSize: 16, paddingX: 28, arrowSize: 19, blur: 6.5 },
  lg: { height: 62, fontSize: 17, paddingX: 32, arrowSize: 21, blur: 7.5 },
};

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3.1);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeInCubic = (t: number) => Math.pow(t, 3.1);

const LiquidArrowButton = ({
  label = ${JSON.stringify(label)},
  buttonColor = ${JSON.stringify(buttonColor)},
  textColor = ${JSON.stringify(textColor)},
  size = ${JSON.stringify(size)},
  durationMs = ${durationMs},
  onClick,
  className = "",
}: LiquidArrowButtonProps) => {
  const rawId = useId();
  const filterId = \`liquid-goo-\${rawId.replace(/:/g, "")}\`;
  const cfg = SIZE_CONFIG[size];

  const pillRef = useRef<HTMLDivElement | null>(null);
  const [pillWidth, setPillWidth] = useState(210);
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
    const el = pillRef.current;
    if (!el) return;
    const measure = () => {
      const nextWidth = Math.ceil(el.getBoundingClientRect().width);
      if (nextWidth > 0) setPillWidth(nextWidth);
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
      const step = dt / Math.max(180, durationRef.current);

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

  const H = cfg.height;
  const R = H / 2;
  const dropletSize = Math.round(H * 0.66);
  const dropletRadius = dropletSize / 2;

  const xRight = pillWidth + R;
  const xLeft = -R;
  const travelDistance = xRight - xLeft;

  const pLead = easeOutCubic(progress);
  const pMain = easeInOutCubic(progress);
  const pTrail = easeInCubic(progress);

  const xLead = xRight - pLead * travelDistance;
  const xMain = xRight - pMain * travelDistance;
  const xTrail = xRight - pTrail * travelDistance;

  const midPulse = Math.sin(Math.PI * progress);
  const orbScaleX = 1 + 0.14 * midPulse;
  const orbScaleY = 1 - 0.08 * midPulse;

  const useGoo = !reducedMotion && progress > 0.008 && progress < 0.992;
  const edgeRamp = Math.min(1, Math.min(progress, 1 - progress) / 0.16);
  const activeBlur = Math.max(0.5, cfg.blur * edgeRamp);

  const pad = Math.ceil(cfg.blur * 4);
  const svgX = -H - pad;
  const svgY = -pad;
  const svgW = pillWidth + H * 2 + pad * 2;
  const svgH = H + pad * 2;

  const rightArrowOpacity = progress < 0.28 ? Math.max(0, 1 - progress / 0.25) : 0;
  const rightArrowScale = 1 - Math.min(1, progress / 0.28) * 0.35;
  const rightArrowShift = -Math.min(1, progress / 0.28) * 14;

  const leftArrowOpacity = progress > 0.72 ? Math.min(1, (progress - 0.72) / 0.25) : 0;
  const leftArrowScale = 0.65 + Math.max(0, (progress - 0.72) / 0.28) * 0.35;
  const leftArrowShift = (1 - Math.max(0, (progress - 0.72) / 0.28)) * 14;

  return (
    <div
      className={\`relative inline-flex items-center justify-center select-none \${className}\`}
      style={{ paddingLeft: H, paddingRight: H }}
    >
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
        className="relative inline-flex items-center cursor-pointer border-0 bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-black/30 rounded-full touch-manipulation"
        style={{ width: pillWidth, height: H }}
        aria-label={label}
      >
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0"
          style={{ left: hovered ? -H : 0, right: -H }}
        />

        <svg
          aria-hidden="true"
          width={svgW}
          height={svgH}
          viewBox={\`\${svgX} \${svgY} \${svgW} \${svgH}\`}
          className="pointer-events-none block"
          style={{
            position: "absolute",
            left: svgX,
            top: svgY,
            overflow: "visible",
            filter: "drop-shadow(0 8px 18px rgba(17, 17, 19, 0.08))",
          }}
        >
          <defs>
            <filter
              id={filterId}
              filterUnits="userSpaceOnUse"
              x={svgX}
              y={svgY}
              width={svgW}
              height={svgH}
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur in="SourceGraphic" stdDeviation={activeBlur} result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11"
                result="goo"
              />
            </filter>
          </defs>
          <g filter={useGoo ? \`url(#\${filterId})\` : undefined}>
            <rect x={0} y={0} width={pillWidth} height={H} rx={R} ry={R} fill={buttonColor} />
            {progress > 0.008 && progress < 0.992 && (
              <circle cx={xLead} cy={R} r={dropletRadius} fill={buttonColor} />
            )}
            <ellipse cx={xMain} cy={R} rx={R * orbScaleX} ry={R * orbScaleY} fill={buttonColor} />
            {progress > 0.008 && progress < 0.992 && (
              <circle cx={xTrail} cy={R} r={dropletRadius} fill={buttonColor} />
            )}
          </g>
        </svg>

        <div
          ref={pillRef}
          className="relative w-max h-full inline-flex items-center justify-center whitespace-nowrap font-medium tracking-[-0.015em] pointer-events-none"
          style={{ paddingLeft: cfg.paddingX, paddingRight: cfg.paddingX, fontSize: cfg.fontSize, color: textColor }}
        >
          {label}
        </div>

        <span
          aria-hidden="true"
          className="absolute top-0 flex items-center justify-center pointer-events-none"
          style={{
            width: H,
            height: H,
            left: pillWidth,
            color: textColor,
            opacity: rightArrowOpacity,
            transform: \`translate3d(\${rightArrowShift}px, 0, 0) scale(\${rightArrowScale})\`,
          }}
        >
          <svg width={cfg.arrowSize} height={cfg.arrowSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="8 7 17 7 17 16" />
          </svg>
        </span>

        <span
          aria-hidden="true"
          className="absolute top-0 flex items-center justify-center pointer-events-none"
          style={{
            width: H,
            height: H,
            left: -H,
            color: textColor,
            opacity: leftArrowOpacity,
            transform: \`translate3d(\${leftArrowShift}px, 0, 0) scale(\${leftArrowScale})\`,
          }}
        >
          <svg width={cfg.arrowSize} height={cfg.arrowSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="8 7 17 7 17 16" />
          </svg>
        </span>
      </button>
    </div>
  );
};

export default LiquidArrowButton;`;

const propsData = [
  { name: "label", type: "string", default: '"Get started for free"', description: "Text rendered inside the stationary central pill button." },
  { name: "buttonColor", type: "string", default: '"#FFFFFF"', description: "Fill color shared by the stationary pill and the traversing liquid orb." },
  { name: "textColor", type: "string", default: '"#111113"', description: "Ink color for the button label and diagonal arrow icon." },
  { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls pill height, circle diameter, typography scale, and blur radius." },
  { name: "durationMs", type: "number", default: "640", description: "Duration in milliseconds for the liquid orb and droplets to cross the pill." },
  { name: "onClick", type: "() => void", default: "undefined", description: "Optional click handler invoked when the button is pressed." },
  { name: "className", type: "string", default: '""', description: "Additional Tailwind CSS utility classes on the outer button wrapper." },
];

const FAQ_ITEMS = [
  {
    q: "How does the Liquid Arrow Button create real water-like metaball bridges?",
    a: "An SVG feGaussianBlur and alpha-threshold feColorMatrix filter merges three synchronized liquid layers—a leading droplet, the main arrow orb, and a trailing droplet—with the stationary pill so surface-tension necks appear and snap cleanly across the edges.",
  },
  {
    q: "Is the dot-grid preview background included in the copied component code?",
    a: "No. The studio dot-grid surface is used strictly in this preview stage to showcase the button cleanly. Switching to the Code tab exports only the standalone LiquidArrowButton component.",
  },
  {
    q: "Why does the button text stay crisp while the SVG gooey filter runs?",
    a: "The typography and diagonal arrow sit in an unblurred overlay layer directly above the filtered liquid shape layer, keeping text razor-sharp at 100% contrast while the metaball shapes blend underneath.",
  },
  {
    q: "Does it require Framer Motion, GSAP, or any extra packages?",
    a: "No. It runs exclusively on React hooks, ResizeObserver, requestAnimationFrame, and native SVG filters—zero extra npm dependencies required.",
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

const LiquidArrowButtonPage = () => {
  const [label, setLabel] = useState("Get started for free");
  const [buttonColor, setButtonColor] = useState("#FFFFFF");
  const [textColor, setTextColor] = useState("#111113");
  const [size, setSize] = useState<"sm" | "md" | "lg">("md");
  const [durationMs, setDurationMs] = useState(640);
  const [showDotGrid, setShowDotGrid] = useState(true);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Liquid Arrow Button — React & Tailwind CSS Gooey CTA Button | AnimateKit";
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
    setLabel("Get started for free");
    setButtonColor("#FFFFFF");
    setTextColor("#111113");
    setSize("md");
    setDurationMs(640);
    setShowDotGrid(true);
  };

  const dotStageStyle = {
    backgroundColor: "#EBEBEB",
    backgroundImage: showDotGrid
      ? "radial-gradient(circle, rgba(20, 20, 22, 0.16) 1px, transparent 1px)"
      : "none",
    backgroundSize: "18px 18px",
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Buttons</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Liquid Arrow Button</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Liquid metaball CTA button with a touching arrow circle that glides smoothly through the stationary pill on hover, emerging droplet-first and snapping cleanly to the opposite edge.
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
              {/* Browser chrome */}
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

              {/* Preview-Only Dot-Grid Stage */}
              <div
                key={key}
                className="relative overflow-hidden flex flex-col items-center justify-center min-h-[280px] sm:min-h-[340px] p-6 sm:p-10"
                style={dotStageStyle}
              >
                <LiquidArrowButton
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
                Zero-Dependency SVG Liquid Physics
              </p>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Liquid Arrow Button — React & Tailwind CSS Gooey CTA Component
              </h2>
              <p className="text-sm text-[#B5B5BD] leading-relaxed max-w-3xl">
                Designed for high-converting hero CTAs and product launches, Liquid Arrow Button pairs a stationary pill button with a touching directional arrow circle that flows right through the pill like water—surfacing droplet-first on the far edge before snapping cleanly into rest.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Three-Part Metaball Flow</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  A leading droplet, main orb, and trailing droplet travel at staggered cubic curves inside an SVG gooey filter so liquid bridges stretch and snap naturally.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Clean Standalone Export</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  The dot-grid canvas is strictly for this live preview stage—copied code includes only the self-contained button component for any light, dark, or gradient surface.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Razor-Sharp Typography</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Label text and arrows render above the SVG filter layer so typography never blurs, while auto-measuring width with ResizeObserver and honoring prefers-reduced-motion.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                Technical Q&A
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
                  maxLength={36}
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
                <Label className="text-xs text-muted-foreground">Button & Liquid Color</Label>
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
                <Label className="text-xs text-muted-foreground">Label & Arrow Color</Label>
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
                <Label className="text-xs text-muted-foreground">
                  Liquid Travel Duration <span className="text-primary ml-1 tabular-nums">{durationMs}ms</span>
                </Label>
                <Slider
                  value={[durationMs]}
                  onValueChange={([v]) => setDurationMs(v)}
                  min={350}
                  max={1100}
                  step={20}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Preview Dot Grid Stage (Preview Only)</Label>
                <div className="flex items-center gap-3 h-8">
                  <Switch checked={showDotGrid} onCheckedChange={setShowDotGrid} />
                  <span className="text-xs text-muted-foreground">
                    {showDotGrid ? "Visible in preview" : "Solid studio gray"}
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
          style={dotStageStyle}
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
            <LiquidArrowButton
              label={label}
              buttonColor={buttonColor}
              textColor={textColor}
              size={size}
              durationMs={durationMs}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default LiquidArrowButtonPage;
