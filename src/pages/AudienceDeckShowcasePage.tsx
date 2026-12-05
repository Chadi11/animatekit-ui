import { useState, useEffect, useRef } from "react";
import AudienceDeckShowcase, {
  DEFAULT_AUDIENCE_DECK_ITEMS,
  AudienceDeckItem,
} from "@/components/animations/AudienceDeckShowcase";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, Upload, RotateCcw } from "lucide-react";

const QUADRANT_LABELS = ["Top-Left Card", "Top-Right Card", "Bottom-Left Card", "Bottom-Right Card"] as const;

const serializeImageRef = (src: string, fallbackVar: string) => {
  if (src.startsWith("data:") || src.startsWith("blob:")) {
    return `"${fallbackVar}"`;
  }
  return JSON.stringify(src);
};

const generateCode = (
  items: AudienceDeckItem[],
  notchLabel: string,
  accentColor: string,
  tagColor: string,
  showDotGrid: boolean,
  transitionMs: number,
  autoPlay: boolean,
  autoPlayMs: number
) => {
  const serializedItems = items
    .map((item) => {
      const sats = item.satellites
        .map(
          (sat) => `      {
        id: ${JSON.stringify(sat.id)},
        tag: ${JSON.stringify(sat.tag)},
        image: ${serializeImageRef(sat.image, `/images/${sat.id}.jpg`)},
        alt: ${JSON.stringify(sat.alt)},
      }`
        )
        .join(",\n");

      return `  {
    id: ${JSON.stringify(item.id)},
    tabLabel: ${JSON.stringify(item.tabLabel)},
    title: ${JSON.stringify(item.title)},
    description: ${JSON.stringify(item.description)},
    heroImage: ${serializeImageRef(item.heroImage, `/images/${item.id}-hero.jpg`)},
    heroAlt: ${JSON.stringify(item.heroAlt)},
    satellites: [
${sats}
    ],
  }`;
    })
    .join(",\n");

  return `import { useState, useRef, useEffect, useCallback } from "react";

export interface SatelliteCardItem {
  id: string;
  tag: string;
  image: string;
  alt: string;
  objectPosition?: string;
}

export interface AudienceDeckItem {
  id: string;
  tabLabel: string;
  title: string;
  description: string;
  heroImage: string;
  heroAlt: string;
  satellites: [SatelliteCardItem, SatelliteCardItem, SatelliteCardItem, SatelliteCardItem];
}

export interface AudienceDeckShowcaseProps {
  items?: AudienceDeckItem[];
  notchLabel?: string;
  accentColor?: string;
  tagColor?: string;
  showDotGrid?: boolean;
  transitionMs?: number;
  autoPlay?: boolean;
  autoPlayMs?: number;
  forceMobile?: boolean;
  className?: string;
}

const DEFAULT_ITEMS: AudienceDeckItem[] = [
${serializedItems}
];

type TransitionPhase = "idle" | "exiting" | "wrapping" | "settling";
type PortalDirection = "down" | "up";

const QUADRANT_POSITIONS: Array<Array<{ style: React.CSSProperties; sizeClass: string }>> = [
  [
    { style: { top: "24px", left: "36px" }, sizeClass: "w-[152px] h-[168px] xl:w-[168px] xl:h-[186px]" },
    { style: { top: "68px", right: "42px" }, sizeClass: "w-[168px] h-[184px] xl:w-[190px] xl:h-[208px]" },
    { style: { bottom: "40px", left: "54px" }, sizeClass: "w-[166px] h-[182px] xl:w-[186px] xl:h-[202px]" },
    { style: { bottom: "26px", right: "48px" }, sizeClass: "w-[152px] h-[168px] xl:w-[168px] xl:h-[184px]" },
  ],
  [
    { style: { top: "56px", left: "68px" }, sizeClass: "w-[162px] h-[178px] xl:w-[178px] xl:h-[196px]" },
    { style: { top: "28px", right: "64px" }, sizeClass: "w-[156px] h-[172px] xl:w-[174px] xl:h-[192px]" },
    { style: { bottom: "72px", left: "26px" }, sizeClass: "w-[156px] h-[172px] xl:w-[174px] xl:h-[190px]" },
    { style: { bottom: "48px", right: "76px" }, sizeClass: "w-[166px] h-[182px] xl:w-[184px] xl:h-[202px]" },
  ],
  [
    { style: { top: "18px", left: "78px" }, sizeClass: "w-[154px] h-[170px] xl:w-[172px] xl:h-[188px]" },
    { style: { top: "92px", right: "24px" }, sizeClass: "w-[168px] h-[186px] xl:w-[188px] xl:h-[206px]" },
    { style: { bottom: "22px", left: "74px" }, sizeClass: "w-[164px] h-[180px] xl:w-[182px] xl:h-[200px]" },
    { style: { bottom: "66px", right: "32px" }, sizeClass: "w-[156px] h-[172px] xl:w-[172px] xl:h-[188px]" },
  ],
  [
    { style: { top: "76px", left: "24px" }, sizeClass: "w-[164px] h-[180px] xl:w-[182px] xl:h-[198px]" },
    { style: { top: "44px", right: "84px" }, sizeClass: "w-[156px] h-[172px] xl:w-[172px] xl:h-[190px]" },
    { style: { bottom: "58px", left: "44px" }, sizeClass: "w-[158px] h-[174px] xl:w-[176px] xl:h-[194px]" },
    { style: { bottom: "18px", right: "68px" }, sizeClass: "w-[166px] h-[182px] xl:w-[186px] xl:h-[204px]" },
  ],
  [
    { style: { top: "34px", left: "48px" }, sizeClass: "w-[158px] h-[174px] xl:w-[176px] xl:h-[194px]" },
    { style: { top: "78px", right: "54px" }, sizeClass: "w-[162px] h-[178px] xl:w-[182px] xl:h-[200px]" },
    { style: { bottom: "30px", left: "32px" }, sizeClass: "w-[168px] h-[184px] xl:w-[186px] xl:h-[204px]" },
    { style: { bottom: "56px", right: "52px" }, sizeClass: "w-[154px] h-[170px] xl:w-[170px] xl:h-[186px]" },
  ],
];

const AudienceDeckShowcase = ({
  items = DEFAULT_ITEMS,
  notchLabel = ${JSON.stringify(notchLabel)},
  accentColor = ${JSON.stringify(accentColor)},
  tagColor = ${JSON.stringify(tagColor)},
  showDotGrid = ${showDotGrid},
  transitionMs = ${transitionMs},
  autoPlay = ${autoPlay},
  autoPlayMs = ${autoPlayMs},
  forceMobile = false,
  className = "",
}: AudienceDeckShowcaseProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [satelliteDeckIndex, setSatelliteDeckIndex] = useState(0);
  const [satellitesVisible, setSatellitesVisible] = useState(true);
  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const [direction, setDirection] = useState<PortalDirection>("down");
  const [movingCardIndex, setMovingCardIndex] = useState<number | null>(null);
  const [spinAngles, setSpinAngles] = useState<[number, number, number, number]>([0, 0, 0, 0]);
  const [isWideLayout, setIsWideLayout] = useState(true);

  const sectionRef = useRef<HTMLElement | null>(null);
  const tabButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const timersRef = useRef<number[]>([]);
  const rafsRef = useRef<number[]>([]);
  const stepQueueRef = useRef<Array<{ target: number; dir: PortalDirection }>>([]);
  const activeIndexRef = useRef(0);
  const isAnimatingRef = useRef(false);
  const transitionMsRef = useRef(transitionMs);

  activeIndexRef.current = activeIndex;
  transitionMsRef.current = transitionMs;

  useEffect(() => {
    if (forceMobile) { setIsWideLayout(false); return; }
    const el = sectionRef.current;
    if (!el) return;
    const updateWidth = () => setIsWideLayout(el.clientWidth >= 820);
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, [forceMobile]);

  useEffect(() => () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    rafsRef.current.forEach((id) => window.cancelAnimationFrame(id));
  }, []);

  useEffect(() => {
    if (!isWideLayout) {
      tabButtonRefs.current[activeIndex]?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [activeIndex, isWideLayout]);

  const count = items.length;

  const runNextQueuedStep = useCallback(() => {
    const nextStep = stepQueueRef.current.shift();
    if (!nextStep) {
      isAnimatingRef.current = false;
      setMovingCardIndex(null);
      setPhase("idle");
      timersRef.current.push(window.setTimeout(() => {
        setSatelliteDeckIndex(activeIndexRef.current);
        rafsRef.current.push(window.requestAnimationFrame(() => {
          rafsRef.current.push(window.requestAnimationFrame(() => {
            setSatellitesVisible(true);
          }));
        }));
      }, 120));
      return;
    }

    const current = activeIndexRef.current;
    const { target, dir } = nextStep;
    const hasMore = stepQueueRef.current.length > 0;
    const effectiveMs = hasMore ? Math.max(460, Math.round(transitionMsRef.current * 0.62)) : transitionMsRef.current;
    const exitMs = Math.max(180, Math.round(effectiveMs * 0.44));
    const settleMs = Math.max(240, Math.round(effectiveMs * 0.56));

    setDirection(dir);
    setMovingCardIndex(dir === "down" ? current : target);
    setPhase("exiting");

    timersRef.current.push(window.setTimeout(() => {
      activeIndexRef.current = target;
      setActiveIndex(target);
      setPhase("wrapping");

      rafsRef.current.push(window.requestAnimationFrame(() => {
        rafsRef.current.push(window.requestAnimationFrame(() => {
          setPhase("settling");
          timersRef.current.push(window.setTimeout(runNextQueuedStep, settleMs));
        }));
      }));
    }, exitMs));
  }, []);

  const navigateToTarget = useCallback((targetIndex: number, forcedDirection?: PortalDirection) => {
    if (count <= 1) return;
    const normalized = ((targetIndex % count) + count) % count;
    const current = activeIndexRef.current;
    if (normalized === current && !isAnimatingRef.current) return;

    const dir: PortalDirection = forcedDirection ?? (normalized > current ? "down" : "up");
    const queue: Array<{ target: number; dir: PortalDirection }> = [];
    let cursor = current;
    const steps = dir === "down" ? (normalized - current + count) % count || count : (current - normalized + count) % count || count;
    for (let s = 0; s < steps; s++) {
      cursor = dir === "down" ? (cursor + 1) % count : (cursor - 1 + count) % count;
      queue.push({ target: cursor, dir });
    }

    if (isAnimatingRef.current) { stepQueueRef.current = queue; return; }
    isAnimatingRef.current = true;
    setSatellitesVisible(false);
    stepQueueRef.current = queue;
    timersRef.current.push(window.setTimeout(runNextQueuedStep, 220));
  }, [count, runNextQueuedStep]);

  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => {
      if (!isAnimatingRef.current) navigateToTarget((activeIndexRef.current + 1) % count, "down");
    }, autoPlayMs);
    return () => window.clearInterval(id);
  }, [autoPlay, autoPlayMs, count, navigateToTarget]);

  const activeSatellites = items[satelliteDeckIndex]?.satellites ?? items[0].satellites;
  const activeLayout = QUADRANT_POSITIONS[satelliteDeckIndex % QUADRANT_POSITIONS.length];
  const isMultiStep = stepQueueRef.current.length > 0;
  const effectiveStepMs = isMultiStep ? Math.max(460, Math.round(transitionMs * 0.62)) : transitionMs;
  const exitDuration = Math.max(180, Math.round(effectiveStepMs * 0.44));
  const settleDuration = Math.max(240, Math.round(effectiveStepMs * 0.56));

  return (
    <section
      ref={sectionRef}
      className={\`relative w-full overflow-hidden select-none rounded-2xl \${className}\`}
      style={{
        backgroundColor: "#EBEBEB",
        backgroundImage: showDotGrid ? "radial-gradient(circle, rgba(20, 20, 22, 0.16) 1px, transparent 1px)" : "none",
        backgroundSize: "18px 18px",
      }}
    >
      <div className={\`relative w-full mx-auto max-w-[1280px] px-4 sm:px-8 flex flex-col items-center justify-between \${isWideLayout ? "py-14 min-h-[730px]" : "pt-24 pb-8 min-h-[640px]"}\`}>
        <div className="relative w-full flex-1 flex flex-col items-center justify-center">
          {isWideLayout && (
            <div className="absolute inset-0 pointer-events-none">
              {activeSatellites.map((sat, qIdx) => {
                const pos = activeLayout[qIdx];
                return (
                  <div
                    key={qIdx}
                    className={\`absolute \${pos.sizeClass} pointer-events-auto\`}
                    style={{
                      ...pos.style,
                      perspective: "950px",
                      opacity: satellitesVisible ? 1 : 0,
                      transform: satellitesVisible ? "translate3d(0,0,0) scale(1)" : "translate3d(0,16px,0) scale(0.76)",
                      transition: satellitesVisible
                        ? \`opacity 540ms cubic-bezier(0.22,1,0.36,1) \${qIdx * 70}ms, transform 580ms cubic-bezier(0.22,1,0.36,1) \${qIdx * 70}ms\`
                        : "opacity 320ms cubic-bezier(0.4,0,0.8,1), transform 340ms cubic-bezier(0.4,0,0.8,1)",
                    }}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSpinAngles((prev) => {
                          const next: [number, number, number, number] = [...prev] as [number, number, number, number];
                          next[qIdx] += 360;
                          return next;
                        });
                      }}
                      className="group relative w-full h-full bg-white rounded-[14px] p-1.5 border border-black/[0.08] shadow-[0_10px_28px_rgba(0,0,0,0.08)] cursor-pointer text-left"
                      style={{
                        transform: \`rotateY(\${spinAngles[qIdx]}deg)\`,
                        transformStyle: "preserve-3d",
                        transition: "transform 720ms cubic-bezier(0.22, 1, 0.36, 1)",
                      }}
                    >
                      <div className="relative w-full h-full rounded-[10px] overflow-hidden bg-neutral-200">
                        <img src={sat.image} alt={sat.alt} className="w-full h-full object-cover" />
                      </div>
                      <span
                        className="absolute top-3 -right-1.5 z-10 px-2.5 py-1 rounded-[5px] text-[11px] font-medium text-[#18181B] shadow-sm whitespace-nowrap"
                        style={{ backgroundColor: tagColor }}
                      >
                        {sat.tag}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <div className="relative z-10 w-full max-w-[348px] sm:max-w-[388px] mt-16 mb-7">
            <div className="relative w-full h-[465px] sm:h-[490px]">
              {items.map((item, idx) => {
                const slot = (idx - activeIndex + count) % count;
                const isFront = slot === 0;
                const isMoving = movingCardIndex === idx;
                let translateY = -slot * 22;
                let scale = 1 - slot * 0.042;
                let opacity = 1;
                let zIndex = (count - slot) * 10;
                let transitionStyle = \`transform \${settleDuration}ms cubic-bezier(0.22,1,0.36,1), opacity \${settleDuration}ms ease\`;

                if (phase === "exiting") {
                  transitionStyle = \`transform \${exitDuration}ms cubic-bezier(0.45,0,0.85,0.35), opacity \${exitDuration}ms ease\`;
                  if (isMoving) {
                    translateY = direction === "down" ? 660 : -620;
                    scale = direction === "down" ? 0.98 : 0.86;
                    opacity = direction === "down" ? 0.92 : 0;
                    zIndex = direction === "down" ? 60 : 8;
                  } else {
                    const nextSlot = direction === "down" ? Math.max(0, slot - 1) : Math.min(count - 1, slot + 1);
                    translateY = -nextSlot * 22;
                    scale = 1 - nextSlot * 0.042;
                  }
                } else if (phase === "wrapping" && isMoving) {
                  transitionStyle = "none";
                  translateY = direction === "down" ? -620 : 660;
                  opacity = direction === "down" ? 0 : 1;
                }

                return (
                  <div
                    key={item.id}
                    onClick={isFront ? () => navigateToTarget((activeIndexRef.current + 1) % count, "down") : undefined}
                    className={\`absolute inset-0 bg-white rounded-[18px] pt-2.5 px-3 pb-3.5 sm:pt-2.5 sm:px-3.5 sm:pb-4 border border-black/[0.08] flex flex-col justify-between \${isFront ? "cursor-pointer" : "pointer-events-none"}\`}
                    style={{
                      transform: \`translate3d(0, \${translateY}px, 0) scale(\${scale})\`,
                      transformOrigin: "top center",
                      zIndex,
                      opacity,
                      transition: transitionStyle,
                      boxShadow: isFront ? "0 20px 50px rgba(0,0,0,0.1)" : "0 -2px 10px rgba(0,0,0,0.04), 0 6px 20px rgba(0,0,0,0.05)",
                    }}
                  >
                    <div className="relative w-full h-[296px] sm:h-[318px] rounded-[12px] overflow-hidden bg-neutral-200 shrink-0">
                      <img src={item.heroImage} alt={item.heroAlt} className="w-full h-full object-cover" />
                      <div className="pointer-events-none absolute top-1/2 -translate-y-1/2 left-0 w-[30px] h-[138px] flex items-center justify-center">
                        <svg viewBox="0 0 32 140" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                          <path d="M 0,0 C 0,24 27,34 27,70 C 27,106 0,116 0,140 Z" fill="#FFFFFF" />
                        </svg>
                        <span className="relative z-10 -rotate-90 whitespace-nowrap text-[9.5px] font-semibold tracking-[0.2em] uppercase text-neutral-800 -translate-x-1">
                          {notchLabel}
                        </span>
                      </div>
                    </div>
                    <div className="pt-4 pb-0.5 px-1 flex-1 flex flex-col justify-center">
                      <h3 className="text-[30px] sm:text-[34px] leading-[1.08] text-[#141416] mb-2" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
                        {item.title}
                      </h3>
                      <p className="text-[12.5px] sm:text-[13px] leading-[1.48] text-[#4A4A52] line-clamp-3">{item.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <nav className={\`relative z-20 bg-white rounded-[16px] p-1.5 border border-black/[0.06] shadow-[0_10px_30px_rgba(0,0,0,0.08)] flex items-center gap-1 max-w-full \${isWideLayout ? "flex-nowrap justify-center" : "flex-nowrap justify-start overflow-x-auto touch-pan-x"}\`}>
          {items.map((item, idx) => (
            <button
              key={item.id}
              ref={(el) => { tabButtonRefs.current[idx] = el; }}
              type="button"
              onClick={() => navigateToTarget(idx, idx > activeIndexRef.current ? "down" : "up")}
              className="px-4 py-2 rounded-[10px] text-[12.5px] sm:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors"
              style={{
                backgroundColor: idx === activeIndex ? accentColor : "transparent",
                color: idx === activeIndex ? "#FFFFFF" : "#18181B",
              }}
            >
              {item.tabLabel}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
};

export default AudienceDeckShowcase;

// Usage:
// <AudienceDeckShowcase notchLabel=${JSON.stringify(notchLabel)} accentColor=${JSON.stringify(accentColor)} tagColor=${JSON.stringify(tagColor)} transitionMs={${transitionMs}} showDotGrid={${showDotGrid}} autoPlay={${autoPlay}} />`;
};

