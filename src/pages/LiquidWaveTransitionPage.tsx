import { useState, useEffect } from "react";
import LiquidWaveTransition, {
  DEFAULT_LIQUID_WAVE_PARAGRAPHS,
} from "@/components/animations/LiquidWaveTransition";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
import { ELASTIC_MORPH_NAVBAR_COMPANION_CODE } from "@/data/companionCodeSnippets";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw } from "lucide-react";

const generateLiquidBubbleBloomCode = (params: {
  brandName: string;
  heroHeadline: string;
  heroSubheadline: string;
  aboutKicker: string;
  aboutParagraphs: string[];
  aboutBgColor: string;
  mutedInkColor: string;
  activeInkColor: string;
  runwayVh: number;
}) => `import { useState, useEffect, useRef } from "react";
import ElasticMorphNavbar from "@/components/animations/ElasticMorphNavbar";

export interface LiquidBubbleBloomTransitionProps {
  brandName?: string;
  heroHeadline?: string;
  heroSubheadline?: string;
  heroContent?: React.ReactNode;
  aboutKicker?: string;
  aboutParagraphs?: string[];
  aboutBgColor?: string;
  mutedInkColor?: string;
  activeInkColor?: string;
  runwayVh?: number;
  className?: string;
}

const DEFAULT_PARAGRAPHS: string[] = ${JSON.stringify(params.aboutParagraphs, null, 2)};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (t: number) => { const c = clamp01(t); return c * c * (3 - 2 * c); };

const parseHexRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  return [26, 35, 44];
};

const mixRgb = (a: [number, number, number], b: [number, number, number], t: number) => {
  const f = clamp01(t);
  return \`rgb(\${Math.round(a[0] + (b[0] - a[0]) * f)}, \${Math.round(a[1] + (b[1] - a[1]) * f)}, \${Math.round(a[2] + (b[2] - a[2]) * f)})\`;
};

const ptsToPoly = (pts: Array<[number, number]>) =>
  \`polygon(\${pts.map(([x, y]) => \`\${x.toFixed(2)}% \${y.toFixed(2)}%\`).join(", ")})\`;

const evalCubicPt = (p0: [number, number], p1: [number, number], p2: [number, number], p3: [number, number], t: number): [number, number] => {
  const u = 1 - t; const uu = u * u; const tt = t * t;
  return [uu * u * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + tt * t * p3[0], uu * u * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + tt * t * p3[1]];
};

const computeBubbleBloomGeometry = (bloomT: number, aspect: number) => {
  const safeAspect = Math.max(0.42, Math.min(2.3, aspect));
  const baseR = 13.8;
  const settledWaveY = 91.5;
  const pinchEndBloomT = 0.528;

  let waveVisible = false;
  let wavePolygon = "polygon(0% 103%, 100% 103%, 100% 103%, 0% 103%)";
  let waveRimPath = "";
  let bubbleVisible = false;
  let fullyCovered = false;
  let bubblePolygon = "polygon(50% 63%, 50% 63%, 50% 63%)";
  let bubbleRimPath = "";

  if (bloomT > 0.002 && bloomT < pinchEndBloomT) {
    waveVisible = true;
    const u = clamp01(bloomT / pinchEndBloomT);
    const rise = smoothstep(u);
    const pinchT = smoothstep(clamp01((u - 0.14) / 0.86));
    const floorY = lerp(103.5, settledWaveY, smoothstep(clamp01(u / 0.62)));
    const bulbRy = lerp(7.2, baseR, smoothstep(clamp01(u / 0.72)));
    const bulbRx = bulbRy / safeAspect;
    const bulbCy = lerp(101.2, 63.0, rise);

    const phiJoin = lerp(Math.PI * 0.34, Math.PI * 0.84, pinchT);
    const sinJ = Math.sin(phiJoin); const cosJ = Math.cos(phiJoin);
    const joinX = 50 + sinJ * bulbRx; const joinY = bulbCy - cosJ * bulbRy;
    const tx = cosJ * bulbRx; const ty = sinJ * bulbRy;

    const shoulderOffset = Math.min(46, lerp(24, 17, pinchT) / safeAspect);
    const targetMinNeckRx = 0.72 / safeAspect;
    const negCosProgress = cosJ < 0 ? clamp01(-cosJ / Math.abs(Math.cos(Math.PI * 0.84))) : 0;
    const waistX = Math.max(50 + targetMinNeckRx, 50 + lerp(sinJ * bulbRx, targetMinNeckRx, Math.pow(negCosProgress, 0.84)));
    const shoulderX = 50 + Math.max(shoulderOffset, waistX - 50 + 6 / safeAspect);

    const txBell = Math.max(0, tx);
    const tyBell = Math.max(0.5, ty);
    const dyJF = Math.max(1.0, floorY - joinY);
    const sBell = Math.min((dyJF * 0.44) / tyBell, txBell > 1e-4 ? ((shoulderX - joinX) * 0.4) / txBell : 999);
    const bellP1: [number, number] = [joinX + txBell * sBell, joinY + tyBell * sBell];
    const bellP2: [number, number] = [lerp(bellP1[0], shoulderX, 0.48), floorY];
    const rightBellPts: Array<[number, number]> = [];
    for (let i = 1; i <= 50; i++) {
      rightBellPts.push(evalCubicPt([joinX, joinY], bellP1, bellP2, [shoulderX, floorY], i / 50));
    }

    const lowerSpan = Math.max(3.5, floorY - joinY);
    const waistY = joinY + lowerSpan * lerp(0.44, 0.48, pinchT);
    const dyJW = Math.max(0.8, waistY - joinY);
    const tFromY = (dyJW * 0.42) / Math.max(0.6, ty);
    let maxTForX = tFromY;
    if (tx < -1e-4) {
      maxTForX = Math.max(0.15 / safeAspect, (joinX - waistX) * 0.68) / Math.abs(tx);
    } else if (tx > 1e-4) {
      maxTForX = Math.max(0.15 / safeAspect, (waistX - joinX) * 0.68) / tx;
    }
    const tHandle = Math.min(tFromY, maxTForX);

    const rightPinchPts: Array<[number, number]> = [];
    for (let i = 1; i <= 24; i++) {
      rightPinchPts.push(evalCubicPt([joinX, joinY], [joinX + tx * tHandle, joinY + ty * tHandle], [waistX, waistY - dyJW * 0.42], [waistX, waistY], i / 24));
    }
    const dyWF = Math.max(2, floorY - waistY); const dxWS = Math.max(4, shoulderX - waistX);
    for (let i = 1; i <= 26; i++) {
      rightPinchPts.push(evalCubicPt([waistX, waistY], [waistX, waistY + dyWF * 0.56], [waistX + dxWS * 0.42, floorY], [shoulderX, floorY], i / 26));
    }

    const pinchMix = smoothstep(clamp01(-cosJ / 0.24));
    const rightFlankPts: Array<[number, number]> = rightBellPts.map(([bx, by], idx) => {
      const [px, py] = rightPinchPts[idx];
      return [lerp(bx, px, pinchMix), lerp(by, py, pinchMix)];
    });

    const domePts: Array<[number, number]> = [];
    for (let i = 0; i <= 64; i++) {
      const phi = lerp(-phiJoin, phiJoin, i / 64);
      domePts.push([50 + Math.sin(phi) * bulbRx, bulbCy - Math.cos(phi) * bulbRy]);
    }
    const leftFlankPts = rightFlankPts.slice(0, -1).reverse().map(([px, py]): [number, number] => [100 - px, py]);
    const topPts: Array<[number, number]> = [
      [0, floorY], [lerp(0, 100 - shoulderX, 0.5), floorY], [100 - shoulderX, floorY],
      ...leftFlankPts, ...domePts, ...rightFlankPts,
      [lerp(shoulderX, 100, 0.5), floorY], [100, floorY],
    ];
    waveRimPath = \`M \${topPts.map(([x, y]) => \`\${x.toFixed(2)} \${y.toFixed(2)}\`).join(" L ")}\`;
    wavePolygon = ptsToPoly([...topPts, [100, 105], [0, 105]]);
  } else if (bloomT >= pinchEndBloomT && bloomT < 0.72) {
    waveVisible = true;
    const dw = clamp01((bloomT - pinchEndBloomT) / (0.72 - pinchEndBloomT));
    const dropBase = lerp(settledWaveY, 104.5, smoothstep(dw));
    const recoilPeak = Math.exp(-dw * 6.0) * 9.5;
    const rippleAmp = Math.sin(dw * Math.PI) * 2.0;
    const waterPts: Array<[number, number]> = [];
    for (let i = 0; i <= 72; i++) {
      const x = (i / 72) * 100; const dx = (x - 50) / (14 / safeAspect);
      waterPts.push([x, dropBase - Math.exp(-(dx * dx)) * recoilPeak + Math.sin((x - 50) * 0.14) * rippleAmp * Math.cos(dw * Math.PI * 1.5)]);
    }
    waveRimPath = \`M \${waterPts.map(([x, y]) => \`\${x.toFixed(2)} \${y.toFixed(2)}\`).join(" L ")}\`;
    wavePolygon = ptsToPoly([...waterPts, [100, 105], [0, 105]]);
  }

  if (bloomT >= pinchEndBloomT) {
    bubbleVisible = true;
    if (bloomT >= 0.995) {
      fullyCovered = true;
      bubblePolygon = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
    } else if (bloomT < 0.73) {
      const ft = clamp01((bloomT - pinchEndBloomT) / (0.73 - pinchEndBloomT));
      const liftEased = 1 - Math.pow(1 - ft, 2.2);
      const cy = lerp(63.0, 50.0, liftEased);
      const swayX = Math.sin(ft * Math.PI * 1.2) * (1.0 / safeAspect);
      const squashY = 1 + Math.sin(ft * Math.PI * 2.0) * Math.exp(-ft * 1.5) * 0.09;
      const stretchX = 1 / Math.sqrt(squashY);
      const ry = baseR * lerp(1, 1.15, liftEased) * squashY;
      const rx = (baseR * lerp(1, 1.15, liftEased) * stretchX) / safeAspect;
      const orbPts: Array<[number, number]> = [];
      for (let i = 0; i < 80; i++) {
        const theta = (i / 80) * Math.PI * 2;
        const w = 1 + Math.sin(ft * Math.PI) * 0.032 * Math.cos(3 * theta - ft * 4.8);
        orbPts.push([50 + swayX + Math.cos(theta) * rx * w, cy + Math.sin(theta) * ry * w]);
      }
      bubblePolygon = ptsToPoly(orbPts);
      bubbleRimPath = \`M \${orbPts.map(([x, y]) => \`\${x.toFixed(2)} \${y.toFixed(2)}\`).join(" L ")} Z\`;
    } else {
      const wt = clamp01((bloomT - 0.73) / 0.27);
      const radiusEase = wt < 0.5 ? 2 * wt * wt : 1 - Math.pow(-2 * wt + 2, 2) / 2;
      const rY = lerp(baseR * 1.15, Math.hypot(50 * safeAspect, 50) + 26, radiusEase);
      const env = Math.sin(clamp01(wt / 0.94) * Math.PI) * (0.24 + 0.12 * (1 - wt));
      const bloomPts: Array<[number, number]> = [];
      for (let i = 0; i < 96; i++) {
        const theta = (i / 96) * Math.PI * 2;
        const uneven = 0.46 * Math.sin(3 * theta + 0.8 + wt * 4.2) + 0.32 * Math.cos(5 * theta - 1.2 - wt * 4.8) + 0.18 * Math.sin(7 * theta + wt * 6.0);
        const r = rY * (1 + env * uneven);
        bloomPts.push([50 + (Math.cos(theta) * r) / safeAspect, 50 + Math.sin(theta) * r]);
      }
      bubblePolygon = ptsToPoly(bloomPts);
      bubbleRimPath = \`M \${bloomPts.map(([x, y]) => \`\${x.toFixed(2)} \${y.toFixed(2)}\`).join(" L ")} Z\`;
    }
  }
  return { waveVisible, wavePolygon, waveRimPath, bubbleVisible, fullyCovered, bubblePolygon, bubbleRimPath };
};

export const LiquidBubbleBloomTransition = ({
  brandName = ${JSON.stringify(params.brandName)},
  heroHeadline = ${JSON.stringify(params.heroHeadline)},
  heroSubheadline = ${JSON.stringify(params.heroSubheadline)},
  heroContent,
  aboutKicker = ${JSON.stringify(params.aboutKicker)},
  aboutParagraphs = DEFAULT_PARAGRAPHS,
  aboutBgColor = ${JSON.stringify(params.aboutBgColor)},
  mutedInkColor = ${JSON.stringify(params.mutedInkColor)},
  activeInkColor = ${JSON.stringify(params.activeInkColor)},
  runwayVh = ${params.runwayVh},
  className = "",
}: LiquidBubbleBloomTransitionProps) => {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const targetProgressRef = useRef(0);
  const smoothedProgressRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [stageSize, setStageSize] = useState({ width: 1120, height: 630 });
  const [reducedMotion, setReducedMotion] = useState(false);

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
    const measure = () => {
      const rect = sEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) setStageSize({ width: rect.width, height: rect.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(sEl);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const runwayEl = runwayRef.current;
    if (!runwayEl) return;
    let rafId = 0;

    const readTarget = () => {
      const rEl = runwayRef.current;
      if (!rEl) return 0;
      const viewHeight = Math.max(240, window.innerHeight);
      const runwayRect = rEl.getBoundingClientRect();
      const maxTravel = Math.max(1, rEl.offsetHeight - viewHeight);
      return clamp01(-runwayRect.top / maxTravel);
    };

    const tick = () => {
      rafId = 0;
      const target = targetProgressRef.current;
      const cur = smoothedProgressRef.current;
      const diff = target - cur;
      if (reducedMotion || Math.abs(diff) < 0.0005) {
        smoothedProgressRef.current = target;
        setProgress(target);
        return;
      }
      const next = cur + diff * 0.18;
      smoothedProgressRef.current = next;
      setProgress(next);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetProgressRef.current = readTarget();
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const init = readTarget();
    targetProgressRef.current = init;
    smoothedProgressRef.current = init;
    setProgress(init);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reducedMotion]);

  const p = reducedMotion ? 1 : progress;
  const bloomT = clamp01(p / 0.72);
  const aspect = stageSize.width / Math.max(240, stageSize.height);
  const { waveVisible, wavePolygon, waveRimPath, bubbleVisible, fullyCovered, bubblePolygon, bubbleRimPath } = computeBubbleBloomGeometry(bloomT, aspect);
  const heroEase = smoothstep(bloomT);

  const inkPhase = clamp01((p - 0.64) / 0.32);
  const mutedRgb = parseHexRgb(mutedInkColor);
  const activeRgb = parseHexRgb(activeInkColor);
  const paragraphOffsets = aboutParagraphs.reduce<number[]>((acc, _, idx) => (idx === 0 ? [0] : [...acc, acc[idx - 1] + aboutParagraphs[idx - 1].length + 4]), []);
  const totalUnits = aboutParagraphs.reduce((sum, text, idx) => sum + text.length + (idx < aboutParagraphs.length - 1 ? 4 : 0), 0);

  const aboutCanvas = (
    <div style={{ backgroundColor: aboutBgColor }} className="relative w-full h-full flex flex-col justify-between overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-4 right-4 md:left-16 md:right-16 border-x border-black/[0.08]">
        <div className="absolute inset-x-0 top-[76px] md:top-[104px] border-t border-black/[0.08]">
          <span className="absolute -left-[5px] -top-[7px] text-[13px] font-mono text-black/45">+</span>
          <span className="absolute -right-[5px] -top-[7px] text-[13px] font-mono text-black/45">+</span>
        </div>
      </div>
      <div style={{ opacity: bloomT > 0.05 ? clamp01((bloomT - 0.05) / 0.45) : 0 }} className="relative z-10 flex items-center justify-between px-8 md:px-24 pt-7 md:pt-9">
        <span style={{ color: activeInkColor }} className="text-[19px] sm:text-[21px] font-extrabold tracking-[-0.04em]">{brandName}</span>
        <span style={{ color: activeInkColor }} className="text-[11px] font-mono uppercase tracking-[0.16em] opacity-55">{aboutKicker}</span>
      </div>
      <div className="relative z-10 flex-1 flex flex-col justify-center px-8 md:px-24 py-8">
        <div className="w-full max-w-[600px] mx-auto space-y-5 sm:space-y-7">
          {aboutParagraphs.map((paragraph, pIdx) => {
            const startOffset = paragraphOffsets[pIdx] ?? 0;
            return (
              <p key={pIdx} style={{ fontFamily: "'Fraunces', Georgia, serif" }} className="text-[19px] sm:text-[29px] lg:text-[32px] leading-[1.26] tracking-[-0.015em]">
                {paragraph.split("").map((char, cIdx) => {
                  const threshold = (startOffset + cIdx) / Math.max(1, totalUnits);
                  const lit = clamp01((inkPhase - threshold) / (4 / Math.max(1, totalUnits)));
                  return <span key={cIdx} style={{ color: mixRgb(mutedRgb, activeRgb, lit) }}>{char}</span>;
                })}
              </p>
            );
          })}
        </div>
      </div>
      <div className="h-8" />
    </div>
  );

  return (
    <section
      ref={runwayRef}
      style={{ height: \`\${runwayVh}vh\`, backgroundColor: "#EFEBE6", fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={\`relative w-full select-none \${className}\`}
    >
      <div ref={stageRef} className="sticky top-0 w-full h-screen overflow-hidden">
        <div style={{ transform: \`scale(\${(1 - heroEase * 0.035).toFixed(4)})\`, transformOrigin: "center top" }} className="relative z-10 w-full h-full">
          {heroContent ?? <ElasticMorphNavbar brandName={brandName} heroHeadline={heroHeadline} heroSubheadline={heroSubheadline} includeHero className="h-full min-h-full rounded-none" />}
          <div aria-hidden="true" style={{ opacity: heroEase * 0.14 }} className="pointer-events-none absolute inset-0 bg-black z-30" />
        </div>
        {waveVisible && <div aria-hidden="true" style={{ clipPath: wavePolygon, pointerEvents: "none" }} className="absolute inset-0 z-20 overflow-hidden">{aboutCanvas}</div>}
        <div style={{ visibility: bubbleVisible ? "visible" : "hidden", clipPath: bubblePolygon, pointerEvents: bloomT > 0.72 ? "auto" : "none" }} className="absolute inset-0 z-20 overflow-hidden">{aboutCanvas}</div>
        {((waveVisible && waveRimPath) || (bubbleVisible && !fullyCovered && bubbleRimPath)) && (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 w-full h-full z-30">
            {waveVisible && waveRimPath && <path d={waveRimPath} fill="none" stroke="#38190B" strokeOpacity="0.16" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />}
            {bubbleVisible && !fullyCovered && bubbleRimPath && <path d={bubbleRimPath} fill="none" stroke="#38190B" strokeOpacity="0.16" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />}
          </svg>
        )}
      </div>
    </section>
  );
};`;

