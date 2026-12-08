import { useState, useEffect } from "react";
import DotMatrixWaveFooter, {
  DEFAULT_DOT_FOOTER_MENU_LINKS,
  DEFAULT_DOT_FOOTER_SOCIAL_LINKS,
  DotMatrixFooterLink,
} from "@/components/animations/DotMatrixWaveFooter";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw } from "lucide-react";

const generateDotMatrixFooterCode = (params: {
  headline: string;
  ctaLabel: string;
  email: string;
  bigWordmark: string;
  bgColor: string;
  gridColor: string;
  dotColor: string;
  waveLightColor: string;
  ctaBgColor: string;
  dotSize: number;
  dotGap: number;
  waveIntensity: number;
  menuLinks: DotMatrixFooterLink[];
  socialLinks: DotMatrixFooterLink[];
}) => `import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowUpRight, ArrowUp } from "lucide-react";

export interface DotMatrixFooterLink {
  label: string;
  href: string;
}

export interface DotMatrixWaveFooterProps {
  headline?: string;
  ctaLabel?: string;
  ctaHref?: string;
  emailLabel?: string;
  email?: string;
  menuHeading?: string;
  menuLinks?: DotMatrixFooterLink[];
  hoursTitle?: string;
  hoursValue?: string;
  socialLinks?: DotMatrixFooterLink[];
  taglineLine1?: string;
  taglineLine2?: string;
  locationLine1?: string;
  locationLine2?: string;
  copyrightText?: string;
  bigWordmark?: string;
  bgColor?: string;
  gridColor?: string;
  dotColor?: string;
  waveLightColor?: string;
  ctaBgColor?: string;
  dotSize?: number;
  dotGap?: number;
  waveIntensity?: number;
  className?: string;
}

interface MatrixDot {
  hx: number;
  hy: number;
  x: number;
  y: number;
  phaseOffset: number;
}

const DEFAULT_MENU: DotMatrixFooterLink[] = ${JSON.stringify(params.menuLinks, null, 2)};
const DEFAULT_SOCIALS: DotMatrixFooterLink[] = ${JSON.stringify(params.socialLinks, null, 2)};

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

const CircleFloodCta = ({
  label,
  buttonColor,
  onClick,
}: {
  label: string;
  buttonColor: string;
  onClick?: () => void;
}) => {
  const ref = useRef<HTMLButtonElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [width, setWidth] = useState(148);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [label]);

  const scale = Math.max(5.5, (width * 2.2) / 30);

  return (
    <button
      ref={ref}
      type="button"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      style={{ backgroundColor: buttonColor, borderColor: buttonColor }}
      className="relative overflow-hidden rounded-full border h-[40px] pl-4 pr-[4px] gap-3 inline-flex items-center justify-between text-[#0A0A0B] whitespace-nowrap shrink-0 cursor-pointer"
    >
      <span
        aria-hidden="true"
        style={{
          width: "30px",
          height: "30px",
          right: "4px",
          top: "50%",
          backgroundColor: "#F4F0EC",
          transform: hovered ? \`translate3d(0, -50%, 0) scale(\${scale.toFixed(2)})\` : "translate3d(0, -50%, 0) scale(1)",
          transition: "transform 850ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="pointer-events-none absolute rounded-full z-0"
      />
      <span className="relative z-10 text-[13px] font-semibold tracking-[-0.015em] leading-none">{label}</span>
      <span aria-hidden="true" className="relative z-10 w-[30px] h-[30px] rounded-full flex items-center justify-center shrink-0">
        <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300" style={{ transform: hovered ? "translate3d(1.5px, -1.5px, 0)" : "none" }} />
      </span>
    </button>
  );
};

export const DotMatrixWaveFooter = ({
  headline = ${JSON.stringify(params.headline)},
  ctaLabel = ${JSON.stringify(params.ctaLabel)},
  ctaHref = "#pro",
  emailLabel = "Email us",
  email = ${JSON.stringify(params.email)},
  menuHeading = "Main Menu",
  menuLinks = DEFAULT_MENU,
  hoursTitle = "Monday–Friday",
  hoursValue = "10:00 – 17:00",
  socialLinks = DEFAULT_SOCIALS,
  taglineLine1 = "Handmade for web.",
  taglineLine2 = "Built with liquid motion",
  locationLine1 = "Animate UI",
  locationLine2 = "Worldwide",
  copyrightText = "© Copyright 2026 - Animate UI",
  bigWordmark = ${JSON.stringify(params.bigWordmark)},
  bgColor = ${JSON.stringify(params.bgColor)},
  gridColor = ${JSON.stringify(params.gridColor)},
  dotColor = ${JSON.stringify(params.dotColor)},
  waveLightColor = ${JSON.stringify(params.waveLightColor)},
  ctaBgColor = ${JSON.stringify(params.ctaBgColor)},
  dotSize = ${params.dotSize},
  dotGap = ${params.dotGap},
  waveIntensity = ${params.waveIntensity},
  className = "",
}: DotMatrixWaveFooterProps) => {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [footerWidth, setFooterWidth] = useState(1080);

  const footerRef = useRef<HTMLElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const dotsRef = useRef<MatrixDot[]>([]);
  const canvasDimsRef = useRef({ width: 1000, height: 260 });
  const pointerRef = useRef({ targetX: -9999, targetY: -9999, x: -9999, y: -9999, active: false, strength: 0, vx: 0, vy: 0 });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    const updateWidth = () => { if (el.clientWidth > 0) setFooterWidth(el.clientWidth); };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isMobile = footerWidth < 720;

  const buildDotMatrix = useCallback(() => {
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const width = Math.max(280, Math.round(wrap.clientWidth));
    const displayText = (bigWordmark || "PRO UI").trim() || "PRO UI";
    const step = isMobile ? Math.max(4.6, Math.min(7.5, dotGap * 0.66)) : Math.max(5.5, Math.min(13, dotGap));
    const height = isMobile ? Math.max(118, Math.round(width * 0.34)) : Math.max(190, Math.min(310, Math.round(width * 0.235)));
    canvasDimsRef.current = { width, height };

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = \`\${width}px\`;
    canvas.style.height = \`\${height}px\`;

    const offscreen = document.createElement("canvas");
    offscreen.width = width;
    offscreen.height = height;
    const octx = offscreen.getContext("2d");
    if (!octx) return;

    octx.fillStyle = "#FFFFFF";
    octx.textAlign = "center";
    octx.textBaseline = "middle";
    let fontPx = Math.round(height * 0.94);
    const family = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
    octx.font = \`800 \${fontPx}px \${family}\`;
    const measured = octx.measureText(displayText).width;
    if (measured > width * 0.96 && measured > 0) {
      fontPx = Math.max(32, Math.floor(fontPx * ((width * 0.96) / measured)));
      octx.font = \`800 \${fontPx}px \${family}\`;
    }
    octx.fillText(displayText, width / 2, height * 0.54);

    const imgData = octx.getImageData(0, 0, width, height).data;
    const nextDots: MatrixDot[] = [];
    const cols = Math.floor(width / step);
    const rows = Math.floor(height / step);
    const xPad = (width - cols * step) * 0.5 + step * 0.5;
    const yPad = (height - rows * step) * 0.5 + step * 0.5;

    for (let r = 0; r < rows; r++) {
      const py = Math.round(yPad + r * step);
      if (py < 0 || py >= height) continue;
      for (let c = 0; c < cols; c++) {
        const px = Math.round(xPad + c * step);
        if (px < 0 || px >= width) continue;
        if (imgData[(py * width + px) * 4 + 3] > 118) {
          nextDots.push({ hx: px, hy: py, x: px, y: py, phaseOffset: c * 0.14 + r * 0.08 });
        }
      }
    }
    dotsRef.current = nextDots;
  }, [bigWordmark, dotGap, isMobile]);

  useEffect(() => {
    let mounted = true;
    const runBuild = () => { if (mounted) buildDotMatrix(); };
    runBuild();
    document.fonts?.ready?.then(runBuild).catch(() => {});
    const wrap = canvasWrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(runBuild);
    ro.observe(wrap);
    return () => { mounted = false; ro.disconnect(); };
  }, [buildDotMatrix]);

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
        const prevX = ptr.x < -500 ? ptr.targetX : ptr.x;
        const prevY = ptr.y < -500 ? ptr.targetY : ptr.y;
        ptr.x = prevX + (ptr.targetX - prevX) * 0.18;
        ptr.y = prevY + (ptr.targetY - prevY) * 0.18;
        ptr.vx = (ptr.targetX - prevX) * 0.18;
        ptr.vy = (ptr.targetY - prevY) * 0.18;
      }

      const radius = (isMobile ? 96 : 148) * Math.max(0.75, Math.min(1.4, waveIntensity));
      const baseRadius = isMobile ? Math.max(1.6, dotSize * 0.62) : dotSize;
      const dots = dotsRef.current;

      if (ptr.strength > 0.02 && ptr.x > -400) {
        const aura = ctx.createRadialGradient(ptr.x, ptr.y, 4, ptr.x, ptr.y, radius * 0.92);
        aura.addColorStop(0, \`rgba(\${lightRgb[0]}, \${lightRgb[1]}, \${lightRgb[2]}, \${(0.22 * ptr.strength).toFixed(3)})\`);
        aura.addColorStop(0.5, \`rgba(\${lightRgb[0]}, \${lightRgb[1]}, \${lightRgb[2]}, \${(0.08 * ptr.strength).toFixed(3)})\`);
        aura.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, width, height);
      }

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        let targetX = dot.hx; let targetY = dot.hy; let heat = 0; let rScale = 1;
        if (!reducedMotion && ptr.strength > 0.008 && ptr.x > -400) {
          const dx = dot.hx - ptr.x; const dy = dot.hy - ptr.y;
          const dist = Math.hypot(dx, dy);
          if (dist < radius) {
            const norm = 1 - dist / radius;
            const envelope = norm * norm * (3 - 2 * norm) * ptr.strength;
            const oceanWave = Math.sin(dist * 0.055 - t * 4.4 + dot.phaseOffset * 0.15);
            const swell = Math.cos(dot.hx * 0.024 - t * 2.3) * 0.45 + 0.55;
            const nx = dist > 0.001 ? dx / dist : 0; const ny = dist > 0.001 ? dy / dist : 0;
            const pushDist = envelope * waveIntensity * ((isMobile ? 11 : 18) * (0.45 + 0.55 * swell) + oceanWave * (isMobile ? 5.5 : 8.5));
            const tangentialLift = envelope * waveIntensity * Math.sin(t * 3.1 + dot.phaseOffset) * (isMobile ? 2.4 : 4.2);
            targetX = dot.hx + nx * pushDist + ptr.vx * envelope * 0.45;
            targetY = dot.hy + ny * pushDist + tangentialLift + ptr.vy * envelope * 0.45;
            heat = Math.min(1, envelope * (0.72 + 0.28 * (oceanWave * 0.5 + 0.5)) * 1.18);
            rScale = 1 + envelope * (0.28 + 0.18 * oceanWave);
          }
        }
        dot.x += (targetX - dot.x) * 0.14; dot.y += (targetY - dot.y) * 0.14;
        ctx.fillStyle = \`rgb(\${Math.round(baseRgb[0] + (lightRgb[0] - baseRgb[0]) * heat)}, \${Math.round(baseRgb[1] + (lightRgb[1] - baseRgb[1]) * heat)}, \${Math.round(baseRgb[2] + (lightRgb[2] - baseRgb[2]) * heat)})\`;
        ctx.beginPath(); ctx.arc(dot.x, dot.y, baseRadius * rScale, 0, Math.PI * 2); ctx.fill();
      }
      rafId = requestAnimationFrame(renderFrame);
    };
    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [dotColor, dotSize, isMobile, reducedMotion, waveIntensity, waveLightColor]);

  const [gr, gg, gb] = parseHexRgb(gridColor);
  const gridLineRgba = \`rgba(\${gr}, \${gg}, \${gb}, 0.085)\`;
  const dividerLineRgba = \`rgba(\${gr}, \${gg}, \${gb}, 0.22)\`;

  return (
    <footer
      ref={footerRef}
      style={{
        backgroundColor: bgColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
        backgroundImage: \`linear-gradient(to right, \${gridLineRgba} 1px, transparent 1px), linear-gradient(to bottom, \${gridLineRgba} 1px, transparent 1px)\`,
        backgroundSize: isMobile ? "56px 56px" : "84px 84px",
      }}
      className={\`relative w-full overflow-hidden text-white select-none \${isMobile ? "px-5 pt-9 pb-5" : "px-8 sm:px-12 pt-11 sm:pt-14 pb-6"} \${className}\`}
    >
      <div className="relative z-10 max-w-[1380px] mx-auto">
        <div className={isMobile ? "flex flex-col gap-9" : "grid grid-cols-12 gap-8 items-start"}>
          <div className={isMobile ? "space-y-6" : "col-span-6 space-y-10"}>
            <div className="space-y-5">
              <h2 className={\`\${isMobile ? "text-[30px] leading-[1.06] max-w-[310px]" : "text-[40px] lg:text-[46px] leading-[1.03] max-w-[460px]"} font-semibold tracking-[-0.03em] text-white\`}>{headline}</h2>
              <CircleFloodCta label={ctaLabel} buttonColor={ctaBgColor} onClick={() => { if (!ctaHref.startsWith("#")) window.location.href = ctaHref; }} />
            </div>
            <div className="space-y-0.5">
              <p className="text-[12px] text-[#F4F0EC]/65">{emailLabel}</p>
              <a href={\`mailto:\${email}\`} className="inline-block text-[14px] sm:text-[15px] font-medium text-white hover:text-[#FF9E00] transition-colors">{email}</a>
            </div>
          </div>

          <div className={isMobile ? "space-y-8" : "col-span-6 flex flex-col justify-between min-h-[270px]"}>
            <div className={isMobile ? "grid grid-cols-2 gap-6" : "grid grid-cols-3 gap-6"}>
              <div className="space-y-3">
                <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#F4F0EC]/55">{menuHeading}</p>
                <ul className="space-y-1.5">
                  {menuLinks.map((link) => (
                    <li key={link.label}><a href={link.href} className="inline-block text-[14px] font-semibold text-white hover:translate-x-1 hover:text-[#FF9E00] transition-all">{link.label}</a></li>
                  ))}
                </ul>
              </div>
              <div className="text-[12px] font-medium text-[#F4F0EC]/75 leading-[1.5]">
                <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#F4F0EC]/55 mb-2.5">Studio Hours</p>
                <p>{hoursTitle}</p>
                <p className="tabular-nums text-white">{hoursValue}</p>
              </div>
              <div className={isMobile ? "col-span-2 flex flex-wrap gap-6" : "space-y-2 justify-self-end"}>
                <p className="w-full text-[11px] font-mono uppercase tracking-[0.14em] text-[#F4F0EC]/55 mb-1">Connect</p>
                {socialLinks.map((soc) => (
                  <div key={soc.label}><a href={soc.href} className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-white hover:text-[#FF9E00] transition-colors"><span>{soc.label}</span><ArrowUpRight className="w-3.5 h-3.5" /></a></div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 items-end pt-2">
              <div className="sm:col-span-2 text-[12px] sm:text-[13px] font-medium text-[#F4F0EC]/85 leading-[1.4]"><p>{taglineLine1}</p><p>{taglineLine2}</p></div>
              <div className="text-[12px] sm:text-[13px] font-medium text-[#F4F0EC]/85 leading-[1.4] sm:justify-self-end"><p>{locationLine1}</p><p>{locationLine2}</p></div>
            </div>
          </div>
        </div>

        <div style={{ borderColor: dividerLineRgba }} className={\`\${isMobile ? "mt-10 pt-4" : "mt-12 pt-4"} border-t flex items-center justify-between gap-4\`}>
          <p className="text-[11px] font-mono tracking-[0.06em] text-[#F4F0EC]/70">{copyrightText}</p>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#F4F0EC]/75 hover:text-[#FF9E00] cursor-pointer">
            <span>Back to top</span><ArrowUp className="w-3 h-3" />
          </button>
        </div>

        <div
          ref={canvasWrapRef}
          onPointerMove={(e) => { const rect = canvasWrapRef.current?.getBoundingClientRect(); if (!rect) return; pointerRef.current.targetX = e.clientX - rect.left; pointerRef.current.targetY = e.clientY - rect.top; pointerRef.current.active = true; }}
          onPointerLeave={() => { pointerRef.current.active = false; }}
          className="relative w-full mt-5 sm:mt-7 cursor-crosshair touch-pan-y"
        >
          <canvas ref={canvasRef} className="block w-full" />
        </div>
      </div>
    </footer>
  );
};

export default DotMatrixWaveFooter;`;

