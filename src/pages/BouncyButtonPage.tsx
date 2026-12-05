import { useState, useEffect } from "react";
import BouncyButton from "@/components/animations/BouncyButton";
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
  tiltDeg: number,
  stiffness: number,
  damping: number
) => `import { useState, useEffect, useRef } from "react";

export interface BouncyButtonProps {
  label?: string;
  buttonColor?: string;
  textColor?: string;
  size?: "sm" | "md" | "lg";
  tiltDeg?: number;
  stiffness?: number;
  damping?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { height: 40, fontSize: 13, paddingX: 16, gap: 4, arrowSize: 15 },
  md: { height: 48, fontSize: 15, paddingX: 20, gap: 4, arrowSize: 17 },
  lg: { height: 56, fontSize: 17, paddingX: 24, gap: 5, arrowSize: 19 },
};

const BouncyButton = ({
  label = ${JSON.stringify(label)},
  buttonColor = ${JSON.stringify(buttonColor)},
  textColor = ${JSON.stringify(textColor)},
  size = ${JSON.stringify(size)},
  tiltDeg = ${tiltDeg},
  stiffness = ${stiffness},
  damping = ${damping},
  onClick,
  className = "",
}: BouncyButtonProps) => {
  const cfg = SIZE_CONFIG[size];
  const labelMeasureRef = useRef<HTMLDivElement | null>(null);
  const [labelWidth, setLabelWidth] = useState(142);
  const [hovered, setHovered] = useState(false);
  const [springVal, setSpringVal] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const posRef = useRef(0);
  const velRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const physicsRef = useRef({ stiffness, damping });

  physicsRef.current = { stiffness, damping };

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
    const updateWidth = () => {
      const w = Math.ceil(el.getBoundingClientRect().width);
      if (w > 0) setLabelWidth(w);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, [label, size]);

  useEffect(() => {
    targetRef.current = hovered ? 1 : 0;

    if (reducedMotion) {
      posRef.current = targetRef.current;
      velRef.current = 0;
      setSpringVal(targetRef.current);
      return;
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTimeRef.current = null;

    const tick = (now: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = now;
      const dt = Math.min(0.032, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;

      const { stiffness: k, damping: d } = physicsRef.current;
      const target = targetRef.current;
      const x = posRef.current;
      const v = velRef.current;

      const force = -k * (x - target) - d * v;
      const nextVel = v + force * dt;
      const nextPos = x + nextVel * dt;

      posRef.current = nextPos;
      velRef.current = nextVel;
      setSpringVal(nextPos);

      if (Math.abs(nextPos - target) > 0.0008 || Math.abs(nextVel) > 0.002) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        posRef.current = target;
        velRef.current = 0;
        setSpringVal(target);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [hovered, reducedMotion]);

  const boxSize = cfg.height;
  const gap = cfg.gap;
  const totalWidth = boxSize + gap + labelWidth;
  const arrowX = springVal * (labelWidth + gap);
  const labelX = (1 - springVal) * (boxSize + gap);
  const labelRotate = springVal * tiltDeg;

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
      className={\`relative inline-block cursor-pointer border-0 bg-transparent p-0 outline-none select-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600 \${className}\`}
      style={{ width: totalWidth, height: boxSize }}
      aria-label={label}
    >
      <span
        aria-hidden="true"
        className="absolute top-0 left-0 flex items-center justify-center will-change-transform"
        style={{ width: boxSize, height: boxSize, backgroundColor: buttonColor, color: textColor, transform: \`translate3d(\${arrowX}px, 0, 0)\` }}
      >
        <svg width={cfg.arrowSize} height={cfg.arrowSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" strokeLinejoin="miter">
          <line x1="4" y1="12" x2="19" y2="12" />
          <polyline points="13 6 19 12 13 18" />
        </svg>
      </span>
      <span
        ref={labelMeasureRef}
        className="absolute top-0 left-0 inline-flex items-center justify-center whitespace-nowrap font-bold uppercase tracking-[-0.03em] will-change-transform origin-center"
        style={{
          height: boxSize,
          paddingLeft: cfg.paddingX,
          paddingRight: cfg.paddingX,
          fontSize: cfg.fontSize,
          backgroundColor: buttonColor,
          color: textColor,
          transform: \`translate3d(\${labelX}px, 0, 0) rotate(\${labelRotate}deg)\`,
        }}
      >
        {label}
      </span>
    </button>
  );
};

export default BouncyButton;`;

