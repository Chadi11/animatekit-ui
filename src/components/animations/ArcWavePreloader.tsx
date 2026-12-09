import { useState, useEffect, useRef } from "react";
import LiquidMetaballNav from "@/components/animations/LiquidMetaballNav";

export interface ArcWavePreloaderProps {
  brandName?: string;
  espressoBg?: string;
  amberColor?: string;
  creamRibbonColor?: string;
  heroCanvasBg?: string;
  wordmarkColor?: string;
  stepSpeed?: number;
  contained?: boolean;
  forceMobile?: boolean;
  onComplete?: () => void;
  className?: string;
}

type ArcPhase = "letters" | "sweep" | "done";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

interface CurveEdge {
  tx: number;
  midX: number;
  bx: number;
}

const buildBandPath = (left: CurveEdge, right: CurveEdge, h: number) => {
  const y1 = (h * 0.16).toFixed(1);
  const y2 = (h * 0.84).toFixed(1);
  const hStr = h.toFixed(1);

  return [
    `M ${left.tx.toFixed(1)} 0`,
    `C ${left.midX.toFixed(1)} ${y1}, ${left.midX.toFixed(1)} ${y2}, ${left.bx.toFixed(1)} ${hStr}`,
    `L ${right.bx.toFixed(1)} ${hStr}`,
    `C ${right.midX.toFixed(1)} ${y2}, ${right.midX.toFixed(1)} ${y1}, ${right.tx.toFixed(1)} 0`,
    "Z",
  ].join(" ");
};

const computeWaveEdges = (u: number, w: number, h: number) => {
  const t = clamp01(u);

  // Smooth curvature flip from rightward convex belly (+) during entry to leftward concave curve (-) past center
  const bowFlip =
    t < 0.48
      ? lerp(0.24, 0.15, t / 0.48)
      : lerp(0.15, -0.15, easeInOutCubic((t - 0.48) / 0.52));

  // Leading Amber front emerges from bottom-left corner (bx leads tx early) and sweeps past right edge
  const amberProgress = clamp01(t * 1.12);
  const amberTx = lerp(-w * 0.22, w * 1.38, amberProgress);
  const amberBx = lerp(-w * 0.08, w * 1.46, amberProgress);
  const amberMidX = (amberTx + amberBx) * 0.5 + w * (bowFlip * 1.05);

  // Cream/White ribbon pushes cleanly behind Amber, lagging ~12% progress behind
  const whiteProgress = clamp01((t - 0.07) / 0.93);
  const whiteTx = lerp(-w * 0.24, w * 1.32, whiteProgress);
  const whiteBx = lerp(-w * 0.12, w * 1.4, whiteProgress);
  const whiteMidX = (whiteTx + whiteBx) * 0.5 + w * (bowFlip * 0.95);

  // Hero reveal edge trails cleanly behind White/Cream, unveiling the Liquid Metaball Hero left-to-right
  const heroProgress = clamp01((t - 0.16) / 0.84);
  const heroTx = lerp(-w * 0.22, w * 1.24, heroProgress);
  const heroBx = lerp(-w * 0.14, w * 1.3, heroProgress);
  const heroBow =
    t < 0.55
      ? lerp(0.2, 0.12, t / 0.55)
      : lerp(0.12, -0.06, easeInOutCubic((t - 0.55) / 0.45));
  const heroMidX = (heroTx + heroBx) * 0.5 + w * heroBow;

  const rightOuter: CurveEdge = {
    tx: w + 180,
    midX: w + 180,
    bx: w + 180,
  };

  return {
    bgCover: buildBandPath({ tx: heroTx, midX: heroMidX, bx: heroBx }, rightOuter, h),
    amberBand: buildBandPath(
      { tx: heroTx, midX: heroMidX, bx: heroBx },
      { tx: amberTx, midX: amberMidX, bx: amberBx },
      h
    ),
    whiteBand: buildBandPath(
      { tx: heroTx, midX: heroMidX, bx: heroBx },
      { tx: whiteTx, midX: whiteMidX, bx: whiteBx },
      h
    ),
    stageHeight: h,
  };
};

