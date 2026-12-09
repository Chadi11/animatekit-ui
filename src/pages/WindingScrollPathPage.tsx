import { useState, useEffect } from "react";
import WindingScrollPath, {
  DEFAULT_WINDING_STEPS,
  WindingStepItem,
} from "@/components/animations/WindingScrollPath";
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

const generateWindingScrollPathCode = (params: {
  headerTitle: string;
  headerDescription: string;
  ctaLabel: string;
  scrollDownText: string;
  scrollUpText: string;
  bgColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  titleColor: string;
  strokeWidth: number;
  runwayHeight: number;
  useViewportScroll: boolean;
  items: WindingStepItem[];
}) => `import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

export interface WindingStepItem {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
  image: string;
}

export interface WindingScrollPathProps {
  items?: WindingStepItem[];
  headerTitle?: string;
  headerDescription?: string;
  ctaLabel?: string;
  scrollDownText?: string;
  scrollUpText?: string;
  bgColor?: string;
  textColor?: string;
  mutedColor?: string;
  accentColor?: string;
  titleColor?: string;
  strokeWidth?: number;
  runwayHeight?: number;
  useViewportScroll?: boolean;
  className?: string;
}

const DEFAULT_STEPS: WindingStepItem[] = ${JSON.stringify(params.items, null, 2)};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => { const c = clamp01(t); return c * c * (3 - 2 * c); };

const buildDesktopPath = (w: number, h: number) => {
  const cx = w * 0.5, rx = w * 0.91, lx = w * 0.065;
  const y1Top = h * 0.245, y2Bot = h * 0.435, y3Bot = h * 0.605, y4Bot = h * 0.775, y5Exit = h * 0.945;
  const loop1X = w * 0.51, loop2X = w * 0.51, loopR = Math.min(34, Math.max(22, w * 0.025));
  return [
    \`M \${cx.toFixed(1)} 0\`,
    \`L \${cx.toFixed(1)} \${(h * 0.14).toFixed(1)}\`,
    \`C \${cx.toFixed(1)} \${y1Top.toFixed(1)}, \${(w * 0.62).toFixed(1)} \${y1Top.toFixed(1)}, \${(w * 0.85).toFixed(1)} \${y1Top.toFixed(1)}\`,
    \`C \${rx.toFixed(1)} \${y1Top.toFixed(1)}, \${rx.toFixed(1)} \${(y1Top + h * 0.045).toFixed(1)}, \${(w * 0.84).toFixed(1)} \${(y1Top + h * 0.045).toFixed(1)}\`,
    \`L \${(w * 0.14).toFixed(1)} \${(y1Top + h * 0.045).toFixed(1)}\`,
    \`C \${lx.toFixed(1)} \${(y1Top + h * 0.045).toFixed(1)}, \${lx.toFixed(1)} \${y2Bot.toFixed(1)}, \${(w * 0.15).toFixed(1)} \${y2Bot.toFixed(1)}\`,
    \`L \${(loop1X - loopR).toFixed(1)} \${y2Bot.toFixed(1)}\`,
    \`C \${(loop1X + loopR * 0.35).toFixed(1)} \${y2Bot.toFixed(1)}, \${(loop1X + loopR * 0.85).toFixed(1)} \${(y2Bot - loopR * 1.45).toFixed(1)}, \${loop1X.toFixed(1)} \${(y2Bot - loopR * 1.45).toFixed(1)}\`,
    \`C \${(loop1X - loopR * 0.85).toFixed(1)} \${(y2Bot - loopR * 1.45).toFixed(1)}, \${(loop1X - loopR * 0.35).toFixed(1)} \${y2Bot.toFixed(1)}, \${(loop1X + loopR).toFixed(1)} \${y2Bot.toFixed(1)}\`,
    \`L \${(w * 0.85).toFixed(1)} \${y2Bot.toFixed(1)}\`,
    \`C \${rx.toFixed(1)} \${y2Bot.toFixed(1)}, \${rx.toFixed(1)} \${y3Bot.toFixed(1)}, \${(w * 0.84).toFixed(1)} \${y3Bot.toFixed(1)}\`,
    \`L \${(w * 0.14).toFixed(1)} \${y3Bot.toFixed(1)}\`,
    \`C \${lx.toFixed(1)} \${y3Bot.toFixed(1)}, \${lx.toFixed(1)} \${y4Bot.toFixed(1)}, \${(w * 0.15).toFixed(1)} \${y4Bot.toFixed(1)}\`,
    \`L \${(loop2X - loopR).toFixed(1)} \${y4Bot.toFixed(1)}\`,
    \`C \${(loop2X + loopR * 0.35).toFixed(1)} \${y4Bot.toFixed(1)}, \${(loop2X + loopR * 0.85).toFixed(1)} \${(y4Bot - loopR * 1.45).toFixed(1)}, \${loop2X.toFixed(1)} \${(y4Bot - loopR * 1.45).toFixed(1)}\`,
    \`C \${(loop2X - loopR * 0.85).toFixed(1)} \${(y4Bot - loopR * 1.45).toFixed(1)}, \${(loop2X - loopR * 0.35).toFixed(1)} \${y4Bot.toFixed(1)}, \${(loop2X + loopR).toFixed(1)} \${y4Bot.toFixed(1)}\`,
    \`L \${(w * 0.85).toFixed(1)} \${y4Bot.toFixed(1)}\`,
    \`C \${rx.toFixed(1)} \${y4Bot.toFixed(1)}, \${rx.toFixed(1)} \${y5Exit.toFixed(1)}, \${(w * 0.82).toFixed(1)} \${y5Exit.toFixed(1)}\`,
    \`L 0 \${y5Exit.toFixed(1)}\`,
  ].join(" ");
};

const buildMobilePath = (w: number, h: number) => {
  const cx = w * 0.5, spineX = 24;
  return [
    \`M \${cx.toFixed(1)} 0\`,
    \`C \${cx.toFixed(1)} \${(h * 0.08).toFixed(1)}, \${spineX} \${(h * 0.11).toFixed(1)}, \${spineX} \${(h * 0.21).toFixed(1)}\`,
    \`L \${spineX} \${(h * 0.43).toFixed(1)}\`,
    \`C \${spineX} \${(h * 0.465).toFixed(1)}, \${spineX + 20} \${(h * 0.465).toFixed(1)}, \${spineX + 20} \${(h * 0.45).toFixed(1)}\`,
    \`C \${spineX + 20} \${(h * 0.435).toFixed(1)}, \${spineX} \${(h * 0.435).toFixed(1)}, \${spineX} \${(h * 0.48).toFixed(1)}\`,
    \`L \${spineX} \${(h * 0.90).toFixed(1)}\`,
    \`C \${spineX} \${(h * 0.96).toFixed(1)}, \${(w * 0.36).toFixed(1)} \${(h * 0.965).toFixed(1)}, \${w.toFixed(1)} \${(h * 0.965).toFixed(1)}\`,
  ].join(" ");
};

export const WindingScrollPath = ({
  items = DEFAULT_STEPS,
  headerTitle = ${JSON.stringify(params.headerTitle)},
  headerDescription = ${JSON.stringify(params.headerDescription)},
  ctaLabel = ${JSON.stringify(params.ctaLabel)},
  scrollDownText = ${JSON.stringify(params.scrollDownText)},
  scrollUpText = ${JSON.stringify(params.scrollUpText)},
  bgColor = ${JSON.stringify(params.bgColor)},
  textColor = ${JSON.stringify(params.textColor)},
  mutedColor = ${JSON.stringify(params.mutedColor)},
  accentColor = ${JSON.stringify(params.accentColor)},
  titleColor = ${JSON.stringify(params.titleColor)},
  strokeWidth = ${params.strokeWidth},
  runwayHeight = ${params.runwayHeight},
  useViewportScroll = ${params.useViewportScroll},
  className = "",
}: WindingScrollPathProps) => {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const badgeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stepCopyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [stageSize, setStageSize] = useState({ width: 1120, height: 640 });
  const [reducedMotion, setReducedMotion] = useState(false);
  const targetRef = useRef(0);
  const smoothRef = useRef(0);
  const pathLengthRef = useRef(1);
  const stepTriggersRef = useRef<number[]>([0.07, 0.29, 0.52, 0.71, 0.85]);

  const isMobile = stageSize.width < 680;
  const svgPathD = useMemo(() => (isMobile ? buildMobilePath(stageSize.width, stageSize.height) : buildDesktopPath(stageSize.width, stageSize.height)), [isMobile, stageSize]);
  const stepAnchors = useMemo(() => {
    const { width: w, height: h } = stageSize;
    if (isMobile) return [0.24, 0.39, 0.54, 0.69, 0.84].map((ny) => ({ x: 42, y: ny * h, probeX: 24, probeY: ny * h }));
    return [
      { x: w * 0.585, y: h * 0.065, probeX: w * 0.68, probeY: h * 0.245 },
      { x: w * 0.135, y: h * 0.312, probeX: w * 0.14, probeY: h * 0.37 },
      { x: w * 0.59, y: h * 0.455, probeX: w * 0.85, probeY: h * 0.52 },
      { x: w * 0.135, y: h * 0.625, probeX: w * 0.14, probeY: h * 0.7 },
      { x: w * 0.59, y: h * 0.795, probeX: w * 0.86, probeY: h * 0.86 },
    ];
  }, [isMobile, stageSize]);

  const applyScrollVisuals = useCallback((pRaw: number) => {
    const p = reducedMotion ? 1 : clamp01(pRaw);
    const totalLen = Math.max(1, pathLengthRef.current);
    if (pathRef.current) pathRef.current.style.strokeDashoffset = (totalLen * (1 - p)).toFixed(2);
    for (let i = 0; i < items.length; i++) {
      const reveal = smoothstep((p - (stepTriggersRef.current[i] ?? 0.85)) / 0.1);
      const b = badgeRefs.current[i], c = stepCopyRefs.current[i];
      if (b) { b.style.opacity = Math.min(1, reveal * 1.35).toFixed(4); b.style.transform = \`scale(\${(0.25 + 0.75 * reveal).toFixed(4)})\`; }
      if (c) { c.style.opacity = reveal.toFixed(4); c.style.transform = \`translate3d(0px, \${((1 - reveal) * 12).toFixed(2)}px, 0px)\`; }
    }
  }, [items.length, reducedMotion]);

  useEffect(() => {
    const pEl = pathRef.current;
    if (!pEl) return;
    const total = pEl.getTotalLength();
    if (!Number.isFinite(total) || total <= 0) return;
    pathLengthRef.current = total;
    pEl.style.strokeDasharray = total.toFixed(2);
    const points = Array.from({ length: 141 }, (_, k) => ({ frac: k / 140, pt: pEl.getPointAtLength((k / 140) * total) }));
    const next = stepAnchors.map((a, idx) => {
      let best = 0.08 + idx * 0.18, bestD = Infinity;
      const floor = idx === 0 ? 0.02 : Math.min(0.75, idx * 0.16);
      for (const s of points) { if (s.frac < floor) continue; const d = (s.pt.x - a.probeX) ** 2 + (s.pt.y - a.probeY) ** 2; if (d < bestD) { bestD = d; best = s.frac; } }
      return Math.max(0.02, Math.min(0.88, best - 0.035));
    });
    for (let i = 1; i < next.length; i++) if (next[i] <= next[i - 1] + 0.07) next[i] = Math.min(0.9, next[i - 1] + 0.09);
    stepTriggersRef.current = next;
    applyScrollVisuals(smoothRef.current);
  }, [applyScrollVisuals, stepAnchors, svgPathD]);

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
      const diff = targetRef.current - smoothRef.current;
      if (reducedMotion || Math.abs(diff) < 0.00015) { smoothRef.current = targetRef.current; applyScrollVisuals(targetRef.current); return; }
      smoothRef.current += diff * 0.14;
      applyScrollVisuals(smoothRef.current);
      rafId = requestAnimationFrame(tick);
    };
    const onScroll = () => { targetRef.current = readTarget(); if (!rafId) rafId = requestAnimationFrame(tick); };
    const init = readTarget();
    targetRef.current = init; smoothRef.current = init; applyScrollVisuals(init);
    const t: EventTarget = scrollRoot ?? window;
    t.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => { if (rafId) cancelAnimationFrame(rafId); t.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [applyScrollVisuals, reducedMotion, runwayHeight, useViewportScroll]);

  const scrollLeadIn = (
    <div style={{ backgroundColor: bgColor }} className={\`w-full \${useViewportScroll ? "h-[46vh]" : "h-[240px] sm:h-[260px]"} flex flex-col items-center justify-center gap-3 select-none border-b border-black/5\`}>
      <span style={{ color: mutedColor }} className="font-mono text-xs uppercase tracking-[0.22em]">{scrollDownText}</span>
      <ArrowDown className="w-4 h-4 opacity-60 animate-bounce" style={{ color: textColor }} />
    </div>
  );
  const scrollOutro = (
    <div style={{ backgroundColor: bgColor }} className={\`w-full \${useViewportScroll ? "h-[48vh]" : "h-[250px] sm:h-[280px]"} flex flex-col items-center justify-center gap-3 select-none border-t border-black/5\`}>
      <ArrowUp className="w-4 h-4 opacity-60 animate-bounce" style={{ color: textColor }} />
      <span style={{ color: mutedColor }} className="font-mono text-xs uppercase tracking-[0.22em]">{scrollUpText}</span>
    </div>
  );

  const stage = (
    <div ref={stageRef} style={{ backgroundColor: bgColor, color: textColor, fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }} className={\`sticky top-0 w-full \${useViewportScroll ? "h-screen" : "h-[640px]"} overflow-hidden select-none\`}>
      <svg width={stageSize.width} height={stageSize.height} viewBox={\`0 0 \${stageSize.width} \${stageSize.height}\`} className="pointer-events-none absolute inset-0 w-full h-full z-10" aria-hidden="true">
        <path d={svgPathD} fill="none" stroke={textColor} strokeOpacity={0.07} strokeWidth={Math.max(1.5, strokeWidth - 0.5)} strokeLinecap="round" />
        <path ref={pathRef} d={svgPathD} fill="none" stroke={accentColor} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className={\`relative z-20 \${isMobile ? "px-5 pt-4 max-w-[290px]" : "absolute left-[5.5%] top-[6%] max-w-[35%] pr-4"}\`}>
        <h2 className={\`\${isMobile ? "text-xl" : "text-2xl md:text-3xl lg:text-4xl"} font-bold tracking-[-0.025em] leading-[1.08]\`}>{headerTitle}</h2>
        <p style={{ color: mutedColor }} className={\`\${isMobile ? "text-[11px] mt-1.5" : "text-xs md:text-[13px] mt-2.5"} leading-relaxed\`}>{headerDescription}</p>
        <div style={{ color: accentColor }} className="inline-flex items-center gap-1.5 mt-2.5 text-[11px] font-mono font-semibold uppercase tracking-[0.16em]"><span>{ctaLabel}</span><ArrowDown className="w-3 h-3" /></div>
      </div>
      {items.slice(0, 5).map((item, idx) => {
        const a = stepAnchors[idx];
        if (!a) return null;
        return (
          <div key={item.id} style={{ left: \`\${Math.round(a.x)}px\`, top: \`\${Math.round(a.y)}px\`, maxWidth: isMobile ? "calc(100% - 58px)" : \`\${Math.round(stageSize.width * 0.34)}px\` }} className="absolute z-20 flex items-start gap-3">
            <div ref={(el) => { badgeRefs.current[idx] = el; }} style={{ backgroundColor: accentColor, opacity: 0 }} className={\`\${isMobile ? "w-6 h-6 text-[11px]" : "w-7 h-7 text-xs"} shrink-0 rounded-[2px] flex items-center justify-center text-white font-semibold tabular-nums shadow-sm will-change-transform\`}>{item.stepNumber}</div>
            <div ref={(el) => { stepCopyRefs.current[idx] = el; }} style={{ opacity: 0 }} className="min-w-0 will-change-transform">
              <h3 style={{ color: titleColor }} className={\`\${isMobile ? "text-[13px]" : "text-[15px] md:text-base"} font-bold tracking-tight leading-snug\`}>{item.title}</h3>
              <p style={{ color: mutedColor }} className={\`\${isMobile ? "text-[11px] leading-snug line-clamp-2" : "text-xs leading-relaxed mt-0.5 line-clamp-2"}\`}>{item.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );

  if (useViewportScroll) {
    return (
      <div style={{ backgroundColor: bgColor }} className={\`w-full \${className}\`}>
        {scrollLeadIn}
        <div ref={runwayRef} style={{ height: \`\${runwayHeight}px\`, backgroundColor: bgColor }} className="relative w-full">{stage}</div>
        {scrollOutro}
      </div>
    );
  }
  return (
    <div ref={scrollBoxRef} style={{ backgroundColor: bgColor }} className={\`relative w-full h-[640px] overflow-y-auto \${className}\`}>
      {scrollLeadIn}
      <div ref={runwayRef} style={{ height: \`\${runwayHeight}px\`, backgroundColor: bgColor }} className="relative w-full">{stage}</div>
      {scrollOutro}
    </div>
  );
};

export default WindingScrollPath;`;

