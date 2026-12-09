import { useState, useEffect } from "react";
import CurvedCardWheel, {
  DEFAULT_CURVED_WHEEL_ITEMS,
  CurvedWheelItem,
} from "@/components/animations/CurvedCardWheel";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
import MediaSlotsEditor from "@/components/MediaSlotsEditor";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw } from "lucide-react";

const exportImageRef = (src: string, fallbackPath: string) =>
  src.startsWith("http://") || src.startsWith("https://") ? src : fallbackPath;

const generateCurvedCardWheelCode = (params: {
  title: string;
  description: string;
  bgColor: string;
  titleColor: string;
  descriptionColor: string;
  cardRadius: number;
  cardGap: number;
  arcCurvature: number;
  items: CurvedWheelItem[];
}) => `import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

export interface CurvedWheelItem {
  id: string;
  title: string;
  image: string;
}

export interface CurvedCardWheelProps {
  items?: CurvedWheelItem[];
  title?: string;
  description?: string;
  bgColor?: string;
  titleColor?: string;
  descriptionColor?: string;
  cardRadius?: number;
  cardGap?: number;
  arcCurvature?: number;
  onActiveChange?: (item: CurvedWheelItem, index: number) => void;
  className?: string;
}

const DEFAULT_ITEMS: CurvedWheelItem[] = ${JSON.stringify(
  params.items.map((item, idx) => ({
    id: item.id,
    title: item.title,
    image: exportImageRef(item.image, `/images/wheel-${idx + 1}.jpg`),
  })),
  null,
  2
)};

const wrapOffset = (idx: number, position: number, total: number) => {
  let diff = (idx - position) % total;
  if (diff < 0) diff += total;
  if (diff > total / 2) diff -= total;
  return diff;
};

export const CurvedCardWheel = ({
  items = DEFAULT_ITEMS,
  title = ${JSON.stringify(params.title)},
  description = ${JSON.stringify(params.description)},
  bgColor = ${JSON.stringify(params.bgColor)},
  titleColor = ${JSON.stringify(params.titleColor)},
  descriptionColor = ${JSON.stringify(params.descriptionColor)},
  cardRadius = ${params.cardRadius},
  cardGap = ${params.cardGap},
  arcCurvature = ${params.arcCurvature},
  onActiveChange,
  className = "",
}: CurvedCardWheelProps) => {
  const containerRef = useRef<HTMLElement>(null);
  const [containerWidth, setContainerWidth] = useState(1120);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffsetCards, setDragOffsetCards] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const dragStartRef = useRef<{ x: number; moved: boolean } | null>(null);
  const total = items.length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => { const w = el.getBoundingClientRect().width; if (w > 0) setContainerWidth(w); };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isMobile = containerWidth < 680;
  const cardWidth = isMobile ? Math.min(210, Math.round(containerWidth * 0.56)) : 265;
  const cardHeight = isMobile ? 275 : 340;
  const effectiveGap = isMobile ? Math.round(cardGap * 0.52) : cardGap;
  const xStep = cardWidth + effectiveGap;
  const maxVisibleOff = Math.ceil((containerWidth * 0.5 + cardWidth) / Math.max(120, xStep)) + 0.5;

  const stepToIndex = useCallback((nextRawIdx: number) => {
    if (total === 0) return;
    const normalized = ((nextRawIdx % total) + total) % total;
    setActiveIndex(normalized);
    onActiveChange?.(items[normalized], normalized);
  }, [items, onActiveChange, total]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, moved: false };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    if (Math.abs(dx) > 4) dragStartRef.current.moved = true;
    setDragOffsetCards(Math.max(-1.6, Math.min(1.6, -dx / xStep)));
  };

  const handlePointerEnd = () => {
    if (!isDragging) return;
    const snapShift = Math.abs(dragOffsetCards) > 0.16 ? Math.round(dragOffsetCards) : 0;
    setIsDragging(false);
    if (snapShift !== 0) stepToIndex(activeIndex + snapShift);
    setDragOffsetCards(0);
    window.setTimeout(() => { dragStartRef.current = null; }, 0);
  };

  const continuousPos = activeIndex + dragOffsetCards;

  return (
    <section
      ref={containerRef}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); stepToIndex(activeIndex - 1); }
        else if (e.key === "ArrowRight") { e.preventDefault(); stepToIndex(activeIndex + 1); }
      }}
      style={{ backgroundColor: bgColor, fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
      className={\`relative w-full overflow-hidden select-none outline-none \${isMobile ? "py-9" : "py-14"} \${className}\`}
    >
      <div className={\`\${isMobile ? "px-5 mb-7" : "px-8 md:px-14 mb-10"} max-w-2xl text-left\`}>
        <h2 style={{ color: titleColor }} className={\`\${isMobile ? "text-2xl" : "text-3xl md:text-4xl"} font-bold tracking-tight leading-[1.12]\`}>{title}</h2>
        <p style={{ color: descriptionColor }} className={\`\${isMobile ? "text-sm mt-2.5" : "text-[15px] mt-3"} leading-relaxed max-w-xl\`}>{description}</p>
      </div>

      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        style={{ height: \`\${cardHeight + (isMobile ? 74 : 115)}px\` }}
        className={\`relative w-full flex items-start justify-center pt-3 overflow-hidden touch-pan-y \${isDragging ? "cursor-grabbing" : "cursor-grab"}\`}
      >
        {items.map((item, idx) => {
          const offset = wrapOffset(idx, continuousPos, total);
          const absOff = Math.abs(offset);
          const visible = absOff <= maxVisibleOff;
          const tx = offset * xStep;
          const curveFactor = isMobile ? arcCurvature * 0.65 : arcCurvature;
          const ty = Math.pow(absOff, 1.85) * curveFactor;
          const rotateDeg = offset * (isMobile ? 7.5 : 8.5);
          const scale = Math.max(0.86, 1 - absOff * 0.032);
          const opacity = 1;
          const zIndex = Math.max(1, 30 - Math.round(absOff * 6));

          return (
            <div
              key={item.id}
              onClick={() => { if (!dragStartRef.current?.moved && idx !== activeIndex) stepToIndex(idx); }}
              style={{
                width: \`\${cardWidth}px\`, height: \`\${cardHeight}px\`, borderRadius: \`\${cardRadius}px\`,
                zIndex, opacity: visible ? opacity : 0, visibility: visible ? "visible" : "hidden",
                transform: \`translate3d(\${tx.toFixed(2)}px, \${ty.toFixed(2)}px, 0) rotate(\${rotateDeg.toFixed(2)}deg) scale(\${scale.toFixed(4)})\`,
                transition: isDragging || reducedMotion ? "none" : "transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease",
                boxShadow: absOff < 0.5 ? "0 22px 44px -16px rgba(56, 25, 11, 0.24)" : "0 14px 30px -16px rgba(56, 25, 11, 0.16)",
              }}
              className="absolute top-2 overflow-hidden bg-neutral-100 border border-black/8 will-change-transform"
            >
              <img src={item.image} alt={item.title} draggable={false} referrerPolicy="no-referrer" className="w-full h-full object-cover pointer-events-none select-none" />
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex items-center justify-center gap-3 px-6">
        <button type="button" onClick={() => stepToIndex(activeIndex - 1)} aria-label="Previous item" style={{ color: titleColor, borderColor: "rgba(56, 25, 11, 0.16)" }} className="w-11 h-11 rounded-full border bg-white hover:bg-[#F4F0EC] active:scale-95 transition-all flex items-center justify-center shadow-sm cursor-pointer"><ArrowLeft className="w-4 h-4" /></button>
        <button type="button" onClick={() => stepToIndex(activeIndex + 1)} aria-label="Next item" style={{ color: titleColor, borderColor: "rgba(56, 25, 11, 0.16)" }} className="w-11 h-11 rounded-full border bg-white hover:bg-[#F4F0EC] active:scale-95 transition-all flex items-center justify-center shadow-sm cursor-pointer"><ArrowRight className="w-4 h-4" /></button>
      </div>
    </section>
  );
};

export default CurvedCardWheel;`;

