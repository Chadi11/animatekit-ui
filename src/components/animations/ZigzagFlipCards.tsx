import { useState, useEffect, useRef } from "react";

import archStudioImg from "@/assets/images/hero_arch_studio_1796481750945.jpg";
import foundersDemoImg from "@/assets/images/founders_saas_demo_1796269194045.jpg";
import archCulturalImg from "@/assets/images/nav_arch_cultural_1796481751969.jpg";
import campaignStudioImg from "@/assets/images/agencies_campaign_studio_1796269193796.jpg";

export interface ZigzagFlipCardItem {
  id: string;
  number: string;
  tag: string;
  title: string;
  description: string;
  color: string;
  image: string;
}

export interface ZigzagFlipCardsProps {
  items?: ZigzagFlipCardItem[];
  sectionTitle?: string;
  sectionDescription?: string;
  bgColor?: string;
  cardRadius?: number;
  staggerOffset?: number;
  forceMobile?: boolean;
  className?: string;
}

export const DEFAULT_ZIGZAG_CARDS: ZigzagFlipCardItem[] = [
  {
    id: "zigzag-1",
    number: "(1)",
    tag: "EDITION 01",
    title: "INTERACTIVE\nEXHIBITS",
    description:
      "Tailored tactile showcases engineered for seasonal drops and creative campaigns that turn first impressions into lasting curiosity.",
    color: "#EFEBE6",
    image: foundersDemoImg,
  },
  {
    id: "zigzag-2",
    number: "(2)",
    tag: "SYSTEM 02",
    title: "PRODUCT\nLAUNCHES",
    description:
      "Focused single-page launch narratives uniting crisp visual hierarchy, scroll rhythm, and high-converting clarity from header to footer.",
    color: "#38190B",
    image: campaignStudioImg,
  },
  {
    id: "zigzag-3",
    number: "(3)",
    tag: "CRAFT 03",
    title: "BRAND\nWORLDS",
    description:
      "Cohesive digital systems built for studios viewing their web presence as living brand architecture with signature pacing.",
    color: "#FF9E00",
    image: archCulturalImg,
  },
  {
    id: "zigzag-4",
    number: "(4)",
    tag: "STUDIO 04",
    title: "SPATIAL\nARCHIVE",
    description:
      "Rich architectural storytelling blending atmospheric photography, smooth 3D card choreography, and responsive polish on every screen.",
    color: "#C85A2B",
    image: archStudioImg,
  },
];

const isDarkHex = (hex: string) => {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum < 0.36;
};

const ZigzagFlipCards = ({
  items = DEFAULT_ZIGZAG_CARDS,
  sectionTitle = "What We Craft",
  sectionDescription = "Four complementary digital formats—hover any card to flip smoothly between showcase photography and strategy notes.",
  bgColor = "#09090B",
  cardRadius = 24,
  staggerOffset = 185,
  forceMobile = false,
  className = "",
}: ZigzagFlipCardsProps) => {
  const containerRef = useRef<HTMLElement>(null);
  const [containerWidth, setContainerWidth] = useState(1180);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [tappedSet, setTappedSet] = useState<Record<number, boolean>>({});
  const [reducedMotion, setReducedMotion] = useState(false);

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
  const isTablet = !isMobile && containerWidth < 1024;
  const cardHeight = isMobile ? 410 : 475;

  return (
    <section
      ref={containerRef}
      style={{
        backgroundColor: bgColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
      className={`relative w-full overflow-hidden select-none ${
        isMobile ? "px-4 py-10" : "px-8 md:px-12 py-14 md:py-16"
      } ${className}`}
    >
      {/* Section Header */}
      <div className="max-w-3xl mb-10 md:mb-12">
        <h2
          className={`${
            isMobile ? "text-2xl" : "text-3xl md:text-4xl"
          } font-bold text-white tracking-tight leading-tight`}
        >
          {sectionTitle}
        </h2>
        <p className="text-sm sm:text-[15px] text-zinc-400 mt-2 leading-relaxed">
          {sectionDescription}
        </p>
      </div>

      {/* W-Staggered Touching Card Row */}
      <div
        className={
          isMobile
            ? "grid grid-cols-1 gap-4"
            : isTablet
              ? "grid grid-cols-2 gap-3"
              : "grid grid-cols-4 gap-0 items-start"
        }
      >
        {items.map((item, idx) => {
          const isLowered = !isMobile && !isTablet && idx % 2 === 1;
          const defaultTextSide = idx % 2 === 1;
          const isFlipped = hoveredIdx === idx || !!tappedSet[idx];
          const showingText = defaultTextSide ? !isFlipped : isFlipped;
          const rotateDeg = showingText ? 180 : 0;
          const inkColor = isDarkHex(item.color) ? "#F4F0EC" : "#1C1009";

          return (
            <div
              key={item.id}
              onMouseEnter={() => {
                if (!isMobile) setHoveredIdx(idx);
              }}
              onMouseLeave={() => {
                if (!isMobile) setHoveredIdx((prev) => (prev === idx ? null : prev));
              }}
              onClick={() =>
                setTappedSet((prev) => ({ ...prev, [idx]: !prev[idx] }))
              }
              style={{
                marginTop: isLowered ? `${staggerOffset}px` : "0px",
                height: `${cardHeight}px`,
                perspective: "1400px",
              }}
              className="relative cursor-pointer"
            >
              <div
                style={{
                  transformStyle: "preserve-3d",
                  transform: `rotateY(${rotateDeg}deg)`,
                  transition: reducedMotion
                    ? "none"
                    : "transform 620ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className="relative w-full h-full will-change-transform"
              >
                {/* IMAGE FACE (0deg) */}
                <div
                  style={{
                    backgroundColor: item.color,
                    color: inkColor,
                    borderRadius: `${cardRadius}px`,
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                  className="absolute inset-0 p-5 sm:p-6 flex flex-col justify-between shadow-xl"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold tracking-wide uppercase">
                      <span>{item.number}</span>
                      <span>{item.tag}</span>
                    </div>

                    <h3
                      className={`${
                        isMobile ? "text-[32px]" : "text-[34px] xl:text-[38px]"
                      } font-black uppercase leading-[0.95] tracking-[-0.03em] whitespace-pre-line mt-4`}
                    >
                      {item.title}
                    </h3>
                  </div>

                  <div className="w-full h-[54%] rounded-2xl overflow-hidden bg-[#09090B] mt-4">
                    <img
                      src={item.image}
                      alt={item.title.replace(/\n/g, " ")}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover pointer-events-none select-none"
                    />
                  </div>
                </div>

                {/* TEXT FACE (180deg) */}
                <div
                  style={{
                    backgroundColor: item.color,
                    color: inkColor,
                    borderRadius: `${cardRadius}px`,
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                  className="absolute inset-0 p-5 sm:p-6 flex flex-col justify-between shadow-xl"
                >
                  <div className="flex justify-end text-[11px] font-bold tracking-wide uppercase">
                    <span>{item.tag}</span>
                  </div>

                  <p className="text-center font-extrabold uppercase text-[13px] sm:text-[14px] leading-[1.36] tracking-[-0.01em] px-1">
                    {item.description}
                  </p>

                  <div className="flex justify-end text-[11px] font-bold tracking-wide">
                    <span>{item.number}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ZigzagFlipCards;
