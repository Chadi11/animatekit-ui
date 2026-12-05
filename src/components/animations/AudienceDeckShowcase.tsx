import { useState, useRef, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import agenciesImg from "@/assets/images/agencies_campaign_studio_1796269193796.jpg";
import foundersImg from "@/assets/images/founders_saas_demo_1796269194045.jpg";
import creatorsImg from "@/assets/images/creators_ugc_studio_1796269195183.jpg";
import businessesImg from "@/assets/images/businesses_growth_team_1796269195107.jpg";
import freelancersImg from "@/assets/images/freelancers_video_edit_1796269195211.jpg";
import satAiStoryboardImg from "@/assets/images/sat_ai_storyboard_1796271662029.jpg";
import satUgcCreatorImg from "@/assets/images/sat_ugc_creator_clip_1796271662014.jpg";
import satSaasDemoImg from "@/assets/images/sat_saas_screen_demo_1796271662444.jpg";
import satCommercialAdImg from "@/assets/images/sat_commercial_ad_shoot_1796271662782.jpg";
import satColorTimelineImg from "@/assets/images/sat_color_timeline_edit_1796271664223.jpg";
import satLaunchTeaserImg from "@/assets/images/sat_launch_teaser_screen_1796271663458.jpg";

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

export const DEFAULT_AUDIENCE_DECK_ITEMS: AudienceDeckItem[] = [
  {
    id: "agencies",
    tabLabel: "Agencies",
    title: "Agencies",
    description:
      "Pitch decks that win retainers. Ad variations that scale campaigns. One AI studio handles both — screen captures, model-generated scenes, and client-ready edits at agency speed.",
    heroImage: agenciesImg,
    heroAlt: "Creative agency director reviewing multi-variant video storyboards on studio display",
    satellites: [
      {
        id: "ag-1",
        tag: "Launch Reels",
        image: satLaunchTeaserImg,
        alt: "Agency studio display playing bold product launch teaser reel",
      },
      {
        id: "ag-2",
        tag: "AI Storyboards",
        image: satAiStoryboardImg,
        alt: "AI video generation storyboard frames on studio monitor",
      },
      {
        id: "ag-3",
        tag: "Ad Shoots",
        image: satCommercialAdImg,
        alt: "Commercial cinema slider filming product campaign",
      },
      {
        id: "ag-4",
        tag: "Color & Cut",
        image: satColorTimelineImg,
        alt: "Multi-track video timeline and color grading workstation",
      },
    ],
  },
  {
    id: "founders",
    tabLabel: "Founders",
    title: "Founders",
    description:
      "Record a crisp product walkthrough once and let AI models tighten pacing, auto-zoom cursor flows, and cut launch teasers ready for Product Hunt, landing pages, and investor updates.",
    heroImage: foundersImg,
    heroAlt: "Startup founder recording a SaaS product launch demo at an oak desk",
    satellites: [
      {
        id: "fn-1",
        tag: "SaaS Demos",
        image: satSaasDemoImg,
        alt: "Laptop recording crisp SaaS analytics walkthrough",
      },
      {
        id: "fn-2",
        tag: "Launch Videos",
        image: satLaunchTeaserImg,
        alt: "Product launch teaser frames on studio monitor",
      },
      {
        id: "fn-3",
        tag: "Founder Clips",
        image: satUgcCreatorImg,
        alt: "Creator filming vertical launch story with studio key light",
      },
      {
        id: "fn-4",
        tag: "AI Scenes",
        image: satAiStoryboardImg,
        alt: "AI-generated visual storyboard for product launch",
      },
    ],
  },
  {
    id: "creators",
    tabLabel: "Creators",
    title: "Creators",
    description:
      "Turn raw camera clips into high-retention UGC hooks, vertical reels, and polished brand integrations—powered by AI scene cleanup, smart captions, and instant aspect reframing.",
    heroImage: creatorsImg,
    heroAlt: "Video creator filming a UGC product story with smartphone gimbal rig",
    satellites: [
      {
        id: "cr-1",
        tag: "UGC Hooks",
        image: satUgcCreatorImg,
        alt: "Creator recording energetic vertical UGC clip",
      },
      {
        id: "cr-2",
        tag: "Brand Ads",
        image: satCommercialAdImg,
        alt: "Tabletop brand commercial shoot with cinema rig",
      },
      {
        id: "cr-3",
        tag: "Auto Captions",
        image: satColorTimelineImg,
        alt: "Editing monitor with automated captions and audio tracks",
      },
      {
        id: "cr-4",
        tag: "Screen Takes",
        image: satSaasDemoImg,
        alt: "Screen recording setup on silver laptop",
      },
    ],
  },
  {
    id: "businesses",
    tabLabel: "Businesses",
    title: "Businesses",
    description:
      "Keep every product release, paid ad set, and onboarding guide consistent without a studio bottleneck. Generate fresh product spots, localized voiceovers, and performance cuts in minutes.",
    heroImage: businessesImg,
    heroAlt: "Marketing lead reviewing product launch videos and social ad cuts on screen",
    satellites: [
      {
        id: "bz-1",
        tag: "Product Ads",
        image: satCommercialAdImg,
        alt: "Studio tabletop commercial shoot for lifestyle brand",
      },
      {
        id: "bz-2",
        tag: "Onboarding",
        image: satSaasDemoImg,
        alt: "Product onboarding screen capture on laptop",
      },
      {
        id: "bz-3",
        tag: "Campaign Reels",
        image: satLaunchTeaserImg,
        alt: "Bold campaign teaser playback in creative studio",
      },
      {
        id: "bz-4",
        tag: "Agency Sync",
        image: agenciesImg,
        alt: "Brand team reviewing campaign storyboards",
        objectPosition: "30% center",
      },
    ],
  },
  {
    id: "freelancers",
    tabLabel: "Freelancers",
    title: "Freelancers",
    description:
      "Deliver double the client edits with half the timeline busywork. Use AI models for rough cuts, noise cleanup, screen-demo polish, and instant client review exports.",
    heroImage: freelancersImg,
    heroAlt: "Independent video editor working with headphones at a sunlit editing desk",
    satellites: [
      {
        id: "fl-1",
        tag: "Timeline Polish",
        image: satColorTimelineImg,
        alt: "Color grading and timeline dial workstation",
      },
      {
        id: "fl-2",
        tag: "Client Demos",
        image: satSaasDemoImg,
        alt: "Client SaaS demo recording session",
      },
      {
        id: "fl-3",
        tag: "UGC Retainers",
        image: satUgcCreatorImg,
        alt: "Vertical UGC creator shoot in sunlit loft",
      },
      {
        id: "fl-4",
        tag: "AI Concepts",
        image: satAiStoryboardImg,
        alt: "AI-assisted video storyboard concepts",
      },
    ],
  },
];

type TransitionPhase = "idle" | "exiting" | "wrapping" | "settling";
type PortalDirection = "down" | "up";

/**
 * Per-audience spatial variations within the 4 corner areas so newly appearing
 * satellite cards always land in distinct spots rather than overlapping exact
 * coordinates from the previous audience.
 */
const QUADRANT_POSITIONS_BY_AUDIENCE: Array<
  Array<{ style: React.CSSProperties; sizeClass: string }>
> = [
  // 0: Agencies
  [
    { style: { top: "24px", left: "36px" }, sizeClass: "w-[152px] h-[168px] xl:w-[168px] xl:h-[186px]" },
    { style: { top: "68px", right: "42px" }, sizeClass: "w-[168px] h-[184px] xl:w-[190px] xl:h-[208px]" },
    { style: { bottom: "40px", left: "54px" }, sizeClass: "w-[166px] h-[182px] xl:w-[186px] xl:h-[202px]" },
    { style: { bottom: "26px", right: "48px" }, sizeClass: "w-[152px] h-[168px] xl:w-[168px] xl:h-[184px]" },
  ],
  // 1: Founders (shifted inward/vertical within each corner area)
  [
    { style: { top: "56px", left: "68px" }, sizeClass: "w-[162px] h-[178px] xl:w-[178px] xl:h-[196px]" },
    { style: { top: "28px", right: "64px" }, sizeClass: "w-[156px] h-[172px] xl:w-[174px] xl:h-[192px]" },
    { style: { bottom: "72px", left: "26px" }, sizeClass: "w-[156px] h-[172px] xl:w-[174px] xl:h-[190px]" },
    { style: { bottom: "48px", right: "76px" }, sizeClass: "w-[166px] h-[182px] xl:w-[184px] xl:h-[202px]" },
  ],
  // 2: Creators
  [
    { style: { top: "18px", left: "78px" }, sizeClass: "w-[154px] h-[170px] xl:w-[172px] xl:h-[188px]" },
    { style: { top: "92px", right: "24px" }, sizeClass: "w-[168px] h-[186px] xl:w-[188px] xl:h-[206px]" },
    { style: { bottom: "22px", left: "74px" }, sizeClass: "w-[164px] h-[180px] xl:w-[182px] xl:h-[200px]" },
    { style: { bottom: "66px", right: "32px" }, sizeClass: "w-[156px] h-[172px] xl:w-[172px] xl:h-[188px]" },
  ],
  // 3: Businesses
  [
    { style: { top: "76px", left: "24px" }, sizeClass: "w-[164px] h-[180px] xl:w-[182px] xl:h-[198px]" },
    { style: { top: "44px", right: "84px" }, sizeClass: "w-[156px] h-[172px] xl:w-[172px] xl:h-[190px]" },
    { style: { bottom: "58px", left: "44px" }, sizeClass: "w-[158px] h-[174px] xl:w-[176px] xl:h-[194px]" },
    { style: { bottom: "18px", right: "68px" }, sizeClass: "w-[166px] h-[182px] xl:w-[186px] xl:h-[204px]" },
  ],
  // 4: Freelancers
  [
    { style: { top: "34px", left: "48px" }, sizeClass: "w-[158px] h-[174px] xl:w-[176px] xl:h-[194px]" },
    { style: { top: "78px", right: "54px" }, sizeClass: "w-[162px] h-[178px] xl:w-[182px] xl:h-[200px]" },
    { style: { bottom: "30px", left: "32px" }, sizeClass: "w-[168px] h-[184px] xl:w-[186px] xl:h-[204px]" },
    { style: { bottom: "56px", right: "52px" }, sizeClass: "w-[154px] h-[170px] xl:w-[170px] xl:h-[186px]" },
  ],
];

const AudienceDeckShowcase = ({
  items = DEFAULT_AUDIENCE_DECK_ITEMS,
  notchLabel = "UI.XYZ",
  accentColor = "#F44B23",
  tagColor = "#F4F27E",
  showDotGrid = true,
  transitionMs = 1050,
  autoPlay = false,
  autoPlayMs = 5500,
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
  const [reducedMotion, setReducedMotion] = useState(false);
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
    if (forceMobile) {
      setIsWideLayout(false);
      return;
    }
    const el = sectionRef.current;
    if (!el) return;
    const updateWidth = () => {
      setIsWideLayout(el.clientWidth >= 820);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, [forceMobile]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const clearScheduled = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    rafsRef.current.forEach((id) => window.cancelAnimationFrame(id));
    timersRef.current = [];
    rafsRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearScheduled();
  }, [clearScheduled]);

  const count = items.length;

  // Keep active mobile tab scrolled cleanly into view inside the single-line swipe bar
  useEffect(() => {
    if (!isWideLayout) {
      const btn = tabButtonRefs.current[activeIndex];
      btn?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [activeIndex, isWideLayout]);

  const runNextQueuedStep = useCallback(() => {
    const nextStep = stepQueueRef.current.shift();
    if (!nextStep) {
      isAnimatingRef.current = false;
      setMovingCardIndex(null);
      setPhase("idle");
      // Swap incoming satellite dataset while still hidden (scale 0.76, opacity 0),
      // then trigger smooth fade + grow entrance on the next animation frames.
      const revealTimer = window.setTimeout(() => {
        setSatelliteDeckIndex(activeIndexRef.current);
        const rafA = window.requestAnimationFrame(() => {
          const rafB = window.requestAnimationFrame(() => {
            setSatellitesVisible(true);
          });
          rafsRef.current.push(rafB);
        });
        rafsRef.current.push(rafA);
      }, 120);
      timersRef.current.push(revealTimer);
      return;
    }

    const current = activeIndexRef.current;
    const { target, dir } = nextStep;
    const hasMoreAfterThis = stepQueueRef.current.length > 0;

    // Multi-step cascades move steadily card-by-card so every card visibly steps in order
    const baseMs = transitionMsRef.current;
    const effectiveMs = hasMoreAfterThis ? Math.max(460, Math.round(baseMs * 0.62)) : baseMs;
    const exitMs = Math.max(180, Math.round(effectiveMs * 0.44));
    const settleMs = Math.max(240, Math.round(effectiveMs * 0.56));

    // In "down" (next): current front card drops down through bottom edge & wraps to back via top edge.
    // In "up" (back): target card (at the back of stack) lifts up through top edge & wraps to front via bottom edge.
    const wrappingCard = dir === "down" ? current : target;

    setDirection(dir);
    setMovingCardIndex(wrappingCard);
    setPhase("exiting");

    const exitTimer = window.setTimeout(() => {
      activeIndexRef.current = target;
      setActiveIndex(target);
      setPhase("wrapping");

      const raf1 = window.requestAnimationFrame(() => {
        const raf2 = window.requestAnimationFrame(() => {
          setPhase("settling");

          const settleTimer = window.setTimeout(() => {
            runNextQueuedStep();
          }, settleMs);
          timersRef.current.push(settleTimer);
        });
        rafsRef.current.push(raf2);
      });
      rafsRef.current.push(raf1);
    }, exitMs);

    timersRef.current.push(exitTimer);
  }, []);

  const navigateToTarget = useCallback(
    (targetIndex: number, forcedDirection?: PortalDirection) => {
      if (count <= 1) return;
      const normalizedTarget = ((targetIndex % count) + count) % count;
      const current = activeIndexRef.current;
      if (normalizedTarget === current && !isAnimatingRef.current) return;

      if (reducedMotion) {
        clearScheduled();
        stepQueueRef.current = [];
        isAnimatingRef.current = false;
        setActiveIndex(normalizedTarget);
        setSatelliteDeckIndex(normalizedTarget);
        setSatellitesVisible(true);
        setMovingCardIndex(null);
        setPhase("idle");
        return;
      }

      // Build sequential 1-card-at-a-time queue from current to target
      const dir: PortalDirection =
        forcedDirection ?? (normalizedTarget > current ? "down" : "up");

      const queue: Array<{ target: number; dir: PortalDirection }> = [];
      let cursor = current;
      if (dir === "down") {
        const steps = (normalizedTarget - current + count) % count || count;
        for (let s = 0; s < steps; s++) {
          cursor = (cursor + 1) % count;
          queue.push({ target: cursor, dir: "down" });
        }
      } else {
        const steps = (current - normalizedTarget + count) % count || count;
        for (let s = 0; s < steps; s++) {
          cursor = (cursor - 1 + count) % count;
          queue.push({ target: cursor, dir: "up" });
        }
      }

      if (isAnimatingRef.current) {
        // Replace upcoming queue smoothly after current card finishes its step
        stepQueueRef.current = queue;
        return;
      }

      isAnimatingRef.current = true;
      setSatellitesVisible(false);
      stepQueueRef.current = queue;

      // Let the 4 outgoing satellite cards smoothly shrink & fade before the deck steps
      const startTimer = window.setTimeout(() => {
        runNextQueuedStep();
      }, 220);
      timersRef.current.push(startTimer);
    },
    [clearScheduled, count, reducedMotion, runNextQueuedStep]
  );

  const handleFrontCardClick = useCallback(() => {
    navigateToTarget((activeIndexRef.current + 1) % count, "down");
  }, [count, navigateToTarget]);

  const handleTabClick = useCallback(
    (idx: number) => {
      if (idx === activeIndexRef.current && !isAnimatingRef.current) return;
      const dir: PortalDirection = idx > activeIndexRef.current ? "down" : "up";
      navigateToTarget(idx, dir);
    },
    [navigateToTarget]
  );

  const handleSatelliteClick = useCallback(
    (quadrantIdx: number, e: React.MouseEvent) => {
      e.stopPropagation();
      if (reducedMotion) return;
      setSpinAngles((prev) => {
        const next: [number, number, number, number] = [...prev] as [number, number, number, number];
        next[quadrantIdx] += 360;
        return next;
      });
    },
    [reducedMotion]
  );

  useEffect(() => {
    if (!autoPlay) return;
    const interval = window.setInterval(() => {
      if (!isAnimatingRef.current) {
        navigateToTarget((activeIndexRef.current + 1) % count, "down");
      }
    }, autoPlayMs);
    return () => window.clearInterval(interval);
  }, [autoPlay, autoPlayMs, count, navigateToTarget]);

  const isMultiStep = stepQueueRef.current.length > 0;
  const effectiveStepMs = isMultiStep ? Math.max(460, Math.round(transitionMs * 0.62)) : transitionMs;
  const exitDuration = Math.max(180, Math.round(effectiveStepMs * 0.44));
  const settleDuration = Math.max(240, Math.round(effectiveStepMs * 0.56));

  const activeSatellites = items[satelliteDeckIndex]?.satellites ?? items[0].satellites;
  const activeQuadrantLayout =
    QUADRANT_POSITIONS_BY_AUDIENCE[satelliteDeckIndex % QUADRANT_POSITIONS_BY_AUDIENCE.length];

  return (
    <section
      ref={sectionRef}
      className={cn("relative w-full overflow-hidden select-none rounded-2xl", className)}
      style={{
        backgroundColor: "#EBEBEB",
        backgroundImage: showDotGrid
          ? "radial-gradient(circle, rgba(20, 20, 22, 0.16) 1px, transparent 1px)"
          : "none",
        backgroundSize: "18px 18px",
        fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
      aria-label="Audience workflow showcase"
    >
      <div
        className={`relative w-full mx-auto max-w-[1280px] px-4 sm:px-8 flex flex-col items-center justify-between ${
          isWideLayout ? "py-14 min-h-[730px]" : "pt-24 pb-8 min-h-[640px]"
        }`}
      >
        {/* ── Center 5-Card Stack + Desktop Satellite Cards ── */}
        <div className="relative w-full flex-1 flex flex-col items-center justify-center">
          {/* Desktop Asymmetric Satellite Ring (hidden on mobile < 820px) */}
          {isWideLayout && (
            <div className="absolute inset-0 pointer-events-none">
              {activeSatellites.map((sat, qIdx) => {
                const pos = activeQuadrantLayout[qIdx];
                const spinDeg = spinAngles[qIdx];
                return (
                  <div
                    key={qIdx}
                    className={`absolute ${pos.sizeClass} pointer-events-auto`}
                    style={{
                      ...pos.style,
                      perspective: "950px",
                      opacity: satellitesVisible ? 1 : 0,
                      transform: satellitesVisible
                        ? "translate3d(0, 0, 0) scale(1)"
                        : "translate3d(0, 16px, 0) scale(0.76)",
                      transition: reducedMotion
                        ? "none"
                        : satellitesVisible
                        ? `opacity 540ms cubic-bezier(0.22, 1, 0.36, 1) ${qIdx * 70}ms, transform 580ms cubic-bezier(0.22, 1, 0.36, 1) ${qIdx * 70}ms`
                        : "opacity 320ms cubic-bezier(0.4, 0, 0.8, 1), transform 340ms cubic-bezier(0.4, 0, 0.8, 1)",
                    }}
                  >
                    <button
                      type="button"
                      onClick={(e) => handleSatelliteClick(qIdx, e)}
                      aria-label={`${sat.tag} preview — click to rotate 360 degrees`}
                      className="group relative w-full h-full bg-white rounded-[14px] p-1.5 border border-black/[0.08] shadow-[0_10px_28px_rgba(0,0,0,0.08)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F44B23] text-left"
                      style={{
                        transform: `rotateY(${spinDeg}deg)`,
                        transformStyle: "preserve-3d",
                        transition: reducedMotion
                          ? "none"
                          : "transform 720ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease",
                      }}
                    >
                      <div className="relative w-full h-full rounded-[10px] overflow-hidden border border-black/[0.05] bg-neutral-200">
                        <img
                          src={sat.image}
                          alt={sat.alt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          style={{ objectPosition: sat.objectPosition ?? "center center" }}
                        />
                      </div>
                      <span
                        className="absolute top-3 -right-1.5 z-10 px-2.5 py-1 rounded-[5px] text-[11px] font-medium text-[#18181B] shadow-[0_2px_8px_rgba(0,0,0,0.12)] whitespace-nowrap"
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

          {/* Center 5-Card Notched Vertical Stack */}
          <div className="relative z-10 w-full max-w-[348px] sm:max-w-[388px] mt-16 mb-7">
            <div className="relative w-full h-[465px] sm:h-[490px]">
              {items.map((item, idx) => {
                const slot = (idx - activeIndex + count) % count;
                const isFront = slot === 0;
                const isMoving = movingCardIndex === idx;

                // Clear 22px step + 10px top frame so white lip & top visual sliver of all 5 cards show
                let translateY = -slot * 22;
                let scale = 1 - slot * 0.042;
                let opacity = 1;
                let zIndex = (count - slot) * 10;
                let transitionStyle = reducedMotion
                  ? "none"
                  : `transform ${settleDuration}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${settleDuration}ms ease`;

                if (!reducedMotion && phase !== "idle") {
                  if (phase === "exiting") {
                    transitionStyle = `transform ${exitDuration}ms cubic-bezier(0.45, 0, 0.85, 0.35), opacity ${exitDuration}ms ease`;
                    if (isMoving) {
                      if (direction === "down") {
                        // Outgoing front card glides smoothly down beneath the bottom edge
                        translateY = 660;
                        scale = 0.98;
                        opacity = 0.92;
                        zIndex = 60;
                      } else {
                        // Target card at back of stack lifts out through the top edge
                        translateY = -620;
                        scale = 0.86;
                        opacity = 0;
                        zIndex = 8;
                      }
                    } else if (direction === "down") {
                      // Remaining 4 cards step smoothly forward 1 slot
                      const nextSlot = Math.max(0, slot - 1);
                      translateY = -nextSlot * 22;
                      scale = 1 - nextSlot * 0.042;
                    } else {
                      // Front cards ease smoothly backward 1 slot to make room
                      const nextSlot = Math.min(count - 1, slot + 1);
                      translateY = -nextSlot * 22;
                      scale = 1 - nextSlot * 0.042;
                    }
                  } else if (phase === "wrapping") {
                    transitionStyle = "none";
                    if (isMoving) {
                      if (direction === "down") {
                        // Enter from top edge down into back slot
                        translateY = -620;
                        scale = 1 - slot * 0.042;
                        opacity = 0;
                        zIndex = (count - slot) * 10;
                      } else {
                        // Enter from bottom edge up into front slot
                        translateY = 660;
                        scale = 1 - slot * 0.042;
                        opacity = 1;
                        zIndex = (count - slot) * 10;
                      }
                    }
                  } else if (phase === "settling") {
                    transitionStyle = `transform ${settleDuration}ms cubic-bezier(0.16, 1, 0.3, 1), opacity ${Math.round(
                      settleDuration * 0.72
                    )}ms ease`;
                  }
                }

                return (
                  <div
                    key={item.id}
                    onClick={isFront ? handleFrontCardClick : undefined}
                    role={isFront ? "button" : undefined}
                    tabIndex={isFront ? 0 : -1}
                    aria-label={isFront ? `${item.title} — click to advance to next card` : undefined}
                    onKeyDown={
                      isFront
                        ? (e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleFrontCardClick();
                            }
                          }
                        : undefined
                    }
                    className={`absolute inset-0 bg-white rounded-[18px] pt-2.5 px-3 pb-3.5 sm:pt-2.5 sm:px-3.5 sm:pb-4 border border-black/[0.08] flex flex-col justify-between ${
                      isFront
                        ? "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F44B23]"
                        : "pointer-events-none"
                    }`}
                    style={{
                      transform: `translate3d(0, ${translateY}px, 0) scale(${scale})`,
                      transformOrigin: "top center",
                      zIndex,
                      opacity,
                      transition: transitionStyle,
                      willChange: "transform, opacity",
                      boxShadow: isFront
                        ? "0 20px 50px rgba(0, 0, 0, 0.1), 0 4px 14px rgba(0, 0, 0, 0.05)"
                        : "0 -2px 10px rgba(0, 0, 0, 0.04), 0 6px 20px rgba(0, 0, 0, 0.05)",
                    }}
                  >
                    {/* Media Viewport with middle-left inward concave cutout */}
                    <div className="relative w-full h-[296px] sm:h-[318px] rounded-[12px] overflow-hidden bg-neutral-200 shrink-0">
                      <img
                        src={item.heroImage}
                        alt={item.heroAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />

                      {/* Seamless middle-left concave notch + vertical UI.XYZ wordmark */}
                      <div
                        className="pointer-events-none absolute top-1/2 -translate-y-1/2 left-0 w-[30px] h-[138px] flex items-center justify-center"
                        aria-hidden="true"
                      >
                        <svg
                          viewBox="0 0 32 140"
                          className="absolute inset-0 w-full h-full"
                          preserveAspectRatio="none"
                        >
                          <path
                            d="M 0,0 C 0,24 27,34 27,70 C 27,106 0,116 0,140 Z"
                            fill="#FFFFFF"
                          />
                        </svg>
                        <span className="relative z-10 -rotate-90 whitespace-nowrap text-[9.5px] font-semibold tracking-[0.2em] uppercase text-neutral-800 -translate-x-1">
                          {notchLabel}
                        </span>
                      </div>
                    </div>

                    {/* Editorial Serif Headline + Body Copy */}
                    <div className="pt-4 pb-0.5 px-1 flex-1 flex flex-col justify-center">
                      <h3
                        className="text-[30px] sm:text-[34px] leading-[1.08] font-normal tracking-[-0.02em] text-[#141416] mb-2"
                        style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                      >
                        {item.title}
                      </h3>
                      <p className="text-[12.5px] sm:text-[13px] leading-[1.48] text-[#4A4A52] line-clamp-3">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Bottom Floating 5-Tab Navigation Bar (single-line swipeable on mobile) ── */}
        <nav
          aria-label="Audience workflows"
          className={`relative z-20 bg-white rounded-[16px] p-1.5 border border-black/[0.06] shadow-[0_10px_30px_rgba(0,0,0,0.08)] flex items-center gap-1 max-w-full ${
            isWideLayout
              ? "flex-nowrap justify-center"
              : "flex-nowrap justify-start overflow-x-auto no-scrollbar touch-pan-x"
          }`}
        >
          {items.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabButtonRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => handleTabClick(idx)}
                aria-current={isActive ? "page" : undefined}
                className="px-4 py-2 rounded-[10px] text-[12.5px] sm:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F44B23]"
                style={{
                  backgroundColor: isActive ? accentColor : "transparent",
                  color: isActive ? "#FFFFFF" : "#18181B",
                }}
              >
                {item.tabLabel}
              </button>
            );
          })}
        </nav>
      </div>
    </section>
  );
};

export default AudienceDeckShowcase;
