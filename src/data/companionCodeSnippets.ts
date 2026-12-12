export const MINIMAL_TOP_MORPH_COMPANION_CODE = `// Save as: src/components/animations/MinimalTopMorphNavigation.tsx
import { useState, useRef, useEffect, useCallback } from "react";
import { User, Sun, Moon } from "lucide-react";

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

const DEFAULT_PRIMARY_LINKS: MinimalMorphLinkItem[] = [
  { label: "PDPs", href: "#pdps" },
  { label: "Products", href: "#products" },
  { label: "Videos", href: "#videos" },
  { label: "Our features", href: "#features" },
];

const DEFAULT_LEGAL_LINKS: MinimalMorphLinkItem[] = [
  { label: "Privacy Policy", href: "#privacy" },
  { label: "Terms of Service", href: "#terms" },
  { label: "Cookie Policy", href: "#cookies" },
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

export const MinimalTopMorphNavigation = ({
  brandName = "Forma",
  logoUrl = "",
  headerCtaLabel = "Get started",
  menuLabel = "Menu",
  defaultTheme = "dark",
  primaryLinks = DEFAULT_PRIMARY_LINKS,
  legalLinks = DEFAULT_LEGAL_LINKS,
  includeHero = false,
  transparentBg = true,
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

  useEffect(() => { setTheme(defaultTheme); }, [defaultTheme]);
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

  const isMobile = forceMobile || containerWidth < 768;
  const isLight = theme === "light";
  const surfaceBg = isLight ? "#FAFAFA" : "#0F1013";
  const inkPrimary = isLight ? "#111113" : "#F5F5F7";
  const inkMuted = isLight ? "#6F727A" : "#9CA3AF";
  const hoverSquareColor = isLight ? "#000000" : "#FFFFFF";
  const glassSheetBg = isLight ? "rgba(225, 226, 231, 0.84)" : "rgba(38, 39, 46, 0.84)";

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) { window.clearTimeout(closeTimerRef.current); closeTimerRef.current = null; }
  }, []);
  const openMenu = useCallback(() => { clearCloseTimer(); setMenuOpen(true); }, [clearCloseTimer]);
  const scheduleClose = useCallback(() => {
    if (pinned || lastPointerTypeRef.current === "touch") return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => setMenuOpen(false), 170);
  }, [clearCloseTimer, pinned]);

  return (
    <section
      ref={containerRef}
      style={{
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
        backgroundColor: transparentBg ? "transparent" : surfaceBg,
        color: transparentBg ? "#FFFFFF" : inkPrimary,
      }}
      className={\`relative w-full \${transparentBg ? "overflow-visible" : "overflow-hidden rounded-2xl"} \${transparentBg ? "" : includeHero ? "min-h-[600px]" : "min-h-[84px]"} flex flex-col justify-between \${className}\`}
    >
      <header className="relative z-40 w-full px-4 sm:px-7 pt-4 sm:pt-5 flex items-center justify-between">
        <button type="button" onClick={() => onNavigate?.(brandName, "#home")} aria-label={brandName} className="h-[38px] flex items-center shrink-0">
          {logoUrl ? <img src={logoUrl} alt={brandName} referrerPolicy="no-referrer" className="h-7 w-auto object-contain rounded" /> : <GeometricCornerMark color={inkPrimary} />}
        </button>

        <div
          onMouseEnter={openMenu}
          onMouseLeave={scheduleClose}
          className="absolute left-1/2 -translate-x-1/2 top-4 sm:top-5 flex flex-col items-center z-40"
        >
          <div className={\`relative z-20 \${isMobile ? "h-[34px] px-2 gap-1.5" : "h-[36px] px-2.5 gap-2.5"} rounded-full bg-[#141416] text-white flex items-center border border-white/10 shadow-lg\`}>
            <button
              type="button"
              onPointerDown={(e) => { lastPointerTypeRef.current = e.pointerType || "mouse"; }}
              onClick={() => { setMenuOpen((p) => { const next = !p; setPinned(next); return next; }); }}
              aria-expanded={menuOpen}
              className="flex items-center gap-1.5 sm:gap-2 pl-1 pr-1.5 h-7 rounded-full hover:bg-white/10"
            >
              <span className="text-[11.5px] font-medium">{menuOpen ? "×" : "≡"} {menuLabel}</span>
            </button>

            <div className="h-[24px] rounded-full bg-white/10 p-0.5 flex items-center gap-0.5">
              <button type="button" onClick={(e) => { e.stopPropagation(); setTheme("light"); }} aria-label="Light mode" className={\`w-5 h-5 rounded-full flex items-center justify-center \${isLight ? "bg-white text-[#141416]" : "text-white/60"}\`}><Sun className="w-3 h-3" /></button>
              <button type="button" onClick={(e) => { e.stopPropagation(); setTheme("dark"); }} aria-label="Dark mode" className={\`w-5 h-5 rounded-full flex items-center justify-center \${!isLight ? "bg-white text-[#141416]" : "text-white/60"}\`}><Moon className="w-3 h-3" /></button>
            </div>
          </div>

          <div
            style={{
              width: menuOpen ? (isMobile ? "220px" : "234px") : isMobile ? "158px" : "172px",
              opacity: menuOpen ? 1 : 0,
              maxHeight: menuOpen ? "360px" : "44px",
              backgroundColor: glassSheetBg,
              backdropFilter: "blur(22px)",
              transition: "width 440ms cubic-bezier(0.22,1,0.36,1), max-height 480ms cubic-bezier(0.22,1,0.36,1), opacity 240ms ease",
            }}
            className={\`absolute top-[-5px] z-10 overflow-hidden rounded-[22px] border border-white/15 px-4 pb-4 pt-[52px] \${menuOpen ? "pointer-events-auto" : "pointer-events-none"}\`}
          >
            <p style={{ color: inkMuted }} className="text-[9.5px] font-semibold uppercase tracking-[0.14em] mb-1.5">{menuLabel}</p>
            <nav className="flex flex-col items-start">
              {primaryLinks.map((item, idx) => {
                const k = \`p-\${idx}\`;
                const isHovered = hoveredLinkKey === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onMouseEnter={() => setHoveredLinkKey(k)}
                    onMouseLeave={() => setHoveredLinkKey((p) => (p === k ? null : p))}
                    onClick={() => { onNavigate?.(item.label, item.href); setMenuOpen(false); setPinned(false); }}
                    style={{ color: inkPrimary }}
                    className="relative w-full flex items-center text-left min-h-[34px] py-1"
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        backgroundColor: hoverSquareColor,
                        opacity: isHovered ? 1 : 0,
                        transform: isHovered ? "translateY(-50%) scale(1)" : "translateY(-50%) scale(0.08)",
                        transition: "transform 280ms cubic-bezier(0.22,1,0.36,1), opacity 200ms ease",
                      }}
                      className="absolute left-0 top-1/2 origin-left w-[12px] h-[12px] rounded-[2.5px] pointer-events-none"
                    />
                    <span style={{ transform: isHovered ? "translate3d(19px,0,0)" : "translate3d(0,0,0)", transition: "transform 280ms cubic-bezier(0.22,1,0.36,1)" }} className="text-[15px] font-medium whitespace-nowrap">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>
            <div className="my-3 h-px w-full bg-white/10" />
            <div className="flex flex-col items-start gap-1">
              {legalLinks.map((item) => (
                <button key={item.href} type="button" onClick={() => onNavigate?.(item.label, item.href)} style={{ color: inkMuted }} className="text-[11px] font-medium hover:underline">
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="relative z-30 h-[38px] flex items-center gap-2 shrink-0">
          {!isMobile && (
            <button type="button" aria-label="Profile account" onClick={() => onNavigate?.("Account", "#account")} style={{ backgroundColor: isLight ? "rgba(17,17,19,0.06)" : "rgba(255,255,255,0.1)", color: inkPrimary }} className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"><User className="w-3.5 h-3.5" /></button>
          )}
          <button type="button" onClick={() => onNavigate?.(headerCtaLabel, "#start")} style={{ backgroundColor: isLight ? "#141416" : "#FFFFFF", color: isLight ? "#FFFFFF" : "#111113" }} className={\`\${isMobile ? "h-7 px-3 text-[10.5px]" : "h-8 px-3.5 text-[11.5px]"} rounded-full font-semibold whitespace-nowrap shrink-0\`}>{headerCtaLabel}</button>
        </div>
      </header>
    </section>
  );
};

export default MinimalTopMorphNavigation;`;

