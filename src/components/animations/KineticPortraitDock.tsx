import { useState, useRef, useEffect } from "react";
import { ArrowUpRight } from "lucide-react";

import portrait1 from "@/assets/images/minimal_lookbook_one_1796492047544.jpg";
import portrait2 from "@/assets/images/founders_saas_demo_1796269194045.jpg";
import portrait3 from "@/assets/images/botanical_glass_backdrop_1796471739017.jpg";
import portrait4 from "@/assets/images/minimal_lookbook_two_1796492046059.jpg";
import portrait5 from "@/assets/images/agencies_campaign_studio_1796269193796.jpg";
import portrait6 from "@/assets/images/hero_arch_studio_1796481750945.jpg";
import portrait7 from "@/assets/images/creators_ugc_studio_1796269195183.jpg";
import portrait8 from "@/assets/images/nav_arch_cultural_1796481751969.jpg";
import portrait9 from "@/assets/images/quest_candlelit_dinner_1796686004332.jpg";

export interface KineticDockItem {
  id: string;
  title: string;
  image: string;
  href?: string;
}

export interface KineticPortraitDockProps {
  items?: KineticDockItem[];
  defaultTitle?: string;
  bgColor?: string;
  defaultTitleColor?: string;
  accentColor?: string;
  expandedScale?: number;
  transitionMs?: number;
  forceMobile?: boolean;
  onItemSelect?: (item: KineticDockItem, index: number) => void;
  className?: string;
}

export const DEFAULT_KINETIC_DOCK_ITEMS: KineticDockItem[] = [
  { id: "solaris", title: "SOLARIS", image: portrait1, href: "#solaris" },
  { id: "kroma", title: "KROMA", image: portrait2, href: "#kroma" },
  { id: "verge", title: "VERGE", image: portrait3, href: "#verge" },
  { id: "velvet", title: "VELVET", image: portrait4, href: "#velvet" },
  { id: "monaco", title: "MONACO", image: portrait5, href: "#monaco" },
  { id: "nordic", title: "NORDIC", image: portrait6, href: "#nordic" },
  { id: "aurora", title: "AURORA", image: portrait7, href: "#aurora" },
  { id: "prism", title: "PRISM", image: portrait8, href: "#prism" },
  { id: "eclipse", title: "ECLIPSE", image: portrait9, href: "#eclipse" },
];