const propsData = [
  { name: "items", type: "AudienceDeckItem[]", default: "DEFAULT_AUDIENCE_DECK_ITEMS", description: "5 audience deck items with hero image, serif title, description, and 4 satellite cards each" },
  { name: "notchLabel", type: "string", default: '"UI.XYZ"', description: "Vertical rotated wordmark rendered inside the card's middle-left concave notch" },
  { name: "accentColor", type: "string", default: '"#F44B23"', description: "Active tab background color in the bottom floating navigation bar" },
  { name: "tagColor", type: "string", default: '"#F4F27E"', description: "Corner tag background color on the 4 surrounding satellite cards" },
  { name: "showDotGrid", type: "boolean", default: "true", description: "Renders the light studio dot-matrix canvas background" },
  { name: "transitionMs", type: "number", default: "1050", description: "Duration in ms for each sequential directional portal card transition" },
  { name: "autoPlay", type: "boolean", default: "false", description: "Automatically cycles through the 5 audience cards" },
  { name: "autoPlayMs", type: "number", default: "5500", description: "Auto-advance interval in ms when autoPlay is enabled" },
  { name: "forceMobile", type: "boolean", default: "false", description: "Forces mobile presentation (hides satellite cards, activates single-line swipeable tab bar)" },
  { name: "className", type: "string", default: '""', description: "Additional Tailwind CSS classes for the outer section wrapper" },
];

