import { useState, useEffect, useRef, useCallback } from "react";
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
  showScrollCue?: boolean;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  className?: string;
}

export const DEFAULT_RIBBON_NAV_LINKS: RibbonNavLink[] = [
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
  return [255, 158, 0];
};

interface HeroDot {
  hx: number;
  hy: number;
  x: number;
  y: number;
  phaseOffset: number;
}

// Sleek top-right entering ribbon that loops gracefully across the header zone before sweeping down to full coverage
const DESKTOP_RIBBON_PATH = [
  "M 1140 52",
  "C 760 14, 240 20, 24 62",
  "C -46 76, -44 152, 44 166",
  "C 320 202, 740 198, 960 176",
  "C 1135 160, 1150 270, 935 294",
  "C 620 326, 210 318, -55 352",
  "C -165 368, -148 456, 36 472",
  "C 365 496, 830 480, 1135 516",
  "C 1185 538, 440 578, -150 604",
].join(" ");

const MOBILE_RIBBON_PATH = [
  "M 470 46",
  "C 310 14, 90 18, 12 66",
  "C -24 90, -20 170, 28 184",
  "C 145 216, 325 210, 445 196",
  "C 520 190, 520 296, 420 322",
  "C 265 360, 80 352, -35 390",
  "C -95 415, -80 505, 32 522",
  "C 190 546, 375 535, 480 575",
  "C 525 605, 160 660, -70 708",
].join(" ");

