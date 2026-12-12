import { useState, useEffect } from "react";
import LiquidProcessCards, {
  DEFAULT_LIQUID_PROCESS_ITEMS,
  LiquidProcessItem,
} from "@/components/animations/LiquidProcessCards";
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

const generateLiquidProcessCardsCode = (params: {
  eyebrow: string;
  heading: string;
  summary: string;
  hintText: string;
  bgColor: string;
  cardColor: string;
  cardTextColor: string;
  accentColor: string;
  durationMs: number;
  items: LiquidProcessItem[];
}) => `import { useState, useEffect, useRef, useId } from "react";
import { ArrowRight } from "lucide-react";

export interface LiquidProcessItem {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
}

export interface LiquidProcessCardsProps {
  items?: LiquidProcessItem[];
  eyebrow?: string;
  heading?: string;
  summary?: string;
  hintText?: string;
  bgColor?: string;
  cardColor?: string;
  cardTextColor?: string;
  accentColor?: string;
  durationMs?: number;
  className?: string;
}

const DEFAULT_ITEMS: LiquidProcessItem[] = ${JSON.stringify(params.items, null, 2)};

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3.0);
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const SingleLiquidProcessCard = ({
  item,
  isExpanded,
  isMobile,
  cardColor,
  cardTextColor,
  accentColor,
  durationMs,
  onEnter,
  onLeave,
  onToggle,
}: {
  item: LiquidProcessItem;
  isExpanded: boolean;
  isMobile: boolean;
  cardColor: string;
  cardTextColor: string;
  accentColor: string;
  durationMs: number;
  onEnter: () => void;
  onLeave: () => void;
  onToggle: () => void;
}) => {
  const rawId = useId();
  const filterId = \`liquid-card-goo-\${rawId.replace(/:/g, "")}\`;
  const cardRef = useRef<HTMLDivElement | null>(null);
  const descRef = useRef<HTMLParagraphElement | null>(null);
  const [cardWidth, setCardWidth] = useState(540);
  const [descHeight, setDescHeight] = useState(64);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setCardWidth(w);
      if (descRef.current && descRef.current.scrollHeight > 0) setDescHeight(descRef.current.scrollHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [item.description, isMobile]);

  useEffect(() => {
    targetRef.current = isExpanded ? 1 : 0;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    lastTimeRef.current = null;
    const tick = (now: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = now;
      const dt = Math.min(48, now - lastTimeRef.current);
      lastTimeRef.current = now;
      const target = targetRef.current;
      const step = dt / Math.max(180, durationMs);
      const next = target > progressRef.current ? Math.min(1, progressRef.current + step) : Math.max(0, progressRef.current - step);
      progressRef.current = next;
      setProgress(next);
      if (next !== target) rafRef.current = requestAnimationFrame(tick);
      else rafRef.current = null;
    };
    if (progressRef.current !== targetRef.current) rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); };
  }, [isExpanded, durationMs]);

  const orbSize = isMobile ? 42 : 48;
  const closedHeight = isMobile ? 68 : 76;
  const openExtra = descHeight + (isMobile ? 28 : 34);
  const currentHeight = closedHeight + openExtra * easeInOutCubic(progress);
  const bodyT = easeInOutCubic(progress);
  const currentBodyW = Math.max(180, cardWidth - orbSize - 10) + (orbSize + 10) * easeOutCubic(Math.min(1, progress * 1.35));
  const orbX = (cardWidth - orbSize * 0.5) + ((cardWidth - orbSize * 0.5 - (isMobile ? 18 : 24)) - (cardWidth - orbSize * 0.5)) * bodyT;
  const orbY = (closedHeight * 0.5) + ((currentHeight - orbSize * 0.5 - (isMobile ? 16 : 20)) - (closedHeight * 0.5)) * bodyT;
  const orbScale = progress < 0.45 ? 1 - 0.16 * Math.sin((progress / 0.45) * Math.PI) : 1 + 0.06 * Math.sin(((progress - 0.45) / 0.55) * Math.PI);
  const revealOpacity = Math.max(0, Math.min(1, (progress - 0.28) / 0.52));

  return (
    <div
      ref={cardRef}
      role="button"
      tabIndex={0}
      aria-expanded={isExpanded}
      onMouseEnter={() => !isMobile && onEnter()}
      onMouseLeave={() => !isMobile && onLeave()}
      onClick={onToggle}
      style={{ height: \`\${currentHeight.toFixed(1)}px\` }}
      className="relative w-full cursor-pointer select-none rounded-[28px]"
    >
      <svg width={cardWidth} height={Math.ceil(currentHeight)} viewBox={\`0 0 \${cardWidth} \${Math.ceil(currentHeight)}\`} aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
        <defs>
          <filter id={filterId} x="-15%" y="-25%" width="130%" height="150%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6.5" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="goo" />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
        <g filter={\`url(#\${filterId})\`}>
          <rect x={0} y={0} width={Math.max(40, currentBodyW)} height={Math.max(closedHeight, currentHeight)} rx={28} ry={28} fill={cardColor} />
          <circle cx={orbX} cy={orbY} r={(orbSize * 0.5) * orbScale} fill={cardColor} />
        </g>
      </svg>

      <div style={{ color: cardTextColor, paddingRight: progress > 0.45 ? (isMobile ? "20px" : "28px") : \`\${orbSize + 24}px\` }} className={\`relative z-10 h-full flex flex-col justify-start \${isMobile ? "px-5 py-5" : "px-7 py-[22px]"}\`}>
        <div className="flex items-center gap-3.5 min-h-[32px]">
          <span style={{ color: accentColor }} className="text-xs sm:text-sm font-mono font-semibold tabular-nums tracking-wider">{item.stepNumber}</span>
          <h3 className="text-lg sm:text-xl font-bold tracking-[-0.02em]">{item.title}</h3>
        </div>
        <div style={{ opacity: revealOpacity, transform: \`translate3d(0, \${((1 - revealOpacity) * 14).toFixed(2)}px, 0)\` }} className="mt-3 overflow-hidden pr-16">
          <p ref={descRef} style={{ color: cardTextColor, opacity: 0.78 }} className="text-sm sm:text-[15px] leading-relaxed">{item.description}</p>
        </div>
      </div>

      <div aria-hidden="true" style={{ width: \`\${orbSize}px\`, height: \`\${orbSize}px\`, left: \`\${orbX - orbSize * 0.5}px\`, top: \`\${orbY - orbSize * 0.5}px\`, backgroundColor: progress > 0.35 ? accentColor : "transparent", color: progress > 0.35 ? "#FFFFFF" : cardTextColor, transform: \`scale(\${orbScale.toFixed(3)})\` }} className="absolute z-20 rounded-full flex items-center justify-center pointer-events-none">
        <ArrowRight style={{ transform: \`rotate(\${(bodyT * 45).toFixed(1)}deg)\` }} className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
      </div>
    </div>
  );
};

export const LiquidProcessCards = ({
  items = DEFAULT_ITEMS,
  eyebrow = ${JSON.stringify(params.eyebrow)},
  heading = ${JSON.stringify(params.heading)},
  summary = ${JSON.stringify(params.summary)},
  hintText = ${JSON.stringify(params.hintText)},
  bgColor = ${JSON.stringify(params.bgColor)},
  cardColor = ${JSON.stringify(params.cardColor)},
  cardTextColor = ${JSON.stringify(params.cardTextColor)},
  accentColor = ${JSON.stringify(params.accentColor)},
  durationMs = ${params.durationMs},
  className = "",
}: LiquidProcessCardsProps) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(1120);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const measure = () => { const w = el.getBoundingClientRect().width; if (w > 0) setContainerWidth(w); };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isMobile = containerWidth < 760;
  const activeIdx = hoveredIdx !== null ? hoveredIdx : pinnedIdx;

  return (
    <section ref={sectionRef} style={{ backgroundColor: bgColor, color: "#F4F0EC" }} className={\`w-full px-8 md:px-14 py-16 lg:py-24 \${className}\`}>
      <div className={\`max-w-[1160px] mx-auto grid items-start \${isMobile ? "grid-cols-1 gap-8" : "grid-cols-12 gap-10 lg:gap-14"}\`}>
        <div className={\`\${isMobile ? "" : "col-span-5 sticky top-12"} space-y-4\`}>
          <p style={{ color: accentColor }} className="text-xs font-mono uppercase tracking-[0.2em]">{eyebrow}</p>
          <h2 className="text-4xl lg:text-[46px] font-bold tracking-[-0.03em] leading-[1.06] text-white">{heading}</h2>
          <p className="text-zinc-400 leading-relaxed max-w-md">{summary}</p>
          <p className="pt-2 text-xs font-mono uppercase tracking-[0.16em] text-zinc-500">{hintText}</p>
        </div>
        <div className={\`\${isMobile ? "" : "col-span-7"} flex flex-col gap-3.5\`}>
          {items.map((item, idx) => (
            <SingleLiquidProcessCard
              key={item.id}
              item={item}
              isExpanded={activeIdx === idx}
              isMobile={isMobile}
              cardColor={cardColor}
              cardTextColor={cardTextColor}
              accentColor={accentColor}
              durationMs={durationMs}
              onEnter={() => setHoveredIdx(idx)}
              onLeave={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
              onToggle={() => setPinnedIdx((prev) => (prev === idx ? null : idx))}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default LiquidProcessCards;`;

