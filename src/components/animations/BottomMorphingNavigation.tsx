import { useState, useRef, useEffect, useCallback } from "react";
import heroArchStudioImg from "@/assets/images/hero_open_sky_arch_1796489806915.jpg";
import navArchResidencesImg from "@/assets/images/nav_arch_residences_1796481751465.jpg";
import navArchInteriorsImg from "@/assets/images/nav_arch_interiors_1796481752452.jpg";

export interface BottomMorphNavLink {
  label: string;
  description: string;
  href: string;
}

export interface BottomMorphNavHighlight {
  id: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
  href: string;
}

export interface BottomMorphingNavigationProps {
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
  links?: BottomMorphNavLink[];
  highlights?: [BottomMorphNavHighlight, BottomMorphNavHighlight];
  includeHero?: boolean;
  forceMobile?: boolean;
  onNavigate?: (label: string, href: string) => void;
  className?: string;
}

export const DEFAULT_BOTTOM_MORPH_LINKS: BottomMorphNavLink[] = [
  { label: "Residences", description: "Coastal limestone homes & courtyard villas", href: "#residences" },
  { label: "Cultural", description: "Museums, libraries & acoustic halls", href: "#cultural" },
  { label: "Interiors", description: "Tactile walnut joinery & stone rooms", href: "#interiors" },
  { label: "Practice", description: "Research, daylighting & studio visits", href: "#practice" },
];

export const DEFAULT_BOTTOM_MORPH_HIGHLIGHTS: [BottomMorphNavHighlight, BottomMorphNavHighlight] = [
  {
    id: "bm-1",
    title: "Sonora Courtyard",
    caption: "Concrete & Travertine",
    image: navArchResidencesImg,
    alt: "Minimalist concrete private residence overlooking courtyard pool",
    href: "#sonora",
  },
  {
    id: "bm-2",
    title: "Milan Material Room",
    caption: "Fluted Walnut & Stone",
    image: navArchInteriorsImg,
    alt: "Architectural studio interior with walnut paneling and travertine island",
    href: "#milan",
  },
];

