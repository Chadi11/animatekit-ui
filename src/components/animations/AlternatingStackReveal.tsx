import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowDown } from "lucide-react";

import archStudioImg from "@/assets/images/hero_arch_studio_1796481750945.jpg";
import foundersDemoImg from "@/assets/images/founders_saas_demo_1796269194045.jpg";
import archCulturalImg from "@/assets/images/nav_arch_cultural_1796481751969.jpg";
import campaignStudioImg from "@/assets/images/agencies_campaign_studio_1796269193796.jpg";

export interface StackRevealCardItem {
  id: string;
  number: string;
  tag: string;
  title: string;
  description: string;
  color: string;
  image: string;
}

export interface AlternatingStackRevealProps {
  items?: StackRevealCardItem[];
  statementText?: string;
  kickerText?: string;
  swipeDownText?: string;
  bgColor?: string;
  cardRadius?: number;
  runwayHeight?: number;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  className?: string;
}

export const DEFAULT_ALT_STACK_CARDS: StackRevealCardItem[] = [
  {
    id: "alt-stack-1",
    number: "(1)",
    tag: "EXHIBITS",
    title: "SPRINT\nSYSTEMS",
    description:
      "Crafted around pace, typographic clarity, and tactile motion choreography built to keep launches unforgettable.",
    color: "#EFEBE6",
    image: foundersDemoImg,
  },
  {
    id: "alt-stack-2",
    number: "(2)",
    tag: "IDENTITY",
    title: "BRAND\nWORLDS",
    description:
      "For growing teams refining how they look, speak, and stand apart with an unmistakable visual language.",
    color: "#38190B",
    image: campaignStudioImg,
  },
  {
    id: "alt-stack-3",
    number: "(3)",
    tag: "PLATFORMS",
    title: "PRODUCT\nSTAGE",
    description:
      "Scalable component systems pairing engineering discipline with expressive motion signatures on every screen.",
    color: "#FF9E00",
    image: archCulturalImg,
  },
  {
    id: "alt-stack-4",
    number: "(4)",
    tag: "ARCHIVES",
    title: "STUDIO\nEDITION",
    description:
      "Complete digital experiences uniting art direction, spatial framing, and smooth scroll-scrubbed craft.",
    color: "#C85A2B",
    image: archStudioImg,
  },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

const isDarkHex = (hex: string) => {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6 && clean.length !== 3) return false;
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance < 0.38;
};

