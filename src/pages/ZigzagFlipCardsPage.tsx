import { useState, useEffect } from "react";
import ZigzagFlipCards, {
  DEFAULT_ZIGZAG_CARDS,
  ZigzagFlipCardItem,
} from "@/components/animations/ZigzagFlipCards";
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

const generateZigzagFlipCardsCode = (params: {
  sectionTitle: string;
  sectionDescription: string;
  bgColor: string;
  cardRadius: number;
  staggerOffset: number;
  items: ZigzagFlipCardItem[];
}) => `import { useState, useEffect, useRef } from "react";

export interface ZigzagFlipCardItem {
  id: string;
  number: string;
  tag: string;
  title: string;
  description: string;
  color: string;
  image: string;
}

export interface ZigzagFlipCardsProps {
  items?: ZigzagFlipCardItem[];
  sectionTitle?: string;
  sectionDescription?: string;
  bgColor?: string;
  cardRadius?: number;
  staggerOffset?: number;
  className?: string;
}

const DEFAULT_CARDS: ZigzagFlipCardItem[] = ${JSON.stringify(
  params.items.map((item, idx) => ({
    ...item,
    image: exportImageRef(item.image, `/images/zigzag-${idx + 1}.jpg`),
  })),
  null,
  2
)};

const isDarkHex = (hex: string) => {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.36;
};

export const ZigzagFlipCards = ({
  items = DEFAULT_CARDS,
  sectionTitle = ${JSON.stringify(params.sectionTitle)},
  sectionDescription = ${JSON.stringify(params.sectionDescription)},
  bgColor = ${JSON.stringify(params.bgColor)},
  cardRadius = ${params.cardRadius},
  staggerOffset = ${params.staggerOffset},
  className = "",
}: ZigzagFlipCardsProps) => {
  const containerRef = useRef<HTMLElement>(null);
  const [containerWidth, setContainerWidth] = useState(1180);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [tappedSet, setTappedSet] = useState<Record<number, boolean>>({});
  const [reducedMotion, setReducedMotion] = useState(false);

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
  const isTablet = !isMobile && containerWidth < 1024;
  const cardHeight = isMobile ? 410 : 475;

  return (
    <section
      ref={containerRef}
      style={{ backgroundColor: bgColor, fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
      className={\`relative w-full overflow-hidden select-none \${isMobile ? "px-4 py-10" : "px-8 md:px-12 py-14 md:py-16"} \${className}\`}
    >
      <div className="max-w-3xl mb-10 md:mb-12">
        <h2 className={\`\${isMobile ? "text-2xl" : "text-3xl md:text-4xl"} font-bold text-white tracking-tight leading-tight\`}>{sectionTitle}</h2>
        <p className="text-sm sm:text-[15px] text-zinc-400 mt-2 leading-relaxed">{sectionDescription}</p>
      </div>

      <div className={isMobile ? "grid grid-cols-1 gap-4" : isTablet ? "grid grid-cols-2 gap-3" : "grid grid-cols-4 gap-0 items-start"}>
        {items.map((item, idx) => {
          const isLowered = !isMobile && !isTablet && idx % 2 === 1;
          const defaultTextSide = idx % 2 === 1;
          const isFlipped = hoveredIdx === idx || !!tappedSet[idx];
          const showingText = defaultTextSide ? !isFlipped : isFlipped;
          const inkColor = isDarkHex(item.color) ? "#F4F0EC" : "#1C1009";

          return (
            <div
              key={item.id}
              onMouseEnter={() => { if (!isMobile) setHoveredIdx(idx); }}
              onMouseLeave={() => { if (!isMobile) setHoveredIdx((p) => (p === idx ? null : p)); }}
              onClick={() => setTappedSet((p) => ({ ...p, [idx]: !p[idx] }))}
              style={{ marginTop: isLowered ? \`\${staggerOffset}px\` : "0px", height: \`\${cardHeight}px\`, perspective: "1400px" }}
              className="relative cursor-pointer"
            >
              <div
                style={{
                  transformStyle: "preserve-3d",
                  transform: \`rotateY(\${showingText ? 180 : 0}deg)\`,
                  transition: reducedMotion ? "none" : "transform 620ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className="relative w-full h-full will-change-transform"
              >
                <div style={{ backgroundColor: item.color, color: inkColor, borderRadius: \`\${cardRadius}px\`, backfaceVisibility: "hidden" }} className="absolute inset-0 p-5 sm:p-6 flex flex-col justify-between shadow-xl">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold tracking-wide uppercase"><span>{item.number}</span><span>{item.tag}</span></div>
                    <h3 className={\`\${isMobile ? "text-[32px]" : "text-[34px] xl:text-[38px]"} font-black uppercase leading-[0.95] tracking-[-0.03em] whitespace-pre-line mt-4\`}>{item.title}</h3>
                  </div>
                  <div className="w-full h-[54%] rounded-2xl overflow-hidden bg-[#09090B] mt-4">
                    <img src={item.image} alt={item.title.replace(/\\n/g, " ")} draggable={false} referrerPolicy="no-referrer" className="w-full h-full object-cover pointer-events-none select-none" />
                  </div>
                </div>
                <div style={{ backgroundColor: item.color, color: inkColor, borderRadius: \`\${cardRadius}px\`, backfaceVisibility: "hidden", transform: "rotateY(180deg)" }} className="absolute inset-0 p-5 sm:p-6 flex flex-col justify-between shadow-xl">
                  <div className="flex justify-end text-[11px] font-bold tracking-wide uppercase"><span>{item.tag}</span></div>
                  <p className="text-center font-extrabold uppercase text-[13px] sm:text-[14px] leading-[1.36] tracking-[-0.01em] px-1">{item.description}</p>
                  <div className="flex justify-end text-[11px] font-bold tracking-wide"><span>{item.number}</span></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ZigzagFlipCards;`;

