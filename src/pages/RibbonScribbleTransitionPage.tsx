import { useState, useEffect } from "react";
import RibbonScribbleTransition from "@/components/animations/RibbonScribbleTransition";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
import {
  CIRCLE_MORPH_BUTTON_COMPANION_CODE,
  ARROW_REVEAL_BUTTON_COMPANION_CODE,
} from "@/data/companionCodeSnippets";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw } from "lucide-react";

const generateRibbonScribbleCode = (params: {
  brandName: string;
  navCtaLabel: string;
  heroDotTitle: string;
  heroDescription: string;
  heroCtaLabel: string;
  featureEyebrow: string;
  featureTitle: string;
  featureDescription: string;
  cardKicker: string;
  cardTitle: string;
  cardDescription: string;
  cardCtaLabel: string;
  heroBgColor: string;
  scribbleColor: string;
  featureBgColor: string;
  espressoColor: string;
  minRibbonWidth: number;
  runwayVh: number;
}) => `import { useState, useEffect, useRef, useCallback } from "react";
import { Menu, X } from "lucide-react";
import CircleMorphButton from "@/components/animations/CircleMorphButton";
import ArrowRevealButton from "@/components/animations/ArrowRevealButton";

export interface RibbonNavLink {
  label: string;
  href: string;
}

export interface RibbonScribbleTransitionProps {
  brandName?: string;
  navLinks?: RibbonNavLink[];
  navCtaLabel?: string;
  heroDotTitle?: string;
  heroDescription?: string;
  heroCtaLabel?: string;
  featureEyebrow?: string;
  featureTitle?: string;
  featureDescription?: string;
  cardKicker?: string;
  cardTitle?: string;
  cardDescription?: string;
  cardCtaLabel?: string;
  heroBgColor?: string;
  scribbleColor?: string;
  featureBgColor?: string;
  espressoColor?: string;
  dotColor?: string;
  waveLightColor?: string;
  minRibbonWidth?: number;
  runwayVh?: number;
  className?: string;
}

const DEFAULT_NAV_LINKS: RibbonNavLink[] = [
  { label: "Exhibits", href: "#exhibits" },
  { label: "Identity", href: "#identity" },
  { label: "Platforms", href: "#platforms" },
  { label: "Archives", href: "#archives" },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

const parseHexRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  return [255, 158, 0];
};

const DESKTOP_RIBBON_PATH = "M 1140 52 C 760 14, 240 20, 24 62 C -46 76, -44 152, 44 166 C 320 202, 740 198, 960 176 C 1135 160, 1150 270, 935 294 C 620 326, 210 318, -55 352 C -165 368, -148 456, 36 472 C 365 496, 830 480, 1135 516 C 1185 538, 440 578, -150 604";
const MOBILE_RIBBON_PATH = "M 470 46 C 310 14, 90 18, 12 66 C -24 90, -20 170, 28 184 C 145 216, 325 210, 445 196 C 520 190, 520 296, 420 322 C 265 360, 80 352, -35 390 C -95 415, -80 505, 32 522 C 190 546, 375 535, 480 575 C 525 605, 160 660, -70 708";

export const RibbonScribbleTransition = ({
  brandName = ${JSON.stringify(params.brandName)},
  navLinks = DEFAULT_NAV_LINKS,
  navCtaLabel = ${JSON.stringify(params.navCtaLabel)},
  heroDotTitle = ${JSON.stringify(params.heroDotTitle)},
  heroDescription = ${JSON.stringify(params.heroDescription)},
  heroCtaLabel = ${JSON.stringify(params.heroCtaLabel)},
  featureEyebrow = ${JSON.stringify(params.featureEyebrow)},
  featureTitle = ${JSON.stringify(params.featureTitle)},
  featureDescription = ${JSON.stringify(params.featureDescription)},
  cardKicker = ${JSON.stringify(params.cardKicker)},
  cardTitle = ${JSON.stringify(params.cardTitle)},
  cardDescription = ${JSON.stringify(params.cardDescription)},
  cardCtaLabel = ${JSON.stringify(params.cardCtaLabel)},
  heroBgColor = ${JSON.stringify(params.heroBgColor)},
  scribbleColor = ${JSON.stringify(params.scribbleColor)},
  featureBgColor = ${JSON.stringify(params.featureBgColor)},
  espressoColor = ${JSON.stringify(params.espressoColor)},
  dotColor = "#EFEBE6",
  waveLightColor = "#FF9E00",
  minRibbonWidth = ${params.minRibbonWidth},
  runwayVh = ${params.runwayVh},
  className = "",
}: RibbonScribbleTransitionProps) => {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ribbonPathRef = useRef<SVGPathElement | null>(null);

  const [progress, setProgress] = useState(0);
  const [containerWidth, setContainerWidth] = useState(1120);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState(navLinks[0]?.label ?? "Exhibits");
  const [pathLength, setPathLength] = useState(7600);
  const dotsRef = useRef<Array<{ hx: number; hy: number; x: number; y: number; phaseOffset: number }>>([]);
  const canvasDimsRef = useRef({ width: 820, height: 210 });
  const pointerRef = useRef({ targetX: -9999, targetY: -9999, x: -9999, y: -9999, active: false, strength: 0 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => { const w = el.getBoundingClientRect().width; if (w > 0) setContainerWidth(w); };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isMobile = containerWidth < 720;

  useEffect(() => {
    const p = ribbonPathRef.current;
    if (!p) return;
    try { const len = p.getTotalLength(); if (len > 0) setPathLength(len); } catch {}
  }, [isMobile]);

  const buildHeroDots = useCallback(() => {
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const width = Math.max(260, Math.round(wrap.clientWidth));
    const displayText = (heroDotTitle || "ORDIX").trim() || "ORDIX";
    const step = isMobile ? 5.1 : 8.2;
    const height = isMobile ? Math.max(112, Math.round(width * 0.33)) : Math.max(168, Math.min(250, Math.round(width * 0.23)));
    canvasDimsRef.current = { width, height };
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    canvas.style.width = \`\${width}px\`; canvas.style.height = \`\${height}px\`;
    const offscreen = document.createElement("canvas");
    offscreen.width = width; offscreen.height = height;
    const octx = offscreen.getContext("2d");
    if (!octx) return;
    octx.fillStyle = "#FFFFFF"; octx.textAlign = "center"; octx.textBaseline = "middle";
    let fontPx = Math.round(height * 0.9);
    const maxAllowedW = width * 0.94;
    const family = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
    octx.font = \`800 \${fontPx}px \${family}\`;
    const measured = octx.measureText(displayText).width;
    if (measured > maxAllowedW && measured > 0) {
      fontPx = Math.max(30, Math.floor(fontPx * (maxAllowedW / measured)));
      octx.font = \`800 \${fontPx}px \${family}\`;
    }
    octx.fillText(displayText, width / 2, height * 0.54);
    const imgData = octx.getImageData(0, 0, width, height).data;
    const nextDots: Array<{ hx: number; hy: number; x: number; y: number; phaseOffset: number }> = [];
    const cols = Math.floor(width / step), rows = Math.floor(height / step);
    const xPad = (width - cols * step) * 0.5 + step * 0.5;
    const yPad = (height - rows * step) * 0.5 + step * 0.5;
    for (let r = 0; r < rows; r++) {
      const py = Math.round(yPad + r * step);
      for (let c = 0; c < cols; c++) {
        const px = Math.round(xPad + c * step);
        if (py >= 0 && py < height && px >= 0 && px < width && imgData[(py * width + px) * 4 + 3] > 118) {
          nextDots.push({ hx: px, hy: py, x: px, y: py, phaseOffset: c * 0.14 + r * 0.08 });
        }
      }
    }
    dotsRef.current = nextDots;
  }, [heroDotTitle, isMobile]);

  useEffect(() => {
    buildHeroDots();
    const wrap = canvasWrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(buildHeroDots);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [buildHeroDots]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const baseRgb = parseHexRgb(dotColor);
    const lightRgb = parseHexRgb(waveLightColor);
    let rafId = 0;
    const startTime = performance.now();
    const renderFrame = (now: number) => {
      const t = (now - startTime) * 0.001;
      const { width, height } = canvasDimsRef.current;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const ptr = pointerRef.current;
      ptr.strength += ((ptr.active ? 1 : 0) - ptr.strength) * 0.11;
      if (ptr.active) {
        const px = ptr.x < -500 ? ptr.targetX : ptr.x;
        const py = ptr.y < -500 ? ptr.targetY : ptr.y;
        ptr.x = px + (ptr.targetX - px) * 0.18;
        ptr.y = py + (ptr.targetY - py) * 0.18;
      }
      const radius = isMobile ? 95 : 145;
      const baseRadius = isMobile ? 2.0 : 3.0;
      for (const dot of dotsRef.current) {
        let tx = dot.hx, ty = dot.hy, heat = 0, rScale = 1;
        if (ptr.strength > 0.008 && ptr.x > -400) {
          const dx = dot.hx - ptr.x, dy = dot.hy - ptr.y, dist = Math.hypot(dx, dy);
          if (dist < radius) {
            const norm = 1 - dist / radius;
            const env = norm * norm * (3 - 2 * norm) * ptr.strength;
            const wave = Math.sin(dist * 0.055 - t * 4.4 + dot.phaseOffset * 0.15);
            tx = dot.hx + (dist > 0.001 ? dx / dist : 0) * env * ((isMobile ? 10 : 16) + wave * 6);
            ty = dot.hy + (dist > 0.001 ? dy / dist : 0) * env * ((isMobile ? 10 : 16) + wave * 6);
            heat = Math.min(1, env * 1.1);
            rScale = 1 + env * 0.28;
          }
        }
        dot.x += (tx - dot.x) * 0.15; dot.y += (ty - dot.y) * 0.15;
        ctx.fillStyle = \`rgb(\${Math.round(baseRgb[0] + (lightRgb[0] - baseRgb[0]) * heat)}, \${Math.round(baseRgb[1] + (lightRgb[1] - baseRgb[1]) * heat)}, \${Math.round(baseRgb[2] + (lightRgb[2] - baseRgb[2]) * heat)})\`;
        ctx.beginPath(); ctx.arc(dot.x, dot.y, baseRadius * rScale, 0, Math.PI * 2); ctx.fill();
      }
      rafId = requestAnimationFrame(renderFrame);
    };
    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [dotColor, isMobile, waveLightColor]);

  useEffect(() => {
    const el = runwayRef.current;
    if (!el) return;
    let cur = el.parentElement;
    let root: HTMLElement | null = null;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      const oy = window.getComputedStyle(cur).overflowY;
      if ((oy === "auto" || oy === "scroll" || oy === "overlay") && cur.scrollHeight > cur.clientHeight + 2) {
        root = cur;
        break;
      }
      cur = cur.parentElement;
    }
    const target: HTMLElement | Window = root ?? window;
    const onScroll = () => {
      const rRect = el.getBoundingClientRect();
      if (target === window) {
        const maxTravel = Math.max(1, el.offsetHeight - window.innerHeight);
        setProgress(clamp01(-rRect.top / maxTravel));
      } else {
        const pRect = (target as HTMLElement).getBoundingClientRect();
        const maxTravel = Math.max(1, el.offsetHeight - pRect.height);
        setProgress(clamp01((pRect.top - rRect.top) / maxTravel));
      }
    };
    onScroll();
    target.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const drawInT = smoothstep((progress - 0.02) / 0.52);
  const sweepOutT = smoothstep((progress - 0.57) / 0.39);
  const showFeatureLayer = progress >= 0.55;
  const growEased = Math.pow(clamp01((progress - 0.14) / 0.38), 1.85);
  const baseStartW = isMobile ? Math.max(16, minRibbonWidth * 0.85) : minRibbonWidth;
  const maxFullW = isMobile ? 250 : 285;
  const animatedStrokeWidth = progress <= 0.57
    ? baseStartW + (maxFullW - baseStartW) * growEased
    : maxFullW - (maxFullW - baseStartW * 2.2) * Math.pow(sweepOutT, 0.9);
  const dashOffset = progress <= 0.56 ? pathLength * (1 - drawInT) : -pathLength * sweepOutT;

  return (
    <div ref={runwayRef} style={{ height: \`\${runwayVh}vh\` }} className={\`relative w-full select-none \${className}\`}>
      <div ref={stageRef} className="sticky top-0 w-full h-screen overflow-hidden">
        <header className="absolute left-0 right-0 top-5 px-6 md:px-10 z-30 flex justify-center pointer-events-none">
          <div
            style={{ backgroundColor: showFeatureLayer ? "rgba(239,235,230,0.94)" : "rgba(18,18,22,0.88)" }}
            className="pointer-events-auto w-full max-w-[1060px] rounded-[8px] border border-white/15 backdrop-blur-md px-5 py-2.5 flex items-center justify-between gap-4 shadow-xl"
          >
            <span style={{ color: showFeatureLayer ? espressoColor : featureBgColor }} className="text-base sm:text-lg font-extrabold tracking-tight">{brandName}</span>
            {!isMobile && (
              <nav className="flex items-center gap-6">
                {navLinks.map((item) => (
                  <button key={item.label} type="button" onClick={() => setActiveNav(item.label)} style={{ color: activeNav === item.label ? scribbleColor : (showFeatureLayer ? espressoColor : "#D2CDC6") }} className="text-xs uppercase tracking-[0.12em] font-semibold">
                    {item.label}
                  </button>
                ))}
              </nav>
            )}
            <div className="flex items-center gap-2">
              <button type="button" style={{ backgroundColor: showFeatureLayer ? espressoColor : scribbleColor, color: showFeatureLayer ? featureBgColor : heroBgColor }} className="rounded-[6px] font-bold text-xs uppercase tracking-[0.08em] px-4 py-2">{navCtaLabel}</button>
              {isMobile && (
                <button type="button" onClick={() => setMobileMenuOpen((v) => !v)} className="w-9 h-9 rounded-[6px] border border-white/20 flex items-center justify-center">
                  {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                </button>
              )}
            </div>
          </div>
        </header>

        <section style={{ backgroundColor: heroBgColor, opacity: showFeatureLayer ? 0 : 1, pointerEvents: showFeatureLayer ? "none" : "auto" }} className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 pt-20 pb-10">
          <div ref={canvasWrapRef} onPointerMove={(e) => { const r = canvasWrapRef.current?.getBoundingClientRect(); if (!r) return; pointerRef.current.targetX = e.clientX - r.left; pointerRef.current.targetY = e.clientY - r.top; pointerRef.current.active = true; }} onPointerLeave={() => { pointerRef.current.active = false; }} className="w-full max-w-[980px] flex justify-center">
            <canvas ref={canvasRef} className="block max-w-full" />
          </div>
          <p className="mt-5 text-[#D8D3CA] text-center max-w-xl">{heroDescription}</p>
          <div className="mt-7"><CircleMorphButton label={heroCtaLabel} buttonColor={scribbleColor} textColor={heroBgColor} circleColor={featureBgColor} size={isMobile ? "sm" : "md"} /></div>
        </section>

        <section style={{ backgroundColor: featureBgColor, opacity: showFeatureLayer ? 1 : 0, pointerEvents: showFeatureLayer ? "auto" : "none" }} className="absolute inset-0 z-10 flex items-center justify-center px-6 md:px-14 pt-24 pb-10">
          <div className="w-full max-w-[1120px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
            <div className="md:col-span-5 space-y-4">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#C85A2B]">{featureEyebrow}</p>
              <h2 style={{ color: espressoColor }} className="text-3xl lg:text-[42px] font-extrabold tracking-[-0.03em] leading-[1.08]">{featureTitle}</h2>
              <p className="text-[#5C4334] leading-relaxed">{featureDescription}</p>
            </div>
            <div style={{ backgroundColor: espressoColor, color: featureBgColor }} className="md:col-span-7 rounded-[20px] p-8 lg:p-11 shadow-xl space-y-6">
              <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#EFEBE6]/75">{cardKicker}</span>
              <h3 className="text-2xl lg:text-[32px] font-bold tracking-[-0.025em] text-[#EFEBE6]">{cardTitle}</h3>
              <p className="text-[#EFEBE6]/80 leading-relaxed">{cardDescription}</p>
              <ArrowRevealButton label={cardCtaLabel} buttonColor={scribbleColor} textColor={heroBgColor} size={isMobile ? "sm" : "md"} />
            </div>
          </div>
        </section>

        <svg viewBox={isMobile ? "0 0 400 720" : "0 0 1000 600"} preserveAspectRatio="none" aria-hidden="true" style={{ opacity: progress > 0.015 && progress < 0.985 ? 1 : 0 }} className="absolute inset-0 w-full h-full z-20 pointer-events-none">
          <path ref={ribbonPathRef} d={isMobile ? MOBILE_RIBBON_PATH : DESKTOP_RIBBON_PATH} fill="none" stroke={scribbleColor} strokeWidth={animatedStrokeWidth} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={\`\${pathLength} \${pathLength * 2}\`} strokeDashoffset={dashOffset} />
        </svg>
      </div>
    </div>
  );
};

export default RibbonScribbleTransition;`;

