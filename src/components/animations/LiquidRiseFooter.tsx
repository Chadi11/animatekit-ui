import { useState, useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import CircleFloodButton from "@/components/animations/CircleFloodButton";

export interface LiquidRiseFooterLink {
  label: string;
  href: string;
}

export interface LiquidRiseFooterProps {
  headline?: string;
  ctaLabel?: string;
  ctaHref?: string;
  emailLabel?: string;
  email?: string;
  menuHeading?: string;
  menuLinks?: LiquidRiseFooterLink[];
  hoursTitle?: string;
  hoursValue?: string;
  socialLinks?: LiquidRiseFooterLink[];
  taglineLine1?: string;
  taglineLine2?: string;
  locationLine1?: string;
  locationLine2?: string;
  copyrightText?: string;
  bigWordmark?: string;
  bgColor?: string;
  squiggleColor?: string;
  wordmarkColor?: string;
  ctaBgColor?: string;
  elasticity?: number;
  staggerMs?: number;
  showScrollLeadIn?: boolean;
  useViewportScroll?: boolean;
  forceMobile?: boolean;
  onCtaClick?: () => void;
  onLinkClick?: (href: string, label: string) => void;
  className?: string;
}

export const DEFAULT_LIQUID_FOOTER_MENU_LINKS: LiquidRiseFooterLink[] = [
  { label: "Components", href: "#components" },
  { label: "Pro Blocks", href: "#pro" },
];

export const DEFAULT_LIQUID_FOOTER_SOCIAL_LINKS: LiquidRiseFooterLink[] = [
  { label: "GitHub", href: "#github" },
  { label: "X", href: "#x" },
];

export const LiquidRiseFooter = ({
  headline = "Lightweight React & Tailwind CSS Animated UI",
  ctaLabel = "Explore Pro",
  ctaHref = "#pro",
  emailLabel = "Email us",
  email = "hello@animateui.xyz",
  menuHeading = "Main Menu",
  menuLinks = DEFAULT_LIQUID_FOOTER_MENU_LINKS,
  hoursTitle = "Monday–Friday",
  hoursValue = "10:00 – 17:00",
  socialLinks = DEFAULT_LIQUID_FOOTER_SOCIAL_LINKS,
  taglineLine1 = "Handmade for web.",
  taglineLine2 = "Built with liquid motion",
  locationLine1 = "Animate UI",
  locationLine2 = "Worldwide",
  copyrightText = "© Copyright 2026 - Animate UI",
  bigWordmark = "PRO UI",
  bgColor = "#F26229",
  squiggleColor = "#E1531E",
  wordmarkColor = "#F3EFEA",
  ctaBgColor = "#0A0A0A",
  elasticity = 1.25,
  staggerMs = 75,
  showScrollLeadIn = true,
  useViewportScroll = false,
  forceMobile = false,
  onCtaClick,
  onLinkClick,
  className = "",
}: LiquidRiseFooterProps) => {
  const [phase, setPhase] = useState<"idle" | "enter" | "exit">("idle");
  const [animGeneration, setAnimGeneration] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [footerWidth, setFooterWidth] = useState(1080);

  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const phaseRef = useRef<"idle" | "enter" | "exit">("idle");

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    const updateWidth = () => {
      if (el.clientWidth > 0) setFooterWidth(el.clientWidth);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const footerEl = footerRef.current;
    if (!footerEl) return;

    const findScrollParent = (el: HTMLElement | null): HTMLElement | null => {
      let cur = el?.parentElement ?? null;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        const oy = window.getComputedStyle(cur).overflowY;
        if (oy === "auto" || oy === "scroll" || oy === "overlay") return cur;
        cur = cur.parentElement;
      }
      return null;
    };

    const scrollRoot =
      showScrollLeadIn && !useViewportScroll
        ? scrollBoxRef.current
        : findScrollParent(footerEl);

    let rafId = 0;

    const evaluate = () => {
      const fEl = footerRef.current;
      if (!fEl) return;
      const rootRect = scrollRoot
        ? scrollRoot.getBoundingClientRect()
        : { top: 0, bottom: window.innerHeight };
      const viewHeight = Math.max(240, rootRect.bottom - rootRect.top);
      const footerRect = fEl.getBoundingClientRect();

      const enterThreshold = rootRect.bottom - Math.min(130, viewHeight * 0.24);
      const exitThreshold = rootRect.bottom - 52;

      if (phaseRef.current !== "enter" && footerRect.top <= enterThreshold) {
        phaseRef.current = "enter";
        setPhase("enter");
        setAnimGeneration((g) => g + 1);
      } else if (phaseRef.current === "enter" && footerRect.top >= exitThreshold) {
        phaseRef.current = "exit";
        setPhase("exit");
        setAnimGeneration((g) => g + 1);
      }
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(evaluate);
    };

    evaluate();
    const scrollTarget: EventTarget = scrollRoot ?? window;
    scrollTarget.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    const observer = new IntersectionObserver(onScroll, {
      root: scrollRoot,
      threshold: [0, 0.08, 0.22, 0.4],
    });
    observer.observe(footerEl);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      scrollTarget.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      observer.disconnect();
    };
  }, [showScrollLeadIn, useViewportScroll, forceMobile]);

  const revealed = phase === "enter";

  const isMobile = forceMobile || footerWidth < 720;
  const chars = Array.from(bigWordmark || "PRO UI");
  const safeCharUnits = Math.max(3.6, chars.length * 0.62);
  const rawFontPx = Math.round((footerWidth * (isMobile ? 0.9 : 0.92)) / safeCharUnits);
  const wordmarkFontPx = Math.max(46, Math.min(isMobile ? 116 : 310, rawFontPx));

  const syStartStretch = (1 + 0.34 * elasticity).toFixed(3);
  const syPeakStretch = (1 + 0.13 * elasticity).toFixed(3);
  const sxPeakPinch = Math.max(0.74, 1 - 0.1 * elasticity).toFixed(3);
  const sySquash = Math.max(0.68, 1 - 0.16 * elasticity).toFixed(3);
  const sxSquash = (1 + 0.11 * elasticity).toFixed(3);
  const syRebound = (1 + 0.055 * elasticity).toFixed(3);
  const sxRebound = Math.max(0.9, 1 - 0.04 * elasticity).toFixed(3);

  const footerContent = (
    <footer
      ref={footerRef}
      style={{
        backgroundColor: bgColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={`relative w-full overflow-hidden text-white select-none ${
        isMobile ? "px-5 pt-9 pb-5" : "px-8 sm:px-12 pt-11 sm:pt-14 pb-6"
      }`}
    >
      <style>{`
        @keyframes chadi-lrf-liquid-rise {
          0% {
            opacity: 0;
            transform: translate3d(0, 126%, 0) scaleY(var(--lrf-sy-start, 1.42)) scaleX(0.78);
          }
          42% {
            opacity: 1;
            transform: translate3d(0, -11%, 0) scaleY(var(--lrf-sy-peak, 1.16)) scaleX(var(--lrf-sx-peak, 0.88));
          }
          64% {
            opacity: 1;
            transform: translate3d(0, 4.5%, 0) scaleY(var(--lrf-sy-squash, 0.8)) scaleX(var(--lrf-sx-squash, 1.14));
          }
          82% {
            opacity: 1;
            transform: translate3d(0, -2.6%, 0) scaleY(var(--lrf-sy-rebound, 1.06)) scaleX(var(--lrf-sx-rebound, 0.95));
          }
          93% {
            opacity: 1;
            transform: translate3d(0, 0.8%, 0) scaleY(0.988) scaleX(1.012);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scaleY(1) scaleX(1);
          }
        }
        @keyframes chadi-lrf-liquid-fall {
          0% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scaleY(1) scaleX(1);
          }
          26% {
            opacity: 1;
            transform: translate3d(0, 5%, 0) scaleY(0.88) scaleX(1.1);
          }
          100% {
            opacity: 0;
            transform: translate3d(0, 126%, 0) scaleY(var(--lrf-sy-start, 1.38)) scaleX(0.8);
          }
        }
        @keyframes chadi-lrf-cue-bob {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, 6px, 0); }
        }
      `}</style>

      {/* Organic Continuous Looping Ribbon Background */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 840"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        <path
          d="M 110,-50 C 260,80 420,180 350,260 C 280,340 160,210 260,120 C 370,25 560,290 480,430 C 400,565 180,480 250,350 C 325,215 620,250 760,120 C 900,-10 1080,60 990,215 C 900,365 730,275 840,175 C 960,65 1170,210 1120,415 C 1070,610 755,585 735,445 C 715,310 925,255 1030,365 C 1140,480 1245,355 1375,245 C 1475,160 1515,355 1410,515 C 1300,680 1075,690 950,580"
          fill="none"
          stroke={squiggleColor}
          strokeWidth="30"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            strokeDasharray: 4600,
            strokeDashoffset: revealed || reducedMotion ? 0 : 4600,
            transition: reducedMotion
              ? "none"
              : revealed
                ? "stroke-dashoffset 1800ms cubic-bezier(0.22, 1, 0.36, 1)"
                : "stroke-dashoffset 950ms cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        />
      </svg>

      {/* Content Layer */}
      <div className="relative z-10 max-w-[1380px] mx-auto">
        <div
          className={
            isMobile
              ? "flex flex-col gap-9"
              : "grid grid-cols-12 gap-8 items-start"
          }
        >
          {/* Left Column: Headline + Circle Flood CTA + Email */}
          <div className={isMobile ? "space-y-6" : "col-span-6 space-y-12"}>
            <div className="space-y-5">
              <h2
                style={{
                  opacity: revealed || reducedMotion ? 1 : 0,
                  transform: revealed || reducedMotion ? "translate3d(0,0,0)" : "translate3d(0,26px,0)",
                  transition: reducedMotion
                    ? "none"
                    : revealed
                      ? "opacity 620ms ease 60ms, transform 720ms cubic-bezier(0.22, 1, 0.36, 1) 60ms"
                      : "opacity 420ms ease, transform 480ms cubic-bezier(0.4, 0, 0.2, 1)",
                }}
                className={`${
                  isMobile
                    ? "text-[32px] leading-[1.03] max-w-[310px]"
                    : "text-[42px] lg:text-[48px] leading-[1.02] max-w-[460px]"
                } font-semibold tracking-[-0.03em] text-white`}
              >
                {headline}
              </h2>

              <div
                style={{
                  opacity: revealed || reducedMotion ? 1 : 0,
                  transform: revealed || reducedMotion ? "translate3d(0,0,0)" : "translate3d(0,20px,0)",
                  transition: reducedMotion
                    ? "none"
                    : revealed
                      ? "opacity 620ms ease 140ms, transform 720ms cubic-bezier(0.22, 1, 0.36, 1) 140ms"
                      : "opacity 400ms ease, transform 460ms cubic-bezier(0.4, 0, 0.2, 1)",
                }}
              >
                <CircleFloodButton
                  label={ctaLabel}
                  buttonColor={ctaBgColor}
                  floodColor={bgColor}
                  textColor="#FFFFFF"
                  borderColor={ctaBgColor}
                  size="sm"
                  durationMs={900}
                  onClick={() => {
                    onCtaClick?.();
                    onLinkClick?.(ctaHref, ctaLabel);
                  }}
                />
              </div>
            </div>

            <div className="space-y-0.5">
              <p className="text-[12px] text-white/75 font-normal">{emailLabel}</p>
              <a
                href={`mailto:${email}`}
                onClick={(e) => {
                  e.preventDefault();
                  onLinkClick?.(`mailto:${email}`, email);
                }}
                className="inline-block text-[14px] sm:text-[15px] font-medium text-white tracking-[-0.01em] hover:opacity-80 transition-opacity"
              >
                {email}
              </a>
            </div>
          </div>

          {/* Right Side Columns: Main Menu + Hours + Socials & Bottom Tagline/Location */}
          <div className={isMobile ? "space-y-8" : "col-span-6 flex flex-col justify-between min-h-[252px]"}>
            <div className={isMobile ? "grid grid-cols-2 gap-6" : "grid grid-cols-3 gap-6"}>
              {/* Sub-col 1: Main Menu */}
              <div className="space-y-3">
                <p className="text-[12px] text-white/75 font-normal">{menuHeading}</p>
                <ul className="space-y-1.5">
                  {menuLinks.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        onClick={(e) => {
                          if (link.href.startsWith("#")) e.preventDefault();
                          onLinkClick?.(link.href, link.label);
                        }}
                        className="inline-block text-[14px] font-semibold text-white tracking-[-0.01em] hover:translate-x-1 transition-transform duration-200"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Sub-col 2: Working Hours */}
              <div className="text-[11.5px] font-medium text-[#17120F] leading-[1.4]">
                <p>{hoursTitle}</p>
                <p className="tabular-nums">{hoursValue}</p>
              </div>

              {/* Sub-col 3: Socials */}
              <div className={isMobile ? "col-span-2 flex flex-wrap gap-6" : "space-y-1.5 justify-self-end text-left"}>
                {socialLinks.map((soc) => (
                  <div key={soc.label}>
                    <a
                      href={soc.href}
                      onClick={(e) => {
                        if (soc.href.startsWith("#")) e.preventDefault();
                        onLinkClick?.(soc.href, soc.label);
                      }}
                      className="group inline-flex items-center gap-1.5 text-[14px] font-semibold text-white tracking-[-0.01em] hover:opacity-85 transition-opacity"
                    >
                      <span>{soc.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Middle-Right Row: Tagline + Brand Location */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 items-end">
              <div className="sm:col-span-2 text-[12px] sm:text-[13px] font-medium text-white leading-[1.35]">
                <p>{taglineLine1}</p>
                <p>{taglineLine2}</p>
              </div>
              <div className="text-[12px] sm:text-[13px] font-medium text-white leading-[1.35] sm:justify-self-end">
                <p>{locationLine1}</p>
                <p>{locationLine2}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright Row */}
        <div className={isMobile ? "mt-10 mb-2" : "mt-14 mb-2"}>
          <p className="text-[11px] font-medium text-white/90 tracking-[-0.01em]">
            {copyrightText}
          </p>
        </div>

        {/* Massive Scroll-Triggered Liquid-Elastic Wordmark */}
        <div
          ref={wordmarkRef}
          aria-label={bigWordmark}
          className="relative w-full pt-8 -mt-8 pb-2 -mb-2 overflow-hidden flex items-baseline justify-between"
        >
          <div
            key={`${phase}-${animGeneration}`}
            style={
              {
                color: wordmarkColor,
                fontSize: `${wordmarkFontPx}px`,
                lineHeight: 0.84,
                "--lrf-sy-start": syStartStretch,
                "--lrf-sy-peak": syPeakStretch,
                "--lrf-sx-peak": sxPeakPinch,
                "--lrf-sy-squash": sySquash,
                "--lrf-sx-squash": sxSquash,
                "--lrf-sy-rebound": syRebound,
                "--lrf-sx-rebound": sxRebound,
              } as React.CSSProperties
            }
            className="w-full flex items-baseline justify-between font-bold tracking-[-0.045em] uppercase whitespace-nowrap"
          >
            {chars.map((char, idx) => {
              const isSpace = char === " ";
              const enterDelay = idx * staggerMs;
              const exitDelay = (chars.length - 1 - idx) * Math.min(48, Math.round(staggerMs * 0.6));
              return (
                <span
                  key={`${idx}-${char}`}
                  style={{
                    display: "inline-block",
                    minWidth: isSpace ? "0.24em" : undefined,
                    transformOrigin: "50% 100%",
                    willChange: "transform, opacity",
                    opacity: reducedMotion ? 1 : phase === "idle" ? 0 : undefined,
                    transform: reducedMotion
                      ? "none"
                      : phase === "idle"
                        ? "translate3d(0, 126%, 0)"
                        : undefined,
                    animation:
                      !reducedMotion && !isSpace
                        ? phase === "enter"
                          ? `chadi-lrf-liquid-rise 960ms cubic-bezier(0.22, 1, 0.36, 1) ${enterDelay}ms both`
                          : phase === "exit"
                            ? `chadi-lrf-liquid-fall 560ms cubic-bezier(0.4, 0, 0.2, 1) ${exitDelay}ms both`
                            : "none"
                        : "none",
                  }}
                >
                  {isSpace ? "\u00A0" : char}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );

  if (!showScrollLeadIn) {
    return <div className={`relative w-full ${className}`}>{footerContent}</div>;
  }

  // Minimal full-height white scroll lead-in: simple gray text + downward line arrow, 100% height hides footer until scrolled
  const leadInSection = (
    <div
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={`relative w-full ${
        useViewportScroll ? "min-h-screen" : "h-full min-h-full"
      } bg-white flex flex-col items-center justify-center px-6 text-center select-none`}
    >
      <p className="text-sm sm:text-base font-medium text-[#71717A] tracking-tight">
        Scroll down to see the footer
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
          animation: reducedMotion ? "none" : "chadi-lrf-cue-bob 1.8s ease-in-out infinite",
        }}
      >
        <path d="M12 2v32" />
        <path d="M6 28l6 6 6-6" />
      </svg>
    </div>
  );

  if (useViewportScroll) {
    return (
      <div className={`relative w-full ${className}`}>
        {leadInSection}
        {footerContent}
      </div>
    );
  }

  return (
    <div
      ref={scrollBoxRef}
      className={`relative w-full ${
        isMobile ? "h-[560px]" : "h-[560px] sm:h-[620px]"
      } overflow-y-auto overscroll-contain rounded-2xl bg-white border border-black/10 ${className}`}
    >
      {leadInSection}
      {footerContent}
    </div>
  );
};

export default LiquidRiseFooter;
