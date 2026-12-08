import { useState, useEffect, useLayoutEffect, useRef } from "react";
import storyDinnerImg from "@/assets/images/quest_candlelit_dinner_1796686004332.jpg";
import storyOceanImg from "@/assets/images/quest_midnight_ocean_1796686005259.jpg";
import storyDoorwayImg from "@/assets/images/quest_golden_doorway_1796686005582.jpg";
import storyPierImg from "@/assets/images/quest_sunset_pier_1796686006475.jpg";
import storyToastImg from "@/assets/images/quest_evening_laughter_1796686005920.jpg";

export interface SlantedChapterStory {
  number: string;
  kicker: string;
  title: string;
  note: string;
  image: string;
}

export interface SlantedChapterRevealProps {
  brandMarkLabel?: string;
  logoUrl?: string;
  cardAuthor?: string;
  cardTitle?: string;
  cardBody?: string;
  cardLinkLabel?: string;
  chapter1Kicker?: string;
  chapter1Tag?: string;
  chapter1HeadlineTop?: string;
  chapter1HeadlineBottom?: string;
  chapter1LeftCopy?: string;
  chapter1RightCopy?: string;
  chapter2Kicker?: string;
  chapter2Tag?: string;
  chapter2HeadlineTop?: string;
  chapter2HeadlineBottom?: string;
  chapter2Subtitle?: string;
  stories?: SlantedChapterStory[];
  chapter3Kicker?: string;
  chapter3Tag?: string;
  chapter3Prompt?: string;
  chapter3LeftCopy?: string;
  chapter3RightCopy?: string;
  ctaLabel?: string;
  lavenderStartColor?: string;
  lavenderEndColor?: string;
  cardBgColor?: string;
  inkColor?: string;
  runwayVh?: number;
  showScrollCue?: boolean;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  onCtaClick?: () => void;
  onExploreClick?: () => void;
  className?: string;
}

