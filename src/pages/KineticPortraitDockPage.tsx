import { useState, useEffect } from "react";
import KineticPortraitDock, {
  DEFAULT_KINETIC_DOCK_ITEMS,
  KineticDockItem,
} from "@/components/animations/KineticPortraitDock";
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

const generateKineticDockCode = (params: {
  defaultTitle: string;
  bgColor: string;
  defaultTitleColor: string;
  accentColor: string;
  expandedScale: number;
  transitionMs: number;
  items: KineticDockItem[];
}) => `import { useState, useRef, useEffect } from "react";
import { ArrowUpRight } from "lucide-react";

export interface KineticDockItem {
  id: string;
  title: string;
  image: string;
  href?: string;
}

export interface KineticPortraitDockProps {
  items?: KineticDockItem[];
  defaultTitle?: string;
  bgColor?: string;
  defaultTitleColor?: string;
  accentColor?: string;
  expandedScale?: number;
  transitionMs?: number;
  onItemSelect?: (item: KineticDockItem, index: number) => void;
  className?: string;
}

const DEFAULT_ITEMS: KineticDockItem[] = ${JSON.stringify(
  params.items.map((item, idx) => ({
    id: item.id,
    title: item.title,
    image: exportImageRef(item.image, `/images/dock-item-${idx + 1}.jpg`),
    href: item.href || `#${item.id}`,
  })),
  null,
  2
)};