const AlternatingStackReveal = ({
  items = DEFAULT_ALT_STACK_CARDS,
  statementText = "OUR CORE CRAFT",
  kickerText = "OUR CORE CRAFT",
  swipeDownText = "Swipe down",
  bgColor = "#09090B",
  cardRadius = 26,
  runwayHeight = 2800,
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: AlternatingStackRevealProps) => {
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const statementRef = useRef<HTMLDivElement>(null);
  const kickerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [stageWidth, setStageWidth] = useState(1120);
  const [reducedMotion, setReducedMotion] = useState(false);

  const targetRef = useRef(0);
  const smoothRef = useRef(0);

  const total = items.length;
  const stageDark = isDarkHex(bgColor);

  const applyProgress = useCallback(
    (pRaw: number) => {
      const p = reducedMotion ? 1 : clamp01(pRaw);
      const isNarrow = forceMobile || stageWidth < 680;
      const enterWindowSpan = 0.78 / Math.max(1, total);

      // Center display statement stays razor crisp first, then softly blurs behind as cards fly in
      const blurStart = 0.08;
      const blurT = clamp01((p - blurStart) / 0.24);
      if (statementRef.current) {
        const sOpacity = 1 - blurT * 0.78;
        const sBlur = blurT * 16;
        const sScale = 1 - blurT * 0.06;
        statementRef.current.style.opacity = sOpacity.toFixed(4);
        statementRef.current.style.filter = `blur(${sBlur.toFixed(2)}px)`;
        statementRef.current.style.transform = `translate3d(0px, 0px, 0px) scale(${sScale.toFixed(4)})`;
      }

      if (kickerRef.current) {
        const kickerOpacity = clamp01((p - 0.14) / 0.16);
        kickerRef.current.style.opacity = kickerOpacity.toFixed(4);
      }

      const offscreenX = isNarrow ? 430 : Math.max(820, stageWidth * 0.85);
      const rimPeekY = isNarrow ? 10 : 12;

      for (let i = 0; i < total; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const startP = 0.14 + i * enterWindowSpan;
        const rawT = clamp01((p - startP) / (enterWindowSpan * 0.92));
        const enterT = easeOutCubic(rawT);

        // Card 1 enters from Right (+1), Card 2 from Left (-1), Card 3 from Right (+1), Card 4 from Left (-1)
        const fromDir = i % 2 === 0 ? 1 : -1;
        const tx = fromDir * (1 - enterT) * offscreenX;
        const rot = fromDir * (1 - enterT) * 7.5;

        let stackedAbove = 0;
        for (let j = i + 1; j < total; j++) {
          const jStart = 0.14 + j * enterWindowSpan;
          stackedAbove += easeOutCubic(clamp01((p - jStart) / (enterWindowSpan * 0.92)));
        }

        const ty = -stackedAbove * rimPeekY + (1 - enterT) * 18;
        const scale = 1 - stackedAbove * 0.024;
        const opacity = clamp01(enterT * 2.4);

        el.style.zIndex = String(10 + i);
        el.style.opacity = opacity.toFixed(4);
        el.style.visibility = enterT > 0.005 ? "visible" : "hidden";
        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0px) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      }
    },
    [forceMobile, reducedMotion, stageWidth, total]
  );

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
      const w = sEl.getBoundingClientRect().width;
      if (w > 0) setStageWidth(w);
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
        if (oy === "auto" || oy === "scroll" || oy === "overlay") {
          return cur;
        }
        cur = cur.parentElement;
      }
      return null;
    };

    const scrollRoot = !useViewportScroll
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
      const target = targetRef.current;
      const cur = smoothRef.current;
      const diff = target - cur;
      if (reducedMotion || Math.abs(diff) < 0.00015) {
        smoothRef.current = target;
        applyProgress(target);
        return;
      }
      const next = cur + diff * 0.14;
      smoothRef.current = next;
      applyProgress(next);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetRef.current = readTarget();
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const initial = readTarget();
    targetRef.current = initial;
    smoothRef.current = initial;
    applyProgress(initial);

    const listenerTarget: EventTarget = scrollRoot ?? window;
    listenerTarget.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      listenerTarget.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [applyProgress, forceMobile, reducedMotion, runwayHeight, useViewportScroll]);

  const isMobile = forceMobile || stageWidth < 680;

  const swipeLeadIn = (
    <div
      style={{
        backgroundColor: bgColor,
        color: stageDark ? "#FFFFFF" : "#121213",
      }}
      className={`w-full ${
        useViewportScroll ? "h-[46vh]" : "h-[240px] sm:h-[260px]"
      } flex flex-col items-center justify-center gap-3 select-none`}
    >
      <span className="font-mono text-xs uppercase tracking-[0.22em] opacity-75">
        {swipeDownText}
      </span>
      <ArrowDown className="w-4 h-4 opacity-60 animate-bounce" />
    </div>
  );

  const stage = (
    <div
      ref={stageRef}
      style={{
        backgroundColor: bgColor,
        color: stageDark ? "#FFFFFF" : "#121213",
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
      className={`sticky top-0 w-full ${
        useViewportScroll ? "h-screen" : "h-[560px] sm:h-[620px]"
      } flex flex-col items-center justify-center overflow-hidden select-none ${
        isMobile ? "px-4" : "px-8 md:px-14"
      }`}
    >
      {/* Subtle Top Kicker appearing once card stack arrives */}
      <div
        ref={kickerRef}
        style={{ opacity: 0 }}
        className="relative z-30 mb-4 sm:mb-7 text-[11px] font-bold uppercase tracking-[0.14em]"
      >
        {kickerText}
      </div>

      {/* Big Centered Statement that Blurs Back as Alternating Cards Enter */}
      <div
        ref={statementRef}
        className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center z-0 will-change-transform"
      >
        <h2
          className={`${
            isMobile ? "text-4xl" : "text-5xl md:text-7xl"
          } font-black uppercase tracking-[-0.03em] leading-none`}
        >
          {statementText}
        </h2>
      </div>

      {/* Alternating Stacked Wide Service Cards */}
      <div
        className={`relative z-20 w-full max-w-[940px] ${
          isMobile ? "h-[455px]" : "h-[395px] md:h-[425px]"
        } flex items-center justify-center`}
      >
        {items.map((item, idx) => {
          const darkCard = isDarkHex(item.color);
          const ink = darkCard ? "#F4F0EC" : "#141210";

          return (
            <div
              key={item.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              style={{
                backgroundColor: item.color,
                borderRadius: `${cardRadius}px`,
                color: ink,
                backfaceVisibility: "hidden",
              }}
              className={`absolute inset-0 p-4 sm:p-6 shadow-2xl will-change-transform flex ${
                isMobile ? "flex-col gap-3" : "flex-col sm:flex-row gap-4 sm:gap-6"
              } overflow-hidden`}
            >
              {/* Copy Block: on mobile, horizontal description sits cleanly ABOVE title */}
              <div className="flex-1 flex flex-col justify-between min-w-0">
                <div className="flex items-center gap-5 text-[11px] font-bold uppercase tracking-wide">
                  <span>{item.number}</span>
                  <span>{item.tag}</span>
                </div>

                {isMobile ? (
                  <div className="flex flex-col gap-2 mt-auto">
                    <p className="w-full text-[11px] font-bold uppercase leading-[1.35]">
                      {item.description}
                    </p>
                    <h3 className="text-[28px] font-black uppercase leading-[0.94] tracking-[-0.03em] whitespace-pre-line">
                      {item.title}
                    </h3>
                  </div>
                ) : (
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-5 mt-auto">
                    <h3 className="text-4xl lg:text-5xl font-black uppercase leading-[0.92] tracking-[-0.03em] whitespace-pre-line shrink-0">
                      {item.title}
                    </h3>
                    <p className="text-[11px] sm:text-xs font-bold uppercase leading-[1.35] max-w-[270px]">
                      {item.description}
                    </p>
                  </div>
                )}
              </div>

              {/* Right / Bottom Framed Media Artwork */}
              <div
                className={`${
                  isMobile
                    ? "w-full h-[170px] shrink-0"
                    : "w-[38%] md:w-[39%] h-full shrink-0"
                } rounded-2xl overflow-hidden bg-[#09090B]`}
              >
                <img
                  src={item.image}
                  alt={item.title.replace(/\n/g, " ")}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover pointer-events-none select-none"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  if (useViewportScroll) {
    return (
      <div style={{ backgroundColor: bgColor }} className={`w-full ${className}`}>
        {swipeLeadIn}
        <div
          ref={runwayRef}
          style={{ height: `${runwayHeight}px`, backgroundColor: bgColor }}
          className="relative w-full"
        >
          {stage}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={scrollBoxRef}
      style={{ backgroundColor: bgColor }}
      className={`relative w-full h-[560px] sm:h-[620px] overflow-y-auto ${className}`}
    >
      {swipeLeadIn}
      <div
        ref={runwayRef}
        style={{ height: `${runwayHeight}px`, backgroundColor: bgColor }}
        className="relative w-full"
      >
        {stage}
      </div>
    </div>
  );
};

export default AlternatingStackReveal;