export const CIRCLE_FLOOD_BUTTON_COMPANION_CODE = `// Save as: src/components/animations/CircleFloodButton.tsx
import { useState, useEffect, useRef } from "react";

export interface CircleFloodButtonProps {
  label?: string;
  buttonColor?: string;
  floodColor?: string;
  textColor?: string;
  borderColor?: string;
  size?: "sm" | "md" | "lg";
  durationMs?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { heightClass: "h-[40px]", padClass: "pl-4 pr-[4px]", gapClass: "gap-3", textClass: "text-[13px]", orbPx: 30, padRightPx: 4, arrowPx: 14 },
  md: { heightClass: "h-[48px]", padClass: "pl-6 pr-[5px]", gapClass: "gap-4", textClass: "text-[15px]", orbPx: 36, padRightPx: 5, arrowPx: 16 },
  lg: { heightClass: "h-[56px]", padClass: "pl-7 pr-[6px]", gapClass: "gap-5", textClass: "text-[16.5px]", orbPx: 42, padRightPx: 6, arrowPx: 18 },
};

export const CircleFloodButton = ({
  label = "Let's Talk",
  buttonColor = "#0A0A0A",
  floodColor = "#FF4D00",
  textColor = "#FFFFFF",
  borderColor = "#0A0A0A",
  size = "md",
  durationMs = 900,
  onClick,
  className = "",
}: CircleFloodButtonProps) => {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [buttonWidth, setButtonWidth] = useState(168);
  const cfg = SIZE_CONFIG[size];

  useEffect(() => {
    const el = buttonRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setButtonWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [label, size]);

  const floodScale = Math.max(5.5, (buttonWidth * 2.2) / cfg.orbPx);

  return (
    <button
      ref={buttonRef}
      type="button"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onClick={onClick}
      aria-label={label}
      style={{ backgroundColor: buttonColor, borderColor, color: textColor, fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={\`relative overflow-hidden rounded-full border \${cfg.heightClass} \${cfg.padClass} \${cfg.gapClass} inline-flex items-center justify-between whitespace-nowrap shrink-0 select-none cursor-pointer \${className}\`}
    >
      <span
        aria-hidden="true"
        style={{
          width: \`\${cfg.orbPx}px\`,
          height: \`\${cfg.orbPx}px\`,
          right: \`\${cfg.padRightPx}px\`,
          top: "50%",
          backgroundColor: floodColor,
          transform: hovered ? \`translate3d(0, -50%, 0) scale(\${floodScale.toFixed(2)})\` : "translate3d(0, -50%, 0) scale(1)",
          transition: \`transform \${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1)\`,
        }}
        className="pointer-events-none absolute rounded-full z-0"
      />
      <span className={\`relative z-10 font-medium tracking-[-0.015em] leading-none \${cfg.textClass}\`}>{label}</span>
      <span aria-hidden="true" style={{ width: \`\${cfg.orbPx}px\`, height: \`\${cfg.orbPx}px\` }} className="relative z-10 rounded-full flex items-center justify-center shrink-0">
        <svg width={cfg.arrowPx} height={cfg.arrowPx} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 17L17 7" />
          <path d="M8 7h9v9" />
        </svg>
      </span>
    </button>
  );
};

export default CircleFloodButton;`;

