import { useState, useEffect } from "react";
import CurveTraceSteps, {
  DEFAULT_CURVE_TRACE_STEPS,
  CurveTraceStepItem,
} from "@/components/animations/CurveTraceSteps";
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

const generateCurveTraceStepsCode = (params: {
  kickerText: string;
  headerTitle: string;
  headerDescription: string;
  ctaLabel: string;
  scrollDownText: string;
  bgColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  secondaryAccentColor: string;
  trackColor: string;
  strokeWidth: number;
  runwayHeight: number;
  items: CurveTraceStepItem[];
}) => `import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";

export interface CurveTraceStepItem {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
  image: string;
}

export interface CurveTraceStepsProps {
  items?: CurveTraceStepItem[];
  kickerText?: string;
  headerTitle?: string;
  headerDescription?: string;
  ctaLabel?: string;
  scrollDownText?: string;
  bgColor?: string;
  textColor?: string;
  mutedColor?: string;
  accentColor?: string;
  secondaryAccentColor?: string;
  trackColor?: string;
  strokeWidth?: number;
  runwayHeight?: number;
  useViewportScroll?: boolean;
  className?: string;
}

const DEFAULT_ITEMS: CurveTraceStepItem[] = ${JSON.stringify(params.items, null, 2)};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => { const c = clamp01(t); return c * c * (3 - 2 * c); };
const popEase = (t: number) => {
  const c = clamp01(t);
  const c1 = 1.35;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
};

const StepIcon = ({ index, stroke }: { index: number; stroke: string }) => {
  if (index === 0) return (<svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M9 18h6" /><path d="M10 22h4" /><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2h6c0-.8.4-1.5 1-2A7 7 0 0 0 12 2Z" /></svg>);
  if (index === 1) return (<svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><path d="M14 17.5h7" /><path d="M17.5 14v7" /></svg>);
  if (index === 2) return (<svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M4 17c3.5-8 6-8 8 0s4.5 8 8 0" /><circle cx="12" cy="7" r="2.2" /></svg>);
  return (<svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M5 12h14" /><path d="m13 5 7 7-7 7" /></svg>);
};

const buildSmoothDesktopPath = (w: number, h: number) => {
  const topStartX = w * 0.51; const rightCrestX = w * 0.67; const leftBendX = w * 0.45; const exitX = w * 0.56;
  const y1 = h * 0.19; const y2 = h * 0.43; const y3 = h * 0.66; const y4 = h * 0.87;
  const d = [
    \`M \${topStartX.toFixed(1)} 0\`,
    \`C \${(w * 0.56).toFixed(1)} \${(h * 0.08).toFixed(1)}, \${rightCrestX.toFixed(1)} \${(h * 0.10).toFixed(1)}, \${rightCrestX.toFixed(1)} \${y1.toFixed(1)}\`,
    \`C \${rightCrestX.toFixed(1)} \${(h * 0.30).toFixed(1)}, \${leftBendX.toFixed(1)} \${(h * 0.32).toFixed(1)}, \${leftBendX.toFixed(1)} \${y2.toFixed(1)}\`,
    \`C \${leftBendX.toFixed(1)} \${(h * 0.54).toFixed(1)}, \${rightCrestX.toFixed(1)} \${(h * 0.55).toFixed(1)}, \${rightCrestX.toFixed(1)} \${y3.toFixed(1)}\`,
    \`C \${rightCrestX.toFixed(1)} \${(h * 0.76).toFixed(1)}, \${leftBendX.toFixed(1)} \${(h * 0.77).toFixed(1)}, \${leftBendX.toFixed(1)} \${y4.toFixed(1)}\`,
    \`C \${leftBendX.toFixed(1)} \${(h * 0.94).toFixed(1)}, \${(w * 0.52).toFixed(1)} \${(h * 0.97).toFixed(1)}, \${exitX.toFixed(1)} \${h.toFixed(1)}\`,
  ].join(" ");
  return { d, nodes: [{ x: rightCrestX, y: y1 }, { x: leftBendX, y: y2 }, { x: rightCrestX, y: y3 }, { x: leftBendX, y: y4 }] };
};

const buildSmoothMobilePath = (_w: number, h: number) => {
  const xA = 44; const xB = 30;
  const y0 = h * 0.31; const y1 = h * 0.41; const y2 = h * 0.57; const y3 = h * 0.73; const y4 = h * 0.89;
  const d = [
    \`M 96 \${y0.toFixed(1)}\`,
    \`C 64 \${y0.toFixed(1)}, \${xA} \${(y0 + h * 0.04).toFixed(1)}, \${xA} \${y1.toFixed(1)}\`,
    \`C \${xA} \${(y1 + h * 0.08).toFixed(1)}, \${xB} \${(y2 - h * 0.08).toFixed(1)}, \${xB} \${y2.toFixed(1)}\`,
    \`C \${xB} \${(y2 + h * 0.08).toFixed(1)}, \${xA} \${(y3 - h * 0.08).toFixed(1)}, \${xA} \${y3.toFixed(1)}\`,
    \`C \${xA} \${(y3 + h * 0.08).toFixed(1)}, \${xB} \${(y4 - h * 0.08).toFixed(1)}, \${xB} \${y4.toFixed(1)}\`,
    \`C \${xB} \${(h * 0.95).toFixed(1)}, 42 \${h.toFixed(1)}, 52 \${h.toFixed(1)}\`,
  ].join(" ");
  return { d, nodes: [{ x: xA, y: y1 }, { x: xB, y: y2 }, { x: xA, y: y3 }, { x: xB, y: y4 }] };
};

export const CurveTraceSteps = ({
  items = DEFAULT_ITEMS,
  kickerText = ${JSON.stringify(params.kickerText)},
  headerTitle = ${JSON.stringify(params.headerTitle)},
  headerDescription = ${JSON.stringify(params.headerDescription)},
  ctaLabel = ${JSON.stringify(params.ctaLabel)},
  scrollDownText = ${JSON.stringify(params.scrollDownText)},
  bgColor = ${JSON.stringify(params.bgColor)},
  textColor = ${JSON.stringify(params.textColor)},
  mutedColor = ${JSON.stringify(params.mutedColor)},
  accentColor = ${JSON.stringify(params.accentColor)},
  secondaryAccentColor = ${JSON.stringify(params.secondaryAccentColor)},
  trackColor = ${JSON.stringify(params.trackColor)},
  strokeWidth = ${params.strokeWidth},
  runwayHeight = ${params.runwayHeight},
  useViewportScroll = true,
  className = "",
}: CurveTraceStepsProps) => {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const activePathRef = useRef<SVGPathElement>(null);
  const iconRefs = useRef<(HTMLDivElement | null)[]>([]);
  const copyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [stageSize, setStageSize] = useState({ width: 1120, height: 640 });
  const [reducedMotion, setReducedMotion] = useState(false);
  const targetRef = useRef(0);
  const smoothRef = useRef(0);
  const pathLengthRef = useRef(1);
  const triggersRef = useRef<number[]>([0.14, 0.40, 0.64, 0.84]);
  const isMobile = stageSize.width < 700;

  const { d: svgPathD, nodes: curveNodes } = useMemo(
    () => (isMobile ? buildSmoothMobilePath(stageSize.width, stageSize.height) : buildSmoothDesktopPath(stageSize.width, stageSize.height)),
    [isMobile, stageSize]
  );

  const applyProgress = useCallback((pRaw: number) => {
    const p = reducedMotion ? 1 : clamp01(pRaw);
    const totalLen = Math.max(1, pathLengthRef.current);
    if (activePathRef.current) activePathRef.current.style.strokeDashoffset = (totalLen * (1 - p)).toFixed(2);
    const triggers = triggersRef.current;
    for (let i = 0; i < items.length; i++) {
      const raw = clamp01((p - (triggers[i] ?? 0.14 + i * 0.22)) / 0.12);
      const reveal = smoothstep(raw);
      const poppedScale = raw > 0 ? 0.62 + 0.38 * popEase(raw) : 0.62;
      const iconEl = iconRefs.current[i]; const copyEl = copyRefs.current[i];
      if (iconEl) { iconEl.style.opacity = Math.min(1, reveal * 1.45).toFixed(4); iconEl.style.transform = \`scale(\${poppedScale.toFixed(4)})\`; }
      if (copyEl) { copyEl.style.opacity = reveal.toFixed(4); copyEl.style.transform = \`translate3d(0px, \${((1 - popEase(raw)) * 14).toFixed(2)}px, 0px)\`; }
    }
  }, [items.length, reducedMotion]);

  useEffect(() => {
    const pEl = activePathRef.current;
    if (!pEl) return;
    const total = pEl.getTotalLength();
    if (!Number.isFinite(total) || total <= 0) return;
    pathLengthRef.current = total;
    pEl.style.strokeDasharray = total.toFixed(2);
    const pts = Array.from({ length: 141 }, (_, k) => ({ frac: k / 140, pt: pEl.getPointAtLength((k / 140) * total) }));
    const nextTriggers = curveNodes.map((node, idx) => {
      let bestFrac = 0.14 + idx * 0.22; let bestDist = Infinity;
      const floor = idx === 0 ? 0.04 : Math.min(0.78, idx * 0.2);
      for (const s of pts) {
        if (s.frac < floor) continue;
        const d2 = (s.pt.x - node.x) ** 2 + (s.pt.y - node.y) ** 2;
        if (d2 < bestDist) { bestDist = d2; bestFrac = s.frac; }
      }
      return Math.max(0.04, Math.min(0.88, bestFrac - 0.035));
    });
    for (let i = 1; i < nextTriggers.length; i++) {
      if (nextTriggers[i] <= nextTriggers[i - 1] + 0.09) nextTriggers[i] = Math.min(0.9, nextTriggers[i - 1] + 0.1);
    }
    triggersRef.current = nextTriggers;
    applyProgress(smoothRef.current);
  }, [applyProgress, curveNodes, svgPathD]);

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

  const gridStyle = {
    backgroundColor: bgColor,
    backgroundImage: "linear-gradient(to right, rgba(239, 235, 230, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(239, 235, 230, 0.055) 1px, transparent 1px)",
    backgroundSize: "56px 56px",
  };

  const scrollLeadIn = (
    <div style={gridStyle} className={\`w-full \${useViewportScroll ? "h-[46vh]" : "h-[240px] sm:h-[260px]"} flex flex-col items-center justify-center gap-3 select-none border-b border-white/10\`}>
      <span style={{ color: mutedColor }} className="font-mono text-xs uppercase tracking-[0.22em]">{scrollDownText}</span>
      <ArrowDown className="w-4 h-4 opacity-70 animate-bounce" style={{ color: accentColor }} />
    </div>
  );

  const stage = (
    <div ref={stageRef} style={{ ...gridStyle, color: textColor, fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }} className={\`sticky top-0 w-full \${useViewportScroll ? "h-screen" : "h-[640px]"} overflow-hidden select-none\`}>
      <svg width={stageSize.width} height={stageSize.height} viewBox={\`0 0 \${stageSize.width} \${stageSize.height}\`} className="pointer-events-none absolute inset-0 w-full h-full z-10" aria-hidden="true">
        <path d={svgPathD} fill="none" stroke={trackColor} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        <path ref={activePathRef} d={svgPathD} fill="none" stroke={accentColor} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      <div className={\`relative z-20 \${isMobile ? "px-5 pt-6 max-w-full" : "absolute left-[5.5%] top-[18%] max-w-[35%]"}\`}>
        <div style={{ color: accentColor }} className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.18em] mb-3">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4"><circle cx="10" cy="10" r="7" /><path d="M10 3v4M10 13v4M3 10h4M13 10h4" /></svg>
          <span>{kickerText}</span>
        </div>
        <h2 className={\`\${isMobile ? "text-2xl" : "text-3xl md:text-4xl lg:text-[46px]"} font-bold tracking-[-0.03em] leading-[1.06] whitespace-pre-line\`}>{headerTitle}</h2>
        <p style={{ color: mutedColor }} className={\`\${isMobile ? "text-xs mt-2.5" : "text-sm md:text-[15px] mt-4 max-w-sm"} leading-relaxed\`}>{headerDescription}</p>
        <div style={{ color: accentColor }} className="inline-flex items-center gap-2 mt-5 text-xs font-semibold tracking-tight">
          <span>{ctaLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>

      {items.slice(0, 4).map((item, idx) => {
        const node = curveNodes[idx];
        if (!node) return null;
        const iconSize = isMobile ? 38 : 44;
        return (
          <div key={item.id} style={{ left: \`\${Math.round(node.x - iconSize / 2)}px\`, top: \`\${Math.round(node.y - iconSize / 2)}px\` }} className="absolute z-20 flex items-center gap-4">
            <div ref={(el) => { iconRefs.current[idx] = el; }} style={{ width: \`\${iconSize}px\`, height: \`\${iconSize}px\`, backgroundColor: secondaryAccentColor, borderColor: accentColor, opacity: 0 }} className="shrink-0 rounded-full border-2 shadow-[0_10px_28px_rgba(0,0,0,0.55)] flex items-center justify-center will-change-transform">
              <StepIcon index={idx} stroke="#EFEBE6" />
            </div>
            <div ref={(el) => { copyRefs.current[idx] = el; }} style={{ opacity: 0, maxWidth: \`\${Math.max(180, Math.round(stageSize.width - node.x - 48))}px\` }} className="min-w-0 will-change-transform">
              <span style={{ color: accentColor }} className="block font-mono text-[10px] font-bold tracking-[0.16em] tabular-nums">{item.stepNumber}</span>
              <h3 className={\`\${isMobile ? "text-base" : "text-lg md:text-xl"} font-bold tracking-tight leading-snug\`}>{item.title}</h3>
              <p style={{ color: mutedColor }} className="text-[11px] sm:text-xs leading-snug mt-0.5 line-clamp-2">{item.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );

  if (useViewportScroll) {
    return (
      <div style={gridStyle} className={\`w-full \${className}\`}>
        {scrollLeadIn}
        <div ref={runwayRef} style={{ height: \`\${runwayHeight}px\` }} className="relative w-full">{stage}</div>
      </div>
    );
  }

  return (
    <div ref={scrollBoxRef} style={gridStyle} className={\`relative w-full h-[640px] overflow-y-auto \${className}\`}>
      {scrollLeadIn}
      <div ref={runwayRef} style={{ height: \`\${runwayHeight}px\` }} className="relative w-full">{stage}</div>
    </div>
  );
};

export default CurveTraceSteps;`;

