import { useState, useRef, useEffect, useCallback } from "react";
import heroDarkIndustrialImg from "@/assets/images/hero_push_drawer_dark_1796489807659.jpg";

export interface PushDownLinkItem {
  label: string;
  href: string;
}

export interface PushDownDrawerNavigationProps {
  brandName?: string;
  logoUrl?: string;
  heroImageUrl?: string;
  heroTitle?: string;
  heroDescription?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  menuLabel?: string;
  accentColor?: string;
  drawerBgColor?: string;
  inkColor?: string;
  columnOneLinks?: PushDownLinkItem[];
  columnTwoLinks?: PushDownLinkItem[];
  utilityCtaLabel?: string;
  utilityCtaHref?: string;
  includeHero?: boolean;
  forceMobile?: boolean;
  onNavigate?: (label: string, href: string) => void;
  className?: string;
}

export const DEFAULT_PUSHDOWN_COL1: PushDownLinkItem[] = [
  { label: "Our Services", href: "#services" },
  { label: "Technology", href: "#technology" },
  { label: "Safety", href: "#safety" },
];

export const DEFAULT_PUSHDOWN_COL2: PushDownLinkItem[] = [
  { label: "About us", href: "#about" },
  { label: "Blog", href: "#blog" },
  { label: "Contact", href: "#contact" },
];

const BoxedBrandMark = ({ brandName, color }: { brandName: string; color: string }) => (
  <span
    style={{ borderColor: "rgba(255,255,255,0.28)", color }}
    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[5px] border bg-black/35 backdrop-blur-sm text-[11px] font-semibold tracking-[0.06em] uppercase whitespace-nowrap"
  >
    <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="12" height="12" rx="1.5" stroke={color} strokeWidth="1.5" />
      <rect x="5" y="5" width="6" height="6" rx="0.8" fill={color} />
    </svg>
    <span>{brandName}</span>
  </span>
);

const CircleMenuTriggerGlyph = ({ open, inkColor }: { open: boolean; inkColor: string }) => (
  <span className="relative w-3.5 h-3.5 flex items-center justify-center" aria-hidden="true">
    <svg
      viewBox="0 0 14 14"
      fill="none"
      stroke={open ? "#FFFFFF" : inkColor}
      strokeWidth="1.8"
      strokeLinecap="round"
      className={`w-3.5 h-3.5 transition-transform duration-300 ease-out ${
        open ? "rotate-45" : "rotate-0"
      }`}
    >
      <path d="M7 2.2V11.8M2.2 7H11.8" />
    </svg>
  </span>
);

