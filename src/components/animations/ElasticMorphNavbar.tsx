import { useState, useRef, useEffect, useLayoutEffect, useCallback } from "react";
import chadiDeveloperCutoutPng from "@/assets/images/chadi_developer_cutout.png";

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

export const DEFAULT_ELASTIC_HERO_ART = chadiDeveloperCutoutPng;

export const DEFAULT_ELASTIC_MORPH_LINKS: ElasticMorphNavLink[] = [
  { label: "FEATURED WORK", href: "#featured-work" },
  { label: "UI ENGINEERING", href: "#ui-engineering" },
  { label: "SYSTEM DESIGN", href: "#system-design" },
  { label: "CASE STUDIES", href: "#case-studies" },
  { label: "ABOUT CHADI", href: "#about" },
  { label: "CONTACTS", href: "#contacts" },
];

const MENU_UNDERLINE_VARIANTS = 4;

interface LiquidEdgePillButtonProps {
  label: string;
  hoverLabel?: string;
  restBg: string;
  restText: string;
  hoverBg: string;
  hoverText: string;
  borderColor: string;
  elasticity: number;
  reducedMotion: boolean;
  onClick?: () => void;
  ariaExpanded?: boolean;
  ariaLabel?: string;
  className?: string;
}

const LiquidEdgePillButton = ({
  label,
  hoverLabel,
  restBg,
  restText,
  hoverBg,
  hoverText,
  borderColor,
  elasticity,
  reducedMotion,
  onClick,
  ariaExpanded,
  ariaLabel,
  className = "",
}: LiquidEdgePillButtonProps) => {
  const [hovered, setHovered] = useState(false);
  const [bounceToggle, setBounceToggle] = useState<0 | 1 | 2>(0);
  const displayHoverLabel = hoverLabel ?? label;

  const triggerBounce = () => {
    if (!reducedMotion) {
      setBounceToggle((prev) => (prev === 1 ? 2 : 1));
    }
  };

  const scaleXPeak = (1 + 0.065 * elasticity).toFixed(3);
  const scaleYDip = Math.max(0.84, 1 - 0.08 * elasticity).toFixed(3);
  const scaleXRebound = Math.max(0.92, 1 - 0.03 * elasticity).toFixed(3);
  const scaleYRebound = (1 + 0.045 * elasticity).toFixed(3);

  const squishAnimName =
    bounceToggle === 1 ? "chadi-emn-fluffy-a" : bounceToggle === 2 ? "chadi-emn-fluffy-b" : "none";

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => {
        setHovered(true);
        triggerBounce();
      }}
      onMouseLeave={() => {
        setHovered(false);
        triggerBounce();
      }}
      aria-expanded={ariaExpanded}
      aria-label={ariaLabel ?? label}
      style={
        {
          backgroundColor: restBg,
          borderColor,
          "--emn-sx1": scaleXPeak,
          "--emn-sy1": scaleYDip,
          "--emn-sx2": scaleXRebound,
          "--emn-sy2": scaleYRebound,
          animation:
            bounceToggle > 0 && !reducedMotion
              ? `${squishAnimName} 520ms cubic-bezier(0.22, 1, 0.36, 1)`
              : "none",
        } as React.CSSProperties
      }
      className={`relative overflow-hidden rounded-full border-[1.5px] min-h-[38px] px-5 flex items-center justify-center uppercase text-[11px] font-bold tracking-[0.06em] whitespace-nowrap shrink-0 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9E00] ${className}`}
    >
      {/* Off-center bottom-line liquid dome rising smoothly from the lower border edge */}
      <span
        aria-hidden="true"
        style={{
          backgroundColor: hoverBg,
          transformOrigin: "26% 100%",
          transform: hovered
            ? "translate3d(0, 0, 0) scale(1.22)"
            : "translate3d(-14%, 104%, 0) scale(0.42)",
          transition: reducedMotion
            ? "opacity 140ms ease"
            : "transform 460ms cubic-bezier(0.32, 1.32, 0.54, 1)",
          opacity: reducedMotion ? (hovered ? 1 : 0) : 1,
        }}
        className="pointer-events-none absolute -bottom-[115%] -left-[22%] w-[148%] h-[230%] rounded-[50%]"
      />

      {/* Synchronized dual-layer vertical text roll */}
      <span className="relative z-10 h-[15px] overflow-hidden flex flex-col items-center justify-start leading-[15px]">
        <span
          style={{
            color: restText,
            transform: hovered ? "translate3d(0, -125%, 0)" : "translate3d(0, 0, 0)",
            transition: reducedMotion
              ? "opacity 120ms ease"
              : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="block h-[15px]"
        >
          {label}
        </span>
        <span
          aria-hidden="true"
          style={{
            color: hoverText,
            transform: hovered ? "translate3d(0, -100%, 0)" : "translate3d(0, 25%, 0)",
            transition: reducedMotion
              ? "opacity 120ms ease"
              : "transform 380ms cubic-bezier(0.34, 1.4, 0.64, 1)",
          }}
          className="block h-[15px]"
        >
          {displayHoverLabel}
        </span>
      </span>
    </button>
  );
};

