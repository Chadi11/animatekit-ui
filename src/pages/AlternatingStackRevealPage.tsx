import { useState, useEffect } from "react";
import AlternatingStackReveal, {
  DEFAULT_ALT_STACK_CARDS,
  StackRevealCardItem,
} from "@/components/animations/AlternatingStackReveal";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
import MediaSlotsEditor from "@/components/MediaSlotsEditor";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw } from "lucide-react";

const exportImageRef = (src: string, fallbackPath: string) =>
  src.startsWith("http://") || src.startsWith("https://") ? src : fallbackPath;

const generateAlternatingStackRevealCode = (params: {
  statementText: string;
  kickerText: string;
  swipeDownText: string;
  bgColor: string;
  cardRadius: number;
  runwayHeight: number;
  useViewportScroll: boolean;
  items: StackRevealCardItem[];
}) => `import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowDown } from "lucide-react";

export interface StackRevealCardItem {
  id: string;
  number: string;
  tag: string;
  title: string;
  description: string;
  color: string;
  image: string;
}

export interface AlternatingStackRevealProps {
  items?: StackRevealCardItem[];
  statementText?: string;
  kickerText?: string;
  swipeDownText?: string;
  bgColor?: string;
  cardRadius?: number;
  runwayHeight?: number;
  useViewportScroll?: boolean;
  className?: string;
}

const DEFAULT_CARDS: StackRevealCardItem[] = ${JSON.stringify(
  params.items.map((item, idx) => ({
    ...item,
    image: exportImageRef(item.image, `/images/stack-card-${idx + 1}.jpg`),
  })),
  null,
  2
)};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

const isDarkHex = (hex: string) => {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6 && clean.length !== 3) return false;
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.38;
};

export const AlternatingStackReveal = ({
  items = DEFAULT_CARDS,
  statementText = ${JSON.stringify(params.statementText)},
  kickerText = ${JSON.stringify(params.kickerText)},
  swipeDownText = ${JSON.stringify(params.swipeDownText)},
  bgColor = ${JSON.stringify(params.bgColor)},
  cardRadius = ${params.cardRadius},
  runwayHeight = ${params.runwayHeight},
  useViewportScroll = ${params.useViewportScroll},
  className = "",
}: AlternatingStackRevealProps) => {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const statementRef = useRef<HTMLDivElement>(null);
  const kickerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [stageWidth, setStageWidth] = useState(1120);
  const [reducedMotion, setReducedMotion] = useState(false);
  const targetRef = useRef(0);
  const smoothRef = useRef(0);
  const total = items.length;
  const stageDark = isDarkHex(bgColor);

  const applyProgress = useCallback((pRaw: number) => {
    const p = reducedMotion ? 1 : clamp01(pRaw);
    const isNarrow = stageWidth < 680;
    const enterWindowSpan = 0.78 / Math.max(1, total);

    const blurT = clamp01((p - 0.08) / 0.24);
    if (statementRef.current) {
      statementRef.current.style.opacity = (1 - blurT * 0.78).toFixed(4);
      statementRef.current.style.filter = \`blur(\${(blurT * 16).toFixed(2)}px)\`;
      statementRef.current.style.transform = \`translate3d(0px, 0px, 0px) scale(\${(1 - blurT * 0.06).toFixed(4)})\`;
    }
    if (kickerRef.current) {
      kickerRef.current.style.opacity = clamp01((p - 0.14) / 0.16).toFixed(4);
    }

    const offscreenX = isNarrow ? 430 : Math.max(820, stageWidth * 0.85);
    const rimPeekY = isNarrow ? 10 : 12;

    for (let i = 0; i < total; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const startP = 0.14 + i * enterWindowSpan;
      const enterT = easeOutCubic(clamp01((p - startP) / (enterWindowSpan * 0.92)));
      const fromDir = i % 2 === 0 ? 1 : -1;
      const tx = fromDir * (1 - enterT) * offscreenX;
      const rot = fromDir * (1 - enterT) * 7.5;
      let stackedAbove = 0;
      for (let j = i + 1; j < total; j++) {
        stackedAbove += easeOutCubic(clamp01((p - (0.14 + j * enterWindowSpan)) / (enterWindowSpan * 0.92)));
      }
      const ty = -stackedAbove * rimPeekY + (1 - enterT) * 18;
      const scale = 1 - stackedAbove * 0.024;
      el.style.zIndex = String(10 + i);
      el.style.opacity = clamp01(enterT * 2.4).toFixed(4);
      el.style.visibility = enterT > 0.005 ? "visible" : "hidden";
      el.style.transform = \`translate3d(\${tx.toFixed(2)}px, \${ty.toFixed(2)}px, 0px) rotate(\${rot.toFixed(2)}deg) scale(\${scale.toFixed(4)})\`;
    }
  }, [reducedMotion, stageWidth, total]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const sEl = stageRef.current;
    if (!sEl) return;
    const measure = () => { const w = sEl.getBoundingClientRect().width; if (w > 0) setStageWidth(w); };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(sEl);
    return () => ro.disconnect();
  }, [useViewportScroll]);

  useEffect(() => {
    const runwayEl = runwayRef.current;
    if (!runwayEl) return;
    const findScrollParent = (el: HTMLElement | null): HTMLElement | null => {
      let cur = el?.parentElement ?? null;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        const oy = window.getComputedStyle(cur).overflowY;
        if (oy === "auto" || oy === "scroll" || oy === "overlay") return cur;
        cur = cur.parentElement;
      }
      return null;
    };
    const scrollRoot = !useViewportScroll ? scrollBoxRef.current : findScrollParent(runwayEl);
    let rafId = 0;
    const readTarget = () => {
      const rEl = runwayRef.current;
      if (!rEl) return 0;
      const rootRect = scrollRoot ? scrollRoot.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
      const viewHeight = Math.max(240, rootRect.bottom - rootRect.top);
      return clamp01((rootRect.top - rEl.getBoundingClientRect().top) / Math.max(1, rEl.offsetHeight - viewHeight));
    };
    const tick = () => {
      rafId = 0;
      const diff = targetRef.current - smoothRef.current;
      if (reducedMotion || Math.abs(diff) < 0.00015) {
        smoothRef.current = targetRef.current;
        applyProgress(targetRef.current);
        return;
      }
      smoothRef.current += diff * 0.14;
      applyProgress(smoothRef.current);
      rafId = requestAnimationFrame(tick);
    };
    const onScroll = () => { targetRef.current = readTarget(); if (!rafId) rafId = requestAnimationFrame(tick); };
    const init = readTarget();
    targetRef.current = init; smoothRef.current = init; applyProgress(init);
    const t: EventTarget = scrollRoot ?? window;
    t.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => { if (rafId) cancelAnimationFrame(rafId); t.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [applyProgress, reducedMotion, runwayHeight, useViewportScroll]);

  const isMobile = stageWidth < 680;
  const swipeLeadIn = (
    <div style={{ backgroundColor: bgColor, color: stageDark ? "#FFFFFF" : "#121213" }} className={\`w-full \${useViewportScroll ? "h-[46vh]" : "h-[240px] sm:h-[260px]"} flex flex-col items-center justify-center gap-3 select-none\`}>
      <span className="font-mono text-xs uppercase tracking-[0.22em] opacity-75">{swipeDownText}</span>
      <ArrowDown className="w-4 h-4 opacity-60 animate-bounce" />
    </div>
  );

  const stage = (
    <div ref={stageRef} style={{ backgroundColor: bgColor, color: stageDark ? "#FFFFFF" : "#121213", fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }} className={\`sticky top-0 w-full \${useViewportScroll ? "h-screen" : "h-[560px] sm:h-[620px]"} flex flex-col items-center justify-center overflow-hidden select-none \${isMobile ? "px-4" : "px-8 md:px-14"}\`}>
      <div ref={kickerRef} style={{ opacity: 0 }} className="relative z-30 mb-4 sm:mb-7 text-[11px] font-bold uppercase tracking-[0.14em]">{kickerText}</div>
      <div ref={statementRef} className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center z-0 will-change-transform">
        <h2 className={\`\${isMobile ? "text-4xl" : "text-5xl md:text-7xl"} font-black uppercase tracking-[-0.03em] leading-none\`}>{statementText}</h2>
      </div>
      <div className={\`relative z-20 w-full max-w-[940px] \${isMobile ? "h-[455px]" : "h-[395px] md:h-[425px]"} flex items-center justify-center\`}>
        {items.map((item, idx) => (
          <div key={item.id} ref={(el) => { cardRefs.current[idx] = el; }} style={{ backgroundColor: item.color, borderRadius: \`\${cardRadius}px\`, color: isDarkHex(item.color) ? "#F4F0EC" : "#141210", backfaceVisibility: "hidden" }} className={\`absolute inset-0 p-4 sm:p-6 shadow-2xl will-change-transform flex \${isMobile ? "flex-col gap-3" : "flex-col sm:flex-row gap-4 sm:gap-6"} overflow-hidden\`}>
            <div className="flex-1 flex flex-col justify-between min-w-0">
              <div className="flex items-center gap-5 text-[11px] font-bold uppercase tracking-wide"><span>{item.number}</span><span>{item.tag}</span></div>
              {isMobile ? (
                <div className="flex flex-col gap-2 mt-auto">
                  <p className="w-full text-[11px] font-bold uppercase leading-[1.35]">{item.description}</p>
                  <h3 className="text-[28px] font-black uppercase leading-[0.94] tracking-[-0.03em] whitespace-pre-line">{item.title}</h3>
                </div>
              ) : (
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-5 mt-auto">
                  <h3 className="text-4xl lg:text-5xl font-black uppercase leading-[0.92] tracking-[-0.03em] whitespace-pre-line shrink-0">{item.title}</h3>
                  <p className="text-[11px] sm:text-xs font-bold uppercase leading-[1.35] max-w-[270px]">{item.description}</p>
                </div>
              )}
            </div>
            <div className={\`\${isMobile ? "w-full h-[170px] shrink-0" : "w-[38%] md:w-[39%] h-full shrink-0"} rounded-2xl overflow-hidden bg-[#09090B]\`}>
              <img src={item.image} alt={item.title.replace(/\\n/g, " ")} draggable={false} referrerPolicy="no-referrer" className="w-full h-full object-cover pointer-events-none select-none" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (useViewportScroll) {
    return (
      <div style={{ backgroundColor: bgColor }} className={\`w-full \${className}\`}>
        {swipeLeadIn}
        <div ref={runwayRef} style={{ height: \`\${runwayHeight}px\`, backgroundColor: bgColor }} className="relative w-full">{stage}</div>
      </div>
    );
  }
  return (
    <div ref={scrollBoxRef} style={{ backgroundColor: bgColor }} className={\`relative w-full h-[560px] sm:h-[620px] overflow-y-auto \${className}\`}>
      {swipeLeadIn}
      <div ref={runwayRef} style={{ height: \`\${runwayHeight}px\`, backgroundColor: bgColor }} className="relative w-full">{stage}</div>
    </div>
  );
};

export default AlternatingStackReveal;`;

