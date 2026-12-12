import { useState, useEffect } from "react";
import ScribbleWipeTransition from "@/components/animations/ScribbleWipeTransition";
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

const generateScribbleWipeCode = (params: {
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
  dotColor: string;
  waveLightColor: string;
  runwayVh: number;
}) => `import { useState, useEffect, useRef, useCallback } from "react";
import { Menu, X } from "lucide-react";
import CircleMorphButton from "@/components/animations/CircleMorphButton";
import ArrowRevealButton from "@/components/animations/ArrowRevealButton";

export interface ScribbleNavLink {
  label: string;
  href: string;
}

export interface ScribbleWipeTransitionProps {
  brandName?: string;
  navLinks?: ScribbleNavLink[];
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
  dotColor?: string;
  waveLightColor?: string;
  runwayVh?: number;
  className?: string;
}

const DEFAULT_NAV_LINKS: ScribbleNavLink[] = [
  { label: "Work", href: "#work" },
  { label: "Systems", href: "#systems" },
  { label: "Approach", href: "#approach" },
  { label: "Journal", href: "#journal" },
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
  return [255, 90, 0];
};

const DESKTOP_SCRIBBLE_PATH = "M -140 60 C 120 -60, 820 -40, 1140 40 C 1240 80, 40 120, -140 165 C -200 200, 920 150, 1160 220 C 1240 265, 20 285, -140 340 C -210 385, 940 330, 1160 400 C 1240 445, 30 470, -140 530 C -200 570, 900 535, 1180 610";
const MOBILE_SCRIBBLE_PATH = "M -90 40 C 100 -40, 360 -20, 490 60 C 540 120, 0 135, -90 190 C -130 235, 380 215, 490 290 C 540 345, -10 365, -90 430 C -130 480, 390 465, 490 545 C 540 600, -10 615, -90 680 C -120 730, 360 710, 500 780";

export const ScribbleWipeTransition = ({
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
  dotColor = ${JSON.stringify(params.dotColor)},
  waveLightColor = ${JSON.stringify(params.waveLightColor)},
  runwayVh = ${params.runwayVh},
  className = "",
}: ScribbleWipeTransitionProps) => {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scribblePathRef = useRef<SVGPathElement | null>(null);

  const [progress, setProgress] = useState(0);
  const [containerWidth, setContainerWidth] = useState(1120);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState(navLinks[0]?.label ?? "Work");
  const [pathLength, setPathLength] = useState(8200);
  const dotsRef = useRef<Array<{ hx: number; hy: number; x: number; y: number; phaseOffset: number }>>([]);
  const canvasDimsRef = useRef({ width: 820, height: 210 });
  const pointerRef = useRef({ targetX: -9999, targetY: -9999, x: -9999, y: -9999, active: false, strength: 0, vx: 0, vy: 0 });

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
    const p = scribblePathRef.current;
    if (!p) return;
    try { const len = p.getTotalLength(); if (len > 0) setPathLength(len); } catch {}
  }, [isMobile]);

  const buildHeroDots = useCallback(() => {
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const width = Math.max(260, Math.round(wrap.clientWidth));
    const displayText = (heroDotTitle || "PRO UI").trim() || "PRO UI";
    const step = isMobile ? 5.1 : 8.2;
    const height = isMobile ? Math.max(112, Math.round(width * 0.33)) : Math.max(168, Math.min(250, Math.round(width * 0.23)));
    canvasDimsRef.current = { width, height };
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = \`\${width}px\`;
    canvas.style.height = \`\${height}px\`;
    const offscreen = document.createElement("canvas");
    offscreen.width = width; offscreen.height = height;
    const octx = offscreen.getContext("2d");
    if (!octx) return;
    octx.fillStyle = "#FFFFFF";
    octx.textAlign = "center";
    octx.textBaseline = "middle";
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

  const scribbleInT = smoothstep((progress - 0.04) / 0.46);
  const scribbleOutT = smoothstep((progress - 0.54) / 0.41);
  const showFeatureLayer = progress >= 0.51;
  const dashOffset = progress <= 0.52 ? pathLength * (1 - scribbleInT) : -pathLength * scribbleOutT;

  return (
    <div ref={runwayRef} style={{ height: \`\${runwayVh}vh\` }} className={\`relative w-full select-none \${className}\`}>
      <div ref={stageRef} className="sticky top-0 w-full h-screen overflow-hidden">
        <header className="absolute left-0 right-0 top-5 px-6 md:px-10 z-30 flex justify-center pointer-events-none">
          <div className="pointer-events-auto w-full max-w-[1040px] rounded-full border border-white/15 bg-[#16161A]/90 backdrop-blur-md px-6 py-3 flex items-center justify-between gap-4 shadow-xl">
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-white">{brandName}</span>
            {!isMobile && (
              <nav className="flex items-center gap-7">
                {navLinks.map((item) => (
                  <button key={item.label} type="button" onClick={() => setActiveNav(item.label)} className={\`text-sm font-medium transition-colors \${activeNav === item.label ? "text-[#FF9E00]" : "text-zinc-300 hover:text-white"}\`}>
                    {item.label}
                  </button>
                ))}
              </nav>
            )}
            <div className="flex items-center gap-2">
              <button type="button" className="rounded-full bg-[#FF5A00] text-white font-semibold text-xs sm:text-sm px-4 py-2">{navCtaLabel}</button>
              {isMobile && (
                <button type="button" onClick={() => setMobileMenuOpen((v) => !v)} className="w-9 h-9 rounded-full border border-white/15 bg-white/10 text-white flex items-center justify-center">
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
          <p className="mt-5 text-[#D6D3CD] text-center max-w-xl">{heroDescription}</p>
          <div className="mt-7"><CircleMorphButton label={heroCtaLabel} buttonColor="#FF5A00" textColor="#0A0A0B" circleColor="#FFFFFF" size={isMobile ? "sm" : "md"} /></div>
        </section>

        <section style={{ backgroundColor: featureBgColor, opacity: showFeatureLayer ? 1 : 0, pointerEvents: showFeatureLayer ? "auto" : "none" }} className="absolute inset-0 z-10 flex items-center justify-center px-6 md:px-14 pt-24 pb-10">
          <div className="w-full max-w-[1120px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
            <div className="md:col-span-5 space-y-4">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#D94A00]">{featureEyebrow}</p>
              <h2 className="text-3xl lg:text-[42px] font-extrabold tracking-[-0.03em] leading-[1.08] text-[#121215]">{featureTitle}</h2>
              <p className="text-[#4A443F] leading-relaxed">{featureDescription}</p>
            </div>
            <div className="md:col-span-7 rounded-[28px] border border-black/10 bg-white p-8 lg:p-11 shadow-xl space-y-6">
              <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#5C554F]">{cardKicker}</span>
              <h3 className="text-2xl lg:text-[32px] font-bold tracking-[-0.025em] text-[#121215]">{cardTitle}</h3>
              <p className="text-[#554E48] leading-relaxed">{cardDescription}</p>
              <ArrowRevealButton label={cardCtaLabel} buttonColor="#0D0D0F" textColor="#FFFFFF" size={isMobile ? "sm" : "md"} />
            </div>
          </div>
        </section>

        <svg viewBox={isMobile ? "0 0 400 720" : "0 0 1000 600"} preserveAspectRatio="none" aria-hidden="true" style={{ opacity: progress > 0.025 && progress < 0.975 ? 1 : 0 }} className="absolute inset-0 w-full h-full z-20 pointer-events-none">
          <path ref={scribblePathRef} d={isMobile ? MOBILE_SCRIBBLE_PATH : DESKTOP_SCRIBBLE_PATH} fill="none" stroke={scribbleColor} strokeWidth={isMobile ? 235 : 225} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={\`\${pathLength} \${pathLength * 2}\`} strokeDashoffset={dashOffset} />
        </svg>
      </div>
    </div>
  );
};

export default ScribbleWipeTransition;`;