export const ArcWavePreloader = ({
  brandName = "Animate UI",
  espressoBg = "#38190B",
  amberColor = "#FF9E00",
  creamRibbonColor = "#FFFFFF",
  heroCanvasBg = "#EFEBE6",
  wordmarkColor = "#EFEBE6",
  stepSpeed = 1.0,
  contained = true,
  forceMobile = false,
  onComplete,
  className = "",
}: ArcWavePreloaderProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const bgPathRef = useRef<SVGPathElement>(null);
  const amberPathRef = useRef<SVGPathElement>(null);
  const whitePathRef = useRef<SVGPathElement>(null);

  const [stageSize, setStageSize] = useState({ width: 1120, height: 620 });
  const [phase, setPhase] = useState<ArcPhase>("letters");
  const [reducedMotion, setReducedMotion] = useState(false);

  const safeBrand = brandName.trim() || "Animate UI";
  const chars = safeBrand.split("");

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setStageSize({ width: Math.round(r.width), height: Math.round(r.height) });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [forceMobile]);

  useEffect(() => {
    if (reducedMotion) {
      setPhase("done");
      onComplete?.();
      return;
    }

    setPhase("letters");
    const k = Math.max(0.5, Math.min(2, stepSpeed));
    const letterLeadMs = Math.round((chars.length * 48 + 680) / k);
    const sweepDurationMs = Math.round(1350 / k);

    let rafId = 0;
    const paintPaths = (u: number) => {
      const paths = computeWaveEdges(u, stageSize.width, stageSize.height);
      if (bgPathRef.current) bgPathRef.current.setAttribute("d", paths.bgCover);
      if (amberPathRef.current) amberPathRef.current.setAttribute("d", paths.amberBand);
      if (whitePathRef.current) whitePathRef.current.setAttribute("d", paths.whiteBand);
      if (wordmarkRef.current) {
        const fade = clamp01(1 - (u - 0.1) / 0.25);
        wordmarkRef.current.style.opacity = fade.toFixed(4);
      }
    };

    paintPaths(0);

    const startSweepTimer = window.setTimeout(() => {
      setPhase("sweep");
      const startTime = performance.now();

      const frame = (now: number) => {
        const raw = (now - startTime) / sweepDurationMs;
        const u = easeInOutCubic(clamp01(raw));
        paintPaths(u);
        if (raw < 1) {
          rafId = requestAnimationFrame(frame);
        } else {
          setPhase("done");
          onComplete?.();
        }
      };

      rafId = requestAnimationFrame(frame);
    }, letterLeadMs);

    return () => {
      window.clearTimeout(startSweepTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [chars.length, onComplete, reducedMotion, stageSize.height, stageSize.width, stepSpeed]);

  const isMobile = forceMobile || stageSize.width < 768;

  return (
    <div
      ref={rootRef}
      style={{
        backgroundColor: heroCanvasBg,
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
      className={`${
        contained ? "relative w-full min-h-[620px]" : "fixed inset-0 z-50"
      } overflow-hidden ${className}`}
    >
      <style>{`
        @keyframes ak-arc-fluffy-drop {
          0% {
            transform: translate3d(0, -155%, 0) scaleY(1.34) scaleX(0.76);
            opacity: 0;
          }
          48% {
            transform: translate3d(0, 7px, 0) scaleY(0.72) scaleX(1.26);
            opacity: 1;
          }
          70% {
            transform: translate3d(0, -5px, 0) scaleY(1.12) scaleX(0.91);
            opacity: 1;
          }
          86% {
            transform: translate3d(0, 2px, 0) scaleY(0.95) scaleX(1.04);
            opacity: 1;
          }
          100% {
            transform: translate3d(0, 0, 0) scaleY(1) scaleX(1);
            opacity: 1;
          }
        }
      `}</style>

      {/* Underlying Live Interactive Liquid Metaball Navbar Hero */}
      <div className="relative z-0 w-full h-full">
        <LiquidMetaballNav
          brandName={safeBrand}
          includeHero
          forceMobile={isMobile}
          canvasColor={heroCanvasBg}
          barColor="#1A1918"
          accentColor={amberColor}
          className="min-h-[620px] h-full"
        />
      </div>

      {/* Tri-Color Arc Wave Curtain & Fluffy Drop Typography */}
      {phase !== "done" && (
        <div
          aria-live="polite"
          aria-label={`Loading ${safeBrand}`}
          className="absolute inset-0 z-50 overflow-hidden select-none pointer-events-none"
        >
          {/* SVG Sweeping Curvilinear Wave Layers revealing Hero progressively from Left */}
          <svg
            width={stageSize.width}
            height={stageSize.height}
            viewBox={`0 0 ${stageSize.width} ${stageSize.height}`}
            className="absolute inset-0 w-full h-full z-10"
            aria-hidden="true"
          >
            <path ref={bgPathRef} fill={espressoBg} />
            <path ref={amberPathRef} fill={amberColor} />
            <path ref={whitePathRef} fill={creamRibbonColor} />
          </svg>

          {/* Fluffy Liquid Drop-In Wordmark on Initial Deep Espresso Stage */}
          <div
            ref={wordmarkRef}
            className="absolute inset-0 z-20 flex items-center justify-center px-6"
          >
            <div className="flex items-baseline justify-center overflow-hidden py-4 px-2">
              {chars.map((ch, idx) => (
                <span
                  key={`${safeBrand}-${idx}`}
                  style={{
                    color: wordmarkColor,
                    animation: reducedMotion
                      ? "none"
                      : `ak-arc-fluffy-drop 660ms cubic-bezier(0.22, 1, 0.36, 1) ${idx * 48}ms both`,
                  }}
                  className={`inline-block origin-bottom will-change-transform ${
                    isMobile ? "text-4xl" : "text-5xl md:text-6xl"
                  } font-extrabold tracking-[-0.04em] leading-none`}
                >
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ArcWavePreloader;