const BottomLogoMark = ({ color }: { color: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0" aria-hidden="true">
    <rect x="3.5" y="4.5" width="17" height="15" rx="2" stroke={color} strokeWidth="1.8" />
    <path d="M8.5 19.5V11.5C8.5 9.6 10.1 8 12 8C13.9 8 15.5 9.6 15.5 11.5V19.5" stroke={color} strokeWidth="1.8" />
  </svg>
);

const CircleTriggerGlyph = ({ open, color }: { open: boolean; color: string }) => (
  <span className="relative w-4 h-4 flex items-center justify-center" aria-hidden="true">
    {/* Three Lines (Visible when closed) */}
    <span
      className={`absolute inset-0 flex flex-col justify-between py-[2px] items-center transition-all duration-250 ${
        open ? "opacity-0 scale-75 rotate-45" : "opacity-100 scale-100 rotate-0"
      }`}
    >
      <span style={{ backgroundColor: color }} className="w-4 h-[1.7px] rounded-full" />
      <span style={{ backgroundColor: color }} className="w-4 h-[1.7px] rounded-full" />
      <span style={{ backgroundColor: color }} className="w-4 h-[1.7px] rounded-full" />
    </span>

    {/* Clean X Icon (Visible inside circle when menu is open) */}
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke={color}
      strokeWidth="1.9"
      strokeLinecap="round"
      className={`w-3.5 h-3.5 transition-all duration-250 ${
        open ? "opacity-100 scale-100 rotate-0" : "opacity-0 scale-50 -rotate-45"
      }`}
    >
      <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" />
    </svg>
  </span>
);

export const BottomMorphingNavigation = ({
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
  links = DEFAULT_BOTTOM_MORPH_LINKS,
  highlights = DEFAULT_BOTTOM_MORPH_HIGHLIGHTS,
  includeHero = true,
  forceMobile = false,
  onNavigate,
  className = "",
}: BottomMorphingNavigationProps) => {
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
    }, 160);
  }, [clearCloseTimer, pinned]);

  const floatingWidth = isMobile ? "min(352px, calc(100% - 24px))" : "424px";
  const morphEase = reducedMotion
    ? "opacity 140ms ease"
    : "max-height 480ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 380ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 320ms ease";

  const bottomNav = (
    <div className="relative z-40 w-full pb-4 sm:pb-6 px-3 flex justify-center items-end pointer-events-none">
      {/* Bottom-Anchored Capsule Growing UPWARD (flex-col-reverse keeps the trigger bar anchored at bottom) */}
      <div
        onMouseEnter={() => {
          if (expanded) clearCloseTimer();
        }}
        onMouseLeave={scheduleClose}
        style={{
          width: floatingWidth,
          maxHeight: expanded ? (isMobile ? "490px" : "450px") : "56px",
          backgroundColor: barColor,
          color: barTextColor,
          borderRadius: expanded ? "24px" : "28px",
          transition: morphEase,
        }}
        className="pointer-events-auto flex flex-col-reverse overflow-hidden shadow-[0_18px_50px_rgba(0,0,0,0.34)] border border-black/[0.08]"
      >
        {/* Pinned Bottom Bar Row: Logo | Brand Title | Circular Trigger (turns into X when open) */}
        <div className="h-[56px] shrink-0 px-3.5 sm:px-4 grid grid-cols-[1fr_auto_1fr] items-center">
          <div className="justify-self-start flex items-center">
            <button
              type="button"
              onClick={() => onNavigate?.(brandName, "#home")}
              className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-black/[0.05] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30"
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
                <BottomLogoMark color={barTextColor} />
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate?.(brandName, "#home")}
            className="justify-self-center text-[15px] font-semibold tracking-[-0.02em] whitespace-nowrap px-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30"
          >
            {brandName}
          </button>

          {/* Right Circular Button — Opens upward on hover/tap and shows crisp X to close */}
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
                if (expanded && (pinned || lastPointerTypeRef.current === "touch")) {
                  setExpanded(false);
                  setPinned(false);
                } else {
                  setExpanded((prev) => {
                    const next = !prev;
                    setPinned(next);
                    return next;
                  });
                }
              }}
              aria-expanded={expanded}
              aria-label={expanded ? "Close bottom navigation menu" : "Open bottom navigation menu"}
              style={{
                backgroundColor: expanded ? barTextColor : "rgba(20, 19, 17, 0.08)",
              }}
              className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-250 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30 touch-manipulation"
            >
              <CircleTriggerGlyph open={expanded} color={expanded ? barColor : barTextColor} />
            </button>
          </div>
        </div>

        {/* Upward-Grown Menu Content */}
        <div
          style={{
            opacity: expanded ? 1 : 0,
            transform: expanded ? "translate3d(0, 0, 0)" : "translate3d(0, 12px, 0)",
            transition: reducedMotion
              ? "opacity 120ms ease"
              : "opacity 240ms ease 80ms, transform 340ms cubic-bezier(0.22, 1, 0.36, 1) 60ms",
          }}
          className="px-4 sm:px-5 pt-4 sm:pt-5"
        >
          {/* Paired Architectural Preview Cards */}
          <div className="grid grid-cols-2 gap-2.5 mb-3.5">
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

          <nav aria-label="Bottom morphing navigation links" className="space-y-1">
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

          <div className="h-px w-full bg-black/[0.08] mt-3" />
        </div>
      </div>
    </div>
  );

  if (!includeHero) {
    return (
      <div
        ref={containerRef}
        style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
        className={`relative w-full min-h-[460px] flex items-end justify-center ${className}`}
      >
        <div className="w-full">{bottomNav}</div>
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
      {/* Seamless Open-Sky Architectural Hero Photo */}
      <img
        src={heroImageUrl}
        alt={`${brandName} architectural hero photography`}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-transparent via-black/25 to-black/75 pointer-events-none"
      />

      {/* Shared Architectural Hero Content (Title + Description + Two Action Buttons) */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 sm:px-8 pt-12 pb-28">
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

      {/* Bottom Floating Navigation Bar (Overlays Hero bottom & grows upward on trigger) */}
      <div className="absolute bottom-0 inset-x-0 z-40">{bottomNav}</div>
    </section>
  );
};

export default BottomMorphingNavigation;