const propsData = [
  { name: "items", type: "CurveTraceStepItem[]", default: "4 milestones", description: "Step number, title, and description popped up cleanly beside each curve crest" },
  { name: "kickerText", type: "string", default: '"PROCESS"', description: "Small uppercase badge beside the method icon in the left column" },
  { name: "headerTitle", type: "string", default: '"From spark to launch..."', description: "Main display heading supporting \\n line breaks" },
  { name: "headerDescription", type: "string", default: "Method summary", description: "Muted supporting description below the headline" },
  { name: "ctaLabel", type: "string", default: '"Explore how we build"', description: "Inline arrow text cue anchored below the summary" },
  { name: "bgColor", type: "string", default: '"#09090B"', description: "Obsidian dark canvas backdrop overlaid with subtle hairline square grid" },
  { name: "accentColor", type: "string", default: '"#FF9E00"', description: "Warm Amber active line trace fill, stroke ring, and label highlights" },
  { name: "trackColor", type: "string", default: '"#2A2421"', description: "Pre-drawn dim base rail visible prior to active amber trace coverage" },
  { name: "strokeWidth", type: "number", default: "7", description: "Thickness in pixels of both pre-drawn curve track and glowing trace fill (4 – 12)" },
  { name: "runwayHeight", type: "number", default: "2500", description: "Sticky scroll runway height controlling line tracing speed (1600 – 4200)" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "lucide-react icons plus crisp custom SVG path geometry; zero external scroll libraries.",
  tailwind: "Works natively across Tailwind CSS v3.4+ and v4.",
  fontsAndAliases: "Uses Plus Jakarta Sans typography with clean inline SVG emblems and zero workspace aliases in exported code.",
  frameworks: "Built for React 18/19 + TypeScript with automatic ResizeObserver desktop/mobile geometry recalibration.",
};

const OVERVIEW_FAQS = [
  {
    question: "How is Curve Trace Steps different from Winding Scroll Path?",
    answer:
      "Curve Trace Steps eliminates self-intersecting loops completely and keeps the entire bold smooth bezier rail visible beforehand, tracing a thick Warm Amber fill along it on scroll while smoothly popping up circular icon badges and 01–04 milestones beside every curve turn.",
  },
  {
    question: "Can I customize every step title, description, and line color?",
    answer:
      "Yes. Open Customize below to edit the header copy, colors, stroke thickness, and all four milestone items; your edits reflect live in both the stage preview and exported Code tab.",
  },
  {
    question: "How does it adapt on 390px mobile viewports?",
    answer:
      "Below 700px container width, the header stacks cleanly above a left-side undulating vertical SVG curve rail with synchronized icon nodes and responsive text measures.",
  },
  {
    question: "Is Curve Trace Steps free?",
    answer:
      "No — Curve Trace Steps is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const CurveTraceStepsPage = () => {
  const [items, setItems] = useState<CurveTraceStepItem[]>(DEFAULT_CURVE_TRACE_STEPS);
  const [kickerText, setKickerText] = useState("PROCESS");
  const [headerTitle, setHeaderTitle] = useState("From spark to launch,\nstage by stage.");
  const [headerDescription, setHeaderDescription] = useState(
    "One dedicated crew from discovery call through release day. Clear checkpoints, zero surprises."
  );
  const [ctaLabel, setCtaLabel] = useState("Explore how we build");
  const [scrollDownText, setScrollDownText] = useState("Scroll down");
  const [bgColor, setBgColor] = useState("#09090B");
  const [textColor, setTextColor] = useState("#EFEBE6");
  const [mutedColor, setMutedColor] = useState("#A89F98");
  const [accentColor, setAccentColor] = useState("#FF9E00");
  const [secondaryAccentColor, setSecondaryAccentColor] = useState("#38190B");
  const [trackColor, setTrackColor] = useState("#2A2421");
  const [strokeWidth, setStrokeWidth] = useState(7);
  const [runwayHeight, setRunwayHeight] = useState(2500);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Curve Trace Steps — Pre-Drawn S-Curve Scroll Reveal | AnimateKit";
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
    setItems(DEFAULT_CURVE_TRACE_STEPS);
    setKickerText("PROCESS");
    setHeaderTitle("From spark to launch,\nstage by stage.");
    setHeaderDescription(
      "One dedicated crew from discovery call through release day. Clear checkpoints, zero surprises."
    );
    setCtaLabel("Explore how we build");
    setScrollDownText("Scroll down");
    setBgColor("#09090B");
    setTextColor("#EFEBE6");
    setMutedColor("#A89F98");
    setAccentColor("#FF9E00");
    setSecondaryAccentColor("#38190B");
    setTrackColor("#2A2421");
    setStrokeWidth(7);
    setRunwayHeight(2500);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Sections</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Curve Trace Steps</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Editorial grid process section on #09090B obsidian featuring a pre-drawn loop-free bezier track traced progressively in thick Warm Amber as icon-anchored milestones pop smoothly into view.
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
                <CurveTraceSteps
                  key={`${key}-mobile`}
                  items={items}
                  kickerText={kickerText}
                  headerTitle={headerTitle}
                  headerDescription={headerDescription}
                  ctaLabel={ctaLabel}
                  scrollDownText={scrollDownText}
                  bgColor={bgColor}
                  textColor={textColor}
                  mutedColor={mutedColor}
                  accentColor={accentColor}
                  secondaryAccentColor={secondaryAccentColor}
                  trackColor={trackColor}
                  strokeWidth={strokeWidth}
                  runwayHeight={runwayHeight}
                  forceMobile
                />
              </div>
            ) : (
              <CurveTraceSteps
                key={`${key}-desktop`}
                items={items}
                kickerText={kickerText}
                headerTitle={headerTitle}
                headerDescription={headerDescription}
                ctaLabel={ctaLabel}
                scrollDownText={scrollDownText}
                bgColor={bgColor}
                textColor={textColor}
                mutedColor={mutedColor}
                accentColor={accentColor}
                secondaryAccentColor={secondaryAccentColor}
                trackColor={trackColor}
                strokeWidth={strokeWidth}
                runwayHeight={runwayHeight}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateCurveTraceStepsCode({
              kickerText,
              headerTitle,
              headerDescription,
              ctaLabel,
              scrollDownText,
              bgColor,
              textColor,
              mutedColor,
              accentColor,
              secondaryAccentColor,
              trackColor,
              strokeWidth,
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
          kicker="Pre-Drawn Curve Follow"
          title="Curve Trace Steps — Loop-Free S-Curve Line Trace & Milestone Pop-Ups"
          description="Set on a subtle dark editorial grid using Warm Linen, Deep Espresso, and Warm Amber tokens, Curve Trace Steps reveals a continuous curved track upfront and fills it progressively with bold color on scroll to wake each milestone smoothly."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Customize Curve Trace Steps</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Kicker Label</Label>
                <Input value={kickerText} onChange={(e) => setKickerText(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Header Title (use \n)</Label>
                <Input value={headerTitle.replace(/\n/g, "\\n")} onChange={(e) => setHeaderTitle(e.target.value.replace(/\\n/g, "\n"))} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">CTA Link Text</Label>
                <Input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Scroll Prompt</Label>
                <Input value={scrollDownText} onChange={(e) => setScrollDownText(e.target.value)} className="h-8 text-xs" />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Header Description</Label>
              <Input value={headerDescription} onChange={(e) => setHeaderDescription(e.target.value)} className="h-8 text-xs" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Stage Background</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Active Trace Accent</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Dim Track Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={trackColor} onChange={(e) => setTrackColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={trackColor} onChange={(e) => setTrackColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Node Disk Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={secondaryAccentColor} onChange={(e) => setSecondaryAccentColor(e.target.value)} className="w-9 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={secondaryAccentColor} onChange={(e) => setSecondaryAccentColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Curve Stroke Width <span className="text-primary ml-1 tabular-nums">{strokeWidth}px</span>
                </Label>
                <Slider value={[strokeWidth]} onValueChange={([v]) => setStrokeWidth(v)} min={4} max={12} step={1} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Scroll Runway <span className="text-primary ml-1 tabular-nums">{runwayHeight}px</span>
                </Label>
                <Slider value={[runwayHeight]} onValueChange={([v]) => setRunwayHeight(v)} min={1600} max={4200} step={100} />
              </div>
            </div>

            <MediaSlotsEditor
              heading="Edit 4 Milestone Steps"
              items={items.map((it) => ({ ...it, title: it.title, description: it.description }))}
              defaultItems={DEFAULT_CURVE_TRACE_STEPS}
              showTitle
              showDescription
              showImage={false}
              titleLabel="Milestone Title"
              onChange={(next) =>
                setItems((prev) =>
                  next.map((n, idx) => ({
                    ...prev[idx],
                    title: n.title,
                    description: n.description ?? prev[idx]?.description ?? "",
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
          aria-label="Curve Trace Steps full screen preview"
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
              <CurveTraceSteps
                key={`${key}-fs-mobile`}
                items={items}
                kickerText={kickerText}
                headerTitle={headerTitle}
                headerDescription={headerDescription}
                ctaLabel={ctaLabel}
                scrollDownText={scrollDownText}
                bgColor={bgColor}
                textColor={textColor}
                mutedColor={mutedColor}
                accentColor={accentColor}
                secondaryAccentColor={secondaryAccentColor}
                trackColor={trackColor}
                strokeWidth={strokeWidth}
                runwayHeight={runwayHeight}
                forceMobile
              />
            </div>
          ) : (
            <CurveTraceSteps
              key={`${key}-fs-desktop`}
              items={items}
              kickerText={kickerText}
              headerTitle={headerTitle}
              headerDescription={headerDescription}
              ctaLabel={ctaLabel}
              scrollDownText={scrollDownText}
              bgColor={bgColor}
              textColor={textColor}
              mutedColor={mutedColor}
              accentColor={accentColor}
              secondaryAccentColor={secondaryAccentColor}
              trackColor={trackColor}
              strokeWidth={strokeWidth}
              runwayHeight={runwayHeight}
              useViewportScroll
            />
          )}
        </div>
      )}
    </div>
  );
};

export default CurveTraceStepsPage;