export const RibbonScribbleTransition = ({
  brandName = "Ordix Studio",
  navLinks = DEFAULT_RIBBON_NAV_LINKS,
  navCtaLabel = "Request audit",
  heroDotTitle = "ORDIX",
  heroDescription = "Surgical scroll choreography crafted with crisp geometric surfaces, ocean-ripple dot typography, and a ribbon stroke that widens into full-bleed clarity.",
  heroCtaLabel = "Explore systems",
  featureEyebrow = "02 · WARM LINEN CHAPTER",
  featureTitle = "A single ribbon accelerates from subtle accent to full screen.",
  featureDescription = "Starting thin along the upper edge and expanding dynamically on scroll, the Warm Amber stroke connects an Obsidian dot-matrix opening directly to Deep Espresso editorial precision.",
  cardKicker = "Alternating Stack Palette",
  cardTitle = "Architectural framing, responsive at every scroll velocity.",
  cardDescription = "Calibrated Bezier loops keep the floating 8px-cornered header readable as the stroke widens from a sharp line into a complete viewport wipe.",
  cardCtaLabel = "Inspect stack",
  heroBgColor = "#09090B",
  scribbleColor = "#FF9E00",
  featureBgColor = "#EFEBE6",
  espressoColor = "#38190B",
  dotColor = "#EFEBE6",
  waveLightColor = "#FF9E00",
  minRibbonWidth = 28,
  runwayVh = 280,
  showScrollCue = true,
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: RibbonScribbleTransitionProps) => {
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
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
  const [reducedMotion, setReducedMotion] = useState(false);

  const dotsRef = useRef<HeroDot[]>([]);
  const canvasDimsRef = useRef({ width: 820, height: 210 });
  const pointerRef = useRef({
    targetX: -9999,
    targetY: -9999,
    x: -9999,
    y: -9999,
    active: false,
    strength: 0,
    vx: 0,
    vy: 0,
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setContainerWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isMobile = forceMobile || containerWidth < 720;

  useEffect(() => {
    const p = ribbonPathRef.current;
    if (!p) return;
    try {
      const len = p.getTotalLength();
      if (len > 0) setPathLength(len);
    } catch {
      // ignore unmounted SVG
    }
  }, [isMobile]);

  const buildHeroDots = useCallback(() => {
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const width = Math.max(260, Math.round(wrap.clientWidth));
    const displayText = (heroDotTitle || "ORDIX").trim() || "ORDIX";
    const step = isMobile ? 5.1 : 8.2;
    const height = isMobile
      ? Math.max(112, Math.round(width * 0.33))
      : Math.max(168, Math.min(250, Math.round(width * 0.23)));

    canvasDimsRef.current = { width, height };

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const offscreen = document.createElement("canvas");
    offscreen.width = width;
    offscreen.height = height;
    const octx = offscreen.getContext("2d");
    if (!octx) return;

    octx.clearRect(0, 0, width, height);
    octx.fillStyle = "#FFFFFF";
    octx.textAlign = "center";
    octx.textBaseline = "middle";

    let fontPx = Math.round(height * 0.9);
    const maxAllowedW = width * 0.94;
    const family = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
    octx.font = `800 ${fontPx}px ${family}`;
    const measured = octx.measureText(displayText).width;
    if (measured > maxAllowedW && measured > 0) {
      fontPx = Math.max(30, Math.floor(fontPx * (maxAllowedW / measured)));
      octx.font = `800 ${fontPx}px ${family}`;
    }

    octx.fillText(displayText, width / 2, height * 0.54);

    const imgData = octx.getImageData(0, 0, width, height).data;
    const nextDots: HeroDot[] = [];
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
        const alpha = imgData[(py * width + px) * 4 + 3];
        if (alpha > 118) {
          nextDots.push({
            hx: px,
            hy: py,
            x: px,
            y: py,
            phaseOffset: c * 0.14 + r * 0.08,
          });
        }
      }
    }

    dotsRef.current = nextDots;
  }, [heroDotTitle, isMobile]);

  useEffect(() => {
    let mounted = true;
    const runBuild = () => {
      if (mounted) buildHeroDots();
    };
    runBuild();
    if (document.fonts?.ready) {
      document.fonts.ready.then(runBuild).catch(() => {});
    }
    const wrap = canvasWrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(runBuild);
    ro.observe(wrap);
    return () => {
      mounted = false;
      ro.disconnect();
    };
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
        const prevX = ptr.x < -500 ? ptr.targetX : ptr.x;
        const prevY = ptr.y < -500 ? ptr.targetY : ptr.y;
        ptr.x = prevX + (ptr.targetX - prevX) * 0.18;
        ptr.y = prevY + (ptr.targetY - prevY) * 0.18;
        ptr.vx = (ptr.targetX - prevX) * 0.18;
        ptr.vy = (ptr.targetY - prevY) * 0.18;
      } else {
        ptr.vx *= 0.88;
        ptr.vy *= 0.88;
      }

      const radius = isMobile ? 95 : 145;
      const baseRadius = isMobile ? 2.0 : 3.0;
      const dots = dotsRef.current;

      if (ptr.strength > 0.02 && ptr.x > -400) {
        const aura = ctx.createRadialGradient(ptr.x, ptr.y, 4, ptr.x, ptr.y, radius * 0.9);
        aura.addColorStop(
          0,
          `rgba(${lightRgb[0]}, ${lightRgb[1]}, ${lightRgb[2]}, ${(0.22 * ptr.strength).toFixed(3)})`
        );
        aura.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, width, height);
      }

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        let targetX = dot.hx;
        let targetY = dot.hy;
        let heat = 0;
        let rScale = 1;

        if (!reducedMotion && ptr.strength > 0.008 && ptr.x > -400) {
          const dx = dot.hx - ptr.x;
          const dy = dot.hy - ptr.y;
          const dist = Math.hypot(dx, dy);

          if (dist < radius) {
            const norm = 1 - dist / radius;
            const envelope = norm * norm * (3 - 2 * norm) * ptr.strength;
            const oceanWave = Math.sin(dist * 0.055 - t * 4.4 + dot.phaseOffset * 0.15);
            const swell = Math.cos(dot.hx * 0.024 - t * 2.3) * 0.45 + 0.55;
            const nx = dist > 0.001 ? dx / dist : 0;
            const ny = dist > 0.001 ? dy / dist : 0;

            const pushDist =
              envelope *
              ((isMobile ? 10 : 16) * (0.45 + 0.55 * swell) + oceanWave * (isMobile ? 4.5 : 7.5));
            const tangentialLift =
              envelope * Math.sin(t * 3.1 + dot.phaseOffset) * (isMobile ? 2.2 : 3.8);

            targetX = dot.hx + nx * pushDist + ptr.vx * envelope * 0.4;
            targetY = dot.hy + ny * pushDist + tangentialLift + ptr.vy * envelope * 0.4;
            heat = Math.min(1, envelope * (0.72 + 0.28 * (oceanWave * 0.5 + 0.5)) * 1.15);
            rScale = 1 + envelope * (0.26 + 0.16 * oceanWave);
          }
        } else if (!reducedMotion) {
          const ambientSweep = Math.sin(dot.hx * 0.015 - t * 1.9 + dot.phaseOffset * 0.2);
          heat = Math.max(0, (ambientSweep - 0.35) * 0.38);
        }

        dot.x += (targetX - dot.x) * 0.15;
        dot.y += (targetY - dot.y) * 0.15;

        const r = Math.round(baseRgb[0] + (lightRgb[0] - baseRgb[0]) * heat);
        const g = Math.round(baseRgb[1] + (lightRgb[1] - baseRgb[1]) * heat);
        const b = Math.round(baseRgb[2] + (lightRgb[2] - baseRgb[2]) * heat);

        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, baseRadius * rScale, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [dotColor, isMobile, reducedMotion, waveLightColor]);

  // Unified scroll observer supporting inline preview frame, Fullscreen overlay modal, and window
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

    const scrollParent: HTMLElement | Window = scrollRoot ?? window;
    let rafId = 0;

    const computeProgress = () => {
      rafId = 0;
      const rRect = runwayEl.getBoundingClientRect();
      if (scrollParent === window) {
        const vh = window.innerHeight || 800;
        const maxScroll = Math.max(1, runwayEl.offsetHeight - vh);
        setProgress(clamp01(-rRect.top / maxScroll));
      } else {
        const pEl = scrollParent as HTMLElement;
        const pRect = pEl.getBoundingClientRect();
        const viewH = Math.max(240, pRect.height);
        const maxScroll = Math.max(1, runwayEl.offsetHeight - viewH);
        setProgress(clamp01((pRect.top - rRect.top) / maxScroll));
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = requestAnimationFrame(computeProgress);
    };

    computeProgress();
    scrollParent.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      scrollParent.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [showScrollCue, useViewportScroll, runwayVh, forceMobile]);

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = canvasWrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerRef.current.targetX = e.clientX - rect.left;
    pointerRef.current.targetY = e.clientY - rect.top;
    pointerRef.current.active = true;
  };

  const handleCanvasPointerLeave = () => {
    pointerRef.current.active = false;
  };

  // Progressive ribbon stroke mechanics:
  // 0.02..0.54 -> draws in sleek from top-right (28px) while continuously thickening up to full-bleed ~275px coverage
  // 0.54..0.57 -> swaps seamlessly from Obsidian Hero (#09090B) to Warm Linen Feature (#EFEBE6) behind full amber ribbon
  // 0.57..0.96 -> sweeps out cleanly to unveil Warm Linen section
  const drawInT = smoothstep((progress - 0.02) / 0.52);
  const sweepOutT = smoothstep((progress - 0.57) / 0.39);
  const showFeatureLayer = reducedMotion ? progress >= 0.54 : progress >= 0.55;

  const growT = clamp01((progress - 0.14) / 0.38);
  const growEased = Math.pow(growT, 1.85);
  const baseStartW = isMobile ? Math.max(16, minRibbonWidth * 0.85) : minRibbonWidth;
  const maxFullW = isMobile ? 250 : 285;
  const animatedStrokeWidth =
    progress <= 0.57
      ? baseStartW + (maxFullW - baseStartW) * growEased
      : maxFullW - (maxFullW - baseStartW * 2.2) * Math.pow(sweepOutT, 0.9);

  let dashOffset = pathLength;
  const dashArray = `${pathLength} ${pathLength * 2}`;
  if (progress <= 0.56) {
    dashOffset = pathLength * (1 - drawInT);
  } else {
    dashOffset = -pathLength * sweepOutT;
  }

  const scribbleVisible = !reducedMotion && progress > 0.015 && progress < 0.985;

  const stickyHeightClass =
    showScrollCue && !useViewportScroll ? "h-[590px] sm:h-[630px]" : "h-screen";
  const runwayStyle =
    useViewportScroll || !showScrollCue
      ? { height: `${runwayVh}vh` }
      : { height: `${Math.round(620 * (runwayVh / 100))}px` };

  const transitionSection = (
    <div
      ref={runwayRef}
      style={{
        ...runwayStyle,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={`relative w-full select-none shrink-0 ${className}`}
    >
      <div
        ref={stageRef}
        className={`sticky top-0 w-full ${stickyHeightClass} overflow-hidden`}
      >
        {/* Crisp Architectural Floating Navbar (Non-Round, 8px Corners) */}
        <header
          className={`absolute left-0 right-0 z-30 flex justify-center pointer-events-none ${
            isMobile ? "top-3 px-3" : "top-5 px-6 md:px-10"
          }`}
        >
          <div
            style={{
              backgroundColor: showFeatureLayer
                ? "rgba(239, 235, 230, 0.94)"
                : "rgba(18, 18, 22, 0.88)",
              borderColor: showFeatureLayer
                ? "rgba(56, 25, 11, 0.16)"
                : "rgba(239, 235, 230, 0.16)",
              backdropFilter: "blur(14px)",
            }}
            className={`pointer-events-auto w-full max-w-[1060px] rounded-[8px] border shadow-[0_14px_38px_rgba(0,0,0,0.22)] transition-colors duration-300 ${
              isMobile ? "px-3.5 py-2.5" : "px-5 py-2.5"
            }`}
          >
            <div className="flex items-center justify-between gap-4">
              <a
                href="#top"
                onClick={(e) => e.preventDefault()}
                style={{ color: showFeatureLayer ? espressoColor : featureBgColor }}
                className="text-base sm:text-lg font-extrabold tracking-tight whitespace-nowrap shrink-0 transition-colors"
              >
                {brandName}
              </a>

              {!isMobile && (
                <nav className="flex items-center gap-6">
                  {navLinks.map((item) => {
                    const active = activeNav === item.label;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setActiveNav(item.label)}
                        style={{
                          color: active
                            ? showFeatureLayer
                              ? "#C85A2B"
                              : scribbleColor
                            : showFeatureLayer
                              ? espressoColor
                              : "#D2CDC6",
                        }}
                        className="relative py-1 text-xs uppercase tracking-[0.12em] font-semibold whitespace-nowrap shrink-0 transition-colors"
                      >
                        {item.label}
                        {active && (
                          <span
                            style={{
                              backgroundColor: showFeatureLayer ? "#C85A2B" : scribbleColor,
                            }}
                            className="absolute bottom-0 left-0 right-0 h-[2px]"
                          />
                        )}
                      </button>
                    );
                  })}
                </nav>
              )}

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveNav(navLinks[0]?.label ?? "Exhibits")}
                  style={{
                    backgroundColor: showFeatureLayer ? espressoColor : scribbleColor,
                    color: showFeatureLayer ? featureBgColor : heroBgColor,
                  }}
                  className="rounded-[6px] font-bold text-xs uppercase tracking-[0.08em] px-4 py-2 whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
                >
                  {navCtaLabel}
                </button>
                {isMobile && (
                  <button
                    type="button"
                    aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                    onClick={() => setMobileMenuOpen((v) => !v)}
                    style={{
                      borderColor: showFeatureLayer
                        ? "rgba(56, 25, 11, 0.2)"
                        : "rgba(239, 235, 230, 0.2)",
                      color: showFeatureLayer ? espressoColor : featureBgColor,
                    }}
                    className="w-9 h-9 rounded-[6px] border bg-transparent flex items-center justify-center shrink-0"
                  >
                    {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </div>

            {isMobile && mobileMenuOpen && (
              <div
                style={{
                  borderColor: showFeatureLayer
                    ? "rgba(56, 25, 11, 0.14)"
                    : "rgba(239, 235, 230, 0.14)",
                }}
                className="mt-2.5 pt-2.5 border-t flex flex-wrap items-center justify-center gap-2 pb-1"
              >
                {navLinks.map((item) => {
                  const active = activeNav === item.label;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setActiveNav(item.label);
                        setMobileMenuOpen(false);
                      }}
                      style={{
                        backgroundColor: active ? scribbleColor : "transparent",
                        color: active
                          ? heroBgColor
                          : showFeatureLayer
                            ? espressoColor
                            : featureBgColor,
                      }}
                      className="text-xs font-semibold uppercase tracking-[0.1em] px-3 py-1.5 rounded-[6px] transition-colors"
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </header>

        {/* SECTION 1: Obsidian Hero with Dot-Matrix Typography + Circle Morph CTA */}
        <section
          aria-hidden={showFeatureLayer}
          style={{
            backgroundColor: heroBgColor,
            opacity: showFeatureLayer ? 0 : 1,
            pointerEvents: showFeatureLayer ? "none" : "auto",
          }}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center px-5 sm:px-10 pt-20 pb-10"
        >
          <div className="w-full max-w-[980px] mx-auto flex flex-col items-center text-center">
            <div
              ref={canvasWrapRef}
              onPointerMove={handleCanvasPointerMove}
              onPointerLeave={handleCanvasPointerLeave}
              className="w-full flex items-center justify-center cursor-crosshair touch-pan-y"
            >
              <canvas
                ref={canvasRef}
                aria-label={heroDotTitle}
                className="block max-w-full"
              />
            </div>

            <p
              className={`mt-4 sm:mt-6 text-[#D8D3CA] leading-relaxed max-w-xl ${
                isMobile ? "text-sm px-2" : "text-base sm:text-lg"
              }`}
            >
              {heroDescription}
            </p>

            <div className="mt-7 sm:mt-8">
              <CircleMorphButton
                label={heroCtaLabel}
                buttonColor={scribbleColor}
                textColor={heroBgColor}
                circleColor={featureBgColor}
                size={isMobile ? "sm" : "md"}
              />
            </div>
          </div>

          <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-[11px] font-mono uppercase tracking-[0.22em] text-zinc-400 whitespace-nowrap">
            Scroll to launch ribbon
          </p>
        </section>

        {/* SECTION 2: Warm Linen Feature Layer with Deep Espresso Card & Arrow Reveal Button */}
        <section
          aria-hidden={!showFeatureLayer}
          style={{
            backgroundColor: featureBgColor,
            color: espressoColor,
            opacity: showFeatureLayer ? 1 : 0,
            pointerEvents: showFeatureLayer ? "auto" : "none",
          }}
          className={`absolute inset-0 z-10 flex items-center justify-center ${
            isMobile ? "px-4 pt-20 pb-8" : "px-8 md:px-14 pt-24 pb-10"
          }`}
        >
          <div
            className={`w-full max-w-[1120px] mx-auto grid items-center ${
              isMobile ? "grid-cols-1 gap-6" : "grid-cols-12 gap-10 lg:gap-14"
            }`}
          >
            <div className={`${isMobile ? "" : "col-span-5"} space-y-4`}>
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#C85A2B]">
                {featureEyebrow}
              </p>
              <h2
                style={{ textWrap: "balance", color: espressoColor }}
                className={`font-extrabold tracking-[-0.03em] leading-[1.08] ${
                  isMobile ? "text-2xl" : "text-3xl lg:text-[42px]"
                }`}
              >
                {featureTitle}
              </h2>
              <p
                style={{ color: "#5C4334" }}
                className={`leading-relaxed ${isMobile ? "text-sm" : "text-base"}`}
              >
                {featureDescription}
              </p>
            </div>

            <div className={isMobile ? "" : "col-span-7"}>
              <div
                style={{
                  backgroundColor: espressoColor,
                  color: featureBgColor,
                }}
                className={`rounded-[20px] shadow-[0_24px_64px_rgba(56,25,11,0.2)] flex flex-col justify-between ${
                  isMobile ? "p-6 gap-6" : "p-9 lg:p-11 gap-8 min-h-[340px]"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
                    <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#EFEBE6]/75">
                      {cardKicker}
                    </span>
                    <span
                      style={{ color: scribbleColor }}
                      className="text-xs font-mono tabular-nums font-bold"
                    >
                      02 / 02
                    </span>
                  </div>

                  <h3
                    style={{ textWrap: "balance" }}
                    className={`font-bold tracking-[-0.025em] leading-[1.15] text-[#EFEBE6] ${
                      isMobile ? "text-xl" : "text-2xl lg:text-[32px]"
                    }`}
                  >
                    {cardTitle}
                  </h3>

                  <p className={`text-[#EFEBE6]/80 leading-relaxed ${isMobile ? "text-sm" : "text-[15px]"}`}>
                    {cardDescription}
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between gap-4 flex-wrap">
                  <ArrowRevealButton
                    label={cardCtaLabel}
                    buttonColor={scribbleColor}
                    textColor={heroBgColor}
                    size={isMobile ? "sm" : "md"}
                  />
                  <span className="text-xs font-mono uppercase tracking-widest text-[#EFEBE6]/65">
                    Scroll up to rewind
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PROGRESSIVE EXPANDING SVG RIBBON SCRIBBLE OVERLAY */}
        <svg
          viewBox={isMobile ? "0 0 400 720" : "0 0 1000 600"}
          preserveAspectRatio="none"
          aria-hidden="true"
          style={{
            opacity: scribbleVisible ? 1 : 0,
          }}
          className="absolute inset-0 w-full h-full z-20 pointer-events-none"
        >
          <path
            ref={ribbonPathRef}
            d={isMobile ? MOBILE_RIBBON_PATH : DESKTOP_RIBBON_PATH}
            fill="none"
            stroke={scribbleColor}
            strokeWidth={animatedStrokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={dashArray}
            strokeDashoffset={dashOffset}
          />
        </svg>
      </div>
    </div>
  );

  if (showScrollCue && !useViewportScroll) {
    return (
      <div
        ref={scrollBoxRef}
        className="w-full h-[590px] sm:h-[630px] overflow-y-auto overscroll-contain relative rounded-xl"
      >
        {transitionSection}
      </div>
    );
  }

  return transitionSection;
};

export default RibbonScribbleTransition;
