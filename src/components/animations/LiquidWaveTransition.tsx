import { useState, useEffect, useRef } from "react";
import ElasticMorphNavbar, {
  DEFAULT_ELASTIC_HERO_ART,
  DEFAULT_ELASTIC_MORPH_LINKS,
  ElasticMorphNavLink,
} from "@/components/animations/ElasticMorphNavbar";

export interface LiquidBubbleBloomTransitionProps {
  brandName?: string;
  hoverBrandName?: string;
  ctaLabel?: string;
  heroHeadline?: string;
  heroSubheadline?: string;
  heroCtaLabel?: string;
  heroImageUrl?: string;
  heroCanvasColor?: string;
  heroInkColor?: string;
  heroAccentColor?: string;
  heroContent?: React.ReactNode;
  links?: ElasticMorphNavLink[];
  aboutKicker?: string;
  aboutParagraphs?: string[];
  aboutBgColor?: string;
  mutedInkColor?: string;
  activeInkColor?: string;
  runwayVh?: number;
  showScrollCue?: boolean;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  className?: string;
}

export type LiquidWaveTransitionProps = LiquidBubbleBloomTransitionProps;

export const DEFAULT_LIQUID_WAVE_PARAGRAPHS: string[] = [
  "Design sets the standard. Engineering makes it effortless.",
  "ChaDi crafts tailored interfaces, blending UX systems with fluid frontend detail.",
  "Every interaction is sculpted pixel by pixel, turning product vision into living web craft.",
];

export const DEFAULT_BUBBLE_BLOOM_PARAGRAPHS = DEFAULT_LIQUID_WAVE_PARAGRAPHS;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

const parseHexRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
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
  const r = Math.round(a[0] + (b[0] - a[0]) * f);
  const g = Math.round(a[1] + (b[1] - a[1]) * f);
  const bl = Math.round(a[2] + (b[2] - a[2]) * f);
  return `rgb(${r}, ${g}, ${bl})`;
};

const ptsToPoly = (pts: Array<[number, number]>) =>
  `polygon(${pts.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(", ")})`;

const ptsToClosedSvgPath = (pts: Array<[number, number]>) =>
  pts.length === 0
    ? ""
    : `M ${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(" L ")} Z`;

const ptsToOpenSvgPath = (pts: Array<[number, number]>) =>
  pts.length === 0
    ? ""
    : `M ${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(" L ")}`;

const evalCubicPt = (
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
  t: number
): [number, number] => {
  const u = 1 - t;
  const uu = u * u;
  const tt = t * t;
  return [
    uu * u * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + tt * t * p3[0],
    uu * u * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + tt * t * p3[1],
  ];
};