const propsData = [
  { name: "brandName", type: "string", default: '"ChaDi"', description: "Brand wordmark inside Elastic Morph Navbar and revealed About header" },
  { name: "heroHeadline", type: "string", default: '"WE CRAFT FLUID INTERFACES"', description: "Opening display statement above ChaDi hero" },
  { name: "heroSubheadline", type: "string", default: '"Where clean architecture meets liquid motion"', description: "Editorial Fraunces subtitle beneath hero headline" },
  { name: "heroContent", type: "ReactNode", default: "undefined", description: "Optional custom hero JSX overriding the built-in Elastic Morph Navbar hero" },
  { name: "aboutKicker", type: "string", default: '"About ChaDi"', description: "Right corner caption revealed inside the About architectural frame" },
  { name: "aboutParagraphs", type: "string[]", default: "3 ChaDi paragraphs", description: "Spaced editorial paragraphs that fill letter-by-letter on scroll" },
  { name: "aboutBgColor", type: "string", default: '"#F7F7F5"', description: "Pinching droplet, liquid bloom wave, and settled About canvas background" },
  { name: "mutedInkColor", type: "string", default: '"#C4C6CB"', description: "Initial soft silver-gray color of unrevealed characters" },
  { name: "activeInkColor", type: "string", default: '"#1A232C"', description: "Target ink color swept letter-by-letter across scrolling" },
  { name: "runwayVh", type: "number", default: "480", description: "Total sticky scroll distance driving pinch, bubble float, multi-wave bloom, and ink speed" },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "Zero third-party animation or scroll libraries — pure React 18+ hooks and native scroll geometry.",
  tailwind: "Works with Tailwind CSS v3.4+ and v4 utility classes including backdrop-blur and CSS clip-path polygons.",
  fontsAndAliases: "Load Plus Jakarta Sans and Fraunces (Google Fonts). Save ElasticMorphNavbar at @/components/animations/ElasticMorphNavbar or pass heroContent.",
  frameworks: "Ready for React 18/19 + TypeScript. The pinch-and-bloom math converts easily to Vue 3 or vanilla scroll handlers.",
};

