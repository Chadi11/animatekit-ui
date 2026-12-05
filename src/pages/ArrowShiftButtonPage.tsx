import { useState, useEffect } from "react";
import ArrowShiftButton from "@/components/animations/ArrowShiftButton";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import botanicalBackdropImg from "@/assets/images/botanical_glass_backdrop_1796471739017.jpg";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw, RotateCw } from "lucide-react";

const generateCode = (
  label: string,
  glassColor: string,
  textColor: string,
  size: "sm" | "md" | "lg",
  durationMs: number
) => `import { useState, useEffect, useRef } from "react";

export interface ArrowShiftButtonProps {
  label?: string;
  glassColor?: string;
  textColor?: string;
  size?: "sm" | "md" | "lg";
  durationMs?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { height: 42, fontSize: 14, paddingX: 20, arrowSize: 15, arrowGap: 10 },
  md: { height: 50, fontSize: 16, paddingX: 24, arrowSize: 17, arrowGap: 12 },
  lg: { height: 58, fontSize: 17, paddingX: 28, arrowSize: 19, arrowGap: 14 },
};

const hexToRgba = (hex: string, alpha: number) => {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return \`rgba(\${r}, \${g}, \${b}, \${alpha})\`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return \`rgba(\${r}, \${g}, \${b}, \${alpha})\`;
  }
  return hex;
};

const ArrowShiftButton = ({
  label = ${JSON.stringify(label)},
  glassColor = ${JSON.stringify(glassColor)},
  textColor = ${JSON.stringify(textColor)},
  size = ${JSON.stringify(size)},
  durationMs = ${durationMs},
  onClick,
  className = "",
}: ArrowShiftButtonProps) => {
  const cfg = SIZE_CONFIG[size];
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const [labelWidth, setLabelWidth] = useState(96);
  const [hovered, setHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = labelRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.ceil(el.getBoundingClientRect().width);
      if (w > 0) setLabelWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [label, size]);

  const slotWidth = cfg.arrowSize + cfg.arrowGap;
  const contentWidth = labelWidth + slotWidth;
  const clipOutDistance = cfg.paddingX + cfg.arrowSize + 10;
  const easing = "cubic-bezier(0.22, 1, 0.36, 1)";
  const transitionDuration = reducedMotion ? "0ms" : \`\${durationMs}ms\`;
  const bgRgba = glassColor.startsWith("#") ? hexToRgba(glassColor, 0.56) : glassColor;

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
      className={\`relative inline-flex items-center justify-center rounded-full overflow-hidden cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-white/60 \${className}\`}
      style={{
        height: cfg.height,
        paddingLeft: cfg.paddingX,
        paddingRight: cfg.paddingX,
        backgroundColor: bgRgba,
        color: textColor,
        backdropFilter: "blur(14px) saturate(140%)",
        WebkitBackdropFilter: "blur(14px) saturate(140%)",
        border: "1px solid rgba(255, 255, 255, 0.16)",
        boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 12px 30px rgba(0, 0, 0, 0.28)",
      }}
      aria-label={label}
    >
      <span className="relative inline-flex items-center" style={{ width: contentWidth, height: cfg.height }}>
        <span
          aria-hidden="true"
          className="absolute left-0 top-1/2 flex items-center justify-center will-change-transform"
          style={{
            width: cfg.arrowSize,
            height: cfg.arrowSize,
            transform: hovered ? "translate3d(0, -50%, 0)" : \`translate3d(-\${clipOutDistance}px, -50%, 0)\`,
            opacity: hovered ? 1 : 0.35,
            transition: \`transform \${transitionDuration} \${easing}, opacity \${transitionDuration} \${easing}\`,
          }}
        >
          <svg width={cfg.arrowSize} height={cfg.arrowSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="13 6 19 12 13 18" />
          </svg>
        </span>
        <span
          ref={labelRef}
          className="inline-block whitespace-nowrap font-medium tracking-[-0.01em] will-change-transform"
          style={{
            fontSize: cfg.fontSize,
            transform: hovered ? \`translate3d(\${slotWidth}px, 0, 0)\` : "translate3d(0, 0, 0)",
            transition: \`transform \${transitionDuration} \${easing}\`,
          }}
        >
          {label}
        </span>
        <span
          aria-hidden="true"
          className="absolute right-0 top-1/2 flex items-center justify-center will-change-transform"
          style={{
            width: cfg.arrowSize,
            height: cfg.arrowSize,
            transform: hovered ? \`translate3d(\${clipOutDistance}px, -50%, 0)\` : "translate3d(0, -50%, 0)",
            opacity: hovered ? 0.35 : 1,
            transition: \`transform \${transitionDuration} \${easing}, opacity \${transitionDuration} \${easing}\`,
          }}
        >
          <svg width={cfg.arrowSize} height={cfg.arrowSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="13 6 19 12 13 18" />
          </svg>
        </span>
      </span>
    </button>
  );
};

export default ArrowShiftButton;`;

