import { useState, useEffect } from "react";
import ClipPathScrollReveal, {
  ClipRevealStyle,
  DEFAULT_CLIP_REVEAL_ITEMS,
  ScrollRevealImageItem,
} from "@/components/animations/ClipPathScrollReveal";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Eye,
  Code,
  Monitor,
  Smartphone,
  Maximize2,
  Minimize2,
  RotateCcw,
} from "lucide-react";

const exportImageRef = (src: string, fallbackPath: string) =>
  src.startsWith("http://") || src.startsWith("https://") ? src : fallbackPath;

const generateClipPathScrollRevealCode = (params: {
  bgColor: string;
  textColor: string;
  accentColor: string;
  runwayHeight: number;
  minRecedeScale: number;
  cardRadius: number;
  revealStyle: ClipRevealStyle;
  items: ScrollRevealImageItem[];
}) => `import { useState, useEffect, useRef, useCallback } from "react";

export interface ScrollRevealImageItem {
  id: string;
  title: string;
  category: string;
  image: string;
}

export type ClipRevealStyle = "cinema-inset" | "shutter-band" | "wide-curtain";

export interface ClipPathScrollRevealProps {
  items?: ScrollRevealImageItem[];
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  runwayHeight?: number;
  minRecedeScale?: number;
  cardRadius?: number;
  revealStyle?: ClipRevealStyle;
  useViewportScroll?: boolean;
  className?: string;
}

const DEFAULT_ITEMS: ScrollRevealImageItem[] = ${JSON.stringify(
  params.items.map((item, idx) => ({
    id: item.id,
    title: item.title,
    category: item.category,
    image: exportImageRef(item.image, `/images/reveal-${idx + 1}.jpg`),
  })),
  null,
  2
)};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

export const ClipPathScrollReveal = ({
  items = DEFAULT_ITEMS,
  bgColor = ${JSON.stringify(params.bgColor)},
  textColor = ${JSON.stringify(params.textColor)},
  accentColor = ${JSON.stringify(params.accentColor)},
  runwayHeight = ${params.runwayHeight},
  minRecedeScale = ${params.minRecedeScale},
  cardRadius = ${params.cardRadius},
  revealStyle = ${JSON.stringify(params.revealStyle)},
  useViewportScroll = true,
  className = "",
}: ClipPathScrollRevealProps) => {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const outerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const clipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dimRefs = useRef<(HTMLDivElement | null)[]>([]);
  const barFillRef = useRef<HTMLDivElement | null>(null);
  const [stageWidth, setStageWidth] = useState(1100);
  const [activeStep, setActiveStep] = useState(0);
  const activeStepRef = useRef(0);
  const targetRef = useRef(0);
  const smoothRef = useRef(0);

  const count = items.length;
  const startOffset = -0.34;
  const endOffset = Math.max(0, count - 1);

  const applyVisuals = useCallback((pVal: number) => {
    const p = clamp01(pVal);
    const vIdx = startOffset + p * (endOffset - startOffset);
    if (barFillRef.current) barFillRef.current.style.height = \`\${Math.max(4, p * 100).toFixed(2)}%\`;

    const nextStep = Math.max(0, Math.min(count - 1, Math.round(Math.max(0, vIdx))));
    if (nextStep !== activeStepRef.current) { activeStepRef.current = nextStep; setActiveStep(nextStep); }

    for (let idx = 0; idx < count; idx++) {
      const outer = outerRefs.current[idx];
      const clip = clipRefs.current[idx];
      const dim = dimRefs.current[idx];
      if (!outer || !clip || !dim) continue;
      const delta = vIdx - idx;
      if (delta < -0.95 || delta > 1.05) { outer.style.visibility = "hidden"; outer.style.opacity = "0"; continue; }
      let clipPath = \`inset(0% round \${cardRadius}px)\`, scale = 1, ty = 0, dimOp = 0, opacity = 1, zIndex = 20;
      if (delta <= 0) {
        const t = smoothstep(clamp01(1 + delta / 0.88));
        const top = revealStyle === "shutter-band" ? 43 * (1 - t) : revealStyle === "wide-curtain" ? 8 * (1 - t) : 36 * (1 - t);
        const side = revealStyle === "shutter-band" ? 6 * (1 - t) : revealStyle === "wide-curtain" ? 38 * (1 - t) : 24 * (1 - t);
        clipPath = \`inset(\${top.toFixed(3)}% \${side.toFixed(3)}% \${top.toFixed(3)}% \${side.toFixed(3)}% round \${cardRadius}px)\`;
        scale = 0.84 + 0.16 * t; ty = (1 - t) * 34; dimOp = 0.62 * (1 - t); opacity = clamp01(t * 1.45); zIndex = 20 + Math.round(t * 20);
      } else {
        const t = smoothstep(clamp01(delta / 0.92));
        scale = 1 - (1 - minRecedeScale) * t; ty = -34 * t; dimOp = 0.72 * t;
        opacity = 1 - smoothstep(clamp01((delta - 0.42) / 0.56)); zIndex = Math.max(2, 18 - Math.round(t * 14));
        const sc = 4 * t;
        clipPath = \`inset(\${sc.toFixed(3)}% \${sc.toFixed(3)}% \${sc.toFixed(3)}% \${sc.toFixed(3)}% round \${cardRadius}px)\`;
      }
      outer.style.visibility = opacity > 0.01 ? "visible" : "hidden";
      outer.style.opacity = opacity.toFixed(4);
      outer.style.zIndex = String(zIndex);
      outer.style.transform = \`translate3d(0px, \${ty.toFixed(3)}px, 0px) scale(\${scale.toFixed(5)})\`;
      clip.style.clipPath = clipPath;
      dim.style.opacity = dimOp.toFixed(4);
    }
  }, [cardRadius, count, endOffset, minRecedeScale, revealStyle, startOffset]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setStageWidth(el.getBoundingClientRect().width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const runwayEl = runwayRef.current;
    if (!runwayEl) return;
    const scrollRoot = !useViewportScroll ? scrollBoxRef.current : null;
    let rafId = 0;

    const readTarget = () => {
      const rootRect = scrollRoot ? scrollRoot.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
      const viewH = Math.max(240, rootRect.bottom - rootRect.top);
      const maxTravel = Math.max(1, runwayEl.offsetHeight - viewH);
      return clamp01((rootRect.top - runwayEl.getBoundingClientRect().top) / maxTravel);
    };

    const tick = () => {
      rafId = 0;
      const diff = targetRef.current - smoothRef.current;
      if (Math.abs(diff) < 0.00015) { smoothRef.current = targetRef.current; applyVisuals(targetRef.current); return; }
      smoothRef.current += diff * 0.12;
      applyVisuals(smoothRef.current);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => { targetRef.current = readTarget(); if (!rafId) rafId = requestAnimationFrame(tick); };
    targetRef.current = smoothRef.current = readTarget();
    applyVisuals(targetRef.current);

    const target: EventTarget = scrollRoot ?? window;
    target.addEventListener("scroll", onScroll, { passive: true });
    return () => { if (rafId) cancelAnimationFrame(rafId); target.removeEventListener("scroll", onScroll); };
  }, [applyVisuals, useViewportScroll, runwayHeight]);

  const isMobile = stageWidth < 680;

  return (
    <div ref={runwayRef} style={{ height: \`\${runwayHeight}px\`, backgroundColor: bgColor }} className={\`relative w-full \${className}\`}>
      <div ref={stageRef} style={{ backgroundColor: bgColor, color: textColor }} className="sticky top-0 h-screen w-full flex flex-col justify-center px-6 md:px-14 py-10 overflow-hidden">
        <div className="max-w-[820px] w-full mx-auto mb-5">
          <span style={{ color: accentColor }} className="text-[10px] font-mono uppercase tracking-[0.2em] block">{items[activeStep]?.category}</span>
          <h3 className="text-xl md:text-2xl font-bold mt-0.5">{items[activeStep]?.title}</h3>
        </div>

        <div className={\`relative max-w-[820px] w-full \${isMobile ? "h-[310px]" : "h-[410px]"} mx-auto\`}>
          {items.map((item, idx) => (
            <div key={item.id} ref={(el) => { outerRefs.current[idx] = el; }} style={{ backfaceVisibility: "hidden", willChange: "transform, opacity" }} className="absolute inset-0 shadow-2xl">
              <div ref={(el) => { clipRefs.current[idx] = el; }} style={{ willChange: "clip-path", backfaceVisibility: "hidden" }} className="relative w-full h-full overflow-hidden bg-black/35">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                <div ref={(el) => { dimRefs.current[idx] = el; }} className="pointer-events-none absolute inset-0 bg-black" />
              </div>
            </div>
          ))}
        </div>

        {!isMobile && (
          <div className="absolute right-6 top-1/2 -translate-y-1/2 w-[3px] h-28 rounded-full bg-white/15 overflow-hidden">
            <div ref={barFillRef} style={{ backgroundColor: accentColor, height: "4%" }} className="w-full rounded-full" />
          </div>
        )}
      </div>
    </div>
  );
};

export default ClipPathScrollReveal;`;