const OVERVIEW_FAQS = [
  {
    question: "Can I customize this without editing code?",
    answer:
      "Yes. Open the Customize tab below to edit Brand Wordmark, About Kicker, Hero Headline, Hero Subheadline, About Paragraphs 1–3, Scroll Runway Depth (vh), About Bg, Muted Text, and Revealed Ink colors before copying your updated component.",
  },
  {
    question: "Do I need extra dependencies or specific framework versions?",
    answer:
      "Copy LiquidBubbleBloomTransition plus the bundled ElasticMorphNavbar companion file below (or pass any custom JSX hero via heroContent). No Motion/GSAP packages or external plugins are required.",
  },
  {
    question: "Is Liquid Bubble Bloom free?",
    answer:
      "No — Liquid Bubble Bloom is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
  {
    question: "How does the droplet pinch off and bloom smoothly across all corners?",
    answer:
      "Scrolling lifts a water crest that narrows until severed into a circular droplet floating smoothly to center—already revealing the About layout inside—before blooming outward in uneven organic liquid waves and lighting copy letter-by-letter.",
  },
];

const LiquidWaveTransitionPage = () => {
  const [brandName, setBrandName] = useState("ChaDi");
  const [heroHeadline, setHeroHeadline] = useState("WE CRAFT FLUID INTERFACES");
  const [heroSubheadline, setHeroSubheadline] = useState("Where clean architecture meets liquid motion");
  const [aboutKicker, setAboutKicker] = useState("About ChaDi");
  const [paragraph1, setParagraph1] = useState(DEFAULT_LIQUID_WAVE_PARAGRAPHS[0]);
  const [paragraph2, setParagraph2] = useState(DEFAULT_LIQUID_WAVE_PARAGRAPHS[1]);
  const [paragraph3, setParagraph3] = useState(DEFAULT_LIQUID_WAVE_PARAGRAPHS[2]);
  const [aboutBgColor, setAboutBgColor] = useState("#F7F7F5");
  const [mutedInkColor, setMutedInkColor] = useState("#C4C6CB");
  const [activeInkColor, setActiveInkColor] = useState("#1A232C");
  const [runwayVh, setRunwayVh] = useState(480);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  const aboutParagraphs = [paragraph1, paragraph2, paragraph3].filter(Boolean);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Liquid Bubble Bloom — Pinching Droplet & Multi-Wave About Transition | AnimateKit";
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
    setBrandName("ChaDi");
    setHeroHeadline("WE CRAFT FLUID INTERFACES");
    setHeroSubheadline("Where clean architecture meets liquid motion");
    setAboutKicker("About ChaDi");
    setParagraph1(DEFAULT_LIQUID_WAVE_PARAGRAPHS[0]);
    setParagraph2(DEFAULT_LIQUID_WAVE_PARAGRAPHS[1]);
    setParagraph3(DEFAULT_LIQUID_WAVE_PARAGRAPHS[2]);
    setAboutBgColor("#F7F7F5");
    setMutedInkColor("#C4C6CB");
    setActiveInkColor("#1A232C");
    setRunwayVh(480);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">
          Section Transitions
        </p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Liquid Bubble Bloom</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Elastic Morph hero transitioning through a pinching water crest that detaches into a buoyant floating orb and blooms with irregular organic waves into letter-by-letter About reveal.
        </p>
      </div>

      {/* Toolbar */}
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

      {/* Stage / Code */}
      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame onReload={() => setKey((k) => k + 1)}>
            {viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-white">
                <LiquidWaveTransition
                  key={`${key}-mobile`}
                  brandName={brandName}
                  heroHeadline={heroHeadline}
                  heroSubheadline={heroSubheadline}
                  aboutKicker={aboutKicker}
                  aboutParagraphs={aboutParagraphs}
                  aboutBgColor={aboutBgColor}
                  mutedInkColor={mutedInkColor}
                  activeInkColor={activeInkColor}
                  runwayVh={runwayVh}
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <LiquidWaveTransition
                key={`${key}-desktop`}
                brandName={brandName}
                heroHeadline={heroHeadline}
                heroSubheadline={heroSubheadline}
                aboutKicker={aboutKicker}
                aboutParagraphs={aboutParagraphs}
                aboutBgColor={aboutBgColor}
                mutedInkColor={mutedInkColor}
                activeInkColor={activeInkColor}
                runwayVh={runwayVh}
              />
            )}
          </PreviewFrame>
        ) : (
          <div className="space-y-6">
            <CodeBlock
              code={generateLiquidBubbleBloomCode({
                brandName,
                heroHeadline,
                heroSubheadline,
                aboutKicker,
                aboutParagraphs,
                aboutBgColor,
                mutedInkColor,
                activeInkColor,
                runwayVh,
              })}
              language="tsx"
            />

            <div className="space-y-3 pt-2">
              <div className="space-y-1">
                <p className="text-[10px] font-mono uppercase tracking-widest text-primary">
                  Companion Sub-Component (Required Unless Passing heroContent)
                </p>
                <p className="text-xs text-[#B5B5BD] max-w-2xl leading-relaxed">
                  Save this companion hero module at the imported path below, or pass your own custom hero section via <code className="text-foreground">heroContent</code>.
                </p>
              </div>
              <p className="text-xs font-mono text-zinc-300">src/components/animations/ElasticMorphNavbar.tsx</p>
              <CodeBlock code={ELASTIC_MORPH_NAVBAR_COMPANION_CODE} language="tsx" />
            </div>
          </div>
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
          kicker="Pinching Droplet + Multi-Wave Bloom"
          title="Liquid Bubble Bloom — Elastic Morph Hero to Letter-by-Letter About Reveal"
          description="Opens directly on the ChaDi Elastic Morph portfolio hero, pinches a rising liquid droplet off the water crest until a detached orb floats upward with the About layout visible inside it, then blooms out in organic uneven waves before illuminating copy letter by letter."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                Customize Liquid Bubble Bloom
              </h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Brand Wordmark</Label>
                <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} maxLength={24} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">About Kicker</Label>
                <Input value={aboutKicker} onChange={(e) => setAboutKicker(e.target.value)} maxLength={32} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hero Headline</Label>
                <Input value={heroHeadline} onChange={(e) => setHeroHeadline(e.target.value)} maxLength={60} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hero Subheadline</Label>
                <Input value={heroSubheadline} onChange={(e) => setHeroSubheadline(e.target.value)} maxLength={90} className="h-8 text-xs" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">About Paragraph 1</Label>
                <Input value={paragraph1} onChange={(e) => setParagraph1(e.target.value)} maxLength={140} className="h-8 text-xs" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">About Paragraph 2</Label>
                <Input value={paragraph2} onChange={(e) => setParagraph2(e.target.value)} maxLength={140} className="h-8 text-xs" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">About Paragraph 3</Label>
                <Input value={paragraph3} onChange={(e) => setParagraph3(e.target.value)} maxLength={140} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Scroll Runway Depth <span className="text-primary ml-1 tabular-nums">{runwayVh}vh</span>
                </Label>
                <Slider value={[runwayVh]} onValueChange={([v]) => setRunwayVh(v)} min={280} max={600} step={20} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">About Bg</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={aboutBgColor} onChange={(e) => setAboutBgColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={aboutBgColor} onChange={(e) => setAboutBgColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Muted Text</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={mutedInkColor} onChange={(e) => setMutedInkColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={mutedInkColor} onChange={(e) => setMutedInkColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Revealed Ink</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={activeInkColor} onChange={(e) => setActiveInkColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={activeInkColor} onChange={(e) => setActiveInkColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="px-4 sm:px-6 md:px-8 pb-12">
        <PropsTable props={propsData} />
      </div>

      {/* Full Screen Overlay (Desktop or Mobile 390px Frame) */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Liquid Bubble Bloom full screen preview"
          className={`fixed inset-0 z-50 overflow-y-auto flex flex-col ${
            viewportMode === "mobile" ? "bg-neutral-950 items-center p-4 sm:p-6" : "bg-white"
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
            <div className="w-full max-w-[390px] mx-auto bg-white rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-x-clip shrink-0">
              <LiquidWaveTransition
                key={`${key}-fs-mobile`}
                brandName={brandName}
                heroHeadline={heroHeadline}
                heroSubheadline={heroSubheadline}
                aboutKicker={aboutKicker}
                aboutParagraphs={aboutParagraphs}
                aboutBgColor={aboutBgColor}
                mutedInkColor={mutedInkColor}
                activeInkColor={activeInkColor}
                runwayVh={runwayVh}
                forceMobile
                useViewportScroll
              />
            </div>
          ) : (
            <LiquidWaveTransition
              key={`${key}-fs-desktop`}
              brandName={brandName}
              heroHeadline={heroHeadline}
              heroSubheadline={heroSubheadline}
              aboutKicker={aboutKicker}
              aboutParagraphs={aboutParagraphs}
              aboutBgColor={aboutBgColor}
              mutedInkColor={mutedInkColor}
              activeInkColor={activeInkColor}
              runwayVh={runwayVh}
              useViewportScroll
            />
          )}
        </div>
      )}
    </div>
  );
};

export default LiquidWaveTransitionPage;