export const ELASTIC_MORPH_NAVBAR_COMPANION_CODE = `// Save as: src/components/animations/ElasticMorphNavbar.tsx
import { useState, useRef, useEffect, useLayoutEffect, useCallback } from "react";

export interface ElasticMorphNavLink {
  label: string;
  href: string;
}

export interface ElasticMorphNavbarProps {
  brandName?: string;
  hoverBrandName?: string;
  ctaLabel?: string;
  heroHeadline?: string;
  heroSubheadline?: string;
  heroCtaLabel?: string;
  heroImageUrl?: string;
  canvasColor?: string;
  inkColor?: string;
  accentColor?: string;
  elasticity?: number;
  links?: ElasticMorphNavLink[];
  includeHero?: boolean;
  forceMobile?: boolean;
  onNavigate?: (label: string, href: string) => void;
  className?: string;
}

export const DEFAULT_ELASTIC_HERO_ART = "/images/chadi-developer-cutout.png";

export const DEFAULT_ELASTIC_MORPH_LINKS: ElasticMorphNavLink[] = [
  { label: "FEATURED WORK", href: "#featured-work" },
  { label: "UI ENGINEERING", href: "#ui-engineering" },
  { label: "SYSTEM DESIGN", href: "#system-design" },
  { label: "CASE STUDIES", href: "#case-studies" },
  { label: "ABOUT CHADI", href: "#about" },
  { label: "CONTACTS", href: "#contacts" },
];

const LiquidEdgePillButton = ({
  label,
  restBg,
  restText,
  hoverBg,
  hoverText,
  borderColor,
  onClick,
  className = "",
}: {
  label: string;
  restBg: string;
  restText: string;
  hoverBg: string;
  hoverText: string;
  borderColor: string;
  onClick?: () => void;
  className?: string;
}) => {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ backgroundColor: restBg, borderColor }}
      className={\`relative overflow-hidden rounded-full border-[1.5px] min-h-[38px] px-5 flex items-center justify-center uppercase text-[11px] font-bold tracking-[0.06em] whitespace-nowrap shrink-0 cursor-pointer \${className}\`}
    >
      <span
        aria-hidden="true"
        style={{
          backgroundColor: hoverBg,
          transformOrigin: "26% 100%",
          transform: hovered ? "translate3d(0, 0, 0) scale(1.22)" : "translate3d(-14%, 104%, 0) scale(0.42)",
          transition: "transform 460ms cubic-bezier(0.32, 1.32, 0.54, 1)",
        }}
        className="pointer-events-none absolute -bottom-[115%] -left-[22%] w-[148%] h-[230%] rounded-[50%]"
      />
      <span style={{ color: hovered ? hoverText : restText, transition: "color 240ms ease" }} className="relative z-10">
        {label}
      </span>
    </button>
  );
};

export const ElasticMorphNavbar = ({
  brandName = "ChaDi",
  hoverBrandName = "Developer",
  ctaLabel = "Book a Call",
  heroHeadline = "WE CRAFT FLUID INTERFACES",
  heroSubheadline = "Where clean architecture meets liquid motion",
  heroCtaLabel = "Book a Call",
  heroImageUrl = DEFAULT_ELASTIC_HERO_ART,
  canvasColor = "#EFEBE6",
  inkColor = "#38190B",
  accentColor = "#FF9E00",
  elasticity = 1.15,
  links = DEFAULT_ELASTIC_MORPH_LINKS,
  includeHero = true,
  forceMobile = false,
  onNavigate,
  className = "",
}: ElasticMorphNavbarProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1200);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredWord, setHoveredWord] = useState(false);

  const toggleMenu = useCallback(() => setMenuOpen((prev) => !prev), []);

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

  const isMobile = forceMobile || containerWidth < 768;
  const elasticBezier = \`cubic-bezier(0.34, \${(1 + 0.34 * elasticity).toFixed(2)}, 0.64, 1)\`;
  const restingWidth = isMobile ? "244px" : "min(560px, calc(100% - 48px))";
  const expandedWidth = isMobile ? "calc(100% - 24px)" : "min(840px, calc(100% - 48px))";
  const expandedHeight = \`\${Math.max(396, 54 + links.length * (isMobile ? 50 : 56))}px\`;

  const floatingCapsule = (
    <div className="relative z-40 w-full pt-3 sm:pt-4 px-3 flex flex-col items-center pointer-events-none">
      <div
        style={{
          width: menuOpen ? expandedWidth : restingWidth,
          height: menuOpen ? expandedHeight : "54px",
          borderRadius: menuOpen ? "22px" : "27px",
          transition: \`width 520ms \${elasticBezier}, height 560ms \${elasticBezier}, border-radius 420ms ease\`,
        }}
        className="pointer-events-auto relative overflow-hidden bg-white shadow-[0_12px_36px_rgba(56,25,11,0.12)] border border-black/[0.06]"
      >
        <div style={{ backgroundColor: accentColor, opacity: menuOpen ? 1 : 0, transition: "opacity 160ms ease" }} className="absolute inset-0 z-0 pointer-events-none" />
        <div
          style={{
            backgroundColor: inkColor,
            transformOrigin: "center top",
            transform: menuOpen ? "scale3d(1, 1, 1)" : "scale3d(0.62, 0.08, 1)",
            opacity: menuOpen ? 1 : 0,
            transition: menuOpen ? \`transform 510ms \${elasticBezier} 90ms, opacity 140ms ease 40ms\` : "transform 330ms cubic-bezier(0.4,0,0.2,1), opacity 140ms ease 240ms",
          }}
          className="absolute inset-0 z-[1] pointer-events-none"
        />
        <div className={\`relative z-10 h-[54px] px-2.5 sm:px-3 \${isMobile ? "flex items-center justify-between gap-2" : "grid grid-cols-[1fr_auto_1fr] items-center"}\`}>
          <LiquidEdgePillButton
            label={menuOpen ? "CLOSE" : "MENU"}
            restBg={menuOpen ? "#FFFFFF" : inkColor}
            restText={menuOpen ? inkColor : "#FFFFFF"}
            hoverBg={menuOpen ? accentColor : "#FFFFFF"}
            hoverText={inkColor}
            borderColor={menuOpen ? "#FFFFFF" : inkColor}
            onClick={toggleMenu}
          />
          <button
            type="button"
            onMouseEnter={() => setHoveredWord(true)}
            onMouseLeave={() => setHoveredWord(false)}
            onClick={() => onNavigate?.(brandName, "#top")}
            style={{ color: menuOpen ? "#FFFFFF" : inkColor }}
            className="text-[22px] font-extrabold tracking-[-0.04em] px-2 cursor-pointer"
          >
            {hoveredWord ? hoverBrandName : brandName}
          </button>
          {!isMobile && (
            <div className="justify-self-end">
              <LiquidEdgePillButton
                label={ctaLabel}
                restBg={menuOpen ? "#FFFFFF" : inkColor}
                restText={menuOpen ? inkColor : "#FFFFFF"}
                hoverBg={menuOpen ? accentColor : "#FFFFFF"}
                hoverText={inkColor}
                borderColor={menuOpen ? "#FFFFFF" : inkColor}
                onClick={() => onNavigate?.(ctaLabel, "#book-a-call")}
              />
            </div>
          )}
        </div>
        <nav aria-label="Portfolio navigation" style={{ opacity: menuOpen ? 1 : 0, pointerEvents: menuOpen ? "auto" : "none" }} className="relative z-10 w-full flex flex-col divide-y divide-white/[0.08] border-t border-white/[0.08]">
          {links.map((item) => (
            <button key={item.href} type="button" onClick={() => { onNavigate?.(item.label, item.href); setMenuOpen(false); }} style={{ color: accentColor }} className="h-[50px] sm:h-[56px] uppercase text-[17px] sm:text-[20px] font-extrabold tracking-[-0.025em] hover:text-white transition-colors">
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );

  if (!includeHero) {
    return (
      <div ref={containerRef} style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }} className={\`relative w-full min-h-[76px] \${className}\`}>
        {floatingCapsule}
      </div>
    );
  }

  return (
    <section
      ref={containerRef}
      style={{ backgroundColor: canvasColor, fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={\`relative w-full overflow-hidden rounded-2xl \${isMobile ? "min-h-[690px]" : "min-h-[590px] md:min-h-[630px]"} flex flex-col justify-between select-none \${className}\`}
    >
      <div className="absolute top-0 inset-x-0 z-40">{floatingCapsule}</div>
      {isMobile ? (
        <div className="relative z-10 flex-1 flex flex-col justify-end gap-4 px-4 pt-[94px] pb-6">
          <div className="relative w-full flex items-end justify-between min-h-[348px]">
            <div className="relative z-20 pb-1.5 shrink-0">
              <LiquidEdgePillButton label={heroCtaLabel} restBg={inkColor} restText="#FFFFFF" hoverBg="#FFFFFF" hoverText={inkColor} borderColor={inkColor} className="min-h-[42px] px-5 text-[11px]" />
            </div>
            <div className="relative flex-1 h-[360px] flex items-end justify-center overflow-visible">
              <img src={heroImageUrl} alt={brandName} referrerPolicy="no-referrer" className="h-[432px] w-auto max-w-none object-contain object-bottom select-none pointer-events-none -ml-10 mr-1" />
            </div>
          </div>
          <div className="relative z-20">
            <h1 style={{ color: inkColor }} className="text-[35px] leading-[0.94] font-extrabold uppercase tracking-[-0.04em]">{heroHeadline}</h1>
            <p style={{ color: inkColor, fontFamily: "'Fraunces', Georgia, serif" }} className="mt-2.5 italic text-[21px] leading-[1.16] max-w-[330px]">{heroSubheadline}</p>
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex-1 grid grid-cols-[1.04fr_0.96fr] items-stretch pl-10 lg:pl-16 pr-3 lg:pr-6 pt-[66px] pb-0">
          <div className="flex flex-col justify-center pb-12">
            <h1 style={{ color: inkColor }} className="text-[44px] sm:text-[54px] lg:text-[62px] leading-[0.92] font-extrabold uppercase tracking-[-0.04em]">{heroHeadline}</h1>
            <p style={{ color: inkColor, fontFamily: "'Fraunces', Georgia, serif" }} className="mt-4 italic leading-[1.15] text-[26px] sm:text-[31px] max-w-[440px]">{heroSubheadline}</p>
            <div className="mt-9 self-start lg:self-center">
              <LiquidEdgePillButton label={heroCtaLabel} restBg={inkColor} restText="#FFFFFF" hoverBg="#FFFFFF" hoverText={inkColor} borderColor={inkColor} className="min-h-[44px] px-7 text-[11.5px]" />
            </div>
          </div>
          <div className="relative flex items-end justify-end min-h-[530px] overflow-hidden">
            <img src={heroImageUrl} alt={brandName} referrerPolicy="no-referrer" className="w-full max-w-[490px] h-[545px] object-contain object-bottom translate-y-6 scale-[1.18] origin-bottom select-none pointer-events-none" />
          </div>
        </div>
      )}
    </section>
  );
};

export default ElasticMorphNavbar;`;

