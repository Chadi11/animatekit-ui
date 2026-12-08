import { useState, useRef, useEffect, useCallback } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

import cardImg1 from "@/assets/images/quest_golden_doorway_1796686005582.jpg";
import cardImg2 from "@/assets/images/quest_candlelit_dinner_1796686004332.jpg";
import cardImg3 from "@/assets/images/minimal_lookbook_one_1796492047544.jpg";
import cardImg4 from "@/assets/images/quest_midnight_ocean_1796686005259.jpg";
import cardImg5 from "@/assets/images/quest_sunset_pier_1796686006475.jpg";

export interface SwipePeekCardItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
}

export interface SwipePeekDeckProps {
  cards?: SwipePeekCardItem[];
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  cardRadius?: number;
  peekSpread?: number;
  forceMobile?: boolean;
  onCardChange?: (card: SwipePeekCardItem, index: number) => void;
  className?: string;
}

export const DEFAULT_SWIPE_PEEK_CARDS: SwipePeekCardItem[] = [
  {
    id: "card-1",
    title: "Golden Doorway",
    subtitle: "Warm afternoon architectural frame",
    image: cardImg1,
  },
  {
    id: "card-2",
    title: "Candlelit Studio",
    subtitle: "Intimate amber evening gathering",
    image: cardImg2,
  },
  {
    id: "card-3",
    title: "Editorial Portrait",
    subtitle: "Sculpted soft studio contrast",
    image: cardImg3,
  },
  {
    id: "card-4",
    title: "Midnight Tide",
    subtitle: "Deep nocturnal coastal horizon",
    image: cardImg4,
  },
  {
    id: "card-5",
    title: "Dusk Horizon",
    subtitle: "Warm ember twilight reflection",
    image: cardImg5,
  },
];

const wrapOffset = (idx: number, activeIdx: number, total: number) => {
  let diff = (idx - activeIdx) % total;
  if (diff < 0) diff += total;
  if (diff > Math.floor(total / 2)) diff -= total;
  return diff;
};