const FAQ_ITEMS = [
  {
    q: "Does Audience Deck Showcase require Framer Motion or GSAP?",
    a: "No. It runs with zero external animation libraries—using React hooks, ResizeObserver, an inline SVG concave wave notch, and GPU-composited CSS transform and opacity transitions. Your production bundle stays lightweight with no extra animation runtime.",
  },
  {
    q: "How does the directional wrap-around card stack animation work?",
    a: "Clicking the front card or advancing forward sends the active card down below the clipped section edge and wraps it smoothly from the top edge into the back of the 5-card deck. Selecting an earlier tab reverses the sequence card-by-card—lifting each card out through the top edge and bringing it up from the bottom edge until the target card lands in front.",
  },
  {
    q: "How do the 4 surrounding cards behave across desktop, mobile, and tab switches?",
    a: "On desktop (>= 820px wide), the 4 surrounding cards fade and shrink out when navigation starts, then wait until the main card arrives before smoothly fading and scaling up from small at shifted corner coordinates—and clicking any small card rotates it 360 degrees in place. On mobile (< 820px), the 4 surrounding cards are hidden and the bottom bar switches to a single-line horizontally swipeable row.",
  },
  {
    q: "Can I customize the notch wordmark, transition speed, card images, and yellow tags?",
    a: "Yes. Open the Customize tab above to edit the UI.XYZ notch label, slow down or speed up transitions (400ms–2400ms), adjust accent and tag colors, toggle the studio dot grid, paste image URLs or upload local image files for each audience card, and rename every yellow corner badge.",
  },
];

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