const propsData = [
  { name: "brandName", type: "string", default: '"Ordix Studio"', description: "Wordmark rendered inside the non-round 8px-cornered floating navbar." },
  { name: "heroDotTitle", type: "string", default: '"ORDIX"', description: "Hero typography sampled into an interactive ocean-ripple dot canvas." },
  { name: "scribbleColor", type: "string", default: '"#FF9E00"', description: "Warm Amber stroke color for the thin-to-wide progressive ribbon." },
  { name: "heroBgColor", type: "string", default: '"#09090B"', description: "Obsidian backdrop matching Alternating Stack Reveal." },
  { name: "featureBgColor", type: "string", default: '"#EFEBE6"', description: "Warm Linen canvas revealed after the ribbon completes its wipe." },
  { name: "espressoColor", type: "string", default: '"#38190B"', description: "Deep Espresso ink and feature card background color." },
  { name: "minRibbonWidth", type: "number", default: "28", description: "Initial sleek line width as the ribbon sweeps in from top-right." },
  { name: "runwayVh", type: "number", default: "280", description: "Scroll runway height governing stroke draw and expansion speed." },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "React 18+ and lucide-react — zero GSAP or Framer Motion dependencies.",
  tailwind: "Works directly with Tailwind CSS utilities and 8px architectural corner radii.",
  fontsAndAliases: "Uses Plus Jakarta Sans with @/* path aliases and Canvas 2D dot sampling.",
  frameworks: "Compatible with Vite, Next.js App Router, and scrollable fullscreen dialogs.",
};

