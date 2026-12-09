import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

import archStudioImg from "@/assets/images/hero_arch_studio_1796481750945.jpg";
import archPavilionsImg from "@/assets/images/nav_arch_pavilions_1796481752397.jpg";
import archCulturalImg from "@/assets/images/nav_arch_cultural_1796481751969.jpg";
import archInteriorsImg from "@/assets/images/nav_arch_interiors_1796481752452.jpg";
import archResidencesImg from "@/assets/images/nav_arch_residences_1796481751465.jpg";
import goldenDoorwayImg from "@/assets/images/quest_golden_doorway_1796686005582.jpg";
import campaignStudioImg from "@/assets/images/agencies_campaign_studio_1796269193796.jpg";

export interface CurvedWheelItem {
  id: string;
  title: string;
  image: string;
}

export interface CurvedCardWheelProps {
  items?: CurvedWheelItem[];
  title?: string;
  description?: string;
  bgColor?: string;
  titleColor?: string;
  descriptionColor?: string;
  cardRadius?: number;
  cardGap?: number;
  arcCurvature?: number;
  forceMobile?: boolean;
  onActiveChange?: (item: CurvedWheelItem, index: number) => void;
  className?: string;
}

export const DEFAULT_CURVED_WHEEL_ITEMS: CurvedWheelItem[] = [
  { id: "wheel-1", title: "Monolith Concrete Atrium", image: archStudioImg },
  { id: "wheel-2", title: "Cantilever Timber Pavilion", image: archPavilionsImg },
  { id: "wheel-3", title: "Limestone Light Gallery", image: archCulturalImg },
  { id: "wheel-4", title: "Sculpted Plaster Lounge", image: archInteriorsImg },
  { id: "wheel-5", title: "Courtyard Horizon Villa", image: archResidencesImg },
  { id: "wheel-6", title: "Golden Threshold Arch", image: goldenDoorwayImg },
  { id: "wheel-7", title: "Daylight Art Direction", image: campaignStudioImg },
];

const wrapOffset = (idx: number, position: number, total: number) => {
  let diff = (idx - position) % total;
  if (diff < 0) diff += total;
  if (diff > total / 2) diff -= total;
  return diff;
};

const CurvedCardWheel = ({
  items = DEFAULT_CURVED_WHEEL_ITEMS,
  title = "Curated Spatial Archive",
  description = "Drag smoothly across the curved rail or step with the controls below to inspect each architectural study along a natural circular horizon.",
  bgColor = "#FFFFFF",
  titleColor = "#38190B",
  descriptionColor = "#6B7280",
  cardRadius = 24,
  cardGap = 46,
  arcCurvature = 24,
  forceMobile = false,
  onActiveChange,
  className = "",
}: CurvedCardWheelProps) => {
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
  const cardWidth = isMobile ? Math.min(210, Math.round(containerWidth * 0.56)) : 265;
  const cardHeight = isMobile ? 275 : 340;
  const effectiveGap = isMobile ? Math.round(cardGap * 0.52) : cardGap;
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

  const handlePrev = useCallback(() => {
    stepToIndex(activeIndex - 1);
  }, [activeIndex, stepToIndex]);

  const handleNext = useCallback(() => {
    stepToIndex(activeIndex + 1);
  }, [activeIndex, stepToIndex]);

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
    const clampedCards = Math.max(-1.6, Math.min(1.6, -dx / xStep));
    setDragOffsetCards(clampedCards);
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
      handlePrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    }
  };

  const continuousPos = activeIndex + dragOffsetCards;

  return (
    <section
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      style={{
        backgroundColor: bgColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
      className={`relative w-full overflow-hidden select-none outline-none ${
        isMobile ? "py-9" : "py-14"
      } ${className}`}
    >
      {/* Top Left-Aligned Header Block */}
      <div className={`${isMobile ? "px-5 mb-7" : "px-8 md:px-14 mb-10"} max-w-2xl text-left`}>
        <h2
          style={{ color: titleColor }}
          className={`${
            isMobile ? "text-2xl" : "text-3xl md:text-4xl"
          } font-bold tracking-tight leading-[1.12]`}
        >
          {title}
        </h2>
        <p
          style={{ color: descriptionColor }}
          className={`${isMobile ? "text-sm mt-2.5" : "text-[15px] mt-3"} leading-relaxed max-w-xl`}
        >
          {description}
        </p>
      </div>

      {/* Curved Orbital Card Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        style={{
          height: `${cardHeight + (isMobile ? 74 : 115)}px`,
        }}
        className={`relative w-full flex items-start justify-center pt-3 overflow-hidden touch-pan-y ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {items.map((item, idx) => {
          const offset = wrapOffset(idx, continuousPos, total);
          const absOff = Math.abs(offset);
          const visible = absOff <= maxVisibleOff;

          const tx = offset * xStep;
          const curveFactor = isMobile ? arcCurvature * 0.65 : arcCurvature;
          const ty = Math.pow(absOff, 1.85) * curveFactor;
          const rotateDeg = offset * (isMobile ? 7.5 : 8.5);
          const scale = Math.max(0.86, 1 - absOff * 0.032);
          const opacity = 1;
          const zIndex = Math.max(1, 30 - Math.round(absOff * 6));

          return (
            <div
              key={item.id}
              onClick={() => {
                if (dragStartRef.current?.moved) return;
                if (Math.abs(idx - activeIndex) > 0) {
                  stepToIndex(idx);
                }
              }}
              style={{
                width: `${cardWidth}px`,
                height: `${cardHeight}px`,
                borderRadius: `${cardRadius}px`,
                zIndex,
                opacity: visible ? opacity : 0,
                visibility: visible ? "visible" : "hidden",
                transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rotateDeg.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
                transition:
                  isDragging || reducedMotion
                    ? "none"
                    : "transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease",
                boxShadow:
                  absOff < 0.5
                    ? "0 22px 44px -16px rgba(56, 25, 11, 0.24)"
                    : "0 14px 30px -16px rgba(56, 25, 11, 0.16)",
              }}
              className="absolute top-2 overflow-hidden bg-neutral-100 border border-black/8 will-change-transform"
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

      {/* Centered Navigation Arrows Below the Curved Wheel */}
      <div className="mt-2 flex items-center justify-center gap-3 px-6">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous item"
          style={{ color: titleColor, borderColor: "rgba(56, 25, 11, 0.16)" }}
          className="w-11 h-11 rounded-full border bg-white hover:bg-[#F4F0EC] active:scale-95 transition-all flex items-center justify-center shadow-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next item"
          style={{ color: titleColor, borderColor: "rgba(56, 25, 11, 0.16)" }}
          className="w-11 h-11 rounded-full border bg-white hover:bg-[#F4F0EC] active:scale-95 transition-all flex items-center justify-center shadow-sm cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};

export default CurvedCardWheel;
