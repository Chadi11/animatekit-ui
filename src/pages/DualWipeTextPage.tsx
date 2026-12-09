import { useState, useEffect } from "react";
import DualWipeText from "@/components/animations/DualWipeText";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw } from "lucide-react";

const generateDualWipeTextCode = (params: {
  text: string;
  subtitle: string;
  scrollDownText: string;
  leadColor: string;
  followColor: string;
  textColor: string;
  backdropColor: string;
  showDotGrid: boolean;
  fontSize: number;
  runwayHeight: number;
}) => `import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowDown } from "lucide-react";

export interface DualWipeTextProps {
  text?: string;
  subtitle?: string;
  scrollDownText?: string;
  leadColor?: string;
  followColor?: string;
  textColor?: string;
  backdropColor?: string;
  showDotGrid?: boolean;
  fontSize?: number;
  runwayHeight?: number;
  useViewportScroll?: boolean;
  className?: string;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOutCubic = (t: number) => {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

export const DualWipeText = ({
  text = ${JSON.stringify(params.text)},
  subtitle = ${JSON.stringify(params.subtitle)},
  scrollDownText = ${JSON.stringify(params.scrollDownText)},
  leadColor = ${JSON.stringify(params.leadColor)},
  followColor = ${JSON.stringify(params.followColor)},
  textColor = ${JSON.stringify(params.textColor)},
  backdropColor = ${JSON.stringify(params.backdropColor)},
  showDotGrid = ${params.showDotGrid},
  fontSize = ${params.fontSize},
  runwayHeight = ${params.runwayHeight},
  useViewportScroll = true,
  className = "",
}: DualWipeTextProps) => {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const leadPlaneRef = useRef<HTMLSpanElement>(null);
  const followPlaneRef = useRef<HTMLSpanElement>(null);
  const textLayerRef = useRef<HTMLSpanElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const [stageWidth, setStageWidth] = useState(1120);
  const [reducedMotion, setReducedMotion] = useState(false);
  const targetRef = useRef(0);
  const smoothRef = useRef(0);

  const applyProgress = useCallback((pRaw: number) => {
    const p = reducedMotion ? 1 : clamp01(pRaw);
    const leadT = easeInOutCubic((p - 0.04) / 0.78);
    const followT = easeInOutCubic((p - 0.16) / 0.78);
    const leadX = -104 + leadT * 208;
    const followX = -104 + followT * 208;
    if (leadPlaneRef.current) leadPlaneRef.current.style.transform = \`translate3d(\${leadX.toFixed(2)}%, 0, 0)\`;
    if (followPlaneRef.current) followPlaneRef.current.style.transform = \`translate3d(\${followX.toFixed(2)}%, 0, 0)\`;
    const uncoveredPct = p >= 0.96 || reducedMotion ? 100 : clamp01(followX / 100) * 100;
    const rightInset = Math.max(0, 100 - uncoveredPct);
    if (textLayerRef.current) {
      textLayerRef.current.style.clipPath = \`inset(0 \${rightInset.toFixed(2)}% 0 0)\`;
      textLayerRef.current.style.opacity = uncoveredPct > 0.2 ? "1" : "0";
    }
    if (subtitleRef.current) {
      const subReveal = easeInOutCubic((p - 0.72) / 0.22);
      subtitleRef.current.style.opacity = subReveal.toFixed(4);
      subtitleRef.current.style.transform = \`translate3d(0, \${((1 - subReveal) * 10).toFixed(2)}px, 0)\`;
    }
  }, [reducedMotion]);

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
      const runwayRect = rEl.getBoundingClientRect();
      return clamp01((rootRect.top - runwayRect.top) / Math.max(1, rEl.offsetHeight - viewHeight));
    };
    const tick = () => {
      rafId = 0;
      const target = targetRef.current;
      const cur = smoothRef.current;
      const diff = target - cur;
      if (reducedMotion || Math.abs(diff) < 0.00015) { smoothRef.current = target; applyProgress(target); return; }
      const next = cur + diff * 0.16;
      smoothRef.current = next;
      applyProgress(next);
      rafId = requestAnimationFrame(tick);
    };
    const onScroll = () => { targetRef.current = readTarget(); if (!rafId) rafId = requestAnimationFrame(tick); };
    const initial = readTarget();
    targetRef.current = initial;
    smoothRef.current = initial;
    applyProgress(initial);
    const targetEl: EventTarget = scrollRoot ?? window;
    targetEl.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => { if (rafId) cancelAnimationFrame(rafId); targetEl.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [applyProgress, reducedMotion, runwayHeight, useViewportScroll]);

  const isMobile = stageWidth < 680;
  const computedFontSize = isMobile ? Math.min(46, Math.round(fontSize * 0.56)) : Math.min(fontSize, Math.max(36, Math.round(stageWidth * 0.088)));
  const dotStyle = showDotGrid
    ? { backgroundColor: backdropColor, backgroundImage: "radial-gradient(circle, rgba(56, 25, 11, 0.14) 1px, transparent 1px)", backgroundSize: "18px 18px" }
    : { backgroundColor: backdropColor };

  const scrollLeadIn = (
    <div style={dotStyle} className={\`w-full \${useViewportScroll ? "h-[46vh]" : "h-[240px] sm:h-[260px]"} flex flex-col items-center justify-center gap-3 select-none border-b border-black/5\`}>
      <span style={{ color: textColor }} className="font-mono text-xs uppercase tracking-[0.22em] opacity-75">{scrollDownText}</span>
      <ArrowDown className="w-4 h-4 opacity-65 animate-bounce" style={{ color: textColor }} />
    </div>
  );

  const stage = (
    <div ref={stageRef} style={{ ...dotStyle, fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }} className={\`sticky top-0 w-full \${useViewportScroll ? "h-screen" : "h-[480px] sm:h-[520px]"} flex flex-col items-center justify-center overflow-hidden select-none px-5 sm:px-10\`}>
      <div className="max-w-4xl w-full flex flex-col items-center text-center">
        <div className="relative inline-block overflow-hidden px-3 sm:px-5 py-1.5 sm:py-2.5">
          <span ref={textLayerRef} style={{ fontSize: \`\${computedFontSize}px\`, color: textColor, opacity: 0, clipPath: "inset(0 100% 0 0)" }} className="relative z-[1] block font-extrabold tracking-[-0.04em] leading-[1.04] whitespace-nowrap will-change-[clip-path,opacity]">{text}</span>
          <span ref={leadPlaneRef} aria-hidden="true" style={{ backgroundColor: leadColor, transform: "translate3d(-104%, 0, 0)" }} className="pointer-events-none absolute inset-0 z-10 will-change-transform" />
          <span ref={followPlaneRef} aria-hidden="true" style={{ backgroundColor: followColor, transform: "translate3d(-104%, 0, 0)" }} className="pointer-events-none absolute inset-0 z-20 will-change-transform" />
        </div>
        <p ref={subtitleRef} style={{ color: textColor, opacity: 0 }} className="mt-4 text-xs sm:text-sm font-medium tracking-wide opacity-70 will-change-transform">{subtitle}</p>
      </div>
    </div>
  );

  if (useViewportScroll) {
    return (
      <div style={dotStyle} className={\`w-full \${className}\`}>
        {scrollLeadIn}
        <div ref={runwayRef} style={{ height: \`\${runwayHeight}px\` }} className="relative w-full">{stage}</div>
      </div>
    );
  }

  return (
    <div ref={scrollBoxRef} style={dotStyle} className={\`relative w-full h-[480px] sm:h-[520px] overflow-y-auto rounded-xl border border-black/10 \${className}\`}>
      {scrollLeadIn}
      <div ref={runwayRef} style={{ height: \`\${runwayHeight}px\` }} className="relative w-full">{stage}</div>
    </div>
  );
};

export default DualWipeText;`;