const propsData = [
  { name: "brandName", type: "string", default: '"Kinetix"', description: "Wordmark displayed inside the persistent floating rounded navbar." },
  { name: "heroDotTitle", type: "string", default: '"PRO UI"', description: "Hero headline rendered as interactive ocean-ripple dot-matrix typography." },
  { name: "heroDescription", type: "string", default: '"Expressive scroll-driven..."', description: "Body copy centered below the dot-matrix hero title." },
  { name: "heroCtaLabel", type: "string", default: '"Explore work"', description: "Label inside the hero CircleMorphButton CTA." },
  { name: "featureTitle", type: "string", default: '"One sweeping stroke..."', description: "Left-column headline uncovered in the Warm Cream feature band." },
  { name: "cardTitle", type: "string", default: '"Ready for desktop..."', description: "Primary title inside the large architectural feature card." },
  { name: "cardCtaLabel", type: "string", default: '"Inspect system"', description: "Label inside the ArrowRevealButton embedded in the feature card." },
  { name: "scribbleColor", type: "string", default: '"#FF5A00"', description: "Stroke color of the full-viewport SVG scribble wipe." },
  { name: "runwayVh", type: "number", default: "260", description: "Vertical scroll distance governing scribble paint-in and reveal speed." },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "React 18+ and lucide-react for mobile menu toggles — zero external animation libraries.",
  tailwind: "Works cleanly with Tailwind CSS v3 & v4 utility classes and custom radius tokens.",
  fontsAndAliases: "Uses Plus Jakarta Sans with standard @/* imports and Canvas 2D dot-matrix sampling.",
  frameworks: "Ready for Vite, Next.js App Router, and responsive mobile-first layouts.",
};

