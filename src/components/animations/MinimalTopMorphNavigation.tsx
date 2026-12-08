import { useState, useRef, useEffect, useCallback } from "react";
import { User, Sun, Moon } from "lucide-react";
import lookbookOneImg from "@/assets/images/minimal_lookbook_one_1796492047544.jpg";
import lookbookTwoImg from "@/assets/images/minimal_lookbook_two_1796492046059.jpg";
import archResidencesImg from "@/assets/images/nav_arch_residences_1796481751465.jpg";
import archCulturalImg from "@/assets/images/nav_arch_cultural_1796481751969.jpg";
import archInteriorsImg from "@/assets/images/nav_arch_interiors_1796481752452.jpg";
import archPavilionsImg from "@/assets/images/nav_arch_pavilions_1796481752397.jpg";
import studioServicesImg from "@/assets/images/diag_studio_services_1796489807945.jpg";
import studioContactImg from "@/assets/images/diag_studio_contact_1796489808185.jpg";

export interface MinimalMorphLinkItem {
  label: string;
  href: string;
}

export interface MinimalTopMorphNavigationProps {
  brandName?: string;
  logoUrl?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroDescription?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  headerCtaLabel?: string;
  menuLabel?: string;
  defaultTheme?: "light" | "dark";
  primaryLinks?: MinimalMorphLinkItem[];
  legalLinks?: MinimalMorphLinkItem[];
  orbitImages?: string[];
  orbitImageSize?: number;
  includeHero?: boolean;
  transparentBg?: boolean;
  forceMobile?: boolean;
  compactMobileCta?: boolean;
  onNavigate?: (label: string, href: string) => void;
  className?: string;
}

export const DEFAULT_MINIMAL_PRIMARY_LINKS: MinimalMorphLinkItem[] = [
  { label: "PDPs", href: "#pdps" },
  { label: "Products", href: "#products" },
  { label: "Videos", href: "#videos" },
  { label: "Our features", href: "#features" },
];

export const DEFAULT_MINIMAL_LEGAL_LINKS: MinimalMorphLinkItem[] = [
  { label: "Privacy Policy", href: "#privacy" },
  { label: "Terms of Service", href: "#terms" },
  { label: "Cookie Policy", href: "#cookies" },
];

export const DEFAULT_MINIMAL_ORBIT_IMAGES: string[] = [
  lookbookOneImg,
  lookbookTwoImg,
  archResidencesImg,
  archCulturalImg,
  archInteriorsImg,
  archPavilionsImg,
  studioServicesImg,
  studioContactImg,
];

const GeometricCornerMark = ({ color }: { color: string }) => (
  <svg viewBox="0 0 28 28" fill="none" className="w-6 h-6 shrink-0" aria-hidden="true">
    <rect x="3" y="3" width="6.5" height="6.5" fill={color} />
    <rect x="10.5" y="3" width="6.5" height="6.5" fill={color} />
    <rect x="18" y="3" width="6.5" height="6.5" fill={color} />
    <rect x="3" y="10.5" width="6.5" height="6.5" fill={color} />
    <rect x="10.5" y="10.5" width="6.5" height="6.5" rx="3.25" fill={color} />
    <rect x="18" y="10.5" width="6.5" height="6.5" fill={color} />
    <rect x="3" y="18" width="6.5" height="6.5" fill={color} />
    <rect x="10.5" y="18" width="6.5" height="6.5" fill={color} />
  </svg>
);

const PillHamburgerGlyph = ({ open }: { open: boolean }) => (
  <span className="relative w-3.5 h-2.5 flex flex-col justify-between shrink-0" aria-hidden="true">
    <span
      className={`block h-[1.5px] w-full bg-white rounded-full transition-transform duration-300 ${
        open ? "translate-y-[4.25px] rotate-45" : ""
      }`}
    />
    <span
      className={`block h-[1.5px] w-full bg-white rounded-full transition-opacity duration-200 ${
        open ? "opacity-0" : "opacity-100"
      }`}
    />
    <span
      className={`block h-[1.5px] w-full bg-white rounded-full transition-transform duration-300 ${
        open ? "-translate-y-[4.25px] -rotate-45" : ""
      }`}
    />
  </span>
);

