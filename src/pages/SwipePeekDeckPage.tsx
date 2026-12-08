import { useState, useEffect } from "react";
import SwipePeekDeck, {
  DEFAULT_SWIPE_PEEK_CARDS,
  SwipePeekCardItem,
} from "@/components/animations/SwipePeekDeck";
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

const generateSwipePeekDeckCode = (params: {
  bgColor: string;
  textColor: string;
  accentColor: string;
  cardRadius: number;
  peekSpread: number;
  cards: SwipePeekCardItem[];
}) => `import { useState, useRef, useEffect, useCallback } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

export interface SwipePeekCardItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
}

export interface SwipePeekDeckProps {
  cards?: SwipePeekCardItem[];
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  cardRadius?: number;
  peekSpread?: number;
  onCardChange?: (card: SwipePeekCardItem, index: number) => void;
  className?: string;
}

const DEFAULT_CARDS: SwipePeekCardItem[] = ${JSON.stringify(
  params.cards.map((c, idx) => ({
    id: c.id,
    title: c.title,
    subtitle: c.subtitle,
    image: exportImageRef(c.image, `/images/deck-card-${idx + 1}.jpg`),
  })),
  null,
  2
)};

const wrapOffset = (idx: number, activeIdx: number, total: number) => {
  let diff = (idx - activeIdx) % total;
  if (diff < 0) diff += total;
  if (diff > Math.floor(total / 2)) diff -= total;
  return diff;
};

export const SwipePeekDeck = ({
  cards = DEFAULT_CARDS,
  bgColor = ${JSON.stringify(params.bgColor)},
  textColor = ${JSON.stringify(params.textColor)},
  accentColor = ${JSON.stringify(params.accentColor)},
  cardRadius = ${params.cardRadius},
  peekSpread = ${params.peekSpread},
  onCardChange,
  className = "",
}: SwipePeekDeckProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1120);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [swingState, setSwingState] = useState<{ index: number; dir: -1 | 1; phase: "out" | "tuck" } | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const dragStartRef = useRef<{ x: number; pointerId: number } | null>(null);
  const timerRef = useRef<number | null>(null);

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

  useEffect(() => () => { if (timerRef.current) window.clearTimeout(timerRef.current); }, []);

  const isMobile = containerWidth < 680;
  const total = cards.length;
  const cardWidth = isMobile ? Math.min(240, Math.round(containerWidth * 0.64)) : 310;
  const cardHeight = isMobile ? 310 : 395;
  const effectiveSpread = isMobile ? Math.round(peekSpread * 0.56) : peekSpread;

  const triggerSwipe = useCallback((dir: -1 | 1) => {
    if (total <= 1 || swingState) return;
    const leavingIdx = activeIndex;
    const nextIdx = dir === -1 ? (activeIndex + 1) % total : (activeIndex - 1 + total) % total;
    if (reducedMotion) {
      setActiveIndex(nextIdx); setDragX(0); onCardChange?.(cards[nextIdx], nextIdx); return;
    }
    setSwingState({ index: leavingIdx, dir, phase: "out" });
    setDragX(0);
    timerRef.current = window.setTimeout(() => {
      setActiveIndex(nextIdx);
      setSwingState({ index: leavingIdx, dir, phase: "tuck" });
      onCardChange?.(cards[nextIdx], nextIdx);
      timerRef.current = window.setTimeout(() => setSwingState(null), 320);
    }, 170);
  }, [activeIndex, cards, onCardChange, reducedMotion, swingState, total]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (swingState) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, pointerId: e.pointerId };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    setDragX(Math.max(-220, Math.min(220, e.clientX - dragStartRef.current.x)));
  };

  const handlePointerEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    dragStartRef.current = null;
    if (Math.abs(dragX) > 48) triggerSwipe(dragX < 0 ? -1 : 1);
    else setDragX(0);
  };

  return (
    <section
      ref={containerRef}
      style={{ backgroundColor: bgColor, color: textColor, fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
      className={\`relative w-full overflow-hidden rounded-2xl \${isMobile ? "min-h-[540px] px-4 py-8" : "min-h-[600px] px-8 py-12"} flex flex-col items-center justify-between select-none \${className}\`}
    >
      <div className="w-full max-w-[680px] flex items-center justify-between text-xs">
        <span className="font-mono uppercase tracking-[0.16em] opacity-75">Grab &amp; Swipe Cards</span>
        <span className="font-mono tabular-nums opacity-85">{String(activeIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
      </div>

      <div style={{ height: \`\${cardHeight + 36}px\` }} className="relative w-full flex items-center justify-center my-4 touch-pan-y">
        {cards.map((card, idx) => {
          const offset = wrapOffset(idx, activeIndex, total);
          const isFront = offset === 0;
          const isSwinging = swingState?.index === idx;
          const absOff = Math.abs(offset);
          let tx = offset * effectiveSpread;
          let ty = absOff * 10;
          let scale = Math.max(0.76, 1 - absOff * 0.085);
          let rot = offset * (isMobile ? 4.2 : 5.2);
          let brightness = Math.max(0.55, 1 - absOff * 0.16);
          let zIndex = 30 - absOff * 8;
          let opacity = absOff > 2 ? 0 : 1;

          if (isFront && !isSwinging) { tx = dragX; rot = dragX * 0.045; ty = Math.abs(dragX) * 0.04; zIndex = 40; }
          if (isSwinging && swingState) {
            if (swingState.phase === "out") { tx = swingState.dir * (cardWidth * 0.72); ty = -14; rot = swingState.dir * 12; scale = 0.94; zIndex = 45; brightness = 0.96; }
            else { zIndex = 12; opacity = absOff > 2 ? 0.45 : 1; }
          }

          return (
            <div
              key={card.id}
              onPointerDown={isFront ? handlePointerDown : undefined}
              onPointerMove={isFront ? handlePointerMove : undefined}
              onPointerUp={isFront ? handlePointerEnd : undefined}
              onPointerCancel={isFront ? handlePointerEnd : undefined}
              onClick={() => { if (!isFront && !isDragging && !swingState) triggerSwipe(offset > 0 ? -1 : 1); }}
              style={{
                width: \`\${cardWidth}px\`, height: \`\${cardHeight}px\`, borderRadius: \`\${cardRadius}px\`, zIndex, opacity,
                transform: \`translate3d(\${tx}px, \${ty}px, 0) scale(\${scale}) rotate(\${rot}deg)\`,
                filter: \`brightness(\${brightness})\`,
                transition: isFront && isDragging ? "none" : "transform 460ms cubic-bezier(0.22, 1, 0.36, 1), filter 360ms ease, opacity 300ms ease",
              }}
              className={\`absolute overflow-hidden border border-white/15 shadow-2xl \${isFront ? (isDragging ? "cursor-grabbing" : "cursor-grab") : "cursor-pointer"}\`}
            >
              <img src={card.image} alt={card.title} draggable={false} referrerPolicy="no-referrer" className="w-full h-full object-cover pointer-events-none" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 text-left">
                <p className="text-[16px] font-semibold text-white">{card.title}</p>
                <p className="text-[12px] text-white/75 mt-0.5">{card.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="w-full max-w-[440px] flex items-center justify-between gap-4">
        <button type="button" onClick={() => triggerSwipe(1)} aria-label="Previous card" className="w-11 h-11 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 flex items-center justify-center cursor-pointer"><ArrowLeft className="w-4 h-4" /></button>
        <div className="flex items-center gap-1.5">
          {cards.map((c, idx) => (
            <button key={c.id} type="button" aria-label={c.title} onClick={() => !swingState && setActiveIndex(idx)} style={{ backgroundColor: idx === activeIndex ? accentColor : "rgba(244,240,236,0.28)" }} className={\`h-1.5 rounded-full transition-all cursor-pointer \${idx === activeIndex ? "w-6" : "w-1.5"}\`} />
          ))}
        </div>
        <button type="button" onClick={() => triggerSwipe(-1)} aria-label="Next card" className="w-11 h-11 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 flex items-center justify-center cursor-pointer"><ArrowRight className="w-4 h-4" /></button>
      </div>
    </section>
  );
};

export default SwipePeekDeck;`;

