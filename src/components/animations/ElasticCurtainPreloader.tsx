import { useState, useEffect, useRef } from "react";
import LiquidMetaballNav from "@/components/animations/LiquidMetaballNav";

export interface ElasticCurtainPreloaderProps {
  brandName?: string;
  canvasBg?: string;
  leadColor?: string;
  curtainColor?: string;
  typedInkColor?: string;
  curtainInkColor?: string;
  stepSpeed?: number;
  contained?: boolean;
  forceMobile?: boolean;
  onComplete?: () => void;
  className?: string;
}

type CurtainPhase = "typing" | "rising" | "hold" | "exiting" | "done";

export const ElasticCurtainPreloader = ({
  brandName = "Animate UI",
  canvasBg = "#F4F0EC",
  leadColor = "#FF9E00",
  curtainColor = "#38190B",
  typedInkColor = "#38190B",
  curtainInkColor = "#FF9E00",
  stepSpeed = 1.0,
  contained = true,
  forceMobile = false,
  onComplete,
  className = "",
}: ElasticCurtainPreloaderProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1120);
  const [phase, setPhase] = useState<CurtainPhase>("typing");
  const [typedCount, setTypedCount] = useState(0);
  const [curtainSettled, setCurtainSettled] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const safeBrand = brandName.trim() || "Animate UI";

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
      const w = el.getBoundingClientRect().width;
      if (w > 0) setContainerWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [forceMobile]);

  useEffect(() => {
    if (reducedMotion) {
      setTypedCount(safeBrand.length);
      setCurtainSettled(true);
      setPhase("done");
      onComplete?.();
      return;
    }

    setPhase("typing");
    setTypedCount(0);
    setCurtainSettled(false);

    const k = Math.max(0.5, Math.min(2, stepSpeed));
    const perCharMs = Math.round(78 / k);
    const typingTotalMs = safeBrand.length * perCharMs;

    const timers: number[] = [];

    for (let i = 1; i <= safeBrand.length; i++) {
      timers.push(
        window.setTimeout(() => {
          setTypedCount(i);
        }, i * perCharMs)
      );
    }

    const tRise = typingTotalMs + Math.round(280 / k);
    const tHold = tRise + Math.round(760 / k);
    const tExit = tHold + Math.round(380 / k);
    const tDone = tExit + Math.round(820 / k);

    timers.push(window.setTimeout(() => setPhase("rising"), tRise));
    timers.push(
      window.setTimeout(() => {
        setCurtainSettled(true);
        setPhase("hold");
      }, tHold)
    );
    timers.push(window.setTimeout(() => setPhase("exiting"), tExit));
    timers.push(
      window.setTimeout(() => {
        setPhase("done");
        onComplete?.();
      }, tDone)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [onComplete, reducedMotion, safeBrand, stepSpeed]);

  const isMobile = forceMobile || containerWidth < 768;
  const typedText = safeBrand.slice(0, typedCount);

  const isOverlayHidden = phase === "done";
  const curtainsAtCenter = phase === "rising" || phase === "hold";
  const curtainsExited = phase === "exiting" || phase === "done";

  const riseCurve = "cubic-bezier(0.32, 1.24, 0.54, 1)";
  const exitCurve = "cubic-bezier(0.66, -0.08, 0.34, 1.04)";

  const leadTransform = curtainsAtCenter
    ? "translate3d(0, -10%, 0)"
    : curtainsExited
      ? "translate3d(0, -132%, 0)"
      : "translate3d(0, 118%, 0)";

  const mainTransform = curtainsAtCenter
    ? "translate3d(0, -10%, 0)"
    : curtainsExited
      ? "translate3d(0, -132%, 0)"
      : "translate3d(0, 118%, 0)";

  return (
    <div
      ref={rootRef}
      style={{
        backgroundColor: canvasBg,
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
      className={`${
        contained ? "relative w-full min-h-[620px]" : "fixed inset-0 z-50"
      } overflow-hidden ${className}`}
    >
      {/* Underlying Live Interactive Liquid Metaball Hero */}
      <div className="relative z-0 w-full h-full">
        <LiquidMetaballNav
          brandName={safeBrand}
          includeHero
          forceMobile={isMobile}
          canvasColor={canvasBg}
          barColor="#1A1918"
          accentColor={leadColor}
          className="min-h-[620px] h-full"
        />
      </div>

      {/* Preloader Curtain Overlay Stage */}
      {!isOverlayHidden && (
        <div
          aria-live="polite"
          aria-label={`Loading ${safeBrand}`}
          className="absolute inset-0 z-50 overflow-hidden select-none"
        >
          {/* Base Linen Backdrop active only before solid curtain settles (never blocks hero during upward exit) */}
          {!curtainSettled && (
            <div
              style={{ backgroundColor: canvasBg }}
              className="absolute inset-0 z-0"
            />
          )}

          {/* Layer 1: Warm Amber Elastic Liquid Sheet */}
          <div
            style={{
              transform: leadTransform,
              transition:
                phase === "rising"
                  ? `transform 640ms ${riseCurve} 0ms`
                  : phase === "exiting"
                    ? `transform 720ms ${exitCurve} 75ms`
                    : "none",
            }}
            className="absolute inset-x-0 top-0 h-[126%] z-10 will-change-transform pointer-events-none"
          >
            {/* Soft Liquid Curved Upper & Lower Rims */}
            <div
              style={{ backgroundColor: leadColor }}
              className="relative w-full h-full"
            >
              <div
                style={{ backgroundColor: leadColor }}
                className="absolute -top-[52px] left-[-10%] right-[-10%] h-[110px] rounded-[50%]"
              />
              <div
                style={{ backgroundColor: leadColor }}
                className="absolute -bottom-[52px] left-[-10%] right-[-10%] h-[110px] rounded-[50%]"
              />
            </div>
          </div>

          {/* Layer 2: Deep Espresso Elastic Morph Curtain */}
          <div
            style={{
              transform: mainTransform,
              transition:
                phase === "rising"
                  ? `transform 680ms ${riseCurve} 85ms`
                  : phase === "exiting"
                    ? `transform 700ms ${exitCurve} 0ms`
                    : "none",
            }}
            className="absolute inset-x-0 top-0 h-[126%] z-20 will-change-transform pointer-events-none"
          >
            <div
              style={{ backgroundColor: curtainColor }}
              className="relative w-full h-full"
            >
              <div
                style={{ backgroundColor: curtainColor }}
                className="absolute -top-[52px] left-[-10%] right-[-10%] h-[110px] rounded-[50%]"
              />
              <div
                style={{ backgroundColor: curtainColor }}
                className="absolute -bottom-[52px] left-[-10%] right-[-10%] h-[110px] rounded-[50%]"
              />
            </div>
          </div>

          {/* Centered Typed Wordmark transitioning between Canvas Ink and Open Navbar Amber */}
          <div
            style={{
              transform:
                phase === "exiting"
                  ? "translate3d(0, -140%, 0) scale(0.96)"
                  : curtainsAtCenter
                    ? "translate3d(0, 0, 0) scale(1.03)"
                    : "translate3d(0, 0, 0) scale(1)",
              opacity: phase === "exiting" ? 0 : 1,
              transition:
                phase === "exiting"
                  ? `transform 540ms ${exitCurve} 0ms, opacity 240ms ease 60ms`
                  : "transform 460ms cubic-bezier(0.32, 1.32, 0.54, 1)",
            }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6 pointer-events-none"
          >
            <div className="flex items-center justify-center">
              <span
                style={{
                  color: curtainsAtCenter ? curtainInkColor : typedInkColor,
                  transition: "color 280ms ease 140ms",
                }}
                className={`${
                  isMobile ? "text-4xl" : "text-5xl md:text-6xl"
                } font-extrabold tracking-[-0.04em] leading-none`}
              >
                {typedText}
              </span>
              <span
                aria-hidden="true"
                style={{
                  backgroundColor: curtainsAtCenter ? curtainInkColor : leadColor,
                  opacity: curtainsAtCenter ? 0 : 1,
                  transition: "opacity 200ms ease, background-color 220ms ease",
                }}
                className={`ml-1.5 inline-block w-[3px] ${
                  isMobile ? "h-8" : "h-11 md:h-12"
                } rounded-full animate-pulse`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ElasticCurtainPreloader;
