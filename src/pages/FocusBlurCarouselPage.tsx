import { useState, useEffect } from "react";
import FocusBlurCarousel, {
  DEFAULT_FOCUS_BLUR_ITEMS,
  FocusBlurCarouselItem,
} from "@/components/animations/FocusBlurCarousel";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
import MediaSlotsEditor from "@/components/MediaSlotsEditor";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw } from "lucide-react";

const exportImageRef = (src: string, fallbackPath: string) =>
  src.startsWith("http://") || src.startsWith("https://") ? src : fallbackPath;

const generateFocusBlurCarouselCode = (params: {
  cardRadius: number;
  blurAmount: number;
  cardGap: number;
  items: FocusBlurCarouselItem[];
}) => `import { useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface FocusBlurCarouselItem {
  id: string;
  title: string;
  image: string;
}

export interface FocusBlurCarouselProps {
  items?: FocusBlurCarouselItem[];
  cardRadius?: number;
  blurAmount?: number;
  cardGap?: number;
  onActiveChange?: (item: FocusBlurCarouselItem, index: number) => void;
  className?: string;
}

const DEFAULT_ITEMS: FocusBlurCarouselItem[] = ${JSON.stringify(
  params.items.map((item, idx) => ({
    id: item.id,
    title: item.title,
    image: exportImageRef(item.image, `/images/focus-${idx + 1}.jpg`),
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

export const FocusBlurCarousel = ({
  items = DEFAULT_ITEMS,
  cardRadius = ${params.cardRadius},
  blurAmount = ${params.blurAmount},
  cardGap = ${params.cardGap},
  onActiveChange,
  className = "",
}: FocusBlurCarouselProps) => {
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
  const cardWidth = isMobile ? Math.min(235, Math.round(containerWidth * 0.62)) : 310;
  const cardHeight = isMobile ? 315 : 410;
  const effectiveGap = isMobile ? Math.round(cardGap * 0.65) : cardGap;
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
  const dominantIndex = total > 0 ? ((Math.round(continuousPos) % total) + total) % total : 0;

  return (
    <section
      ref={containerRef}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); stepToIndex(activeIndex - 1); }
        else if (e.key === "ArrowRight") { e.preventDefault(); stepToIndex(activeIndex + 1); }
      }}
      className={\`relative w-full overflow-hidden bg-[#0D0D0F] select-none outline-none \${isMobile ? "min-h-[500px] py-12" : "min-h-[590px] py-16"} flex items-center justify-center \${className}\`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {items.map((item, idx) => (
          <img
            key={\`bg-\${item.id}\`}
            src={item.image}
            alt=""
            draggable={false}
            referrerPolicy="no-referrer"
            style={{
              opacity: idx === dominantIndex ? 1 : 0,
              transition: reducedMotion ? "none" : "opacity 640ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ))}
        <div className="absolute inset-0 bg-black/28" />
      </div>

      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        style={{ height: \`\${cardHeight + 24}px\` }}
        className={\`relative z-10 w-full flex items-center justify-center touch-pan-y \${isDragging ? "cursor-grabbing" : "cursor-grab"}\`}
      >
        {items.map((item, idx) => {
          const offset = wrapOffset(idx, continuousPos, total);
          const absOff = Math.abs(offset);
          const visible = absOff <= maxVisibleOff;
          const tx = offset * xStep;
          const blurT = Math.min(1, Math.max(0, (absOff - 0.12) / 0.65));
          const cardBlur = blurT * blurAmount;
          const cardOpacity = 1;
          const zIndex = Math.max(1, 30 - Math.round(absOff * 6));

          return (
            <div
              key={item.id}
              onClick={() => { if (!dragStartRef.current?.moved && idx !== activeIndex) stepToIndex(idx); }}
              style={{
                width: \`\${cardWidth}px\`, height: \`\${cardHeight}px\`, borderRadius: \`\${cardRadius}px\`,
                zIndex, opacity: visible ? cardOpacity : 0, visibility: visible ? "visible" : "hidden",
                transform: \`translate3d(\${tx.toFixed(2)}px, 0px, 0px)\`,
                filter: \`blur(\${cardBlur.toFixed(2)}px)\`,
                transition: isDragging || reducedMotion ? "none" : "transform 540ms cubic-bezier(0.22, 1, 0.36, 1), filter 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease",
                boxShadow: absOff < 0.35 ? "0 24px 55px -12px rgba(0, 0, 0, 0.48)" : "0 12px 30px -12px rgba(0, 0, 0, 0.32)",
              }}
              className="absolute overflow-hidden border border-white/25 will-change-transform"
            >
              <img src={item.image} alt={item.title} draggable={false} referrerPolicy="no-referrer" className="w-full h-full object-cover pointer-events-none select-none" />
            </div>
          );
        })}
      </div>

      <button type="button" aria-label="Previous image" onClick={() => stepToIndex(activeIndex - 1)} className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full border border-white/25 bg-black/30 backdrop-blur-md text-white hover:bg-black/50 transition-colors flex items-center justify-center cursor-pointer"><ChevronLeft className="w-5 h-5" /></button>
      <button type="button" aria-label="Next image" onClick={() => stepToIndex(activeIndex + 1)} className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full border border-white/25 bg-black/30 backdrop-blur-md text-white hover:bg-black/50 transition-colors flex items-center justify-center cursor-pointer"><ChevronRight className="w-5 h-5" /></button>
    </section>
  );
};

export default FocusBlurCarousel;`;

