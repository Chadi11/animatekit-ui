import { useState, useRef, useEffect, useCallback } from "react";
import heroArchStudioImg from "@/assets/images/hero_open_sky_arch_1796489806915.jpg";
import heroAtriumStudioImg from "@/assets/images/hero_arch_studio_1796481750945.jpg";
import navArchResidencesImg from "@/assets/images/nav_arch_residences_1796481751465.jpg";
import navArchCulturalImg from "@/assets/images/nav_arch_cultural_1796481751969.jpg";
import navArchInteriorsImg from "@/assets/images/nav_arch_interiors_1796481752452.jpg";
import navArchPavilionsImg from "@/assets/images/nav_arch_pavilions_1796481752397.jpg";

export interface MorphNavGalleryCard {
  id: string;
  title: string;
  location: string;
  image: string;
  alt: string;
  href: string;
}

export interface MorphNavCategory {
  id: string;
  label: string;
  subtitle: string;
  links: { label: string; href: string }[];
  gallery: [MorphNavGalleryCard, MorphNavGalleryCard];
}

export interface MorphingNavigationProps {
  brandName?: string;
  logoUrl?: string;
  heroImageUrl?: string;
  heroTitle?: string;
  heroDescription?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  menuLabel?: string;
  inkColor?: string;
  menuSurfaceColor?: string;
  morphDurationMs?: number;
  categories?: MorphNavCategory[];
  includeHero?: boolean;
  forceMobile?: boolean;
  onNavigate?: (label: string, href: string) => void;
  className?: string;
}

export const DEFAULT_ARCHITECTURAL_HERO = heroArchStudioImg;

export const DEFAULT_MORPH_NAV_CATEGORIES: MorphNavCategory[] = [
  {
    id: "residences",
    label: "Residences",
    subtitle: "Private villas & courtyard retreats shaped from raw limestone and cedar.",
    links: [
      { label: "Desert Limestone House", href: "#residences-desert" },
      { label: "Pacific Courtyard Villa", href: "#residences-pacific" },
      { label: "Monolith Timber Residence", href: "#residences-timber" },
      { label: "All Private Commissions", href: "#residences-all" },
    ],
    gallery: [
      {
        id: "res-1",
        title: "Sonora Courtyard Villa",
        location: "Scottsdale",
        image: navArchResidencesImg,
        alt: "Board-formed concrete private villa overlooking calm courtyard pool",
        href: "#sonora-villa",
      },
      {
        id: "res-2",
        title: "Highland Timber Retreat",
        location: "Aspen",
        image: navArchPavilionsImg,
        alt: "Charred cedar cantilevered cliff residence at dusk",
        href: "#highland-retreat",
      },
    ],
  },
  {
    id: "cultural",
    label: "Cultural",
    subtitle: "Civic galleries, serene museums, and public gathering pavilions.",
    links: [
      { label: "Skylight Atrium Museum", href: "#cultural-atrium" },
      { label: "Kyoto Sound Sanctuary", href: "#cultural-sound" },
      { label: "Civic Library Annex", href: "#cultural-library" },
      { label: "Exhibition Masterplans", href: "#cultural-exhibitions" },
    ],
    gallery: [
      {
        id: "cul-1",
        title: "Kunsthalle Rotunda",
        location: "Basel",
        image: navArchCulturalImg,
        alt: "Sculptural curved concrete museum atrium bathed in skylight beams",
        href: "#kunsthalle-rotunda",
      },
      {
        id: "cul-2",
        title: "Nordic Reflection Hall",
        location: "Oslo",
        image: heroAtriumStudioImg,
        alt: "Steel and limestone pavilion glowing over reflective water court",
        href: "#nordic-hall",
      },
    ],
  },
  {
    id: "interiors",
    label: "Interiors",
    subtitle: "Tactile walnut millwork, travertine plinths, and daylight composition.",
    links: [
      { label: "Fluted Walnut Suites", href: "#interiors-walnut" },
      { label: "Travertine Kitchens", href: "#interiors-travertine" },
      { label: "Acoustic Libraries", href: "#interiors-libraries" },
      { label: "Material Archive", href: "#interiors-materials" },
    ],
    gallery: [
      {
        id: "int-1",
        title: "Atelier Travertine Room",
        location: "Milan",
        image: navArchInteriorsImg,
        alt: "Minimalist studio interior with fluted walnut cabinetry and travertine island",
        href: "#atelier-travertine",
      },
      {
        id: "int-2",
        title: "Courtyard Gallery Wing",
        location: "Lisbon",
        image: navArchResidencesImg,
        alt: "Sunlit limestone walkway and natural timber ceiling soffit",
        href: "#courtyard-wing",
      },
    ],
  },
  {
    id: "pavilions",
    label: "Pavilions",
    subtitle: "Off-grid mountain shelters and cantilevered glass observation volumes.",
    links: [
      { label: "Ridge Glass Cabin", href: "#pavilions-ridge" },
      { label: "Fjord Bathhouse", href: "#pavilions-bathhouse" },
      { label: "Vineyard Tasting Hall", href: "#pavilions-vineyard" },
      { label: "Studio Research Lab", href: "#pavilions-lab" },
    ],
    gallery: [
      {
        id: "pav-1",
        title: "Skye Cliff Pavilion",
        location: "Scotland",
        image: navArchPavilionsImg,
        alt: "Cantilevered glass pavilion perched on misty mountain ridge",
        href: "#skye-pavilion",
      },
      {
        id: "pav-2",
        title: "Atrium Light Study",
        location: "Zurich",
        image: navArchCulturalImg,
        alt: "Architectural light and shadow patterns across concrete curves",
        href: "#atrium-study",
      },
    ],
  },
];