export const DEFAULT_SLANTED_STORIES: SlantedChapterStory[] = [
  {
    number: "01",
    kicker: "Sprint Moment",
    title: "Around a late candlelit table.",
    note: "You stepped away for dinner with your notebook; two hours of conversation reshaped your entire creative direction.",
    image: storyDinnerImg,
  },
  {
    number: "02",
    kicker: "Night Walk",
    title: "Standing out by quiet midnight water.",
    note: "No feeds, no notifications—just coastal wind and a clear sixty-second voice note recorded before sleep.",
    image: storyOceanImg,
  },
  {
    number: "03",
    kicker: "Side Street",
    title: "A warm doorway you almost passed.",
    note: "Turning down one unfamiliar block gave your visual log its signature golden-hour texture study.",
    image: storyDoorwayImg,
  },
  {
    number: "04",
    kicker: "Quiet Horizon",
    title: "Four minutes out on the evening pier.",
    note: "Stepping outside with a timer broke weeks of creative hesitation before publishing your final sprint drop.",
    image: storyPierImg,
  },
  {
    number: "05",
    kicker: "Sprint Wrap",
    title: "Coming back with a finished piece.",
    note: "Not another saved moodboard—an actual artifact built, documented, and shared in forty-eight hours.",
    image: storyToastImg,
  },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

const BrandEmblem = ({
  logoUrl,
  brandName,
  size = "sm",
  tone = "plum",
}: {
  logoUrl?: string;
  brandName: string;
  size?: "sm" | "lg";
  tone?: "plum" | "amber";
}) => {
  const boxClass =
    size === "lg"
      ? "w-9 h-9 sm:w-11 sm:h-11 rounded-xl p-1.5"
      : "w-7 h-7 rounded-lg p-1";

  if (logoUrl) {
    return (
      <span
        className={`inline-flex items-center justify-center overflow-hidden border border-black/10 bg-white shadow-sm shrink-0 align-middle ${boxClass}`}
      >
        <img
          src={logoUrl}
          alt={`${brandName} emblem`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain rounded"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 align-middle shadow-sm ${boxClass} ${
        tone === "amber" ? "bg-[#F5D66B] text-[#3B2608]" : "bg-[#E7CEFA] text-[#3A1B47]"
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
        <path
          d="M4 13.5h3.5l2.3-6.5 3.4 10 2.6-6.5 1.8 3H20"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
};

const PulseTinyGlyph = () => (
  <svg viewBox="0 0 20 20" fill="none" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
    <path
      d="M2.5 11h3l2-5.5 3 9 2.2-5.5 1.6 2h3.2"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SlantedChapterReveal = ({
  brandMarkLabel = "Pulse",
  logoUrl = "",
  cardAuthor = "Pulse Journal",
  cardTitle = "Build one quiet artifact in forty-eight focused hours.",
  cardBody = "Pick a prompt, step away from endless feeds, and capture what catches your eye before the sprint clock closes.",
  cardLinkLabel = "Explore more →",
  chapter1Kicker = "Sprint Timer",
  chapter1Tag = "Chapter 01",
  chapter1HeadlineTop = "SPRINT STARTED.",
  chapter1HeadlineBottom = "CLOCK'S LIVE.",
  chapter1LeftCopy = "Now there’s a real window on it. Forty-eight hours to ship your piece—because “later” is how good ideas stay drafts.",
  chapter1RightCopy = "Two full days gives you breathing room around work and daylight, while keeping the arc sharp enough to finish cleanly.",
  chapter2Kicker = "Visual Log",
  chapter2Tag = "Chapter 02",
  chapter2HeadlineTop = "ONE PROMPT.",
  chapter2HeadlineBottom = "FIVE UNEXPECTED CHAPTERS.",
  chapter2Subtitle = "What tends to unfold when you carry your sprint out into the day.",
  stories = DEFAULT_SLANTED_STORIES,
  chapter3Kicker = "Voice Notes",
  chapter3Tag = "Chapter 03",
  chapter3Prompt = "Record a voice note for your next creative sprint",
  chapter3LeftCopy = "The sprint buzz fades by tomorrow morning. Saying what moved you right after finishing—thirty seconds or two minutes—keeps it intact.",
  chapter3RightCopy = "Hear reflections from past sessions before you begin, then drop your own voice memo when you wrap yours.",
  ctaLabel = "Start Free Sprint",
  lavenderStartColor = "#F0DBF9",
  lavenderEndColor = "#E3BAE9",
  cardBgColor = "#F7F6F3",
  inkColor = "#3A1B47",
  runwayVh = 640,
  showScrollCue = true,
  useViewportScroll = false,
  forceMobile = false,
  onCtaClick,
  onExploreClick,
  className = "",
}: SlantedChapterRevealProps) => {
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const listViewportRef = useRef<HTMLDivElement | null>(null);
  const listContentRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [progress, setProgress] = useState(0);
  const [stageWidth, setStageWidth] = useState(1120);
  const [listMetrics, setListMetrics] = useState<{
    maxTravel: number;
    viewportHeight: number;
    rowBounds: { top: number; height: number }[];
  }>({
    maxTravel: 480,
    viewportHeight: 420,
    rowBounds: [],
  });
  const [voiceMode, setVoiceMode] = useState<"Brief" | "Focused" | "Deep">("Focused");
  const [ctaClicked, setCtaClicked] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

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
      if (sEl.clientWidth > 0) setStageWidth(sEl.clientWidth);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(sEl);
    return () => ro.disconnect();
  }, [forceMobile, useViewportScroll]);

  useLayoutEffect(() => {
    const vpEl = listViewportRef.current;
    const contentEl = listContentRef.current;
    if (!vpEl || !contentEl) return;

    const measureList = () => {
      const vpH = vpEl.clientHeight || 420;
      const contentH = contentEl.scrollHeight || 0;
      const maxTravel = Math.max(0, contentH - vpH + 16);
      const rowBounds = rowRefs.current
        .slice(0, stories.length)
        .map((el) => ({
          top: el ? el.offsetTop : 0,
          height: el ? el.offsetHeight : 140,
        }));
      setListMetrics({
        maxTravel,
        viewportHeight: vpH,
        rowBounds,
      });
    };

    measureList();
    const ro = new ResizeObserver(measureList);
    ro.observe(vpEl);
    ro.observe(contentEl);
    return () => ro.disconnect();
  }, [stories, forceMobile, stageWidth, chapter2HeadlineTop, chapter2HeadlineBottom, chapter2Subtitle]);

  useEffect(() => {
    const runwayEl = runwayRef.current;
    if (!runwayEl) return;

    const findScrollParent = (el: HTMLElement | null): HTMLElement | null => {
      let cur = el?.parentElement ?? null;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        const oy = window.getComputedStyle(cur).overflowY;
        if (
          (oy === "auto" || oy === "scroll" || oy === "overlay") &&
          cur.scrollHeight > cur.clientHeight + 2
        ) {
          return cur;
        }
        cur = cur.parentElement;
      }
      return null;
    };

    const scrollRoot =
      showScrollCue && !useViewportScroll
        ? scrollBoxRef.current
        : findScrollParent(runwayEl);

    let rafId = 0;

    const updateScroll = () => {
      const rEl = runwayRef.current;
      if (!rEl) return;
      const rootRect = scrollRoot
        ? scrollRoot.getBoundingClientRect()
        : { top: 0, bottom: window.innerHeight };
      const viewHeight = Math.max(240, rootRect.bottom - rootRect.top);
      const runwayRect = rEl.getBoundingClientRect();
      const maxTravel = Math.max(1, rEl.offsetHeight - viewHeight);
      const raw = (rootRect.top - runwayRect.top) / maxTravel;
      setProgress(clamp01(raw));
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScroll);
    };

    updateScroll();
    const target: EventTarget = scrollRoot ?? window;
    target.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [showScrollCue, useViewportScroll, forceMobile, runwayVh]);

  const isMobile = forceMobile || stageWidth < 760;
  const p = reducedMotion ? 1 : progress;

  // Chapter 02 slanted white card choreography:
  //   - Enters tilted & rounded (0.10 -> 0.28) and locks edge-to-edge
  //   - Scrubs through measured list rows 01..05 (0.28 -> 0.74)
  //   - Peels upward tilted with rounded corners (0.74 -> 0.94) revealing Chapter 03 underneath
  const enterT = smoothstep((p - 0.1) / 0.18);
  const listT = clamp01((p - 0.28) / 0.46);
  const exitT = smoothstep((p - 0.74) / 0.2);

  const cardTranslateY = p < 0.74 ? (1 - enterT) * 106 : -exitT * 108;
  const cardRotate = p < 0.74 ? (1 - enterT) * -3.2 : -exitT * 2.8;
  const cardScale = p < 0.74 ? lerp(0.91, 1, enterT) : lerp(1, 0.91, exitT);
  const cardRadius = p < 0.74 ? lerp(28, 0, enterT) : lerp(0, 28, exitT);

  const showChapter3Base = p >= 0.52;
  const baseBackdropDim = p < 0.52 ? enterT * 0.12 : (1 - exitT) * 0.12;
  const baseBackdropScale = p < 0.52 ? lerp(1, 0.96, enterT) : lerp(0.96, 1, exitT);

  const secRemainder = Math.max(10, 48 - Math.round(clamp01(p / 0.28) * 18));
  const timerString = `47:58:${secRemainder.toString().padStart(2, "0")}`;

  const currentListScrollPx = listT * listMetrics.maxTravel;

  const handleActionClick = () => {
    setCtaClicked(true);
    window.setTimeout(() => setCtaClicked(false), 1200);
    onCtaClick?.();
  };

  const handleCardExplore = () => {
    if (onExploreClick) {
      onExploreClick();
      return;
    }
    const rEl = runwayRef.current;
    if (!rEl) return;
    const sParent = scrollBoxRef.current;
    if (sParent) {
      const targetTop = Math.round((sParent.scrollHeight - sParent.clientHeight) * 0.34);
      sParent.scrollTo({ top: targetTop, behavior: "smooth" });
    } else {
      const runwayTop = window.scrollY + rEl.getBoundingClientRect().top;
      const targetY = runwayTop + Math.max(240, (rEl.offsetHeight - window.innerHeight) * 0.34);
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  const actionCtaButton = (darkSurfaceCard: boolean) => (
    <button
      type="button"
      onClick={handleActionClick}
      className={`pointer-events-auto inline-flex items-center gap-2 rounded-full p-1 pr-1.5 backdrop-blur-md transition-all cursor-pointer active:scale-95 ${
        darkSurfaceCard
          ? "bg-white/95 border border-black/10 shadow-[0_10px_28px_rgba(0,0,0,0.09)] hover:border-black/25"
          : "bg-black/10 border border-white/25 shadow-[0_10px_28px_rgba(58,27,71,0.14)] hover:bg-black/15"
      }`}
    >
      <span
        style={{ color: darkSurfaceCard ? "#2E2522" : inkColor }}
        className="w-7 h-7 rounded-full flex items-center justify-center opacity-80"
      >
        <PulseTinyGlyph />
      </span>
      <span
        className={`rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold tracking-tight whitespace-nowrap transition-colors ${
          darkSurfaceCard
            ? "bg-[#19161D] text-white"
            : "bg-white text-[#3A1B47]"
        }`}
      >
        {ctaClicked ? "Sprint Ready" : ctaLabel}
      </span>
    </button>
  );

  // Chapter 01 Layer: Standalone Centered Editorial Card (no outer phone bezel) over oversized numerals
  const chapter1Layer = (
    <div
      style={{
        background: `linear-gradient(155deg, ${lavenderStartColor} 0%, ${lavenderEndColor} 100%)`,
        color: inkColor,
      }}
      className="relative w-full h-full flex flex-col justify-between overflow-hidden"
    >
      <div className="relative z-20 flex items-center justify-between px-5 sm:px-8 pt-4 sm:pt-6 text-[11px] font-medium opacity-85">
        <span>{chapter1Kicker}</span>
        <span>{chapter1Tag}</span>
      </div>

      <div className="relative z-20 text-center px-4 pt-1 sm:pt-2">
        <h2
          style={{ fontFamily: "'Fraunces', Georgia, serif" }}
          className={`${
            isMobile ? "text-[26px]" : "text-[34px] sm:text-[42px]"
          } font-normal uppercase tracking-[-0.025em] leading-[0.98]`}
        >
          <span className="block">{chapter1HeadlineTop}</span>
          <span className="block">{chapter1HeadlineBottom}</span>
        </h2>
      </div>

      {/* Larger Oversized Countdown Numerals Behind Standalone Card */}
      <div className="relative flex-1 flex items-center justify-center px-4 my-1">
        <div
          aria-hidden="true"
          style={{ fontFamily: "'Fraunces', Georgia, serif" }}
          className={`pointer-events-none select-none absolute inset-x-0 text-center font-normal tracking-[-0.04em] leading-none opacity-[0.16] tabular-nums ${
            isMobile ? "text-[90px]" : "text-[168px] lg:text-[216px]"
          }`}
        >
          {timerString}
        </div>

        <div
          aria-hidden="true"
          style={{ borderColor: inkColor }}
          className="pointer-events-none absolute inset-x-6 sm:inset-x-10 bottom-[16%] border-t opacity-20"
        />

        {/* Standalone UI Card (No Phone Bezel, No Avatar Clusters, No Clock Pill) */}
        <div
          className={`relative z-20 ${
            isMobile ? "w-[228px] p-3.5" : "w-[268px] p-4 sm:p-5"
          } rounded-2xl bg-white border border-black/[0.06] shadow-[0_24px_56px_-14px_rgba(58,27,71,0.28)] text-neutral-900 space-y-2.5`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <BrandEmblem logoUrl={logoUrl} brandName={brandMarkLabel} size="sm" tone="plum" />
              <span className="text-[11px] font-bold tracking-tight text-neutral-900 truncate">
                {brandMarkLabel}
              </span>
            </div>
            <span className="text-[10px] font-medium text-neutral-400 truncate">
              {cardAuthor}
            </span>
          </div>

          <p className={`${isMobile ? "text-[13px]" : "text-[14.5px]"} font-bold leading-[1.24] tracking-tight text-neutral-900`}>
            {cardTitle}
          </p>

          <p className={`${isMobile ? "text-[10.5px]" : "text-[11.5px]"} text-neutral-500 leading-[1.45]`}>
            {cardBody}
          </p>

          <div className="pt-1 border-t border-black/[0.06] flex items-center justify-between">
            <button
              type="button"
              onClick={handleCardExplore}
              className="text-[11px] font-semibold tracking-tight text-[#3A1B47] hover:underline underline-offset-2 cursor-pointer"
            >
              {cardLinkLabel}
            </button>
          </div>
        </div>
      </div>

      <div className={`relative z-20 px-5 sm:px-8 pb-4 sm:pb-5 ${isMobile ? "space-y-3" : "space-y-4"}`}>
        <div
          className={`grid ${
            isMobile ? "grid-cols-1 gap-1.5" : "grid-cols-[1fr_1.05fr_1fr] items-end gap-6"
          } text-[11px] sm:text-[11.5px] leading-[1.45]`}
        >
          <p className="font-semibold max-w-[270px]">{chapter1LeftCopy}</p>
          {!isMobile && <div />}
          <p className="opacity-85 max-w-[300px] justify-self-end">{chapter1RightCopy}</p>
        </div>
        <div className="flex justify-center sm:justify-start sm:pl-[20%]">
          {actionCtaButton(false)}
        </div>
      </div>
    </div>
  );

  // Chapter 03 Layer: Voice Reflection Deck
  const chapter3Layer = (
    <div
      style={{
        background: `linear-gradient(155deg, ${lavenderStartColor} 0%, ${lavenderEndColor} 100%)`,
        color: inkColor,
      }}
      className="relative w-full h-full flex flex-col justify-between overflow-hidden"
    >
      <div className="relative z-20 flex items-center justify-between px-5 sm:px-8 pt-4 sm:pt-6 text-[11px] font-medium opacity-85">
        <span>{chapter3Kicker}</span>
        <span>{chapter3Tag}</span>
      </div>

      <div className="relative flex-1 flex items-center justify-center px-4">
        <div
          className={`relative z-20 ${
            isMobile ? "w-[216px]" : "w-[244px]"
          } rounded-[26px] border border-white/15 bg-[#232226] text-white shadow-[0_24px_52px_-14px_rgba(40,18,52,0.42)] px-4 py-5 flex flex-col items-center text-center justify-between gap-4`}
        >
          <p
            style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            className="text-[13px] leading-[1.3] text-white/95 px-2"
          >
            {chapter3Prompt}
          </p>

          <div className="relative w-28 h-28 flex items-center justify-center">
            <svg viewBox="0 0 120 120" fill="none" className="w-full h-full" aria-hidden="true">
              <g stroke="#E3BC4B" strokeWidth="1.4" opacity="0.88">
                <path d="M60 60 C72 34, 90 36, 92 20" />
                <path d="M60 60 C86 48, 94 70, 106 64" />
                <path d="M60 60 C74 88, 56 98, 66 110" />
                <path d="M60 60 C38 82, 26 68, 14 78" />
                <path d="M60 60 C34 48, 40 28, 26 16" />
                <path d="M60 60 C56 32, 74 20, 62 10" />
                <ellipse cx="90" cy="24" rx="5" ry="2.6" transform="rotate(-35 90 24)" fill="#E3BC4B" fillOpacity="0.45" />
                <ellipse cx="101" cy="64" rx="5" ry="2.6" transform="rotate(15 101 64)" fill="#E3BC4B" fillOpacity="0.45" />
                <ellipse cx="64" cy="104" rx="4.5" ry="2.5" transform="rotate(75 64 104)" fill="#E3BC4B" fillOpacity="0.45" />
                <ellipse cx="20" cy="74" rx="5" ry="2.6" transform="rotate(-22 20 74)" fill="#E3BC4B" fillOpacity="0.45" />
                <ellipse cx="30" cy="22" rx="5" ry="2.6" transform="rotate(42 30 22)" fill="#E3BC4B" fillOpacity="0.45" />
              </g>
            </svg>
            <span className="absolute w-8 h-8 rounded-full bg-[#3A3B3D] border border-white/15 shadow-md flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-3.5 h-3.5">
                <rect x="9" y="3" width="6" height="11" rx="3" />
                <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
              </svg>
            </span>
          </div>

          <div className="w-full space-y-2">
            <p className="text-[10px] text-white/65">Pick reflection depth</p>
            <div className="inline-flex items-center rounded-full bg-white/10 p-0.5 text-[10px]">
              {(["Brief", "Focused", "Deep"] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setVoiceMode(level)}
                  className={`px-2.5 py-1 rounded-full transition-colors ${
                    voiceMode === level
                      ? "bg-white/25 text-white font-semibold"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className={`relative z-20 px-5 sm:px-8 pb-4 sm:pb-5 ${isMobile ? "space-y-3" : "space-y-4"}`}>
        <div
          className={`grid ${
            isMobile ? "grid-cols-1 gap-1.5" : "grid-cols-[1fr_0.9fr_1fr] items-end gap-6"
          } text-[11px] sm:text-[11.5px] leading-[1.45]`}
        >
          <p className="max-w-[270px] opacity-90">{chapter3LeftCopy}</p>
          {!isMobile && <div />}
          <p className="max-w-[280px] opacity-90 justify-self-end">{chapter3RightCopy}</p>
        </div>
        <div className="flex justify-center">
          {actionCtaButton(false)}
        </div>
      </div>
    </div>
  );

  const stickyHeightClass =
    showScrollCue && !useViewportScroll
      ? isMobile
        ? "h-[640px]"
        : "h-[590px] sm:h-[630px]"
      : "h-screen";

  const runwayStyle =
    useViewportScroll || !showScrollCue
      ? { height: `${runwayVh}vh` }
      : { height: `${Math.round((isMobile ? 640 : 620) * (runwayVh / 100))}px` };

  const stickySection = (
    <section
      ref={runwayRef}
      style={{
        ...runwayStyle,
        backgroundColor: lavenderStartColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={`relative w-full select-none ${className}`}
    >
      <style>{`
        @keyframes scr-cue-bob {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, 5px, 0); }
        }
      `}</style>

      <div
        ref={stageRef}
        className={`sticky top-0 w-full ${stickyHeightClass} overflow-hidden`}
      >
        {/* Pinned Lavender Layer (Chapter 01 -> silently flips to Chapter 03 when covered by Chapter 02) */}
        <div
          style={{
            transform: `scale(${baseBackdropScale.toFixed(4)})`,
            transformOrigin: "center center",
          }}
          className="relative z-10 w-full h-full will-change-transform"
        >
          {showChapter3Base ? chapter3Layer : chapter1Layer}
          <div
            aria-hidden="true"
            style={{ opacity: baseBackdropDim }}
            className="pointer-events-none absolute inset-0 bg-[#1B0D24] z-30"
          />

          <div
            aria-hidden="true"
            style={{ opacity: clamp01(1 - p / 0.08) }}
            className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 backdrop-blur-sm border border-black/[0.08] shadow-sm"
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#3A1B47] whitespace-nowrap">
              Scroll chapters
            </span>
          </div>
        </div>

        {/* Slanted White Editorial Card (Chapter 02) */}
        <div
          style={{
            backgroundColor: cardBgColor,
            transform: `translate3d(0, ${cardTranslateY.toFixed(3)}%, 0) rotate(${cardRotate.toFixed(3)}deg) scale(${cardScale.toFixed(4)})`,
            borderRadius: `${cardRadius.toFixed(1)}px`,
            boxShadow:
              cardRadius > 1
                ? "0 32px 72px -18px rgba(32, 16, 42, 0.34), 0 0 0 1px rgba(0,0,0,0.05)"
                : "none",
          }}
          className="absolute inset-0 z-20 overflow-hidden flex flex-col justify-between text-[#111111] will-change-transform"
        >
          {/* Fixed Chapter 02 Top Corners */}
          <div className="relative z-20 flex items-center justify-between px-5 sm:px-8 pt-4 sm:pt-6 text-[11px] font-medium text-neutral-700 bg-gradient-to-b from-[#F7F6F3] via-[#F7F6F3]/90 to-transparent pb-2">
            <span>{chapter2Kicker}</span>
            <span>{chapter2Tag}</span>
          </div>

          {/* Measured Scrolling Inner Story Viewport */}
          <div ref={listViewportRef} className="relative flex-1 overflow-hidden px-5 sm:px-8">
            <div
              ref={listContentRef}
              style={{
                transform: `translate3d(0, ${(-currentListScrollPx).toFixed(1)}px, 0)`,
              }}
              className="will-change-transform"
            >
              <div className="pt-2 pb-5">
                <h2
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                  className={`${
                    isMobile ? "text-[26px] leading-[1.03]" : "text-[40px] lg:text-[52px] leading-[0.98]"
                  } font-normal uppercase tracking-[-0.025em] text-[#111111]`}
                >
                  <span className="inline-flex flex-wrap items-center gap-2 sm:gap-3">
                    <span>{chapter2HeadlineTop}</span>
                    <BrandEmblem
                      logoUrl={logoUrl}
                      brandName={brandMarkLabel}
                      size="lg"
                      tone={listT > 0.18 ? "amber" : "plum"}
                    />
                  </span>
                  <span className="block">{chapter2HeadlineBottom}</span>
                </h2>
                <p className="mt-2.5 text-xs sm:text-[13px] text-neutral-500">
                  {chapter2Subtitle}
                </p>
              </div>

              <div className="border-t border-black/[0.08]">
                {stories.map((story, idx) => {
                  const bound = listMetrics.rowBounds[idx];
                  const vpH = Math.max(240, listMetrics.viewportHeight);
                  let enterClarity = 1;
                  if (bound && !reducedMotion) {
                    const rowTopInVp = bound.top - currentListScrollPx;
                    // Enter-only clarity zone: blurs softly while entering from bottom edge,
                    // stays completely sharp once inside reading range or scrolled upward past it.
                    const triggerStart = vpH * 0.98;
                    const triggerEnd = vpH * 0.56;
                    if (rowTopInVp > triggerEnd) {
                      enterClarity = clamp01((triggerStart - rowTopInVp) / Math.max(40, triggerStart - triggerEnd));
                    }
                  }
                  const blurPx = (1 - smoothstep(enterClarity)) * 5;
                  const rowOpacity = lerp(0.32, 1, smoothstep(enterClarity));

                  return (
                    <div
                      key={story.number}
                      ref={(el) => {
                        rowRefs.current[idx] = el;
                      }}
                      style={{
                        opacity: rowOpacity.toFixed(3),
                        filter: blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : "none",
                      }}
                      className={`py-4 sm:py-5 border-b border-black/[0.08] grid ${
                        isMobile
                          ? "grid-cols-1 gap-3"
                          : "grid-cols-[1.05fr_auto_1.05fr] items-center gap-6"
                      } will-change-[opacity,filter]`}
                    >
                      <div className="flex flex-col justify-between gap-2">
                        <div>
                          <p className="text-[11px] text-neutral-400 font-medium">{story.kicker}</p>
                          <p className="text-sm sm:text-[15.5px] font-semibold tracking-tight text-neutral-900">
                            {story.title}
                          </p>
                        </div>
                        <span className="text-[11px] font-mono tabular-nums text-neutral-400 pt-1">
                          {story.number}
                        </span>
                      </div>

                      <div
                        className={`${
                          isMobile ? "w-full h-36" : "w-[172px] h-[116px]"
                        } rounded-lg overflow-hidden bg-neutral-200 shadow-sm shrink-0`}
                      >
                        <img
                          src={story.image}
                          alt={story.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <p className="text-[11.5px] sm:text-xs text-neutral-500 leading-[1.48] max-w-[280px] justify-self-start sm:justify-self-end">
                        {story.note}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Clickable Bottom CTA Anchored on Chapter 02 */}
          <div className="relative z-20 flex justify-center pb-4 pt-2 bg-gradient-to-t from-[#F7F6F3] via-[#F7F6F3]/85 to-transparent">
            {actionCtaButton(true)}
          </div>
        </div>
      </div>
    </section>
  );

  if (!showScrollCue) {
    return stickySection;
  }

  const cueHeightClass = useViewportScroll ? "min-h-screen" : "h-full min-h-full";

  const scrollUpCue = (
    <div
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={`relative w-full ${cueHeightClass} bg-white flex flex-col items-center justify-center px-6 text-center select-none`}
    >
      <svg
        viewBox="0 0 24 38"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="mb-4 w-5 h-8 text-[#A1A1AA]"
        style={{
          animation: reducedMotion ? "none" : "scr-cue-bob 1.8s ease-in-out infinite",
        }}
      >
        <path d="M12 36V4" />
        <path d="M6 10l6-6 6 6" />
      </svg>
      <p className="text-sm sm:text-base font-medium text-[#71717A] tracking-tight">
        Scroll up
      </p>
    </div>
  );

  if (useViewportScroll) {
    return (
      <div className="relative w-full bg-white">
        {stickySection}
        {scrollUpCue}
      </div>
    );
  }

  return (
    <div
      ref={scrollBoxRef}
      className={`relative w-full ${
        isMobile ? "h-[640px]" : "h-[590px] sm:h-[630px]"
      } overflow-y-auto overscroll-contain rounded-2xl bg-white border border-black/10`}
    >
      {stickySection}
      {scrollUpCue}
    </div>
  );
};

export default SlantedChapterReveal;