interface KineticChaDiWordmarkProps {
  restWord: string;
  hoverWord: string;
  inkColor: string;
  elasticity: number;
  reducedMotion: boolean;
  onClick?: () => void;
}

const KineticChaDiWordmark = ({
  restWord,
  hoverWord,
  inkColor,
  elasticity,
  reducedMotion,
  onClick,
}: KineticChaDiWordmarkProps) => {
  const [hovered, setHovered] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const chadiMeasureRef = useRef<HTMLDivElement>(null);
  const devMeasureRef = useRef<HTMLDivElement>(null);

  const [metrics, setMetrics] = useState<{
    chadiOffsets: number[];
    devOffsets: number[];
    sharedChadiIdx: number;
    sharedDevIdx: number;
    containerWidth: number;
  }>({
    chadiOffsets: [-28, -14, -2, 12, 26],
    devOffsets: [-52, -38, -26, -15, -4, 7, 19, 31, 42],
    sharedChadiIdx: 3,
    sharedDevIdx: 0,
    containerWidth: 136,
  });

  const restChars = restWord.split("");
  const hoverChars = hoverWord.split("");

  const pivotCharIdxRest = (() => {
    const capD = restChars.findIndex((c) => c === "D");
    if (capD !== -1 && hoverChars.some((c) => c === "D")) return capD;
    for (let i = 0; i < restChars.length; i++) {
      if (hoverChars.some((hc) => hc.toLowerCase() === restChars[i].toLowerCase())) return i;
    }
    return 0;
  })();

  const pivotChar = restChars[pivotCharIdxRest] ?? "D";
  const pivotCharIdxHover = (() => {
    const exact = hoverChars.findIndex((c) => c === pivotChar);
    if (exact !== -1) return exact;
    const ci = hoverChars.findIndex((c) => c.toLowerCase() === pivotChar.toLowerCase());
    return ci !== -1 ? ci : 0;
  })();

  const computeOffsets = useCallback(() => {
    const cWrap = chadiMeasureRef.current;
    const dWrap = devMeasureRef.current;
    if (!cWrap || !dWrap) return;

    const cRect = cWrap.getBoundingClientRect();
    const dRect = dWrap.getBoundingClientRect();
    if (!cRect.width || !dRect.width) return;

    const cSpans = Array.from(cWrap.children) as HTMLElement[];
    const dSpans = Array.from(dWrap.children) as HTMLElement[];

    const chadiOffsets = cSpans.map((el) => {
      const r = el.getBoundingClientRect();
      return r.left - cRect.left + r.width / 2 - cRect.width / 2;
    });

    const devOffsets = dSpans.map((el) => {
      const r = el.getBoundingClientRect();
      return r.left - dRect.left + r.width / 2 - dRect.width / 2;
    });

    setMetrics({
      chadiOffsets,
      devOffsets,
      sharedChadiIdx: pivotCharIdxRest,
      sharedDevIdx: pivotCharIdxHover,
      containerWidth: Math.ceil(Math.max(cRect.width, dRect.width) + 28),
    });
  }, [pivotCharIdxRest, pivotCharIdxHover]);

  useLayoutEffect(() => {
    computeOffsets();
    const ro = new ResizeObserver(() => computeOffsets());
    if (chadiMeasureRef.current) ro.observe(chadiMeasureRef.current);
    if (devMeasureRef.current) ro.observe(devMeasureRef.current);
    return () => ro.disconnect();
  }, [computeOffsets, restWord, hoverWord]);

  const sharedRestX = metrics.chadiOffsets[metrics.sharedChadiIdx] ?? 0;
  const sharedHoverX = metrics.devOffsets[metrics.sharedDevIdx] ?? 0;

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => {
        setHasInteracted(true);
        setHovered(true);
      }}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => {
        setHasInteracted(true);
        setHovered(true);
      }}
      onBlur={() => setHovered(false)}
      aria-label={`${restWord} — ${hoverWord}`}
      style={{
        width: `${metrics.containerWidth}px`,
        color: inkColor,
        "--emn-stretch": (1 + 0.14 * elasticity).toFixed(2),
        "--emn-squash": Math.max(0.72, 1 - 0.18 * elasticity).toFixed(2),
      } as React.CSSProperties}
      className="relative h-[36px] flex items-center justify-center overflow-hidden select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9E00] rounded-full"
    >
      {/* Hidden glyph width calibrators */}
      <div
        ref={chadiMeasureRef}
        aria-hidden="true"
        className="absolute invisible pointer-events-none inline-flex items-baseline text-[23px] font-extrabold tracking-[-0.04em] leading-none whitespace-nowrap"
      >
        {restChars.map((ch, idx) => (
          <span key={`mc-${idx}`} className="inline-block">
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </div>
      <div
        ref={devMeasureRef}
        aria-hidden="true"
        className="absolute invisible pointer-events-none inline-flex items-baseline text-[22px] font-extrabold tracking-[-0.035em] leading-none whitespace-nowrap"
      >
        {hoverChars.map((ch, idx) => (
          <span key={`md-${idx}`} className="inline-block">
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </div>

      {/* Interactive kinetic letter stage */}
      <span className="relative w-full h-full flex items-center justify-center text-[23px] font-extrabold tracking-[-0.04em] leading-none">
        {restChars.map((ch, idx) => {
          if (idx === pivotCharIdxRest) return null;
          const x = metrics.chadiOffsets[idx] ?? 0;
          const order = idx < pivotCharIdxRest ? idx : idx - 1;
          return (
            <span
              key={`r-x-${idx}`}
              aria-hidden={hovered}
              style={{
                left: "50%",
                transform: `translate3d(calc(${x}px - 50%), 0, 0)`,
              }}
              className="absolute inline-flex items-center justify-center"
            >
              <span
                key={`r-${idx}-${hovered ? "out" : "in"}`}
                style={{
                  animation:
                    !hasInteracted || reducedMotion
                      ? "none"
                      : hovered
                        ? `chadi-emn-letter-drop-out 300ms cubic-bezier(0.55, 0.04, 0.68, 0.53) ${order * 26}ms forwards`
                        : `chadi-emn-letter-drop-in 540ms cubic-bezier(0.22, 1, 0.36, 1) ${140 + order * 34}ms both`,
                  opacity: reducedMotion ? (hovered ? 0 : 1) : !hasInteracted ? 1 : undefined,
                }}
                className="inline-block origin-bottom will-change-transform"
              >
                {ch === " " ? "\u00A0" : ch}
              </span>
            </span>
          );
        })}

        {/* Shared gliding pivot letter ("D") sliding smoothly into leading slot 0 */}
        <span
          style={{
            left: "50%",
            transform: `translate3d(calc(${hovered ? sharedHoverX : sharedRestX}px - 50%), 0, 0)`,
            transition: reducedMotion
              ? "transform 160ms ease"
              : "transform 480ms cubic-bezier(0.34, 1.38, 0.64, 1) 70ms",
          }}
          className="absolute inline-flex items-center justify-center will-change-transform"
        >
          <span className="inline-block">{pivotChar}</span>
        </span>

        {hoverChars.map((ch, idx) => {
          if (idx === pivotCharIdxHover) return null;
          const x = metrics.devOffsets[idx] ?? 0;
          const order = idx < pivotCharIdxHover ? idx : idx - 1;
          return (
            <span
              key={`h-x-${idx}`}
              aria-hidden={!hovered}
              style={{
                left: "50%",
                fontSize: "22px",
                letterSpacing: "-0.035em",
                transform: `translate3d(calc(${x}px - 50%), 0, 0)`,
              }}
              className="absolute inline-flex items-center justify-center"
            >
              <span
                key={`h-${idx}-${hovered ? "in" : "out"}`}
                style={{
                  animation:
                    !hasInteracted || reducedMotion
                      ? "none"
                      : hovered
                        ? `chadi-emn-letter-drop-in 540ms cubic-bezier(0.22, 1, 0.36, 1) ${155 + order * 32}ms both`
                        : `chadi-emn-letter-drop-out 270ms cubic-bezier(0.55, 0.04, 0.68, 0.53) ${order * 20}ms forwards`,
                  opacity: reducedMotion ? (hovered ? 1 : 0) : !hasInteracted ? 0 : undefined,
                }}
                className="inline-block origin-bottom will-change-transform"
              >
                {ch === " " ? "\u00A0" : ch}
              </span>
            </span>
          );
        })}
      </span>
    </button>
  );
};

/**
 * Pure white hand-drawn SVG calligraphic strokes matching reference screenshots:
 * 0 -> Sharp Z-Fold Swoosh (Screenshot 1)
 * 1 -> Multi-Wave Scallop (Screenshot 2)
 * 2 -> Signature Center-Loop Ribbon (Screenshot 3)
 * 3 -> Tapered Arch Brush Sweep
 */
const MenuHoverLine = ({
  variant,
  active,
  reducedMotion,
}: {
  variant: number;
  active: boolean;
  reducedMotion: boolean;
}) => {
  const strokeColor = "#FFFFFF";

  if (variant === 0) {
    // Z-Fold Swoosh (Screenshot 1)
    return (
      <svg
        viewBox="0 0 200 18"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -left-1.5 -right-1.5 -bottom-[9px] w-[calc(100%+12px)] h-[14px] overflow-visible"
      >
        <path
          d="M 4 8 Q 92 6 188 7 L 54 14 Q 114 11 194 11"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            strokeDasharray: 380,
            strokeDashoffset: active ? 0 : 380,
            opacity: active ? 1 : 0,
            transition: reducedMotion
              ? "opacity 120ms ease"
              : "stroke-dashoffset 440ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease",
          }}
        />
      </svg>
    );
  }

  if (variant === 1) {
    // Multi-Wave Scallop (Screenshot 2)
    return (
      <svg
        viewBox="0 0 216 14"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -left-1 -right-1 -bottom-[8px] w-[calc(100%+8px)] h-[11px] overflow-visible"
      >
        <path
          d="M 3 7 Q 15 2, 27 7 T 51 7 T 75 7 T 99 7 T 123 7 T 147 7 T 171 7 T 195 7 T 213 7"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.7"
          strokeLinecap="round"
          style={{
            strokeDasharray: 260,
            strokeDashoffset: active ? 0 : 260,
            opacity: active ? 1 : 0,
            transition: reducedMotion
              ? "opacity 120ms ease"
              : "stroke-dashoffset 430ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease",
          }}
        />
      </svg>
    );
  }

  if (variant === 2) {
    // Signature Center-Loop Ribbon (Screenshot 3)
    return (
      <svg
        viewBox="0 0 210 20"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -left-1.5 -right-1.5 -bottom-[10px] w-[calc(100%+12px)] h-[15px] overflow-visible"
      >
        <path
          d="M 4 11 C 46 4, 96 5, 118 10 C 127 12.5, 118 17.5, 98 16 C 82 14.5, 90 6.5, 134 6.5 C 164 6.5, 188 8.5, 206 10.5"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.7"
          strokeLinecap="round"
          style={{
            strokeDasharray: 280,
            strokeDashoffset: active ? 0 : 280,
            opacity: active ? 1 : 0,
            transition: reducedMotion
              ? "opacity 120ms ease"
              : "stroke-dashoffset 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease",
          }}
        />
      </svg>
    );
  }

  // Variant 3: Tapered Calligraphic Arch Sweep
  return (
    <svg
      viewBox="0 0 200 14"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute -left-1 -right-1 -bottom-[8px] w-[calc(100%+8px)] h-[11px] overflow-visible"
    >
      <path
        d="M 4 10 Q 98 1.5 196 9.5"
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.8"
        strokeLinecap="round"
        style={{
          strokeDasharray: 220,
          strokeDashoffset: active ? 0 : 220,
          opacity: active ? 1 : 0,
          transition: reducedMotion
            ? "opacity 120ms ease"
            : "stroke-dashoffset 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease",
        }}
      />
    </svg>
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
  const lastHoverVariantRef = useRef<Record<number, number>>({});

  const [containerWidth, setContainerWidth] = useState(1200);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileCtaVisible, setMobileCtaVisible] = useState(false);
  const [cardBounce, setCardBounce] = useState<0 | 1 | 2>(0);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [rowLineVariants, setRowLineVariants] = useState<Record<number, number>>({});
  const [reducedMotion, setReducedMotion] = useState(false);

  const toggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
    if (!reducedMotion) {
      setCardBounce((b) => (b === 1 ? 2 : 1));
    }
  }, [reducedMotion]);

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

  // Reveal secondary floating Book a Call button right after the mobile drawer finishes opening
  useEffect(() => {
    if (!isMobile || !menuOpen) {
      setMobileCtaVisible(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setMobileCtaVisible(true);
    }, reducedMotion ? 40 : 340);
    return () => window.clearTimeout(timer);
  }, [isMobile, menuOpen, reducedMotion]);

  const handleRowHoverStart = (idx: number) => {
    const prev = lastHoverVariantRef.current[idx] ?? -1;
    const pool = Array.from({ length: MENU_UNDERLINE_VARIANTS }, (_, i) => i).filter(
      (v) => v !== prev
    );
    const next = pool[Math.floor(Math.random() * pool.length)];
    lastHoverVariantRef.current[idx] = next;
    setRowLineVariants((current) => ({ ...current, [idx]: next }));
    setHoveredRow(idx);
  };

  const handleRowHoverEnd = (idx: number) => {
    setHoveredRow((curr) => (curr === idx ? null : curr));
  };

  const elasticBezier = reducedMotion
    ? "ease"
    : `cubic-bezier(0.34, ${(1 + 0.34 * elasticity).toFixed(2)}, 0.64, 1)`;

  // On mobile: narrow 2-item bar widens noticeably horizontally when clicked open
  const restingWidth = isMobile ? "244px" : "min(560px, calc(100% - 48px))";
  const expandedWidth = isMobile ? "calc(100% - 24px)" : "min(840px, calc(100% - 48px))";
  const rowHeight = isMobile ? 50 : 56;
  const expandedHeight = `${Math.max(396, 54 + links.length * rowHeight + (isMobile ? 42 : 4))}px`;

  const cardAnimName =
    cardBounce === 1 ? "chadi-emn-card-liquid-a" : cardBounce === 2 ? "chadi-emn-card-liquid-b" : "none";

  const floatingCapsule = (
    <div className="relative z-40 w-full pt-3 sm:pt-4 px-3 flex flex-col items-center pointer-events-none">
      <div
        style={{
          width: menuOpen ? expandedWidth : restingWidth,
          height: menuOpen ? expandedHeight : "54px",
          borderRadius: menuOpen ? "22px" : "27px",
          animation:
            cardBounce > 0 && !reducedMotion
              ? `${cardAnimName} 660ms cubic-bezier(0.22, 1, 0.36, 1)`
              : "none",
          transition: reducedMotion
            ? "opacity 160ms ease"
            : `width 520ms ${elasticBezier}, height 560ms ${elasticBezier}, border-radius 420ms ease, box-shadow 360ms ease`,
        }}
        className="pointer-events-auto relative overflow-hidden bg-white shadow-[0_12px_36px_rgba(56,25,11,0.12)] border border-black/[0.06]"
      >
        {/* Dual-layer expanding color chase: Leading Amber (#FF9E00) owns the growing outer edge, Espresso (#38190B) follows behind */}
        <div
          aria-hidden="true"
          style={{
            backgroundColor: accentColor,
            transformOrigin: "center top",
            borderRadius: menuOpen ? "22px" : "27px",
            transform: "scale3d(1, 1, 1)",
            opacity: menuOpen ? 1 : 0,
            transition: reducedMotion
              ? "opacity 120ms ease"
              : menuOpen
                ? "opacity 90ms ease"
                : "opacity 180ms ease 290ms",
          }}
          className="absolute inset-0 z-0 pointer-events-none"
        />

        <div
          aria-hidden="true"
          style={{
            backgroundColor: inkColor,
            transformOrigin: "center top",
            borderRadius: menuOpen ? "22px" : "27px",
            transform: menuOpen ? "scale3d(1, 1, 1)" : "scale3d(0.62, 0.08, 1)",
            opacity: menuOpen ? 1 : 0,
            transition: reducedMotion
              ? "opacity 140ms ease"
              : menuOpen
                ? `transform 510ms ${elasticBezier} 90ms, opacity 140ms ease 40ms`
                : "transform 330ms cubic-bezier(0.4, 0, 0.2, 1), opacity 140ms ease 240ms",
          }}
          className="absolute inset-0 z-[1] pointer-events-none"
        />

        {/* Top Bar Row: 3 zones on Desktop; compact 2 items (MENU + ChaDi) on Mobile */}
        <div
          className={`relative z-10 h-[54px] px-2.5 sm:px-3 ${
            isMobile
              ? "flex items-center justify-between gap-2"
              : "grid grid-cols-[1fr_auto_1fr] items-center"
          }`}
        >
          {/* Left: MENU / CLOSE liquid dome button */}
          <div className="justify-self-start flex items-center">
            <LiquidEdgePillButton
              label={menuOpen ? "CLOSE" : "MENU"}
              hoverLabel={menuOpen ? "CLOSE" : "MENU"}
              restBg={menuOpen ? "#FFFFFF" : inkColor}
              restText={menuOpen ? inkColor : "#FFFFFF"}
              hoverBg={menuOpen ? accentColor : "#FFFFFF"}
              hoverText={inkColor}
              borderColor={menuOpen ? "#FFFFFF" : inkColor}
              elasticity={elasticity}
              reducedMotion={reducedMotion}
              onClick={toggleMenu}
              ariaExpanded={menuOpen}
              ariaLabel={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            />
          </div>

          {/* Center / Mobile Right: ChaDi <-> Developer kinetic wordmark */}
          <div
            className={`${
              isMobile ? "pr-1.5" : "justify-self-center"
            } flex items-center justify-center`}
          >
            <KineticChaDiWordmark
              restWord={brandName}
              hoverWord={hoverBrandName}
              inkColor={menuOpen ? "#FFFFFF" : inkColor}
              elasticity={elasticity}
              reducedMotion={reducedMotion}
              onClick={() => onNavigate?.(brandName, "#top")}
            />
          </div>

          {/* Right CTA inside navbar bar on Desktop only */}
          {!isMobile && (
            <div className="justify-self-end flex items-center">
              <LiquidEdgePillButton
                label={ctaLabel}
                hoverLabel={ctaLabel}
                restBg={menuOpen ? "#FFFFFF" : inkColor}
                restText={menuOpen ? inkColor : "#FFFFFF"}
                hoverBg={menuOpen ? accentColor : "#FFFFFF"}
                hoverText={inkColor}
                borderColor={menuOpen ? "#FFFFFF" : inkColor}
                elasticity={elasticity}
                reducedMotion={reducedMotion}
                onClick={() => {
                  onNavigate?.(ctaLabel, "#book-a-call");
                  setMenuOpen(false);
                }}
                className="px-5 text-[11px]"
              />
            </div>
          )}
        </div>

        {/* Expanded Stacked Portfolio Navigation Links */}
        <nav
          aria-label="Portfolio navigation"
          style={{
            opacity: menuOpen ? 1 : 0,
            transform: menuOpen ? "translate3d(0, 0, 0)" : "translate3d(0, -10px, 0)",
            pointerEvents: menuOpen ? "auto" : "none",
            transition: reducedMotion
              ? "opacity 120ms ease"
              : menuOpen
                ? "opacity 240ms ease 140ms, transform 380ms cubic-bezier(0.22, 1, 0.36, 1) 120ms"
                : "opacity 140ms ease, transform 160ms ease",
          }}
          className={`relative z-10 w-full ${isMobile ? "pb-6" : "pb-0"} flex flex-col divide-y divide-white/[0.08] border-t border-white/[0.08]`}
        >
          {links.map((item, idx) => {
            const active = hoveredRow === idx;
            const variant = rowLineVariants[idx] ?? 0;

            return (
              <div
                key={`${item.label}-${idx}`}
                className="flex items-center justify-center h-[50px] sm:h-[56px]"
                style={{
                  opacity: menuOpen ? 1 : 0,
                  transform: menuOpen ? "translate3d(0, 0, 0)" : "translate3d(0, 12px, 0)",
                  transition: reducedMotion
                    ? "opacity 120ms ease"
                    : menuOpen
                      ? `opacity 260ms ease ${150 + idx * 38}ms, transform 380ms cubic-bezier(0.22, 1.25, 0.36, 1) ${145 + idx * 38}ms`
                      : "opacity 110ms ease, transform 140ms ease",
                }}
              >
                <button
                  type="button"
                  onMouseEnter={() => handleRowHoverStart(idx)}
                  onMouseLeave={() => handleRowHoverEnd(idx)}
                  onFocus={() => handleRowHoverStart(idx)}
                  onBlur={() => handleRowHoverEnd(idx)}
                  onClick={() => {
                    onNavigate?.(item.label, item.href);
                    setMenuOpen(false);
                  }}
                  style={{ color: accentColor }}
                  className="relative inline-flex items-center justify-center px-2 py-1 uppercase text-[17px] sm:text-[20px] font-extrabold tracking-[-0.025em] leading-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded"
                >
                  <span
                    style={{
                      transform: active ? "translate3d(0, -1px, 0)" : "translate3d(0, 0, 0)",
                      transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    {item.label}
                  </span>
                  <MenuHoverLine
                    variant={variant}
                    active={active}
                    reducedMotion={reducedMotion}
                  />
                </button>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Second Floating Book a Call Pill Appearing Below Expanded Mobile Drawer */}
      {isMobile && (
        <div
          style={{
            opacity: mobileCtaVisible ? 1 : 0,
            transform: mobileCtaVisible
              ? "translate3d(0, 0, 0) scale(1)"
              : "translate3d(0, -10px, 0) scale(0.9)",
            pointerEvents: mobileCtaVisible ? "auto" : "none",
            transition: reducedMotion
              ? "opacity 140ms ease"
              : `opacity 240ms ease, transform 400ms ${elasticBezier}`,
          }}
          className="mt-2.5 flex justify-center"
        >
          <LiquidEdgePillButton
            label={ctaLabel}
            hoverLabel={ctaLabel}
            restBg="#FFFFFF"
            restText={inkColor}
            hoverBg={accentColor}
            hoverText={inkColor}
            borderColor="rgba(56, 25, 11, 0.14)"
            elasticity={elasticity}
            reducedMotion={reducedMotion}
            onClick={() => {
              onNavigate?.(ctaLabel, "#book-a-call");
              setMenuOpen(false);
            }}
            className="min-h-[42px] px-7 shadow-[0_12px_28px_rgba(56,25,11,0.22)]"
          />
        </div>
      )}
    </div>
  );

  const keyframeStyles = (
    <style>{`
      @keyframes chadi-emn-fluffy-a {
        0% { transform: scale3d(1, 1, 1); }
        28% { transform: scale3d(var(--emn-sx1, 1.07), var(--emn-sy1, 0.91), 1); }
        56% { transform: scale3d(var(--emn-sx2, 0.97), var(--emn-sy2, 1.05), 1); }
        78% { transform: scale3d(1.02, 0.985, 1); }
        100% { transform: scale3d(1, 1, 1); }
      }
      @keyframes chadi-emn-fluffy-b {
        0% { transform: scale3d(1, 1, 1); }
        28% { transform: scale3d(var(--emn-sx1, 1.07), var(--emn-sy1, 0.91), 1); }
        56% { transform: scale3d(var(--emn-sx2, 0.97), var(--emn-sy2, 1.05), 1); }
        78% { transform: scale3d(1.02, 0.985, 1); }
        100% { transform: scale3d(1, 1, 1); }
      }
      @keyframes chadi-emn-card-liquid-a {
        0% { transform: scale3d(1, 1, 1); }
        42% { transform: scale3d(1.018, 0.978, 1); }
        74% { transform: scale3d(0.992, 1.014, 1); }
        100% { transform: scale3d(1, 1, 1); }
      }
      @keyframes chadi-emn-card-liquid-b {
        0% { transform: scale3d(1, 1, 1); }
        42% { transform: scale3d(1.018, 0.978, 1); }
        74% { transform: scale3d(0.992, 1.014, 1); }
        100% { transform: scale3d(1, 1, 1); }
      }
      @keyframes chadi-emn-letter-drop-in {
        0% {
          transform: translate3d(0, -135%, 0) scaleY(var(--emn-stretch, 1.18)) scaleX(0.86);
          opacity: 0;
        }
        46% {
          transform: translate3d(0, 3px, 0) scaleY(var(--emn-squash, 0.78)) scaleX(1.15);
          opacity: 1;
        }
        72% {
          transform: translate3d(0, -2.5px, 0) scaleY(1.09) scaleX(0.94);
          opacity: 1;
        }
        88% {
          transform: translate3d(0, 1px, 0) scaleY(0.97) scaleX(1.02);
          opacity: 1;
        }
        100% {
          transform: translate3d(0, 0, 0) scaleY(1) scaleX(1);
          opacity: 1;
        }
      }
      @keyframes chadi-emn-letter-drop-out {
        0% {
          transform: translate3d(0, 0, 0) scaleY(1) scaleX(1);
          opacity: 1;
        }
        28% {
          transform: translate3d(0, -2px, 0) scaleY(0.86) scaleX(1.1);
          opacity: 1;
        }
        100% {
          transform: translate3d(0, 130%, 0) scaleY(1.16) scaleX(0.88);
          opacity: 0;
        }
      }
    `}</style>
  );

  if (!includeHero) {
    return (
      <div
        ref={containerRef}
        style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
        className={`relative w-full min-h-[76px] ${className}`}
      >
        {keyframeStyles}
        {floatingCapsule}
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
        isMobile ? "min-h-[690px]" : "min-h-[590px] md:min-h-[630px]"
      } flex flex-col justify-between select-none ${className}`}
    >
      {keyframeStyles}

      {/* Top Centered Floating Pill Overlay */}
      <div className="absolute top-0 inset-x-0 z-40">{floatingCapsule}</div>

      {isMobile ? (
        /* Mobile 390px Composition: Clear Space Below Navbar, Bold Large Character & Book a Call Lowered Closer to Headline */
        <div className="relative z-10 flex-1 flex flex-col justify-end gap-4 px-4 pt-[94px] pb-6">
          {/* Upper Row: Book a Call anchored along bottom edge on left; Bold Enlarged Transparent Character cleared below navbar on right */}
          <div className="relative w-full flex items-end justify-between min-h-[348px]">
            <div className="relative z-20 pb-1.5 shrink-0">
              <LiquidEdgePillButton
                label={heroCtaLabel}
                hoverLabel={heroCtaLabel}
                restBg={inkColor}
                restText="#FFFFFF"
                hoverBg="#FFFFFF"
                hoverText={inkColor}
                borderColor={inkColor}
                elasticity={elasticity}
                reducedMotion={reducedMotion}
                onClick={() => onNavigate?.(heroCtaLabel, "#book-a-call")}
                className="min-h-[42px] px-5 text-[11px]"
              />
            </div>

            <div className="relative flex-1 h-[360px] flex items-end justify-center overflow-visible">
              <img
                src={heroImageUrl}
                alt={`${brandName} developer illustration`}
                referrerPolicy="no-referrer"
                className="h-[432px] w-auto max-w-none object-contain object-bottom select-none pointer-events-none -ml-10 mr-1"
              />
            </div>
          </div>

          {/* Lower Typography Stack: Bold Title then Editorial Description */}
          <div className="relative z-20">
            <h1
              style={{ color: inkColor }}
              className="text-[35px] leading-[0.94] font-extrabold uppercase tracking-[-0.04em] [text-wrap:balance]"
            >
              {heroHeadline}
            </h1>
            <p
              style={{
                color: inkColor,
                fontFamily: "'Fraunces', Georgia, serif",
              }}
              className="mt-2.5 italic font-normal text-[21px] leading-[1.16] max-w-[330px]"
            >
              {heroSubheadline}
            </p>
          </div>
        </div>
      ) : (
        /* Desktop Composition: Headline + Fraunces Italic + CTA on Left | Tall Seamless Character on Right */
        <div className="relative z-10 flex-1 grid grid-cols-[1.04fr_0.96fr] items-stretch pl-10 lg:pl-16 pr-3 lg:pr-6 pt-[66px] pb-0">
          <div className="flex flex-col justify-center pb-12">
            <h1
              style={{ color: inkColor }}
              className="text-[44px] sm:text-[54px] lg:text-[62px] leading-[0.92] font-extrabold uppercase tracking-[-0.04em] [text-wrap:balance]"
            >
              {heroHeadline}
            </h1>

            <p
              style={{
                color: inkColor,
                fontFamily: "'Fraunces', Georgia, serif",
              }}
              className="mt-4 italic font-normal leading-[1.15] text-[26px] sm:text-[31px] max-w-[440px]"
            >
              {heroSubheadline}
            </p>

            <div className="mt-9 self-start lg:self-center">
              <LiquidEdgePillButton
                label={heroCtaLabel}
                hoverLabel={heroCtaLabel}
                restBg={inkColor}
                restText="#FFFFFF"
                hoverBg="#FFFFFF"
                hoverText={inkColor}
                borderColor={inkColor}
                elasticity={elasticity}
                reducedMotion={reducedMotion}
                onClick={() => onNavigate?.(heroCtaLabel, "#book-a-call")}
                className="min-h-[44px] px-7 text-[11.5px]"
              />
            </div>
          </div>

          <div className="relative flex items-end justify-end min-h-[530px] overflow-hidden">
            <img
              src={heroImageUrl}
              alt={`${brandName} developer portfolio illustration`}
              referrerPolicy="no-referrer"
              className="w-full max-w-[490px] h-[545px] object-contain object-bottom translate-y-6 scale-[1.18] origin-bottom select-none pointer-events-none"
            />
          </div>
        </div>
      )}
    </section>
  );
};

export default ElasticMorphNavbar;