export const TOP_MORPHING_NAVIGATION_COMPANION_CODE = `// Save as: src/components/animations/TopMorphingNavigation.tsx
import { useState, useRef, useEffect, useCallback } from "react";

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

const DEFAULT_LINKS: TopMorphNavLink[] = [
  { label: "Residences", description: "Private villas & courtyard retreats", href: "#residences" },
  { label: "Cultural Spaces", description: "Museums, chapels & civic halls", href: "#cultural" },
  { label: "Interior Architecture", description: "Joinery, stone & acoustic rooms", href: "#interiors" },
  { label: "Material Practice", description: "Limestone, timber & daylighting", href: "#practice" },
];

const DEFAULT_HIGHLIGHTS: [TopMorphNavHighlight, TopMorphNavHighlight] = [
  { id: "h-1", title: "Sonora Courtyard", caption: "Concrete & Travertine", image: "/images/arch-residences.jpg", alt: "Courtyard residence", href: "#sonora" },
  { id: "h-2", title: "Milan Material Room", caption: "Fluted Walnut & Stone", image: "/images/arch-interiors.jpg", alt: "Studio interior", href: "#milan" },
];

const CompactLogoMark = ({ color }: { color: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0" aria-hidden="true">
    <rect x="3.5" y="4.5" width="17" height="15" rx="2" stroke={color} strokeWidth="1.8" />
    <path d="M8.5 19.5V11.5C8.5 9.6 10.1 8 12 8C13.9 8 15.5 9.6 15.5 11.5V19.5" stroke={color} strokeWidth="1.8" />
  </svg>
);

const BareThreeLines = ({ open, color }: { open: boolean; color: string }) => (
  <span className="w-[18px] h-[13px] flex flex-col justify-between items-center" aria-hidden="true">
    <span style={{ backgroundColor: color }} className={\`w-[18px] h-[1.8px] rounded-full transition-transform duration-300 \${open ? "translate-y-[5.5px] rotate-45" : ""}\`} />
    <span style={{ backgroundColor: color }} className={\`w-[18px] h-[1.8px] rounded-full transition-opacity duration-200 \${open ? "opacity-0" : "opacity-100"}\`} />
    <span style={{ backgroundColor: color }} className={\`w-[18px] h-[1.8px] rounded-full transition-transform duration-300 \${open ? "-translate-y-[5.5px] -rotate-45" : ""}\`} />
  </span>
);

export const TopMorphingNavigation = ({
  brandName = "Atelier Kanso",
  logoUrl = "",
  heroImageUrl = "/images/hero-architectural-studio.jpg",
  heroTitle = "Spaces shaped by quiet light",
  heroDescription = "Architectural environments crafted from raw stone, warm timber, and measured daylight for contemporary living and cultural institutions.",
  primaryCtaLabel = "Explore projects",
  secondaryCtaLabel = "Book studio visit",
  barColor = "#FAF6F0",
  barTextColor = "#141311",
  inkColor = "#FAF6F0",
  links = DEFAULT_LINKS,
  highlights = DEFAULT_HIGHLIGHTS,
  includeHero = true,
  forceMobile = false,
  onNavigate,
  className = "",
}: TopMorphingNavigationProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [containerWidth, setContainerWidth] = useState(1200);
  const [expanded, setExpanded] = useState(false);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => { const w = entries[0]?.contentRect.width; if (w) setContainerWidth(w); });
    ro.observe(el);
    setContainerWidth(el.getBoundingClientRect().width);
    return () => ro.disconnect();
  }, []);

  const isMobile = forceMobile || containerWidth < 768;
  const clearCloseTimer = useCallback(() => { if (closeTimerRef.current) { window.clearTimeout(closeTimerRef.current); closeTimerRef.current = null; } }, []);
  const openMenu = useCallback(() => { clearCloseTimer(); setExpanded(true); }, [clearCloseTimer]);
  const scheduleClose = useCallback(() => { if (pinned) return; clearCloseTimer(); closeTimerRef.current = window.setTimeout(() => setExpanded(false), 150); }, [clearCloseTimer, pinned]);

  const floatingWidth = isMobile ? "min(352px, calc(100% - 24px))" : "400px";
  const floatingNav = (
    <div className="relative z-40 w-full pt-4 sm:pt-5 px-3 flex justify-center pointer-events-none">
      <div
        onMouseEnter={() => { if (expanded) clearCloseTimer(); }}
        onMouseLeave={scheduleClose}
        style={{
          width: floatingWidth,
          maxHeight: expanded ? (isMobile ? "490px" : "440px") : "52px",
          backgroundColor: barColor,
          color: barTextColor,
          borderRadius: expanded ? "24px" : "26px",
          transition: "max-height 500ms cubic-bezier(0.34, 1.42, 0.64, 1), border-radius 380ms ease",
        }}
        className="pointer-events-auto overflow-hidden shadow-[0_14px_40px_rgba(0,0,0,0.28)] border border-black/[0.08]"
      >
        <div className="h-[52px] px-4 sm:px-5 grid grid-cols-[1fr_auto_1fr] items-center">
          <div className="justify-self-start flex items-center">
            <button type="button" onClick={() => onNavigate?.(brandName, "#home")} className="w-8 h-8 flex items-center justify-center rounded-full" aria-label={brandName}>
              {logoUrl ? <img src={logoUrl} alt={brandName} referrerPolicy="no-referrer" className="w-6 h-6 object-contain rounded-sm" /> : <CompactLogoMark color={barTextColor} />}
            </button>
          </div>
          <button type="button" onClick={() => onNavigate?.(brandName, "#home")} className="justify-self-center text-[15px] font-semibold tracking-[-0.02em] whitespace-nowrap px-2">{brandName}</button>
          <div className="justify-self-end flex items-center">
            <button type="button" onMouseEnter={openMenu} onClick={() => { setExpanded((p) => { const n = !p; setPinned(n); return n; }); }} aria-expanded={expanded} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-black/[0.06]">
              <BareThreeLines open={expanded} color={barTextColor} />
            </button>
          </div>
        </div>
        <div style={{ opacity: expanded ? 1 : 0, transition: "opacity 240ms ease 90ms" }} className="px-4 sm:px-5 pb-4 sm:pb-5">
          <div className="h-px w-full bg-black/[0.08] mb-3.5" />
          <nav className="space-y-1">
            {links.map((item) => (
              <button key={item.label} type="button" onClick={() => { onNavigate?.(item.label, item.href); setExpanded(false); setPinned(false); }} className="w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between text-left hover:bg-black/[0.05]">
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold truncate">{item.label}</p>
                  <p className="text-[11.5px] opacity-60 truncate">{item.description}</p>
                </div>
              </button>
            ))}
          </nav>
          <div className="mt-3.5 grid grid-cols-2 gap-2.5">
            {highlights.map((card) => (
              <button key={card.id} type="button" onClick={() => { onNavigate?.(card.title, card.href); setExpanded(false); setPinned(false); }} className="relative rounded-[14px] overflow-hidden aspect-[16/10] bg-neutral-900 text-left">
                <img src={card.image} alt={card.alt} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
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

  if (!includeHero) return <div ref={containerRef} className={\`relative w-full \${className}\`}>{floatingNav}</div>;

  return (
    <section ref={containerRef} style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }} className={\`relative w-full overflow-hidden rounded-2xl \${isMobile ? "min-h-[640px]" : "min-h-[600px] md:min-h-[640px]"} flex flex-col justify-between bg-[#151412] \${className}\`}>
      <img src={heroImageUrl} alt={\`\${brandName} hero\`} referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent via-black/25 to-black/70 pointer-events-none" />
      <div className="absolute top-0 inset-x-0 z-40">{floatingNav}</div>
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 sm:px-8 pt-24 pb-12">
        <div className="max-w-[780px] mx-auto">
          <h1 style={{ color: inkColor }} className={\`\${isMobile ? "text-[36px] leading-[1.03]" : "text-[44px] sm:text-[56px] lg:text-[64px] leading-[1.02]"} font-semibold tracking-[-0.035em] [text-wrap:balance]\`}>{heroTitle}</h1>
          <p style={{ color: inkColor }} className={\`mt-4 opacity-85 \${isMobile ? "text-[14.5px] max-w-[320px]" : "text-[16px] sm:text-[18px] max-w-[580px]"} mx-auto leading-[1.55]\`}>{heroDescription}</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={() => onNavigate?.(primaryCtaLabel, "#projects")} style={{ backgroundColor: inkColor }} className="min-h-[44px] px-6 py-2.5 rounded-full text-[#141311] text-sm font-semibold whitespace-nowrap">{primaryCtaLabel}</button>
            <button type="button" onClick={() => onNavigate?.(secondaryCtaLabel, "#consultation")} style={{ color: inkColor, borderColor: "rgba(250, 246, 240, 0.36)" }} className="min-h-[44px] px-6 py-2.5 rounded-full border bg-black/25 backdrop-blur-md text-sm font-medium whitespace-nowrap">{secondaryCtaLabel}</button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TopMorphingNavigation;`;