const propsData = [
  { name: "cards", type: "SwipePeekCardItem[]", default: "5 cards", description: "Editorial photo cards fanned symmetrically so behind-cards peek left and right" },
  { name: "bgColor", type: "string", default: '"#38190B"', description: "Warm deep espresso showcase stage background color" },
  { name: "textColor", type: "string", default: '"#F4F0EC"', description: "Ivory text and control icon ink color" },
  { name: "accentColor", type: "string", default: '"#FF9E00"', description: "Active pagination indicator pill highlight color" },
  { name: "cardRadius", type: "number", default: "24", description: "Rounded corner radius in pixels across stacked photo cards (12 – 36)" },
  { name: "peekSpread", type: "number", default: "56", description: "Horizontal peeking offset in pixels exposing stacked cards on left and right sides" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "lucide-react for ArrowLeft and ArrowRight controls; native Pointer Events drag and swipe physics.",
  tailwind: "Works cleanly with Tailwind CSS v3.4+ and v4 utility classes.",
  fontsAndAliases: "Uses Plus Jakarta Sans with tabular numerals; standalone TSX export.",
  frameworks: "Built for React 18/19 + TypeScript with touch-pan-y pointer capture.",
};

const OVERVIEW_FAQS = [
  {
    question: "How do visitors see there are more cards stacked behind the first photo?",
    answer:
      "Cards wrap symmetrically around the active index (-1/+1 and -2/+2 offsets) with scaled layers and subtle tilt, so the edges of trailing cards visibly peek out on both left and right sides right from initial load.",
  },
  {
    question: "What happens when I grab and swipe a card left or right?",
    answer:
      "Pointer capture tracks 1:1 horizontal drag tilt; releasing past the threshold arcs the front card smoothly outward, lowers its z-layer behind the stack, and settles it into a behind-card peeking slot while promoting the next photo forward.",
  },
  {
    question: "Can users navigate with clicks or keyboard arrows too?",
    answer:
      "Yes. Clicking any peeking side card, tapping the Previous/Next buttons, clicking dot indicators, or pressing Left/Right arrow keys triggers the same smooth cyclic stack rotation.",
  },
  {
    question: "Is Swipe Peek Deck free?",
    answer:
      "No — Swipe Peek Deck is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const SwipePeekDeckPage = () => {
  const [bgColor, setBgColor] = useState("#38190B");
  const [textColor, setTextColor] = useState("#F4F0EC");
  const [accentColor, setAccentColor] = useState("#FF9E00");
  const [cardRadius, setCardRadius] = useState(24);
  const [peekSpread, setPeekSpread] = useState(56);
  const [cards, setCards] = useState<SwipePeekCardItem[]>(DEFAULT_SWIPE_PEEK_CARDS);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Swipe Peek Deck — Layered Swipe-Behind Photo Stack | AnimateKit";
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
    setBgColor("#38190B");
    setTextColor("#F4F0EC");
    setAccentColor("#FF9E00");
    setCardRadius(24);
    setPeekSpread(56);
    setCards(DEFAULT_SWIPE_PEEK_CARDS);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Interactive</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Swipe Peek Deck</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Warm #38190B espresso card stack where rounded edge cards visibly peek out on both left and right flanks so visitors immediately see depth behind the hero card and swipe smoothly in either direction.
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
          <PreviewFrame onReload={() => setKey((k) => k + 1)}>
            {viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#38190B]">
                <SwipePeekDeck
                  key={`${key}-mobile`}
                  cards={cards}
                  bgColor={bgColor}
                  textColor={textColor}
                  accentColor={accentColor}
                  cardRadius={cardRadius}
                  peekSpread={peekSpread}
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <SwipePeekDeck
                key={`${key}-desktop`}
                cards={cards}
                bgColor={bgColor}
                textColor={textColor}
                accentColor={accentColor}
                cardRadius={cardRadius}
                peekSpread={peekSpread}
                className="border border-white/10"
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateSwipePeekDeckCode({
              bgColor,
              textColor,
              accentColor,
              cardRadius,
              peekSpread,
              cards,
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
          kicker="Touch & Pointer Stack"
          title="Swipe Peek Deck — React & Tailwind CSS Layered Photo Carousel"
          description="Set on a warm #38190B espresso canvas, Swipe Peek Deck keeps trailing rounded cards peeking out symmetrically on both sides so visitors immediately sense depth behind Card 1 and can drag cards smoothly around behind the deck."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Customize Swipe Peek Deck</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Background</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Text &amp; Controls</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={textColor} onChange={(e) => setTextColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Indicator Accent</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Card Corner Radius <span className="text-primary ml-1 tabular-nums">{cardRadius}px</span>
                </Label>
                <Slider value={[cardRadius]} onValueChange={([v]) => setCardRadius(v)} min={12} max={36} step={2} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Side Peek Spread <span className="text-primary ml-1 tabular-nums">{peekSpread}px</span>
                </Label>
                <Slider value={[peekSpread]} onValueChange={([v]) => setPeekSpread(v)} min={30} max={88} step={2} />
              </div>
            </div>

            <MediaSlotsEditor
              heading="Import Card Images & Captions"
              items={cards}
              defaultItems={DEFAULT_SWIPE_PEEK_CARDS}
              showTitle
              showSubtitle
              onChange={setCards}
            />
          </div>
        </div>
      )}

      <div className="px-4 sm:px-6 md:px-8 pb-12">
        <PropsTable props={propsData} />
      </div>

      {isFullscreen && (
        <div role="dialog" aria-modal="true" aria-label="Swipe Peek Deck full screen preview" className="fixed inset-0 z-50 bg-[#38190B] flex items-center justify-center overflow-y-auto p-4 sm:p-8">
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="fixed top-4 right-4 z-[60] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg"
          >
            <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
          </button>

          {viewportMode === "mobile" ? (
            <div className="w-full max-w-[390px] mx-auto bg-[#38190B] rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden">
              <SwipePeekDeck
                key={`${key}-fs-mobile`}
                cards={cards}
                bgColor={bgColor}
                textColor={textColor}
                accentColor={accentColor}
                cardRadius={cardRadius}
                peekSpread={peekSpread}
                forceMobile
                className="min-h-[640px] rounded-none"
              />
            </div>
          ) : (
            <SwipePeekDeck
              key={`${key}-fs-desktop`}
              cards={cards}
              bgColor={bgColor}
              textColor={textColor}
              accentColor={accentColor}
              cardRadius={cardRadius}
              peekSpread={peekSpread}
              className="w-full min-h-[84vh] rounded-none"
            />
          )}
        </div>
      )}
    </div>
  );
};

export default SwipePeekDeckPage;