const computeBubbleBloomGeometry = (bloomT: number, aspect: number) => {
  const safeAspect = Math.max(0.42, Math.min(2.3, aspect));
  const baseR = 13.8;
  const settledWaveY = 91.5;
  const pinchEndBloomT = 0.528; // Maps exact 0.00 -> 0.38 of total scroll (0.38 / 0.72)

  let waveVisible = false;
  let wavePolygon = "polygon(0% 103%, 100% 103%, 100% 103%, 0% 103%)";
  let waveRimPath = "";

  let bubbleVisible = false;
  let fullyCovered = false;
  let bubblePolygon = "polygon(50% 63%, 50% 63%, 50% 63%)";
  let bubbleRimPath = "";

  // Phase 1 (0.00 -> 0.528 of bloomT, i.e. first 38% of scroll):
  // Pure single-arch bell crest rising cleanly with zero side shoulders, then pinching smoothly into an orb
  if (bloomT > 0.002 && bloomT < pinchEndBloomT) {
    waveVisible = true;
    const u = clamp01(bloomT / pinchEndBloomT);
    const rise = smoothstep(u);
    const pinchT = smoothstep(clamp01((u - 0.14) / 0.86));

    const floorY = lerp(103.5, settledWaveY, smoothstep(clamp01(u / 0.62)));
    const bulbRy = lerp(7.2, baseR, smoothstep(clamp01(u / 0.72)));
    const bulbRx = bulbRy / safeAspect;
    const bulbCy = lerp(101.2, 63.0, rise);

    // Sweeps from broad convex crest (0.34*PI) past equator (0.50*PI) into droplet neck pinch (0.84*PI)
    const phiJoin = lerp(Math.PI * 0.34, Math.PI * 0.84, pinchT);
    const sinJ = Math.sin(phiJoin);
    const cosJ = Math.cos(phiJoin);

    const joinX = 50 + sinJ * bulbRx;
    const joinY = bulbCy - cosJ * bulbRy;

    // Aspect-compensated tangent of orb at phiJoin
    const tx = cosJ * bulbRx;
    const ty = sinJ * bulbRy;

    // Horizontal flare along bottom horizon scaled inversely with aspect
    const shoulderOffset = Math.min(46, lerp(24, 17, pinchT) / safeAspect);
    const targetMinNeckRx = 0.72 / safeAspect;
    const negCosProgress = cosJ < 0 ? clamp01(-cosJ / Math.abs(Math.cos(Math.PI * 0.84))) : 0;
    const waistX = Math.max(
      50 + targetMinNeckRx,
      50 + lerp(sinJ * bulbRx, targetMinNeckRx, Math.pow(negCosProgress, 0.84))
    );
    const shoulderX = 50 + Math.max(shoulderOffset, waistX - 50 + 6 / safeAspect);

    // Pure monotonic single-arch bell flank (used while cosJ >= 0 so zero side bumps ever occur)
    const txBell = Math.max(0, tx);
    const tyBell = Math.max(0.5, ty);
    const dyJF = Math.max(1.0, floorY - joinY);
    const sBell = Math.min(
      (dyJF * 0.44) / tyBell,
      txBell > 1e-4 ? ((shoulderX - joinX) * 0.4) / txBell : 999
    );
    const bellP1: [number, number] = [joinX + txBell * sBell, joinY + tyBell * sBell];
    const bellP2: [number, number] = [lerp(bellP1[0], shoulderX, 0.48), floorY];
    const rightBellPts: Array<[number, number]> = [];
    const flankSteps = 50;
    for (let i = 1; i <= flankSteps; i++) {
      rightBellPts.push(
        evalCubicPt([joinX, joinY], bellP1, bellP2, [shoulderX, floorY], i / flankSteps)
      );
    }

    // Pinching droplet flank (neck + shoulder, 50 points total to blend seamlessly past equator)
    const lowerSpan = Math.max(3.5, floorY - joinY);
    const waistY = joinY + lowerSpan * lerp(0.44, 0.48, pinchT);
    const dyJW = Math.max(0.8, waistY - joinY);
    const tFromY = (dyJW * 0.42) / Math.max(0.6, ty);
    let maxTForX = tFromY;
    if (tx < -1e-4) {
      const safeRightMargin = Math.max(0.15 / safeAspect, (joinX - waistX) * 0.68);
      maxTForX = safeRightMargin / Math.abs(tx);
    } else if (tx > 1e-4) {
      const safeOutMargin = Math.max(0.15 / safeAspect, (waistX - joinX) * 0.68);
      maxTForX = safeOutMargin / tx;
    }
    const tHandle = Math.min(tFromY, maxTForX);

    const rightPinchPts: Array<[number, number]> = [];
    const neckSteps = 24;
    for (let i = 1; i <= neckSteps; i++) {
      rightPinchPts.push(
        evalCubicPt(
          [joinX, joinY],
          [joinX + tx * tHandle, joinY + ty * tHandle],
          [waistX, waistY - dyJW * 0.42],
          [waistX, waistY],
          i / neckSteps
        )
      );
    }
    const dyWF = Math.max(2, floorY - waistY);
    const dxWS = Math.max(4, shoulderX - waistX);
    const shoulderSteps = 26;
    for (let i = 1; i <= shoulderSteps; i++) {
      rightPinchPts.push(
        evalCubicPt(
          [waistX, waistY],
          [waistX, waistY + dyWF * 0.56],
          [waistX + dxWS * 0.42, floorY],
          [shoulderX, floorY],
          i / shoulderSteps
        )
      );
    }

    // Smoothly cross-fade from pure bell flank (cosJ >= 0) to droplet pinch past equator
    const pinchMix = smoothstep(clamp01(-cosJ / 0.24));
    const rightFlankPts: Array<[number, number]> = rightBellPts.map(([bx, by], idx) => {
      const [px, py] = rightPinchPts[idx];
      return [lerp(bx, px, pinchMix), lerp(by, py, pinchMix)];
    });

    const domePts: Array<[number, number]> = [];
    const domeSteps = 64;
    for (let i = 0; i <= domeSteps; i++) {
      const phi = lerp(-phiJoin, phiJoin, i / domeSteps);
      domePts.push([50 + Math.sin(phi) * bulbRx, bulbCy - Math.cos(phi) * bulbRy]);
    }

    const leftFlankPts = rightFlankPts
      .slice(0, -1)
      .reverse()
      .map(([px, py]): [number, number] => [100 - px, py]);

    const topPts: Array<[number, number]> = [
      [0, floorY],
      [lerp(0, 100 - shoulderX, 0.5), floorY],
      [100 - shoulderX, floorY],
      ...leftFlankPts,
      ...domePts,
      ...rightFlankPts,
      [lerp(shoulderX, 100, 0.5), floorY],
      [100, floorY],
    ];

    waveRimPath = ptsToOpenSvgPath(topPts);
    wavePolygon = ptsToPoly([...topPts, [100, 105], [0, 105]]);
  }

  // Phase 2A (0.528 -> 0.72 of bloomT): Severed lower surface settles smoothly down without crossing seams
  if (bloomT >= pinchEndBloomT && bloomT < 0.72) {
    waveVisible = true;
    const dw = clamp01((bloomT - pinchEndBloomT) / (0.72 - pinchEndBloomT));
    const dropBase = lerp(settledWaveY, 104.5, smoothstep(dw));
    const recoilPeak = Math.exp(-dw * 6.0) * 9.5;
    const rippleAmp = Math.sin(dw * Math.PI) * 2.0;
    const waterPts: Array<[number, number]> = [];
    for (let i = 0; i <= 72; i++) {
      const x = (i / 72) * 100;
      const dx = (x - 50) / (14 / safeAspect);
      const centerBump = Math.exp(-(dx * dx)) * recoilPeak;
      const waveRipple =
        Math.sin((x - 50) * 0.14) * rippleAmp * Math.cos(dw * Math.PI * 1.5);
      waterPts.push([x, dropBase - centerBump + waveRipple]);
    }
    waveRimPath = ptsToOpenSvgPath(waterPts);
    wavePolygon = ptsToPoly([...waterPts, [100, 105], [0, 105]]);
  }

  // Phase 2B & 3 (0.528 -> 1.00 of bloomT): Severed orb floats gently upward to center, then blooms in silky harmonic waves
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
      const steps = 80;
      for (let i = 0; i < steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        const gentleWobble =
          1 + Math.sin(ft * Math.PI) * 0.032 * Math.cos(3 * theta - ft * 4.8);
        orbPts.push([
          50 + swayX + Math.cos(theta) * rx * gentleWobble,
          cy + Math.sin(theta) * ry * gentleWobble,
        ]);
      }
      bubblePolygon = ptsToPoly(orbPts);
      bubbleRimPath = ptsToClosedSvgPath(orbPts);
    } else {
      const wt = clamp01((bloomT - 0.73) / 0.27);
      const radiusEase = wt < 0.5 ? 2 * wt * wt : 1 - Math.pow(-2 * wt + 2, 2) / 2;
      const rYStart = baseR * 1.15;
      const maxCornerDist = Math.hypot(50 * safeAspect, 50) + 26;
      const rY = lerp(rYStart, maxCornerDist, radiusEase);
      const waveEnvelope = Math.sin(clamp01(wt / 0.94) * Math.PI) * (0.24 + 0.12 * (1 - wt));

      const bloomPts: Array<[number, number]> = [];
      const steps = 96;
      for (let i = 0; i < steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        const unevenWave =
          0.46 * Math.sin(3 * theta + 0.8 + wt * 4.2) +
          0.32 * Math.cos(5 * theta - 1.2 - wt * 4.8) +
          0.18 * Math.sin(7 * theta + wt * 6.0);
        const r = rY * (1 + waveEnvelope * unevenWave);
        bloomPts.push([
          50 + (Math.cos(theta) * r) / safeAspect,
          50 + Math.sin(theta) * r,
        ]);
      }
      bubblePolygon = ptsToPoly(bloomPts);
      bubbleRimPath = ptsToClosedSvgPath(bloomPts);
    }
  }

  return {
    waveVisible,
    wavePolygon,
    waveRimPath,
    bubbleVisible,
    fullyCovered,
    bubblePolygon,
    bubbleRimPath,
  };
};