export const SwipePeekDeck = ({
  cards = DEFAULT_SWIPE_PEEK_CARDS,
  bgColor = "#38190B",
  textColor = "#F4F0EC",
  accentColor = "#FF9E00",
  cardRadius = 24,
  peekSpread = 56,
  forceMobile = false,
  onCardChange,
  className = "",
}: SwipePeekDeckProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1120);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [swingState, setSwingState] = useState<{
    index: number;
    dir: -1 | 1;
    phase: "out" | "tuck";
  } | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const dragStartRef = useRef<{ x: number; pointerId: number } | null>(null);
  const timerRef = useRef<number | null>(null);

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
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const isMobile = forceMobile || containerWidth < 680;
  const total = cards.length;
  const cardWidth = isMobile ? Math.min(240, Math.round(containerWidth * 0.64)) : 310;
  const cardHeight = isMobile ? 310 : 395;
  const effectiveSpread = isMobile ? Math.round(peekSpread * 0.56) : peekSpread;

  const triggerSwipe = useCallback(
    (dir: -1 | 1) => {
      if (total <= 1 || swingState) return;
      const leavingIdx = activeIndex;
      const nextIdx =
        dir === -1
          ? (activeIndex + 1) % total
          : (activeIndex - 1 + total) % total;

      if (reducedMotion) {
        setActiveIndex(nextIdx);
        setDragX(0);
        onCardChange?.(cards[nextIdx], nextIdx);
        return;
      }

      // Phase 1: arc the grabbed front card cleanly out to the dragged side
      setSwingState({ index: leavingIdx, dir, phase: "out" });
      setDragX(0);

      timerRef.current = window.setTimeout(() => {
        // Phase 2: drop z-layer behind stack & promote next card while swiped card glides into back peek
        setActiveIndex(nextIdx);
        setSwingState({ index: leavingIdx, dir, phase: "tuck" });
        onCardChange?.(cards[nextIdx], nextIdx);

        timerRef.current = window.setTimeout(() => {
          setSwingState(null);
        }, 320);
      }, 170);
    },
    [activeIndex, cards, onCardChange, reducedMotion, swingState, total]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (swingState) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, pointerId: e.pointerId };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    setDragX(Math.max(-220, Math.min(220, dx)));
  };

  const handlePointerEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    dragStartRef.current = null;
    if (Math.abs(dragX) > 48) {
      triggerSwipe(dragX < 0 ? -1 : 1);
    } else {
      setDragX(0);
    }
  };

  const dragProgress = Math.min(1, Math.abs(dragX) / 140);
  const currentCard = cards[activeIndex] ?? cards[0];

  return (
    <section
      ref={containerRef}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          triggerSwipe(1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          triggerSwipe(-1);
        }
      }}
      style={{
        backgroundColor: bgColor,
        color: textColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={`relative w-full overflow-hidden rounded-2xl focus-visible:outline-none ${
        isMobile ? "min-h-[540px] px-4 py-8" : "min-h-[600px] px-8 py-12"
      } flex flex-col items-center justify-between select-none ${className}`}
    >
      {/* Header Row */}
      <div className="w-full max-w-[680px] flex items-center justify-between text-xs tracking-wide">
        <span className="font-mono uppercase tracking-[0.16em] opacity-75">
          Grab &amp; Swipe Cards
        </span>
        <span className="font-mono tabular-nums opacity-85">
          {String(activeIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>

      {/* Stacked Card Stage with Visible Left & Right Peeks */}
      <div
        style={{ height: `${cardHeight + 36}px` }}
        className="relative w-full flex items-center justify-center my-4 touch-pan-y"
      >
        {cards.map((card, idx) => {
          const offset = wrapOffset(idx, activeIndex, total);
          const isFront = offset === 0;
          const isSwinging = swingState?.index === idx;
          const absOff = Math.abs(offset);

          let tx = offset * effectiveSpread;
          let ty = absOff * 10;
          let scale = Math.max(0.76, 1 - absOff * 0.085);
          let rot = offset * (isMobile ? 4.2 : 5.2);
          let brightness = Math.max(0.55, 1 - absOff * 0.16);
          let zIndex = 30 - absOff * 8;
          let opacity = absOff > 2 ? 0 : 1;

          // Subtle live spread response while dragging the top card
          if (!isFront && !isSwinging && isDragging) {
            scale = Math.min(1, scale + dragProgress * 0.03);
            brightness = Math.min(1, brightness + dragProgress * 0.08);
          }

          if (isFront && !isSwinging) {
            tx = dragX;
            rot = dragX * 0.045;
            ty = Math.abs(dragX) * 0.04;
            zIndex = 40;
          }

          if (isSwinging && swingState) {
            if (swingState.phase === "out") {
              tx = swingState.dir * (cardWidth * 0.72);
              ty = -14;
              rot = swingState.dir * 12;
              scale = 0.94;
              zIndex = 45;
              brightness = 0.96;
            } else {
              // Tucking smoothly behind the deck into its target side slot
              zIndex = 12;
              opacity = absOff > 2 ? 0.45 : 1;
            }
          }

          return (
            <div
              key={card.id}
              onPointerDown={isFront ? handlePointerDown : undefined}
              onPointerMove={isFront ? handlePointerMove : undefined}
              onPointerUp={isFront ? handlePointerEnd : undefined}
              onPointerCancel={isFront ? handlePointerEnd : undefined}
              onClick={() => {
                if (!isFront && !isDragging && !swingState) {
                  triggerSwipe(offset > 0 ? -1 : 1);
                }
              }}
              style={{
                width: `${cardWidth}px`,
                height: `${cardHeight}px`,
                borderRadius: `${cardRadius}px`,
                zIndex,
                opacity,
                transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale}) rotate(${rot}deg)`,
                filter: `brightness(${brightness})`,
                transition:
                  isFront && isDragging
                    ? "none"
                    : reducedMotion
                      ? "opacity 160ms ease"
                      : isSwinging && swingState?.phase === "out"
                        ? "transform 170ms cubic-bezier(0.22, 1, 0.36, 1), filter 170ms ease"
                        : "transform 460ms cubic-bezier(0.22, 1, 0.36, 1), filter 360ms ease, opacity 300ms ease",
              }}
              className={`absolute overflow-hidden border border-white/15 shadow-[0_24px_54px_-14px_rgba(12,4,1,0.68)] will-change-transform ${
                isFront
                  ? isDragging
                    ? "cursor-grabbing"
                    : "cursor-grab"
                  : "cursor-pointer"
              }`}
            >
              <img
                src={card.image}
                alt={card.title}
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover pointer-events-none select-none"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 text-left">
                <p className="text-[16px] font-semibold text-white tracking-[-0.01em] leading-snug">
                  {card.title}
                </p>
                <p className="text-[12px] text-white/75 mt-0.5 leading-snug">
                  {card.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls & Active Card Indicator */}
      <div className="w-full max-w-[440px] flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => triggerSwipe(1)}
          aria-label="Swipe to previous card"
          className="w-11 h-11 rounded-full border border-white/20 bg-white/[0.06] hover:bg-white/[0.14] flex items-center justify-center transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1.5">
          {cards.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              aria-label={`Focus ${c.title}`}
              onClick={() => {
                if (idx !== activeIndex && !swingState) {
                  setActiveIndex(idx);
                  onCardChange?.(cards[idx], idx);
                }
              }}
              style={{
                backgroundColor: idx === activeIndex ? accentColor : "rgba(244,240,236,0.28)",
              }}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === activeIndex ? "w-6" : "w-1.5 hover:bg-white/60"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => triggerSwipe(-1)}
          aria-label="Swipe to next card"
          className="w-11 h-11 rounded-full border border-white/20 bg-white/[0.06] hover:bg-white/[0.14] flex items-center justify-center transition-colors cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
      <span className="sr-only">{currentCard?.title}</span>
    </section>
  );
};

export default SwipePeekDeck;
