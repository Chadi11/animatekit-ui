import { useState, useEffect, useRef, useCallback } from "react";
import agenciesImg from "@/assets/images/agencies_campaign_studio_1796269193796.jpg";
import photographersImg from "@/assets/images/minimal_lookbook_one_1796492047544.jpg";
import foundersImg from "@/assets/images/founders_saas_demo_1796269194045.jpg";
import fashionImg from "@/assets/images/minimal_lookbook_two_1796492046059.jpg";
import freelancersImg from "@/assets/images/freelancers_video_edit_1796269195211.jpg";
import designersImg from "@/assets/images/sat_saas_screen_demo_1796271662444.jpg";
import educatorsImg from "@/assets/images/businesses_growth_team_1796269195107.jpg";
import developersImg from "@/assets/images/nav_ai_engine_director_1796344897092.jpg";
import youImg from "@/assets/images/creators_ugc_studio_1796269195183.jpg";

export interface ToolkitRoleItem {
  label: string;
  image: string;
}

export interface LiquidToolkitScrollerProps {
  prefixLabel?: string;
  roles?: ToolkitRoleItem[];
  bgColor?: string;
  activeTextColor?: string;
  inactiveTextColor?: string;
  elasticity?: number;
  runwayVh?: number;
  showScrollLeadIn?: boolean;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  className?: string;
}

export const DEFAULT_LIQUID_TOOLKIT_ROLES: ToolkitRoleItem[] = [
  { label: "Agencies", image: agenciesImg },
  { label: "Photographers", image: photographersImg },
  { label: "Founders", image: foundersImg },
  { label: "Fashion Designers", image: fashionImg },
  { label: "Freelancers", image: freelancersImg },
  { label: "UI/UX Designers", image: designersImg },
  { label: "Educators", image: educatorsImg },
  { label: "Creative Developers", image: developersImg },
  { label: "You!", image: youImg },
];

