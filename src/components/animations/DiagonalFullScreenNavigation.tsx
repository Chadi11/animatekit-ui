import { useState, useRef, useEffect, useCallback } from "react";
import heroOpenSkyImg from "@/assets/images/hero_open_sky_arch_1796489806915.jpg";
import diagServicesImg from "@/assets/images/diag_studio_services_1796489807945.jpg";
import navArchResidencesImg from "@/assets/images/nav_arch_residences_1796481751465.jpg";
import navArchCulturalImg from "@/assets/images/nav_arch_cultural_1796481751969.jpg";
import navArchInteriorsImg from "@/assets/images/nav_arch_interiors_1796481752452.jpg";

export interface DiagonalMenuLinkItem {
  id: string;
  label: string;
  subtitle: string;
  href: string;
  image?: string;
  imageAlt?: string;
  caption?: string;
  isContact?: boolean;
}

export interface DiagonalContactDetails {
  phone: string;
  instagram: string;
  linkedin: string;
  email: string;
}

export interface DiagonalFullScreenNavigationProps {
  brandName?: string;
  logoUrl?: string;
  heroImageUrl?: string;
  heroTitle?: string;
  heroDescription?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  menuLabel?: string;
  closeLabel?: string;
  inkColor?: string;
  menuSurfaceColor?: string;
  staggerDelayMs?: number;
  contactDetails?: DiagonalContactDetails;
  links?: DiagonalMenuLinkItem[];
  includeHero?: boolean;
  forceMobile?: boolean;
  onNavigate?: (label: string, href: string) => void;
  className?: string;
}

export const DEFAULT_DIAGONAL_CONTACT: DiagonalContactDetails = {
  phone: "+1 (415) 890-4420",
  instagram: "@atelierkanso",
  linkedin: "linkedin.com/company/atelier-kanso",
  email: "studio@atelierkanso.com",
};

export const DEFAULT_DIAGONAL_LINKS: DiagonalMenuLinkItem[] = [
  {
    id: "services",
    label: "Services",
    subtitle: "Architectural masterplanning & spatial feasibility",
    href: "#services",
    image: diagServicesImg,
    imageAlt: "Architects examining stone and timber scale models in sunlit studio workshop",
    caption: "Atelier Workshop · Concept to Delivery",
  },
  {
    id: "projects",
    label: "Projects",
    subtitle: "Built residences, civic galleries & pavilions",
    href: "#projects",
    image: navArchResidencesImg,
    imageAlt: "Board-formed concrete courtyard residence overlooking serene reflecting pool",
    caption: "Sonora Limestone Residence · Scottsdale",
  },
  {
    id: "cultural",
    label: "Cultural",
    subtitle: "Museums, sound sanctuaries & public commons",
    href: "#cultural",
    image: navArchCulturalImg,
    imageAlt: "Curved concrete museum atrium illuminated by diffused natural skylights",
    caption: "Kunsthalle Rotunda · Basel",
  },
  {
    id: "interiors",
    label: "Interiors",
    subtitle: "Fluted walnut joinery, travertine & acoustic detail",
    href: "#interiors",
    image: navArchInteriorsImg,
    imageAlt: "Minimalist walnut millwork studio interior with honed stone monolith island",
    caption: "Milan Material Suite · Via Brera",
  },
  {
    id: "contact",
    label: "Contact",
    subtitle: "Studio commissions & direct channels",
    href: "#contact",
    isContact: true,
  },
];

const CornerLogoGlyph = ({ color }: { color: string }) => (
  <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 shrink-0" aria-hidden="true">
    <rect x="4" y="6" width="28" height="24" rx="2.5" stroke={color} strokeWidth="1.9" />
    <path d="M12.5 30V16.5C12.5 13.4 14.9 11 18 11C21.1 11 23.5 13.4 23.5 16.5V30" stroke={color} strokeWidth="1.9" />
    <line x1="4" y1="30" x2="32" y2="30" stroke={color} strokeWidth="1.9" />
  </svg>
);