const propsData = [
  { name: "items", type: "ScrollRevealImageItem[]", default: "5 scenes", description: "Editorial photographs revealed sequentially along the sticky scroll runway" },
  { name: "bgColor", type: "string", default: '"#38190B"', description: "Warm deep espresso showcase background color" },
  { name: "textColor", type: "string", default: '"#F4F0EC"', description: "Ivory title ink color" },
  { name: "accentColor", type: "string", default: '"#FF9E00"', description: "Active category kicker & compact right-side vertical progress line color" },
  { name: "runwayHeight", type: "number", default: "2600", description: "Total vertical scroll runway height in pixels driving the 5-stage sequence" },
  { name: "minRecedeScale", type: "number", default: "0.7", description: "Minimum receding zoom scale reached after a completed frame yields to the next photo" },
  { name: "cardRadius", type: "number", default: "22", description: "Rounded mask radius inside CSS clip-path: inset(... round)" },
  { name: "revealStyle", type: '"cinema-inset" | "shutter-band" | "wide-curtain"', default: '"cinema-inset"', description: "Geometric clip-path unmasking profile for incoming photographs" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "Zero third-party dependencies — built with React hooks, ResizeObserver, and direct-DOM RAF transforms.",
  tailwind: "Works cleanly with Tailwind CSS v3.4+ and v4 utility classes.",
  fontsAndAliases: "Uses Plus Jakarta Sans typography; standalone TSX export.",
  frameworks: "Works inside contained scrollable previews and full-page sticky scroll runways.",
};

const OVERVIEW_FAQS = [
  {
    question: "How is laptop scroll jitter prevented during clip-path and zoom?",
    answer:
      "Transforms (translate3d + scale) live on an outer GPU layer while clip-path runs on an isolated inner node and brightness darkening uses a GPU black scrim overlay driven directly by requestAnimationFrame without per-frame React re-renders.",
  },
  {
    question: "Where does the compact progress indicator appear?",
    answer:
      "On desktop and laptop viewports it renders as a minimal vertical line tucked cleanly on the right edge with no numeric badges or percentages, and it automatically hides on mobile screens.",
  },
  {
    question: "Can users import their own photography into the sequence?",
    answer:
      "Yes. Open the Customize tab to upload local photos from your device or paste image URLs for every frame, and the copied Code tab updates automatically.",
  },
  {
    question: "Is Clip Path Scroll Reveal free?",
    answer:
      "No — Clip Path Scroll Reveal is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const ClipPathScrollRevealPage = () => {
  const [bgColor, setBgColor] = useState("#38190B");
  const [textColor, setTextColor] = useState("#F4F0EC");
  const [accentColor, setAccentColor] = useState("#FF9E00");
  const [runwayHeight, setRunwayHeight] = useState(2600);
  const [minRecedeScale, setMinRecedeScale] = useState(0.7);
  const [cardRadius, setCardRadius] = useState(22);
  const [revealStyle, setRevealStyle] = useState<ClipRevealStyle>("cinema-inset");
  const [items, setItems] = useState<ScrollRevealImageItem[]>(DEFAULT_CLIP_REVEAL_ITEMS);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Clip Path Scroll Reveal — Sticky Scroll Image Sequence | AnimateKit";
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
    setRunwayHeight(2600);
    setMinRecedeScale(0.7);
    setCardRadius(22);
    setRevealStyle("cinema-inset");
    setItems(DEFAULT_CLIP_REVEAL_ITEMS);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Interactive</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Clip Path Scroll Reveal</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Scroll-triggered image reveal set on warm #38190B espresso with jitter-free GPU clip-path transitions, a minimal right-side progress bar on desktop, and full custom image importing.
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
                <ClipPathScrollReveal
                  key={`${key}-mobile`}
                  items={items}
                  bgColor={bgColor}
                  textColor={textColor}
                  accentColor={accentColor}
                  runwayHeight={runwayHeight}
                  minRecedeScale={minRecedeScale}
                  cardRadius={cardRadius}
                  revealStyle={revealStyle}
                  forceMobile
                  className="rounded-none border-0"
                />
              </div>
            ) : (
              <ClipPathScrollReveal
                key={`${key}-desktop`}
                items={items}
                bgColor={bgColor}
                textColor={textColor}
                accentColor={accentColor}
                runwayHeight={runwayHeight}
                minRecedeScale={minRecedeScale}
                cardRadius={cardRadius}
                revealStyle={revealStyle}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateClipPathScrollRevealCode({
              bgColor,
              textColor,
              accentColor,
              runwayHeight,
              minRecedeScale,
              cardRadius,
              revealStyle,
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
          kicker="Sticky Scroll Mask"
          title="Clip Path Scroll Reveal — Sequential Scroll Unmasking Showcase"
          description="Rendered over #38190B deep espresso, Clip Path Scroll Reveal orchestrates isolated-layer clip-path masks, dark scrim depth transitions, and gentle recede zoom across a jitter-free sticky runway with a slim desktop-only side track."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Customize Clip Path Scroll Reveal</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Background</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Text Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={textColor} onChange={(e) => setTextColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Side Bar Accent</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Reveal Mask Shape</Label>
                <Select value={revealStyle} onValueChange={(v) => setRevealStyle(v as ClipRevealStyle)}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cinema-inset">Cinema Inset</SelectItem>
                    <SelectItem value="shutter-band">Shutter Band</SelectItem>
                    <SelectItem value="wide-curtain">Wide Curtain</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Runway Height <span className="text-primary ml-1 tabular-nums">{runwayHeight}px</span>
                </Label>
                <Slider value={[runwayHeight]} onValueChange={([v]) => setRunwayHeight(v)} min={1800} max={3800} step={100} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Recede Zoom Scale <span className="text-primary ml-1 tabular-nums">{minRecedeScale.toFixed(2)}x</span>
                </Label>
                <Slider value={[Math.round(minRecedeScale * 100)]} onValueChange={([v]) => setMinRecedeScale(v / 100)} min={52} max={88} step={2} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Card Corner Radius <span className="text-primary ml-1 tabular-nums">{cardRadius}px</span>
                </Label>
                <Slider value={[cardRadius]} onValueChange={([v]) => setCardRadius(v)} min={8} max={36} step={2} />
              </div>
            </div>

            <MediaSlotsEditor
              heading="Import Scene Images & Titles"
              items={items}
              defaultItems={DEFAULT_CLIP_REVEAL_ITEMS}
              showTitle
              showCategory
              onChange={setItems}
            />
          </div>
        </div>
      )}

      <div className="px-4 sm:px-6 md:px-8 pb-12">
        <PropsTable props={propsData} />
      </div>

      {isFullscreen && (
        <div role="dialog" aria-modal="true" aria-label="Clip Path Scroll Reveal full screen preview" className="fixed inset-0 z-50 bg-[#38190B] overflow-y-auto">
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="fixed top-4 right-4 z-[60] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg"
          >
            <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
          </button>

          {viewportMode === "mobile" ? (
            <div className="w-full max-w-[390px] mx-auto my-8 bg-[#38190B] rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden">
              <ClipPathScrollReveal
                key={`${key}-fs-mobile`}
                items={items}
                bgColor={bgColor}
                textColor={textColor}
                accentColor={accentColor}
                runwayHeight={runwayHeight}
                minRecedeScale={minRecedeScale}
                cardRadius={cardRadius}
                revealStyle={revealStyle}
                forceMobile
                className="rounded-none border-0"
              />
            </div>
          ) : (
            <ClipPathScrollReveal
              key={`${key}-fs-desktop`}
              items={items}
              bgColor={bgColor}
              textColor={textColor}
              accentColor={accentColor}
              runwayHeight={runwayHeight}
              minRecedeScale={minRecedeScale}
              cardRadius={cardRadius}
              revealStyle={revealStyle}
              useViewportScroll
            />
          )}
        </div>
      )}
    </div>
  );
};

export default ClipPathScrollRevealPage;