const OVERVIEW_FAQS = [
  {
    question: "How does the ribbon start thin and expand into a full-screen wipe?",
    answer: "Scroll progress drives both SVG stroke-dashoffset along a top-right serpentine curve and an eased strokeWidth curve growing from 28px into overlapping 285px full-frame Warm Amber coverage before peeling away cleanly.",
  },
  {
    question: "What visual system does Ribbon Scribble Transition use?",
    answer: "It adopts the Obsidian (#09090B), Warm Linen (#EFEBE6), Deep Espresso (#38190B), Warm Amber (#FF9E00), and Terracotta (#C85A2B) palette from Alternating Stack Reveal paired with an 8px-cornered architectural floating header.",
  },
];

const RibbonScribbleTransitionPage = () => {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  const [brandName, setBrandName] = useState("Ordix Studio");
  const [navCtaLabel, setNavCtaLabel] = useState("Request audit");
  const [heroDotTitle, setHeroDotTitle] = useState("ORDIX");
  const [heroDescription, setHeroDescription] = useState(
    "Surgical scroll choreography crafted with crisp geometric surfaces, ocean-ripple dot typography, and a ribbon stroke that widens into full-bleed clarity."
  );
  const [heroCtaLabel, setHeroCtaLabel] = useState("Explore systems");
  const [featureEyebrow, setFeatureEyebrow] = useState("02 · WARM LINEN CHAPTER");
  const [featureTitle, setFeatureTitle] = useState(
    "A single ribbon accelerates from subtle accent to full screen."
  );
  const [featureDescription, setFeatureDescription] = useState(
    "Starting thin along the upper edge and expanding dynamically on scroll, the Warm Amber stroke connects an Obsidian dot-matrix opening directly to Deep Espresso editorial precision."
  );
  const [cardKicker, setCardKicker] = useState("Alternating Stack Palette");
  const [cardTitle, setCardTitle] = useState(
    "Architectural framing, responsive at every scroll velocity."
  );
  const [cardDescription, setCardDescription] = useState(
    "Calibrated Bezier loops keep the floating 8px-cornered header readable as the stroke widens from a sharp line into a complete viewport wipe."
  );
  const [cardCtaLabel, setCardCtaLabel] = useState("Inspect stack");
  const [heroBgColor, setHeroBgColor] = useState("#09090B");
  const [scribbleColor, setScribbleColor] = useState("#FF9E00");
  const [featureBgColor, setFeatureBgColor] = useState("#EFEBE6");
  const [espressoColor, setEspressoColor] = useState("#38190B");
  const [minRibbonWidth, setMinRibbonWidth] = useState(28);
  const [runwayVh, setRunwayVh] = useState(280);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Ribbon Scribble Transition — Pro Section Transition | AnimateKit UI";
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
    setBrandName("Ordix Studio");
    setNavCtaLabel("Request audit");
    setHeroDotTitle("ORDIX");
    setHeroDescription(
      "Surgical scroll choreography crafted with crisp geometric surfaces, ocean-ripple dot typography, and a ribbon stroke that widens into full-bleed clarity."
    );
    setHeroCtaLabel("Explore systems");
    setFeatureEyebrow("02 · WARM LINEN CHAPTER");
    setFeatureTitle("A single ribbon accelerates from subtle accent to full screen.");
    setFeatureDescription(
      "Starting thin along the upper edge and expanding dynamically on scroll, the Warm Amber stroke connects an Obsidian dot-matrix opening directly to Deep Espresso editorial precision."
    );
    setCardKicker("Alternating Stack Palette");
    setCardTitle("Architectural framing, responsive at every scroll velocity.");
    setCardDescription(
      "Calibrated Bezier loops keep the floating 8px-cornered header readable as the stroke widens from a sharp line into a complete viewport wipe."
    );
    setCardCtaLabel("Inspect stack");
    setHeroBgColor("#09090B");
    setScribbleColor("#FF9E00");
    setFeatureBgColor("#EFEBE6");
    setEspressoColor("#38190B");
    setMinRibbonWidth(28);
    setRunwayVh(280);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">
          Section Transitions
        </p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Ribbon Scribble Transition</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Thin-to-wide SVG ribbon transition built on the Alternating Stack Reveal palette, pairing an 8px-corner architectural floating navbar and dot-matrix Obsidian hero with Circle Morph and Arrow Reveal buttons.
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
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#09090B]">
                <RibbonScribbleTransition
                  key={`${key}-mobile`}
                  brandName={brandName}
                  navCtaLabel={navCtaLabel}
                  heroDotTitle={heroDotTitle}
                  heroDescription={heroDescription}
                  heroCtaLabel={heroCtaLabel}
                  featureEyebrow={featureEyebrow}
                  featureTitle={featureTitle}
                  featureDescription={featureDescription}
                  cardKicker={cardKicker}
                  cardTitle={cardTitle}
                  cardDescription={cardDescription}
                  cardCtaLabel={cardCtaLabel}
                  heroBgColor={heroBgColor}
                  scribbleColor={scribbleColor}
                  featureBgColor={featureBgColor}
                  espressoColor={espressoColor}
                  dotColor={featureBgColor}
                  waveLightColor={scribbleColor}
                  minRibbonWidth={minRibbonWidth}
                  runwayVh={runwayVh}
                  forceMobile
                />
              </div>
            ) : (
              <RibbonScribbleTransition
                key={`${key}-desktop`}
                brandName={brandName}
                navCtaLabel={navCtaLabel}
                heroDotTitle={heroDotTitle}
                heroDescription={heroDescription}
                heroCtaLabel={heroCtaLabel}
                featureEyebrow={featureEyebrow}
                featureTitle={featureTitle}
                featureDescription={featureDescription}
                cardKicker={cardKicker}
                cardTitle={cardTitle}
                cardDescription={cardDescription}
                cardCtaLabel={cardCtaLabel}
                heroBgColor={heroBgColor}
                scribbleColor={scribbleColor}
                featureBgColor={featureBgColor}
                espressoColor={espressoColor}
                dotColor={featureBgColor}
                waveLightColor={scribbleColor}
                minRibbonWidth={minRibbonWidth}
                runwayVh={runwayVh}
              />
            )}
          </PreviewFrame>
        ) : (
          <div className="space-y-6">
            <CodeBlock
              code={generateRibbonScribbleCode({
                brandName,
                navCtaLabel,
                heroDotTitle,
                heroDescription,
                heroCtaLabel,
                featureEyebrow,
                featureTitle,
                featureDescription,
                cardKicker,
                cardTitle,
                cardDescription,
                cardCtaLabel,
                heroBgColor,
                scribbleColor,
                featureBgColor,
                espressoColor,
                minRibbonWidth,
                runwayVh,
              })}
              language="tsx"
            />
            <div className="space-y-4 pt-2">
              <p className="text-[10px] font-mono uppercase tracking-widest text-primary">
                Companion Button Components (Save Alongside Component)
              </p>
              <div className="space-y-2">
                <p className="text-xs font-mono text-zinc-300">
                  src/components/animations/CircleMorphButton.tsx
                </p>
                <CodeBlock code={CIRCLE_MORPH_BUTTON_COMPANION_CODE} language="tsx" />
              </div>
              <div className="space-y-2">
                <p className="text-xs font-mono text-zinc-300">
                  src/components/animations/ArrowRevealButton.tsx
                </p>
                <CodeBlock code={ARROW_REVEAL_BUTTON_COMPANION_CODE} language="tsx" />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="px-4 sm:px-6 md:px-8 pb-6 flex justify-center">
        <div
          role="tablist"
          aria-label="Component documentation and customization"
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
          kicker="Expanding Ribbon Wipe + Architectural Header"
          title="Ribbon Scribble Transition — Sleek Entry to Full-Bleed Reveal"
          description="Sends a sleek Warm Amber ribbon sweeping from the top-right edge past a subtle 8px-corner floating header before widening monotonically across an Obsidian dot-matrix hero to unveil a Deep Espresso card on Warm Linen."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                Customize Ribbon Scribble Transition
              </h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Navbar Brand</Label>
                <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} maxLength={24} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Navbar CTA</Label>
                <Input value={navCtaLabel} onChange={(e) => setNavCtaLabel(e.target.value)} maxLength={24} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Hero Dot-Matrix Wordmark</Label>
                <Input value={heroDotTitle} onChange={(e) => setHeroDotTitle(e.target.value)} maxLength={18} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Hero Circle Morph CTA</Label>
                <Input value={heroCtaLabel} onChange={(e) => setHeroCtaLabel(e.target.value)} maxLength={28} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Hero Description</Label>
                <Input value={heroDescription} onChange={(e) => setHeroDescription(e.target.value)} maxLength={160} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Feature Heading</Label>
                <Input value={featureTitle} onChange={(e) => setFeatureTitle(e.target.value)} maxLength={90} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Card Heading</Label>
                <Input value={cardTitle} onChange={(e) => setCardTitle(e.target.value)} maxLength={90} className="h-8 text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Hero Obsidian</Label>
                <div className="flex items-center gap-1.5">
                  <input type="color" value={heroBgColor} onChange={(e) => setHeroBgColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                  <Input value={heroBgColor} onChange={(e) => setHeroBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Warm Amber Ribbon</Label>
                <div className="flex items-center gap-1.5">
                  <input type="color" value={scribbleColor} onChange={(e) => setScribbleColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                  <Input value={scribbleColor} onChange={(e) => setScribbleColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Warm Linen</Label>
                <div className="flex items-center gap-1.5">
                  <input type="color" value={featureBgColor} onChange={(e) => setFeatureBgColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                  <Input value={featureBgColor} onChange={(e) => setFeatureBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Deep Espresso</Label>
                <div className="flex items-center gap-1.5">
                  <input type="color" value={espressoColor} onChange={(e) => setEspressoColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                  <Input value={espressoColor} onChange={(e) => setEspressoColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Start Line Width <span className="text-primary ml-1 tabular-nums">{minRibbonWidth}px</span>
                </Label>
                <Slider value={[minRibbonWidth]} onValueChange={([v]) => setMinRibbonWidth(v)} min={14} max={56} step={2} />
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
          aria-label="Ribbon Scribble Transition full screen preview"
          className={`fixed inset-0 z-50 overflow-y-auto ${
            viewportMode === "mobile" ? "bg-neutral-950" : "bg-[#09090B]"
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
            <div className="w-full max-w-[390px] mx-auto bg-[#09090B] sm:border-x-[6px] sm:border-neutral-800 shadow-2xl overflow-x-clip">
              <RibbonScribbleTransition
                key={`${key}-fs-mobile`}
                brandName={brandName}
                navCtaLabel={navCtaLabel}
                heroDotTitle={heroDotTitle}
                heroDescription={heroDescription}
                heroCtaLabel={heroCtaLabel}
                featureEyebrow={featureEyebrow}
                featureTitle={featureTitle}
                featureDescription={featureDescription}
                cardKicker={cardKicker}
                cardTitle={cardTitle}
                cardDescription={cardDescription}
                cardCtaLabel={cardCtaLabel}
                heroBgColor={heroBgColor}
                scribbleColor={scribbleColor}
                featureBgColor={featureBgColor}
                espressoColor={espressoColor}
                dotColor={featureBgColor}
                waveLightColor={scribbleColor}
                minRibbonWidth={minRibbonWidth}
                runwayVh={runwayVh}
                forceMobile
                useViewportScroll
              />
            </div>
          ) : (
            <RibbonScribbleTransition
              key={`${key}-fs-desktop`}
              brandName={brandName}
              navCtaLabel={navCtaLabel}
              heroDotTitle={heroDotTitle}
              heroDescription={heroDescription}
              heroCtaLabel={heroCtaLabel}
              featureEyebrow={featureEyebrow}
              featureTitle={featureTitle}
              featureDescription={featureDescription}
              cardKicker={cardKicker}
              cardTitle={cardTitle}
              cardDescription={cardDescription}
              cardCtaLabel={cardCtaLabel}
              heroBgColor={heroBgColor}
              scribbleColor={scribbleColor}
              featureBgColor={featureBgColor}
              espressoColor={espressoColor}
              dotColor={featureBgColor}
              waveLightColor={scribbleColor}
              minRibbonWidth={minRibbonWidth}
              runwayVh={runwayVh}
              useViewportScroll
            />
          )}
        </div>
      )}
    </div>
  );
};

export default RibbonScribbleTransitionPage;