const propsData = [
  { name: "items", type: "WindingStepItem[]", default: "5 steps", description: "Five zigzag step milestones with numbered badge, unified accent title, and description" },
  { name: "headerTitle", type: "string", default: '"How Every Project Flows"', description: "Editorial title placed beside the entering top-center SVG line" },
  { name: "headerDescription", type: "string", default: "Intro paragraph", description: "Supporting lead paragraph positioned beneath the section title" },
  { name: "ctaLabel", type: "string", default: '"See steps"', description: "Small action cue below the description pointing into the path" },
  { name: "scrollDownText", type: "string", default: '"Scroll down"', description: "First section cue above the pinned winding SVG runway" },
  { name: "scrollUpText", type: "string", default: '"Scroll up"', description: "Third section cue below the runway prompting reverse scroll playback" },
  { name: "bgColor", type: "string", default: '"#F4F4F2"', description: "Warm off-white editorial surface color" },
  { name: "textColor", type: "string", default: '"#121213"', description: "Dark ink color for the main header title and guide arrows" },
  { name: "accentColor", type: "string", default: '"#FF5A00"', description: "Vibrant orange SVG winding path and scaling [1]–[5] square badges" },
  { name: "titleColor", type: "string", default: '"#FF5A00"', description: "Shared accent ink color applied uniformly across all five step titles" },
  { name: "strokeWidth", type: "number", default: "2.5", description: "SVG stroke width in pixels for the winding scroll line (1.5 – 5)" },
  { name: "runwayHeight", type: "number", default: "3200", description: "Scroll runway distance controlling forward and reverse stroke draw speed" },
  { name: "useViewportScroll", type: "boolean", default: "false", description: "Binds animation directly to full page window scroll in standalone apps" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "lucide-react for ArrowDown / ArrowUp section prompts; pure SVG stroke-dashoffset + RAF smoothing.",
  tailwind: "Built cleanly with Tailwind CSS utilities and responsive ResizeObserver path geometry.",
  fontsAndAliases: "Warm #F4F4F2 studio surface paired with high-contrast #121213 ink and #FF5A00 orange accent.",
  frameworks: "Supports both container-scoped preview scroll and viewport window scroll out of the box.",
};

const OVERVIEW_FAQS = [
  {
    question: "How does the SVG path enter and exit the section edges?",
    answer:
      "After passing the 'Scroll down' section, the orange SVG path enters straight downward from the top-center border edge alongside your title, description, and 'See steps' label. After winding past Step 5, it sweeps smoothly across and straight off the opposite outer border before entering the closing 'Scroll up' section.",
  },
  {
    question: "Why does every numbered badge stay off the line with synchronized step timing?",
    answer:
      "At mount and resize, Winding Scroll Path samples path points along the live SVG curve via getPointAtLength() so each [1]–[5] orange square badge sits beside the curve—never blocking the stroke—and scales up smoothly at the exact instant the drawn tip arrives, reversing seamlessly when scrolling up.",
  },
  {
    question: "Can I edit the five steps, header copy, and colors?",
    answer:
      "Yes. Open Customize below to edit the section header, description, intro/outro prompts, and every title and description across all 5 steps—then copy the synced TSX code directly.",
  },
  {
    question: "Is Winding Scroll Path free?",
    answer:
      "No — Winding Scroll Path is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const WindingScrollPathPage = () => {
  const [headerTitle, setHeaderTitle] = useState("How Every Project Flows");
  const [headerDescription, setHeaderDescription] = useState(
    "Follow a five-step creative rhythm built for visual clarity, kinetic balance, and effortless launches."
  );
  const [ctaLabel, setCtaLabel] = useState("See steps");
  const [scrollDownText, setScrollDownText] = useState("Scroll down");
  const [scrollUpText, setScrollUpText] = useState("Scroll up");
  const [bgColor, setBgColor] = useState("#F4F4F2");
  const [textColor, setTextColor] = useState("#121213");
  const [mutedColor, setMutedColor] = useState("#66666D");
  const [accentColor, setAccentColor] = useState("#FF5A00");
  const [titleColor, setTitleColor] = useState("#FF5A00");
  const [strokeWidth, setStrokeWidth] = useState(2.5);
  const [runwayHeight, setRunwayHeight] = useState(3200);
  const [useViewportScroll, setUseViewportScroll] = useState(true);
  const [items, setItems] = useState<WindingStepItem[]>(DEFAULT_WINDING_STEPS);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Winding Scroll Path — 5-Step Zigzag SVG Loop Section | AnimateKit";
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
    setHeaderTitle("How Every Project Flows");
    setHeaderDescription(
      "Follow a five-step creative rhythm built for visual clarity, kinetic balance, and effortless launches."
    );
    setCtaLabel("See steps");
    setScrollDownText("Scroll down");
    setScrollUpText("Scroll up");
    setBgColor("#F4F4F2");
    setTextColor("#121213");
    setMutedColor("#66666D");
    setAccentColor("#FF5A00");
    setTitleColor("#FF5A00");
    setStrokeWidth(2.5);
    setRunwayHeight(3200);
    setUseViewportScroll(true);
    setItems(DEFAULT_WINDING_STEPS);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Sections</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Winding Scroll Path</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Starts with a Scroll down cue before a continuous #FF5A00 orange SVG line enters from top-center edge, winds through 5 zigzag loop-turn steps alongside scaling badges, exits clean through the side edge, and reverses smoothly past Scroll up.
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
                <WindingScrollPath
                  key={`${key}-mobile`}
                  items={items}
                  headerTitle={headerTitle}
                  headerDescription={headerDescription}
                  ctaLabel={ctaLabel}
                  scrollDownText={scrollDownText}
                  scrollUpText={scrollUpText}
                  bgColor={bgColor}
                  textColor={textColor}
                  mutedColor={mutedColor}
                  accentColor={accentColor}
                  titleColor={titleColor}
                  strokeWidth={strokeWidth}
                  runwayHeight={runwayHeight}
                  useViewportScroll={false}
                  forceMobile
                />
              </div>
            ) : (
              <WindingScrollPath
                key={`${key}-desktop`}
                items={items}
                headerTitle={headerTitle}
                headerDescription={headerDescription}
                ctaLabel={ctaLabel}
                scrollDownText={scrollDownText}
                scrollUpText={scrollUpText}
                bgColor={bgColor}
                textColor={textColor}
                mutedColor={mutedColor}
                accentColor={accentColor}
                titleColor={titleColor}
                strokeWidth={strokeWidth}
                runwayHeight={runwayHeight}
                useViewportScroll={false}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateWindingScrollPathCode({
              headerTitle,
              headerDescription,
              ctaLabel,
              scrollDownText,
              scrollUpText,
              bgColor,
              textColor,
              mutedColor,
              accentColor,
              titleColor,
              strokeWidth,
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
          kicker="5-Step Winding SVG Section"
          title="Winding Scroll Path — React & Tailwind CSS Continuous SVG Scroll Sequence"
          description="Warm off-white editorial section framing a smooth orange SVG path with cursive loop-back turns, alternating zigzag step reveals, and bidirectional scroll playback."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Customize Winding Scroll Path</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Header Title</Label>
                <Input value={headerTitle} onChange={(e) => setHeaderTitle(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Header Description</Label>
                <Input value={headerDescription} onChange={(e) => setHeaderDescription(e.target.value)} className="h-8 text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Action Prompt Text</Label>
                <Input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Top Section Label</Label>
                <Input value={scrollDownText} onChange={(e) => setScrollDownText(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Bottom Section Label</Label>
                <Input value={scrollUpText} onChange={(e) => setScrollUpText(e.target.value)} className="h-8 text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Section Background</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Header Ink</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={textColor} onChange={(e) => setTextColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Line &amp; Badge Accent</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Step Titles Ink</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={titleColor} onChange={(e) => setTitleColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={titleColor} onChange={(e) => setTitleColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  SVG Path Width <span className="text-primary ml-1 tabular-nums">{strokeWidth}px</span>
                </Label>
                <Slider value={[strokeWidth]} onValueChange={([v]) => setStrokeWidth(v)} min={1.5} max={5} step={0.5} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Scroll Runway <span className="text-primary ml-1 tabular-nums">{runwayHeight}px</span>
                </Label>
                <Slider value={[runwayHeight]} onValueChange={([v]) => setRunwayHeight(v)} min={2200} max={4400} step={100} />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border">
              <Label className="text-xs text-muted-foreground">Bind exported code to full page window scroll</Label>
              <Switch checked={useViewportScroll} onCheckedChange={setUseViewportScroll} />
            </div>

            <MediaSlotsEditor
              heading="Edit Five Winding Steps — Titles & Descriptions"
              items={items}
              defaultItems={DEFAULT_WINDING_STEPS}
              showImage={false}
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
          aria-label="Winding Scroll Path full screen preview"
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
              <WindingScrollPath
                key={`${key}-fs-mobile`}
                items={items}
                headerTitle={headerTitle}
                headerDescription={headerDescription}
                ctaLabel={ctaLabel}
                scrollDownText={scrollDownText}
                scrollUpText={scrollUpText}
                bgColor={bgColor}
                textColor={textColor}
                mutedColor={mutedColor}
                accentColor={accentColor}
                titleColor={titleColor}
                strokeWidth={strokeWidth}
                runwayHeight={runwayHeight}
                useViewportScroll={false}
                forceMobile
              />
            </div>
          ) : (
            <div className="w-full min-h-screen">
              <WindingScrollPath
                key={`${key}-fs-desktop`}
                items={items}
                headerTitle={headerTitle}
                headerDescription={headerDescription}
                ctaLabel={ctaLabel}
                scrollDownText={scrollDownText}
                scrollUpText={scrollUpText}
                bgColor={bgColor}
                textColor={textColor}
                mutedColor={mutedColor}
                accentColor={accentColor}
                titleColor={titleColor}
                strokeWidth={strokeWidth}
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

export default WindingScrollPathPage;