const propsData = [
  { name: "label", type: "string", default: '"LEARN MORE"', description: "Uppercase label inside the rectangular button block." },
  { name: "buttonColor", type: "string", default: '"#0033FF"', description: "Background fill shared by both the arrow block and label block." },
  { name: "textColor", type: "string", default: '"#FFFFFF"', description: "Ink color for the bold label text and arrow icon." },
  { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls block height, padding, font size, and arrow dimensions." },
  { name: "tiltDeg", type: "number", default: "-2.8", description: "Target rotation angle in degrees for the label block on hover." },
  { name: "stiffness", type: "number", default: "320", description: "Spring stiffness constant controlling snap acceleration." },
  { name: "damping", type: "number", default: "15", description: "Spring damping constant controlling bounce overshoot." },
  { name: "onClick", type: "() => void", default: "undefined", description: "Optional click handler invoked when pressed." },
];

const FAQ_ITEMS = [
  {
    q: "How does Bouncy Button achieve natural spring overshoot without Framer Motion?",
    a: "A lightweight requestAnimationFrame damped harmonic oscillator integrates velocity and spring force each frame, preserving momentum cleanly even if the pointer reverses mid-bounce.",
  },
  {
    q: "Why does the hover target stay stable while the blocks swap sides?",
    a: "The outer button element reserves the exact combined width of both blocks and the 4px gap, keeping the hover boundary rock-steady while the inner spans animate with translate3d and rotate.",
  },
  {
    q: "Can I adjust the tilt angle and spring bounciness?",
    a: "Yes. Use tiltDeg, stiffness, and damping in the Customize tab—both the live preview and generated code update automatically.",
  },
  {
    q: "Does it work cleanly on mobile and reduced-motion setups?",
    a: "Yes. Touch taps toggle the swap state smoothly, keyboard focus triggers the spring, and prefers-reduced-motion switches cleanly without spatial overshoot.",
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

const BouncyButtonPage = () => {
  const [label, setLabel] = useState("LEARN MORE");
  const [buttonColor, setButtonColor] = useState("#0033FF");
  const [textColor, setTextColor] = useState("#FFFFFF");
  const [size, setSize] = useState<"sm" | "md" | "lg">("md");
  const [tiltDeg, setTiltDeg] = useState(-2.8);
  const [stiffness, setStiffness] = useState(320);
  const [damping, setDamping] = useState(15);
  const [showDotGrid, setShowDotGrid] = useState(true);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Bouncy Button — React & Tailwind CSS Spring Swap CTA | AnimateKit";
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
    setLabel("LEARN MORE");
    setButtonColor("#0033FF");
    setTextColor("#FFFFFF");
    setSize("md");
    setTiltDeg(-2.8);
    setStiffness(320);
    setDamping(15);
    setShowDotGrid(true);
  };

  const stageStyle = {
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
          <h1 className="text-2xl font-bold text-foreground">Bouncy Button</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Two-block geometric CTA where the label tilts playfully and the square arrow jumps to the opposite side on a live damped bouncy spring.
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

      {/* Preview Canvas OR Clean Button-Only Code */}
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
                <BouncyButton
                  label={label}
                  buttonColor={buttonColor}
                  textColor={textColor}
                  size={size}
                  tiltDeg={tiltDeg}
                  stiffness={stiffness}
                  damping={damping}
                />
              </div>
            </div>
          </div>
        ) : (
          <CodeBlock
            code={generateCode(label, buttonColor, textColor, size, tiltDeg, stiffness, damping)}
            language="tsx"
          />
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
              <p className="text-[10px] font-mono uppercase tracking-widest text-primary">Damped Harmonic Spring CTA</p>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Bouncy Button — React &amp; Tailwind CSS Spring Swap Button
              </h2>
              <p className="text-sm text-[#B5B5BD] leading-relaxed max-w-3xl">
                Built for bold agency portfolios, editorial launches, and conversion sections, Bouncy Button splits the arrow square and label block cleanly so hovering sends them trading places on an energetic spring while tilting the label block smoothly into place.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Real Spring Integration</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Powered by velocity-preserving damped spring math in requestAnimationFrame so mid-hover exits reverse fluidly with zero snap.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Auto-Measured Geometry</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  ResizeObserver dynamically computes exact swap distances for any label string or font size with crisp 4px block spacing.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Zero Dependencies</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Drop-in TypeScript component with accessible focus rings, mobile tap support, and reduced-motion fallback built right in.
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
                <Label className="text-xs text-muted-foreground">Block Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={buttonColor} onChange={(e) => setButtonColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={buttonColor} onChange={(e) => setButtonColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Text &amp; Arrow Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={textColor} onChange={(e) => setTextColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Hover Tilt Angle <span className="text-primary ml-1 tabular-nums">{tiltDeg.toFixed(1)}°</span>
                </Label>
                <Slider value={[tiltDeg]} onValueChange={([v]) => setTiltDeg(v)} min={-6} max={6} step={0.2} />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Spring Stiffness <span className="text-primary ml-1 tabular-nums">{stiffness}</span>
                </Label>
                <Slider value={[stiffness]} onValueChange={([v]) => setStiffness(v)} min={160} max={520} step={10} />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Spring Damping <span className="text-primary ml-1 tabular-nums">{damping}</span>
                </Label>
                <Slider value={[damping]} onValueChange={([v]) => setDamping(v)} min={8} max={30} step={1} />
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
            <BouncyButton label={label} buttonColor={buttonColor} textColor={textColor} size={size} tiltDeg={tiltDeg} stiffness={stiffness} damping={damping} />
          </div>
        </div>
      )}
    </div>
  );
};

export default BouncyButtonPage;