export const KineticPortraitDock = ({
  items = DEFAULT_KINETIC_DOCK_ITEMS,
  defaultTitle = "STUDIO",
  bgColor = "#121213",
  defaultTitleColor = "#FFFFFF",
  accentColor = "#FF6B00",
  expandedScale = 2.25,
  transitionMs = 460,
  forceMobile = false,
  onItemSelect,
  className = "",
}: KineticPortraitDockProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1120);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const targetWord =
    activeIndex !== null && items[activeIndex]
      ? items[activeIndex].title
      : defaultTitle || "STUDIO";
  const targetIsAccent = activeIndex !== null;

  const [wordState, setWordState] = useState({
    prevWord: defaultTitle || "STUDIO",
    currWord: defaultTitle || "STUDIO",
    prevAccent: false,
    currAccent: false,
    gen: 0,
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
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

  useEffect(() => {
    setWordState((prev) => {
      if (prev.currWord === targetWord && prev.currAccent === targetIsAccent) {
        return prev;
      }
      return {
        prevWord: prev.currWord,
        currWord: targetWord,
        prevAccent: prev.currAccent,
        currAccent: targetIsAccent,
        gen: prev.gen + 1,
      };
    });
  }, [targetWord, targetIsAccent]);

  const isMobile = forceMobile || containerWidth < 680;
  const baseThumbPx = isMobile ? 31 : 54;
  const effectiveScale = isMobile
    ? Math.max(1.5, Math.min(2.15, expandedScale))
    : Math.max(1.5, Math.min(2.6, expandedScale));
  const activeThumbPx = Math.round(baseThumbPx * effectiveScale);
  const badgeSize = isMobile ? 34 : 68;
  // Reserve explicit bottom breathing space inside the dock box so the badge never clips
  const badgeBottomOffset = isMobile ? 14 : 26;
  const dockHeightPx = activeThumbPx + badgeBottomOffset + (isMobile ? 16 : 22);

  const displayChars = Array.from(wordState.currWord);
  const prevChars = Array.from(wordState.prevWord);
  const slotCount = Math.max(displayChars.length, prevChars.length);

  // Larger condensed centerpiece display wordmark sizing
  const estimatedUnitRatio = 0.44;
  const usableWidth = Math.max(260, containerWidth - (isMobile ? 20 : 64));
  const rawFontSize = Math.round(
    usableWidth / Math.max(3.2, slotCount * estimatedUnitRatio)
  );
  const wordFontPx = isMobile
    ? Math.max(66, Math.min(126, rawFontSize))
    : Math.max(128, Math.min(310, rawFontSize));

  return (
    <section
      ref={containerRef}
      onMouseLeave={() => setActiveIndex(null)}
      style={{
        backgroundColor: bgColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={`relative w-full overflow-hidden rounded-2xl ${
        isMobile ? "min-h-[450px] px-3 py-10" : "min-h-[580px] px-8 py-14"
      } flex flex-col items-center justify-center select-none ${className}`}
    >
      <style>{`
        @keyframes kpd-letter-drop-out {
          0% {
            opacity: 1;
            transform: translate3d(0, 0%, 0) scaleY(1);
          }
          100% {
            opacity: 0;
            transform: translate3d(0, 118%, 0) scaleY(1.22);
          }
        }
        @keyframes kpd-letter-flow-in {
          0% {
            opacity: 0;
            transform: translate3d(0, -118%, 0) scaleY(1.26);
          }
          68% {
            opacity: 1;
            transform: translate3d(0, 6%, 0) scaleY(0.95);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0%, 0) scaleY(1);
          }
        }
      `}</style>

      {/* Expandable Thumbnail Dock Strip (pb clears orange badge cleanly without clipping) */}
      <div
        onMouseLeave={() => setActiveIndex(null)}
        style={{
          height: `${dockHeightPx}px`,
          paddingBottom: `${badgeBottomOffset}px`,
        }}
        className={`relative z-20 flex items-end justify-center max-w-full ${
          isMobile ? "gap-1 overflow-visible px-1" : "gap-2.5 overflow-visible px-2"
        }`}
      >
        {items.map((item, idx) => {
          const isHovered = activeIndex === idx;
          const anyHovered = activeIndex !== null;
          const neighborDistance =
            anyHovered && activeIndex !== null ? Math.abs(activeIndex - idx) : 99;
          const isImmediateNeighbor = neighborDistance === 1;

          const tilePx = isHovered
            ? activeThumbPx
            : anyHovered
              ? Math.round(baseThumbPx * (isImmediateNeighbor ? 0.94 : 0.88))
              : baseThumbPx;

          return (
            <button
              key={item.id}
              type="button"
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              onBlur={() => setActiveIndex((prev) => (prev === idx ? null : prev))}
              onClick={() => {
                if (isMobile) {
                  setActiveIndex((prev) => (prev === idx ? null : idx));
                }
                onItemSelect?.(item, idx);
              }}
              aria-label={item.title}
              style={{
                width: `${tilePx}px`,
                height: `${tilePx}px`,
                marginLeft: isHovered ? (isMobile ? "3px" : "8px") : "0px",
                marginRight: isHovered ? (isMobile ? "3px" : "8px") : "0px",
                transition: reducedMotion
                  ? "none"
                  : `width ${transitionMs}ms cubic-bezier(0.22, 1, 0.36, 1), height ${transitionMs}ms cubic-bezier(0.22, 1, 0.36, 1), margin ${transitionMs}ms cubic-bezier(0.22, 1, 0.36, 1)`,
              }}
              className="relative shrink-0 overflow-visible cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 group"
            >
              <div
                className={`w-full h-full overflow-hidden ${
                  isHovered
                    ? "rounded-[14px] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.75)]"
                    : "rounded-[9px]"
                } transition-all duration-300 border border-white/10`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out"
                  style={{
                    transform: isHovered ? "scale(1.04)" : "scale(1)",
                    filter:
                      anyHovered && !isHovered ? "brightness(0.76)" : "brightness(1)",
                  }}
                />
              </div>

              {/* Orange Circle Diagonal Arrow Badge */}
              <span
                aria-hidden="true"
                style={{
                  width: `${badgeSize}px`,
                  height: `${badgeSize}px`,
                  backgroundColor: accentColor,
                  bottom: `-${badgeBottomOffset - 2}px`,
                  right: isMobile ? "-6px" : "-14px",
                  transform: isHovered
                    ? "translate3d(0, 0, 0) scale(1)"
                    : "translate3d(0, 8px, 0) scale(0)",
                  opacity: isHovered ? 1 : 0,
                  transition: reducedMotion
                    ? "opacity 160ms ease"
                    : "transform 420ms cubic-bezier(0.34, 1.48, 0.64, 1), opacity 220ms ease",
                }}
                className="pointer-events-none absolute z-30 rounded-full flex items-center justify-center shadow-[0_12px_28px_-6px_rgba(255,107,0,0.55)]"
              >
                <ArrowUpRight
                  className={`${
                    isMobile ? "w-4 h-4" : "w-7 h-7"
                  } text-white stroke-[2.6]`}
                />
              </span>
            </button>
          );
        })}
      </div>

      {/* Giant Condensed Display Wordmark with Wider Breathing Room */}
      <div
        aria-live="polite"
        style={{
          fontFamily: "'Oswald', 'Plus Jakarta Sans', system-ui, sans-serif",
          fontSize: `${wordFontPx}px`,
          lineHeight: 0.9,
        }}
        className="relative z-10 mt-9 sm:mt-14 w-full flex items-center justify-center font-bold uppercase tracking-[-0.02em]"
      >
        <div
          key={wordState.gen}
          className="inline-flex items-center justify-center whitespace-nowrap"
        >
          {Array.from({ length: slotCount }).map((_, idx) => {
            const outChar = prevChars[idx] ?? "";
            const inChar = displayChars[idx] ?? "";
            const staggerDelay = reducedMotion ? 0 : idx * 28;
            const outColor = wordState.prevAccent ? accentColor : defaultTitleColor;
            const inColor = wordState.currAccent ? accentColor : defaultTitleColor;

            return (
              <span
                key={`${idx}-${outChar}-${inChar}`}
                className="relative inline-flex items-center justify-center overflow-hidden"
                style={{
                  minWidth: inChar === " " ? "0.28em" : undefined,
                  height: "1.02em",
                }}
              >
                <span aria-hidden="true" className="invisible select-none px-[0.005em]">
                  {inChar === " " ? "\u00A0" : inChar}
                </span>

                {wordState.gen > 0 && outChar && (
                  <span
                    aria-hidden="true"
                    style={{
                      color: outColor,
                      animation: reducedMotion
                        ? "none"
                        : `kpd-letter-drop-out 360ms cubic-bezier(0.55, 0.05, 0.68, 0.53) ${staggerDelay}ms both`,
                      opacity: reducedMotion ? 0 : undefined,
                    }}
                    className="absolute inset-0 flex items-center justify-center will-change-transform"
                  >
                    {outChar === " " ? "\u00A0" : outChar}
                  </span>
                )}

                <span
                  style={{
                    color: inColor,
                    animation:
                      wordState.gen > 0 && !reducedMotion
                        ? `kpd-letter-flow-in 480ms cubic-bezier(0.22, 1, 0.36, 1) ${staggerDelay + 45}ms both`
                        : "none",
                  }}
                  className="absolute inset-0 flex items-center justify-center will-change-transform"
                >
                  {inChar === " " ? "\u00A0" : inChar}
                </span>
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default KineticPortraitDock;