const propsData = [
  { name: "items", type: "ZigzagFlipCardItem[]", default: "4 cards", description: "Four seamless warm espresso & amber flip cards alternating Image and Text resting states" },
  { name: "sectionTitle", type: "string", default: '"What We Craft"', description: "Editorial headline anchored at the top left of the black section" },
  { name: "sectionDescription", type: "string", default: "1-line summary", description: "Concise subtitle copy beneath the section headline" },
  { name: "bgColor", type: "string", default: '"#09090B"', description: "Black section canvas background behind the zigzag row" },
  { name: "cardRadius", type: "number", default: "24", description: "Corner radius in pixels across both faces of each flip card (12 – 36)" },
  { name: "staggerOffset", type: "number", default: "185", description: "Vertical drop offset in pixels lowering cards 2 and 4 into the W stagger (60 – 240)" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "Pure CSS 3D preserve-3d transforms with React state; zero third-party animation dependencies.",
  tailwind: "Works cleanly with Tailwind CSS v3.4+ and v4 utility classes.",
  fontsAndAliases: "Uses Plus Jakarta Sans uppercase display type with warm #EFEBE6, #38190B, #FF9E00, and #C85A2B surfaces.",
  frameworks: "Built for React 18/19 + TypeScript with hover flip on desktop and tap-to-flip fallback on touch.",
};

const OVERVIEW_FAQS = [
  {
    question: "How is the W-shaped vertical stagger aligned?",
    answer:
      "Cards 1 and 3 sit flush along the upper edge while cards 2 and 4 drop vertically by staggerOffset (default 185px) directly beside them with zero horizontal gap, forming a cohesive high-low-high-low silhouette.",
  },
  {
    question: "Why do adjacent cards start on opposite sides?",
    answer:
      "By resting Card 1 and Card 3 on their photography faces while Card 2 and Card 4 rest on their summary text faces, the row immediately balances bold imagery with editorial strategy copy—hovering any card flips it smoothly 180° onto the opposite face.",
  },
  {
    question: "Can I customize every card's tag, title, description, color, and photo?",
    answer:
      "Yes. Open the Customize tab below to edit tags, titles, descriptions, card surface colors, and custom photos per slot—all changes sync immediately into the TSX code export.",
  },
  {
    question: "Is Zigzag Flip Cards free?",
    answer:
      "No — Zigzag Flip Cards is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const ZigzagFlipCardsPage = () => {
  const [sectionTitle, setSectionTitle] = useState("What We Craft");
  const [sectionDescription, setSectionDescription] = useState(
    "Four complementary digital formats—hover any card to flip smoothly between showcase photography and strategy notes."
  );
  const [bgColor, setBgColor] = useState("#09090B");
  const [cardRadius, setCardRadius] = useState(24);
  const [staggerOffset, setStaggerOffset] = useState(185);
  const [items, setItems] = useState<ZigzagFlipCardItem[]>(DEFAULT_ZIGZAG_CARDS);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Zigzag Flip Cards — W-Stagger 3D Hover Feature Section | AnimateKit";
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
    setSectionTitle("What We Craft");
    setSectionDescription(
      "Four complementary digital formats—hover any card to flip smoothly between showcase photography and strategy notes."
    );
    setBgColor("#09090B");
    setCardRadius(24);
    setStaggerOffset(185);
    setItems(DEFAULT_ZIGZAG_CARDS);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Sections</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Zigzag Flip Cards</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Four connected warm espresso, amber, and clay service cards stepped in an interactive W stagger where neighboring frames alternate resting Image and Text sides and flip cleanly in 3D when hovered.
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
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#09090B]">
                <ZigzagFlipCards
                  key={`${key}-mobile`}
                  items={items}
                  sectionTitle={sectionTitle}
                  sectionDescription={sectionDescription}
                  bgColor={bgColor}
                  cardRadius={cardRadius}
                  staggerOffset={staggerOffset}
                  forceMobile
                />
              </div>
            ) : (
              <ZigzagFlipCards
                key={`${key}-desktop`}
                items={items}
                sectionTitle={sectionTitle}
                sectionDescription={sectionDescription}
                bgColor={bgColor}
                cardRadius={cardRadius}
                staggerOffset={staggerOffset}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateZigzagFlipCardsCode({
              sectionTitle,
              sectionDescription,
              bgColor,
              cardRadius,
              staggerOffset,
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
          kicker="W-Stagger Feature Deck"
          title="Zigzag Flip Cards — React & Tailwind CSS 3D Hover Section"
          description="Connected four-column service layout aligned into a rhythmic W zigzag with warm espresso, amber, linen, and terracotta surfaces paired with smooth 3D hover flips and complete slot editing."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Customize Zigzag Flip Cards</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Section Title</Label>
                <Input value={sectionTitle} onChange={(e) => setSectionTitle(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">1-Line Description</Label>
                <Input value={sectionDescription} onChange={(e) => setSectionDescription(e.target.value)} className="h-8 text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Section Background</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Card Corner Radius <span className="text-primary ml-1 tabular-nums">{cardRadius}px</span>
                </Label>
                <Slider value={[cardRadius]} onValueChange={([v]) => setCardRadius(v)} min={12} max={36} step={2} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  W Stagger Drop <span className="text-primary ml-1 tabular-nums">{staggerOffset}px</span>
                </Label>
                <Slider value={[staggerOffset]} onValueChange={([v]) => setStaggerOffset(v)} min={60} max={240} step={5} />
              </div>
            </div>

            <MediaSlotsEditor
              heading="Edit Card Texts, Colors & Photos"
              items={items}
              defaultItems={DEFAULT_ZIGZAG_CARDS}
              showTag
              showTitle
              showDescription
              showColor
              onChange={setItems}
            />
          </div>
        </div>
      )}

      <div className="px-4 sm:px-6 md:px-8 pb-12">
        <PropsTable props={propsData} />
      </div>

      {isFullscreen && (
        <div role="dialog" aria-modal="true" aria-label="Zigzag Flip Cards full screen preview" className="fixed inset-0 z-50 bg-[#09090B] block overflow-y-auto p-4 sm:p-8">
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="fixed top-4 right-4 z-[60] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg"
          >
            <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
          </button>

          {viewportMode === "mobile" ? (
            <div className="w-full max-w-[390px] mx-auto bg-[#09090B] rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden">
              <ZigzagFlipCards
                key={`${key}-fs-mobile`}
                items={items}
                sectionTitle={sectionTitle}
                sectionDescription={sectionDescription}
                bgColor={bgColor}
                cardRadius={cardRadius}
                staggerOffset={staggerOffset}
                forceMobile
              />
            </div>
          ) : (
            <ZigzagFlipCards
              key={`${key}-fs-desktop`}
              items={items}
              sectionTitle={sectionTitle}
              sectionDescription={sectionDescription}
              bgColor={bgColor}
              cardRadius={cardRadius}
              staggerOffset={staggerOffset}
              className="w-full"
            />
          )}
        </div>
      )}
    </div>
  );
};

export default ZigzagFlipCardsPage;