export const CIRCLE_MORPH_BUTTON_COMPANION_CODE = `// Save as: src/components/animations/CircleMorphButton.tsx
import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface CircleMorphButtonProps {
  label?: string;
  buttonColor?: string;
  textColor?: string;
  circleColor?: string;
  size?: "sm" | "md" | "lg";
  durationMs?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { height: 48, radius: 12, fontSize: 15, circleSize: 32, padOuter: 20, padCircle: 8, gap: 16, chevronSize: 14 },
  md: { height: 58, radius: 14, fontSize: 17, circleSize: 40, padOuter: 24, padCircle: 9, gap: 20, chevronSize: 16 },
  lg: { height: 68, radius: 16, fontSize: 19, circleSize: 46, padOuter: 28, padCircle: 11, gap: 24, chevronSize: 18 },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export const CircleMorphButton = ({
  label = "Our work",
  buttonColor = "#FF6E57",
  textColor = "#111113",
  circleColor = "#FFFFFF",
  size = "md",
  durationMs = 460,
  onClick,
  className = "",
}: CircleMorphButtonProps) => {
  const cfg = SIZE_CONFIG[size];
  const labelMeasureRef = useRef<HTMLSpanElement | null>(null);
  const [textWidth, setTextWidth] = useState(74);
  const [hovered, setHovered] = useState(false);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const progressRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = labelMeasureRef.current;
    if (!el) return;
    const measure = () => { const next = Math.ceil(el.getBoundingClientRect().width); if (next > 0) setTextWidth(next); };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [label, size]);

  useEffect(() => {
    targetRef.current = hovered ? 1 : 0;
    if (reducedMotion) { progressRef.current = targetRef.current; setProgress(targetRef.current); return; }
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    lastTimeRef.current = null;
    const tick = (now: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = now;
      const dt = Math.min(48, now - lastTimeRef.current);
      lastTimeRef.current = now;
      const target = targetRef.current;
      const step = dt / Math.max(160, durationMs);
      const next = target > progressRef.current ? Math.min(1, progressRef.current + step) : Math.max(0, progressRef.current - step);
      progressRef.current = next;
      setProgress(next);
      if (Math.abs(target - next) > 0.0005) rafRef.current = requestAnimationFrame(tick);
      else rafRef.current = null;
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); };
  }, [hovered, durationMs, reducedMotion]);

  const totalWidth = cfg.padOuter + textWidth + cfg.gap + cfg.circleSize + cfg.padCircle;
  const currentTextX = lerp(cfg.padOuter, cfg.padCircle + cfg.circleSize + cfg.gap, easeInOutCubic(progress));
  const rightScale = easeInOutCubic(Math.max(0, 1 - progress / 0.58));
  const leftScale = easeOutCubic(Math.max(0, Math.min(1, (progress - 0.34) / 0.66)));

  return (
    <button
      type="button"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      className={cn("relative inline-flex items-center cursor-pointer border-0 p-0 outline-none select-none overflow-hidden shadow-lg", className)}
      style={{ width: totalWidth, height: cfg.height, borderRadius: cfg.radius, backgroundColor: buttonColor }}
    >
      <span ref={labelMeasureRef} aria-hidden="true" className="absolute opacity-0 pointer-events-none whitespace-nowrap font-medium" style={{ fontSize: cfg.fontSize }}>{label}</span>
      <span aria-hidden="true" className="absolute top-1/2 rounded-full flex items-center justify-center pointer-events-none" style={{ left: cfg.padCircle, width: cfg.circleSize, height: cfg.circleSize, backgroundColor: circleColor, color: textColor, opacity: Math.min(1, leftScale * 1.5), transform: \`translate3d(0, -50%, 0) scale(\${leftScale})\` }}>
        <svg width={cfg.chevronSize} height={cfg.chevronSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 6 15 12 9 18" /></svg>
      </span>
      <span aria-hidden="true" className="absolute top-1/2 left-0 whitespace-nowrap font-medium pointer-events-none" style={{ fontSize: cfg.fontSize, color: textColor, transform: \`translate3d(\${currentTextX}px, -50%, 0)\` }}>{label}</span>
      <span aria-hidden="true" className="absolute top-1/2 rounded-full flex items-center justify-center pointer-events-none" style={{ left: totalWidth - cfg.padCircle - cfg.circleSize, width: cfg.circleSize, height: cfg.circleSize, backgroundColor: circleColor, color: textColor, opacity: Math.min(1, rightScale * 1.5), transform: \`translate3d(0, -50%, 0) scale(\${rightScale})\` }}>
        <svg width={cfg.chevronSize} height={cfg.chevronSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 6 15 12 9 18" /></svg>
      </span>
    </button>
  );
};

export default CircleMorphButton;`;

