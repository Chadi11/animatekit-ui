import { useState, useEffect } from "react";
import ScrollTimelineSteps, {
  DEFAULT_TIMELINE_STEPS,
  TimelineStepItem,
} from "@/components/animations/ScrollTimelineSteps";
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

const generateScrollTimelineStepsCode = (params: {
  bgColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  scrollDownText: string;
  cardRadius: number;
  runwayHeight: number;
  useViewportScroll: boolean;
  items: TimelineStepItem[];
}) => `import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowDown } from "lucide-react";

export interface TimelineStepItem {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
  image: string;
}

export interface ScrollTimelineStepsProps {
  items?: TimelineStepItem[];
  bgColor?: string;
  textColor?: string;
  mutedColor?: string;
  accentColor?: string;
  scrollDownText?: string;
  cardRadius?: number;
  runwayHeight?: number;
  useViewportScroll?: boolean;
  className?: string;
}

const DEFAULT_STEPS: TimelineStepItem[] = ${JSON.stringify(
  params.items.map((item, idx) => ({
    ...item,
    image: exportImageRef(item.image, `/images/timeline-step-${idx + 1}.jpg`),
  })),
  null,
  2
)};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => { const c = clamp01(t); return c * c * (3 - 2 * c); };

export const ScrollTimelineSteps = ({
  items = DEFAULT_STEPS,
  bgColor = ${JSON.stringify(params.bgColor)},
  textColor = ${JSON.stringify(params.textColor)},
  mutedColor = ${JSON.stringify(params.mutedColor)},
  accentColor = ${JSON.stringify(params.accentColor)},
  scrollDownText = ${JSON.stringify(params.scrollDownText)},
  cardRadius = ${params.cardRadius},
  runwayHeight = ${params.runwayHeight},
  useViewportScroll = ${params.useViewportScroll},
  className = "",
}: ScrollTimelineStepsProps) => {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const badgeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const topImgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bottomCopyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hLineRef = useRef<HTMLDivElement>(null);
  const vLineRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(1180);
  const [reducedMotion, setReducedMotion] = useState(false);
  const targetRef = useRef(0);
  const smoothRef = useRef(0);
  const count = items.length;

  const applyTimelineVisuals = useCallback((pRaw: number) => {
    const p = reducedMotion ? 1 : clamp01(pRaw);
    let lineScale = 0;
    if (p > 0.14 && p <= 0.44) lineScale = 0.345 * smoothstep((p - 0.14) / 0.3);
    else if (p > 0.44 && p <= 0.54) lineScale = 0.345;
    else if (p > 0.54 && p <= 0.78) lineScale = 0.345 + 0.34 * smoothstep((p - 0.54) / 0.24);
    else if (p > 0.78 && p <= 0.84) lineScale = 0.685;
    else if (p > 0.84) lineScale = 0.685 + 0.315 * smoothstep((p - 0.84) / 0.16);

    if (hLineRef.current) hLineRef.current.style.transform = \`scaleX(\${lineScale.toFixed(4)})\`;
    if (vLineRef.current) vLineRef.current.style.transform = \`scaleY(\${lineScale.toFixed(4)})\`;
    const stepStarts = [0.02, 0.42, 0.76];
    for (let i = 0; i < count; i++) {
      const revealT = smoothstep((p - (stepStarts[i] ?? 0.85)) / 0.15);
      const badgeEl = badgeRefs.current[i];
      const imgEl = topImgRefs.current[i];
      const copyEl = bottomCopyRefs.current[i];
      if (badgeEl) {
        badgeEl.style.opacity = Math.min(1, revealT * 1.3).toFixed(4);
        badgeEl.style.transform = \`scale(\${(0.25 + 0.75 * revealT).toFixed(4)})\`;
      }
      if (imgEl) {
        imgEl.style.opacity = revealT.toFixed(4);
        imgEl.style.transform = \`translate3d(0px, \${((1 - revealT) * 16).toFixed(2)}px, 0px) scale(\${(0.94 + 0.06 * revealT).toFixed(4)})\`;
      }
      if (copyEl) {
        copyEl.style.opacity = revealT.toFixed(4);
        copyEl.style.transform = \`translate3d(0px, \${((1 - revealT) * 14).toFixed(2)}px, 0px)\`;
      }
    }
  }, [count, reducedMotion]);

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
        applyTimelineVisuals(targetRef.current);
        return;
      }
      smoothRef.current += diff * 0.14;
      applyTimelineVisuals(smoothRef.current);
      rafId = requestAnimationFrame(tick);
    };
    const onScroll = () => { targetRef.current = readTarget(); if (!rafId) rafId = requestAnimationFrame(tick); };
    const init = readTarget();
    targetRef.current = init; smoothRef.current = init; applyTimelineVisuals(init);
    const t: EventTarget = scrollRoot ?? window;
    t.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => { if (rafId) cancelAnimationFrame(rafId); t.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [applyTimelineVisuals, reducedMotion, runwayHeight, useViewportScroll]);

  const isMobile = stageWidth < 680;
  const scrollLeadIn = (
    <div style={{ backgroundColor: bgColor }} className={\`w-full \${useViewportScroll ? "h-[46vh]" : "h-[240px] sm:h-[260px]"} flex flex-col items-center justify-center gap-3 select-none\`}>
      <span style={{ color: mutedColor }} className="font-mono text-xs uppercase tracking-[0.22em]">{scrollDownText}</span>
      <ArrowDown className="w-4 h-4 opacity-60 animate-bounce" style={{ color: textColor }} />
    </div>
  );

  const stage = (
    <div ref={stageRef} style={{ backgroundColor: bgColor, color: textColor, fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }} className={\`sticky top-0 w-full \${useViewportScroll ? "h-screen" : "h-[620px]"} flex items-center justify-center overflow-hidden select-none \${isMobile ? "px-4 py-5" : "px-8 md:px-14 py-10"}\`}>
      {isMobile ? (
        <div className="relative w-full max-w-[360px]">
          <div className="pointer-events-none absolute left-[13px] top-[14px] bottom-[8px] w-[2px] bg-black/10" />
          <div ref={vLineRef} style={{ backgroundColor: accentColor, transformOrigin: "top center", transform: "scaleY(0)" }} className="pointer-events-none absolute left-[12.5px] top-[14px] bottom-[8px] w-[3px] z-10 will-change-transform" />
          <div className="space-y-4">
            {items.map((item, idx) => (
              <div key={item.id} className="relative z-20 flex items-start gap-3.5">
                <div ref={(el) => { badgeRefs.current[idx] = el; }} style={{ backgroundColor: accentColor }} className="w-7 h-7 shrink-0 rounded-[2px] flex items-center justify-center text-white font-semibold text-xs tabular-nums shadow-sm will-change-transform">{item.stepNumber}</div>
                <div className="flex-1 min-w-0">
                  <div ref={(el) => { topImgRefs.current[idx] = el; }} style={{ borderRadius: \`\${Math.max(8, cardRadius)}px\` }} className="w-full h-[108px] overflow-hidden bg-black/5 will-change-transform">
                    <img src={item.image} alt={item.title} draggable={false} referrerPolicy="no-referrer" className="w-full h-full object-cover pointer-events-none select-none" />
                  </div>
                  <div ref={(el) => { bottomCopyRefs.current[idx] = el; }} className="mt-2 will-change-transform">
                    <h3 className="text-[15px] font-bold tracking-tight leading-snug">{item.title}</h3>
                    <p style={{ color: mutedColor }} className="text-xs leading-snug mt-0.5 line-clamp-2">{item.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="w-full max-w-[1160px] mx-auto">
          <div className="grid grid-cols-3 gap-8 md:gap-12 mb-7">
            {items.map((item, idx) => (
              <div key={\`img-\${item.id}\`} ref={(el) => { topImgRefs.current[idx] = el; }} style={{ borderRadius: \`\${cardRadius}px\` }} className="w-full aspect-[16/10] overflow-hidden bg-black/5 will-change-transform">
                <img src={item.image} alt={item.title} draggable={false} referrerPolicy="no-referrer" className="w-full h-full object-cover pointer-events-none select-none" />
              </div>
            ))}
          </div>
          <div className="relative flex items-center my-4">
            <div className="pointer-events-none absolute left-[14px] right-0 top-1/2 -translate-y-1/2 h-[2px] bg-black/6" />
            <div ref={hLineRef} style={{ backgroundColor: accentColor, transformOrigin: "left center", transform: "scaleX(0)" }} className="pointer-events-none absolute left-[14px] right-0 top-1/2 -translate-y-1/2 h-[3px] z-10 will-change-transform" />
            <div className="relative z-20 grid grid-cols-3 gap-8 md:gap-12 w-full">
              {items.map((item, idx) => (
                <div key={\`badge-\${item.id}\`} className="flex items-center">
                  <div ref={(el) => { badgeRefs.current[idx] = el; }} style={{ backgroundColor: accentColor }} className="w-7 h-7 rounded-[2px] flex items-center justify-center text-white font-semibold text-xs tabular-nums shadow-sm will-change-transform">{item.stepNumber}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-8 md:gap-12 mt-7">
            {items.map((item, idx) => (
              <div key={\`copy-\${item.id}\`} ref={(el) => { bottomCopyRefs.current[idx] = el; }} className="will-change-transform pr-2">
                <h3 className="text-lg md:text-xl font-bold tracking-tight leading-snug">{item.title}</h3>
                <p style={{ color: mutedColor }} className="text-xs md:text-[13px] leading-relaxed mt-2">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  if (useViewportScroll) {
    return (
      <div style={{ backgroundColor: bgColor }} className={\`w-full \${className}\`}>
        {scrollLeadIn}
        <div ref={runwayRef} style={{ height: \`\${runwayHeight}px\`, backgroundColor: bgColor }} className="relative w-full">{stage}</div>
      </div>
    );
  }
  return (
    <div ref={scrollBoxRef} style={{ backgroundColor: bgColor }} className={\`relative w-full h-[620px] overflow-y-auto \${className}\`}>
      {scrollLeadIn}
      <div ref={runwayRef} style={{ height: \`\${runwayHeight}px\`, backgroundColor: bgColor }} className="relative w-full">{stage}</div>
    </div>
  );
};

export default ScrollTimelineSteps;`;

