import { useState, useRef, useEffect, useCallback } from "react";
import chadiDeveloperCutoutPng from "@/assets/images/chadi_developer_cutout.png";

export interface DetachedStudioNavLink {
  label: string;
  href: string;
}

export interface DetachedStudioContactInfo {
  heading: string;
  primaryEmail: string;
  lines: string[];
}

export interface DetachedStudioNavbarProps {
  brandName?: string;
  ctaLabel?: string;
  heroHeadline?: string;
  heroSubtitle?: string;
  heroDescription?: string;
  heroPrimaryCtaLabel?: string;
  heroSecondaryCtaLabel?: string;
  sideImageUrl?: string;
  canvasColor?: string;
  drawerColor?: string;
  accentColor?: string;
  inkColor?: string;
  links?: DetachedStudioNavLink[];
  contactInfo?: DetachedStudioContactInfo;
  includeHero?: boolean;
  forceMobile?: boolean;
  onNavigate?: (label: string, href: string) => void;
  className?: string;
}

export const DEFAULT_DETACHED_SIDE_ART = chadiDeveloperCutoutPng;

export const DEFAULT_DETACHED_LINKS: DetachedStudioNavLink[] = [
  { label: "Home", href: "#home" },
  { label: "Work", href: "#work" },
  { label: "Pricing", href: "#pricing" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export const DEFAULT_DETACHED_CONTACT: DetachedStudioContactInfo = {
  heading: "CONTACT",
  primaryEmail: "hello@chadi.dev",
  lines: [
    "Portfolio: chadi.dev",
    "Instagram: @chadi.dev",
    "LinkedIn: @chadi-baraou",
    "GitHub: @ChadiTech",
  ],
};

export const DetachedStudioNavbar = ({
  brandName = "CHADI",
  ctaLabel = "BOOK A CALL",
  heroHeadline = "Crafting digital,",
  heroSubtitle = "fluid interfaces.",
  heroDescription = "Independent full-stack creative developer building expressive web motion systems, tactile UI engineering, and high-precision brand experiences.",
  heroPrimaryCtaLabel = "Book a Call",
  heroSecondaryCtaLabel = "View work",
  sideImageUrl = DEFAULT_DETACHED_SIDE_ART,
  canvasColor = "#0D0D0D",
  drawerColor = "#2E2E2E",
  accentColor = "#FF6332",
  inkColor = "#FAFAFA",
  links = DEFAULT_DETACHED_LINKS,
  contactInfo = DEFAULT_DETACHED_CONTACT,
  includeHero = true,
  forceMobile = false,
  onNavigate,
  className = "",
}: DetachedStudioNavbarProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  const [containerWidth, setContainerWidth] = useState(1200);
  const [hoveredOpen, setHoveredOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [hoveredLinkIdx, setHoveredLinkIdx] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const isOpen = hoveredOpen || pinnedOpen;
  const isDefaultCutout = sideImageUrl === DEFAULT_DETACHED_SIDE_ART;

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
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) setContainerWidth(w);
    });
    ro.observe(el);
    setContainerWidth(el.getBoundingClientRect().width);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setHoveredOpen(false);
        setPinnedOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(
    () => () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    },
    []
  );

  const isMobile = forceMobile || containerWidth < 768;

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const handleTriggerHoverEnter = () => {
    if (lastPointerTypeRef.current === "touch") return;
    clearCloseTimer();
    setHoveredOpen(true);
  };

  const handleZoneMouseLeave = () => {
    if (pinnedOpen || lastPointerTypeRef.current === "touch") return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setHoveredOpen(false);
      setHoveredLinkIdx(null);
    }, 150);
  };

  const handleToggleClick = () => {
    clearCloseTimer();
    if (isOpen) {
      setHoveredOpen(false);
      setPinnedOpen(false);
      setHoveredLinkIdx(null);
    } else {
      setPinnedOpen(true);
      setHoveredOpen(true);
    }
  };

  const easeCurve = "cubic-bezier(0.22, 1, 0.36, 1)";
  const shiftAmount = isMobile ? 6 : 20;

  const navSystem = (
    <div
      onMouseLeave={handleZoneMouseLeave}
      className={`relative z-40 w-full ${isMobile ? "px-2.5 pt-2.5" : "px-4 pt-4"} pointer-events-none`}
    >
      {/* Top Bar: Transforms into inset charcoal floating container strictly when CHADI or MENU is hovered or clicked */}
      <div
        onMouseEnter={() => {
          if (isOpen) clearCloseTimer();
        }}
        style={{
          backgroundColor: isOpen ? drawerColor : "transparent",
          borderColor: isOpen ? "rgba(255, 255, 255, 0.09)" : "transparent",
          borderRadius: isOpen ? "6px" : "0px",
          transition: reducedMotion
            ? "background-color 140ms ease"
            : `background-color 320ms ${easeCurve}, border-color 280ms ease, border-radius 320ms ease, box-shadow 320ms ease`,
        }}
        className={`pointer-events-auto relative ${
          isMobile ? "h-[50px] px-3" : "h-[56px] px-6"
        } border grid grid-cols-[1fr_auto_1fr] items-center ${
          isOpen ? "shadow-[0_14px_38px_rgba(0,0,0,0.45)]" : ""
        }`}
      >
        {/* Left: CHADI Wordmark — triggers open on hover, slides gently inward toward center */}
        <div className="justify-self-start flex items-center">
          <button
            type="button"
            onPointerDown={(e) => {
              lastPointerTypeRef.current = e.pointerType || "mouse";
            }}
            onMouseEnter={handleTriggerHoverEnter}
            onClick={handleToggleClick}
            style={{
              color: inkColor,
              transform: isOpen ? `translate3d(${shiftAmount}px, 0, 0)` : "translate3d(0, 0, 0)",
              transition: reducedMotion ? "none" : `transform 420ms ${easeCurve}`,
            }}
            className={`${
              isMobile ? "text-[17px]" : "text-[23px]"
            } font-black uppercase tracking-[-0.055em] leading-none whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6332] rounded`}
          >
            {brandName}
          </button>
        </div>

        {/* Center: Bare MENU / CLOSE text alone (no lines beside MENU) */}
        <div className="justify-self-center flex items-center">
          <button
            type="button"
            onPointerDown={(e) => {
              lastPointerTypeRef.current = e.pointerType || "mouse";
            }}
            onMouseEnter={handleTriggerHoverEnter}
            onClick={handleToggleClick}
            aria-expanded={isOpen}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            style={{ color: inkColor }}
            className={`min-h-[36px] ${
              isMobile ? "px-2.5 text-[10.5px]" : "px-4 text-[12px]"
            } flex items-center justify-center font-medium uppercase tracking-[0.14em] whitespace-nowrap cursor-pointer hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6332] rounded`}
          >
            {isOpen ? "CLOSE" : "MENU"}
          </button>
        </div>

        {/* Right: BOOK A CALL + [+] Action Cluster — hovering BOOK A CALL never opens menu */}
        <div
          style={{
            transform: isOpen ? `translate3d(-${shiftAmount}px, 0, 0)` : "translate3d(0, 0, 0)",
            transition: reducedMotion ? "none" : `transform 420ms ${easeCurve}`,
          }}
          className="justify-self-end flex items-center gap-[2px]"
        >
          <button
            type="button"
            onMouseEnter={() => {
              if (!pinnedOpen && lastPointerTypeRef.current !== "touch") {
                clearCloseTimer();
                setHoveredOpen(false);
                setHoveredLinkIdx(null);
              }
            }}
            onClick={() => {
              onNavigate?.(ctaLabel, "#book-a-call");
              setHoveredOpen(false);
              setPinnedOpen(false);
            }}
            style={{ backgroundColor: accentColor }}
            className={`${
              isMobile ? "h-[32px] px-2.5 text-[9.5px]" : "h-[38px] px-4 text-[11px]"
            } font-mono font-semibold uppercase tracking-[0.06em] text-[#0D0D0D] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white`}
          >
            {ctaLabel}
          </button>
          <button
            type="button"
            onClick={handleToggleClick}
            aria-label={isOpen ? "Collapse menu" : "Expand menu"}
            style={{ backgroundColor: accentColor }}
            className={`${
              isMobile ? "w-[32px] h-[32px]" : "w-[38px] h-[38px]"
            } flex items-center justify-center text-[#0D0D0D] hover:brightness-110 transition-all shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white`}
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              style={{
                transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                transition: reducedMotion ? "none" : `transform 320ms ${easeCurve}`,
              }}
              className="w-3.5 h-3.5"
              aria-hidden="true"
            >
              <path d="M8 2.5v11M2.5 8h11" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* Detached Floating Menu Drawer Card (Visibly Separated Below Top Bar via Gap + Invisible Pointer Bridge) */}
      <div
        onMouseEnter={() => {
          if (isOpen) clearCloseTimer();
        }}
        style={{
          pointerEvents: isOpen ? "auto" : "none",
        }}
        className={isMobile ? "pt-2" : "pt-2.5"}
      >
        <div
          style={{
            backgroundColor: drawerColor,
            opacity: isOpen ? 1 : 0,
            transform: isOpen
              ? "translate3d(0, 0, 0) scale(1)"
              : "translate3d(0, -14px, 0) scale(0.985)",
            transition: reducedMotion
              ? "opacity 140ms ease"
              : `opacity 280ms ease, transform 420ms ${easeCurve}`,
          }}
          className="rounded-[6px] border border-white/[0.09] shadow-[0_24px_60px_rgba(0,0,0,0.62)] overflow-hidden"
        >
          {isMobile ? (
            /* Compact Phone Drawer Layout: Fits cleanly inside standard mobile phone size */
            <div className="p-4 space-y-4">
              <nav aria-label="Detached studio links" className="flex flex-col space-y-0.5">
                {links.map((item, idx) => {
                  const isRowHovered = hoveredLinkIdx === idx;
                  return (
                    <button
                      key={`${item.label}-${idx}`}
                      type="button"
                      onMouseEnter={() => setHoveredLinkIdx(idx)}
                      onMouseLeave={() => setHoveredLinkIdx((curr) => (curr === idx ? null : curr))}
                      onFocus={() => setHoveredLinkIdx(idx)}
                      onBlur={() => setHoveredLinkIdx((curr) => (curr === idx ? null : curr))}
                      onClick={() => {
                        onNavigate?.(item.label, item.href);
                        setHoveredOpen(false);
                        setPinnedOpen(false);
                      }}
                      style={{
                        opacity: isOpen ? 1 : 0,
                        transform: isOpen ? "translate3d(0, 0, 0)" : "translate3d(0, 10px, 0)",
                        transition: reducedMotion
                          ? "opacity 120ms ease"
                          : isOpen
                            ? `opacity 240ms ease ${60 + idx * 40}ms, transform 340ms ${easeCurve} ${60 + idx * 40}ms`
                            : "opacity 120ms ease, transform 160ms ease",
                      }}
                      className="relative flex items-center text-left py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6332] rounded"
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          backgroundColor: accentColor,
                          opacity: isRowHovered ? 1 : 0,
                          transform: isRowHovered
                            ? "translate3d(0, 0, 0) scale(1)"
                            : "translate3d(-14px, 0, 0) scale(0.35)",
                          transition: reducedMotion
                            ? "opacity 120ms ease"
                            : `opacity 180ms ease, transform 300ms ${easeCurve}`,
                        }}
                        className="absolute left-0 w-[16px] h-[16px] rounded-[2px] pointer-events-none"
                      />
                      <span
                        style={{
                          color: isRowHovered ? accentColor : inkColor,
                          transform: isRowHovered ? "translate3d(23px, 0, 0)" : "translate3d(0, 0, 0)",
                          transition: reducedMotion
                            ? "color 120ms ease"
                            : `transform 300ms ${easeCurve}, color 200ms ease`,
                        }}
                        className="text-[22px] font-normal leading-[1.1] tracking-[-0.025em]"
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </nav>

              <div className="grid grid-cols-[1.15fr_0.85fr] gap-3 pt-3 border-t border-white/10 items-end">
                <div className="space-y-2 text-left">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-zinc-400">
                      {contactInfo.heading}
                    </p>
                    <a
                      href={`mailto:${contactInfo.primaryEmail}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate?.(contactInfo.primaryEmail, `mailto:${contactInfo.primaryEmail}`);
                      }}
                      style={{ color: inkColor }}
                      className="mt-1 inline-block text-xs font-medium hover:underline"
                    >
                      {contactInfo.primaryEmail}
                    </a>
                  </div>
                  <div className="space-y-0.5">
                    {contactInfo.lines.map((line) => (
                      <p key={line} className="text-[11px] text-zinc-300 leading-snug">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="relative h-[136px] flex items-end justify-center overflow-hidden">
                  <img
                    src={sideImageUrl}
                    alt={`${brandName} developer illustration`}
                    referrerPolicy="no-referrer"
                    className={`h-full w-auto object-contain object-bottom select-none pointer-events-none ${
                      isDefaultCutout ? "-translate-x-[13%]" : ""
                    }`}
                  />
                </div>
              </div>
            </div>
          ) : (
            /* Desktop 3-Column Drawer: Stacked Links | Clean Contact Details | Transparent Character Directly on Charcoal */
            <div className="grid grid-cols-[1.05fr_0.9fr_1fr] gap-8 p-7 sm:p-10 items-stretch">
              <nav aria-label="Detached studio links" className="flex flex-col justify-center space-y-1.5">
                {links.map((item, idx) => {
                  const isRowHovered = hoveredLinkIdx === idx;
                  return (
                    <button
                      key={`${item.label}-${idx}`}
                      type="button"
                      onMouseEnter={() => setHoveredLinkIdx(idx)}
                      onMouseLeave={() => setHoveredLinkIdx((curr) => (curr === idx ? null : curr))}
                      onFocus={() => setHoveredLinkIdx(idx)}
                      onBlur={() => setHoveredLinkIdx((curr) => (curr === idx ? null : curr))}
                      onClick={() => {
                        onNavigate?.(item.label, item.href);
                        setHoveredOpen(false);
                        setPinnedOpen(false);
                      }}
                      style={{
                        opacity: isOpen ? 1 : 0,
                        transform: isOpen ? "translate3d(0, 0, 0)" : "translate3d(0, 12px, 0)",
                        transition: reducedMotion
                          ? "opacity 120ms ease"
                          : isOpen
                            ? `opacity 280ms ease ${70 + idx * 45}ms, transform 380ms ${easeCurve} ${70 + idx * 45}ms`
                            : "opacity 140ms ease, transform 180ms ease",
                      }}
                      className="relative flex items-center text-left py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6332] rounded"
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          backgroundColor: accentColor,
                          opacity: isRowHovered ? 1 : 0,
                          transform: isRowHovered
                            ? "translate3d(0, 0, 0) scale(1)"
                            : "translate3d(-18px, 0, 0) scale(0.35)",
                          transition: reducedMotion
                            ? "opacity 120ms ease"
                            : `opacity 200ms ease, transform 320ms ${easeCurve}`,
                        }}
                        className="absolute left-0 w-[24px] h-[24px] rounded-[2px] pointer-events-none"
                      />
                      <span
                        style={{
                          color: isRowHovered ? accentColor : inkColor,
                          transform: isRowHovered ? "translate3d(36px, 0, 0)" : "translate3d(0, 0, 0)",
                          transition: reducedMotion
                            ? "color 120ms ease"
                            : `transform 320ms ${easeCurve}, color 220ms ease`,
                        }}
                        className="text-[34px] lg:text-[42px] font-normal leading-[1.12] tracking-[-0.03em]"
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </nav>

              <div
                style={{
                  opacity: isOpen ? 1 : 0,
                  transform: isOpen ? "translate3d(0, 0, 0)" : "translate3d(0, 12px, 0)",
                  transition: reducedMotion
                    ? "opacity 140ms ease"
                    : isOpen
                      ? `opacity 320ms ease 140ms, transform 420ms ${easeCurve} 140ms`
                      : "opacity 140ms ease",
                }}
                className="flex flex-col justify-start space-y-5 pt-1 text-left"
              >
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-zinc-400">
                    {contactInfo.heading}
                  </p>
                  <a
                    href={`mailto:${contactInfo.primaryEmail}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate?.(contactInfo.primaryEmail, `mailto:${contactInfo.primaryEmail}`);
                    }}
                    style={{ color: inkColor }}
                    className="mt-2 inline-block text-sm font-medium hover:underline"
                  >
                    {contactInfo.primaryEmail}
                  </a>
                </div>

                <div className="space-y-1.5">
                  {contactInfo.lines.map((line) => (
                    <p key={line} className="text-[13px] text-zinc-300 leading-relaxed">
                      {line}
                    </p>
                  ))}
                </div>
              </div>

              {/* Transparent ChaDi cutout directly on charcoal drawer card */}
              <div
                style={{
                  opacity: isOpen ? 1 : 0,
                  transform: isOpen ? "translate3d(0, 0, 0)" : "translate3d(0, 14px, 0)",
                  transition: reducedMotion
                    ? "opacity 140ms ease"
                    : isOpen
                      ? `opacity 340ms ease 170ms, transform 440ms ${easeCurve} 170ms`
                      : "opacity 140ms ease",
                }}
                className="relative flex items-end justify-center min-h-[290px] h-full overflow-hidden"
              >
                <img
                  src={sideImageUrl}
                  alt={`${brandName} developer editorial portrait`}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full max-h-[330px] object-contain object-bottom select-none pointer-events-none ${
                    isDefaultCutout ? "-translate-x-[13%]" : ""
                  }`}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (!includeHero) {
    return (
      <div
        ref={containerRef}
        style={{
          backgroundColor: canvasColor,
          fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
        }}
        className={`relative w-full min-h-[500px] ${className}`}
      >
        {navSystem}
      </div>
    );
  }

  return (
    <section
      ref={containerRef}
      style={{
        backgroundColor: canvasColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={`relative w-full overflow-hidden rounded-2xl ${
        isMobile ? "min-h-[640px]" : "min-h-[600px] md:min-h-[640px]"
      } flex flex-col justify-between select-none ${className}`}
    >
      {/* Top Hover/Click Detached Navbar Overlay (Absolute so closed drawer never inflates hero height) */}
      <div className="absolute top-0 inset-x-0 z-40">{navSystem}</div>

      {/* Subtle Dimming Backdrop Under Detached Drawer */}
      <div
        aria-hidden="true"
        onClick={() => {
          setHoveredOpen(false);
          setPinnedOpen(false);
        }}
        style={{
          opacity: isOpen ? 0.65 : 0,
          pointerEvents: isOpen ? "auto" : "none",
          transition: "opacity 280ms ease",
        }}
        className="absolute inset-0 z-20 bg-black/75 backdrop-blur-[2px]"
      />

      {/* Black Dark-Mode Hero Styled Like Minimal Top Morph Dark Mode with Centered ChaDi Cutout */}
      <div
        style={{
          filter: isOpen ? "blur(3px)" : "blur(0px)",
          transition: reducedMotion ? "none" : "filter 320ms ease",
        }}
        className={`relative z-10 flex-1 flex flex-col justify-between ${
          isMobile ? "px-5 pt-[68px] pb-6" : "px-7 sm:px-9 pt-[80px] pb-8"
        }`}
      >
        {/* Center Stage: Pure Transparent ChaDi Developer Cutout Directly on Hero Background */}
        <div className="relative flex-1 flex items-end justify-center pt-2 pb-2 overflow-hidden">
          <img
            src={sideImageUrl}
            alt={`${brandName} developer portfolio illustration`}
            referrerPolicy="no-referrer"
            className={`relative z-10 ${
              isMobile ? "h-[276px]" : "h-[310px] md:h-[340px]"
            } w-auto object-contain object-bottom select-none pointer-events-none ${
              isDefaultCutout ? "-translate-x-[15%]" : ""
            }`}
          />
        </div>

        {/* Lower Editorial Split (Minimal Top Morph Dark-Mode Structure) */}
        <div
          className={`relative z-10 flex ${
            isMobile ? "flex-col items-start gap-4 pt-2" : "items-end justify-between gap-6 pt-3"
          }`}
        >
          <div>
            <h1
              className={`${
                isMobile ? "text-[29px]" : "text-[38px] sm:text-[44px] lg:text-[48px]"
              } font-semibold tracking-[-0.03em] leading-[1.03] [text-wrap:balance]`}
            >
              <span style={{ color: inkColor }} className="block">
                {heroHeadline}
              </span>
              <span className="block font-medium text-[#9CA3AF]">{heroSubtitle}</span>
            </h1>
            <p
              className={`mt-2.5 text-[#9CA3AF] ${
                isMobile ? "text-[12.5px] max-w-[320px]" : "text-[14px] max-w-[460px]"
              } leading-[1.55]`}
            >
              {heroDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate?.(heroPrimaryCtaLabel, "#book-a-call")}
              style={{
                backgroundColor: inkColor,
                color: canvasColor,
              }}
              className="min-h-[40px] px-5 py-2 rounded-full text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              {heroPrimaryCtaLabel}
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.(heroSecondaryCtaLabel, "#work")}
              style={{
                color: inkColor,
                borderColor: "rgba(255, 255, 255, 0.22)",
              }}
              className="min-h-[40px] px-5 py-2 rounded-full border text-xs sm:text-sm font-medium hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              {heroSecondaryCtaLabel}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DetachedStudioNavbar;