const propsData = [
  { name: "items", type: "CurvedWheelItem[]", default: "7 photos", description: "Editorial portrait cards distributed evenly along the circular arc rail" },
  { name: "title", type: "string", default: '"Curated Spatial Archive"', description: "Left-aligned section heading displayed in crisp #38190B espresso" },
  { name: "description", type: "string", default: "Hero gray summary", description: "Left-aligned muted description positioned beneath the title" },
  { name: "bgColor", type: "string", default: '"#FFFFFF"', description: "Clean pure white section surface backdrop" },
  { name: "titleColor", type: "string", default: '"#38190B"', description: "Headline ink and arrow button stroke color" },
  { name: "descriptionColor", type: "string", default: '"#6B7280"', description: "Description text ink matching the hero gray tone" },
  { name: "cardRadius", type: "number", default: "24", description: "Corner radius in pixels on each wheel photo card (12 – 36)" },
  { name: "cardGap", type: "number", default: "46", description: "Horizontal gap in pixels separating neighboring cards along the wheel (8 – 96)" },
  { name: "arcCurvature", type: "number", default: "24", description: "Vertical circular wheel drop factor in pixels away from center (8 – 42)" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "lucide-react for ArrowLeft / ArrowRight controls; native Pointer Events drag and wheel arc math.",
  tailwind: "Works cleanly with Tailwind CSS v3.4+ and v4 utility classes.",
  fontsAndAliases: "Uses Plus Jakarta Sans editorial pairing with #38190B and #6B7280 typography.",
  frameworks: "Built for React 18/19 + TypeScript with touch-pan-y pointer capture and keyboard arrow navigation.",
};

const OVERVIEW_FAQS = [
  {
    question: "How does the curved wheel respond when grabbing and dragging?",
    answer:
      "Pointer capture tracks continuous horizontal swipe progress along the orbital arc in real time so every card curves downward and tilts naturally as it moves past center, snapping smoothly onto the nearest frame on release.",
  },
  {
    question: "Why is the header aligned left instead of centered?",
    answer:
      "Left-aligning the #38190B heading and #6B7280 summary gives the white canvas editorial magazine hierarchy while leaving unobstructed room beneath for the arched card sweep.",
  },
  {
    question: "Can users navigate with buttons or click adjacent tilted cards?",
    answer:
      "Yes. Visitors can grab anywhere across the card wheel, click any adjacent tilted frame, press keyboard Left/Right arrows, or step cleanly using the centered circular arrow buttons underneath.",
  },
  {
    question: "Is Curved Card Wheel free?",
    answer:
      "No — Curved Card Wheel is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const CurvedCardWheelPage = () => {
  const [title, setTitle] = useState("Curated Spatial Archive");
  const [description, setDescription] = useState(
    "Drag smoothly across the curved rail or step with the controls below to inspect each architectural study along a natural circular horizon."
  );
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [titleColor, setTitleColor] = useState("#38190B");
  const [descriptionColor, setDescriptionColor] = useState("#6B7280");
  const [cardRadius, setCardRadius] = useState(24);
  const [cardGap, setCardGap] = useState(46);
  const [arcCurvature, setArcCurvature] = useState(24);
  const [items, setItems] = useState<CurvedWheelItem[]>(DEFAULT_CURVED_WHEEL_ITEMS);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Curved Card Wheel — Orbital Drag & Swipe Gallery | AnimateKit";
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
    setTitle("Curated Spatial Archive");
    setDescription(
      "Drag smoothly across the curved rail or step with the controls below to inspect each architectural study along a natural circular horizon."
    );
    setBgColor("#FFFFFF");
    setTitleColor("#38190B");
    setDescriptionColor("#6B7280");
    setCardRadius(24);
    setCardGap(46);
    setArcCurvature(24);
    setItems(DEFAULT_CURVED_WHEEL_ITEMS);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Interactive</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Curved Card Wheel</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Crisp white-background editorial wheel with a left-aligned #38190B heading, muted gray description, continuous curved grab-and-swipe cards, circular navigation buttons, and custom photo imports.
        </p>
      </div>

      <div className="px-4 sm:px-6 md:px-8 pb-4 flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v as "preview" | "code")} className="bg-secondary rounded-lg p-1 w-fit">
          <ToggleGroupItem value="preview" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5">
            <Eye className="h-3.5 w-3.5" /> Preview
          </ToggleGroupItem>
          <ToggleGroupItem value="code" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5">
            <Code className="h-3.5 w-3.5" /> Code
          </ToggleGroupItem>
        </ToggleGroup>

        {view === "preview" && (
          <div className="flex items-center gap-2">
            <ToggleGroup type="single" value={viewportMode} onValueChange={(v) => v && setViewportMode(v as "desktop" | "mobile")} className="bg-secondary rounded-lg p-1">
              <ToggleGroupItem value="desktop" aria-label="Desktop viewport" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3 py-1.5 text-xs rounded-md gap-1.5">
                <Monitor className="h-3.5 w-3.5" /> Desktop
              </ToggleGroupItem>
              <ToggleGroupItem value="mobile" aria-label="Mobile viewport" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3 py-1.5 text-xs rounded-md gap-1.5">
                <Smartphone className="h-3.5 w-3.5" /> Mobile
              </ToggleGroupItem>
            </ToggleGroup>
            <Button variant="outline" size="sm" onClick={() => setIsFullscreen(true)} className="h-8 text-xs gap-1.5">
              <Maximize2 className="h-3.5 w-3.5" /> Full Screen
            </Button>
          </div>
        )}
      </div>

      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame flush={viewportMode === "desktop"} onReload={() => setKey((k) => k + 1)}>
            {viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-white">
                <CurvedCardWheel
                  key={`${key}-mobile`}
                  items={items}
                  title={title}
                  description={description}
                  bgColor={bgColor}
                  titleColor={titleColor}
                  descriptionColor={descriptionColor}
                  cardRadius={cardRadius}
                  cardGap={cardGap}
                  arcCurvature={arcCurvature}
                  forceMobile
                />
              </div>
            ) : (
              <CurvedCardWheel
                key={`${key}-desktop`}
                items={items}
                title={title}
                description={description}
                bgColor={bgColor}
                titleColor={titleColor}
                descriptionColor={descriptionColor}
                cardRadius={cardRadius}
                cardGap={cardGap}
                arcCurvature={arcCurvature}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateCurvedCardWheelCode({
              title,
              description,
              bgColor,
              titleColor,
              descriptionColor,
              cardRadius,
              cardGap,
              arcCurvature,
              items,
            })}
            language="tsx"
          />
        )}
      </div>

      <div className="px-4 sm:px-6 md:px-8 pb-6 flex justify-center">
        <div role="tablist" aria-label="Component overview and customization" className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-lg shadow-black/20">
          <button type="button" role="tab" aria-selected={lowerTab === "overview"} onClick={() => setLowerTab("overview")} className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors ${lowerTab === "overview" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
            Overview
          </button>
          <button type="button" role="tab" aria-selected={lowerTab === "customize"} onClick={() => setLowerTab("customize")} className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors ${lowerTab === "customize" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
            Customize
          </button>
        </div>
      </div>

      {lowerTab === "overview" ? (
        <ProOverviewSection
          kicker="Circular Arc Slider"
          title="Curved Card Wheel — React & Tailwind CSS Orbital Image Rail"
          description="Built on a bright white canvas with left-aligned #38190B title and hero-gray summary copy, Curved Card Wheel curves neighboring cards smoothly downward along an arc as visitors grab, swipe, or step cleanly with circular navigation arrows."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Customize Curved Card Wheel</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Section Title</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Description Copy</Label>
                <Input value={description} onChange={(e) => setDescription(e.target.value)} className="h-8 text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Section Background</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Title Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={titleColor} onChange={(e) => setTitleColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={titleColor} onChange={(e) => setTitleColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Description Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={descriptionColor} onChange={(e) => setDescriptionColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={descriptionColor} onChange={(e) => setDescriptionColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Card Gap <span className="text-primary ml-1 tabular-nums">{cardGap}px</span>
                </Label>
                <Slider value={[cardGap]} onValueChange={([v]) => setCardGap(v)} min={8} max={96} step={2} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Card Corner Radius <span className="text-primary ml-1 tabular-nums">{cardRadius}px</span>
                </Label>
                <Slider value={[cardRadius]} onValueChange={([v]) => setCardRadius(v)} min={12} max={36} step={2} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Arc Curvature <span className="text-primary ml-1 tabular-nums">{arcCurvature}px</span>
                </Label>
                <Slider value={[arcCurvature]} onValueChange={([v]) => setArcCurvature(v)} min={8} max={42} step={2} />
              </div>
            </div>

            <MediaSlotsEditor
              heading="Import Wheel Images"
              items={items}
              defaultItems={DEFAULT_CURVED_WHEEL_ITEMS}
              showTitle={false}
              onChange={setItems}
            />
          </div>
        </div>
      )}

      <div className="px-4 sm:px-6 md:px-8 pb-12">
        <PropsTable props={propsData} />
      </div>

      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Curved Card Wheel full screen preview"
          className={`fixed inset-0 z-50 bg-white flex items-center justify-center overflow-y-auto ${
            viewportMode === "mobile" ? "p-4 sm:p-8" : "p-0"
          }`}
        >
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="fixed top-4 right-4 z-[60] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg"
          >
            <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
          </button>

          {viewportMode === "mobile" ? (
            <div className="w-full max-w-[390px] mx-auto bg-white rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden">
              <CurvedCardWheel
                key={`${key}-fs-mobile`}
                items={items}
                title={title}
                description={description}
                bgColor={bgColor}
                titleColor={titleColor}
                descriptionColor={descriptionColor}
                cardRadius={cardRadius}
                cardGap={cardGap}
                arcCurvature={arcCurvature}
                forceMobile
              />
            </div>
          ) : (
            <CurvedCardWheel
              key={`${key}-fs-desktop`}
              items={items}
              title={title}
              description={description}
              bgColor={bgColor}
              titleColor={titleColor}
              descriptionColor={descriptionColor}
              cardRadius={cardRadius}
              cardGap={cardGap}
              arcCurvature={arcCurvature}
              className="w-full min-h-screen flex flex-col justify-center"
            />
          )}
        </div>
      )}
    </div>
  );
};

export default CurvedCardWheelPage;
