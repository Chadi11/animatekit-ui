import { useState, useEffect } from "react";
import DockButton from "@/components/animations/DockButton";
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
  pillColor: string,
  textColor: string,
  circleColor: string,
  dockedCircleColor: string,
  arrowColor: string,
  size: "sm" | "md" | "lg",
  durationMs: number
) => `import { useState, useEffect, useRef, useId } from "react";

export interface DockButtonProps {
  label?: string;
  pillColor?: string;
  textColor?: string;
  circleColor?: string;
  dockedCircleColor?: string;
  arrowColor?: string;
  size?: "sm" | "md" | "lg";
  durationMs?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { height: 44, fontSize: 14, paddingX: 20, insetPad: 4, gapToCircle: 14, arrowSize: 15, blur: 4.5 },
  md: { height: 54, fontSize: 16, paddingX: 26, insetPad: 5, gapToCircle: 16, arrowSize: 17, blur: 5.5 },
  lg: { height: 62, fontSize: 17.5, paddingX: 30, insetPad: 5.5, gapToCircle: 18, arrowSize: 19, blur: 6.5 },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const DockButton = ({
  label = ${JSON.stringify(label)},
  pillColor = ${JSON.stringify(pillColor)},
  textColor = ${JSON.stringify(textColor)},
  circleColor = ${JSON.stringify(circleColor)},
  dockedCircleColor = ${JSON.stringify(dockedCircleColor)},
  arrowColor = ${JSON.stringify(arrowColor)},
  size = ${JSON.stringify(size)},
  durationMs = ${durationMs},
  onClick,
  className = "",
}: DockButtonProps) => {
  const rawId = useId();
  const filterId = \`dock-liquid-\${rawId.replace(/:/g, "")}\`;
  const cfg = SIZE_CONFIG[size];

  const pillMeasureRef = useRef<HTMLDivElement | null>(null);
  const [pillWidth, setPillWidth] = useState(148);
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
    const el = pillMeasureRef.current;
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
  const dockDiameter = H - cfg.insetPad * 2;
  const dockRadius = dockDiameter / 2;

  const dockedPillWidth =
    pillWidth - cfg.paddingX + cfg.gapToCircle + dockDiameter + cfg.insetPad;
  const totalFootprintWidth = Math.max(pillWidth + H, dockedPillWidth);

  const tMove = easeInOutCubic(progress);
  const tLead = easeOutCubic(progress);

  const currentPillWidth = lerp(pillWidth, dockedPillWidth, tMove);

  const circleRestCenterX = pillWidth + R;
  const circleDockedCenterX = dockedPillWidth - cfg.insetPad - dockRadius;
  const circleCenterX = lerp(circleRestCenterX, circleDockedCenterX, tMove);
  const currentCircleDiameter = lerp(H, dockDiameter, tMove);
  const currentCircleRadius = currentCircleDiameter / 2;

  const restVisualCenter = (pillWidth + H) / 2;
  const dockedVisualCenter = dockedPillWidth / 2;
  const assemblyShiftX = lerp(
    (totalFootprintWidth - (pillWidth + H)) / 2,
    (totalFootprintWidth - dockedPillWidth) / 2 + (restVisualCenter - dockedVisualCenter) * 0.12,
    tMove
  );

  const useGoo = !reducedMotion && progress > 0.008 && progress < 0.992;
  const edgeRamp = Math.min(1, Math.min(progress, 1 - progress) / 0.16);
  const activeBlur = Math.max(0.5, cfg.blur * edgeRamp);

  const midArc = Math.sin(Math.PI * progress);
  const liquidLeadRadius = Math.max(dockRadius * 0.78, R * (0.76 + 0.16 * midArc));
  const liquidDropX = lerp(pillWidth - R, dockedPillWidth - R, tLead) + midArc * (R * 0.28);

  const pad = Math.ceil(cfg.blur * 4);
  const svgX = -pad;
  const svgY = -pad;
  const svgW = totalFootprintWidth + pad * 2;
  const svgH = H + pad * 2;

  const arrowSlide = easeInOutCubic(progress);
  const arrowTravel = currentCircleDiameter * 0.96;
  const arrowOutX = arrowSlide * arrowTravel;
  const arrowOutOpacity = Math.max(0, 1 - arrowSlide * 1.45);
  const arrowInX = (arrowSlide - 1) * arrowTravel;
  const arrowInOpacity = Math.max(0, Math.min(1, (arrowSlide - 0.18) / 0.72));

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
      className={\`relative inline-flex items-center cursor-pointer border-0 bg-transparent p-0 outline-none select-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-full touch-manipulation \${className}\`}
      style={{ width: totalFootprintWidth, height: H }}
      aria-label={label}
    >
      <div
        ref={pillMeasureRef}
        aria-hidden="true"
        className="absolute opacity-0 pointer-events-none whitespace-nowrap font-medium tracking-[-0.015em]"
        style={{ paddingLeft: cfg.paddingX, paddingRight: cfg.paddingX, fontSize: cfg.fontSize }}
      >
        {label}
      </div>

      <span
        aria-hidden="true"
        className="relative block pointer-events-none"
        style={{
          width: totalFootprintWidth,
          height: H,
          transform: \`translate3d(\${assemblyShiftX}px, 0, 0)\`,
        }}
      >
        <svg
          width={svgW}
          height={svgH}
          viewBox={\`\${svgX} \${svgY} \${svgW} \${svgH}\`}
          className="pointer-events-none block"
          style={{
            position: "absolute",
            left: svgX,
            top: svgY,
            overflow: "visible",
            filter: "drop-shadow(0 8px 20px rgba(0, 0, 0, 0.22))",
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
            <rect x={0} y={0} width={currentPillWidth} height={H} rx={R} ry={R} fill={pillColor} />
            {useGoo && <circle cx={liquidDropX} cy={R} r={liquidLeadRadius} fill={pillColor} />}
          </g>
        </svg>

        <span
          className="absolute top-0 left-0 h-full inline-flex items-center whitespace-nowrap font-medium tracking-[-0.015em]"
          style={{ paddingLeft: cfg.paddingX, fontSize: cfg.fontSize, color: textColor }}
        >
          {label}
        </span>

        <span
          className="absolute top-1/2 left-0 rounded-full overflow-hidden flex items-center justify-center"
          style={{
            width: currentCircleDiameter,
            height: currentCircleDiameter,
            transform: \`translate3d(\${circleCenterX - currentCircleRadius}px, -50%, 0)\`,
          }}
        >
          <span
            className="absolute inset-0 rounded-full"
            style={{ backgroundColor: circleColor, opacity: lerp(0.84, 0, tMove) }}
          />
          <span
            className="absolute inset-0 rounded-full"
            style={{ backgroundColor: dockedCircleColor, opacity: tMove }}
          />
          <span
            className="absolute inset-0 flex items-center justify-center"
            style={{ color: arrowColor, opacity: arrowOutOpacity, transform: \`translate3d(\${arrowOutX}px, 0, 0)\` }}
          >
            <svg width={cfg.arrowSize} height={cfg.arrowSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="13 6 19 12 13 18" />
            </svg>
          </span>
          <span
            className="absolute inset-0 flex items-center justify-center"
            style={{ color: arrowColor, opacity: arrowInOpacity, transform: \`translate3d(\${arrowInX}px, 0, 0)\` }}
          >
            <svg width={cfg.arrowSize} height={cfg.arrowSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="13 6 19 12 13 18" />
            </svg>
          </span>
        </span>
      </span>
    </button>
  );
};

export default DockButton;`;