const propsData = [
  { name: "items", type: "LiquidProcessItem[]", default: "5 stages (01–05)", description: "Array of process cards showing stepNumber, title, and expandable description." },
  { name: "eyebrow", type: "string", default: '"01 – 05 · WORKFLOW"', description: "Editorial kicker displayed above the left column heading." },
  { name: "heading", type: "string", default: '"How ideas become..."', description: "Primary section headline anchored beside the card stack." },
  { name: "summary", type: "string", default: '"Every engagement..."', description: "Portfolio process summary text in the left column." },
  { name: "bgColor", type: "string", default: '"#0B0B0D"', description: "Obsidian developer portfolio canvas background." },
  { name: "cardColor", type: "string", default: '"#F4F0EC"', description: "Fill color of the gooey liquid rounded cards and arrow orb." },
  { name: "accentColor", type: "string", default: '"#FF5A00"', description: "Accent color applied to step numbers and expanded arrow orb." },
  { name: "durationMs", type: "number", default: "560", description: "Duration of the smooth liquid opening & closing spring interpolation." },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "React 18+ and lucide-react for directional orb icons — zero external animation runtimes.",
  tailwind: "Works directly with Tailwind CSS utility spacing and responsive grid breakpoints.",
  fontsAndAliases: "Pairs Bricolage Grotesque display headings with Plus Jakarta Sans body copy and JetBrains Mono indices.",
  frameworks: "Ready for developer portfolios on Vite, Next.js, and touch-friendly mobile browsers.",
};