export const KineticPortraitDock = ({
  items = DEFAULT_ITEMS,
  defaultTitle = ${JSON.stringify(params.defaultTitle)},
  bgColor = ${JSON.stringify(params.bgColor)},
  defaultTitleColor = ${JSON.stringify(params.defaultTitleColor)},
  accentColor = ${JSON.stringify(params.accentColor)},
  expandedScale = ${params.expandedScale},
  transitionMs = ${params.transitionMs},
  onItemSelect,
  className = "",
}: KineticPortraitDockProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1120);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const targetWord =
    activeIndex !== null && items[activeIndex]
      ? items[activeIndex].title
      : defaultTitle || "STUDIO";
  const targetIsAccent = activeIndex !== null;

  const [wordState, setWordState] = useState({
    prevWord: defaultTitle || "STUDIO",
    currWord: defaultTitle || "STUDIO",
    prevAccent: false,
    currAccent: false,
    gen: 0,
  });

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

  useEffect(() => {
    setWordState((prev) => {
      if (prev.currWord === targetWord && prev.currAccent === targetIsAccent) return prev;
      return { prevWord: prev.currWord, currWord: targetWord, prevAccent: prev.currAccent, currAccent: targetIsAccent, gen: prev.gen + 1 };
    });
  }, [targetWord, targetIsAccent]);

  const isMobile = containerWidth < 680;
  const baseThumbPx = isMobile ? 31 : 54;
  const effectiveScale = isMobile
    ? Math.max(1.5, Math.min(2.15, expandedScale))
    : Math.max(1.5, Math.min(2.6, expandedScale));
  const activeThumbPx = Math.round(baseThumbPx * effectiveScale);
  const badgeSize = isMobile ? 34 : 68;
  const badgeBottomOffset = isMobile ? 14 : 26;
  const dockHeightPx = activeThumbPx + badgeBottomOffset + (isMobile ? 16 : 22);

  const displayChars = Array.from(wordState.currWord);
  const prevChars = Array.from(wordState.prevWord);
  const slotCount = Math.max(displayChars.length, prevChars.length);
  const usableWidth = Math.max(260, containerWidth - (isMobile ? 20 : 64));
  const rawFontSize = Math.round(usableWidth / Math.max(3.2, slotCount * 0.44));
  const wordFontPx = isMobile ? Math.max(66, Math.min(126, rawFontSize)) : Math.max(128, Math.min(310, rawFontSize));

  return (
    <section
      ref={containerRef}
      onMouseLeave={() => setActiveIndex(null)}
      style={{ backgroundColor: bgColor, fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={\`relative w-full overflow-hidden rounded-2xl \${isMobile ? "min-h-[450px] px-3 py-10" : "min-h-[580px] px-8 py-14"} flex flex-col items-center justify-center select-none \${className}\`}
    >
      <style>{\`
        @keyframes kpd-letter-drop-out {
          0% { opacity: 1; transform: translate3d(0, 0%, 0) scaleY(1); }
          100% { opacity: 0; transform: translate3d(0, 118%, 0) scaleY(1.22); }
        }
        @keyframes kpd-letter-flow-in {
          0% { opacity: 0; transform: translate3d(0, -118%, 0) scaleY(1.26); }
          68% { opacity: 1; transform: translate3d(0, 6%, 0) scaleY(0.95); }
          100% { opacity: 1; transform: translate3d(0, 0%, 0) scaleY(1); }
        }
      \`}</style>

      <div
        onMouseLeave={() => setActiveIndex(null)}
        style={{ height: \`\${dockHeightPx}px\`, paddingBottom: \`\${badgeBottomOffset}px\` }}
        className={\`relative z-20 flex items-end justify-center max-w-full \${isMobile ? "gap-1" : "gap-2.5"} overflow-visible px-2\`}
      >
        {items.map((item, idx) => {
          const isHovered = activeIndex === idx;
          const anyHovered = activeIndex !== null;
          const tilePx = isHovered ? activeThumbPx : anyHovered ? Math.round(baseThumbPx * 0.92) : baseThumbPx;
          return (
            <button
              key={item.id}
              type="button"
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              onBlur={() => setActiveIndex((p) => (p === idx ? null : p))}
              onClick={() => { if (isMobile) setActiveIndex((p) => (p === idx ? null : idx)); onItemSelect?.(item, idx); }}
              aria-label={item.title}
              style={{
                width: \`\${tilePx}px\`, height: \`\${tilePx}px\`,
                marginLeft: isHovered ? (isMobile ? "3px" : "8px") : "0px",
                marginRight: isHovered ? (isMobile ? "3px" : "8px") : "0px",
                transition: reducedMotion ? "none" : \`width \${transitionMs}ms cubic-bezier(0.22, 1, 0.36, 1), height \${transitionMs}ms cubic-bezier(0.22, 1, 0.36, 1), margin \${transitionMs}ms cubic-bezier(0.22, 1, 0.36, 1)\`,
              }}
              className="relative shrink-0 overflow-visible cursor-pointer"
            >
              <div className={\`w-full h-full overflow-hidden \${isHovered ? "rounded-[14px] shadow-2xl" : "rounded-[9px]"} border border-white/10\`}>
                <img src={item.image} alt={item.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              </div>
              <span
                aria-hidden="true"
                style={{
                  width: \`\${badgeSize}px\`, height: \`\${badgeSize}px\`, backgroundColor: accentColor,
                  bottom: \`-\${badgeBottomOffset - 2}px\`, right: isMobile ? "-6px" : "-14px",
                  transform: isHovered ? "translate3d(0,0,0) scale(1)" : "translate3d(0,8px,0) scale(0)", opacity: isHovered ? 1 : 0,
                  transition: reducedMotion ? "opacity 160ms ease" : "transform 420ms cubic-bezier(0.34, 1.48, 0.64, 1), opacity 220ms ease",
                }}
                className="pointer-events-none absolute z-30 rounded-full flex items-center justify-center shadow-lg"
              >
                <ArrowUpRight className={\`\${isMobile ? "w-4 h-4" : "w-7 h-7"} text-white stroke-[2.6]\`} />
              </span>
            </button>
          );
        })}
      </div>

      <div aria-live="polite" style={{ fontFamily: "'Oswald', 'Plus Jakarta Sans', sans-serif", fontSize: \`\${wordFontPx}px\`, lineHeight: 0.9 }} className="relative z-10 mt-9 sm:mt-14 w-full flex items-center justify-center font-bold uppercase tracking-[-0.02em]">
        <div key={wordState.gen} className="inline-flex items-center justify-center whitespace-nowrap">
          {Array.from({ length: slotCount }).map((_, idx) => {
            const outChar = prevChars[idx] ?? "";
            const inChar = displayChars[idx] ?? "";
            const delay = reducedMotion ? 0 : idx * 28;
            return (
              <span key={\`\${idx}-\${outChar}-\${inChar}\`} className="relative inline-flex items-center justify-center overflow-hidden" style={{ minWidth: inChar === " " ? "0.28em" : undefined, height: "1.02em" }}>
                <span aria-hidden="true" className="invisible select-none px-[0.005em]">{inChar === " " ? "\\u00A0" : inChar}</span>
                {wordState.gen > 0 && outChar && (
                  <span aria-hidden="true" style={{ color: wordState.prevAccent ? accentColor : defaultTitleColor, animation: reducedMotion ? "none" : \`kpd-letter-drop-out 360ms cubic-bezier(0.55, 0.05, 0.68, 0.53) \${delay}ms both\` }} className="absolute inset-0 flex items-center justify-center">
                    {outChar === " " ? "\\u00A0" : outChar}
                  </span>
                )}
                <span style={{ color: wordState.currAccent ? accentColor : defaultTitleColor, animation: wordState.gen > 0 && !reducedMotion ? \`kpd-letter-flow-in 480ms cubic-bezier(0.22, 1, 0.36, 1) \${delay + 45}ms both\` : "none" }} className="absolute inset-0 flex items-center justify-center">
                  {inChar === " " ? "\\u00A0" : inChar}
                </span>
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default KineticPortraitDock;`;

const propsData = [
  { name: "items", type: "KineticDockItem[]", default: "9 portraits", description: "Thumbnail strip items each paired with an uppercase display title and image URL" },
  { name: "defaultTitle", type: "string", default: '"STUDIO"', description: "Resting condensed display wordmark centered cleanly in crisp white" },
  { name: "bgColor", type: "string", default: '"#121213"', description: "Deep obsidian dark canvas backdrop" },
  { name: "defaultTitleColor", type: "string", default: '"#FFFFFF"', description: "Wordmark ink color when no thumbnail is hovered" },
  { name: "accentColor", type: "string", default: '"#FF6B00"', description: "Orange accent fill for the circular arrow badge and active hovered title letters" },
  { name: "expandedScale", type: "number", default: "2.25", description: "Multiplier growing hovered thumbnails while sibling images glide clear (1.5 – 2.6)" },
  { name: "transitionMs", type: "number", default: "460", description: "Dock expansion duration in milliseconds (260 – 750)" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "lucide-react for ArrowUpRight icon inside the orange pop-out badge; pure React & CSS transforms.",
  tailwind: "Works cleanly with Tailwind CSS v3.4+ and v4 utility classes.",
  fontsAndAliases: "Load Oswald (weight 700) and Plus Jakarta Sans (Google Fonts) for heavy condensed uppercase typography.",
  frameworks: "Built for React 18/19 + TypeScript with ResizeObserver proportional wordmark scaling.",
};

const OVERVIEW_FAQS = [
  {
    question: "Why don't hovered thumbnails overlap or hide adjacent images?",
    answer:
      "Each thumbnail smoothly animates its layout width and side margins along an items-end flex baseline, so sibling thumbnails gently slide outward to create space while keeping the giant headline beneath locked vertically.",
  },
  {
    question: "How does the letter-by-letter downward liquid wordmark transition work?",
    answer:
      "Each character index is mounted inside its own masked overflow slot. When hovering a portrait or returning to STUDIO, outgoing glyphs drop smoothly downward out of view in a staggered 28ms wave while new letters pour seamlessly down into alignment with a soft vertical squash-settle.",
  },
  {
    question: "How does it work on touch screens and 390px mobile?",
    answer:
      "On mobile viewports, tapping any thumbnail expands it cleanly with the orange arrow circle and swaps the headline, and tapping again returns smoothly to STUDIO.",
  },
  {
    question: "Is Kinetic Portrait Dock free?",
    answer:
      "No — Kinetic Portrait Dock is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const KineticPortraitDockPage = () => {
  const [defaultTitle, setDefaultTitle] = useState("STUDIO");
  const [bgColor, setBgColor] = useState("#121213");
  const [defaultTitleColor, setDefaultTitleColor] = useState("#FFFFFF");
  const [accentColor, setAccentColor] = useState("#FF6B00");
  const [expandedScale, setExpandedScale] = useState(2.25);
  const [transitionMs, setTransitionMs] = useState(460);
  const [items, setItems] = useState<KineticDockItem[]>(DEFAULT_KINETIC_DOCK_ITEMS);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Kinetic Portrait Dock — Hover Zoom Strip & Liquid Letter Morph | AnimateKit";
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
    setDefaultTitle("STUDIO");
    setBgColor("#121213");
    setDefaultTitleColor("#FFFFFF");
    setAccentColor("#FF6B00");
    setExpandedScale(2.25);
    setTransitionMs(460);
    setItems(DEFAULT_KINETIC_DOCK_ITEMS);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Interactive</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Kinetic Portrait Dock</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Obsidian portrait strip where hovering expands the active thumbnail smoothly while nudging neighbors aside, pops in an orange circle arrow badge, and cascades STUDIO letter-by-letter into vivid orange project titles.
        </p>
      </div>

      {/* Preview / Code + Viewport Switcher */}
      <div className="px-4 sm:px-6 md:px-8 pb-4 flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup
          type="single"
          value={view}
          onValueChange={(v) => v && setView(v as "preview" | "code")}
          className="bg-secondary rounded-lg p-1 w-fit"
        >
          <ToggleGroupItem value="preview" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5">
            <Eye className="h-3.5 w-3.5" /> Preview
          </ToggleGroupItem>
          <ToggleGroupItem value="code" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5">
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
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#121213]">
                <KineticPortraitDock
                  key={`${key}-mobile`}
                  items={items}
                  defaultTitle={defaultTitle}
                  bgColor={bgColor}
                  defaultTitleColor={defaultTitleColor}
                  accentColor={accentColor}
                  expandedScale={expandedScale}
                  transitionMs={transitionMs}
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <KineticPortraitDock
                key={`${key}-desktop`}
                items={items}
                defaultTitle={defaultTitle}
                bgColor={bgColor}
                defaultTitleColor={defaultTitleColor}
                accentColor={accentColor}
                expandedScale={expandedScale}
                transitionMs={transitionMs}
                className="border border-white/10"
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateKineticDockCode({
              defaultTitle,
              bgColor,
              defaultTitleColor,
              accentColor,
              expandedScale,
              transitionMs,
              items,
            })}
            language="tsx"
          />
        )}
      </div>

      {/* Overview / Customize Tabs */}
      <div className="px-4 sm:px-6 md:px-8 pb-6 flex justify-center">
        <div role="tablist" aria-label="Component overview and customization" className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-lg shadow-black/20">
          <button
            type="button"
            role="tab"
            aria-selected={lowerTab === "overview"}
            onClick={() => setLowerTab("overview")}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              lowerTab === "overview" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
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
              lowerTab === "customize" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Customize
          </button>
        </div>
      </div>

      {lowerTab === "overview" ? (
        <ProOverviewSection
          kicker="Interactive Hover Spotlight"
          title="Kinetic Portrait Dock — React & Tailwind CSS Expandable Thumbnail Strip"
          description="Built for editorial studios and agency showcases, Kinetic Portrait Dock elevates compact thumbnails with collision-free flex growth, an orange corner arrow badge, and liquid staggered per-letter display transitions."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Customize Kinetic Portrait Dock</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Resting Headline</Label>
                <Input value={defaultTitle} onChange={(e) => setDefaultTitle(e.target.value.toUpperCase())} maxLength={12} className="h-8 text-xs font-mono" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Canvas Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Resting Wordmark</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={defaultTitleColor} onChange={(e) => setDefaultTitleColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={defaultTitleColor} onChange={(e) => setDefaultTitleColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Orange Accent</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Hover Zoom Scale <span className="text-primary ml-1 tabular-nums">{expandedScale.toFixed(2)}x</span>
                </Label>
                <Slider value={[expandedScale]} onValueChange={([v]) => setExpandedScale(v)} min={1.5} max={2.6} step={0.05} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Dock Transition Speed <span className="text-primary ml-1 tabular-nums">{transitionMs}ms</span>
                </Label>
                <Slider value={[transitionMs]} onValueChange={([v]) => setTransitionMs(v)} min={260} max={750} step={20} />
              </div>
            </div>

            <MediaSlotsEditor
              heading="Import Portrait Images & Hover Titles"
              items={items}
              defaultItems={DEFAULT_KINETIC_DOCK_ITEMS}
              showTitle
              uppercaseTitle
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
          aria-label="Kinetic Portrait Dock full screen preview"
          className="fixed inset-0 z-50 bg-[#121213] flex items-center justify-center overflow-y-auto p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="fixed top-4 right-4 z-[60] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg"
          >
            <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
          </button>

          {viewportMode === "mobile" ? (
            <div className="w-full max-w-[390px] mx-auto bg-[#121213] rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden">
              <KineticPortraitDock
                key={`${key}-fs-mobile`}
                items={items}
                defaultTitle={defaultTitle}
                bgColor={bgColor}
                defaultTitleColor={defaultTitleColor}
                accentColor={accentColor}
                expandedScale={expandedScale}
                transitionMs={transitionMs}
                forceMobile
                className="min-h-[640px] rounded-none"
              />
            </div>
          ) : (
            <KineticPortraitDock
              key={`${key}-fs-desktop`}
              items={items}
              defaultTitle={defaultTitle}
              bgColor={bgColor}
              defaultTitleColor={defaultTitleColor}
              accentColor={accentColor}
              expandedScale={expandedScale}
              transitionMs={transitionMs}
              className="w-full min-h-[82vh] rounded-none"
            />
          )}
        </div>
      )}
    </div>
  );
};

export default KineticPortraitDockPage;