const propsData = [
  { name: "label", type: "string", default: '"Join for free"', description: "Text label inside the frosted glass capsule." },
  { name: "glassColor", type: "string", default: '"#141416"', description: "Base color tinted at 56% opacity behind the backdrop blur." },
  { name: "textColor", type: "string", default: '"#FFFFFF"', description: "Ink color for both arrows and the button label." },
  { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls pill height, horizontal padding, text scale, and arrow size." },
  { name: "durationMs", type: "number", default: "460", description: "Duration in milliseconds for the arrow shift and text slide." },
  { name: "onClick", type: "() => void", default: "undefined", description: "Optional click handler invoked when pressed." },
];

const FAQ_ITEMS = [
  {
    q: "How does the arrow disappear out one edge and reappear on the other?",
    a: "The frosted capsule applies overflow: hidden so the right arrow slides past the curved right clip edge at the exact same moment a twin arrow glides in through the clipped left edge while the text translates horizontally.",
  },
  {
    q: "Is the botanical background photo included in the copied Code?",
    a: "No. The botanical still life is strictly for this live preview stage so you can inspect the frosted backdrop-blur refraction. The Code tab exports only the standalone ArrowShiftButton.",
  },
  {
    q: "How does it reverse when the user leaves the button?",
    a: "Because all three elements—left arrow, label, and right arrow—are driven by synchronized GPU transforms, moving the pointer away reverses the exact path smoothly.",
  },
  {
    q: "Does it require external animation libraries?",
    a: "No. It runs solely on React hooks, ResizeObserver, and GPU-composited CSS transitions with zero runtime dependencies.",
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

const ArrowShiftButtonPage = () => {
  const [label, setLabel] = useState("Join for free");
  const [glassColor, setGlassColor] = useState("#141416");
  const [textColor, setTextColor] = useState("#FFFFFF");
  const [size, setSize] = useState<"sm" | "md" | "lg">("md");
  const [durationMs, setDurationMs] = useState(460);
  const [showBotanicalStage, setShowBotanicalStage] = useState(true);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Arrow Shift Button — React & Tailwind Frosted Glass CTA | AnimateKit";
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
    setLabel("Join for free");
    setGlassColor("#141416");
    setTextColor("#FFFFFF");
    setSize("md");
    setDurationMs(460);
    setShowBotanicalStage(true);
  };

  const renderPreviewStage = (fullscreenMode = false) => (
    <div
      className={`relative overflow-hidden flex items-center justify-center ${
        fullscreenMode ? "min-h-screen w-full p-6" : "min-h-[280px] sm:min-h-[340px] p-6 sm:p-10"
      }`}
      style={{
        background: "radial-gradient(circle at 35% 30%, #243825 0%, #141a14 55%, #0c0c0f 100%)",
      }}
    >
      {showBotanicalStage && (
        <img
          src={botanicalBackdropImg}
          alt="Moody botanical glass preview backdrop"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-90 pointer-events-none select-none"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/20 pointer-events-none"
      />
      <div className="relative z-10">
        <ArrowShiftButton
          label={label}
          glassColor={glassColor}
          textColor={textColor}
          size={size}
          durationMs={durationMs}
        />
      </div>
    </div>
  );

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Buttons</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Arrow Shift Button</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Frosted-glass capsule button where hovering glides the right arrow smoothly out the clipped edge while an incoming arrow enters on the left, gently pushing the label over.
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

      {/* Preview OR Code */}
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

              <div key={key}>{renderPreviewStage(false)}</div>
            </div>
          </div>
        ) : (
          <CodeBlock code={generateCode(label, glassColor, textColor, size, durationMs)} language="tsx" />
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
              <p className="text-[10px] font-mono uppercase tracking-widest text-primary">Frosted Glass Edge Traversal</p>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Arrow Shift Button — React &amp; Tailwind Frosted Glass CTA
              </h2>
              <p className="text-sm text-[#B5B5BD] leading-relaxed max-w-3xl">
                Designed for photographic hero sections, video cards, and dark glass interfaces, Arrow Shift Button pairs backdrop-blur refraction with synchronized dual-arrow traversal—clipping the outgoing arrow cleanly past the right rim while the incoming arrow surfaces smoothly on the left.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Edge-Clipped Wrap Motion</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Both arrows animate simultaneously across the pill's overflow-hidden mask so mid-flight frames show the arrow parting and reforming cleanly.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">True Glass Refraction</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Tinted translucent surface with 14px backdrop blur and specular inner rim shines over photography without muddying typography contrast.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Reversible &amp; Clean Code</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  The botanical stage stays strictly inside this preview—copied TSX drops directly onto your own hero photography or dark canvas.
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
                <Label className="text-xs text-muted-foreground">Glass Base Tint</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={glassColor} onChange={(e) => setGlassColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={glassColor} onChange={(e) => setGlassColor(e.target.value)} className="h-8 text-xs font-mono" />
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
                  Slide Duration <span className="text-primary ml-1 tabular-nums">{durationMs}ms</span>
                </Label>
                <Slider value={[durationMs]} onValueChange={([v]) => setDurationMs(v)} min={240} max={820} step={20} />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Botanical Photo Backdrop (Preview Only)</Label>
                <div className="flex items-center gap-3 h-8">
                  <Switch checked={showBotanicalStage} onCheckedChange={setShowBotanicalStage} />
                  <span className="text-xs text-muted-foreground">{showBotanicalStage ? "Botanical glass stage" : "Dark emerald gradient"}</span>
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
        <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto" role="dialog" aria-modal="true" aria-label="Full screen button preview">
          <div className="fixed top-4 right-4 z-50">
            <Button variant="secondary" size="sm" onClick={() => setIsFullscreen(false)} className="bg-white/95 hover:bg-white text-neutral-900 border border-black/10 shadow-lg gap-1.5 text-xs">
              <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
            </Button>
          </div>
          {renderPreviewStage(true)}
        </div>
      )}
    </div>
  );
};

export default ArrowShiftButtonPage;
