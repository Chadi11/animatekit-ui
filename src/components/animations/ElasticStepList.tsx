import { useState, useEffect, useRef } from "react";

export interface ElasticStepItem {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
  image: string;
}

export interface ElasticStepListProps {
  items?: ElasticStepItem[];
  headerTitle?: string;
  headerDescription?: string;
  bgColor?: string;
  textColor?: string;
  mutedColor?: string;
  leadColor?: string;
  fillColor?: string;
  hoverTextColor?: string;
  elasticity?: number;
  forceMobile?: boolean;
  className?: string;
}

export const DEFAULT_ELASTIC_STEPS: ElasticStepItem[] = [
  {
    id: "es-1",
    stepNumber: "01",
    title: "Discovery & Creative Alignment",
    description:
      "Define audience goals, product positioning, and visual direction before writing a single line of interface code.",
    image: "",
  },
  {
    id: "es-2",
    stepNumber: "02",
    title: "Information Architecture",
    description:
      "Map modular component hierarchy, responsive grid rules, and clean typographic hierarchy across viewports.",
    image: "",
  },
  {
    id: "es-3",
    stepNumber: "03",
    title: "Interactive Motion Craft",
    description:
      "Choreograph fluid compositor transitions, tactile hover cues, and organic physics curves without layout stutter.",
    image: "",
  },
  {
    id: "es-4",
    stepNumber: "04",
    title: "Accessibility & System Polish",
    description:
      "Verify contrast ratios, keyboard focus rings, reduced-motion fallbacks, and clean code structure across devices.",
    image: "",
  },
  {
    id: "es-5",
    stepNumber: "05",
    title: "Launch & Continuous Scale",
    description:
      "Deliver self-contained, dependency-light TypeScript components ready to adapt as brand campaigns expand.",
    image: "",
  },
];