export const ARROW_REVEAL_BUTTON_COMPANION_CODE = `// Save as: src/components/animations/ArrowRevealButton.tsx
import { useState, useEffect, useRef, useId } from "react";
import { cn } from "@/lib/utils";

export interface ArrowRevealButtonProps {
  label?: string;
  buttonColor?: string;
  textColor?: string;
  size?: "sm" | "md" | "lg";
  durationMs?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { restHeight: 48, hoverHeight: 40, restPadX: 28, hoverPadX: 18, fontSize: 13.5, hoverFontSize: 13, gap: 5, arrowSize: 14, blur: 5 },
  md: { restHeight: 58, hoverHeight: 48, restPadX: 36, hoverPadX: 22, fontSize: 15.5, hoverFontSize: 14.5, gap: 6, arrowSize: 16, blur: 5.5 },
  lg: { restHeight: 66, hoverHeight: 54, restPadX: 42, hoverPadX: 26, fontSize: 17, hoverFontSize: 15.5, gap: 6, arrowSize: 18, blur: 6 },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutQuart = (t: number) => t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
const easeOutBack = (t: number) => { const c1 = 1.45, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

export const ArrowRevealButton = ({
  label = "Discover now",
  buttonColor = "#0D0D0F",
  textColor = "#FFFFFF",
  size = "md",
  durationMs = 560,
  onClick,
  className = "",
}: ArrowRevealButtonProps) => {
  const rawId = useId();
  const filterId = \`arrow-reveal-goo-\${rawId.replace(/:/g, "")}\`;
  const cfg = SIZE_CONFIG[size];
  const textMeasureRef = useRef<HTMLSpanElement | null>(null);
  const [textWidth, setTextWidth] = useState(96);
  const [hovered, setHovered] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const el = textMeasureRef.current;
    if (!el) return;
    const measure = () => { const w = Math.ceil(el.getBoundingClientRect().width); if (w > 0) setTextWidth(w); };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [label, size]);

  useEffect(() => {
    targetRef.current = hovered ? 1 : 0;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    lastTimeRef.current = null;
    const tick = (now: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = now;
      const dt = Math.min(48, now - lastTimeRef.current);
      lastTimeRef.current = now;
      const target = targetRef.current;
      const step = dt / Math.max(200, durationMs);
      const next = target > progressRef.current ? Math.min(1, progressRef.current + step) : Math.max(0, progressRef.current - step);
      progressRef.current = next;
      setProgress(next);
      if (Math.abs(target - next) > 0.0005) rafRef.current = requestAnimationFrame(tick);
      else rafRef.current = null;
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); };
  }, [hovered, durationMs]);

  const tShape = easeInOutQuart(progress);
  const tBud = Math.min(1.06, easeOutBack(progress));
  const restWidth = textWidth + cfg.restPadX * 2;
  const hoverPillWidth = textWidth + cfg.hoverPadX * 2;
  const currentPillWidth = lerp(restWidth, hoverPillWidth, tShape);
  const currentPillHeight = lerp(cfg.restHeight, cfg.hoverHeight, tShape);
  const circleDiameter = lerp(cfg.hoverHeight * 0.56, cfg.hoverHeight, Math.min(1, tBud * 1.05));
  const circleRadius = circleDiameter / 2;
  const circleCenterX = lerp(currentPillWidth - circleRadius * 1.15, currentPillWidth + cfg.gap + cfg.hoverHeight / 2, Math.max(0, tBud));
  const totalHoverWidth = hoverPillWidth + cfg.gap + cfg.hoverHeight;
  const maxFootprintWidth = Math.max(restWidth, totalHoverWidth);
  const shiftLeftForCenter = lerp((maxFootprintWidth - restWidth) / 2, (maxFootprintWidth - totalHoverWidth) / 2, tShape);
  const arrowProgress = Math.max(0, Math.min(1, (progress - 0.54) / 0.42));

  return (
    <button
      type="button"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      className={cn("relative inline-flex items-center cursor-pointer border-0 bg-transparent p-0 outline-none select-none rounded-full", className)}
      style={{ width: maxFootprintWidth, height: cfg.restHeight }}
    >
      <span ref={textMeasureRef} aria-hidden="true" className="absolute opacity-0 pointer-events-none whitespace-nowrap font-medium" style={{ fontSize: cfg.fontSize }}>{label}</span>
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true"><defs><filter id={filterId} x="-30%" y="-60%" width="180%" height="220%"><feGaussianBlur in="SourceGraphic" stdDeviation={cfg.blur} result="blur" /><feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11" result="goo" /></filter></defs></svg>
      <span aria-hidden="true" className="relative block" style={{ width: maxFootprintWidth, height: cfg.restHeight, transform: \`translate3d(\${shiftLeftForCenter}px, 0, 0)\` }}>
        <span className="absolute left-0 top-1/2 -translate-y-1/2 block" style={{ width: maxFootprintWidth, height: cfg.restHeight, filter: progress > 0.02 && progress < 0.94 ? \`url(#\${filterId})\` : "none" }}>
          <span className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full" style={{ width: currentPillWidth, height: currentPillHeight, backgroundColor: buttonColor }} />
          {progress > 0.01 && <span className="absolute top-1/2 rounded-full" style={{ width: circleDiameter, height: circleDiameter, left: 0, backgroundColor: buttonColor, transform: \`translate3d(\${circleCenterX - circleRadius}px, -50%, 0)\` }} />}
        </span>
        <span className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center justify-center whitespace-nowrap font-medium pointer-events-none" style={{ width: currentPillWidth, height: currentPillHeight, fontSize: lerp(cfg.fontSize, cfg.hoverFontSize, tShape), color: textColor }}>{label}</span>
        <span className="absolute top-1/2 left-0 flex items-center justify-center pointer-events-none" style={{ width: circleDiameter, height: circleDiameter, color: textColor, opacity: arrowProgress, transform: \`translate3d(\${circleCenterX - circleRadius}px, -50%, 0) scale(\${0.45 + 0.55 * arrowProgress})\` }}>
          <svg width={cfg.arrowSize} height={cfg.arrowSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="13 6 19 12 13 18" /></svg>
        </span>
      </span>
    </button>
  );
};

export default ArrowRevealButton;`;