const propsData = [
  { name: "headline", type: "string", default: '"Lightweight React & Tailwind CSS Animated UI"', description: "Primary headline in the left quadrant inherited from Liquid Rise Footer" },
  { name: "ctaLabel", type: "string", default: '"Explore Pro"', description: "Warm Amber Circle Flood CTA pill button label" },
  { name: "email", type: "string", default: '"hello@animateui.xyz"', description: "Direct contact email displayed below the primary action" },
  { name: "bigWordmark", type: "string", default: '"PRO UI"', description: "Uppercase text sampled dynamically into the interactive circular dot matrix" },
  { name: "bgColor", type: "string", default: '"#0A0A0B"', description: "Deep obsidian black canvas replacing the orange backdrop" },
  { name: "gridColor", type: "string", default: '"#F4F0EC"', description: "Warm ivory color used for background hairline grid squares and divider bar" },
  { name: "dotColor", type: "string", default: '"#F4F0EC"', description: "Resting circular matrix dot color across the wordmark" },
  { name: "waveLightColor", type: "string", default: '"#FF9E00"', description: "Warm Amber wave highlight light illuminating displaced ocean-ripple dots" },
  { name: "dotSize", type: "number", default: "3.1", description: "Base dot circle radius in logical pixels (1.8 – 4.5)" },
  { name: "dotGap", type: "number", default: "8.4", description: "Grid spacing in pixels between sampled letter matrix columns and rows" },
  { name: "waveIntensity", type: "number", default: "1.0", description: "Ocean-wave displacement amplitude and light field radius multiplier (0.5 – 1.8)" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "lucide-react for ArrowUpRight and ArrowUp icons; runs the dot-matrix fluid ripple simulation on native HTML5 Canvas.",
  tailwind: "Works cleanly with Tailwind CSS v3.4+ and v4 utility classes.",
  fontsAndAliases: "Load Plus Jakarta Sans (Google Fonts) for heavy geometric sampling and matching footer editorial columns.",
  frameworks: "Built for React 18/19 + TypeScript with high-DPI ResizeObserver canvas rescaling.",
};

const OVERVIEW_FAQS = [
  {
    question: "How does hovering or swiping create the ocean wave light across PRO UI?",
    answer:
      "The wordmark text is sampled offscreen into thousands of aligned circular matrix dots. Pointer coordinates drive a smooth radial spring displacement paired with concentric harmonic sine waves and a Warm Amber (#FF9E00) light gradient, so dots part gently like ocean water and glow as you glide across the letters.",
  },
  {
    question: "Can I type custom brand words instead of PRO UI?",
    answer:
      "Yes. Any string entered under Giant Dot Wordmark in the Customize tab automatically re-samples the glyph bitmap to fit edge-to-edge on both desktop and 390px mobile viewports.",
  },
  {
    question: "Does it respect reduced motion preferences?",
    answer:
      "Yes. When prefers-reduced-motion is enabled, the dots remain stationary in crisp alignment and only show a gentle Warm Amber hover tint without fluid displacement.",
  },
  {
    question: "Is Dot Matrix Wave Footer free?",
    answer:
      "No — Dot Matrix Wave Footer is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const DotMatrixWaveFooterPage = () => {
  const [headline, setHeadline] = useState("Lightweight React & Tailwind CSS Animated UI");
  const [ctaLabel, setCtaLabel] = useState("Explore Pro");
  const [email, setEmail] = useState("hello@animateui.xyz");
  const [bigWordmark, setBigWordmark] = useState("PRO UI");
  const [bgColor, setBgColor] = useState("#0A0A0B");
  const [gridColor, setGridColor] = useState("#F4F0EC");
  const [dotColor, setDotColor] = useState("#F4F0EC");
  const [waveLightColor, setWaveLightColor] = useState("#FF9E00");
  const [ctaBgColor, setCtaBgColor] = useState("#FF9E00");
  const [dotSize, setDotSize] = useState(3.1);
  const [dotGap, setDotGap] = useState(8.4);
  const [waveIntensity, setWaveIntensity] = useState(1.0);
  const [menuLinks] = useState<DotMatrixFooterLink[]>(DEFAULT_DOT_FOOTER_MENU_LINKS);
  const [socialLinks] = useState<DotMatrixFooterLink[]>(DEFAULT_DOT_FOOTER_SOCIAL_LINKS);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Dot Matrix Wave Footer — Interactive Ocean Ripple Typography | AnimateKit";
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
    setHeadline("Lightweight React & Tailwind CSS Animated UI");
    setCtaLabel("Explore Pro");
    setEmail("hello@animateui.xyz");
    setBigWordmark("PRO UI");
    setBgColor("#0A0A0B");
    setGridColor("#F4F0EC");
    setDotColor("#F4F0EC");
    setWaveLightColor("#FF9E00");
    setCtaBgColor("#FF9E00");
    setDotSize(3.1);
    setDotGap(8.4);
    setWaveIntensity(1.0);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Sections</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Dot Matrix Wave Footer</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Obsidian black studio footer ruled with crisp #F4F0EC architectural grid lines and an interactive dot-matrix wordmark where cursor movement sends smooth ocean ripples and Warm Amber wave light across the dotted glyphs.
        </p>
      </div>

      {/* Preview / Code + Viewport Switcher */}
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

      {/* Preview Canvas or Footer-Only Code Export */}
      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame onReload={() => setKey((k) => k + 1)}>
            {viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#0A0A0B]">
                <DotMatrixWaveFooter
                  key={`${key}-mobile`}
                  headline={headline}
                  ctaLabel={ctaLabel}
                  email={email}
                  bigWordmark={bigWordmark}
                  bgColor={bgColor}
                  gridColor={gridColor}
                  dotColor={dotColor}
                  waveLightColor={waveLightColor}
                  ctaBgColor={ctaBgColor}
                  dotSize={dotSize}
                  dotGap={dotGap}
                  waveIntensity={waveIntensity}
                  menuLinks={menuLinks}
                  socialLinks={socialLinks}
                  showScrollLeadIn={false}
                  forceMobile
                  className="rounded-none border-0"
                />
              </div>
            ) : (
              <DotMatrixWaveFooter
                key={`${key}-desktop`}
                headline={headline}
                ctaLabel={ctaLabel}
                email={email}
                bigWordmark={bigWordmark}
                bgColor={bgColor}
                gridColor={gridColor}
                dotColor={dotColor}
                waveLightColor={waveLightColor}
                ctaBgColor={ctaBgColor}
                dotSize={dotSize}
                dotGap={dotGap}
                waveIntensity={waveIntensity}
                menuLinks={menuLinks}
                socialLinks={socialLinks}
                showScrollLeadIn={false}
                className="rounded-2xl border border-white/10 overflow-hidden"
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateDotMatrixFooterCode({
              headline,
              ctaLabel,
              email,
              bigWordmark,
              bgColor,
              gridColor,
              dotColor,
              waveLightColor,
              ctaBgColor,
              dotSize,
              dotGap,
              waveIntensity,
              menuLinks,
              socialLinks,
            })}
            language="tsx"
          />
        )}
      </div>

      {/* Overview / Customize Switcher */}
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
          kicker="Interactive Canvas Dot Matrix"
          title="Dot Matrix Wave Footer — React & Tailwind CSS Fluid Typography Footer"
          description="Combines the editorial column copy and brand identity of Liquid Rise Footer with a deep black architectural #F4F0EC grid and an interactive full-width dot-matrix wordmark that ripples cleanly like ocean water under your pointer."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                Customize Dot Matrix Wave Footer
              </h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Footer Headline</Label>
                <Input value={headline} onChange={(e) => setHeadline(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">CTA Pill Label</Label>
                <Input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Giant Dot Wordmark</Label>
                <Input value={bigWordmark} onChange={(e) => setBigWordmark(e.target.value)} maxLength={12} className="h-8 text-xs font-mono" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Contact Email</Label>
                <Input value={email} onChange={(e) => setEmail(e.target.value)} className="h-8 text-xs font-mono" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Dot Radius <span className="text-primary ml-1 tabular-nums">{dotSize.toFixed(1)}px</span>
                </Label>
                <Slider value={[dotSize]} onValueChange={([v]) => setDotSize(v)} min={1.8} max={4.5} step={0.1} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Dot Spacing <span className="text-primary ml-1 tabular-nums">{dotGap.toFixed(1)}px</span>
                </Label>
                <Slider value={[dotGap]} onValueChange={([v]) => setDotGap(v)} min={6.0} max={12.0} step={0.2} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Ocean Wave Intensity <span className="text-primary ml-1 tabular-nums">{waveIntensity.toFixed(2)}x</span>
                </Label>
                <Slider value={[waveIntensity]} onValueChange={([v]) => setWaveIntensity(v)} min={0.5} max={1.8} step={0.05} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Wave Light Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={waveLightColor} onChange={(e) => setWaveLightColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={waveLightColor} onChange={(e) => setWaveLightColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Footer Background</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Grid &amp; Divider Lines</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={gridColor} onChange={(e) => setGridColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={gridColor} onChange={(e) => setGridColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="px-4 sm:px-6 md:px-8 pb-12">
        <PropsTable props={propsData} />
      </div>

      {/* Full Screen Overlay */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dot Matrix Wave Footer full screen preview"
          className={`fixed inset-0 z-50 overflow-y-auto flex flex-col ${
            viewportMode === "mobile" ? "bg-neutral-950 sm:py-6 items-center" : "bg-[#F4F0EC]"
          }`}
        >
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="fixed top-4 right-4 z-[60] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Exit Full Screen
          </button>

          {viewportMode === "mobile" ? (
            <div className="w-full max-w-[390px] mx-auto bg-[#0A0A0B] sm:rounded-[28px] sm:border-[6px] sm:border-neutral-800 shadow-2xl overflow-hidden shrink-0">
              <DotMatrixWaveFooter
                key={`${key}-fs-mobile`}
                headline={headline}
                ctaLabel={ctaLabel}
                email={email}
                bigWordmark={bigWordmark}
                bgColor={bgColor}
                gridColor={gridColor}
                dotColor={dotColor}
                waveLightColor={waveLightColor}
                ctaBgColor={ctaBgColor}
                dotSize={dotSize}
                dotGap={dotGap}
                waveIntensity={waveIntensity}
                menuLinks={menuLinks}
                socialLinks={socialLinks}
                forceMobile
                useViewportScroll
              />
            </div>
          ) : (
            <DotMatrixWaveFooter
              key={`${key}-fs-desktop`}
              headline={headline}
              ctaLabel={ctaLabel}
              email={email}
              bigWordmark={bigWordmark}
              bgColor={bgColor}
              gridColor={gridColor}
              dotColor={dotColor}
              waveLightColor={waveLightColor}
              ctaBgColor={ctaBgColor}
              dotSize={dotSize}
              dotGap={dotGap}
              waveIntensity={waveIntensity}
              menuLinks={menuLinks}
              socialLinks={socialLinks}
              useViewportScroll
            />
          )}
        </div>
      )}
    </div>
  );
};

export default DotMatrixWaveFooterPage;