const ElasticStepList = ({
  items = DEFAULT_ELASTIC_STEPS,
  headerTitle = "How We Ship Flagship Interfaces",
  headerDescription = "Every build follows a clear five-step progression pairing disciplined frontend architecture with signature tactile motion.",
  bgColor = "#F4F0EC",
  textColor = "#141210",
  mutedColor = "#665C55",
  leadColor = "#FF9E00",
  fillColor = "#38190B",
  hoverTextColor = "#F4F0EC",
  elasticity = 1.0,
  forceMobile = false,
  className = "",
}: ElasticStepListProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1120);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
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

  const isMobile = forceMobile || containerWidth < 720;
  const overshoot = Math.min(1.42, 1.12 + 0.18 * elasticity).toFixed(2);
  const elasticCurve = `cubic-bezier(0.32, ${overshoot}, 0.52, 1)`;
  const fastEase = "cubic-bezier(0.22, 1, 0.36, 1)";

  return (
    <section
      ref={containerRef}
      style={{
        backgroundColor: bgColor,
        color: textColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
      className={`w-full select-none ${
        isMobile ? "px-4 py-10" : "px-8 md:px-14 py-14 md:py-20"
      } ${className}`}
    >
      <div className="max-w-[1180px] mx-auto">
        {/* Asymmetric Split Section Header */}
        <div
          className={`flex ${
            isMobile ? "flex-col gap-3 pb-7" : "flex-row items-end justify-between gap-10 pb-10"
          } border-b border-black/12`}
        >
          <h2
            className={`${
              isMobile ? "text-2xl" : "text-3xl md:text-4xl lg:text-[42px]"
            } font-bold tracking-[-0.03em] leading-[1.08] max-w-md`}
          >
            {headerTitle}
          </h2>
          <p
            style={{ color: mutedColor }}
            className={`${
              isMobile ? "text-xs" : "text-sm md:text-[15px] max-w-md"
            } leading-relaxed`}
          >
            {headerDescription}
          </p>
        </div>

        {/* Interactive Two-Color Elastic Wipe Step Rows */}
        <div className="divide-y divide-black/12 border-b border-black/12">
          {items.map((item, idx) => {
            const hovered = activeIdx === idx;
            const numLabel = item.stepNumber || String(idx + 1).padStart(2, "0");

            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onMouseEnter={() => setActiveIdx(idx)}
                onMouseLeave={() => setActiveIdx((cur) => (cur === idx ? null : cur))}
                onFocus={() => setActiveIdx(idx)}
                onBlur={() => setActiveIdx((cur) => (cur === idx ? null : cur))}
                onClick={() => setActiveIdx((cur) => (cur === idx ? null : idx))}
                className={`relative overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9E00] ${
                  isMobile ? "px-3 py-5" : "px-5 md:px-7 py-6 md:py-7"
                }`}
              >
                {/* Layer 1: Leading Warm Amber Wipe Plane (races ahead horizontally) */}
                <span
                  aria-hidden="true"
                  style={{
                    backgroundColor: leadColor,
                    transform: hovered ? "translate3d(0%, 0, 0)" : "translate3d(-102%, 0, 0)",
                    transition: reducedMotion
                      ? "opacity 120ms ease"
                      : hovered
                        ? `transform 460ms ${elasticCurve} 0ms`
                        : `transform 380ms ${fastEase} 65ms`,
                    opacity: reducedMotion ? (hovered ? 1 : 0) : 1,
                  }}
                  className="pointer-events-none absolute inset-0 will-change-transform"
                />

                {/* Layer 2: Chasing Deep Espresso Wipe Plane (settles smoothly behind Amber) */}
                <span
                  aria-hidden="true"
                  style={{
                    backgroundColor: fillColor,
                    transform: hovered ? "translate3d(0%, 0, 0)" : "translate3d(-102%, 0, 0)",
                    transition: reducedMotion
                      ? "opacity 120ms ease"
                      : hovered
                        ? `transform 490ms ${elasticCurve} 70ms`
                        : `transform 360ms ${fastEase} 0ms`,
                    opacity: reducedMotion ? (hovered ? 1 : 0) : 1,
                  }}
                  className="pointer-events-none absolute inset-0 will-change-transform"
                />

                {/* Foreground Row Grid: Step Number + Title + Right Description */}
                <div
                  className={`relative z-10 grid ${
                    isMobile
                      ? "grid-cols-1 gap-1.5"
                      : "grid-cols-12 items-center gap-6"
                  }`}
                >
                  <div
                    className={`${
                      isMobile ? "flex items-center gap-3" : "col-span-6 flex items-center gap-6"
                    }`}
                  >
                    <span
                      style={{
                        color: hovered ? leadColor : mutedColor,
                        transition: "color 220ms ease",
                      }}
                      className="text-xs font-mono font-semibold tracking-wider tabular-nums shrink-0"
                    >
                      {numLabel}
                    </span>
                    <h3
                      style={{
                        color: hovered ? hoverTextColor : textColor,
                        transform: hovered && !reducedMotion ? "translate3d(6px, 0, 0)" : "translate3d(0, 0, 0)",
                        transition: "color 220ms ease, transform 340ms cubic-bezier(0.22, 1, 0.36, 1)",
                      }}
                      className={`${
                        isMobile ? "text-base" : "text-lg md:text-xl"
                      } font-bold tracking-tight leading-snug`}
                    >
                      {item.title}
                    </h3>
                  </div>

                  <div className={isMobile ? "pl-7" : "col-span-6 flex justify-end"}>
                    <p
                      style={{
                        color: hovered ? hoverTextColor : mutedColor,
                        opacity: hovered ? 0.92 : 1,
                        transform: hovered && !reducedMotion ? "translate3d(-4px, 0, 0)" : "translate3d(0, 0, 0)",
                        transition: "color 220ms ease, transform 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease",
                      }}
                      className={`${
                        isMobile ? "text-xs" : "text-[13px] md:text-sm max-w-[440px]"
                      } leading-relaxed`}
                    >
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ElasticStepList;