const propsData = [
  { name: "items", type: "TimelineStepItem[]", default: "3 steps", description: "Three timeline milestones with top photography, badge index, title, and description" },
  { name: "bgColor", type: "string", default: '"#F4F4F2"', description: "Clean warm off-white timeline section surface color" },
  { name: "textColor", type: "string", default: '"#121213"', description: "Primary ink color for step titles" },
  { name: "mutedColor", type: "string", default: '"#66666D"', description: "Muted gray color for step descriptions and intro prompt" },
  { name: "accentColor", type: "string", default: '"#FF5A00"', description: "Numbered square marker and continuous horizontal/vertical connector bar color" },
  { name: "scrollDownText", type: "string", default: '"Scroll down"', description: "Top lead-in label shown before entering the timeline runway" },
  { name: "cardRadius", type: "number", default: "14", description: "Corner radius in pixels on the three step images (0 – 28)" },
  { name: "runwayHeight", type: "number", default: "2500", description: "Scroll runway travel height pacing line progress and sequential step reveals" },
  { name: "useViewportScroll", type: "boolean", default: "false", description: "Binds animation directly to full window scroll in standalone apps" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "lucide-react for ArrowDown intro cue; GPU-only transform + opacity RAF scroll smoothing.",
  tailwind: "Works seamlessly with Tailwind CSS v3.4+ and v4 utility classes.",
  fontsAndAliases: "Uses tabular numerals on numbered timeline badges paired with crisp studio photography.",
  frameworks: "Supports both container-scoped preview scroll and viewport window scroll.",
};

const OVERVIEW_FAQS = [
  {
    question: "How are the line drawing and each block synchronized during scroll?",
    answer:
      "After passing the Scroll Down lead-in, Badge 1 scales up cleanly while Step 1's photo and copy fade into view. As you scroll further, the orange rail advances rightward (on desktop) or downward along the vertical spine (on mobile) until triggering Badge 2 and Badge 3 in sequence, reversing smoothly on scroll up.",
  },
  {
    question: "Can visitors swap the three images, titles, and descriptions?",
    answer:
      "Yes. Open the Customize tab below to upload your own photos or paste image URLs, edit every step's title and description text live, customize colors or corner radius, and copy the synchronized TSX export.",
  },
  {
    question: "How does it behave on mobile screens?",
    answer:
      "Below 680px—and inside the 390px mobile frame—the three milestones switch to large-format vertical cards linked by a live animated vertical #FF5A00 orange spine connecting [1], [2], and [3] down the left side.",
  },
  {
    question: "Is Scroll Timeline Steps free?",
    answer:
      "No — Scroll Timeline Steps is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const ScrollTimelineStepsPage = () => {
  const [bgColor, setBgColor] = useState("#F4F4F2");
  const [textColor, setTextColor] = useState("#121213");
  const [mutedColor, setMutedColor] = useState("#66666D");
  const [accentColor, setAccentColor] = useState("#FF5A00");
  const [scrollDownText, setScrollDownText] = useState("Scroll down");
  const [cardRadius, setCardRadius] = useState(14);
  const [runwayHeight, setRunwayHeight] = useState(2500);
  const [useViewportScroll, setUseViewportScroll] = useState(true);
  const [items, setItems] = useState<TimelineStepItem[]>(DEFAULT_TIMELINE_STEPS);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Scroll Timeline Steps — Horizontal & Vertical Progress Section | AnimateKit";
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
    setBgColor("#F4F4F2");
    setTextColor("#121213");
    setMutedColor("#66666D");
    setAccentColor("#FF5A00");
    setScrollDownText("Scroll down");
    setCardRadius(14);
    setRunwayHeight(2500);
    setUseViewportScroll(true);
    setItems(DEFAULT_TIMELINE_STEPS);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Sections</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Scroll Timeline Steps</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Starts with a Scroll Down cue into a 3-step milestone showcase where numbered orange square badges scale up as an animated rail connects photography and copy—horizontally on desktop and vertically on mobile.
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
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#F4F4F2]">
                <ScrollTimelineSteps
                  key={`${key}-mobile`}
                  items={items}
                  bgColor={bgColor}
                  textColor={textColor}
                  mutedColor={mutedColor}
                  accentColor={accentColor}
                  scrollDownText={scrollDownText}
                  cardRadius={cardRadius}
                  runwayHeight={runwayHeight}
                  useViewportScroll={false}
                  forceMobile
                />
              </div>
            ) : (
              <ScrollTimelineSteps
                key={`${key}-desktop`}
                items={items}
                bgColor={bgColor}
                textColor={textColor}
                mutedColor={mutedColor}
                accentColor={accentColor}
                scrollDownText={scrollDownText}
                cardRadius={cardRadius}
                runwayHeight={runwayHeight}
                useViewportScroll={false}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateScrollTimelineStepsCode({
              bgColor,
              textColor,
              mutedColor,
              accentColor,
              scrollDownText,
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
          kicker="Horizontal & Vertical Scroll Rail"
          title="Scroll Timeline Steps — React & Tailwind CSS Connected Step Reveal"
          description="Scroll-driven three-milestone section pairing scaling orange index markers, continuous horizontal desktop and vertical mobile rail drawing, studio imagery, and smooth bidirectional text fades."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Customize Scroll Timeline Steps</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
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
                <Label className="text-xs text-muted-foreground">Title Ink</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={textColor} onChange={(e) => setTextColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Accent Line &amp; Badges</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Intro Lead-In Text</Label>
                <Input value={scrollDownText} onChange={(e) => setScrollDownText(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Image Corner Radius <span className="text-primary ml-1 tabular-nums">{cardRadius}px</span>
                </Label>
                <Slider value={[cardRadius]} onValueChange={([v]) => setCardRadius(v)} min={0} max={28} step={2} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Scroll Runway <span className="text-primary ml-1 tabular-nums">{runwayHeight}px</span>
                </Label>
                <Slider value={[runwayHeight]} onValueChange={([v]) => setRunwayHeight(v)} min={1600} max={3600} step={100} />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border">
              <Label className="text-xs text-muted-foreground">Bind exported code to full page window scroll</Label>
              <Switch checked={useViewportScroll} onCheckedChange={setUseViewportScroll} />
            </div>

            <MediaSlotsEditor
              heading="Customize Step Photos, Titles & Descriptions"
              items={items}
              defaultItems={DEFAULT_TIMELINE_STEPS}
              showTitle
              showDescription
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
          aria-label="Scroll Timeline Steps full screen preview"
          className={`fixed inset-0 z-50 bg-[#F4F4F2] ${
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
            <div className="w-full max-w-[390px] mx-auto my-4 bg-[#F4F4F2] rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden">
              <ScrollTimelineSteps
                key={`${key}-fs-mobile`}
                items={items}
                bgColor={bgColor}
                textColor={textColor}
                mutedColor={mutedColor}
                accentColor={accentColor}
                scrollDownText={scrollDownText}
                cardRadius={cardRadius}
                runwayHeight={runwayHeight}
                useViewportScroll={false}
                forceMobile
              />
            </div>
          ) : (
            <div className="w-full min-h-screen">
              <ScrollTimelineSteps
                key={`${key}-fs-desktop`}
                items={items}
                bgColor={bgColor}
                textColor={textColor}
                mutedColor={mutedColor}
                accentColor={accentColor}
                scrollDownText={scrollDownText}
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

export default ScrollTimelineStepsPage;