export const LiquidBubbleBloomTransition = ({
  brandName = "ChaDi",
  hoverBrandName = "Developer",
  ctaLabel = "Book a Call",
  heroHeadline = "WE CRAFT FLUID INTERFACES",
  heroSubheadline = "Where clean architecture meets liquid motion",
  heroCtaLabel = "Book a Call",
  heroImageUrl = DEFAULT_ELASTIC_HERO_ART,
  heroCanvasColor = "#EFEBE6",
  heroInkColor = "#38190B",
  heroAccentColor = "#FF9E00",
  heroContent,
  links = DEFAULT_ELASTIC_MORPH_LINKS,
  aboutKicker = "About ChaDi",
  aboutParagraphs = DEFAULT_LIQUID_WAVE_PARAGRAPHS,
  aboutBgColor = "#F7F7F5",
  mutedInkColor = "#C4C6CB",
  activeInkColor = "#1A232C",
  runwayVh = 480,
  showScrollCue = true,
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: LiquidBubbleBloomTransitionProps) => {
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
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
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(sEl);
    return () => ro.disconnect();
  }, [forceMobile, useViewportScroll]);

  useEffect(() => {
    const runwayEl = runwayRef.current;
    if (!runwayEl) return;

    const findScrollParent = (el: HTMLElement | null): HTMLElement | null => {
      let cur = el?.parentElement ?? null;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        const oy = window.getComputedStyle(cur).overflowY;
        if (
          (oy === "auto" || oy === "scroll" || oy === "overlay") &&
          cur.scrollHeight > cur.clientHeight + 2
        ) {
          return cur;
        }
        cur = cur.parentElement;
      }
      return null;
    };

    const scrollRoot =
      showScrollCue && !useViewportScroll
        ? scrollBoxRef.current
        : findScrollParent(runwayEl);

    let rafId = 0;

    const readTarget = () => {
      const rEl = runwayRef.current;
      if (!rEl) return 0;
      const rootRect = scrollRoot
        ? scrollRoot.getBoundingClientRect()
        : { top: 0, bottom: window.innerHeight };
      const viewHeight = Math.max(240, rootRect.bottom - rootRect.top);
      const runwayRect = rEl.getBoundingClientRect();
      const maxTravel = Math.max(1, rEl.offsetHeight - viewHeight);
      return clamp01((rootRect.top - runwayRect.top) / maxTravel);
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
      // Smooth exponential damping glides across wheel ticks instead of jumping abruptly
      const next = cur + diff * 0.18;
      smoothedProgressRef.current = next;
      setProgress(next);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetProgressRef.current = readTarget();
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const initial = readTarget();
    targetProgressRef.current = initial;
    smoothedProgressRef.current = initial;
    setProgress(initial);

    const target: EventTarget = scrollRoot ?? window;
    target.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [showScrollCue, useViewportScroll, forceMobile, runwayVh, reducedMotion]);

  const isMobile = forceMobile || stageSize.width < 760;
  const p = reducedMotion ? 1 : progress;

  // Phase 1 (0.00 -> 0.38): Slow, fluid crest-to-pinch (twice as gradual across first 38% of scroll)
  // Phase 2 & 3 (0.38 -> 0.72): Severed orb lift to center & irregular multi-wave bloom
  const bloomT = clamp01(p / 0.72);
  const aspect = stageSize.width / Math.max(240, stageSize.height);
  const {
    waveVisible,
    wavePolygon,
    waveRimPath,
    bubbleVisible,
    fullyCovered,
    bubblePolygon,
    bubbleRimPath,
  } = computeBubbleBloomGeometry(bloomT, aspect);

  // Subtle Hero recede & dim synced cleanly with bloom expansion
  const heroEase = smoothstep(bloomT);
  const heroScale = 1 - heroEase * 0.035;
  const heroDim = heroEase * 0.14;

  // Phase 4 (0.64 -> 0.96): Bidirectional letter-by-letter color reveal across About paragraphs
  const inkPhase = clamp01((p - 0.64) / 0.32);
  const mutedRgb = parseHexRgb(mutedInkColor);
  const activeRgb = parseHexRgb(activeInkColor);

  const paragraphOffsets = aboutParagraphs.reduce<number[]>((acc, _, idx) => {
    if (idx === 0) return [0];
    return [...acc, acc[idx - 1] + aboutParagraphs[idx - 1].length + 4];
  }, []);

  const totalUnits = aboutParagraphs.reduce(
    (sum, text, idx) => sum + text.length + (idx < aboutParagraphs.length - 1 ? 4 : 0),
    0
  );

  // Shared About Canvas Content rendered identically inside both the rising wave portal and the detached bubble orb
  const aboutCanvasContent = (
    <div
      style={{ backgroundColor: aboutBgColor }}
      className="relative w-full h-full flex flex-col justify-between overflow-hidden"
    >
      {/* Architectural vertical guide rails & horizontal top rule with + crosshairs */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 ${
          isMobile ? "left-4 right-4" : "left-10 lg:left-20 right-10 lg:right-20"
        } border-x border-black/[0.08]`}
      >
        <div
          className={`absolute inset-x-0 ${
            isMobile ? "top-[72px]" : "top-[104px]"
          } border-t border-black/[0.08]`}
        >
          <span className="absolute -left-[5px] -top-[7px] text-[13px] font-mono leading-none text-black/45">
            +
          </span>
          <span className="absolute -right-[5px] -top-[7px] text-[13px] font-mono leading-none text-black/45">
            +
          </span>
        </div>
      </div>

      {/* Top Wordmark & Kicker Visible Inside Portal & Settled Canvas */}
      <div
        style={{ opacity: bloomT > 0.05 ? clamp01((bloomT - 0.05) / 0.45) : 0 }}
        className={`relative z-10 flex items-center justify-between ${
          isMobile ? "px-8 pt-6" : "px-16 lg:px-28 pt-9"
        }`}
      >
        <span
          style={{ color: activeInkColor }}
          className="text-[18px] sm:text-[21px] font-extrabold tracking-[-0.04em]"
        >
          {brandName}
        </span>
        <span
          style={{ color: activeInkColor }}
          className="text-[11px] font-mono uppercase tracking-[0.16em] opacity-55"
        >
          {aboutKicker}
        </span>
      </div>

      {/* Spaced Editorial Paragraphs Revealed Inside Bubble & Lit Letter-by-Letter */}
      <div
        className={`relative z-10 flex-1 flex flex-col justify-center ${
          isMobile ? "px-8 py-6 gap-5" : "px-16 lg:px-28 py-10 gap-7"
        }`}
      >
        <div className={`w-full ${isMobile ? "max-w-[320px]" : "max-w-[600px]"} mx-auto space-y-5 sm:space-y-7`}>
          {aboutParagraphs.map((paragraph, pIdx) => {
            const startOffset = paragraphOffsets[pIdx] ?? 0;
            const chars = paragraph.split("");

            return (
              <p
                key={`p-${pIdx}`}
                style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                className={`${
                  isMobile
                    ? "text-[18px] leading-[1.34]"
                    : "text-[25px] sm:text-[29px] lg:text-[32px] leading-[1.24]"
                } font-normal tracking-[-0.015em]`}
              >
                {chars.map((char, cIdx) => {
                  const threshold = (startOffset + cIdx) / Math.max(1, totalUnits);
                  const feather = 4 / Math.max(1, totalUnits);
                  const lit = clamp01((inkPhase - threshold) / feather);
                  const color = mixRgb(mutedRgb, activeRgb, lit);

                  return (
                    <span key={cIdx} style={{ color }}>
                      {char}
                    </span>
                  );
                })}
              </p>
            );
          })}
        </div>
      </div>

      <div className={isMobile ? "h-6" : "h-10"} />
    </div>
  );

  const stickyHeightClass =
    showScrollCue && !useViewportScroll
      ? isMobile
        ? "h-[690px]"
        : "h-[590px] sm:h-[630px]"
      : "h-screen";

  const runwayStyle =
    useViewportScroll || !showScrollCue
      ? { height: `${runwayVh}vh` }
      : { height: `${Math.round((isMobile ? 690 : 620) * (runwayVh / 100))}px` };

  const stickySection = (
    <section
      ref={runwayRef}
      style={{
        ...runwayStyle,
        backgroundColor: heroCanvasColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={`relative w-full select-none ${className}`}
    >
      <style>{`
        @keyframes chadi-lbb-cue-bob {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, 5px, 0); }
        }
      `}</style>

      <div
        ref={stageRef}
        className={`sticky top-0 w-full ${stickyHeightClass} overflow-hidden`}
      >
        {/* Layer 1: Elastic Morph Hero (or custom heroContent slot) */}
        <div
          style={{
            transform: `scale(${heroScale.toFixed(4)})`,
            transformOrigin: "center top",
          }}
          className="relative z-10 w-full h-full will-change-transform"
        >
          {heroContent ? (
            <div className="w-full h-full">{heroContent}</div>
          ) : (
            <ElasticMorphNavbar
              brandName={brandName}
              hoverBrandName={hoverBrandName}
              ctaLabel={ctaLabel}
              heroHeadline={heroHeadline}
              heroSubheadline={heroSubheadline}
              heroCtaLabel={heroCtaLabel}
              heroImageUrl={heroImageUrl}
              canvasColor={heroCanvasColor}
              inkColor={heroInkColor}
              accentColor={heroAccentColor}
              links={links}
              includeHero
              forceMobile={isMobile}
              className="h-full min-h-full rounded-none"
            />
          )}

          {/* Subtle contrast veil as wave & bubble swell */}
          <div
            aria-hidden="true"
            style={{ opacity: heroDim }}
            className="pointer-events-none absolute inset-0 bg-black z-30"
          />

          {/* Scroll cue over resting hero */}
          <div
            aria-hidden="true"
            style={{ opacity: clamp01(1 - p / 0.07) }}
            className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/75 backdrop-blur-sm border border-black/[0.08] shadow-sm"
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#38190B]/75 whitespace-nowrap">
              Scroll to bloom
            </span>
          </div>
        </div>

        {/* Layer 2A: Rising & Pinching Water Wave Portal (revealing About canvas inside) */}
        {waveVisible && (
          <div
            aria-hidden="true"
            style={{
              clipPath: wavePolygon,
              pointerEvents: "none",
            }}
            className="absolute inset-0 z-20 overflow-hidden"
          >
            {aboutCanvasContent}
          </div>
        )}

        {/* Layer 2B: Detached Buoyant Liquid Bubble -> Irregular Wavy Bloom Portal */}
        <div
          aria-hidden={!bubbleVisible}
          style={{
            visibility: bubbleVisible ? "visible" : "hidden",
            clipPath: bubblePolygon,
            pointerEvents: bloomT > 0.72 ? "auto" : "none",
          }}
          className="absolute inset-0 z-20 overflow-hidden"
        >
          {aboutCanvasContent}
        </div>

        {/* Subtle Liquid Rim Strokes Tracing the Pinch Wave and Wavy Bubble Edge */}
        {((waveVisible && waveRimPath) || (bubbleVisible && !fullyCovered && bubbleRimPath)) && (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full z-30"
          >
            {waveVisible && waveRimPath && (
              <path
                d={waveRimPath}
                fill="none"
                stroke={heroInkColor}
                strokeOpacity="0.16"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            )}
            {bubbleVisible && !fullyCovered && bubbleRimPath && (
              <path
                d={bubbleRimPath}
                fill="none"
                stroke={heroInkColor}
                strokeOpacity="0.16"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            )}
          </svg>
        )}
      </div>
    </section>
  );

  if (!showScrollCue) {
    return stickySection;
  }

  const cueHeightClass = useViewportScroll ? "min-h-screen" : "h-full min-h-full";

  const scrollUpCue = (
    <div
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={`relative w-full ${cueHeightClass} bg-white flex flex-col items-center justify-center px-6 text-center select-none`}
    >
      <svg
        viewBox="0 0 24 38"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="mb-4 w-5 h-8 text-[#A1A1AA]"
        style={{
          animation: reducedMotion ? "none" : "chadi-lbb-cue-bob 1.8s ease-in-out infinite",
        }}
      >
        <path d="M12 36V4" />
        <path d="M6 10l6-6 6 6" />
      </svg>
      <p className="text-sm sm:text-base font-medium text-[#71717A] tracking-tight">
        Scroll up
      </p>
    </div>
  );

  if (useViewportScroll) {
    return (
      <div className="relative w-full bg-white">
        {stickySection}
        {scrollUpCue}
      </div>
    );
  }

  return (
    <div
      ref={scrollBoxRef}
      className={`relative w-full ${
        isMobile ? "h-[690px]" : "h-[590px] sm:h-[630px]"
      } overflow-y-auto overscroll-contain rounded-2xl bg-white border border-black/10`}
    >
      {stickySection}
      {scrollUpCue}
    </div>
  );
};

export const LiquidWaveTransition = LiquidBubbleBloomTransition;
export default LiquidBubbleBloomTransition;