const propsData = [
  { name: "text", type: "string", default: '"Animate UI"', description: "Primary oversized display text revealed once both wipe planes clear past center" },
  { name: "subtitle", type: "string", default: '"Scroll-triggered..."', description: "Quiet editorial subtitle fading smoothly beneath the revealed headline" },
  { name: "scrollDownText", type: "string", default: '"Scroll down"', description: "Opening prompt label displayed inside the lead-in canvas" },
  { name: "leadColor", type: "string", default: '"#FF9E00"', description: "Leading smooth block sweep color sweeping ahead left-to-right" },
  { name: "followColor", type: "string", default: '"#38190B"', description: "Chasing smooth block sweep color unmasking crisp text along its trailing edge" },
  { name: "textColor", type: "string", default: '"#38190B"', description: "Typography color revealed directly onto the dot-grid canvas" },
  { name: "backdropColor", type: "string", default: '"#F4F0EC"', description: "Warm Linen canvas tone beneath the editorial 18px dot grid" },
  { name: "showDotGrid", type: "boolean", default: "true", description: "Renders the crisp subtle radial dot pattern matching Elastic Step List" },
  { name: "fontSize", type: "number", default: "84", description: "Desktop display text size in pixels (36 – 120)" },
  { name: "runwayHeight", type: "number", default: "1450", description: "Scrollable sticky runway height controlling wipe pacing (900 – 2400)" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "lucide-react for ArrowDown prompt icon; built purely with React hooks, ResizeObserver, and RAF scroll scrubbing.",
  tailwind: "Works directly with Tailwind CSS v3.4+ and v4 utility classes.",
  fontsAndAliases: "Uses Plus Jakarta Sans extra-bold tracking; zero workspace aliases inside the exported TSX snippet.",
  frameworks: "Built for React 18/19 + TypeScript with compositor transforms, clip-path synchronization, and prefers-reduced-motion support.",
};

const OVERVIEW_FAQS = [
  {
    question: "How is Dual Wipe Text motion tuned compared to Elastic Step List?",
    answer:
      "Dual Wipe Text removes elastic bounce overshoot completely, using crisp cubic-bezier smooth deceleration so Warm Amber and Deep Espresso glide straight across the title block and reveal typography seamlessly along the trailing edge.",
  },
  {
    question: "Does scrolling back up reverse the block sweep cleanly?",
    answer:
      "Yes. Progress is scrubbed continuously via requestAnimationFrame, so scrolling up reverses both colored blocks right-to-left over the title cleanly back to the Scroll down prompt.",
  },
  {
    question: "Can I change the headline copy, colors, and dot grid before copying?",
    answer:
      "Yes. Open Customize below to edit Title Text, Subtitle, Scroll Prompt, Wipe Colors, Canvas Color, Font Size, and Dot Grid visibility; the Code view updates in real time.",
  },
  {
    question: "Is Dual Wipe Text free?",
    answer:
      "No — Dual Wipe Text is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const DualWipeTextPage = () => {
  const [text, setText] = useState("Animate UI");
  const [subtitle, setSubtitle] = useState("Scroll-triggered dual block sweep");
  const [scrollDownText, setScrollDownText] = useState("Scroll down");
  const [leadColor, setLeadColor] = useState("#FF9E00");
  const [followColor, setFollowColor] = useState("#38190B");
  const [textColor, setTextColor] = useState("#38190B");
  const [backdropColor, setBackdropColor] = useState("#F4F0EC");
  const [showDotGrid, setShowDotGrid] = useState(true);
  const [fontSize, setFontSize] = useState(84);
  const [runwayHeight, setRunwayHeight] = useState(1450);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Dual Wipe Text — Two-Color Scroll Block Reveal | AnimateKit";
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
    setText("Animate UI");
    setSubtitle("Scroll-triggered dual block sweep");
    setScrollDownText("Scroll down");
    setLeadColor("#FF9E00");
    setFollowColor("#38190B");
    setTextColor("#38190B");
    setBackdropColor("#F4F0EC");
    setShowDotGrid(true);
    setFontSize(84);
    setRunwayHeight(1450);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Text Animations</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Dual Wipe Text</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Scroll-driven typographic reveal on a Warm Linen dot-grid stage where Warm Amber leads Deep Espresso in a smooth non-elastic horizontal wipe before clearing to uncover bold display text.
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
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#F4F0EC]">
                <DualWipeText
                  key={`${key}-mobile`}
                  text={text}
                  subtitle={subtitle}
                  scrollDownText={scrollDownText}
                  leadColor={leadColor}
                  followColor={followColor}
                  textColor={textColor}
                  backdropColor={backdropColor}
                  showDotGrid={showDotGrid}
                  fontSize={fontSize}
                  runwayHeight={runwayHeight}
                  forceMobile
                />
              </div>
            ) : (
              <DualWipeText
                key={`${key}-desktop`}
                text={text}
                subtitle={subtitle}
                scrollDownText={scrollDownText}
                leadColor={leadColor}
                followColor={followColor}
                textColor={textColor}
                backdropColor={backdropColor}
                showDotGrid={showDotGrid}
                fontSize={fontSize}
                runwayHeight={runwayHeight}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateDualWipeTextCode({
              text,
              subtitle,
              scrollDownText,
              leadColor,
              followColor,
              textColor,
              backdropColor,
              showDotGrid,
              fontSize,
              runwayHeight,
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
          kicker="Dual Block Sweep Reveal"
          title="Dual Wipe Text — Scroll-Scrubbed Two-Color Display Reveal"
          description="Built over a tactile Warm Linen dot-grid canvas with a crisp Scroll down cue, Dual Wipe Text sweeps Warm Amber and Deep Espresso planes cleanly across without elastic overshoot before parting off the right edge to reveal sharp oversized typography."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Customize Dual Wipe Text</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Display Text</Label>
                <Input value={text} onChange={(e) => setText(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Subtitle</Label>
                <Input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Scroll Prompt</Label>
                <Input value={scrollDownText} onChange={(e) => setScrollDownText(e.target.value)} className="h-8 text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Lead Block Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={leadColor} onChange={(e) => setLeadColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={leadColor} onChange={(e) => setLeadColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Follow Block Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={followColor} onChange={(e) => setFollowColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={followColor} onChange={(e) => setFollowColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Text Ink</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={textColor} onChange={(e) => setTextColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Canvas Background</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={backdropColor} onChange={(e) => setBackdropColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={backdropColor} onChange={(e) => setBackdropColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Desktop Font Size <span className="text-primary ml-1 tabular-nums">{fontSize}px</span>
                </Label>
                <Slider value={[fontSize]} onValueChange={([v]) => setFontSize(v)} min={36} max={120} step={2} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Scroll Runway <span className="text-primary ml-1 tabular-nums">{runwayHeight}px</span>
                </Label>
                <Slider value={[runwayHeight]} onValueChange={([v]) => setRunwayHeight(v)} min={900} max={2400} step={50} />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border px-3.5 py-2.5 bg-background/60">
                <Label className="text-xs text-muted-foreground">Editorial Dot Grid</Label>
                <Switch checked={showDotGrid} onCheckedChange={setShowDotGrid} />
              </div>
            </div>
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
          aria-label="Dual Wipe Text full screen preview"
          className={`fixed inset-0 z-50 bg-[#F4F0EC] overflow-y-auto ${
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
            <div className="w-full max-w-[390px] mx-auto bg-[#F4F0EC] rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden">
              <DualWipeText
                key={`${key}-fs-mobile`}
                text={text}
                subtitle={subtitle}
                scrollDownText={scrollDownText}
                leadColor={leadColor}
                followColor={followColor}
                textColor={textColor}
                backdropColor={backdropColor}
                showDotGrid={showDotGrid}
                fontSize={fontSize}
                runwayHeight={runwayHeight}
                forceMobile
              />
            </div>
          ) : (
            <DualWipeText
              key={`${key}-fs-desktop`}
              text={text}
              subtitle={subtitle}
              scrollDownText={scrollDownText}
              leadColor={leadColor}
              followColor={followColor}
              textColor={textColor}
              backdropColor={backdropColor}
              showDotGrid={showDotGrid}
              fontSize={fontSize}
              runwayHeight={runwayHeight}
              useViewportScroll
              className="rounded-none border-0"
            />
          )}
        </div>
      )}
    </div>
  );
};

export default DualWipeTextPage;