const ArchitecturalMark = ({ color }: { color: string }) => (
  <svg viewBox="0 0 32 32" fill="none" className="w-7 h-7 shrink-0" aria-hidden="true">
    <rect x="4" y="6" width="24" height="20" rx="2" stroke={color} strokeWidth="1.9" />
    <path d="M11 26V14.5C11 11.7 13.2 9.5 16 9.5C18.8 9.5 21 11.7 21 14.5V26" stroke={color} strokeWidth="1.9" />
    <line x1="4" y1="26" x2="28" y2="26" stroke={color} strokeWidth="1.9" />
  </svg>
);

const MenuGlyph = ({ open, color }: { open: boolean; color: string }) => (
  <span className="relative w-4 h-3.5 flex flex-col justify-between items-center" aria-hidden="true">
    <span
      style={{ backgroundColor: color }}
      className={`w-4 h-[1.7px] rounded-full transition-transform duration-300 ${
        open ? "translate-y-[6px] rotate-45" : ""
      }`}
    />
    <span
      style={{ backgroundColor: color }}
      className={`w-4 h-[1.7px] rounded-full transition-opacity duration-200 ${
        open ? "opacity-0" : "opacity-100"
      }`}
    />
    <span
      style={{ backgroundColor: color }}
      className={`w-4 h-[1.7px] rounded-full transition-transform duration-300 ${
        open ? "-translate-y-[6px] -rotate-45" : ""
      }`}
    />
  </span>
);

