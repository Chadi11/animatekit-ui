import { useState, useEffect, useRef, useCallback } from "react";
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
  showScrollCue?: boolean;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  className?: string;
}

export const DEFAULT_SCRIBBLE_NAV_LINKS: ScribbleNavLink[] = [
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
  return [255, 90, 0];
};

interface HeroDot {
  hx: number;
  hy: number;
  x: number;
  y: number;
  phaseOffset: number;
}

const DESKTOP_SCRIBBLE_PATH = [
  "M -140 60",
  "C 120 -60, 820 -40, 1140 40",
  "C 1240 80, 40 120, -140 165",
  "C -200 200, 920 150, 1160 220",
  "C 1240 265, 20 285, -140 340",
  "C -210 385, 940 330, 1160 400",
  "C 1240 445, 30 470, -140 530",
  "C -200 570, 900 535, 1180 610",
].join(" ");

const MOBILE_SCRIBBLE_PATH = [
  "M -90 40",
  "C 100 -40, 360 -20, 490 60",
  "C 540 120, 0 135, -90 190",
  "C -130 235, 380 215, 490 290",
  "C 540 345, -10 365, -90 430",
  "C -130 480, 390 465, 490 545",
  "C 540 600, -10 615, -90 680",
  "C -120 730, 360 710, 500 780",
].join(" ");

