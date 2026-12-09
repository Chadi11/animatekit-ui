import { useState, useEffect } from "react";
import StackedSectionDeck, {
  DEFAULT_STACKED_SECTIONS,
  StackedSectionItem,
} from "@/components/animations/StackedSectionDeck";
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

const generateStackedSectionDeckCode = (params: {
  baseKicker: string;
  baseTag: string;
  baseHeadlineTop: string;
  baseHeadlineBottom: string;
  baseLeftCopy: string;
  baseRightCopy: string;
  exploreLabel: string;
  baseBgColor: string;
  baseTextColor: string;
  baseAccentColor: string;
  cornerRadius: number;
  rimPeekPx: number;
  runwayHeight: number;
  sections: StackedSectionItem[];
}) => `import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowRight } from "lucide-react";

export interface DeckSectionRow { code: string; label: string; detail: string; }
export interface StackedSectionItem {
  id: string; number: string; tag: string; chapterTag: string; title: string;
  subtitle: string; description: string; color: string; image: string; rows: DeckSectionRow[];
}

export interface StackedSectionDeckProps {
  baseKicker?: string; baseTag?: string; baseHeadlineTop?: string; baseHeadlineBottom?: string;
  baseLeftCopy?: string; baseRightCopy?: string; exploreLabel?: string;
  baseBgColor?: string; baseTextColor?: string; baseAccentColor?: string;
  sections?: StackedSectionItem[]; cornerRadius?: number; rimPeekPx?: number;
  runwayHeight?: number; useViewportScroll?: boolean; className?: string;
}

const DEFAULT_SECTIONS: StackedSectionItem[] = ${JSON.stringify(
  params.sections.map((s, idx) => ({
    ...s,
    image: exportImageRef(s.image, `/images/deck-sec-${idx + 2}.jpg`),
  })),
  null,
  2
)};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => { const c = clamp01(t); return c * c * (3 - 2 * c); };
const isDarkHex = (hex: string) => {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6 && clean.length !== 3) return false;
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.38;
};

export const StackedSectionDeck = ({
  baseKicker = ${JSON.stringify(params.baseKicker)},
  baseTag = ${JSON.stringify(params.baseTag)},
  baseHeadlineTop = ${JSON.stringify(params.baseHeadlineTop)},
  baseHeadlineBottom = ${JSON.stringify(params.baseHeadlineBottom)},
  baseLeftCopy = ${JSON.stringify(params.baseLeftCopy)},
  baseRightCopy = ${JSON.stringify(params.baseRightCopy)},
  exploreLabel = ${JSON.stringify(params.exploreLabel)},
  baseBgColor = ${JSON.stringify(params.baseBgColor)},
  baseTextColor = ${JSON.stringify(params.baseTextColor)},
  baseAccentColor = ${JSON.stringify(params.baseAccentColor)},
  sections = DEFAULT_SECTIONS,
  cornerRadius = ${params.cornerRadius},
  rimPeekPx = ${params.rimPeekPx},
  runwayHeight = ${params.runwayHeight},
  useViewportScroll = true,
  className = "",
}: StackedSectionDeckProps) => {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const baseLayerRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [stageSize, setStageSize] = useState({ width: 1120, height: 640 });
  const [timerSec, setTimerSec] = useState(48);
  const [reducedMotion, setReducedMotion] = useState(false);
  const targetRef = useRef(0);
  const smoothRef = useRef(0);
  const count = sections.length;

  const applyProgress = useCallback((pRaw: number) => {
    const p = reducedMotion ? 1 : clamp01(pRaw);
    const isNarrow = stageSize.width < 720;
    const effectiveRim = isNarrow ? Math.max(10, Math.round(rimPeekPx * 0.68)) : rimPeekPx;
    setTimerSec(Math.max(10, 48 - Math.round(clamp01(p / 0.25) * 22)));
    const firstEnter = smoothstep((p - 0.04) / 0.26);
    if (baseLayerRef.current) baseLayerRef.current.style.opacity = (1 - firstEnter * 0.28).toFixed(4);
    const span = 0.88 / Math.max(1, count);
    for (let i = 0; i < count; i++) {
      const el = layerRefs.current[i];
      if (!el) continue;
      const winStart = 0.06 + i * span;
      const enter = smoothstep((p - winStart) / (span * 0.88));
      const landedTopPx = (i + 1) * effectiveRim;
      const tyPx = (1 - enter) * Math.max(stageSize.height + 40, 720);
      let aboveCount = 0;
      for (let j = i + 1; j < count; j++) aboveCount += smoothstep((p - (0.06 + j * span)) / (span * 0.88));
      const scale = 1 - aboveCount * 0.015;
      el.style.zIndex = String(20 + i);
      el.style.top = \`\${landedTopPx}px\`;
      el.style.transform = \`translate3d(0px, \${tyPx.toFixed(1)}px, 0px) scale(\${scale.toFixed(4)})\`;
      el.style.transformOrigin = "top center";
      el.style.visibility = enter > 0.004 ? "visible" : "hidden";
    }
  }, [count, reducedMotion, rimPeekPx, stageSize.height, stageSize.width]);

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
    const measure = () => { const r = sEl.getBoundingClientRect(); if (r.width > 0 && r.height > 0) setStageSize({ width: Math.round(r.width), height: Math.round(r.height) }); };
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
      const target = targetRef.current; const cur = smoothRef.current; const diff = target - cur;
      if (reducedMotion || Math.abs(diff) < 0.00015) { smoothRef.current = target; applyProgress(target); return; }
      smoothRef.current = cur + diff * 0.14;
      applyProgress(smoothRef.current);
      rafId = requestAnimationFrame(tick);
    };
    const onScroll = () => { targetRef.current = readTarget(); if (!rafId) rafId = requestAnimationFrame(tick); };
    const initial = readTarget(); targetRef.current = initial; smoothRef.current = initial; applyProgress(initial);
    const listenerTarget: EventTarget = scrollRoot ?? window;
    listenerTarget.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => { if (rafId) cancelAnimationFrame(rafId); listenerTarget.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [applyProgress, reducedMotion, runwayHeight, useViewportScroll]);

  const handleExploreClick = () => {
    const rEl = runwayRef.current;
    if (!rEl) return;
    if (!useViewportScroll && scrollBoxRef.current) {
      const maxS = scrollBoxRef.current.scrollHeight - scrollBoxRef.current.clientHeight;
      scrollBoxRef.current.scrollTo({ top: Math.round(maxS * 0.34), behavior: "smooth" });
      return;
    }
    const rTop = window.scrollY + rEl.getBoundingClientRect().top;
    window.scrollTo({ top: rTop + Math.round((rEl.offsetHeight - window.innerHeight) * 0.34), behavior: "smooth" });
  };

  const isMobile = stageSize.width < 720;
  const timerString = \`47:58:\${String(timerSec).padStart(2, "0")}\`;

  const stage = (
    <div ref={stageRef} style={{ backgroundColor: baseBgColor, fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }} className={\`sticky top-0 w-full \${useViewportScroll ? "h-screen" : "h-[630px] sm:h-[660px]"} overflow-hidden select-none\`}>
      <div ref={baseLayerRef} style={{ background: \`radial-gradient(circle at 50% 42%, #24130A 0%, \${baseBgColor} 78%)\`, color: baseTextColor }} className="absolute inset-0 z-10 flex flex-col justify-between px-5 sm:px-10 py-5 sm:py-7 will-change-[opacity]">
        <div className="flex items-center justify-between text-[11px] font-medium opacity-80"><span>{baseKicker}</span><span>{baseTag}</span></div>
        <div className="relative flex-1 flex flex-col items-center justify-center text-center my-2">
          <h2 style={{ fontFamily: "'Fraunces', Georgia, serif" }} className={\`\${isMobile ? "text-3xl" : "text-4xl md:text-5xl lg:text-6xl"} relative z-10 font-normal uppercase tracking-[-0.025em] leading-[0.98]\`}>
            <span className="block">{baseHeadlineTop}</span>
            <span className="block" style={{ color: baseAccentColor }}>{baseHeadlineBottom}</span>
          </h2>
          <div aria-hidden="true" style={{ fontFamily: "'Fraunces', Georgia, serif" }} className={\`pointer-events-none mt-4 font-normal tracking-[-0.04em] leading-none opacity-[0.18] tabular-nums \${isMobile ? "text-[66px]" : "text-[128px] lg:text-[168px]"}\`}>{timerString}</div>
          <div className="w-full max-w-4xl mt-4 border-t border-white/15" />
        </div>
        <div className="space-y-4">
          <div className={\`grid \${isMobile ? "grid-cols-1 gap-2" : "grid-cols-2 items-end gap-12"} text-xs sm:text-[13px] leading-relaxed\`}>
            <p className="max-w-md font-medium opacity-90">{baseLeftCopy}</p>
            <p className={\`max-w-md opacity-70 \${isMobile ? "" : "justify-self-end text-right"}\`}>{baseRightCopy}</p>
          </div>
          <div className="flex justify-center pt-1">
            <button type="button" onClick={handleExploreClick} style={{ color: baseAccentColor }} className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-tight hover:opacity-80 transition-opacity cursor-pointer">
              <span>{exploreLabel}</span><ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {sections.map((sec, idx) => {
        const dark = isDarkHex(sec.color);
        const ink = dark ? "#F4F0EC" : "#141210";
        const muted = dark ? "rgba(244, 240, 236, 0.72)" : "rgba(20, 18, 16, 0.72)";
        const hairline = dark ? "rgba(244, 240, 236, 0.14)" : "rgba(20, 18, 16, 0.14)";
        const accent = sec.color === "#FF9E00" ? "#38190B" : "#FF9E00";
        return (
          <div key={sec.id} ref={(el) => { layerRefs.current[idx] = el; }} style={{ backgroundColor: sec.color, color: ink, borderTopLeftRadius: \`\${cornerRadius}px\`, borderTopRightRadius: \`\${cornerRadius}px\`, bottom: 0, left: 0, right: 0, boxShadow: "0 -18px 48px -12px rgba(0, 0, 0, 0.45)", visibility: "hidden" }} className="absolute overflow-hidden flex flex-col justify-between px-5 sm:px-10 py-5 sm:py-7 will-change-transform">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.14em]">
              <div className="flex items-center gap-4"><span className="font-mono">{sec.number}</span><span>{sec.tag}</span></div>
              <span style={{ color: muted }}>{sec.chapterTag}</span>
            </div>
            <div className={\`my-auto grid \${isMobile ? "grid-cols-1 gap-3.5 py-2" : "grid-cols-12 items-center gap-8 py-4"}\`}>
              <div className={isMobile ? "space-y-2" : "col-span-7 space-y-3"}>
                <h3 className={\`\${isMobile ? "text-3xl" : "text-5xl lg:text-6xl"} font-black uppercase tracking-[-0.035em] leading-[0.92] whitespace-pre-line\`}>{sec.title}</h3>
                <p className="text-xs sm:text-sm font-semibold leading-snug max-w-lg">{sec.subtitle}</p>
                {!isMobile && <p style={{ color: muted }} className="text-xs leading-relaxed max-w-md">{sec.description}</p>}
              </div>
              <div className={\`\${isMobile ? "w-full h-[145px]" : "col-span-5 h-[220px] lg:h-[250px]"} rounded-2xl overflow-hidden bg-black/15 shadow-lg\`}>
                <img src={sec.image} alt={sec.title.replace(/\\n/g, " ")} draggable={false} referrerPolicy="no-referrer" className="w-full h-full object-cover pointer-events-none select-none" />
              </div>
            </div>
            <div style={{ borderColor: hairline }} className="border-t pt-3 sm:pt-4 space-y-2.5">
              {sec.rows.slice(0, 2).map((row) => (
                <div key={row.code} style={{ borderColor: hairline }} className={\`grid \${isMobile ? "grid-cols-[26px_1fr] gap-2" : "grid-cols-12 items-center gap-4"} pb-2 border-b last:border-b-0 last:pb-0\`}>
                  <span style={{ color: accent }} className="col-span-1 font-mono text-[11px] font-bold tabular-nums">{row.code}</span>
                  <span className={isMobile ? "text-xs font-bold" : "col-span-4 text-xs sm:text-sm font-bold"}>{row.label}</span>
                  <p style={{ color: muted }} className={isMobile ? "col-span-2 text-[11px] leading-snug" : "col-span-7 text-xs text-right"}>{row.detail}</p>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );

  if (useViewportScroll) {
    return (
      <section ref={runwayRef} style={{ height: \`\${runwayHeight}px\`, backgroundColor: baseBgColor }} className={\`relative w-full \${className}\`}>
        {stage}
      </section>
    );
  }
  return (
    <div ref={scrollBoxRef} style={{ backgroundColor: baseBgColor }} className={\`relative w-full h-[630px] sm:h-[660px] overflow-y-auto overscroll-contain \${className}\`}>
      <div ref={runwayRef} style={{ height: \`\${runwayHeight}px\` }} className="relative w-full">{stage}</div>
    </div>
  );
};

export default StackedSectionDeck;`;