export const MorphingNavigation = ({
  brandName = "Atelier Kanso",
  logoUrl = "",
  heroImageUrl = heroArchStudioImg,
  heroTitle = "Spaces shaped by quiet light",
  heroDescription = "Architectural environments crafted from raw stone, warm timber, and measured daylight for contemporary living and cultural institutions.",
  primaryCtaLabel = "Explore projects",
  secondaryCtaLabel = "Book studio visit",
  menuLabel = "Menu",
  inkColor = "#FAF6F0",
  menuSurfaceColor = "#151412",
  morphDurationMs = 460,
  categories = DEFAULT_MORPH_NAV_CATEGORIES,
  includeHero = true,
  forceMobile = false,
  onNavigate,
  className = "",
}: MorphingNavigationProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const morphTimerRef = useRef<number | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  const [containerWidth, setContainerWidth] = useState(1200);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState(categories[0]?.id ?? "residences");
  const [morphingStage, setMorphingStage] = useState<"idle" | "compressing" | "blooming">("idle");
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
        setPinnedOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(
    () => () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      if (morphTimerRef.current) window.clearTimeout(morphTimerRef.current);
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
    if (pinnedOpen || lastPointerTypeRef.current === "touch") return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setMenuOpen(false);
    }, 170);
  }, [clearCloseTimer, pinnedOpen]);

  // Clicking a link inside the open menu triggers an organic re-morph and swaps in the new architectural gallery
  const handleSelectCategory = useCallback(
    (categoryId: string) => {
      if (categoryId === activeCategoryId) return;
      if (morphTimerRef.current) window.clearTimeout(morphTimerRef.current);

      if (reducedMotion) {
        setActiveCategoryId(categoryId);
        return;
      }

      setMorphingStage("compressing");
      const phaseDelay = Math.max(120, Math.round(morphDurationMs * 0.34));
      morphTimerRef.current = window.setTimeout(() => {
        setActiveCategoryId(categoryId);
        setMorphingStage("blooming");
        morphTimerRef.current = window.setTimeout(() => {
          setMorphingStage("idle");
        }, Math.max(200, Math.round(morphDurationMs * 0.6)));
      }, phaseDelay);
    },
    [activeCategoryId, morphDurationMs, reducedMotion]
  );

  const activeCategory = categories.find((c) => c.id === activeCategoryId) ?? categories[0];

  const handleCloseMenu = useCallback(() => {
    clearCloseTimer();
    setPinnedOpen(false);
    setMenuOpen(false);
  }, [clearCloseTimer]);

  const panelRadius =
    morphingStage === "compressing" ? "34px" : isMobile ? "22px" : "24px";
  const panelTransform = !menuOpen
    ? "translate3d(0, -14px, 0) scale(0.92)"
    : morphingStage === "compressing"
    ? "translate3d(0, 4px, 0) scale(0.975)"
    : "translate3d(0, 0, 0) scale(1)";

  const navContent = (
    <div className="relative z-30 w-full">
      {/* Transparent Overlay Top Header (Zero solid bar; sits directly over hero image) */}
      <header className="relative z-40 w-full max-w-[1260px] mx-auto px-4 sm:px-8 pt-4 sm:pt-6 pb-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        {/* Corner Logo (No trigger behavior) */}
        <div className="justify-self-start flex items-center">
          <button
            type="button"
            onClick={() => onNavigate?.(brandName, "#home")}
            className="flex items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 min-w-[40px] min-h-[40px]"
            aria-label={brandName}
          >
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={`${brandName} logo`}
                referrerPolicy="no-referrer"
                className="w-8 h-8 object-contain rounded"
              />
            ) : (
              <ArchitecturalMark color={inkColor} />
            )}
          </button>
        </div>

        {/* Centered Brand Text Wordmark (Fixed Center) */}
        <button
          type="button"
          onClick={() => onNavigate?.(brandName, "#home")}
          style={{ color: inkColor }}
          className="justify-self-center text-[16px] sm:text-[19px] font-semibold tracking-[-0.025em] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded px-2 py-1"
        >
          {brandName}
        </button>

        {/* Right Side: Menu Text + Circular Three-Line Trigger (ONLY trigger for opening menu) */}
        <div
          className="justify-self-end flex items-center gap-2.5 sm:gap-3"
          onMouseLeave={scheduleClose}
        >
          <span
            style={{ color: inkColor }}
            className="hidden sm:inline text-[12px] font-medium uppercase tracking-[0.14em] opacity-90 select-none pointer-events-none whitespace-nowrap"
          >
            {menuOpen ? "Close" : menuLabel}
          </span>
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
                setPinnedOpen((prev) => !prev);
              } else {
                setMenuOpen((prev) => {
                  const next = !prev;
                  setPinnedOpen(next);
                  return next;
                });
              }
            }}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            style={{
              backgroundColor: menuOpen ? inkColor : "rgba(20, 19, 17, 0.42)",
              borderColor: menuOpen ? inkColor : "rgba(250, 246, 240, 0.36)",
            }}
            className="w-11 h-11 rounded-full border backdrop-blur-md flex items-center justify-center shrink-0 transition-all duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 touch-manipulation"
          >
            <MenuGlyph open={menuOpen} color={menuOpen ? "#141311" : inkColor} />
          </button>
        </div>
      </header>

      {/* Morphed Editorial Overlay Menu (Originates smoothly from the Menu Circle) */}
      <div
        onMouseEnter={clearCloseTimer}
        onMouseLeave={scheduleClose}
        className={`absolute left-3 right-3 sm:left-8 sm:right-8 top-[68px] sm:top-[82px] z-30 max-w-[1196px] mx-auto ${
          menuOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <div
          style={{
            backgroundColor: menuSurfaceColor,
            borderRadius: panelRadius,
            transform: panelTransform,
            opacity: menuOpen ? 1 : 0,
            transition: reducedMotion
              ? "opacity 160ms ease"
              : `transform ${morphDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${Math.round(
                  morphDurationMs * 0.65
                )}ms ease, border-radius ${morphDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`,
          }}
          className="origin-top-right overflow-hidden border border-[#FAF6F0]/14 shadow-[0_32px_90px_rgba(0,0,0,0.55)] backdrop-blur-xl text-[#FAF6F0]"
        >
          <div
            className={`p-4 sm:p-7 grid ${
              isMobile ? "grid-cols-1 gap-5 max-h-[520px] overflow-y-auto" : "grid-cols-[290px_1fr] lg:grid-cols-[330px_1fr] gap-8"
            }`}
          >
            {/* Left Column: Morphing Links Switcher */}
            <div className="flex flex-col justify-between gap-4">
              <div>
                <p className="text-[11px] font-medium text-[#FAF6F0]/55 tracking-wide mb-2.5">
                  Select a discipline to morph gallery
                </p>
                <nav
                  aria-label="Morphing navigation sections"
                  className={isMobile ? "flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar" : "space-y-1"}
                >
                  {categories.map((cat, idx) => {
                    const isSelected = cat.id === activeCategory.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleSelectCategory(cat.id)}
                        className={
                          isMobile
                            ? `min-h-[42px] px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                                isSelected
                                  ? "bg-[#FAF6F0] text-[#141311]"
                                  : "bg-[#FAF6F0]/8 text-[#FAF6F0]/80 hover:bg-[#FAF6F0]/14"
                              }`
                            : `w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all duration-200 ${
                                isSelected
                                  ? "bg-[#FAF6F0] text-[#141311] shadow-sm"
                                  : "text-[#FAF6F0]/85 hover:bg-[#FAF6F0]/8 hover:text-[#FAF6F0]"
                              }`
                        }
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`text-[11px] font-mono tabular-nums ${
                              isSelected ? "opacity-60" : "opacity-45"
                            }`}
                          >
                            0{idx + 1}.
                          </span>
                          <span className="text-sm font-semibold truncate">{cat.label}</span>
                        </span>
                        {!isMobile && (
                          <svg
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                              isSelected ? "translate-x-0.5" : "opacity-40"
                            }`}
                            aria-hidden="true"
                          >
                            <path d="M5 3.5L9.5 8 5 12.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Active Discipline Links */}
              <div className="pt-3 border-t border-[#FAF6F0]/10">
                <p className="text-xs text-[#FAF6F0]/65 leading-relaxed mb-3">{activeCategory.subtitle}</p>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                  {activeCategory.links.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        onNavigate?.(`${activeCategory.label} → ${item.label}`, item.href);
                        handleCloseMenu();
                      }}
                      className="text-left py-1.5 text-xs text-[#FAF6F0]/85 hover:text-white hover:underline underline-offset-4 truncate min-h-[36px]"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Morphed Architectural Imagery Showcase */}
            <div className={`grid ${isMobile ? "grid-cols-2 gap-2.5" : "grid-cols-2 gap-4"} items-stretch`}>
              {activeCategory.gallery.map((card, cardIdx) => {
                const isCompressing = morphingStage === "compressing";
                const imgTransform = !menuOpen
                  ? "translate3d(0, 18px, 0) scale(0.92)"
                  : isCompressing
                  ? "translate3d(0, 8px, 0) scale(0.94)"
                  : "translate3d(0, 0, 0) scale(1)";

                return (
                  <button
                    key={`${activeCategory.id}-${card.id}`}
                    type="button"
                    onClick={() => {
                      onNavigate?.(card.title, card.href);
                      handleCloseMenu();
                    }}
                    style={{
                      opacity: menuOpen && !isCompressing ? 1 : 0,
                      transform: imgTransform,
                      transition: reducedMotion
                        ? "opacity 140ms ease"
                        : `transform ${Math.round(morphDurationMs * 0.9)}ms cubic-bezier(0.22, 1, 0.36, 1) ${
                            cardIdx * 55
                          }ms, opacity ${Math.round(morphDurationMs * 0.55)}ms ease ${cardIdx * 55}ms`,
                    }}
                    className={`group relative rounded-[16px] overflow-hidden bg-[#22201D] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF6F0] ${
                      isMobile ? "aspect-[3/4]" : "aspect-[4/3] lg:aspect-[5/4] min-h-[240px]"
                    }`}
                  >
                    <img
                      src={card.image}
                      alt={card.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute inset-x-3 sm:inset-x-4 bottom-3 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#FAF6F0]/70 font-medium truncate">{card.location}</p>
                        <p className="text-sm sm:text-base font-semibold text-[#FAF6F0] truncate">
                          {card.title}
                        </p>
                      </div>
                      <span className="w-8 h-8 rounded-full bg-[#FAF6F0] text-[#141311] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:translate-x-0.5">
                        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.9" className="w-3.5 h-3.5" aria-hidden="true">
                          <path d="M5.5 3.5L10 8l-4.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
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
        {navContent}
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
      {/* Full-Bleed Architectural Studio Photo Backdrop (No flat solid hero color) */}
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

      {navContent}

      {/* Shared Clean Hero Section: Title + Description + Two Action Buttons */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 sm:px-8 pt-6 pb-12 sm:pb-14">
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

export default MorphingNavigation;
