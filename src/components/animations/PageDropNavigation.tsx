import { useState, useRef, useEffect, useCallback } from "react";
import pageDropSeaImg from "@/assets/images/page_drop_sea_1796492044299.jpg";
import pageDropEvergreenImg from "@/assets/images/page_drop_evergreen_1796492045022.jpg";
import pageDropUrbanImg from "@/assets/images/page_drop_urban_1796492045312.jpg";
import pageDropRareImg from "@/assets/images/page_drop_rare_1796492045545.jpg";

export interface PageDropCardItem {
  id: string;
  title: string;
  description: string;
  cardColor: string;
  imageUrl: string;
  href: string;
}

export interface PageDropNavigationProps {
  brandName?: string;
  logoUrl?: string;
  heroImageUrl?: string;
  heroTitle?: string;
  heroDescription?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  menuLabel?: string;
  closeLabel?: string;
  stageBgColor?: string;
  heroBgColor?: string;
  inkColor?: string;
  accentColor?: string;
  cards?: PageDropCardItem[];
  includeHero?: boolean;
  forceMobile?: boolean;
  onNavigate?: (label: string, href: string) => void;
  className?: string;
}

export const DEFAULT_PAGEDROP_CARDS: PageDropCardItem[] = [
  {
    id: "by-the-sea",
    title: "By The Sea",
    description: "Coastal Marina & waterfront residences",
    cardColor: "#1A2B4C",
    imageUrl: pageDropSeaImg,
    href: "#by-the-sea",
  },
  {
    id: "evergreen",
    title: "Evergreen",
    description: "Golf Reserve, parks & forest vistas",
    cardColor: "#2E5242",
    imageUrl: pageDropEvergreenImg,
    href: "#evergreen",
  },
  {
    id: "urban-living",
    title: "Urban Living",
    description: "City center & skyline penthouses",
    cardColor: "#251B2E",
    imageUrl: pageDropUrbanImg,
    href: "#urban-living",
  },
  {
    id: "rare-gems",
    title: "Rare Gems",
    description: "One-of-a-kind architectural editions",
    cardColor: "#181A20",
    imageUrl: pageDropRareImg,
    href: "#rare-gems",
  },
];

const StudioMonogram = ({ color, compact = false }: { color: string; compact?: boolean }) => (
  <span className="inline-flex items-center gap-1" aria-hidden="true">
    <svg
      viewBox="0 0 24 14"
      fill="none"
      className={compact ? "w-4 h-2.5 shrink-0" : "w-5 h-3 shrink-0"}
    >
      <path
        d="M1 7H9M9 7L6.5 4.5M9 7L6.5 9.5"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 2H17.5C19 2 20 2.9 20 4.3C20 5.5 19.2 6.3 18 6.6L20.3 12H18.1L16.1 7H14.8V12H13V2ZM14.8 3.6V5.5H17.1C17.9 5.5 18.2 5.1 18.2 4.5C18.2 3.9 17.9 3.6 17.1 3.6H14.8Z"
        fill={color}
      />
    </svg>
  </span>
);