const propsData = [
  { name: "label", type: "string", default: '"Explore work"', description: "Text displayed inside the warm cream pill container." },
  { name: "pillColor", type: "string", default: '"#F3DFCE"', description: "Background fill for the expanding pill and liquid docking collar." },
  { name: "textColor", type: "string", default: '"#3D1F0D"', description: "Ink color for the button label typography." },
  { name: "circleColor", type: "string", default: '"#4D2C18"', description: "Translucent tint of the resting arrow circle outside the pill." },
  { name: "dockedCircleColor", type: "string", default: '"#4A2714"', description: "Solid deep fill of the circle once docked inside the right end." },
  { name: "arrowColor", type: "string", default: '"#FFFFFF"', description: "Stroke color for the masked directional arrow inside the circle." },
  { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Scales button height, docking padding, typography, and arrow icon." },
  { name: "durationMs", type: "number", default: "560", description: "Duration in milliseconds for the liquid extension and docking glide." },
  { name: "onClick", type: "() => void", default: "undefined", description: "Optional click handler triggered when pressed." },
  { name: "className", type: "string", default: '""', description: "Additional Tailwind CSS utility classes on the button wrapper." },
];

const FAQ_ITEMS = [
  {
    q: "How does the Dock Button animate the arrow only inside the circle?",
    a: "The arrow container uses a circular overflow-hidden mask with two synchronized arrows. On hover, the resting arrow shoots out to the right edge while a twin arrow glides in smoothly from behind the left edge, reversing cleanly on leave.",
  },
  {
    q: "Is the dark espresso backdrop included in the copied component code?",
    a: "No. The dark espresso stage is strictly for this live preview so the warm cream pill and translucent outer circle contrast as intended. The Code tab exports only the standalone DockButton component.",
  },
  {
    q: "How is the liquid edge extension rendered without rectangular flashes?",
    a: "All pill and meniscus shapes live inside a single native inline SVG group with filterUnits='userSpaceOnUse' and an edge-ramped Gaussian blur that activates strictly mid-flight and turns completely off at rest and docked end-states.",
  },
  {
    q: "Does it support touch screens and reduced motion?",
    a: "Yes. Touch taps toggle the docked state without triggering synthetic hover flips, and users with prefers-reduced-motion enabled get instant accessible state swaps.",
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

const DockButtonPage = () => {
  const [label, setLabel] = useState("Explore work");
  const [pillColor, setPillColor] = useState("#F3DFCE");
  const [textColor, setTextColor] = useState("#3D1F0D");
  const [circleColor, setCircleColor] = useState("#4D2C18");
  const [dockedCircleColor, setDockedCircleColor] = useState("#4A2714");
  const [arrowColor, setArrowColor] = useState("#FFFFFF");
  const [size, setSize] = useState<"sm" | "md" | "lg">("md");
  const [durationMs, setDurationMs] = useState(560);
  const [showWarmGlow, setShowWarmGlow] = useState(true);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Dock Button — React & Tailwind CSS Liquid Docking CTA | AnimateKit";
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
    setLabel("Explore work");
    setPillColor("#F3DFCE");
    setTextColor("#3D1F0D");
    setCircleColor("#4D2C18");
    setDockedCircleColor("#4A2714");
    setArrowColor("#FFFFFF");
    setSize("md");
    setDurationMs(560);
    setShowWarmGlow(true);
  };

  const espressoStageStyle = {
    backgroundColor: "#2D1709",
    backgroundImage: showWarmGlow
      ? "radial-gradient(circle at 50% 45%, rgba(92, 50, 24, 0.55) 0%, rgba(45, 23, 9, 0.95) 68%, #1E0E05 100%)"
      : "none",
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Buttons</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Dock Button</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Liquid docking CTA where a translucent arrow circle glides smoothly into the extending right end of the pill and settles neatly inside, while the arrow exits right and re-enters cleanly from behind.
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

      {/* Preview Canvas (with preview-only Espresso Stage) OR Exported Button-Only Code */}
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
                style={espressoStageStyle}
              >
                <DockButton
                  label={label}
                  pillColor={pillColor}
                  textColor={textColor}
                  circleColor={circleColor}
                  dockedCircleColor={dockedCircleColor}
                  arrowColor={arrowColor}
                  size={size}
                  durationMs={durationMs}
                />
              </div>
            </div>
          </div>
        ) : (
          <CodeBlock
            code={generateCode(
              label,
              pillColor,
              textColor,
              circleColor,
              dockedCircleColor,
              arrowColor,
              size,
              durationMs
            )}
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
                Liquid Meniscus &amp; Masked Arrow Replay
              </p>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Dock Button — React &amp; Tailwind CSS Liquid Docking CTA
              </h2>
              <p className="text-sm text-[#B5B5BD] leading-relaxed max-w-3xl">
                Built for editorial brands, portfolios, and storytelling products, Dock Button pairs a warm cream capsule with an outer translucent arrow circle that slides inside the expanding rim on hover and docks cleanly with uniform border spacing.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Masked Internal Arrow Glide</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  The circular mask clips two synchronized arrows so the initial arrow shoots forward while the fresh arrow sweeps in cleanly from behind, reversing identically on leave.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Liquid Rim Extension</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  An inline SVG gooey layer activates strictly mid-transition so the cream pill reaches out smoothly like liquid to dock the circle, then snaps razor-sharp at rest.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Standalone Copyable Code</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  The dark espresso backdrop renders strictly in preview; switching to Code exports the clean self-contained DockButton component ready for any palette.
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
                <Label className="text-xs text-muted-foreground">Pill Cream Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={pillColor}
                    onChange={(e) => setPillColor(e.target.value)}
                    className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer"
                  />
                  <Input
                    value={pillColor}
                    onChange={(e) => setPillColor(e.target.value)}
                    className="h-8 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Label Text Color</Label>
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
                <Label className="text-xs text-muted-foreground">Resting Outer Circle</Label>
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
                <Label className="text-xs text-muted-foreground">Docked Inner Circle</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={dockedCircleColor}
                    onChange={(e) => setDockedCircleColor(e.target.value)}
                    className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer"
                  />
                  <Input
                    value={dockedCircleColor}
                    onChange={(e) => setDockedCircleColor(e.target.value)}
                    className="h-8 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Arrow Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={arrowColor}
                    onChange={(e) => setArrowColor(e.target.value)}
                    className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer"
                  />
                  <Input
                    value={arrowColor}
                    onChange={(e) => setArrowColor(e.target.value)}
                    className="h-8 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Docking Duration <span className="text-primary ml-1 tabular-nums">{durationMs}ms</span>
                </Label>
                <Slider
                  value={[durationMs]}
                  onValueChange={([v]) => setDurationMs(v)}
                  min={320}
                  max={960}
                  step={20}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Espresso Studio Backdrop (Preview Only)</Label>
                <div className="flex items-center gap-3 h-8">
                  <Switch checked={showWarmGlow} onCheckedChange={setShowWarmGlow} />
                  <span className="text-xs text-muted-foreground">
                    {showWarmGlow ? "Warm radial glow enabled" : "Flat espresso surface"}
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
          style={espressoStageStyle}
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
            <DockButton
              label={label}
              pillColor={pillColor}
              textColor={textColor}
              circleColor={circleColor}
              dockedCircleColor={dockedCircleColor}
              arrowColor={arrowColor}
              size={size}
              durationMs={durationMs}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default DockButtonPage;