const OVERVIEW_FAQS = [
  {
    question: "How does the SVG metaball bridge stay crisp on card text?",
    answer: "The SVG feGaussianBlur + feColorMatrix gooey filter is isolated exclusively to the background shape layer beneath the typography, leaving titles, step indices, and descriptions 100% sharp.",
  },
  {
    question: "How do touch devices interact with the five rounded cards?",
    answer: "On desktop hover opens and closes each card fluidly, while mobile or keyboard users can tap or press Enter/Space to toggle any card open and closed.",
  },
];

const LiquidProcessCardsPage = () => {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  const [eyebrow, setEyebrow] = useState("01 – 05 · WORKFLOW");
  const [heading, setHeading] = useState("How ideas become resilient products.");
  const [summary, setSummary] = useState(
    "Every engagement follows five focused stages—combining strategy, bespoke interaction design, clean engineering, and long-term optimization."
  );
  const [hintText, setHintText] = useState("Hover or tap a stage to unfold");
  const [bgColor, setBgColor] = useState("#0B0B0D");
  const [cardColor, setCardColor] = useState("#F4F0EC");
  const [cardTextColor, setCardTextColor] = useState("#111114");
  const [accentColor, setAccentColor] = useState("#FF5A00");
  const [durationMs, setDurationMs] = useState(560);
  const [items, setItems] = useState<LiquidProcessItem[]>(DEFAULT_LIQUID_PROCESS_ITEMS);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Liquid Process Cards — Pro Sections | AnimateKit UI";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFullscreen]);

  const resetDefaults = () => {
    setEyebrow("01 – 05 · WORKFLOW");
    setHeading("How ideas become resilient products.");
    setSummary(
      "Every engagement follows five focused stages—combining strategy, bespoke interaction design, clean engineering, and long-term optimization."
    );
    setHintText("Hover or tap a stage to unfold");
    setBgColor("#0B0B0D");
    setCardColor("#F4F0EC");
    setCardTextColor("#111114");
    setAccentColor("#FF5A00");
    setDurationMs(560);
    setItems(DEFAULT_LIQUID_PROCESS_ITEMS);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">
          Sections
        </p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Liquid Process Cards</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Developer portfolio split pairing left narrative copy with five rounded stage cards (01 Discover through 05 Scale &amp; Optimize) that melt open with Liquid Arrow gooey bridge physics on hover or tap.
        </p>
      </div>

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

      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame flush={viewportMode === "desktop"} onReload={() => setKey((k) => k + 1)}>
            {viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#0B0B0D]">
                <LiquidProcessCards
                  key={`${key}-mobile`}
                  items={items}
                  eyebrow={eyebrow}
                  heading={heading}
                  summary={summary}
                  hintText={hintText}
                  bgColor={bgColor}
                  cardColor={cardColor}
                  cardTextColor={cardTextColor}
                  accentColor={accentColor}
                  durationMs={durationMs}
                  forceMobile
                />
              </div>
            ) : (
              <LiquidProcessCards
                key={`${key}-desktop`}
                items={items}
                eyebrow={eyebrow}
                heading={heading}
                summary={summary}
                hintText={hintText}
                bgColor={bgColor}
                cardColor={cardColor}
                cardTextColor={cardTextColor}
                accentColor={accentColor}
                durationMs={durationMs}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateLiquidProcessCardsCode({
              eyebrow,
              heading,
              summary,
              hintText,
              bgColor,
              cardColor,
              cardTextColor,
              accentColor,
              durationMs,
              items,
            })}
            language="tsx"
          />
        )}
      </div>

      <div className="px-4 sm:px-6 md:px-8 pb-6 flex justify-center">
        <div
          role="tablist"
          aria-label="Component overview and customization"
          className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-lg shadow-black/20"
        >
          <button
            type="button"
            role="tab"
            aria-selected={lowerTab === "overview"}
            onClick={() => setLowerTab("overview")}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              lowerTab === "overview"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lowerTab === "customize"}
            onClick={() => setLowerTab("customize")}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              lowerTab === "customize"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Customize
          </button>
        </div>
      </div>

      {lowerTab === "overview" ? (
        <ProOverviewSection
          kicker="Portfolio Split + Gooey Expansion"
          title="Liquid Process Cards — Five Interactive Developer Stages"
          description="Minimal numbered rounded pills fold seamlessly open through SVG metaball liquid motion to reveal detailed workflow copy across 01 Discover, 02 Design, 03 Develop, 04 Deliver, and 05 Scale & Optimize."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                Customize Liquid Process Cards
              </h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Eyebrow</Label>
                <Input value={eyebrow} onChange={(e) => setEyebrow(e.target.value)} maxLength={40} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Hint Label</Label>
                <Input value={hintText} onChange={(e) => setHintText(e.target.value)} maxLength={60} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Section Heading</Label>
                <Input value={heading} onChange={(e) => setHeading(e.target.value)} maxLength={90} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Summary Copy</Label>
                <Input value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={180} className="h-8 text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Canvas Bg</Label>
                <div className="flex items-center gap-1.5">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                  <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Card Cream</Label>
                <div className="flex items-center gap-1.5">
                  <input type="color" value={cardColor} onChange={(e) => setCardColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                  <Input value={cardColor} onChange={(e) => setCardColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Card Ink</Label>
                <div className="flex items-center gap-1.5">
                  <input type="color" value={cardTextColor} onChange={(e) => setCardTextColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                  <Input value={cardTextColor} onChange={(e) => setCardTextColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Accent Orange</Label>
                <div className="flex items-center gap-1.5">
                  <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                  <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Liquid Speed <span className="text-primary ml-1 tabular-nums">{durationMs}ms</span>
                </Label>
                <Slider value={[durationMs]} onValueChange={([v]) => setDurationMs(v)} min={260} max={900} step={20} />
              </div>
            </div>

            <MediaSlotsEditor
              heading="Edit Five Process Cards — Titles & Descriptions"
              items={items.map((item) => ({ ...item, image: "" }))}
              defaultItems={DEFAULT_LIQUID_PROCESS_ITEMS.map((item) => ({ ...item, image: "" }))}
              showImage={false}
              showTitle
              showDescription
              onChange={(next) =>
                setItems(
                  next.map(({ id, stepNumber, title, description }, idx) => ({
                    id,
                    stepNumber: stepNumber || String(idx + 1).padStart(2, "0"),
                    title: title || DEFAULT_LIQUID_PROCESS_ITEMS[idx]?.title || "",
                    description: description || DEFAULT_LIQUID_PROCESS_ITEMS[idx]?.description || "",
                  }))
                )
              }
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
          aria-label="Liquid Process Cards full screen preview"
          className="fixed inset-0 z-50 bg-[#0B0B0D] flex items-center justify-center p-4 overflow-y-auto"
        >
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="fixed top-4 right-4 z-[60] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg"
          >
            <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
          </button>

          {viewportMode === "mobile" ? (
            <div className="w-full max-w-[390px] mx-auto my-4 bg-[#0B0B0D] rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden">
              <LiquidProcessCards
                key={`${key}-fs-mobile`}
                items={items}
                eyebrow={eyebrow}
                heading={heading}
                summary={summary}
                hintText={hintText}
                bgColor={bgColor}
                cardColor={cardColor}
                cardTextColor={cardTextColor}
                accentColor={accentColor}
                durationMs={durationMs}
                forceMobile
              />
            </div>
          ) : (
            <div className="w-full">
              <LiquidProcessCards
                key={`${key}-fs-desktop`}
                items={items}
                eyebrow={eyebrow}
                heading={heading}
                summary={summary}
                hintText={hintText}
                bgColor={bgColor}
                cardColor={cardColor}
                cardTextColor={cardTextColor}
                accentColor={accentColor}
                durationMs={durationMs}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LiquidProcessCardsPage;
