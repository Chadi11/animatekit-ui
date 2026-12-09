import { useState, useEffect } from "react";
import StackedClipReveal, {
  DEFAULT_STACKED_CLIP_ITEMS,
  StackedClipImageItem,
} from "@/components/animations/StackedClipReveal";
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

const generateStackedClipRevealCode = (params: {
  bgColor: string;
  recedeScale: number;
  cardRadius: number;
  runwayHeight: number;
  items: StackedClipImageItem[];
}) => `import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

export interface StackedClipImageItem {
  id: string;
  title: string;
  image: string;
}

export interface StackedClipRevealProps {
  items?: StackedClipImageItem[];
  bgColor?: string;
  recedeScale?: number;
  cardRadius?: number;
  runwayHeight?: number;
  swipeDownText?: string;
  swipeUpText?: string;
  useViewportScroll?: boolean;
  className?: string;
}

const DEFAULT_ITEMS: StackedClipImageItem[] = ${JSON.stringify(
  params.items.map((item, idx) => ({
    id: item.id,
    title: item.title,
    image: exportImageRef(item.image, `/images/stacked-${idx + 1}.jpg`),
  })),
  null,
  2
)};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

export const StackedClipReveal = ({
  items = DEFAULT_ITEMS,
  bgColor = ${JSON.stringify(params.bgColor)},
  recedeScale = ${params.recedeScale},
  cardRadius = ${params.cardRadius},
  runwayHeight = ${params.runwayHeight},
  swipeDownText = "Swipe down",
  swipeUpText = "Swipe up",
  useViewportScroll = true,
  className = "",
}: StackedClipRevealProps) => {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const outerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const clipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dimRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [stageWidth, setStageWidth] = useState(1100);
  const targetRef = useRef(0);
  const smoothRef = useRef(0);

  const count = items.length;
  const startOffset = -0.96;
  const endOffset = Math.max(0, count - 1);

  const applyVisuals = useCallback((pVal: number) => {
    const vIdx = startOffset + clamp01(pVal) * (endOffset - startOffset);
    for (let idx = 0; idx < count; idx++) {
      const outer = outerRefs.current[idx];
      const clip = clipRefs.current[idx];
      const dim = dimRefs.current[idx];
      if (!outer || !clip || !dim) continue;
      const delta = vIdx - idx;
      if (delta <= -0.96 || delta > 1.05) { outer.style.visibility = "hidden"; outer.style.opacity = "0"; continue; }
      let clipPath = \`inset(0% 0% 0% 0% round \${cardRadius}px)\`, scale = 1, ty = 0, dimOp = 0, opacity = 1, zIndex = 25;
      if (delta <= 0) {
        const t = smoothstep(clamp01((delta + 0.96) / 0.96));
        clipPath = \`inset(\${((1 - t) * 100).toFixed(3)}% 0% 0% 0% round \${cardRadius}px)\`;
        scale = 0.96 + 0.04 * t; ty = (1 - t) * 44; opacity = t > 0.01 ? 1 : 0; zIndex = 25;
      } else {
        const t = smoothstep(clamp01(delta / 0.92));
        scale = 1 - (1 - recedeScale) * t; ty = -46 * t; dimOp = 0.2 * t;
        opacity = 1 - smoothstep(clamp01((delta - 0.65) / 0.36)); zIndex = Math.max(4, 18 - Math.round(t * 10));
      }
      outer.style.visibility = opacity > 0.01 ? "visible" : "hidden";
      outer.style.opacity = opacity.toFixed(4);
      outer.style.zIndex = String(zIndex);
      outer.style.transform = \`translate3d(0px, \${ty.toFixed(3)}px, 0px) scale(\${scale.toFixed(5)})\`;
      clip.style.clipPath = clipPath;
      dim.style.opacity = dimOp.toFixed(4);
    }
  }, [cardRadius, count, endOffset, recedeScale, startOffset]);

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

  const framePx = stageWidth < 680 ? Math.min(300, Math.round(stageWidth * 0.82)) : 430;

  return (
    <div style={{ backgroundColor: bgColor }} className={\`w-full \${className}\`}>
      <div className="h-[72vh] flex flex-col items-center justify-center gap-3 select-none">
        <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#38190B]/70">{swipeDownText}</span>
        <ArrowDown className="w-4 h-4 text-[#38190B]/55 animate-bounce" />
      </div>

      <div ref={runwayRef} style={{ height: \`\${runwayHeight}px\`, backgroundColor: bgColor }} className="relative w-full">
        <div ref={stageRef} style={{ backgroundColor: bgColor }} className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden select-none">
          <div style={{ width: \`\${framePx}px\`, height: \`\${framePx}px\` }} className="relative">
            {items.map((item, idx) => (
              <div key={item.id} ref={(el) => { outerRefs.current[idx] = el; }} style={{ backfaceVisibility: "hidden", transformOrigin: "center top", willChange: "transform, opacity" }} className="absolute inset-0">
                <div ref={(el) => { clipRefs.current[idx] = el; }} style={{ willChange: "clip-path", backfaceVisibility: "hidden" }} className="relative w-full h-full">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                  <div ref={(el) => { dimRefs.current[idx] = el; }} className="pointer-events-none absolute inset-0 bg-black" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="h-[72vh] flex flex-col items-center justify-center gap-3 select-none">
        <ArrowUp className="w-4 h-4 text-[#38190B]/55" />
        <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#38190B]/70">{swipeUpText}</span>
      </div>
    </div>
  );
};

export default StackedClipReveal;`;

