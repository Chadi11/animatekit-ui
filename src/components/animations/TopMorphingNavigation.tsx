import { useState, useRef, useEffect, useCallback } from "react";
import heroArchStudioImg from "@/assets/images/hero_open_sky_arch_1796489806915.jpg";
import navArchResidencesImg from "@/assets/images/nav_arch_residences_1796481751465.jpg";
import navArchInteriorsImg from "@/assets/images/nav_arch_interiors_1796481752452.jpg";

export interface TopMorphNavLink {
  label: string;
  description: string;
  href: string;
}

export interface TopMorphNavHighlight {
  id: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
  href: string;
}

export interface TopMorphingNavigationProps {
  brandName?: string;
  logoUrl?: string;
  heroImageUrl?: string;
  heroTitle?: string;
  heroDescription?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  barColor?: string;
  barTextColor?: string;
  inkColor?: string;
  links?: TopMorphNavLink[];
  highlights?: [TopMorphNavHighlight, TopMorphNavHighlight];
  includeHero?: boolean;
  forceMobile?: boolean;
  onNavigate?: (label: string, href: string) => void;
  className?: string;
}

export const DEFAULT_TOP_MORPH_LINKS: TopMorphNavLink[] = [
  { label: "Residences", description: "Private villas & courtyard retreats", href: "#residences" },
  { label: "Cultural Spaces", description: "Museums, chapels & civic halls", href: "#cultural" },
  { label: "Interior Architecture", description: "Joinery, stone & acoustic rooms", href: "#interiors" },
  { label: "Material Practice", description: "Limestone, timber & daylighting", href: "#practice" },
];

export const DEFAULT_TOP_MORPH_HIGHLIGHTS: [TopMorphNavHighlight, TopMorphNavHighlight] = [
  {
    id: "h-1",
    title: "Sonora Courtyard",
    caption: "Concrete & Travertine",
    image: navArchResidencesImg,
    alt: "Minimalist board-formed concrete courtyard residence",
    href: "#sonora",
  },
  {
    id: "h-2",
    title: "Milan Material Room",
    caption: "Fluted Walnut & Stone",
    image: navArchInteriorsImg,
    alt: "Architectural studio interior with walnut paneling and stone island",
    href: "#milan",
  },
];