const propsData = [
  { name: "baseKicker / baseTag", type: "string", default: '"Studio Sprint" / "Chapter 01"', description: "Pinned base section top-corner labels" },
  { name: "baseHeadlineTop / Bottom", type: "string", default: '"SPRINT STARTED."', description: "Opening Chapter 01 serif display lines displayed above the tabular numerals" },
  { name: "exploreLabel", type: "string", default: '"Explore more"', description: "Clean arrow text trigger replacing the pill CTA button on Section 01" },
  { name: "sections", type: "StackedSectionItem[]", default: "3 rounded sections", description: "Three full-size sections (#EFEBE6, #38190B, #FF9E00) rising sequentially over Section 01" },
  { name: "cornerRadius", type: "number", default: "32", description: "Top-left and top-right rounded border radius in pixels for each rising section (16 – 48)" },
  { name: "rimPeekPx", type: "number", default: "18", description: "Stepped top-edge peek offset in pixels keeping every stacked section rim visible (10 – 32)" },
  { name: "runwayHeight", type: "number", default: "3100", description: "Sticky runway height driving vertical section entrance pacing (2200 – 4500)" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "lucide-react for ArrowRight; zero external animation libraries.",
  tailwind: "Works natively with Tailwind CSS v3.4+ and v4.",
  fontsAndAliases: "Pairs Fraunces editorial serif with Plus Jakarta Sans display/body typography; standalone TSX export.",
  frameworks: "Built for React 18/19 + TypeScript with automatic ink polarity adaptation on dark/light section surfaces.",
};

const OVERVIEW_FAQS = [
  {
    question: "How does Section 01 stay fixed while Sections 02–04 rise over it?",
    answer:
      "Section 01 anchors stationary at the base layer inside the sticky stage while Sections 02, 03, and 04 translate cleanly upward from below the viewport to stepped vertical offsets—keeping every earlier top edge visibly stacked.",
  },
  {
    question: "Why does each rising layer mix Alternating Stack Reveal and Slanted Chapter Reveal layouts?",
    answer:
      "Combining Alternating Stack Reveal's high-contrast uppercase title and featured studio photograph with Slanted Chapter Reveal's hairline-divided highlight rows gives each full-viewport section rich editorial balance.",
  },
  {
    question: "Can I customize Section 01 copy, section colors, photos, and titles?",
    answer:
      "Yes. Open Customize below to edit Chapter 01 copy, corner radius, top-rim spacing, colors, and all three rising sections including custom photography uploads before copying code.",
  },
  {
    question: "Is Stacked Section Deck free?",
    answer:
      "No — Stacked Section Deck is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const StackedSectionDeckPage = () => {
  const [baseKicker, setBaseKicker] = useState("Studio Sprint");
  const [baseTag, setBaseTag] = useState("Chapter 01");
  const [baseHeadlineTop, setBaseHeadlineTop] = useState("SPRINT STARTED.");
  const [baseHeadlineBottom, setBaseHeadlineBottom] = useState("STAGE IS LIVE.");
  const [baseLeftCopy, setBaseLeftCopy] = useState(
    "Now there is a crisp frame around the build. Open room, bold numerals, and clear pacing before the layered chapters rise over the canvas."
  );
  const [baseRightCopy, setBaseRightCopy] = useState(
    "Scroll down to watch three full-size rounded sections sweep smoothly upward while keeping every earlier edge visibly stacked above."
  );
  const [exploreLabel, setExploreLabel] = useState("Explore more");
  const [baseBgColor, setBaseBgColor] = useState("#09090B");
  const [baseTextColor, setBaseTextColor] = useState("#EFEBE6");
  const [baseAccentColor, setBaseAccentColor] = useState("#FF9E00");
  const [cornerRadius, setCornerRadius] = useState(32);
  const [rimPeekPx, setRimPeekPx] = useState(18);
  const [runwayHeight, setRunwayHeight] = useState(3100);
  const [sections, setSections] = useState<StackedSectionItem[]>(DEFAULT_STACKED_SECTIONS);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Stacked Section Deck — Pinned Base & Rising Rounded Layers | AnimateKit";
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
    setBaseKicker("Studio Sprint");
    setBaseTag("Chapter 01");
    setBaseHeadlineTop("SPRINT STARTED.");
    setBaseHeadlineBottom("STAGE IS LIVE.");
    setBaseLeftCopy(
      "Now there is a crisp frame around the build. Open room, bold numerals, and clear pacing before the layered chapters rise over the canvas."
    );
    setBaseRightCopy(
      "Scroll down to watch three full-size rounded sections sweep smoothly upward while keeping every earlier edge visibly stacked above."
    );
    setExploreLabel("Explore more");
    setBaseBgColor("#09090B");
    setBaseTextColor("#EFEBE6");
    setBaseAccentColor("#FF9E00");
    setCornerRadius(32);
    setRimPeekPx(18);
    setRunwayHeight(3100);
    setSections(DEFAULT_STACKED_SECTIONS);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Sections</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Stacked Section Deck</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Pinned typographic opening section overlaid sequentially by three full-size rounded sections (#EFEBE6, #38190B, #FF9E00) whose stepped upper rims stay visibly stacked along the top edge.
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
                <StackedSectionDeck
                  key={`${key}-mobile`}
                  baseKicker={baseKicker}
                  baseTag={baseTag}
                  baseHeadlineTop={baseHeadlineTop}
                  baseHeadlineBottom={baseHeadlineBottom}
                  baseLeftCopy={baseLeftCopy}
                  baseRightCopy={baseRightCopy}
                  exploreLabel={exploreLabel}
                  baseBgColor={baseBgColor}
                  baseTextColor={baseTextColor}
                  baseAccentColor={baseAccentColor}
                  sections={sections}
                  cornerRadius={cornerRadius}
                  rimPeekPx={rimPeekPx}
                  runwayHeight={runwayHeight}
                  forceMobile
                />
              </div>
            ) : (
              <StackedSectionDeck
                key={`${key}-desktop`}
                baseKicker={baseKicker}
                baseTag={baseTag}
                baseHeadlineTop={baseHeadlineTop}
                baseHeadlineBottom={baseHeadlineBottom}
                baseLeftCopy={baseLeftCopy}
                baseRightCopy={baseRightCopy}
                exploreLabel={exploreLabel}
                baseBgColor={baseBgColor}
                baseTextColor={baseTextColor}
                baseAccentColor={baseAccentColor}
                sections={sections}
                cornerRadius={cornerRadius}
                rimPeekPx={rimPeekPx}
                runwayHeight={runwayHeight}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateStackedSectionDeckCode({
              baseKicker,
              baseTag,
              baseHeadlineTop,
              baseHeadlineBottom,
              baseLeftCopy,
              baseRightCopy,
              exploreLabel,
              baseBgColor,
              baseTextColor,
              baseAccentColor,
              cornerRadius,
              rimPeekPx,
              runwayHeight,
              sections,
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
          kicker="Pinned Base & Rising Sections"
          title="Stacked Section Deck — Fixed Chapter Base with Rounded Top-Rim Stacking"
          description="Pins an unobstructed Chapter 01 typographic stage underneath while three full-size rounded sections slide upward sequentially—combining bold studio photography with structured editorial rows and visible stepped top edges."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Customize Stacked Section Deck</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Base Top-Left Kicker</Label>
                <Input value={baseKicker} onChange={(e) => setBaseKicker(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Headline Line 1</Label>
                <Input value={baseHeadlineTop} onChange={(e) => setBaseHeadlineTop(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Headline Line 2</Label>
                <Input value={baseHeadlineBottom} onChange={(e) => setBaseHeadlineBottom(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Explore Link Text</Label>
                <Input value={exploreLabel} onChange={(e) => setExploreLabel(e.target.value)} className="h-8 text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Base Bottom-Left Copy</Label>
                <Input value={baseLeftCopy} onChange={(e) => setBaseLeftCopy(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Base Bottom-Right Copy</Label>
                <Input value={baseRightCopy} onChange={(e) => setBaseRightCopy(e.target.value)} className="h-8 text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Pinned Base Background</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={baseBgColor} onChange={(e) => setBaseBgColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={baseBgColor} onChange={(e) => setBaseBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Base Headline Ink</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={baseTextColor} onChange={(e) => setBaseTextColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={baseTextColor} onChange={(e) => setBaseTextColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Base Amber Accent</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={baseAccentColor} onChange={(e) => setBaseAccentColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={baseAccentColor} onChange={(e) => setBaseAccentColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Section Top Radius <span className="text-primary ml-1 tabular-nums">{cornerRadius}px</span>
                </Label>
                <Slider value={[cornerRadius]} onValueChange={([v]) => setCornerRadius(v)} min={16} max={48} step={2} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Stacked Rim Peek <span className="text-primary ml-1 tabular-nums">{rimPeekPx}px</span>
                </Label>
                <Slider value={[rimPeekPx]} onValueChange={([v]) => setRimPeekPx(v)} min={10} max={32} step={2} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Scroll Runway <span className="text-primary ml-1 tabular-nums">{runwayHeight}px</span>
                </Label>
                <Slider value={[runwayHeight]} onValueChange={([v]) => setRunwayHeight(v)} min={2200} max={4500} step={100} />
              </div>
            </div>

            <MediaSlotsEditor
              heading="Edit 3 Rising Sections & Imagery"
              items={sections.map((s) => ({
                id: s.id,
                title: s.title.replace(/\n/g, " "),
                description: s.subtitle,
                image: s.image,
                color: s.color,
              }))}
              defaultItems={DEFAULT_STACKED_SECTIONS.map((s) => ({
                id: s.id,
                title: s.title.replace(/\n/g, " "),
                description: s.subtitle,
                image: s.image,
                color: s.color,
              }))}
              showTitle
              showDescription
              showColor
              onChange={(next) =>
                setSections((prev) =>
                  next.map((n, idx) => ({
                    ...prev[idx],
                    title: n.title,
                    subtitle: n.description ?? prev[idx]?.subtitle ?? "",
                    image: n.image,
                    color: n.color ?? prev[idx]?.color ?? "#EFEBE6",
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
          aria-label="Stacked Section Deck full screen preview"
          className={`fixed inset-0 z-50 bg-[#09090B] overflow-y-auto ${
            viewportMode === "mobile" ? "flex items-center justify-center p-4 sm:p-8" : "p-0"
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
            <div className="w-full max-w-[390px] mx-auto bg-[#09090B] rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden">
              <StackedSectionDeck
                key={`${key}-fs-mobile`}
                baseKicker={baseKicker}
                baseTag={baseTag}
                baseHeadlineTop={baseHeadlineTop}
                baseHeadlineBottom={baseHeadlineBottom}
                baseLeftCopy={baseLeftCopy}
                baseRightCopy={baseRightCopy}
                exploreLabel={exploreLabel}
                baseBgColor={baseBgColor}
                baseTextColor={baseTextColor}
                baseAccentColor={baseAccentColor}
                sections={sections}
                cornerRadius={cornerRadius}
                rimPeekPx={rimPeekPx}
                runwayHeight={runwayHeight}
                forceMobile
              />
            </div>
          ) : (
            <StackedSectionDeck
              key={`${key}-fs-desktop`}
              baseKicker={baseKicker}
              baseTag={baseTag}
              baseHeadlineTop={baseHeadlineTop}
              baseHeadlineBottom={baseHeadlineBottom}
              baseLeftCopy={baseLeftCopy}
              baseRightCopy={baseRightCopy}
              exploreLabel={exploreLabel}
              baseBgColor={baseBgColor}
              baseTextColor={baseTextColor}
              baseAccentColor={baseAccentColor}
              sections={sections}
              cornerRadius={cornerRadius}
              rimPeekPx={rimPeekPx}
              runwayHeight={runwayHeight}
              useViewportScroll
            />
          )}
        </div>
      )}
    </div>
  );
};

export default StackedSectionDeckPage;