export const MinimalTopMorphNavigation = ({
  brandName = "Forma",
  logoUrl = "",
  heroTitle = "Your catalog,",
  heroSubtitle = "instantly re-shot.",
  heroDescription = "Studio lookbook photography, interactive video loops, and high-converting PDPs produced automatically from a single product brief.",
  primaryCtaLabel = "Explore catalog",
  secondaryCtaLabel = "Watch studio reel",
  headerCtaLabel = "Get started",
  menuLabel = "Menu",
  defaultTheme = "light",
  primaryLinks = DEFAULT_MINIMAL_PRIMARY_LINKS,
  legalLinks = DEFAULT_MINIMAL_LEGAL_LINKS,
  orbitImages = DEFAULT_MINIMAL_ORBIT_IMAGES,
  orbitImageSize = 84,
  includeHero = true,
  transparentBg = false,
  forceMobile = false,
  compactMobileCta = false,
  onNavigate,
  className = "",
}: MinimalTopMorphNavigationProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  const [containerWidth, setContainerWidth] = useState(1200);
  const [theme, setTheme] = useState<"light" | "dark">(defaultTheme);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [hoveredLinkKey, setHoveredLinkKey] = useState<string | null>(null);
  const [activeOrbitIdx, setActiveOrbitIdx] = useState<number>(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setTheme(defaultTheme);
  }, [defaultTheme]);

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
  const isLight = theme === "light";

  const surfaceBg = isLight ? "#FAFAFA" : "#0F1013";
  const inkPrimary = isLight ? "#111113" : "#F5F5F7";
  const inkMuted = isLight ? "#6F727A" : "#9CA3AF";
  const hoverSquareColor = isLight ? "#000000" : "#FFFFFF";
  const glassSheetBg = isLight ? "rgba(225, 226, 231, 0.84)" : "rgba(38, 39, 46, 0.84)";
  const glassSheetBorder = isLight ? "rgba(17, 17, 19, 0.08)" : "rgba(255, 255, 255, 0.14)";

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
    }, 170);
  }, [clearCloseTimer, pinned]);

  const tileSize = isMobile ? Math.round(orbitImageSize * 0.65) : orbitImageSize;
  const centerWidth = Math.round(tileSize * 1.18);
  const centerHeight = Math.round(tileSize * 1.36);
  const rx = isMobile ? Math.round(68 + tileSize * 0.74) : Math.round(108 + tileSize * 0.86);
  const ry = isMobile ? Math.round(66 + tileSize * 0.72) : Math.round(100 + tileSize * 0.72);
  const diagX = Math.round(rx * 0.707);
  const diagY = Math.round(ry * 0.707);

  const orbitRingCoords = [
    { x: 0, y: -ry, rot: 0 },
    { x: diagX, y: -diagY, rot: 14 },
    { x: rx, y: 0, rot: -7 },
    { x: diagX, y: diagY, rot: 12 },
    { x: 0, y: ry, rot: 0 },
    { x: -diagX, y: diagY, rot: -12 },
    { x: -rx, y: 0, rot: 7 },
    { x: -diagX, y: -diagY, rot: -14 },
  ];

  const renderPrimaryLink = (item: MinimalMorphLinkItem, idx: number) => {
    const linkKey = `p-${idx}`;
    const isHovered = hoveredLinkKey === linkKey;
    const enterDelay = 80 + idx * 45;
    const exitDelay = Math.max(0, (primaryLinks.length - idx) * 20);

    return (
      <button
        key={linkKey}
        type="button"
        onMouseEnter={() => setHoveredLinkKey(linkKey)}
        onMouseLeave={() => setHoveredLinkKey((prev) => (prev === linkKey ? null : prev))}
        onFocus={() => setHoveredLinkKey(linkKey)}
        onBlur={() => setHoveredLinkKey((prev) => (prev === linkKey ? null : prev))}
        onClick={() => {
          onNavigate?.(item.label, item.href);
          setMenuOpen(false);
          setPinned(false);
        }}
        style={{
          color: inkPrimary,
          opacity: menuOpen ? 1 : 0,
          transform: menuOpen ? "translate3d(0, 0, 0)" : "translate3d(0, 8px, 0)",
          transition: reducedMotion
            ? "opacity 140ms ease"
            : `transform 360ms cubic-bezier(0.22, 1, 0.36, 1) ${
                menuOpen ? enterDelay : exitDelay
              }ms, opacity 260ms ease ${menuOpen ? enterDelay : exitDelay}ms`,
        }}
        className="relative w-full flex items-center text-left min-h-[34px] py-1 focus-visible:outline-none group"
      >
        {/* Solid Pure Black Square (NO white inside) growing beside first letter */}
        <span
          aria-hidden="true"
          style={{
            backgroundColor: hoverSquareColor,
            opacity: isHovered ? 1 : 0,
            transform: isHovered ? "translateY(-50%) scale(1)" : "translateY(-50%) scale(0.08)",
            transition: reducedMotion
              ? "opacity 120ms ease"
              : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease",
          }}
          className="absolute left-0 top-1/2 origin-left w-[12px] h-[12px] rounded-[2.5px] pointer-events-none"
        />

        {/* Text shifts smoothly right to create clean breathing room for the square */}
        <span
          style={{
            transform: isHovered ? "translate3d(19px, 0, 0)" : "translate3d(0, 0, 0)",
            transition: reducedMotion ? "none" : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="text-[14.5px] sm:text-[15.5px] font-medium tracking-[-0.015em] whitespace-nowrap"
        >
          {item.label}
        </span>
      </button>
    );
  };

  return (
    <section
      ref={containerRef}
      style={{
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
        backgroundColor: transparentBg ? "transparent" : surfaceBg,
        color: transparentBg ? "#FFFFFF" : inkPrimary,
        transition: "background-color 300ms ease, color 300ms ease",
      }}
      className={`relative w-full ${transparentBg ? "overflow-visible" : "overflow-hidden rounded-2xl"} ${
        transparentBg
          ? ""
          : includeHero
            ? isMobile
              ? "min-h-[640px]"
              : "min-h-[600px] md:min-h-[640px]"
            : isMobile
              ? "min-h-[360px]"
              : "min-h-[340px]"
      } flex flex-col justify-between ${className}`}
    >
      {/* Top Studio Header: Corner Brand, Centered Menu Pill w/ Glassy Morph Wrap, Right Profile (desktop) + CTA */}
      <header className="relative z-40 w-full px-4 sm:px-7 pt-4 sm:pt-5 flex items-center justify-between">
        {/* Left Corner Logo Image / Geometric Mark */}
        <button
          type="button"
          onClick={() => onNavigate?.(brandName, "#home")}
          className="h-[38px] flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30 rounded-lg shrink-0"
          aria-label={brandName}
        >
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={`${brandName} logo`}
              referrerPolicy="no-referrer"
              className="h-7 w-auto object-contain rounded"
            />
          ) : (
            <GeometricCornerMark color={inkPrimary} />
          )}
        </button>

        {/* FIXED-SIZE CENTERED DARK PILL + STRETCHING GLASSY GRAY MORPH SHEET WRAPPING IT */}
        <div
          onMouseEnter={openMenu}
          onMouseLeave={scheduleClose}
          className="absolute left-1/2 -translate-x-1/2 top-4 sm:top-5 flex flex-col items-center z-40"
        >
          {/* Fixed-size pill (keeps exact compact size inside top of glassy sheet) */}
          <div
            style={{
              boxShadow: "0 8px 24px -6px rgba(0, 0, 0, 0.25)",
            }}
            className={`relative z-20 ${
              isMobile ? "h-[34px] px-2 gap-1.5" : "h-[36px] px-2.5 gap-2.5"
            } rounded-full bg-[#141416] text-white flex items-center border border-white/10`}
          >
            {/* Menu Toggle Area (3 lines + "Menu") */}
            <button
              type="button"
              onPointerDown={(e) => {
                lastPointerTypeRef.current = e.pointerType || "mouse";
              }}
              onClick={() => {
                if (lastPointerTypeRef.current === "touch") {
                  setMenuOpen((p) => !p);
                  setPinned((p) => !p);
                } else {
                  setMenuOpen((p) => {
                    const next = !p;
                    setPinned(next);
                    return next;
                  });
                }
              }}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="flex items-center gap-1.5 sm:gap-2 pl-1 pr-1.5 h-7 rounded-full hover:bg-white/10 transition-colors touch-manipulation"
            >
              <PillHamburgerGlyph open={menuOpen} />
              <span className="text-[11.5px] font-medium tracking-tight text-white/95 whitespace-nowrap">
                {menuLabel}
              </span>
            </button>

            {/* Light / Dark Mode Switch Embedded Inside Pill */}
            <div
              role="group"
              aria-label="Theme toggle"
              className="h-[24px] rounded-full bg-white/10 p-0.5 flex items-center gap-0.5"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setTheme("light");
                }}
                aria-label="Light mode"
                aria-pressed={theme === "light"}
                className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                  theme === "light"
                    ? "bg-white text-[#141416] shadow-sm"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <Sun className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setTheme("dark");
                }}
                aria-label="Dark mode"
                aria-pressed={theme === "dark"}
                className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                  theme === "dark"
                    ? "bg-white text-[#141416] shadow-sm"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <Moon className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Glassy Gray Morph Sheet Wrapping & Stretching Around Fixed Dark Pill */}
          <div
            aria-hidden={!menuOpen}
            style={{
              width: menuOpen ? (isMobile ? "220px" : "234px") : isMobile ? "158px" : "172px",
              opacity: menuOpen ? 1 : 0,
              transform: menuOpen ? "translate3d(0, 0, 0) scale(1)" : "translate3d(0, -6px, 0) scale(0.95)",
              maxHeight: menuOpen ? "360px" : "44px",
              backgroundColor: glassSheetBg,
              borderColor: glassSheetBorder,
              backdropFilter: "blur(22px)",
              WebkitBackdropFilter: "blur(22px)",
              transition: reducedMotion
                ? "opacity 160ms ease"
                : "width 440ms cubic-bezier(0.22, 1, 0.36, 1), max-height 480ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease",
              boxShadow: menuOpen
                ? "0 24px 48px -12px rgba(0, 0, 0, 0.18)"
                : "none",
            }}
            className={`absolute top-[-5px] z-10 overflow-hidden rounded-[22px] border px-4 pb-4 pt-[52px] ${
              menuOpen ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            {/* Tiny Upper Caption */}
            <p
              style={{
                color: inkMuted,
                opacity: menuOpen ? 0.7 : 0,
                transition: "opacity 240ms ease 60ms",
              }}
              className="text-[9.5px] font-semibold uppercase tracking-[0.14em] mb-1.5"
            >
              {menuLabel}
            </p>

            {/* Staggered Primary Links */}
            <nav aria-label="Minimal morph navigation links" className="flex flex-col items-start">
              {primaryLinks.map((item, idx) => renderPrimaryLink(item, idx))}
            </nav>

            {/* Hairline Divider */}
            <div
              style={{
                backgroundColor: isLight ? "rgba(17,17,19,0.09)" : "rgba(255,255,255,0.12)",
                opacity: menuOpen ? 1 : 0,
                transition: "opacity 280ms ease 180ms",
              }}
              className="my-3 h-px w-full"
            />

            {/* Secondary Policy Links Appearing Sequentially */}
            <div className="flex flex-col items-start gap-1">
              {legalLinks.map((item, idx) => {
                const enterDelay = 190 + idx * 40;
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => {
                      onNavigate?.(item.label, item.href);
                      setMenuOpen(false);
                      setPinned(false);
                    }}
                    style={{
                      color: inkMuted,
                      opacity: menuOpen ? 1 : 0,
                      transform: menuOpen ? "translate3d(0, 0, 0)" : "translate3d(0, 6px, 0)",
                      transition: reducedMotion
                        ? "opacity 140ms ease"
                        : `transform 320ms cubic-bezier(0.22, 1, 0.36, 1) ${
                            menuOpen ? enterDelay : 0
                          }ms, opacity 240ms ease ${menuOpen ? enterDelay : 0}ms`,
                    }}
                    className="text-[11px] font-medium hover:underline underline-offset-2 text-left"
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Corner: Profile Icon (desktop) + CTA Pill Button */}
        <div className="relative z-30 h-[38px] flex items-center gap-2 shrink-0">
          {!isMobile && (
            <button
              type="button"
              onClick={() => onNavigate?.("Account", "#account")}
              aria-label="Profile account"
              style={{
                backgroundColor: isLight ? "rgba(17,17,19,0.06)" : "rgba(255,255,255,0.1)",
                color: inkPrimary,
              }}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:scale-105 transition-transform shrink-0"
            >
              <User className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate?.(headerCtaLabel, "#start")}
            style={{
              backgroundColor: isLight ? "#141416" : "#FFFFFF",
              color: isLight ? "#FFFFFF" : "#111113",
            }}
            aria-label={headerCtaLabel}
            className={`${
              isMobile ? "h-7 px-3 text-[10.5px]" : "h-8 px-3.5 text-[11.5px]"
            } rounded-full font-semibold tracking-tight hover:opacity-90 transition-opacity whitespace-nowrap shrink-0`}
          >
            {headerCtaLabel}
          </button>
        </div>
      </header>

      {/* Studio Editorial Hero + Interactive Lookbook Ring */}
      {includeHero ? (
        <div className="relative flex-1 flex flex-col justify-between px-5 sm:px-8 pt-6 pb-6 sm:pb-8">
          {/* Centered Sculptural Lookbook Ring */}
          <div
            style={{ minHeight: isMobile ? `${Math.max(290, ry * 2 + tileSize + 24)}px` : `${Math.max(380, ry * 2 + tileSize + 28)}px` }}
            className="relative flex-1 flex items-center justify-center"
          >
            <div className="relative flex items-center justify-center">
              {/* Center focal thumbnail preview */}
              <div
                style={{
                  width: `${centerWidth}px`,
                  height: `${centerHeight}px`,
                  borderColor: isLight ? "rgba(17,17,19,0.09)" : "rgba(255,255,255,0.14)",
                }}
                className="rounded-xl overflow-hidden border shadow-md bg-black/5 transition-all duration-300"
              >
                <img
                  src={orbitImages[activeOrbitIdx % orbitImages.length] || lookbookOneImg}
                  alt="Active studio frame"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* 8 Lookbook Satellite Cards Orbiting */}
              {orbitRingCoords.map((pos, idx) => {
                const imgSrc = orbitImages[idx % orbitImages.length] || lookbookOneImg;
                const isActive = activeOrbitIdx === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onMouseEnter={() => setActiveOrbitIdx(idx)}
                    onClick={() => setActiveOrbitIdx(idx)}
                    aria-label={`Preview lookbook shot ${idx + 1}`}
                    style={{
                      width: `${tileSize}px`,
                      height: `${tileSize}px`,
                      transform: `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(${pos.rot}deg) scale(${
                        isActive ? 1.1 : 1
                      })`,
                      borderColor: isLight ? "rgba(17,17,19,0.1)" : "rgba(255,255,255,0.16)",
                    }}
                    className={`absolute ${
                      isMobile ? "rounded-[12px]" : "rounded-[16px]"
                    } overflow-hidden border shadow-md transition-transform duration-300 bg-neutral-200 focus-visible:outline-none`}
                  >
                    <img
                      src={imgSrc}
                      alt={`Lookbook tile ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lower Editorial Title + Description + Two Action Buttons */}
          <div
            className={`relative z-10 flex ${
              isMobile ? "flex-col items-start gap-4" : "items-end justify-between gap-6"
            }`}
          >
            <div>
              <h1
                className={`${
                  isMobile ? "text-[30px]" : "text-[38px] sm:text-[44px] lg:text-[48px]"
                } font-semibold tracking-[-0.03em] leading-[1.03] [text-wrap:balance]`}
              >
                <span className="block">{heroTitle}</span>
                <span style={{ color: inkMuted }} className="block font-medium">
                  {heroSubtitle}
                </span>
              </h1>
              <p
                style={{ color: inkMuted }}
                className={`mt-2.5 ${
                  isMobile ? "text-[13px] max-w-[310px]" : "text-[14.5px] max-w-[460px]"
                } leading-[1.55]`}
              >
                {heroDescription}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate?.(primaryCtaLabel, "#catalog")}
                style={{
                  backgroundColor: isLight ? "#141416" : "#FFFFFF",
                  color: isLight ? "#FFFFFF" : "#111113",
                }}
                className="min-h-[42px] px-5 py-2 rounded-full text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                {primaryCtaLabel}
              </button>
              <button
                type="button"
                onClick={() => onNavigate?.(secondaryCtaLabel, "#reel")}
                style={{
                  color: inkPrimary,
                  borderColor: isLight ? "rgba(17,17,19,0.18)" : "rgba(255,255,255,0.22)",
                }}
                className="min-h-[42px] px-5 py-2 rounded-full border text-xs sm:text-sm font-medium hover:opacity-80 transition-opacity whitespace-nowrap shrink-0"
              >
                {secondaryCtaLabel}
              </button>
            </div>
          </div>
        </div>
      ) : transparentBg ? null : (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-12">
          <p style={{ color: inkMuted }} className="text-[11px] uppercase tracking-[0.18em] mb-1.5">
            Navbar-Only Canvas
          </p>
          <p style={{ color: inkMuted }} className="text-sm max-w-sm">
            Hover the centered dark <span style={{ color: inkPrimary }} className="font-semibold">{menuLabel}</span> pill to expand the frosted glass sheet or click Sun/Moon inside the pill to switch themes live.
          </p>
        </div>
      )}
    </section>
  );
};

export default MinimalTopMorphNavigation;