const propsData = [
  { name: "items", type: "StackedClipImageItem[]", default: "5 photos", description: "Sequential editorial frames emerging smoothly in center while previous images recede behind" },
  { name: "bgColor", type: "string", default: '"#F4F0EC"', description: "Warm linen architectural backdrop with zero card container border" },
  { name: "recedeScale", type: "number", default: "0.8", description: "Depth scale applied smoothly as a revealed frame yields to the next photo" },
  { name: "cardRadius", type: "number", default: "32", description: "Frame corner rounding inside clip-path unmasking (default 32px)" },
  { name: "runwayHeight", type: "number", default: "2500", description: "Total scroll runway distance in pixels driving bidirectional reveal transitions" },
  { name: "swipeDownText", type: "string", default: '"Swipe down"', description: "Lead-in bookend label displayed prior to the reveal runway" },
  { name: "swipeUpText", type: "string", default: '"Swipe up"', description: "Exit bookend label displayed after all images have revealed" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "lucide-react for Swipe Down/Up arrows; direct-DOM RAF clip-path unmasking.",
  tailwind: "Works cleanly with Tailwind CSS v3.4+ and v4 utility classes.",
  fontsAndAliases: "Minimal monospace bookends with pure borderless media reveals; standalone TSX export.",
  frameworks: "Supports both contained scrollable preview containers and full-viewport sticky runways.",
};

const OVERVIEW_FAQS = [
  {
    question: "Why doesn't any card outline or white box appear while images unclip?",
    answer:
      "Outer shadow boxes and opaque wrapper backgrounds were removed completely, so only the clipped photograph renders pixels directly onto the #F4F0EC section backdrop with 32px corners.",
  },
  {
    question: "How does the Swipe Down and Swipe Up flow work?",
    answer:
      "Visitors open on the minimal Swipe Down bookend, scroll into a completely empty #F4F0EC reveal canvas where Image 1 gradually blooms into center, cycle through the reversible depth stack, and finish cleanly at the Swipe Up section.",
  },
  {
    question: "Can I upload my own photography or paste image URLs?",
    answer:
      "Yes. Open the Customize tab to upload photos from your device or paste image links per frame; pasted URLs update directly in the copied Code tab.",
  },
  {
    question: "Is Stacked Clip Reveal free?",
    answer:
      "No — Stacked Clip Reveal is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const StackedClipRevealPage = () => {
  const [bgColor, setBgColor] = useState("#F4F0EC");
  const [recedeScale, setRecedeScale] = useState(0.8);
  const [cardRadius, setCardRadius] = useState(32);
  const [runwayHeight, setRunwayHeight] = useState(2500);
  const [items, setItems] = useState<StackedClipImageItem[]>(DEFAULT_STACKED_CLIP_ITEMS);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Stacked Clip Reveal — Minimal #F4F0EC Depth Scroll Gallery | AnimateKit";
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
    setBgColor("#F4F0EC");
    setRecedeScale(0.8);
    setCardRadius(32);
    setRunwayHeight(2500);
    setItems(DEFAULT_STACKED_CLIP_ITEMS);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Interactive</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Stacked Clip Reveal</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Swipe Down bookend opening onto a pure #F4F0EC canvas where 32px-rounded editorial photos emerge smoothly in the center with zero outer container borders, cycle into depth, and conclude at Swipe Up.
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
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#F4F0EC]">
                <StackedClipReveal
                  key={`${key}-mobile`}
                  items={items}
                  bgColor={bgColor}
                  recedeScale={recedeScale}
                  cardRadius={cardRadius}
                  runwayHeight={runwayHeight}
                  forceMobile
                  className="rounded-none border-0"
                />
              </div>
            ) : (
              <StackedClipReveal
                key={`${key}-desktop`}
                items={items}
                bgColor={bgColor}
                recedeScale={recedeScale}
                cardRadius={cardRadius}
                runwayHeight={runwayHeight}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateStackedClipRevealCode({
              bgColor,
              recedeScale,
              cardRadius,
              runwayHeight,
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
          kicker="Minimal Editorial Stack"
          title="Stacked Clip Reveal — Reversible Depth & Clip-Path Gallery"
          description="Set on pure #F4F0EC warm linen with Swipe Down / Swipe Up bookends and zero waiting container shadows, Stacked Clip Reveal gradually wipes incoming 32px-rounded frames upward from the bottom edge while receding finished photographs smoothly behind them."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Customize Stacked Clip Reveal</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Stage Background</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Back Recede Scale <span className="text-primary ml-1 tabular-nums">{recedeScale.toFixed(2)}x</span>
                </Label>
                <Slider value={[Math.round(recedeScale * 100)]} onValueChange={([v]) => setRecedeScale(v / 100)} min={64} max={92} step={2} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Corner Radius <span className="text-primary ml-1 tabular-nums">{cardRadius}px</span>
                </Label>
                <Slider value={[cardRadius]} onValueChange={([v]) => setCardRadius(v)} min={0} max={40} step={2} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Runway Height <span className="text-primary ml-1 tabular-nums">{runwayHeight}px</span>
                </Label>
                <Slider value={[runwayHeight]} onValueChange={([v]) => setRunwayHeight(v)} min={1600} max={3800} step={100} />
              </div>
            </div>

            <MediaSlotsEditor
              heading="Import Stacked Gallery Images"
              items={items}
              defaultItems={DEFAULT_STACKED_CLIP_ITEMS}
              showTitle
              onChange={setItems}
            />
          </div>
        </div>
      )}

      <div className="px-4 sm:px-6 md:px-8 pb-12">
        <PropsTable props={propsData} />
      </div>

      {isFullscreen && (
        <div role="dialog" aria-modal="true" aria-label="Stacked Clip Reveal full screen preview" className="fixed inset-0 z-50 bg-[#F4F0EC] overflow-y-auto">
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="fixed top-4 right-4 z-[60] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg"
          >
            <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
          </button>

          {viewportMode === "mobile" ? (
            <div className="w-full max-w-[390px] mx-auto my-8 bg-[#F4F0EC] rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden">
              <StackedClipReveal
                key={`${key}-fs-mobile`}
                items={items}
                bgColor={bgColor}
                recedeScale={recedeScale}
                cardRadius={cardRadius}
                runwayHeight={runwayHeight}
                forceMobile
                className="rounded-none border-0"
              />
            </div>
          ) : (
            <StackedClipReveal
              key={`${key}-fs-desktop`}
              items={items}
              bgColor={bgColor}
              recedeScale={recedeScale}
              cardRadius={cardRadius}
              runwayHeight={runwayHeight}
              useViewportScroll
            />
          )}
        </div>
      )}
    </div>
  );
};

export default StackedClipRevealPage;