export const PushDownDrawerNavigation = ({
  brandName = "Kanso Infra",
  logoUrl = "",
  heroImageUrl = heroDarkIndustrialImg,
  heroTitle = "Your trusted partner in modern engineering",
  heroDescription = "Precision underground excavation, structural fabrication, and industrial safety systems engineered for demanding environments.",
  primaryCtaLabel = "Our services",
  secondaryCtaLabel = "Contact team",
  menuLabel = "Menu",
  accentColor = "#FF5B1F",
  drawerBgColor = "#0C0C0E",
  inkColor = "#F5F5F7",
  columnOneLinks = DEFAULT_PUSHDOWN_COL1,
  columnTwoLinks = DEFAULT_PUSHDOWN_COL2,
  utilityCtaLabel = "Join the Team",
  utilityCtaHref = "#careers",
  includeHero = true,
  forceMobile = false,
  onNavigate,
  className = "",
}: PushDownDrawerNavigationProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  const [containerWidth, setContainerWidth] = useState(1200);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [language, setLanguage] = useState<"En" | "Es">("En");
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
        setDrawerOpen(false);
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
  const drawerPushDistance = isMobile ? 276 : 240;

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openDrawer = useCallback(() => {
    clearCloseTimer();
    setDrawerOpen(true);
  }, [clearCloseTimer]);

  const scheduleClose = useCallback(() => {
    if (pinned || lastPointerTypeRef.current === "touch") return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setDrawerOpen(false);
    }, 180);
  }, [clearCloseTimer, pinned]);

  const drawerTransition = reducedMotion
    ? "opacity 160ms ease"
    : "transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease";

  const renderAnimatedLink = (item: PushDownLinkItem, linkKey: string, staggerIndex: number) => {
    const isHovered = hoveredKey === linkKey;
    const enterDelay = 90 + staggerIndex * 45;
    const exitDelay = Math.max(0, (6 - staggerIndex) * 20);

    return (
      <button
        key={linkKey}
        type="button"
        onMouseEnter={() => setHoveredKey(linkKey)}
        onMouseLeave={() => setHoveredKey((prev) => (prev === linkKey ? null : prev))}
        onFocus={() => setHoveredKey(linkKey)}
        onBlur={() => setHoveredKey((prev) => (prev === linkKey ? null : prev))}
        onClick={() => {
          onNavigate?.(item.label, item.href);
        }}
        style={{
          color: inkColor,
          opacity: drawerOpen ? 1 : 0,
          transform: drawerOpen ? "translate3d(0, 0, 0)" : "translate3d(0, 12px, 0)",
          transition: reducedMotion
            ? "opacity 140ms ease"
            : `transform 420ms cubic-bezier(0.22, 1, 0.36, 1) ${
                drawerOpen ? enterDelay : exitDelay
              }ms, opacity 300ms ease ${drawerOpen ? enterDelay : exitDelay}ms`,
        }}
        className="relative flex items-center text-left min-h-[34px] py-1 pr-2 focus-visible:outline-none group"
      >
        {/* Expanding Orange Rounded Square (scales cleanly from small beside first letter) */}
        <span
          aria-hidden="true"
          style={{
            backgroundColor: accentColor,
            opacity: isHovered ? 1 : 0,
            transform: isHovered ? "translateY(-50%) scale(1)" : "translateY(-50%) scale(0.15)",
            transition: reducedMotion
              ? "opacity 120ms ease"
              : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease",
          }}
          className="absolute left-0 top-1/2 origin-left w-[18px] h-[18px] rounded-[4px] flex items-center justify-center pointer-events-none shadow-sm"
        >
          <span className="w-1.5 h-1.5 rounded-[1px] bg-white/95" />
        </span>

        {/* Link Label smoothly slides right to open space for the orange square */}
        <span
          style={{
            transform: isHovered ? "translate3d(26px, 0, 0)" : "translate3d(0, 0, 0)",
            transition: reducedMotion ? "none" : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className={`${
            isMobile ? "text-[14.5px]" : "text-[16px] lg:text-[17px]"
          } font-semibold tracking-[-0.015em] whitespace-nowrap transition-opacity ${
            isHovered ? "opacity-100" : "opacity-90 group-hover:opacity-100"
          }`}
        >
          {item.label}
        </span>
      </button>
    );
  };

  return (
    <section
      ref={containerRef}
      onMouseLeave={scheduleClose}
      style={{
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
        backgroundColor: drawerBgColor,
      }}
      className={`relative w-full overflow-hidden rounded-2xl ${
        includeHero
          ? isMobile
            ? "min-h-[640px]"
            : "min-h-[600px] md:min-h-[640px]"
          : isMobile
          ? "min-h-[340px]"
          : "min-h-[300px]"
      } ${className}`}
    >
      {/* Top Floating Bar Always Anchored Above Both Drawer & Website */}
      <header
        onMouseEnter={() => {
          if (drawerOpen) clearCloseTimer();
        }}
        className="absolute top-0 inset-x-0 z-40 px-4 sm:px-8 pt-4 sm:pt-6 flex items-center justify-between pointer-events-none"
      >
        <button
          type="button"
          onClick={() => onNavigate?.(brandName, "#home")}
          className="pointer-events-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded"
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
            <BoxedBrandMark brandName={brandName} color={inkColor} />
          )}
        </button>

        {/* Right Side: Menu label + Circular Trigger (Orange when Open) */}
        <div className="pointer-events-auto flex items-center gap-2.5">
          <span
            style={{ color: inkColor }}
            className="text-[11.5px] font-medium tracking-[0.04em] opacity-85 select-none pointer-events-none"
          >
            {menuLabel}
          </span>
          <button
            type="button"
            onPointerDown={(e) => {
              lastPointerTypeRef.current = e.pointerType || "mouse";
            }}
            onMouseEnter={() => {
              if (lastPointerTypeRef.current !== "touch") openDrawer();
            }}
            onClick={() => {
              if (lastPointerTypeRef.current === "touch") {
                setDrawerOpen((prev) => !prev);
                setPinned((prev) => !prev);
              } else {
                setDrawerOpen((prev) => {
                  const next = !prev;
                  setPinned(next);
                  return next;
                });
              }
            }}
            aria-expanded={drawerOpen}
            aria-label={drawerOpen ? "Close push-down drawer" : "Open push-down drawer"}
            style={{
              backgroundColor: drawerOpen ? accentColor : "rgba(255, 255, 255, 0.12)",
              borderColor: drawerOpen ? accentColor : "rgba(255, 255, 255, 0.42)",
            }}
            className="w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 touch-manipulation"
          >
            <CircleMenuTriggerGlyph open={drawerOpen} inkColor={inkColor} />
          </button>
        </div>
      </header>

      {/* UNDERNEATH TOP DRAWER LAYER (Exposed cleanly as whole website slides downward) */}
      <div
        onMouseEnter={clearCloseTimer}
        style={{ height: `${drawerPushDistance}px`, backgroundColor: drawerBgColor }}
        className={`absolute top-0 inset-x-0 z-10 px-5 sm:px-8 pt-[72px] sm:pt-[86px] pb-6 flex flex-col justify-center ${
          drawerOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <div
          className={`w-full max-w-[1040px] ${
            isMobile
              ? "grid grid-cols-2 gap-x-5 gap-y-4 items-start"
              : "grid grid-cols-[1fr_1fr_1fr] gap-8 items-start"
          }`}
        >
          {/* Column 1 */}
          <nav aria-label="Primary drawer column" className="flex flex-col items-start">
            {columnOneLinks.map((item, idx) => renderAnimatedLink(item, `c1-${idx}`, idx))}
          </nav>

          {/* Column 2 */}
          <nav aria-label="Secondary drawer column" className="flex flex-col items-start">
            {columnTwoLinks.map((item, idx) =>
              renderAnimatedLink(item, `c2-${idx}`, columnOneLinks.length + idx)
            )}
          </nav>

          {/* Column 3: Utility CTA + Language Switch + Social Icons */}
          <div
            style={{
              color: inkColor,
              opacity: drawerOpen ? 1 : 0,
              transform: drawerOpen ? "translate3d(0, 0, 0)" : "translate3d(0, 12px, 0)",
              transition: reducedMotion
                ? "opacity 140ms ease"
                : `transform 420ms cubic-bezier(0.22, 1, 0.36, 1) ${
                    drawerOpen ? 260 : 0
                  }ms, opacity 300ms ease ${drawerOpen ? 260 : 0}ms`,
            }}
            className={`${isMobile ? "col-span-2 flex items-center justify-between flex-wrap gap-3 pt-2 border-t border-white/10" : "flex flex-col items-start gap-2"}`}
          >
            <button
              type="button"
              onClick={() => onNavigate?.(utilityCtaLabel, utilityCtaHref)}
              className="text-[15px] sm:text-[16px] font-semibold tracking-[-0.01em] hover:opacity-80 transition-opacity text-left"
            >
              {utilityCtaLabel}
            </button>

            <div className="flex items-center gap-2.5 text-sm font-semibold">
              {(["En", "Es"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  style={{ color: language === lang ? accentColor : inkColor }}
                  className={`transition-colors ${language === lang ? "opacity-100" : "opacity-75 hover:opacity-100"}`}
                >
                  {lang}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              {[
                { label: "LinkedIn", mark: "in" },
                { label: "Instagram", mark: "ig" },
                { label: "Facebook", mark: "f" },
              ].map((social) => (
                <button
                  key={social.label}
                  type="button"
                  aria-label={social.label}
                  onClick={() => onNavigate?.(social.label, `#${social.label.toLowerCase()}`)}
                  className="w-6 h-6 rounded-[4px] bg-[#F5F5F7] text-[#0C0C0E] text-[10px] font-bold flex items-center justify-center hover:scale-105 transition-transform"
                >
                  {social.mark}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* WHOLE WEBSITE SURFACE — Slides Smoothly Downward to Reveal Drawer */}
      <div
        onClick={() => {
          if (drawerOpen) {
            setDrawerOpen(false);
            setPinned(false);
          }
        }}
        style={{
          transform: drawerOpen
            ? `translate3d(0, ${drawerPushDistance}px, 0)`
            : "translate3d(0, 0, 0)",
          transition: drawerTransition,
          boxShadow: drawerOpen ? "0 -12px 40px rgba(0, 0, 0, 0.55)" : "none",
        }}
        className={`relative z-20 w-full ${
          includeHero
            ? isMobile
              ? "min-h-[640px]"
              : "min-h-[600px] md:min-h-[640px]"
            : isMobile
            ? "min-h-[340px]"
            : "min-h-[300px]"
        } flex flex-col justify-between overflow-hidden bg-[#111216] ${
          drawerOpen ? "cursor-pointer" : ""
        }`}
      >
        {includeHero ? (
          <>
            <img
              src={heroImageUrl}
              alt={`${brandName} dark industrial hero`}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-transparent via-black/30 to-black/75 pointer-events-none"
            />

            <div className="relative z-10 flex-1 flex flex-col items-start justify-center px-5 sm:px-10 pt-20 pb-12">
              <div className="max-w-[660px]">
                <h1
                  style={{ color: inkColor }}
                  className={`${
                    isMobile
                      ? "text-[34px] leading-[1.06]"
                      : "text-[42px] sm:text-[54px] lg:text-[60px] leading-[1.04]"
                  } font-semibold tracking-[-0.03em] [text-wrap:balance] drop-shadow-sm`}
                >
                  {heroTitle}
                </h1>
                <p
                  style={{ color: inkColor }}
                  className={`mt-4 opacity-80 ${
                    isMobile ? "text-[14px] max-w-[310px]" : "text-[15.5px] sm:text-[17px] max-w-[540px]"
                  } leading-[1.55] font-normal`}
                >
                  {heroDescription}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigate?.(primaryCtaLabel, "#services");
                    }}
                    style={{ backgroundColor: accentColor }}
                    className="min-h-[44px] px-6 py-2.5 rounded-full text-white text-sm font-semibold hover:brightness-110 transition-all whitespace-nowrap shrink-0 shadow-lg shadow-black/30"
                  >
                    {primaryCtaLabel}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigate?.(secondaryCtaLabel, "#contact");
                    }}
                    style={{ color: inkColor, borderColor: "rgba(245, 245, 247, 0.34)" }}
                    className="min-h-[44px] px-6 py-2.5 rounded-full border bg-black/30 backdrop-blur-md text-sm font-medium hover:bg-black/50 transition-all whitespace-nowrap shrink-0"
                  >
                    {secondaryCtaLabel}
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-14 bg-gradient-to-b from-[#1A1B20] to-[#111216] text-[#F5F5F7]/70">
            <p className="text-xs uppercase tracking-[0.18em] text-[#F5F5F7]/45 mb-1.5">Push-Down Viewport</p>
            <p className="text-sm text-[#F5F5F7]/85 max-w-sm">
              Hover or tap the top-right <span className="font-semibold text-white">{menuLabel}</span> circle to slide this surface downward.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default PushDownDrawerNavigation;