export const ScribbleWipeTransition = ({
  brandName = "Kinetix",
  navLinks = DEFAULT_SCRIBBLE_NAV_LINKS,
  navCtaLabel = "Get access",
  heroDotTitle = "PRO UI",
  heroDescription = "Expressive scroll-driven transitions crafted with pure React, SVG geometry, and responsive dot-matrix light physics.",
  heroCtaLabel = "Explore work",
  featureEyebrow = "02 · REVEALED LAYER",
  featureTitle = "One sweeping stroke bridges dark craft to bright clarity.",
  featureDescription = "As visitors scroll down, a thick hand-tuned SVG brush scribble fills the frame in vivid vermilion and cleanly clears out to uncover the next editorial band while keeping your floating navigation anchored.",
  cardKicker = "Interactive System",
  cardTitle = "Ready for desktop, touchscreens, and full-bleed stages.",
  cardDescription = "Every transition path recalculates smoothly across aspect ratios so fast flicks, reverse scrolling, and 390px viewports stay crisp at 60fps.",
  cardCtaLabel = "Inspect system",
  heroBgColor = "#0A0A0B",
  scribbleColor = "#FF5A00",
  featureBgColor = "#FBF2EB",
  dotColor = "#F4F0EC",
  waveLightColor = "#FF9E00",
  runwayVh = 260,
  showScrollCue = true,
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: ScribbleWipeTransitionProps) => {
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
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
    const pathEl = scribblePathRef.current;
    if (!pathEl) return;
    try {
      const len = pathEl.getTotalLength();
      if (len > 0) setPathLength(len);
    } catch {
      // Ignore if SVG not yet measured
    }
  }, [isMobile]);

  // Build interactive dot-matrix typography inside Obsidian Hero
  const buildHeroDots = useCallback(() => {
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const width = Math.max(260, Math.round(wrap.clientWidth));
    const displayText = (heroDotTitle || "PRO UI").trim() || "PRO UI";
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

  // Dot-matrix ocean wave animation loop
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
      const targetStrength = ptr.active ? 1 : 0;
      ptr.strength += (targetStrength - ptr.strength) * 0.11;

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
          // Gentle ambient shimmer wave across hero dots at rest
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

  // Scroll tracking (supports inline PreviewFrame box, Fullscreen modal containers, and window scroll)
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

  // Scribble wipe timing:
  // 0.04..0.50 -> scribble strokes paint IN covering the whole screen
  // 0.50..0.54 -> full coverage swap from Obsidian Hero to Warm Cream Feature
  // 0.54..0.95 -> scribble strokes sweep OUT revealing Warm Cream Feature underneath
  const scribbleInT = smoothstep((progress - 0.04) / 0.46);
  const scribbleOutT = smoothstep((progress - 0.54) / 0.41);
  const showFeatureLayer = reducedMotion ? progress >= 0.5 : progress >= 0.51;

  // Dasharray/offset math so the stroke draws in cleanly and un-draws smoothly off the canvas
  let dashOffset = pathLength;
  const dashArray = `${pathLength} ${pathLength * 2}`;
  if (progress <= 0.52) {
    dashOffset = pathLength * (1 - scribbleInT);
  } else {
    dashOffset = -pathLength * scribbleOutT;
  }

  const scribbleVisible = !reducedMotion && progress > 0.025 && progress < 0.975;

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
        {/* Persistent Large Rounded Floating Navbar */}
        <header
          className={`absolute left-0 right-0 z-30 flex justify-center pointer-events-none ${
            isMobile ? "top-3 px-3" : "top-5 px-6 md:px-10"
          }`}
        >
          <div
            style={{
              backgroundColor: showFeatureLayer ? "rgba(18, 18, 22, 0.92)" : "rgba(22, 22, 26, 0.86)",
              borderColor: showFeatureLayer ? "rgba(255, 255, 255, 0.14)" : "rgba(255, 255, 255, 0.16)",
              backdropFilter: "blur(14px)",
            }}
            className={`pointer-events-auto w-full max-w-[1040px] rounded-full border shadow-[0_14px_40px_rgba(0,0,0,0.28)] transition-colors duration-300 ${
              isMobile ? "px-4 py-2.5" : "px-6 py-3"
            }`}
          >
            <div className="flex items-center justify-between gap-4">
              <a
                href="#top"
                onClick={(e) => e.preventDefault()}
                className="text-base sm:text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
              >
                {brandName}
              </a>

              {!isMobile && (
                <nav className="flex items-center gap-7">
                  {navLinks.map((item) => {
                    const active = activeNav === item.label;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setActiveNav(item.label)}
                        className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                          active ? "text-[#FF9E00]" : "text-zinc-300 hover:text-white"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </nav>
              )}

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveNav(navLinks[0]?.label ?? "Work")}
                  className="rounded-full bg-[#FF5A00] hover:bg-[#ff6d1f] text-white font-semibold text-xs sm:text-sm px-4 py-2 whitespace-nowrap shrink-0 transition-colors"
                >
                  {navCtaLabel}
                </button>
                {isMobile && (
                  <button
                    type="button"
                    aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                    onClick={() => setMobileMenuOpen((v) => !v)}
                    className="w-9 h-9 rounded-full border border-white/15 bg-white/10 text-white flex items-center justify-center shrink-0"
                  >
                    {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </div>

            {isMobile && mobileMenuOpen && (
              <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center justify-center gap-3 pb-1">
                {navLinks.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setActiveNav(item.label);
                      setMobileMenuOpen(false);
                    }}
                    className={`text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${
                      activeNav === item.label ? "bg-[#FF5A00] text-white" : "text-zinc-300 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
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
              className={`mt-4 sm:mt-6 text-[#D6D3CD] leading-relaxed max-w-xl ${
                isMobile ? "text-sm px-2" : "text-base sm:text-lg"
              }`}
            >
              {heroDescription}
            </p>

            <div className="mt-7 sm:mt-8">
              <CircleMorphButton
                label={heroCtaLabel}
                buttonColor="#FF5A00"
                textColor="#0A0A0B"
                circleColor="#FFFFFF"
                size={isMobile ? "sm" : "md"}
              />
            </div>
          </div>

          <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-[11px] font-mono uppercase tracking-[0.22em] text-zinc-400 whitespace-nowrap">
            Scroll to scribble reveal
          </p>
        </section>

        {/* SECTION 2: Warm Cream Feature Layer with Split Copy + Feature Card + Arrow Reveal Button */}
        <section
          aria-hidden={!showFeatureLayer}
          style={{
            backgroundColor: featureBgColor,
            color: "#121215",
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
            {/* Left Copy Column */}
            <div className={`${isMobile ? "" : "col-span-5"} space-y-4`}>
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#D94A00]">
                {featureEyebrow}
              </p>
              <h2
                style={{ textWrap: "balance" }}
                className={`font-extrabold tracking-[-0.03em] leading-[1.08] text-[#121215] ${
                  isMobile ? "text-2xl" : "text-3xl lg:text-[42px]"
                }`}
              >
                {featureTitle}
              </h2>
              <p
                className={`text-[#4A443F] leading-relaxed ${
                  isMobile ? "text-sm" : "text-base"
                }`}
              >
                {featureDescription}
              </p>
            </div>

            {/* Right Big Architectural Feature Card containing Arrow Reveal Button */}
            <div className={isMobile ? "" : "col-span-7"}>
              <div
                style={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "rgba(18, 18, 21, 0.1)",
                }}
                className={`rounded-[28px] border shadow-[0_24px_64px_rgba(18,18,21,0.08)] flex flex-col justify-between ${
                  isMobile ? "p-6 gap-6" : "p-9 lg:p-11 gap-8 min-h-[340px]"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 border-b border-black/10 pb-4">
                    <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#5C554F]">
                      {cardKicker}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-[#FF5A00]">
                      02 / 02
                    </span>
                  </div>

                  <h3
                    style={{ textWrap: "balance" }}
                    className={`font-bold tracking-[-0.025em] leading-[1.15] text-[#121215] ${
                      isMobile ? "text-xl" : "text-2xl lg:text-[32px]"
                    }`}
                  >
                    {cardTitle}
                  </h3>

                  <p className={`text-[#554E48] leading-relaxed ${isMobile ? "text-sm" : "text-[15px]"}`}>
                    {cardDescription}
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between gap-4 flex-wrap">
                  <ArrowRevealButton
                    label={cardCtaLabel}
                    buttonColor="#0D0D0F"
                    textColor="#FFFFFF"
                    size={isMobile ? "sm" : "md"}
                  />
                  <span className="text-xs font-mono uppercase tracking-widest text-[#7A726B]">
                    Scroll up to rewind
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* GIANT SVG SCRIBBLE WIPE OVERLAY */}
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
            ref={scribblePathRef}
            d={isMobile ? MOBILE_SCRIBBLE_PATH : DESKTOP_SCRIBBLE_PATH}
            fill="none"
            stroke={scribbleColor}
            strokeWidth={isMobile ? 235 : 225}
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

export default ScribbleWipeTransition;