const propsData = [
  { name: "items", type: "FocusBlurCarouselItem[]", default: "6 photos", description: "Media frames rendered along a straight horizontal track with live full-section backdrop crossfades" },
  { name: "cardRadius", type: "number", default: "20", description: "Rounded border radius in pixels for all foreground cards (8 – 36)" },
  { name: "blurAmount", type: "number", default: "8", description: "Atmospheric optical blur intensity in pixels applied to neighboring off-center cards (2 – 18)" },
  { name: "cardGap", type: "number", default: "28", description: "Horizontal gap in pixels separating neighboring cards on the horizontal track (12 – 56)" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "lucide-react for ChevronLeft / ChevronRight buttons; native Pointer Events horizontal drag.",
  tailwind: "Works seamlessly with Tailwind CSS v3.4+ and v4 utility classes.",
  fontsAndAliases: "Pure distraction-free imagery with zero text overlays; standalone TSX export.",
  frameworks: "Built for React 18/19 + TypeScript with smooth crossfading GPU background layers.",
};

const OVERVIEW_FAQS = [
  {
    question: "How does the background transition stay synchronized with the center card?",
    answer:
      "Every slide maintains an identically ordered background layer beneath a soft dark contrast tint; as you swipe or step left and right, the active photograph crossfades cleanly into crisp full-section background presence while the centered card stays fixed and razor-sharp.",
  },
  {
    question: "Why do only the off-center cards blur while remaining the same dimensions?",
    answer:
      "Keeping card dimensions completely uniform avoids distracting size jumps and relies cleanly on optical focus—blurring adjacent frames gently so your eye locks onto the sharp centerpiece photo without overlaid typography.",
  },
  {
    question: "Can visitors import their own photography into every slot?",
    answer:
      "Yes. Open the Customize tab below to upload image files directly from your device or paste live URLs into any slot, and copy updated TypeScript code right from the Code view.",
  },
  {
    question: "Is Focus Blur Carousel free?",
    answer:
      "No — Focus Blur Carousel is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const FocusBlurCarouselPage = () => {
  const [cardRadius, setCardRadius] = useState(20);
  const [blurAmount, setBlurAmount] = useState(8);
  const [cardGap, setCardGap] = useState(28);
  const [items, setItems] = useState<FocusBlurCarouselItem[]>(DEFAULT_FOCUS_BLUR_ITEMS);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Focus Blur Carousel — Optical Blur & Live Backdrop Slider | AnimateKit";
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
    setCardRadius(20);
    setBlurAmount(8);
    setCardGap(28);
    setItems(DEFAULT_FOCUS_BLUR_ITEMS);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Interactive</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Focus Blur Carousel</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Text-free horizontal gallery keeping every foreground card uniform in size while only the centerpiece photo stays crystal sharp against soft-blurred neighbors and a live crossfading full-section background.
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
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#0D0D0F]">
                <FocusBlurCarousel
                  key={`${key}-mobile`}
                  items={items}
                  cardRadius={cardRadius}
                  blurAmount={blurAmount}
                  cardGap={cardGap}
                  forceMobile
                />
              </div>
            ) : (
              <FocusBlurCarousel
                key={`${key}-desktop`}
                items={items}
                cardRadius={cardRadius}
                blurAmount={blurAmount}
                cardGap={cardGap}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateFocusBlurCarouselCode({
              cardRadius,
              blurAmount,
              cardGap,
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
          kicker="Optical Focus Gallery"
          title="Focus Blur Carousel — React & Tailwind CSS Live-Backdrop Horizontal Slider"
          description="Straight horizontal swipe carousel with zero overlaid text where adjacent cards soften under optical blur while the centered frame holds razor-sharp focus and drives the entire section background."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Customize Focus Blur Carousel</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Side Card Blur <span className="text-primary ml-1 tabular-nums">{blurAmount}px</span>
                </Label>
                <Slider value={[blurAmount]} onValueChange={([v]) => setBlurAmount(v)} min={2} max={18} step={1} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Card Corner Radius <span className="text-primary ml-1 tabular-nums">{cardRadius}px</span>
                </Label>
                <Slider value={[cardRadius]} onValueChange={([v]) => setCardRadius(v)} min={8} max={36} step={2} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Card Gap <span className="text-primary ml-1 tabular-nums">{cardGap}px</span>
                </Label>
                <Slider value={[cardGap]} onValueChange={([v]) => setCardGap(v)} min={12} max={56} step={2} />
              </div>
            </div>

            <MediaSlotsEditor
              heading="Import Carousel Images"
              items={items}
              defaultItems={DEFAULT_FOCUS_BLUR_ITEMS}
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
          aria-label="Focus Blur Carousel full screen preview"
          className={`fixed inset-0 z-50 bg-[#0D0D0F] flex items-center justify-center overflow-y-auto ${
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
            <div className="w-full max-w-[390px] mx-auto bg-[#0D0D0F] rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden">
              <FocusBlurCarousel
                key={`${key}-fs-mobile`}
                items={items}
                cardRadius={cardRadius}
                blurAmount={blurAmount}
                cardGap={cardGap}
                forceMobile
                className="min-h-[640px] rounded-none"
              />
            </div>
          ) : (
            <FocusBlurCarousel
              key={`${key}-fs-desktop`}
              items={items}
              cardRadius={cardRadius}
              blurAmount={blurAmount}
              cardGap={cardGap}
              className="w-full min-h-screen rounded-none"
            />
          )}
        </div>
      )}
    </div>
  );
};

export default FocusBlurCarouselPage;