export const LiquidToolkitScroller = ({
  prefixLabel = "The creative toolkit for:",
  roles = DEFAULT_LIQUID_TOOLKIT_ROLES,
  bgColor = "#151516",
  activeTextColor = "#FFFFFF",
  inactiveTextColor = "#424247",
  elasticity = 1.18,
  runwayVh = 420,
  showScrollLeadIn = true,
  useViewportScroll = false,
  forceMobile = false,
  className = "",
}: LiquidToolkitScrollerProps) => {
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const scrollRootRef = useRef<HTMLElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [stageWidth, setStageWidth] = useState(1080);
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
      showScrollLeadIn && !useViewportScroll
        ? scrollBoxRef.current
        : findScrollParent(runwayEl);

    scrollRootRef.current = scrollRoot;
    let rafId = 0;

    const updateScroll = () => {
      const rEl = runwayRef.current;
      if (!rEl || roles.length === 0) return;

      const rootRect = scrollRoot
        ? scrollRoot.getBoundingClientRect()
        : { top: 0, bottom: window.innerHeight };
      const viewHeight = Math.max(240, rootRect.bottom - rootRect.top);
      const runwayRect = rEl.getBoundingClientRect();
      const maxTravel = Math.max(1, rEl.offsetHeight - viewHeight);

      const raw = (rootRect.top - runwayRect.top) / maxTravel;
      const clamped = Math.max(0, Math.min(1, raw));
      const idx = Math.min(
        roles.length - 1,
        Math.floor(clamped * roles.length * 0.999)
      );
      setActiveIndex(idx);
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
  }, [roles.length, showScrollLeadIn, useViewportScroll, forceMobile, runwayVh]);

  const jumpToRole = useCallback(
    (idx: number) => {
      const rEl = runwayRef.current;
      const scrollRoot = scrollRootRef.current;
      if (!rEl || roles.length <= 1) {
        setActiveIndex(idx);
        return;
      }
      const rootRect = scrollRoot
        ? scrollRoot.getBoundingClientRect()
        : { top: 0, bottom: window.innerHeight };
      const viewHeight = Math.max(240, rootRect.bottom - rootRect.top);
      const maxTravel = Math.max(1, rEl.offsetHeight - viewHeight);
      const targetProgress = (idx + 0.35) / roles.length;
      const deltaY = rEl.getBoundingClientRect().top - rootRect.top + maxTravel * targetProgress;

      if (scrollRoot) {
        scrollRoot.scrollBy({ top: deltaY, behavior: reducedMotion ? "auto" : "smooth" });
      } else {
        window.scrollBy({ top: deltaY, behavior: reducedMotion ? "auto" : "smooth" });
      }
      setActiveIndex(idx);
    },
    [roles.length, reducedMotion]
  );

  const isMobile = forceMobile || stageWidth < 760;
  const stickyHeightClass =
    showScrollLeadIn && !useViewportScroll
      ? "h-[560px] sm:h-[620px]"
      : "h-screen";

  const runwayHeightPx = Math.round(
    (useViewportScroll || !showScrollLeadIn ? 900 : 620) * (runwayVh / 100)
  );

  const rowSpacing = isMobile ? 40 : 56;
  const activeRole = roles[activeIndex] ?? roles[0];

  const syPeak = (1 + 0.16 * elasticity).toFixed(3);
  const sxPinch = Math.max(0.82, 1 - 0.11 * elasticity).toFixed(3);
  const sySquash = Math.max(0.84, 1 - 0.09 * elasticity).toFixed(3);
  const sxSquash = (1 + 0.08 * elasticity).toFixed(3);

  const stickySection = (
    <section
      ref={runwayRef}
      style={{
        height: `${runwayHeightPx}px`,
        backgroundColor: bgColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={`relative w-full select-none ${className}`}
    >
      <style>{`
        @keyframes chadi-lts-liquid-pop {
          0% {
            transform: translate3d(0, 14px, 0) scaleY(var(--lts-sy, 1.2)) scaleX(var(--lts-sx, 0.88));
          }
          52% {
            transform: translate3d(0, -3px, 0) scaleY(var(--lts-sy-sq, 0.89)) scaleX(var(--lts-sx-sq, 1.09));
          }
          80% {
            transform: translate3d(0, 1px, 0) scaleY(1.03) scaleX(0.98);
          }
          100% {
            transform: translate3d(0, 0, 0) scaleY(1) scaleX(1);
          }
        }
        @keyframes chadi-lts-photo-pop {
          0% {
            opacity: 0;
            transform: translate3d(0, 28px, 0) scale(0.76) scaleY(var(--lts-sy, 1.18)) rotate(-3.5deg);
          }
          55% {
            opacity: 1;
            transform: translate3d(0, -6px, 0) scale(1.05) scaleY(var(--lts-sy-sq, 0.92)) rotate(1.5deg);
          }
          80% {
            opacity: 1;
            transform: translate3d(0, 2px, 0) scale(0.99) scaleY(1.02) rotate(-0.5deg);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1) scaleY(1) rotate(0deg);
          }
        }
        @keyframes chadi-lts-cue-bob {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, 6px, 0); }
        }
      `}</style>

      {/* Sticky Centered Stage */}
      <div
        ref={stageRef}
        style={
          {
            "--lts-sy": syPeak,
            "--lts-sx": sxPinch,
            "--lts-sy-sq": sySquash,
            "--lts-sx-sq": sxSquash,
          } as React.CSSProperties
        }
        className={`sticky top-0 w-full ${stickyHeightClass} overflow-hidden flex items-center justify-center px-5 sm:px-10 lg:px-16`}
      >
        <div
          className={`w-full max-w-[1220px] mx-auto ${
            isMobile
              ? "flex flex-col items-center justify-center gap-4"
              : "grid grid-cols-[1.28fr_0.72fr] items-center gap-8"
          }`}
        >
          {/* Left Zone: Center-Aligned Prefix Label + Curved Vertical Role List */}
          <div
            className={`relative flex ${
              isMobile
                ? "flex-col items-center justify-center w-full"
                : "items-center justify-start gap-6 lg:gap-10"
            }`}
          >
            <span
              className={`${
                isMobile ? "mb-2 text-[12px]" : "text-[13px] lg:text-[14px]"
              } font-medium text-white/90 whitespace-nowrap shrink-0 tracking-[-0.01em]`}
            >
              {prefixLabel}
            </span>

            {/* Curved / Stepped Vertical Stack Centered Around Active Row */}
            <div
              className="relative flex items-center justify-start"
              style={{
                height: isMobile ? "226px" : "390px",
                width: isMobile ? "100%" : "480px",
              }}
            >
              {roles.map((role, idx) => {
                const dist = idx - activeIndex;
                const absDist = Math.abs(dist);
                const isActive = dist === 0;
                const yPx = dist * rowSpacing;
                const xArcPx = isMobile
                  ? -Math.round(Math.pow(absDist, 1.35) * 6)
                  : Math.round(14 - Math.pow(absDist, 1.45) * 16);

                const fadeOpacity =
                  absDist === 0
                    ? 1
                    : absDist === 1
                      ? 0.42
                      : absDist === 2
                        ? 0.28
                        : absDist === 3
                          ? 0.16
                          : absDist === 4
                            ? 0.08
                            : 0;

                return (
                  <button
                    key={`${role.label}-${idx}`}
                    type="button"
                    onClick={() => jumpToRole(idx)}
                    style={{
                      top: "50%",
                      left: isMobile ? "50%" : "0px",
                      opacity: fadeOpacity,
                      color: isActive ? activeTextColor : inactiveTextColor,
                      transform: isMobile
                        ? `translate3d(calc(-50% + ${xArcPx}px), calc(-50% + ${yPx}px), 0)`
                        : `translate3d(${xArcPx}px, calc(-50% + ${yPx}px), 0)`,
                      transition: reducedMotion
                        ? "opacity 160ms ease"
                        : "transform 520ms cubic-bezier(0.32, 1.28, 0.56, 1), opacity 320ms ease, color 260ms ease",
                      pointerEvents: absDist > 4 ? "none" : "auto",
                    }}
                    className={`absolute whitespace-nowrap text-left font-medium tracking-[-0.03em] leading-[1.06] cursor-pointer focus-visible:outline-none focus-visible:underline ${
                      isMobile ? "text-[25px]" : "text-[34px] lg:text-[42px]"
                    }`}
                  >
                    <span
                      key={isActive ? `pop-${activeIndex}` : `idle-${idx}`}
                      style={{
                        display: "inline-block",
                        transformOrigin: "15% 65%",
                        animation:
                          isActive && !reducedMotion
                            ? "chadi-lts-liquid-pop 520ms cubic-bezier(0.22, 1, 0.36, 1) both"
                            : "none",
                      }}
                    >
                      {role.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Zone: Curated Studio Photo Card with Elastic Liquid Pop */}
          <div
            className={`relative flex items-center justify-center ${
              isMobile ? "order-first min-h-[176px]" : "min-h-[300px]"
            }`}
          >
            {activeRole && (
              <div
                key={`photo-${activeIndex}-${activeRole.label}`}
                style={{
                  transformOrigin: "50% 62%",
                  animation: reducedMotion
                    ? "none"
                    : "chadi-lts-photo-pop 620ms cubic-bezier(0.22, 1, 0.36, 1) both",
                  background:
                    "linear-gradient(145deg, rgba(44,44,49,0.95) 0%, rgba(24,24,27,0.98) 100%)",
                }}
                className={`relative overflow-hidden border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.55)] ${
                  isMobile
                    ? "w-[170px] h-[194px] rounded-[22px]"
                    : "w-[250px] h-[296px] lg:w-[276px] lg:h-[326px] rounded-[28px]"
                }`}
              >
                <img
                  src={activeRole.image}
                  alt={activeRole.label}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-white/10"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );

  if (!showScrollLeadIn) {
    return stickySection;
  }

  const cueHeightClass = useViewportScroll ? "min-h-screen" : "h-full min-h-full";

  const scrollDownCue = (
    <div
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={`relative w-full ${cueHeightClass} bg-white flex flex-col items-center justify-center px-6 text-center select-none`}
    >
      <p className="text-sm sm:text-base font-medium text-[#71717A] tracking-tight">
        Scroll down to explore roles
      </p>
      <svg
        viewBox="0 0 24 38"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="mt-4 w-5 h-8 text-[#A1A1AA]"
        style={{
          animation: reducedMotion ? "none" : "chadi-lts-cue-bob 1.8s ease-in-out infinite",
        }}
      >
        <path d="M12 2v32" />
        <path d="M6 28l6 6 6-6" />
      </svg>
    </div>
  );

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
          animation: reducedMotion ? "none" : "chadi-lts-cue-bob 1.8s ease-in-out infinite",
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
        {scrollDownCue}
        {stickySection}
        {scrollUpCue}
      </div>
    );
  }

  return (
    <div
      ref={scrollBoxRef}
      className={`relative w-full ${
        isMobile ? "h-[560px]" : "h-[560px] sm:h-[620px]"
      } overflow-y-auto overscroll-contain rounded-2xl bg-white border border-black/10`}
    >
      {scrollDownCue}
      {stickySection}
      {scrollUpCue}
    </div>
  );
};

export default LiquidToolkitScroller;