export const PageDropNavigation = ({
  brandName = "REALESTATE",
  logoUrl = "",
  heroImageUrl = pageDropSeaImg,
  heroTitle = "Living Life Elevated",
  heroDescription = "Curated coastal villas, forest estates, and rare skyline residences shaped around natural light and calm geometry.",
  primaryCtaLabel = "Explore residences",
  secondaryCtaLabel = "Private viewing",
  menuLabel = "Menu",
  closeLabel = "Close",
  stageBgColor = "#EAEDF2",
  heroBgColor = "#FAFAFC",
  inkColor = "#141824",
  accentColor = "#1A2B4C",
  cards = DEFAULT_PAGEDROP_CARDS,
  includeHero = true,
  forceMobile = false,
  onNavigate,
  className = "",
}: PageDropNavigationProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1200);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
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
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isMobile = forceMobile || containerWidth < 768;

  const toggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  const surfaceTransition = reducedMotion
    ? "opacity 160ms ease"
    : "transform 600ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 520ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 500ms ease";

  const headlineWords = heroTitle.trim().split(/\s+/);
  const leftHeadline =
    headlineWords.length > 1 ? headlineWords.slice(0, Math.ceil(headlineWords.length / 2)).join(" ") : heroTitle;
  const rightHeadline =
    headlineWords.length > 1 ? headlineWords.slice(Math.ceil(headlineWords.length / 2)).join(" ") : "";

  return (
    <section
      ref={containerRef}
      style={{
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
        backgroundColor: stageBgColor,
      }}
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
      {/* BACKGROUND REVEAL STAGE: 4 Vertical Architectural Page Cards Appearing Above Miniature Website */}
      <div
        aria-hidden={!menuOpen}
        className={`absolute inset-x-0 top-0 z-10 px-4 sm:px-8 pt-4 sm:pt-7 ${
          isMobile ? "bottom-[164px]" : "bottom-[168px]"
        } flex flex-col justify-between ${menuOpen ? "pointer-events-auto" : "pointer-events-none"}`}
      >
        {/* Top Utility Strip in Reveal Stage */}
        <div
          style={{
            opacity: menuOpen ? 1 : 0,
            transform: menuOpen ? "translate3d(0, 0, 0)" : "translate3d(0, -10px, 0)",
            transition: reducedMotion ? "opacity 140ms ease" : "transform 420ms ease, opacity 280ms ease",
          }}
          className="flex items-center justify-between mb-3"
        >
          <span
            style={{ color: inkColor }}
            className="text-[11px] font-semibold uppercase tracking-[0.16em] opacity-60"
          >
            Collections
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            style={{ color: inkColor, borderColor: "rgba(20, 24, 36, 0.14)" }}
            className="min-h-[34px] px-3.5 rounded-full border bg-white/85 backdrop-blur-sm text-xs font-semibold shadow-sm hover:bg-white transition-colors"
          >
            {closeLabel}
          </button>
        </div>

        {/* 4 Destination Cards Appearing One By One */}
        <div
          className={`flex-1 min-h-0 ${
            isMobile
              ? "grid grid-cols-2 gap-2.5"
              : "grid grid-cols-4 gap-3.5 lg:gap-4"
          }`}
        >
          {cards.slice(0, 4).map((card, idx) => {
            const isHovered = hoveredCardId === card.id;
            const enterDelay = 110 + idx * 75;
            const exitDelay = (3 - idx) * 25;

            return (
              <button
                key={card.id}
                type="button"
                onMouseEnter={() => setHoveredCardId(card.id)}
                onMouseLeave={() => setHoveredCardId((p) => (p === card.id ? null : p))}
                onClick={() => {
                  onNavigate?.(card.title, card.href);
                  setMenuOpen(false);
                }}
                style={{
                  opacity: menuOpen ? 1 : 0,
                  transform: menuOpen
                    ? isHovered
                      ? "translate3d(0, -4px, 0) scale(1.01)"
                      : "translate3d(0, 0, 0) scale(1)"
                    : "translate3d(0, -26px, 0) scale(0.95)",
                  transition: reducedMotion
                    ? "opacity 160ms ease"
                    : `transform 520ms cubic-bezier(0.22, 1, 0.36, 1) ${
                        menuOpen && !isHovered ? enterDelay : !menuOpen ? exitDelay : 0
                      }ms, opacity 340ms ease ${menuOpen ? enterDelay : exitDelay}ms, box-shadow 260ms ease`,
                  boxShadow: isHovered
                    ? "0 18px 34px -10px rgba(15, 23, 42, 0.28)"
                    : "0 10px 22px -12px rgba(15, 23, 42, 0.16)",
                }}
                className="group relative flex flex-col overflow-hidden rounded-[6px] bg-white text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/40"
              >
                {/* Upper Solid Colored Brand Area (~64% height) */}
                <div
                  style={{ backgroundColor: card.cardColor }}
                  className="relative flex-[1.75] w-full p-3 sm:p-4 flex flex-col justify-between overflow-hidden"
                >
                  {/* Top-left logo / monogram */}
                  <div className="flex items-center justify-between">
                    {logoUrl ? (
                      <img
                        src={logoUrl}
                        alt={brandName}
                        referrerPolicy="no-referrer"
                        className="h-3.5 w-auto object-contain brightness-200"
                      />
                    ) : (
                      <StudioMonogram color="#FFFFFF" compact={isMobile} />
                    )}
                  </div>

                  {/* Lower row: short description left + vertical rotated title right */}
                  <div className="flex items-end justify-between gap-2 pt-2">
                    <p
                      className={`${
                        isMobile ? "text-[9.5px] leading-[1.3] max-w-[78px]" : "text-[11px] leading-[1.35] max-w-[116px]"
                      } text-white/75 font-normal`}
                    >
                      {card.description}
                    </p>
                    <span
                      style={{
                        writingMode: "vertical-rl",
                        transform: "rotate(180deg)",
                      }}
                      className={`${
                        isMobile ? "text-[14px]" : "text-[18px] lg:text-[21px]"
                      } font-medium tracking-[-0.02em] text-white whitespace-nowrap select-none leading-none`}
                    >
                      {card.title}
                    </span>
                  </div>
                </div>

                {/* Bottom Architectural Photo Slice (~36% height) */}
                <div className="relative flex-1 w-full overflow-hidden bg-slate-200">
                  <img
                    src={card.imageUrl}
                    alt={card.title}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover transition-transform duration-500 ${
                      isHovered ? "scale-105" : "scale-100"
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* WHOLE WEBSITE SURFACE — Uniformly Scales & Drops Smoothly So Upper Hero Stays Crisp */}
      <div
        onClick={() => {
          if (menuOpen) setMenuOpen(false);
        }}
        style={{
          backgroundColor: heroBgColor,
          transformOrigin: "top center",
          transform: menuOpen
            ? isMobile
              ? "translate3d(0, 76%, 0) scale(0.56)"
              : "translate3d(0, 77%, 0) scale(0.46)"
            : "translate3d(0, 0, 0) scale(1)",
          borderRadius: menuOpen ? "18px" : "0px",
          transition: surfaceTransition,
          boxShadow: menuOpen
            ? "0 -12px 36px -10px rgba(15, 23, 42, 0.22), 0 0 0 1px rgba(15, 23, 42, 0.08)"
            : "none",
        }}
        className={`relative z-20 w-full ${
          includeHero
            ? isMobile
              ? "min-h-[640px]"
              : "min-h-[600px] md:min-h-[640px]"
            : isMobile
            ? "min-h-[540px]"
            : "min-h-[520px]"
        } flex flex-col justify-between overflow-hidden ${menuOpen ? "cursor-pointer" : ""}`}
      >
        {/* Top Clean Minimal Light Navbar */}
        <header className="relative z-30 w-full px-5 sm:px-9 pt-5 sm:pt-7 flex items-center justify-between">
          {/* Left Corner: Logo */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (menuOpen) {
                setMenuOpen(false);
              } else {
                onNavigate?.(brandName, "#home");
              }
            }}
            className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/30 rounded"
            aria-label={brandName}
          >
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={`${brandName} logo`}
                referrerPolicy="no-referrer"
                className="h-6 w-auto object-contain"
              />
            ) : (
              <StudioMonogram color={inkColor} />
            )}
          </button>

          {/* Center Fixed Brand Wordmark */}
          <span
            style={{ color: inkColor }}
            className="text-[11px] sm:text-xs font-bold tracking-[0.22em] uppercase select-none pointer-events-none"
          >
            {brandName}
          </span>

          {/* Right Menu Trigger — Clean Text Without Trailing Dot */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleMenu();
            }}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Restore full page" : "Open dropped page navigation"}
            style={{ color: inkColor }}
            className="min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-tight hover:bg-black/[0.05] transition-colors flex items-center touch-manipulation"
          >
            <span>{menuOpen ? closeLabel : menuLabel}</span>
          </button>
        </header>

        {/* Studio Light Hero Content */}
        {includeHero ? (
          <div className="relative z-10 flex-1 flex flex-col items-center justify-start text-center px-5 sm:px-10 pt-16 sm:pt-24 pb-10">
            {/* Editorial Split Display Lockup With Architectural Thumbnail */}
            <div
              className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5 max-w-[820px] ${
                isMobile ? "mb-4" : "mb-5"
              }`}
            >
              <span
                style={{ color: inkColor }}
                className={`${
                  isMobile ? "text-[30px]" : "text-[42px] sm:text-[52px] lg:text-[58px]"
                } font-semibold tracking-[-0.03em] leading-[1.05]`}
              >
                {leftHeadline}
              </span>

              <span className="inline-block w-14 h-14 sm:w-20 sm:h-20 rounded-xl overflow-hidden shadow-md border border-black/10 shrink-0 align-middle">
                <img
                  src={heroImageUrl}
                  alt={`${brandName} showcase`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover select-none pointer-events-none"
                />
              </span>

              {rightHeadline && (
                <span
                  style={{ color: inkColor }}
                  className={`${
                    isMobile ? "text-[30px]" : "text-[42px] sm:text-[52px] lg:text-[58px]"
                  } font-semibold tracking-[-0.03em] leading-[1.05]`}
                >
                  {rightHeadline}
                </span>
              )}
            </div>

            <p
              style={{ color: inkColor }}
              className={`opacity-70 ${
                isMobile ? "text-[13.5px] max-w-[300px]" : "text-[15.5px] sm:text-[16.5px] max-w-[540px]"
              } leading-[1.58] font-normal`}
            >
              {heroDescription}
            </p>

            {/* Two Crisp CTA Buttons */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate?.(primaryCtaLabel, "#residences");
                }}
                style={{ backgroundColor: accentColor }}
                className="min-h-[44px] px-6 py-2.5 rounded-full text-white text-sm font-semibold hover:brightness-110 transition-all whitespace-nowrap shrink-0 shadow-md shadow-slate-900/15"
              >
                {primaryCtaLabel}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate?.(secondaryCtaLabel, "#viewing");
                }}
                style={{ color: inkColor, borderColor: "rgba(20, 24, 36, 0.2)" }}
                className="min-h-[44px] px-6 py-2.5 rounded-full border bg-white/80 text-sm font-medium hover:bg-white transition-all whitespace-nowrap shrink-0"
              >
                {secondaryCtaLabel}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-12 text-slate-500">
            <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400 mb-1.5">
              Navbar-Only Canvas
            </p>
            <p className="text-sm text-slate-600 max-w-sm">
              Click <span style={{ color: inkColor }} className="font-semibold">{menuLabel}</span> at top right to shrink the website downward and cascade the 4 destination cards above it.
            </p>
          </div>
        )}

        {/* Bottom Architectural Strip inside Hero Surface */}
        <div
          style={{ color: inkColor, borderColor: "rgba(20, 24, 36, 0.08)" }}
          className="px-5 sm:px-9 py-3.5 border-t flex items-center justify-between text-[11px] opacity-60"
        >
          <span>Curated Portfolio</span>
          <span>04 Signature Collections</span>
        </div>
      </div>
    </section>
  );
};

export default PageDropNavigation;