const OVERVIEW_FAQS = [
  {
    question: "How does the scribble wipe cover both desktop and 390px mobile without gaps?",
    answer: "ScribbleWipeTransition swaps between tuned landscape and portrait SVG viewBoxes with overlapping round-capped Bezier strokes so both wide screens and narrow phones fill 100% cleanly before clearing to the next section.",
  },
  {
    question: "Why keep the floating navbar outside the hero and feature layers?",
    answer: "Mounting the large rounded navbar at z-30 directly inside the sticky stage keeps navigation anchored smoothly overhead while the dot-matrix hero transitions underneath to the Warm Cream feature card.",
  },
];

const ScribbleWipeTransitionPage = () => {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  const [brandName, setBrandName] = useState("Kinetix");
  const [navCtaLabel, setNavCtaLabel] = useState("Get access");
  const [heroDotTitle, setHeroDotTitle] = useState("PRO UI");
  const [heroDescription, setHeroDescription] = useState(
    "Expressive scroll-driven transitions crafted with pure React, SVG geometry, and responsive dot-matrix light physics."
  );
  const [heroCtaLabel, setHeroCtaLabel] = useState("Explore work");
  const [featureEyebrow, setFeatureEyebrow] = useState("02 · REVEALED LAYER");
  const [featureTitle, setFeatureTitle] = useState(
    "One sweeping stroke bridges dark craft to bright clarity."
  );
  const [featureDescription, setFeatureDescription] = useState(
    "As visitors scroll down, a thick hand-tuned SVG brush scribble fills the frame in vivid vermilion and cleanly clears out to uncover the next editorial band while keeping your floating navigation anchored."
  );
  const [cardKicker, setCardKicker] = useState("Interactive System");
  const [cardTitle, setCardTitle] = useState(
    "Ready for desktop, touchscreens, and full-bleed stages."
  );
  const [cardDescription, setCardDescription] = useState(
    "Every transition path recalculates smoothly across aspect ratios so fast flicks, reverse scrolling, and 390px viewports stay crisp at 60fps."
  );
  const [cardCtaLabel, setCardCtaLabel] = useState("Inspect system");
  const [heroBgColor, setHeroBgColor] = useState("#0A0A0B");
  const [scribbleColor, setScribbleColor] = useState("#FF5A00");
  const [featureBgColor, setFeatureBgColor] = useState("#FBF2EB");
  const [dotColor, setDotColor] = useState("#F4F0EC");
  const [waveLightColor, setWaveLightColor] = useState("#FF9E00");
  const [runwayVh, setRunwayVh] = useState(260);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Scribble Wipe Transition — Pro Section Transition | AnimateKit UI";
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
    setBrandName("Kinetix");
    setNavCtaLabel("Get access");
    setHeroDotTitle("PRO UI");
    setHeroDescription(
      "Expressive scroll-driven transitions crafted with pure React, SVG geometry, and responsive dot-matrix light physics."
    );
    setHeroCtaLabel("Explore work");
    setFeatureEyebrow("02 · REVEALED LAYER");
    setFeatureTitle("One sweeping stroke bridges dark craft to bright clarity.");
    setFeatureDescription(
      "As visitors scroll down, a thick hand-tuned SVG brush scribble fills the frame in vivid vermilion and cleanly clears out to uncover the next editorial band while keeping your floating navigation anchored."
    );
    setCardKicker("Interactive System");
    setCardTitle("Ready for desktop, touchscreens, and full-bleed stages.");
    setCardDescription(
      "Every transition path recalculates smoothly across aspect ratios so fast flicks, reverse scrolling, and 390px viewports stay crisp at 60fps."
    );
    setCardCtaLabel("Inspect system");
    setHeroBgColor("#0A0A0B");
    setScribbleColor("#FF5A00");
    setFeatureBgColor("#FBF2EB");
    setDotColor("#F4F0EC");
    setWaveLightColor("#FF9E00");
    setRunwayVh(260);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">
          Section Transitions
        </p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Scribble Wipe Transition</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Scroll-scrubbed full-screen brush wipe transitioning smoothly from an Obsidian dot-matrix Hero (with floating pill navbar &amp; Circle Morph Button) into a Warm Cream feature card powered by Arrow Reveal Button.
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
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#0A0A0B]">
                <ScribbleWipeTransition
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
                  dotColor={dotColor}
                  waveLightColor={waveLightColor}
                  runwayVh={runwayVh}
                  forceMobile
                />
              </div>
            ) : (
              <ScribbleWipeTransition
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
                dotColor={dotColor}
                waveLightColor={waveLightColor}
                runwayVh={runwayVh}
              />
            )}
          </PreviewFrame>
        ) : (
          <div className="space-y-6">
            <CodeBlock
              code={generateScribbleWipeCode({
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
                dotColor,
                waveLightColor,
                runwayVh,
              })}
              language="tsx"
            />

            <div className="space-y-4 pt-2">
              <div className="space-y-1">
                <p className="text-[10px] font-mono uppercase tracking-widest text-primary">
                  Companion Button Components (Save Alongside Component)
                </p>
                <p className="text-xs text-[#B5B5BD] max-w-2xl leading-relaxed">
                  Copy these two companion CTA components to the exact paths imported above for the Obsidian Hero and Warm Cream Feature card.
                </p>
              </div>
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
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              lowerTab === "overview"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lowerTab === "customize"}
            onClick={() => setLowerTab("customize")}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              lowerTab === "customize"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
            }`}
          >
            Customize
          </button>
        </div>
      </div>

      {lowerTab === "overview" ? (
        <ProOverviewSection
          kicker="Scroll Scribble Sweep + Dot-Matrix Hero"
          title="Scribble Wipe Transition — Scroll-Driven Full-Screen Ink Wipe"
          description="Opens on a persistent rounded pill navigation bar and interactive ocean-ripple dot-matrix title before painting a vivid SVG scribble across the viewport and sweeping smoothly out to uncover a Warm Cream feature card."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                Customize Scribble Wipe Transition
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
                <Label className="text-xs text-muted-foreground">Feature Eyebrow</Label>
                <Input value={featureEyebrow} onChange={(e) => setFeatureEyebrow(e.target.value)} maxLength={32} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Feature Heading</Label>
                <Input value={featureTitle} onChange={(e) => setFeatureTitle(e.target.value)} maxLength={90} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Feature Description</Label>
                <Input value={featureDescription} onChange={(e) => setFeatureDescription(e.target.value)} maxLength={200} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Card Kicker</Label>
                <Input value={cardKicker} onChange={(e) => setCardKicker(e.target.value)} maxLength={32} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Card Arrow Reveal CTA</Label>
                <Input value={cardCtaLabel} onChange={(e) => setCardCtaLabel(e.target.value)} maxLength={28} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Card Heading</Label>
                <Input value={cardTitle} onChange={(e) => setCardTitle(e.target.value)} maxLength={90} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Card Description</Label>
                <Input value={cardDescription} onChange={(e) => setCardDescription(e.target.value)} maxLength={160} className="h-8 text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Hero Obsidian</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={heroBgColor} onChange={(e) => setHeroBgColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={heroBgColor} onChange={(e) => setHeroBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Scribble Stroke</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={scribbleColor} onChange={(e) => setScribbleColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={scribbleColor} onChange={(e) => setScribbleColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Feature Cream</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={featureBgColor} onChange={(e) => setFeatureBgColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={featureBgColor} onChange={(e) => setFeatureBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Scroll Runway <span className="text-primary ml-1 tabular-nums">{runwayVh}vh</span>
                </Label>
                <Slider value={[runwayVh]} onValueChange={([v]) => setRunwayVh(v)} min={180} max={420} step={20} />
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
          aria-label="Scribble Wipe Transition full screen preview"
          className={`fixed inset-0 z-50 overflow-y-auto ${
            viewportMode === "mobile" ? "bg-neutral-950" : "bg-[#0A0A0B]"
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
            <div className="w-full max-w-[390px] mx-auto bg-[#0A0A0B] sm:border-x-[6px] sm:border-neutral-800 shadow-2xl overflow-x-clip">
              <ScribbleWipeTransition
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
                dotColor={dotColor}
                waveLightColor={waveLightColor}
                runwayVh={runwayVh}
                forceMobile
                useViewportScroll
              />
            </div>
          ) : (
            <ScribbleWipeTransition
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
              dotColor={dotColor}
              waveLightColor={waveLightColor}
              runwayVh={runwayVh}
              useViewportScroll
            />
          )}
        </div>
      )}
    </div>
  );
};

export default ScribbleWipeTransitionPage;