export const DiagonalFullScreenNavigation = ({
  brandName = "Atelier Kanso",
  logoUrl = "",
  heroImageUrl = heroOpenSkyImg,
  heroTitle = "Spaces shaped by quiet light",
  heroDescription = "Architectural environments crafted from raw stone, warm timber, and measured daylight for contemporary living and cultural institutions.",
  primaryCtaLabel = "Explore projects",
  secondaryCtaLabel = "Book studio visit",
  menuLabel = "Menu",
  closeLabel = "Close",
  inkColor = "#FAF6F0",
  menuSurfaceColor = "#141312",
  staggerDelayMs = 120,
  contactDetails = DEFAULT_DIAGONAL_CONTACT,
  links = DEFAULT_DIAGONAL_LINKS,
  includeHero = true,
  forceMobile = false,
  onNavigate,
  className = "",
}: DiagonalFullScreenNavigationProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  const [containerWidth, setContainerWidth] = useState(1200);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [contactRevealSeed, setContactRevealSeed] = useState(0);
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
        setMenuOpen(false);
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
    setMenuOpen(true);
  }, [clearCloseTimer]);

  const scheduleClose = useCallback(() => {
    if (pinned || lastPointerTypeRef.current === "touch") return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setMenuOpen(false);
    }, 180);
  }, [clearCloseTimer, pinned]);

  const activeLink = links[activeIndex] ?? links[0];
  const isContactHovered = Boolean(activeLink?.isContact || activeLink?.id === "contact");
  const photoLinks = links.filter((l) => !l.isContact && l.image);

  const selectMenuIndex = (idx: number) => {
    if (idx !== activeIndex) {
      setActiveIndex(idx);
      if (links[idx]?.isContact || links[idx]?.id === "contact") {
        setContactRevealSeed((s) => s + 1);
      }
    }
  };

  // Entire website departs completely off-stage diagonally so only the full menu screen stays visible
  const heroDiagonalTransform = menuOpen
    ? "translate3d(105%, 105%, 0) scale(0.84)"
    : "translate3d(0, 0, 0) scale(1)";

  const menuDiagonalTransform = menuOpen
    ? "translate3d(0, 0, 0) scale(1)"
    : "translate3d(-14%, -12%, 0) scale(0.95)";

  const diagonalTransition = reducedMotion
    ? "opacity 160ms ease"
    : "transform 580ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease";

  const logoMorphTransition = reducedMotion
    ? "opacity 140ms ease"
    : "opacity 360ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1)";

  const contactItems = [
    { label: "Phone", value: contactDetails.phone, href: `tel:${contactDetails.phone.replace(/[^+\d]/g, "")}` },
    { label: "Instagram", value: contactDetails.instagram, href: "#instagram" },
    { label: "LinkedIn", value: contactDetails.linkedin, href: "#linkedin" },
    { label: "Email", value: contactDetails.email, href: `mailto:${contactDetails.email}` },
  ];

  return (
    <section
      ref={containerRef}
      style={{
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
        backgroundColor: menuSurfaceColor,
      }}
      onMouseLeave={scheduleClose}
      className={`relative w-full overflow-hidden rounded-2xl ${
        includeHero
          ? isMobile
            ? "min-h-[640px]"
            : "min-h-[600px] md:min-h-[640px]"
          : isMobile
          ? "min-h-[540px]"
          : "min-h-[520px]"
      } ${className}`}
    >
      <style>{`
        @keyframes diagContactItemIn {
          0% { opacity: 0; transform: translate3d(0, 14px, 0); }
          100% { opacity: 1; transform: translate3d(0, 0, 0); }
        }
      `}</style>

      {/* Top Floating Corner Controls: Morphing Corner Logo (Image -> Wordmark) & Right Menu/Close Trigger */}
      <header className="absolute top-0 inset-x-0 z-40 px-5 sm:px-8 pt-5 sm:pt-7 flex items-center justify-between pointer-events-none">
        <button
          type="button"
          onClick={() => onNavigate?.(brandName, "#home")}
          onMouseEnter={() => {
            if (menuOpen) clearCloseTimer();
          }}
          className="pointer-events-auto relative h-10 min-w-[140px] flex items-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-lg"
          aria-label={brandName}
        >
          {/* Resting Corner Image Logo */}
          <span
            style={{
              opacity: menuOpen ? 0 : 1,
              transform: menuOpen ? "translate3d(0, -10px, 0) scale(0.84)" : "translate3d(0, 0, 0) scale(1)",
              transition: logoMorphTransition,
            }}
            className="absolute left-0 flex items-center"
          >
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={`${brandName} logo mark`}
                referrerPolicy="no-referrer"
                className="w-8 h-8 object-contain rounded"
              />
            ) : (
              <CornerLogoGlyph color={inkColor} />
            )}
          </span>

          {/* Morphed Wordmark Logo Text */}
          <span
            style={{
              color: inkColor,
              opacity: menuOpen ? 1 : 0,
              transform: menuOpen ? "translate3d(0, 0, 0) scale(1)" : "translate3d(0, 10px, 0) scale(0.92)",
              transition: logoMorphTransition,
            }}
            className="text-[18px] sm:text-[21px] font-semibold tracking-[-0.03em] whitespace-nowrap"
          >
            {brandName}
          </span>
        </button>

        {/* Top-Right Text Menu Trigger */}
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
              setMenuOpen((prev) => !prev);
              setPinned((prev) => !prev);
            } else {
              setMenuOpen((prev) => {
                const next = !prev;
                setPinned(next);
                return next;
              });
            }
          }}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close diagonal menu" : "Open diagonal menu"}
          style={{ color: inkColor }}
          className="pointer-events-auto min-h-[44px] px-3 py-1.5 flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.16em] whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-full touch-manipulation"
        >
          <span>{menuOpen ? closeLabel : menuLabel}</span>
        </button>
      </header>

      {/* LAYER 1: Full-Viewport Diagonal Menu (Only visible layer when open) */}
      <div
        onMouseEnter={clearCloseTimer}
        style={{
          opacity: menuOpen ? 1 : 0,
          transform: menuDiagonalTransform,
          transition: diagonalTransition,
        }}
        className={`absolute inset-0 z-20 pt-24 sm:pt-28 px-5 sm:px-10 pb-10 flex flex-col justify-center ${
          menuOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <div
          className={`w-full max-w-[1060px] mx-auto grid ${
            isMobile
              ? "grid-cols-1 content-start gap-6"
              : "grid-cols-[minmax(240px,340px)_1fr] items-center gap-12 lg:gap-16"
          }`}
        >
          {/* Vertical Stacked Menu Links — Distinct Fast One-by-One Stagger + Animated Underline */}
          <nav aria-label="Diagonal full-screen links" className="flex flex-col items-start gap-2">
            {links.map((item, idx) => {
              const isActive = idx === activeIndex;
              const enterDelay = 70 + idx * staggerDelayMs;
              const exitDelay = Math.max(0, (links.length - 1 - idx) * Math.round(staggerDelayMs * 0.45));
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => selectMenuIndex(idx)}
                  onFocus={() => selectMenuIndex(idx)}
                  onClick={() => {
                    selectMenuIndex(idx);
                    onNavigate?.(item.label, item.href);
                    if (isMobile && !item.isContact) {
                      setMenuOpen(false);
                      setPinned(false);
                    }
                  }}
                  style={{
                    color: inkColor,
                    opacity: menuOpen ? 1 : 0,
                    transform: menuOpen ? "translate3d(0, 0, 0)" : "translate3d(-16px, 24px, 0)",
                    transition: reducedMotion
                      ? "opacity 140ms ease"
                      : `transform 340ms cubic-bezier(0.22, 1, 0.36, 1) ${
                          menuOpen ? enterDelay : exitDelay
                        }ms, opacity 260ms ease ${menuOpen ? enterDelay : exitDelay}ms`,
                  }}
                  className="group relative py-1.5 text-left min-h-[44px] flex flex-col justify-center focus-visible:outline-none"
                >
                  <span
                    className={`${
                      isMobile ? "text-[28px]" : "text-[38px] lg:text-[46px]"
                    } font-semibold tracking-[-0.03em] leading-[1.08] transition-opacity duration-200 ${
                      isActive ? "opacity-100" : "opacity-60 group-hover:opacity-100"
                    }`}
                  >
                    {item.label}
                  </span>
                  <span
                    style={{ backgroundColor: inkColor }}
                    className={`mt-1.5 block h-[2px] w-full origin-left rounded-full transition-transform duration-300 ease-out ${
                      isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Right Slot: Architectural Image Card OR Sequential Contact Info Cascade */}
          <div className="w-full max-w-[440px]">
            {isContactHovered ? (
              <div
                key={`contact-${contactRevealSeed}`}
                className="rounded-2xl border border-white/12 bg-white/[0.04] p-6 sm:p-8 flex flex-col justify-center min-h-[260px] sm:min-h-[310px]"
              >
                <p
                  style={{ color: inkColor }}
                  className="text-xs uppercase tracking-[0.16em] opacity-55 mb-5 font-medium"
                >
                  Direct Contact
                </p>
                <div className="space-y-4">
                  {contactItems.map((detail, dIdx) => (
                    <button
                      key={detail.label}
                      type="button"
                      onClick={() => onNavigate?.(`${detail.label}: ${detail.value}`, detail.href)}
                      style={{
                        color: inkColor,
                        animation: reducedMotion
                          ? "none"
                          : `diagContactItemIn 340ms cubic-bezier(0.22, 1, 0.36, 1) ${dIdx * staggerDelayMs}ms both`,
                      }}
                      className="w-full flex items-baseline justify-between gap-4 border-b border-white/10 pb-2.5 text-left group hover:border-white/35 transition-colors"
                    >
                      <span className="text-xs opacity-55 shrink-0">{detail.label}</span>
                      <span className="text-sm sm:text-base font-medium truncate group-hover:underline underline-offset-4">
                        {detail.value}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeLink && (
                <div
                  style={{
                    opacity: menuOpen ? 1 : 0,
                    transform: menuOpen ? "translate3d(0, 0, 0) scale(1)" : "translate3d(-16px, -12px, 0) scale(0.95)",
                    transition: reducedMotion
                      ? "opacity 160ms ease"
                      : "transform 480ms cubic-bezier(0.22, 1, 0.36, 1) 110ms, opacity 360ms ease 110ms",
                  }}
                  className="w-full"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate?.(activeLink.label, activeLink.href);
                      setMenuOpen(false);
                      setPinned(false);
                    }}
                    className={`group relative w-full ${
                      isMobile ? "aspect-[16/10]" : "aspect-[4/3]"
                    } rounded-2xl overflow-hidden bg-[#22201D] border border-white/10 shadow-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF6F0]`}
                  >
                    {photoLinks.map((item) => (
                      <img
                        key={item.id}
                        src={item.image}
                        alt={item.imageAlt ?? item.label}
                        referrerPolicy="no-referrer"
                        className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-out ${
                          item.id === activeLink.id ? "opacity-100 scale-100" : "opacity-0 scale-105"
                        } group-hover:scale-[1.04]`}
                      />
                    ))}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute inset-x-4 bottom-3.5">
                      <p className="text-[11px] text-[#FAF6F0]/75 font-medium truncate">{activeLink.caption}</p>
                      <p className="text-sm sm:text-base font-semibold text-[#FAF6F0] truncate mt-0.5">
                        {activeLink.subtitle}
                      </p>
                    </div>
                  </button>
                </div>
              )
            )}
          </div>
        </div>
      </div>

      {/* LAYER 2: Whole Website Container — Moves Completely Off-Stage Diagonally */}
      <div
        style={{
          transform: heroDiagonalTransform,
          opacity: menuOpen ? 0 : 1,
          borderRadius: menuOpen ? "24px" : "0px",
          transition: diagonalTransition,
        }}
        className={`relative z-30 w-full h-full ${
          includeHero
            ? isMobile
              ? "min-h-[640px]"
              : "min-h-[600px] md:min-h-[640px]"
            : isMobile
            ? "min-h-[540px]"
            : "min-h-[520px]"
        } flex flex-col justify-between overflow-hidden bg-[#151412] ${
          menuOpen ? "pointer-events-none" : "pointer-events-auto"
        }`}
      >
        {includeHero ? (
          <>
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

            <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 sm:px-8 pt-20 pb-12 sm:pb-14">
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
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-16 bg-gradient-to-br from-[#1C1B19] to-[#11100F] text-[#FAF6F0]/70">
            <p className="text-xs uppercase tracking-[0.18em] text-[#FAF6F0]/50 mb-2">Interactive Page Surface</p>
            <p className="text-base font-medium text-[#FAF6F0]/85 max-w-sm">
              Hover or tap <span className="text-[#FAF6F0] font-semibold">{menuLabel}</span> in the corner to sweep this viewport completely diagonally.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default DiagonalFullScreenNavigation;