const AudienceDeckShowcasePage = () => {
  const [items, setItems] = useState<AudienceDeckItem[]>(() =>
    DEFAULT_AUDIENCE_DECK_ITEMS.map((item) => ({
      ...item,
      satellites: item.satellites.map((s) => ({ ...s })) as AudienceDeckItem["satellites"],
    }))
  );
  const [selectedAudienceIdx, setSelectedAudienceIdx] = useState(0);
  const [notchLabel, setNotchLabel] = useState("UI.XYZ");
  const [accentColor, setAccentColor] = useState("#F44B23");
  const [tagColor, setTagColor] = useState("#F4F27E");
  const [showDotGrid, setShowDotGrid] = useState(true);
  const [transitionMs, setTransitionMs] = useState(1050);
  const [autoPlay, setAutoPlay] = useState(false);
  const [autoPlayMs, setAutoPlayMs] = useState(5500);
  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  const heroUploadRef = useRef<HTMLInputElement | null>(null);
  const satUploadRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Audience Deck Showcase — React & Tailwind CSS Stacked Card Section | AnimateKit";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  const updateHeroImage = (audienceIdx: number, newUrl: string) => {
    setItems((prev) =>
      prev.map((item, idx) => (idx === audienceIdx ? { ...item, heroImage: newUrl } : item))
    );
  };

  const updateSatellite = (
    audienceIdx: number,
    satIdx: number,
    patch: Partial<{ tag: string; image: string }>
  ) => {
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== audienceIdx) return item;
        const nextSats = item.satellites.map((sat, sIdx) =>
          sIdx === satIdx ? { ...sat, ...patch } : sat
        ) as AudienceDeckItem["satellites"];
        return { ...item, satellites: nextSats };
      })
    );
  };

  const handleFileRead = (file: File | undefined, onLoad: (dataUrl: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onLoad(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const resetAudienceMedia = (audienceIdx: number) => {
    const def = DEFAULT_AUDIENCE_DECK_ITEMS[audienceIdx];
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === audienceIdx
          ? {
              ...def,
              satellites: def.satellites.map((s) => ({ ...s })) as AudienceDeckItem["satellites"],
            }
          : item
      )
    );
  };

  const editingAudience = items[selectedAudienceIdx];

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Sections</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Audience Deck Showcase</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          A 5-card notched showcase section with sequential card-by-card portal wrap transitions, delayed cross-fading satellite cards that spin 360° in place, and swipeable single-row mobile navigation.
        </p>
      </div>

      {/* Preview / Code + Viewport & Full Screen Bar */}
      <div className="px-4 sm:px-6 md:px-8 pb-4 flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup
          type="single"
          value={view}
          onValueChange={(v) => v && setView(v as "preview" | "code")}
          className="bg-secondary rounded-lg p-1 w-fit"
        >
          <ToggleGroupItem
            value="preview"
            className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5"
          >
            <Eye className="h-3.5 w-3.5" /> Preview
          </ToggleGroupItem>
          <ToggleGroupItem
            value="code"
            className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5"
          >
            <Code className="h-3.5 w-3.5" /> Code
          </ToggleGroupItem>
        </ToggleGroup>

        {view === "preview" && (
          <div className="flex items-center gap-2">
            <ToggleGroup
              type="single"
              value={viewportMode}
              onValueChange={(v) => v && setViewportMode(v as "desktop" | "mobile")}
              className="bg-secondary rounded-lg p-1"
            >
              <ToggleGroupItem
                value="desktop"
                aria-label="Desktop viewport"
                className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3 py-1.5 text-xs rounded-md gap-1.5"
              >
                <Monitor className="h-3.5 w-3.5" /> Desktop
              </ToggleGroupItem>
              <ToggleGroupItem
                value="mobile"
                aria-label="Mobile viewport"
                className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3 py-1.5 text-xs rounded-md gap-1.5"
              >
                <Smartphone className="h-3.5 w-3.5" /> Mobile
              </ToggleGroupItem>
            </ToggleGroup>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFullscreen(true)}
              className="h-8 text-xs gap-1.5"
            >
              <Maximize2 className="h-3.5 w-3.5" /> Full Screen
            </Button>
          </div>
        )}
      </div>

      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame onReload={() => setKey((k) => k + 1)}>
            {viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#EBEBEB]">
                <AudienceDeckShowcase
                  key={`${key}-mobile`}
                  items={items}
                  notchLabel={notchLabel}
                  accentColor={accentColor}
                  tagColor={tagColor}
                  showDotGrid={showDotGrid}
                  transitionMs={transitionMs}
                  autoPlay={autoPlay}
                  autoPlayMs={autoPlayMs}
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <AudienceDeckShowcase
                key={`${key}-desktop`}
                items={items}
                notchLabel={notchLabel}
                accentColor={accentColor}
                tagColor={tagColor}
                showDotGrid={showDotGrid}
                transitionMs={transitionMs}
                autoPlay={autoPlay}
                autoPlayMs={autoPlayMs}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateCode(items, notchLabel, accentColor, tagColor, showDotGrid, transitionMs, autoPlay, autoPlayMs)}
            language="React / TypeScript"
          />
        )}
      </div>

      {/* Floating Overview / Customize Switcher Bar */}
      <div className="px-4 sm:px-6 md:px-8 pb-6 flex justify-center">
        <div
          role="tablist"
          aria-label="Component documentation and customization"
          className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-lg shadow-black/20"
        >
          <button
            type="button"
            role="tab"
            aria-selected={lowerTab === "overview"}
            onClick={() => setLowerTab("overview")}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              lowerTab === "overview"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lowerTab === "customize"}
            onClick={() => setLowerTab("customize")}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              lowerTab === "customize"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
            }`}
          >
            Customize
          </button>
        </div>
      </div>

      {/* Overview (Default SEO/GEO Docs & Install Guide) OR Customize Settings */}
      {lowerTab === "overview" ? (
        <article className="px-4 sm:px-6 md:px-8 pb-6 space-y-6">
          <script type="application/ld+json">{JSON.stringify(FAQ_JSON_LD)}</script>

          {/* Summary & Zero-Dependency Architecture */}
          <section className="rounded-xl border border-border bg-card p-6 space-y-5">
            <div className="space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-widest text-primary">
                Zero-Dependency Showcase Architecture
              </p>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Audience Deck Showcase — React & Tailwind CSS Stacked Card Section
              </h2>
              <p className="text-sm text-[#B5B5BD] leading-relaxed max-w-3xl">
                Built for SaaS landing pages, AI creative studios, and product showcases, Audience Deck Showcase combines a 5-card notched stack with directional top/bottom edge wrap-around motion, four delayed 360-degree spinning deliverable cards, and a floating single-row navigation bar.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Zero Animation Runtime</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  No Framer Motion, no GSAP, and no third-party physics engine. Pure React hooks, ResizeObserver, and GPU-composited transform and opacity transitions keep bundle overhead minimal.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">SVG Notch & Portal Cascade</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  An inline concave SVG path carves the middle-left wordmark notch cleanly at any size, while a sequential step queue peels multi-tab jumps one card at a time across clipped edges.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Responsive & Accessible</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Desktop renders shifted side cards with fade-and-scale choreography; mobile hides side clutter, locks tabs into one swipeable horizontal row, and respects prefers-reduced-motion.
                </p>
              </div>
            </div>
          </section>

          {/* What You Need & Customization Guide */}
          <section className="rounded-xl border border-border bg-card p-6 space-y-5">
            <div className="space-y-1.5">
              <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                Prerequisites & Customization
              </p>
              <h3 className="text-lg font-semibold text-white">
                What You Need Before Copying the Code
              </h3>
              <p className="text-xs text-[#B5B5BD] leading-relaxed max-w-3xl">
                No extra animation packages are required—copy the component directly from the Code tab above into any React 18+ and Tailwind CSS project.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-2.5">
                <p className="text-xs font-semibold text-white">Required Environment & Fonts</p>
                <ul className="text-xs text-[#B5B5BD] space-y-1.5 leading-relaxed">
                  <li><span className="text-white font-medium">React 18+ & Tailwind CSS:</span> Zero extra npm installs needed beyond React and Tailwind utilities.</li>
                  <li><span className="text-white font-medium">Editorial Fonts (Optional):</span> Add <code className="text-primary font-mono">Fraunces</code> and <code className="text-primary font-mono">Plus Jakarta Sans</code> in your HTML head for the serif headlines and clean UI copy.</li>
                  <li><span className="text-white font-medium">Image Assets:</span> Replace the default image paths in <code className="text-primary font-mono">DEFAULT_ITEMS</code> with your own hosted URLs or local imports.</li>
                </ul>
              </div>

              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-2.5">
                <p className="text-xs font-semibold text-white">Live Visual & Motion Customization</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Switch to the <button type="button" onClick={() => setLowerTab("customize")} className="text-primary font-medium hover:underline">Customize</button> tab anytime to adjust the component live before copying your code:
                </p>
                <ul className="text-xs text-[#B5B5BD] space-y-1.5 leading-relaxed">
                  <li>Adjust transition speed from snappy <span className="tabular-nums text-white">400ms</span> up to cinematic <span className="tabular-nums text-white">2400ms</span> per card.</li>
                  <li>Rename the vertical notch wordmark (<code className="text-primary font-mono">UI.XYZ</code>), active tab accent, and yellow corner badge color.</li>
                  <li>Paste external image URLs or upload local images and edit each yellow satellite card label per audience.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* SEO & GEO FAQ Section */}
          <section className="rounded-xl border border-border bg-card p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                Technical Q&A
              </p>
              <h3 className="text-lg font-semibold text-white">
                Frequently Asked Questions
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FAQ_ITEMS.map((faq) => (
                <div key={faq.q} className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                  <h4 className="text-xs font-semibold text-white leading-snug">{faq.q}</h4>
                  <p className="text-xs text-[#B5B5BD] leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        </article>
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div>
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-5">Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Notch Wordmark</Label>
                <Input
                  value={notchLabel}
                  onChange={(e) => setNotchLabel(e.target.value)}
                  maxLength={14}
                  className="h-8 text-xs font-mono"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Transition Speed (per card step) <span className="text-primary ml-1">{transitionMs}ms</span>
                </Label>
                <Slider value={[transitionMs]} onValueChange={([v]) => setTransitionMs(v)} min={400} max={2400} step={50} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Active Tab Accent</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer"
                  />
                  <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Satellite Tag Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={tagColor}
                    onChange={(e) => setTagColor(e.target.value)}
                    className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer"
                  />
                  <Input value={tagColor} onChange={(e) => setTagColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Studio Dot Grid</Label>
                <div className="flex items-center gap-3 h-8">
                  <Switch checked={showDotGrid} onCheckedChange={setShowDotGrid} />
                  <span className="text-xs text-muted-foreground">{showDotGrid ? "Visible" : "Solid"}</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Auto Play</Label>
                <div className="flex items-center gap-3 h-8">
                  <Switch checked={autoPlay} onCheckedChange={setAutoPlay} />
                  <span className="text-xs text-muted-foreground">{autoPlay ? `Every ${(autoPlayMs / 1000).toFixed(1)}s` : "Manual"}</span>
                </div>
              </div>
              {autoPlay && (
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-xs text-muted-foreground">
                    Auto Play Interval <span className="text-primary ml-1">{(autoPlayMs / 1000).toFixed(1)}s</span>
                  </Label>
                  <Slider value={[autoPlayMs]} onValueChange={([v]) => setAutoPlayMs(v)} min={2500} max={9000} step={500} />
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-border pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                  Customize Card Images & Yellow Tags
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Select an audience card to swap its hero photo, satellite images, or yellow badge text.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => resetAudienceMedia(selectedAudienceIdx)}
                className="h-8 text-xs gap-1.5"
              >
                <RotateCcw className="h-3 w-3" /> Reset {editingAudience.tabLabel}
              </Button>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-5">
              {items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedAudienceIdx(idx)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    selectedAudienceIdx === idx
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item.tabLabel}
                </button>
              ))}
            </div>

            <div className="space-y-5">
              {/* Hero Card Image URL / Upload */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">{editingAudience.tabLabel} Main Card Image</Label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    value={editingAudience.heroImage.startsWith("data:") ? "Uploaded custom image" : editingAudience.heroImage}
                    onChange={(e) => updateHeroImage(selectedAudienceIdx, e.target.value)}
                    placeholder="Paste image URL..."
                    className="h-8 text-xs font-mono flex-1"
                  />
                  <input
                    ref={heroUploadRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleFileRead(e.target.files?.[0], (url) => updateHeroImage(selectedAudienceIdx, url))
                    }
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => heroUploadRef.current?.click()}
                    className="h-8 text-xs gap-1.5 shrink-0"
                  >
                    <Upload className="h-3.5 w-3.5" /> Upload Image
                  </Button>
                </div>
              </div>

              {/* 4 Satellite Yellow Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {editingAudience.satellites.map((sat, sIdx) => (
                  <div key={sat.id} className="rounded-lg border border-border bg-background/50 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-foreground">{QUADRANT_LABELS[sIdx]}</span>
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-medium text-[#18181B]"
                        style={{ backgroundColor: tagColor }}
                      >
                        {sat.tag || "Tag"}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[11px] text-muted-foreground">Yellow Tag Text</Label>
                      <Input
                        value={sat.tag}
                        maxLength={22}
                        onChange={(e) => updateSatellite(selectedAudienceIdx, sIdx, { tag: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[11px] text-muted-foreground">Card Image URL / Upload</Label>
                      <div className="flex gap-2">
                        <Input
                          value={sat.image.startsWith("data:") ? "Uploaded custom image" : sat.image}
                          onChange={(e) => updateSatellite(selectedAudienceIdx, sIdx, { image: e.target.value })}
                          placeholder="Paste image URL..."
                          className="h-8 text-xs font-mono flex-1"
                        />
                        <input
                          ref={(el) => {
                            satUploadRefs.current[sIdx] = el;
                          }}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileRead(e.target.files?.[0], (url) =>
                              updateSatellite(selectedAudienceIdx, sIdx, { image: url })
                            )
                          }
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => satUploadRefs.current[sIdx]?.click()}
                          className="h-8 px-2.5 text-xs shrink-0"
                          title="Upload image"
                        >
                          <Upload className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      <div className="px-4 sm:px-6 md:px-8 pb-8">
        <PropsTable props={propsData} />
      </div>

      {/* Full Screen Modal Preview */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-[#EBEBEB] flex flex-col overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Full screen section preview"
        >
          <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsFullscreen(false)}
              className="bg-white/95 hover:bg-white text-neutral-900 border border-black/10 shadow-lg gap-1.5 text-xs"
            >
              <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
            </Button>
          </div>
          <div className="flex-1 flex items-center justify-center min-h-screen w-full">
            <AudienceDeckShowcase
              items={items}
              notchLabel={notchLabel}
              accentColor={accentColor}
              tagColor={tagColor}
              showDotGrid={showDotGrid}
              transitionMs={transitionMs}
              autoPlay={autoPlay}
              autoPlayMs={autoPlayMs}
              forceMobile={viewportMode === "mobile"}
              className={viewportMode === "mobile" ? "max-w-[390px] mx-auto shadow-2xl" : "w-full rounded-none min-h-screen flex items-center"}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AudienceDeckShowcasePage;