const propsData = [
  { name: "items", type: "StackRevealCardItem[]", default: "4 cards", description: "Wide rounded showcase cards alternating entrances from right and left sides" },
  { name: "statementText", type: "string", default: '"OUR CORE CRAFT"', description: "Center hero headline that starts crisp and blurs softly back as cards enter" },
  { name: "kickerText", type: "string", default: '"OUR CORE CRAFT"', description: "Small centered label anchored above the layered card stack" },
  { name: "swipeDownText", type: "string", default: '"Swipe down"', description: "Intro lead-in prompt before the scroll stage engages" },
  { name: "bgColor", type: "string", default: '"#09090B"', description: "Obsidian dark stage background color" },
  { name: "cardRadius", type: "number", default: "26", description: "Outer rounded corner radius in pixels for each wide card (14 – 40)" },
  { name: "runwayHeight", type: "number", default: "2800", description: "Scroll runway travel distance in pixels pacing the four entrances" },
  { name: "useViewportScroll", type: "boolean", default: "false", description: "Binds directly to page window scroll when embedded into a full site" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "lucide-react for ArrowDown intro cue; smoothed RAF transform/filter animations.",
  tailwind: "Works cleanly with Tailwind CSS v3.4+ and v4 utility classes.",
  fontsAndAliases: "Uses Plus Jakarta Sans bold uppercase lockups; brand-neutral copy & local photography.",
  frameworks: "Supports both self-contained scroll preview and full-page sticky scroll modes.",
};

const OVERVIEW_FAQS = [
  {
    question: "How does the sequence respond when scrolling forward and backward?",
    answer:
      "After scrolling past the Swipe Down intro, the centered display statement starts sharp in the center. As you scroll further, the statement smoothly blurs behind while Card 1 flies in from the right, Card 2 enters from the left, Card 3 from the right, and Card 4 from the left—reversing smoothly as you scroll back.",
  },
  {
    question: "How does card text adapt on mobile viewports?",
    answer:
      "Below 680px—and inside Mobile preview—each card arranges the number and tag row on top, lays the horizontal description cleanly above the display title, and anchors the landscape photograph at the bottom.",
  },
  {
    question: "Can I edit every card's headline, description, tag, colors, and photography?",
    answer:
      "Yes. Open Customize below to edit all four cards live—including copy, hex colors, and image uploads—and copy the synchronized TSX snippet immediately.",
  },
  {
    question: "Is Alternating Stack Reveal free?",
    answer:
      "No — Alternating Stack Reveal is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const AlternatingStackRevealPage = () => {
  const [statementText, setStatementText] = useState("OUR CORE CRAFT");
  const [kickerText, setKickerText] = useState("OUR CORE CRAFT");
  const [swipeDownText, setSwipeDownText] = useState("Swipe down");
  const [bgColor, setBgColor] = useState("#09090B");
  const [cardRadius, setCardRadius] = useState(26);
  const [runwayHeight, setRunwayHeight] = useState(2800);
  const [useViewportScroll, setUseViewportScroll] = useState(true);
  const [items, setItems] = useState<StackRevealCardItem[]>(DEFAULT_ALT_STACK_CARDS);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Alternating Stack Reveal — Scroll Fly-In Card Stack | AnimateKit";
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
    setStatementText("OUR CORE CRAFT");
    setKickerText("OUR CORE CRAFT");
    setSwipeDownText("Swipe down");
    setBgColor("#09090B");
    setCardRadius(26);
    setRunwayHeight(2800);
    setUseViewportScroll(true);
    setItems(DEFAULT_ALT_STACK_CARDS);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Sections</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Alternating Stack Reveal</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Starts with a Swipe Down lead-in into a crisp centerpiece headline that smoothly blurs behind while curated linen, espresso, amber, and terracotta cards fly in alternately from right and left.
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
                <AlternatingStackReveal
                  key={`${key}-mobile`}
                  items={items}
                  statementText={statementText}
                  kickerText={kickerText}
                  swipeDownText={swipeDownText}
                  bgColor={bgColor}
                  cardRadius={cardRadius}
                  runwayHeight={runwayHeight}
                  useViewportScroll={false}
                  forceMobile
                />
              </div>
            ) : (
              <AlternatingStackReveal
                key={`${key}-desktop`}
                items={items}
                statementText={statementText}
                kickerText={kickerText}
                swipeDownText={swipeDownText}
                bgColor={bgColor}
                cardRadius={cardRadius}
                runwayHeight={runwayHeight}
                useViewportScroll={false}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateAlternatingStackRevealCode({
              statementText,
              kickerText,
              swipeDownText,
              bgColor,
              cardRadius,
              runwayHeight,
              useViewportScroll,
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
          kicker="Bidirectional Stack Deck"
          title="Alternating Stack Reveal — React & Tailwind CSS Left/Right Fly-In Section"
          description="Scroll-scrubbed editorial section blurring center typography softly out as linen, espresso, amber, and terracotta cards fly in alternately from right and left into an overlapping deck."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Customize Alternating Stack Reveal</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Center Statement</Label>
                <Input value={statementText} onChange={(e) => setStatementText(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Top Stack Label</Label>
                <Input value={kickerText} onChange={(e) => setKickerText(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Intro Lead-In Text</Label>
                <Input value={swipeDownText} onChange={(e) => setSwipeDownText(e.target.value)} className="h-8 text-xs" />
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
                <Slider value={[cardRadius]} onValueChange={([v]) => setCardRadius(v)} min={14} max={40} step={2} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Scroll Runway <span className="text-primary ml-1 tabular-nums">{runwayHeight}px</span>
                </Label>
                <Slider value={[runwayHeight]} onValueChange={([v]) => setRunwayHeight(v)} min={1800} max={4000} step={100} />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border">
              <Label className="text-xs text-muted-foreground">Bind exported code to full page window scroll</Label>
              <Switch checked={useViewportScroll} onCheckedChange={setUseViewportScroll} />
            </div>

            <MediaSlotsEditor
              heading="Customize Stacked Cards — Photos, Copy & Colors"
              items={items}
              defaultItems={DEFAULT_ALT_STACK_CARDS}
              showTag
              showTitle
              showDescription
              showColor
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
          aria-label="Alternating Stack Reveal full screen preview"
          className={`fixed inset-0 z-50 bg-[#09090B] ${
            viewportMode === "mobile"
              ? "flex items-center justify-center p-4 overflow-y-auto"
              : "block overflow-y-auto"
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
            <div className="w-full max-w-[390px] mx-auto my-4 bg-[#09090B] rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden">
              <AlternatingStackReveal
                key={`${key}-fs-mobile`}
                items={items}
                statementText={statementText}
                kickerText={kickerText}
                swipeDownText={swipeDownText}
                bgColor={bgColor}
                cardRadius={cardRadius}
                runwayHeight={runwayHeight}
                useViewportScroll={false}
                forceMobile
              />
            </div>
          ) : (
            <div className="w-full min-h-screen">
              <AlternatingStackReveal
                key={`${key}-fs-desktop`}
                items={items}
                statementText={statementText}
                kickerText={kickerText}
                swipeDownText={swipeDownText}
                bgColor={bgColor}
                cardRadius={cardRadius}
                runwayHeight={runwayHeight}
                useViewportScroll
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AlternatingStackRevealPage;