const CompactLogoMark = ({ color }: { color: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0" aria-hidden="true">
    <rect x="3.5" y="4.5" width="17" height="15" rx="2" stroke={color} strokeWidth="1.8" />
    <path d="M8.5 19.5V11.5C8.5 9.6 10.1 8 12 8C13.9 8 15.5 9.6 15.5 11.5V19.5" stroke={color} strokeWidth="1.8" />
  </svg>
);

const BareThreeLines = ({ open, color }: { open: boolean; color: string }) => (
  <span className="w-[18px] h-[13px] flex flex-col justify-between items-center" aria-hidden="true">
    <span
      style={{ backgroundColor: color }}
      className={`w-[18px] h-[1.8px] rounded-full transition-transform duration-300 ${
        open ? "translate-y-[5.5px] rotate-45" : ""
      }`}
    />
    <span
      style={{ backgroundColor: color }}
      className={`w-[18px] h-[1.8px] rounded-full transition-opacity duration-200 ${
        open ? "opacity-0" : "opacity-100"
      }`}
    />
    <span
      style={{ backgroundColor: color }}
      className={`w-[18px] h-[1.8px] rounded-full transition-transform duration-300 ${
        open ? "-translate-y-[5.5px] -rotate-45" : ""
      }`}
    />
  </span>
);

export const TopMorphingNavigation = ({
  brandName = "Atelier Kanso",
  logoUrl = "",
  heroImageUrl = heroArchStudioImg,
  heroTitle = "Spaces shaped by quiet light",
  heroDescription = "Architectural environments crafted from raw stone, warm timber, and measured daylight for contemporary living and cultural institutions.",
  primaryCtaLabel = "Explore projects",
  secondaryCtaLabel = "Book studio visit",
  barColor = "#FAF6F0",
  barTextColor = "#141311",
  inkColor = "#FAF6F0",
  links = DEFAULT_TOP_MORPH_LINKS,
  highlights = DEFAULT_TOP_MORPH_HIGHLIGHTS,
  includeHero = true,
  forceMobile = false,
  onNavigate,
  className = "",
}: TopMorphingNavigationProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  const [containerWidth, setContainerWidth] = useState(1200);
  const [expanded, setExpanded] = useState(false);
  const [pinned, setPinned] = useState(false);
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
        setExpanded(false);
        setPinned(false);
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

  const openMenu = useCallback(() => {
    clearCloseTimer();
    setExpanded(true);
  }, [clearCloseTimer]);

  const scheduleClose = useCallback(() => {
    if (pinned || lastPointerTypeRef.current === "touch") return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setExpanded(false);
    }, 150);
  }, [clearCloseTimer, pinned]);

  const springTransition = reducedMotion
    ? "opacity 140ms ease"
    : "max-height 500ms cubic-bezier(0.34, 1.42, 0.64, 1), border-radius 380ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 320ms ease";

  const floatingWidth = isMobile ? "min(352px, calc(100% - 24px))" : "400px";

  const floatingNav = (
    <div className="relative z-40 w-full pt-4 sm:pt-5 px-3 flex justify-center pointer-events-none">
      {/* Anchored Top-Center Floating Bar that Grows Downward with Spring Bounce */}
      <div
        onMouseEnter={() => {
          if (expanded) clearCloseTimer();
        }}
        onMouseLeave={scheduleClose}
        style={{
          width: floatingWidth,
          maxHeight: expanded ? (isMobile ? "490px" : "440px") : "52px",
          backgroundColor: barColor,
          color: barTextColor,
          borderRadius: expanded ? "24px" : "26px",
          transition: springTransition,
        }}
        className="pointer-events-auto overflow-hidden shadow-[0_14px_40px_rgba(0,0,0,0.28)] border border-black/[0.08]"
      >
        {/* Fixed Symmetrical Header Row: Left Logo | Equal Space | Locked-Center Text Logo | Equal Space | Right Three Lines */}
        <div className="h-[52px] px-4 sm:px-5 grid grid-cols-[1fr_auto_1fr] items-center">
          <div className="justify-self-start flex items-center">
            <button
              type="button"
              onClick={() => onNavigate?.(brandName, "#home")}
              className="w-8 h-8 flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30"
              aria-label={brandName}
            >
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={`${brandName} logo`}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 object-contain rounded-sm"
                />
              ) : (
                <CompactLogoMark color={barTextColor} />
              )}
            </button>
          </div>

          {/* Center Text Logo — Stays Locked Fixed in the Middle */}
          <button
            type="button"
            onClick={() => onNavigate?.(brandName, "#home")}
            className="justify-self-center text-[15px] font-semibold tracking-[-0.02em] whitespace-nowrap px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30 rounded"
          >
            {brandName}
          </button>

          {/* Right Bare Three-Line Trigger (Hovering here grows the floating bar downward) */}
          <div className="justify-self-end flex items-center">
            <button
              type="button"
              onPointerDown={(e) => {
                lastPointerTypeRef.current = e.pointerType || "mouse";
              }}
              onMouseEnter={() => {
                if (lastPointerTypeRef.current !== "touch") openMenu();
              }}
              onClick={() => {
                if (lastPointerTypeRef.current === "touch") {
                  setExpanded((prev) => !prev);
                  setPinned((prev) => !prev);
                } else {
                  setExpanded((prev) => {
                    const next = !prev;
                    setPinned(next);
                    return next;
                  });
                }
              }}
              aria-expanded={expanded}
              aria-label={expanded ? "Collapse navigation menu" : "Expand navigation menu"}
              className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-black/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30 touch-manipulation"
            >
              <BareThreeLines open={expanded} color={barTextColor} />
            </button>
          </div>
        </div>

        {/* Expanded Menu Body (Reveals cleanly inside the grown floating container) */}
        <div
          style={{
            opacity: expanded ? 1 : 0,
            transform: expanded ? "translate3d(0, 0, 0)" : "translate3d(0, -10px, 0)",
            transition: reducedMotion
              ? "opacity 120ms ease"
              : "opacity 240ms ease 90ms, transform 340ms cubic-bezier(0.34, 1.32, 0.64, 1) 70ms",
          }}
          className="px-4 sm:px-5 pb-4 sm:pb-5"
        >
          <div className="h-px w-full bg-black/[0.08] mb-3.5" />

          <nav aria-label="Floating navigation links" className="space-y-1">
            {links.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  onNavigate?.(item.label, item.href);
                  setExpanded(false);
                  setPinned(false);
                }}
                className="group w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-left hover:bg-black/[0.05] transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold truncate">{item.label}</p>
                  <p className="text-[11.5px] opacity-60 truncate">{item.description}</p>
                </div>
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="w-3.5 h-3.5 opacity-45 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                  aria-hidden="true"
                >
                  <path d="M5.5 3.5L10 8l-4.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            ))}
          </nav>

          {/* Compact Paired Architectural Preview Thumbnails */}
          <div className="mt-3.5 grid grid-cols-2 gap-2.5">
            {highlights.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  onNavigate?.(card.title, card.href);
                  setExpanded(false);
                  setPinned(false);
                }}
                className="group relative rounded-[14px] overflow-hidden aspect-[16/10] bg-neutral-900 text-left"
              >
                <img
                  src={card.image}
                  alt={card.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute inset-x-2.5 bottom-2">
                  <p className="text-[10px] text-white/75 truncate">{card.caption}</p>
                  <p className="text-xs font-semibold text-white truncate">{card.title}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  if (!includeHero) {
    return (
      <div
        ref={containerRef}
        style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
        className={`relative w-full ${className}`}
      >
        {floatingNav}
      </div>
    );
  }

  return (
    <section
      ref={containerRef}
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={`relative w-full overflow-hidden rounded-2xl ${
        isMobile ? "min-h-[640px]" : "min-h-[600px] md:min-h-[640px]"
      } flex flex-col justify-between bg-[#151412] ${className}`}
    >
      {/* Shared Architectural Studio Photographic Hero Backdrop */}
      <img
        src={heroImageUrl}
        alt={`${brandName} architectural hero photography`}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-transparent via-black/25 to-black/70 pointer-events-none"
      />

      {/* Pinned Floating Navigation Overlay (Stays at Top without pushing Hero) */}
      <div className="absolute top-0 inset-x-0 z-40">{floatingNav}</div>

      {/* Identical Shared Architectural Hero Section: Title + Description + Two Action Buttons */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 sm:px-8 pt-24 pb-12 sm:pb-14">
        <div className="max-w-[780px] mx-auto">
          <h1
            style={{ color: inkColor }}
            className={`${
              isMobile
                ? "text-[36px] leading-[1.03]"
                : "text-[44px] sm:text-[56px] lg:text-[64px] leading-[1.02]"
            } font-semibold tracking-[-0.035em] [text-wrap:balance] drop-shadow-sm`}
          >
            {heroTitle}
          </h1>
          <p
            style={{ color: inkColor }}
            className={`mt-4 sm:mt-5 opacity-85 ${
              isMobile ? "text-[14.5px] max-w-[320px]" : "text-[16px] sm:text-[18px] max-w-[580px]"
            } mx-auto leading-[1.55] font-normal`}
          >
            {heroDescription}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate?.(primaryCtaLabel, "#projects")}
              style={{ backgroundColor: inkColor }}
              className="min-h-[44px] px-6 py-2.5 rounded-full text-[#141311] text-sm font-semibold hover:brightness-105 transition-all whitespace-nowrap shrink-0 shadow-lg shadow-black/25"
            >
              {primaryCtaLabel}
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.(secondaryCtaLabel, "#consultation")}
              style={{ color: inkColor, borderColor: "rgba(250, 246, 240, 0.36)" }}
              className="min-h-[44px] px-6 py-2.5 rounded-full border bg-black/25 backdrop-blur-md text-sm font-medium hover:bg-black/45 transition-all whitespace-nowrap shrink-0"
            >
              {secondaryCtaLabel}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TopMorphingNavigation;
