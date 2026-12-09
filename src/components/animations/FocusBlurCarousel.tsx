import { useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import goldenDoorwayImg from "@/assets/images/quest_golden_doorway_1796686005582.jpg";
import candlelitImg from "@/assets/images/quest_candlelit_dinner_1796686004332.jpg";
import midnightOceanImg from "@/assets/images/quest_midnight_ocean_1796686005259.jpg";
import sunsetPierImg from "@/assets/images/quest_sunset_pier_1796686006475.jpg";
import archPavilionsImg from "@/assets/images/nav_arch_pavilions_1796481752397.jpg";
import archInteriorsImg from "@/assets/images/nav_arch_interiors_1796481752452.jpg";

export interface FocusBlurCarouselItem {
  id: string;
  title: string;
  image: string;
}

export interface FocusBlurCarouselProps {
  items?: FocusBlurCarouselItem[];
  cardRadius?: number;
  blurAmount?: number;
  cardGap?: number;
  forceMobile?: boolean;
  onActiveChange?: (item: FocusBlurCarouselItem, index: number) => void;
  className?: string;
}

export const DEFAULT_FOCUS_BLUR_ITEMS: FocusBlurCarouselItem[] = [
  { id: "focus-1", title: "Midnight Horizon", image: midnightOceanImg },
  { id: "focus-2", title: "Sunset Pier", image: sunsetPierImg },
  { id: "focus-3", title: "Golden Doorway", image: goldenDoorwayImg },
  { id: "focus-4", title: "Candlelit Evening", image: candlelitImg },
  { id: "focus-5", title: "Cantilever Timber", image: archPavilionsImg },
  { id: "focus-6", title: "Plaster Light Study", image: archInteriorsImg },
];

const wrapOffset = (idx: number, position: number, total: number) => {
  let diff = (idx - position) % total;
  if (diff < 0) diff += total;
  if (diff > total / 2) diff -= total;
  return diff;
};

const FocusBlurCarousel = ({
  items = DEFAULT_FOCUS_BLUR_ITEMS,
  cardRadius = 20,
  blurAmount = 8,
  cardGap = 28,
  forceMobile = false,
  onActiveChange,
  className = "",
}: FocusBlurCarouselProps) => {
  const containerRef = useRef<HTMLElement>(null);
  const [containerWidth, setContainerWidth] = useState(1120);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffsetCards, setDragOffsetCards] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const dragStartRef = useRef<{ x: number; moved: boolean } | null>(null);
  const total = items.length;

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
  }, [forceMobile]);

  const isMobile = forceMobile || containerWidth < 680;
  const cardWidth = isMobile ? Math.min(235, Math.round(containerWidth * 0.62)) : 310;
  const cardHeight = isMobile ? 315 : 410;
  const effectiveGap = isMobile ? Math.round(cardGap * 0.65) : cardGap;
  const xStep = cardWidth + effectiveGap;
  const maxVisibleOff = Math.ceil((containerWidth * 0.5 + cardWidth) / Math.max(120, xStep)) + 0.5;

  const stepToIndex = useCallback(
    (nextRawIdx: number) => {
      if (total === 0) return;
      const normalized = ((nextRawIdx % total) + total) % total;
      setActiveIndex(normalized);
      onActiveChange?.(items[normalized], normalized);
    },
    [items, onActiveChange, total]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, moved: false };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    if (Math.abs(dx) > 4) dragStartRef.current.moved = true;
    setDragOffsetCards(Math.max(-1.6, Math.min(1.6, -dx / xStep)));
  };

  const handlePointerEnd = () => {
    if (!isDragging) return;
    const snapShift =
      Math.abs(dragOffsetCards) > 0.16 ? Math.round(dragOffsetCards) : 0;
    setIsDragging(false);
    if (snapShift !== 0) {
      stepToIndex(activeIndex + snapShift);
    }
    setDragOffsetCards(0);
    window.setTimeout(() => {
      dragStartRef.current = null;
    }, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepToIndex(activeIndex - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepToIndex(activeIndex + 1);
    }
  };

  const continuousPos = activeIndex + dragOffsetCards;
  const dominantIndex =
    total > 0 ? ((Math.round(continuousPos) % total) + total) % total : 0;

  return (
    <section
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={`relative w-full overflow-hidden bg-[#0D0D0F] select-none outline-none ${
        isMobile ? "min-h-[500px] py-12" : "min-h-[590px] py-16"
      } flex items-center justify-center ${className}`}
    >
      {/* Full-Section Crisp Live Background Crossfade (Unblurred) Matching Centered Card */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {items.map((item, idx) => (
          <img
            key={`bg-${item.id}`}
            src={item.image}
            alt=""
            draggable={false}
            referrerPolicy="no-referrer"
            style={{
              opacity: idx === dominantIndex ? 1 : 0,
              transition: reducedMotion ? "none" : "opacity 640ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ))}
        {/* Soft translucent dark tint scrim so both crisp background and centered small card read cleanly */}
        <div className="absolute inset-0 bg-black/28" />
      </div>

      {/* Straight Horizontal Card Track — Zero Text Overlays */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        style={{ height: `${cardHeight + 24}px` }}
        className={`relative z-10 w-full flex items-center justify-center touch-pan-y ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {items.map((item, idx) => {
          const offset = wrapOffset(idx, continuousPos, total);
          const absOff = Math.abs(offset);
          const visible = absOff <= maxVisibleOff;

          const tx = offset * xStep;
          // Sharp in the center (absOff -> 0), smoothly blurred off-center
          const blurT = Math.min(1, Math.max(0, (absOff - 0.12) / 0.65));
          const cardBlur = blurT * blurAmount;
          const cardOpacity = 1;
          const zIndex = Math.max(1, 30 - Math.round(absOff * 6));

          return (
            <div
              key={item.id}
              onClick={() => {
                if (dragStartRef.current?.moved) return;
                if (idx !== activeIndex) {
                  stepToIndex(idx);
                }
              }}
              style={{
                width: `${cardWidth}px`,
                height: `${cardHeight}px`,
                borderRadius: `${cardRadius}px`,
                zIndex,
                opacity: visible ? cardOpacity : 0,
                visibility: visible ? "visible" : "hidden",
                transform: `translate3d(${tx.toFixed(2)}px, 0px, 0px)`,
                filter: `blur(${cardBlur.toFixed(2)}px)`,
                transition:
                  isDragging || reducedMotion
                    ? "none"
                    : "transform 540ms cubic-bezier(0.22, 1, 0.36, 1), filter 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease",
                boxShadow:
                  absOff < 0.35
                    ? "0 24px 55px -12px rgba(0, 0, 0, 0.48)"
                    : "0 12px 30px -12px rgba(0, 0, 0, 0.32)",
              }}
              className="absolute overflow-hidden border border-white/25 will-change-transform"
            >
              <img
                src={item.image}
                alt={item.title}
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover pointer-events-none select-none"
              />
            </div>
          );
        })}
      </div>

      {/* Minimal Floating Left / Right Chevron Controls (zero text) */}
      <button
        type="button"
        aria-label="Previous image"
        onClick={() => stepToIndex(activeIndex - 1)}
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full border border-white/25 bg-black/30 backdrop-blur-md text-white hover:bg-black/50 transition-colors flex items-center justify-center cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        aria-label="Next image"
        onClick={() => stepToIndex(activeIndex + 1)}
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full border border-white/25 bg-black/30 backdrop-blur-md text-white hover:bg-black/50 transition-colors flex items-center justify-center cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </section>
  );
};

export default FocusBlurCarousel;
