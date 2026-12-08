import { useState, useEffect, useRef } from "react";
import ElasticMorphNavbar, {
  DEFAULT_ELASTIC_MORPH_LINKS,
  DEFAULT_ELASTIC_HERO_ART,
  ElasticMorphNavLink,
} from "@/components/animations/ElasticMorphNavbar";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw, Upload } from "lucide-react";

const serializeAssetRef = (val: string, fallback: string) => {
  if (!val) return '""';
  if (val.startsWith("data:") || val.startsWith("blob:") || val.startsWith("/src/") || val.startsWith("/assets/")) {
    return JSON.stringify(fallback);
  }
  return JSON.stringify(val);
};

const generateElasticMorphCode = (opts: {
  exportScope: "navbar" | "full";
  brandName: string;
  hoverBrandName: string;
  ctaLabel: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroCtaLabel: string;
  heroImageUrl: string;
  canvasColor: string;
  inkColor: string;
  accentColor: string;
  elasticity: number;
  links: ElasticMorphNavLink[];
}) => {
  const includeHeroDefault = opts.exportScope === "full";
  const serializedLinks = opts.links
    .map((l) => `  { label: ${JSON.stringify(l.label)}, href: ${JSON.stringify(l.href)} }`)
    .join(",\n");

  const returnBody = `  if (!includeHero) {
    return (
      <div
        ref={containerRef}
        style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
        className={\`relative w-full min-h-[76px] \${className}\`}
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
      className={\`relative w-full overflow-hidden rounded-2xl \${
        isMobile ? "min-h-[690px]" : "min-h-[590px] md:min-h-[630px]"
      } flex flex-col justify-between select-none \${className}\`}
    >
      {keyframeStyles}
      <div className="absolute top-0 inset-x-0 z-40">{floatingCapsule}</div>

      {isMobile ? (
        <div className="relative z-10 flex-1 flex flex-col justify-end gap-4 px-4 pt-[94px] pb-6">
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
                alt={\`\${brandName} developer illustration\`}
                referrerPolicy="no-referrer"
                className="h-[432px] w-auto max-w-none object-contain object-bottom select-none pointer-events-none -ml-10 mr-1"
              />
            </div>
          </div>
          <div className="relative z-20">
            <h1
              style={{ color: inkColor }}
              className="text-[35px] leading-[0.94] font-extrabold uppercase tracking-[-0.04em] [text-wrap:balance]"
            >
              {heroHeadline}
            </h1>
            <p
              style={{ color: inkColor, fontFamily: "'Fraunces', Georgia, serif" }}
              className="mt-2.5 italic font-normal text-[21px] leading-[1.16] max-w-[330px]"
            >
              {heroSubheadline}
            </p>
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex-1 grid grid-cols-[1.04fr_0.96fr] items-stretch pl-10 lg:pl-16 pr-3 lg:pr-6 pt-[66px] pb-0">
          <div className="flex flex-col justify-center pb-12">
            <h1
              style={{ color: inkColor }}
              className="text-[44px] sm:text-[54px] lg:text-[62px] leading-[0.92] font-extrabold uppercase tracking-[-0.04em] [text-wrap:balance]"
            >
              {heroHeadline}
            </h1>
            <p
              style={{ color: inkColor, fontFamily: "'Fraunces', Georgia, serif" }}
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
              alt={\`\${brandName} developer portfolio illustration\`}
              referrerPolicy="no-referrer"
              className="w-full max-w-[490px] h-[545px] object-contain object-bottom translate-y-6 scale-[1.18] origin-bottom select-none pointer-events-none"
            />
          </div>
        </div>
      )}
    </section>
  );`;

  return `import { useState, useRef, useEffect, useLayoutEffect, useCallback } from "react";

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

const DEFAULT_LINKS: ElasticMorphNavLink[] = [
${serializedLinks}
];

const MENU_UNDERLINE_VARIANTS = 4;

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
}: {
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
}) => {
  const [hovered, setHovered] = useState(false);
  const [bounceToggle, setBounceToggle] = useState<0 | 1 | 2>(0);
  const displayHoverLabel = hoverLabel ?? label;

  const triggerBounce = () => {
    if (!reducedMotion) setBounceToggle((prev) => (prev === 1 ? 2 : 1));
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
      onMouseEnter={() => { setHovered(true); triggerBounce(); }}
      onMouseLeave={() => { setHovered(false); triggerBounce(); }}
      aria-expanded={ariaExpanded}
      aria-label={ariaLabel ?? label}
      style={{
        backgroundColor: restBg,
        borderColor,
        "--emn-sx1": scaleXPeak,
        "--emn-sy1": scaleYDip,
        "--emn-sx2": scaleXRebound,
        "--emn-sy2": scaleYRebound,
        animation: bounceToggle > 0 && !reducedMotion ? \`\${squishAnimName} 520ms cubic-bezier(0.22, 1, 0.36, 1)\` : "none",
      } as React.CSSProperties}
      className={\`relative overflow-hidden rounded-full border-[1.5px] min-h-[38px] px-5 flex items-center justify-center uppercase text-[11px] font-bold tracking-[0.06em] whitespace-nowrap shrink-0 select-none cursor-pointer \${className}\`}
    >
      <span
        aria-hidden="true"
        style={{
          backgroundColor: hoverBg,
          transformOrigin: "26% 100%",
          transform: hovered ? "translate3d(0, 0, 0) scale(1.22)" : "translate3d(-14%, 104%, 0) scale(0.42)",
          transition: reducedMotion ? "opacity 140ms ease" : "transform 460ms cubic-bezier(0.32, 1.32, 0.54, 1)",
          opacity: reducedMotion ? (hovered ? 1 : 0) : 1,
        }}
        className="pointer-events-none absolute -bottom-[115%] -left-[22%] w-[148%] h-[230%] rounded-[50%]"
      />
      <span className="relative z-10 h-[15px] overflow-hidden flex flex-col items-center justify-start leading-[15px]">
        <span
          style={{
            color: restText,
            transform: hovered ? "translate3d(0, -125%, 0)" : "translate3d(0, 0, 0)",
            transition: reducedMotion ? "opacity 120ms ease" : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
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
            transition: reducedMotion ? "opacity 120ms ease" : "transform 380ms cubic-bezier(0.34, 1.4, 0.64, 1)",
          }}
          className="block h-[15px]"
        >
          {displayHoverLabel}
        </span>
      </span>
    </button>
  );
};

const KineticChaDiWordmark = ({
  restWord,
  hoverWord,
  inkColor,
  elasticity,
  reducedMotion,
  onClick,
}: {
  restWord: string;
  hoverWord: string;
  inkColor: string;
  elasticity: number;
  reducedMotion: boolean;
  onClick?: () => void;
}) => {
  const [hovered, setHovered] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const chadiMeasureRef = useRef<HTMLDivElement>(null);
  const devMeasureRef = useRef<HTMLDivElement>(null);
  const [metrics, setMetrics] = useState({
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
    const chadiOffsets = Array.from(cWrap.children).map((el) => {
      const r = el.getBoundingClientRect();
      return r.left - cRect.left + r.width / 2 - cRect.width / 2;
    });
    const devOffsets = Array.from(dWrap.children).map((el) => {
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
      onMouseEnter={() => { setHasInteracted(true); setHovered(true); }}
      onMouseLeave={() => setHovered(false)}
      aria-label={\`\${restWord} — \${hoverWord}\`}
      style={{
        width: \`\${metrics.containerWidth}px\`,
        color: inkColor,
        "--emn-stretch": (1 + 0.14 * elasticity).toFixed(2),
        "--emn-squash": Math.max(0.72, 1 - 0.18 * elasticity).toFixed(2),
      } as React.CSSProperties}
      className="relative h-[36px] flex items-center justify-center overflow-hidden select-none cursor-pointer rounded-full"
    >
      <div ref={chadiMeasureRef} aria-hidden="true" className="absolute invisible pointer-events-none inline-flex items-baseline text-[23px] font-extrabold tracking-[-0.04em] leading-none whitespace-nowrap">
        {restChars.map((ch, idx) => <span key={idx} className="inline-block">{ch === " " ? "\\u00A0" : ch}</span>)}
      </div>
      <div ref={devMeasureRef} aria-hidden="true" className="absolute invisible pointer-events-none inline-flex items-baseline text-[22px] font-extrabold tracking-[-0.035em] leading-none whitespace-nowrap">
        {hoverChars.map((ch, idx) => <span key={idx} className="inline-block">{ch === " " ? "\\u00A0" : ch}</span>)}
      </div>
      <span className="relative w-full h-full flex items-center justify-center text-[23px] font-extrabold tracking-[-0.04em] leading-none">
        {restChars.map((ch, idx) => {
          if (idx === pivotCharIdxRest) return null;
          const x = metrics.chadiOffsets[idx] ?? 0;
          const order = idx < pivotCharIdxRest ? idx : idx - 1;
          return (
            <span key={\`r-x-\${idx}\`} aria-hidden={hovered} style={{ left: "50%", transform: \`translate3d(calc(\${x}px - 50%), 0, 0)\` }} className="absolute inline-flex items-center justify-center">
              <span
                key={\`r-\${idx}-\${hovered ? "out" : "in"}\`}
                style={{
                  animation: !hasInteracted || reducedMotion ? "none" : hovered ? \`chadi-emn-letter-drop-out 300ms cubic-bezier(0.55, 0.04, 0.68, 0.53) \${order * 26}ms forwards\` : \`chadi-emn-letter-drop-in 540ms cubic-bezier(0.22, 1, 0.36, 1) \${140 + order * 34}ms both\`,
                  opacity: reducedMotion ? (hovered ? 0 : 1) : !hasInteracted ? 1 : undefined,
                }}
                className="inline-block origin-bottom will-change-transform"
              >
                {ch === " " ? "\\u00A0" : ch}
              </span>
            </span>
          );
        })}
        <span
          style={{
            left: "50%",
            transform: \`translate3d(calc(\${hovered ? sharedHoverX : sharedRestX}px - 50%), 0, 0)\`,
            transition: reducedMotion ? "transform 160ms ease" : "transform 480ms cubic-bezier(0.34, 1.38, 0.64, 1) 70ms",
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
            <span key={\`h-x-\${idx}\`} aria-hidden={!hovered} style={{ left: "50%", fontSize: "22px", letterSpacing: "-0.035em", transform: \`translate3d(calc(\${x}px - 50%), 0, 0)\` }} className="absolute inline-flex items-center justify-center">
              <span
                key={\`h-\${idx}-\${hovered ? "in" : "out"}\`}
                style={{
                  animation: !hasInteracted || reducedMotion ? "none" : hovered ? \`chadi-emn-letter-drop-in 540ms cubic-bezier(0.22, 1, 0.36, 1) \${155 + order * 32}ms both\` : \`chadi-emn-letter-drop-out 270ms cubic-bezier(0.55, 0.04, 0.68, 0.53) \${order * 20}ms forwards\`,
                  opacity: reducedMotion ? (hovered ? 1 : 0) : !hasInteracted ? 0 : undefined,
                }}
                className="inline-block origin-bottom will-change-transform"
              >
                {ch === " " ? "\\u00A0" : ch}
              </span>
            </span>
          );
        })}
      </span>
    </button>
  );
};

const MenuHoverLine = ({ variant, active, reducedMotion }: { variant: number; active: boolean; reducedMotion: boolean }) => {
  const strokeColor = "#FFFFFF";
  if (variant === 0) {
    return (
      <svg viewBox="0 0 200 18" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute -left-1.5 -right-1.5 -bottom-[9px] w-[calc(100%+12px)] h-[14px] overflow-visible">
        <path d="M 4 8 Q 92 6 188 7 L 54 14 Q 114 11 194 11" fill="none" stroke={strokeColor} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" style={{ strokeDasharray: 380, strokeDashoffset: active ? 0 : 380, opacity: active ? 1 : 0, transition: reducedMotion ? "opacity 120ms ease" : "stroke-dashoffset 440ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease" }} />
      </svg>
    );
  }
  if (variant === 1) {
    return (
      <svg viewBox="0 0 216 14" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute -left-1 -right-1 -bottom-[8px] w-[calc(100%+8px)] h-[11px] overflow-visible">
        <path d="M 3 7 Q 15 2, 27 7 T 51 7 T 75 7 T 99 7 T 123 7 T 147 7 T 171 7 T 195 7 T 213 7" fill="none" stroke={strokeColor} strokeWidth="2.7" strokeLinecap="round" style={{ strokeDasharray: 260, strokeDashoffset: active ? 0 : 260, opacity: active ? 1 : 0, transition: reducedMotion ? "opacity 120ms ease" : "stroke-dashoffset 430ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease" }} />
      </svg>
    );
  }
  if (variant === 2) {
    return (
      <svg viewBox="0 0 210 20" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute -left-1.5 -right-1.5 -bottom-[10px] w-[calc(100%+12px)] h-[15px] overflow-visible">
        <path d="M 4 11 C 46 4, 96 5, 118 10 C 127 12.5, 118 17.5, 98 16 C 82 14.5, 90 6.5, 134 6.5 C 164 6.5, 188 8.5, 206 10.5" fill="none" stroke={strokeColor} strokeWidth="2.7" strokeLinecap="round" style={{ strokeDasharray: 280, strokeDashoffset: active ? 0 : 280, opacity: active ? 1 : 0, transition: reducedMotion ? "opacity 120ms ease" : "stroke-dashoffset 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease" }} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute -left-1 -right-1 -bottom-[8px] w-[calc(100%+8px)] h-[11px] overflow-visible">
      <path d="M 4 10 Q 98 1.5 196 9.5" fill="none" stroke={strokeColor} strokeWidth="2.8" strokeLinecap="round" style={{ strokeDasharray: 220, strokeDashoffset: active ? 0 : 220, opacity: active ? 1 : 0, transition: reducedMotion ? "opacity 120ms ease" : "stroke-dashoffset 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease" }} />
    </svg>
  );
};

export const ElasticMorphNavbar = ({
  brandName = ${JSON.stringify(opts.brandName)},
  hoverBrandName = ${JSON.stringify(opts.hoverBrandName)},
  ctaLabel = ${JSON.stringify(opts.ctaLabel)},
  heroHeadline = ${JSON.stringify(opts.heroHeadline)},
  heroSubheadline = ${JSON.stringify(opts.heroSubheadline)},
  heroCtaLabel = ${JSON.stringify(opts.heroCtaLabel)},
  heroImageUrl = ${serializeAssetRef(opts.heroImageUrl, "/images/chadi-developer-cutout.png")},
  canvasColor = ${JSON.stringify(opts.canvasColor)},
  inkColor = ${JSON.stringify(opts.inkColor)},
  accentColor = ${JSON.stringify(opts.accentColor)},
  elasticity = ${opts.elasticity},
  links = DEFAULT_LINKS,
  includeHero = ${includeHeroDefault},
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
    if (!reducedMotion) setCardBounce((b) => (b === 1 ? 2 : 1));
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
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isMobile = forceMobile || containerWidth < 768;

  useEffect(() => {
    if (!isMobile || !menuOpen) { setMobileCtaVisible(false); return; }
    const timer = window.setTimeout(() => setMobileCtaVisible(true), reducedMotion ? 40 : 340);
    return () => window.clearTimeout(timer);
  }, [isMobile, menuOpen, reducedMotion]);

  const handleRowHoverStart = (idx: number) => {
    const prev = lastHoverVariantRef.current[idx] ?? -1;
    const pool = Array.from({ length: MENU_UNDERLINE_VARIANTS }, (_, i) => i).filter((v) => v !== prev);
    const next = pool[Math.floor(Math.random() * pool.length)];
    lastHoverVariantRef.current[idx] = next;
    setRowLineVariants((current) => ({ ...current, [idx]: next }));
    setHoveredRow(idx);
  };

  const elasticBezier = reducedMotion ? "ease" : \`cubic-bezier(0.34, \${(1 + 0.34 * elasticity).toFixed(2)}, 0.64, 1)\`;
  const restingWidth = isMobile ? "244px" : "min(560px, calc(100% - 48px))";
  const expandedWidth = isMobile ? "calc(100% - 24px)" : "min(840px, calc(100% - 48px))";
  const rowHeight = isMobile ? 50 : 56;
  const expandedHeight = \`\${Math.max(396, 54 + links.length * rowHeight + (isMobile ? 42 : 4))}px\`;
  const cardAnimName = cardBounce === 1 ? "chadi-emn-card-liquid-a" : cardBounce === 2 ? "chadi-emn-card-liquid-b" : "none";

  const floatingCapsule = (
    <div className="relative z-40 w-full pt-3 sm:pt-4 px-3 flex flex-col items-center pointer-events-none">
      <div
        style={{
          width: menuOpen ? expandedWidth : restingWidth,
          height: menuOpen ? expandedHeight : "54px",
          borderRadius: menuOpen ? "22px" : "27px",
          animation: cardBounce > 0 && !reducedMotion ? \`\${cardAnimName} 660ms cubic-bezier(0.22, 1, 0.36, 1)\` : "none",
          transition: reducedMotion ? "opacity 160ms ease" : \`width 520ms \${elasticBezier}, height 560ms \${elasticBezier}, border-radius 420ms ease, box-shadow 360ms ease\`,
        }}
        className="pointer-events-auto relative overflow-hidden bg-white shadow-[0_12px_36px_rgba(56,25,11,0.12)] border border-black/[0.06]"
      >
        <div
          aria-hidden="true"
          style={{
            backgroundColor: accentColor,
            borderRadius: menuOpen ? "22px" : "27px",
            opacity: menuOpen ? 1 : 0,
            transition: reducedMotion ? "opacity 120ms ease" : menuOpen ? "opacity 90ms ease" : "opacity 180ms ease 290ms",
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
            transition: reducedMotion ? "opacity 140ms ease" : menuOpen ? \`transform 510ms \${elasticBezier} 90ms, opacity 140ms ease 40ms\` : "transform 330ms cubic-bezier(0.4, 0, 0.2, 1), opacity 140ms ease 240ms",
          }}
          className="absolute inset-0 z-[1] pointer-events-none"
        />
        <div className={\`relative z-10 h-[54px] px-2.5 sm:px-3 \${isMobile ? "flex items-center justify-between gap-2" : "grid grid-cols-[1fr_auto_1fr] items-center"}\`}>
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
            />
          </div>
          <div className={\`\${isMobile ? "pr-1.5" : "justify-self-center"} flex items-center justify-center\`}>
            <KineticChaDiWordmark
              restWord={brandName}
              hoverWord={hoverBrandName}
              inkColor={menuOpen ? "#FFFFFF" : inkColor}
              elasticity={elasticity}
              reducedMotion={reducedMotion}
              onClick={() => onNavigate?.(brandName, "#top")}
            />
          </div>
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
                onClick={() => { onNavigate?.(ctaLabel, "#book-a-call"); setMenuOpen(false); }}
                className="px-5 text-[11px]"
              />
            </div>
          )}
        </div>
        <nav
          aria-label="Portfolio navigation"
          style={{
            opacity: menuOpen ? 1 : 0,
            transform: menuOpen ? "translate3d(0, 0, 0)" : "translate3d(0, -10px, 0)",
            pointerEvents: menuOpen ? "auto" : "none",
            transition: reducedMotion ? "opacity 120ms ease" : menuOpen ? "opacity 240ms ease 140ms, transform 380ms cubic-bezier(0.22, 1, 0.36, 1) 120ms" : "opacity 140ms ease, transform 160ms ease",
          }}
          className={\`relative z-10 w-full \${isMobile ? "pb-6" : "pb-0"} flex flex-col divide-y divide-white/[0.08] border-t border-white/[0.08]\`}
        >
          {links.map((item, idx) => {
            const active = hoveredRow === idx;
            const variant = rowLineVariants[idx] ?? 0;
            return (
              <div
                key={\`\${item.label}-\${idx}\`}
                className="flex items-center justify-center h-[50px] sm:h-[56px]"
                style={{
                  opacity: menuOpen ? 1 : 0,
                  transform: menuOpen ? "translate3d(0, 0, 0)" : "translate3d(0, 12px, 0)",
                  transition: reducedMotion ? "opacity 120ms ease" : menuOpen ? \`opacity 260ms ease \${150 + idx * 38}ms, transform 380ms cubic-bezier(0.22, 1.25, 0.36, 1) \${145 + idx * 38}ms\` : "opacity 110ms ease, transform 140ms ease",
                }}
              >
                <button
                  type="button"
                  onMouseEnter={() => handleRowHoverStart(idx)}
                  onMouseLeave={() => setHoveredRow((curr) => (curr === idx ? null : curr))}
                  onClick={() => { onNavigate?.(item.label, item.href); setMenuOpen(false); }}
                  style={{ color: accentColor }}
                  className="relative inline-flex items-center justify-center px-2 py-1 uppercase text-[17px] sm:text-[20px] font-extrabold tracking-[-0.025em] leading-none cursor-pointer"
                >
                  <span style={{ transform: active ? "translate3d(0, -1px, 0)" : "translate3d(0, 0, 0)", transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)" }}>
                    {item.label}
                  </span>
                  <MenuHoverLine variant={variant} active={active} reducedMotion={reducedMotion} />
                </button>
              </div>
            );
          })}
        </nav>
      </div>
      {isMobile && (
        <div
          style={{
            opacity: mobileCtaVisible ? 1 : 0,
            transform: mobileCtaVisible ? "translate3d(0, 0, 0) scale(1)" : "translate3d(0, -10px, 0) scale(0.9)",
            pointerEvents: mobileCtaVisible ? "auto" : "none",
            transition: reducedMotion ? "opacity 140ms ease" : \`opacity 240ms ease, transform 400ms \${elasticBezier}\`,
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
            onClick={() => { onNavigate?.(ctaLabel, "#book-a-call"); setMenuOpen(false); }}
            className="min-h-[42px] px-7 shadow-[0_12px_28px_rgba(56,25,11,0.22)]"
          />
        </div>
      )}
    </div>
  );

  const keyframeStyles = (
    <style>{\`
      @keyframes chadi-emn-fluffy-a { 0% { transform: scale3d(1, 1, 1); } 28% { transform: scale3d(var(--emn-sx1, 1.07), var(--emn-sy1, 0.91), 1); } 56% { transform: scale3d(var(--emn-sx2, 0.97), var(--emn-sy2, 1.05), 1); } 78% { transform: scale3d(1.02, 0.985, 1); } 100% { transform: scale3d(1, 1, 1); } }
      @keyframes chadi-emn-fluffy-b { 0% { transform: scale3d(1, 1, 1); } 28% { transform: scale3d(var(--emn-sx1, 1.07), var(--emn-sy1, 0.91), 1); } 56% { transform: scale3d(var(--emn-sx2, 0.97), var(--emn-sy2, 1.05), 1); } 78% { transform: scale3d(1.02, 0.985, 1); } 100% { transform: scale3d(1, 1, 1); } }
      @keyframes chadi-emn-card-liquid-a { 0% { transform: scale3d(1, 1, 1); } 42% { transform: scale3d(1.018, 0.978, 1); } 74% { transform: scale3d(0.992, 1.014, 1); } 100% { transform: scale3d(1, 1, 1); } }
      @keyframes chadi-emn-card-liquid-b { 0% { transform: scale3d(1, 1, 1); } 42% { transform: scale3d(1.018, 0.978, 1); } 74% { transform: scale3d(0.992, 1.014, 1); } 100% { transform: scale3d(1, 1, 1); } }
      @keyframes chadi-emn-letter-drop-in { 0% { transform: translate3d(0, -135%, 0) scaleY(var(--emn-stretch, 1.18)) scaleX(0.86); opacity: 0; } 46% { transform: translate3d(0, 3px, 0) scaleY(var(--emn-squash, 0.78)) scaleX(1.15); opacity: 1; } 72% { transform: translate3d(0, -2.5px, 0) scaleY(1.09) scaleX(0.94); opacity: 1; } 88% { transform: translate3d(0, 1px, 0) scaleY(0.97) scaleX(1.02); opacity: 1; } 100% { transform: translate3d(0, 0, 0) scaleY(1) scaleX(1); opacity: 1; } }
      @keyframes chadi-emn-letter-drop-out { 0% { transform: translate3d(0, 0, 0) scaleY(1) scaleX(1); opacity: 1; } 28% { transform: translate3d(0, -2px, 0) scaleY(0.86) scaleX(1.1); opacity: 1; } 100% { transform: translate3d(0, 130%, 0) scaleY(1.16) scaleX(0.88); opacity: 0; } }
    \`}</style>
  );

${returnBody}
};

export default ElasticMorphNavbar;`;
};

const propsData = [
  { name: "brandName", type: "string", default: '"ChaDi"', description: "Centered resting brand wordmark whose non-pivot characters drop away on hover." },
  { name: "hoverBrandName", type: "string", default: '"Developer"', description: "Target role word formed when the shared letter D glides to index 0 and remaining letters bounce in top-to-bottom." },
  { name: "ctaLabel", type: "string", default: '"Book a Call"', description: "Right-aligned pill on desktop, and delayed floating action pill beneath expanded drawer on mobile." },
  { name: "heroHeadline", type: "string", default: '"WE CRAFT FLUID INTERFACES"', description: "Bold condensed uppercase statement displayed in the editorial hero." },
  { name: "heroSubheadline", type: "string", default: '"Where clean architecture meets liquid motion"', description: "Italic editorial serif tagline rendered in Fraunces below the display headline." },
  { name: "heroCtaLabel", type: "string", default: '"Book a Call"', description: "Primary hero CTA pill anchored along the character baseline on mobile and beneath text on desktop." },
  { name: "heroImageUrl", type: "string", default: "Seamless developer character cutout", description: "Enlarged pure-white-cutout editorial character artwork blended natively over the warm linen hero surface." },
  { name: "canvasColor", type: "string", default: '"#EFEBE6"', description: "Warm linen off-white backdrop tone across the portfolio stage." },
  { name: "inkColor", type: "string", default: '"#38190B"', description: "Deep roasted espresso ink used for headlines, resting buttons, and the trailing expanded menu panel." },
  { name: "accentColor", type: "string", default: '"#FF9E00"', description: "Vibrant amber accent leading the dual-layer menu expansion and link typography." },
  { name: "elasticity", type: "number", default: "1.15", description: "Controls rubbery squash-and-rebound overshoot intensity on pill hover, letter drop, and drawer settle." },
  { name: "links", type: "ElasticMorphNavLink[]", default: "6 portfolio sections", description: "Centered menu items accented by 4 non-repeating pure white hand-drawn SVG strokes." },
  { name: "includeHero", type: "boolean", default: "true", description: "Switch between copying just the standalone floating navbar or the complete portfolio hero section." },
  { name: "forceMobile", type: "boolean", default: "false", description: "Forces responsive 390px compact bar, delayed floating CTA, and mobile character-first hero framing." },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "Zero third-party dependencies — built strictly with React hooks, ResizeObserver, inline spring CSS, and inline SVG.",
  tailwind: "Works directly with Tailwind CSS v3.4+ and v4 utility classes alongside inline style keyframes.",
  fontsAndAliases: "Load Plus Jakarta Sans and Fraunces from Google Fonts for the editorial pairing. Copy as a standalone file with no alias imports required.",
  frameworks: "Built for React 18/19 + TypeScript. The ResizeObserver letter-offset solver and CSS keyframe bounce translate cleanly to Vue 3 or vanilla JS.",
};

const OVERVIEW_FAQS = [
  {
    question: "Can I customize this without editing code?",
    answer:
      "Yes. Open the Customize tab below to switch Code Output Scope (Navbar Only or Hero + Navbar), tune Liquid Elasticity (0.60×–1.80×), edit Resting and Hover Morph brand words, Navbar and Hero CTA labels, Hero Display Headline and Editorial Subheadline, Hero Illustration URL or uploaded artwork, Canvas, Ink, and Amber Accent colors, and all six Expanded Menu Links before copying your TSX. External image URLs stay baked directly into the exported TSX; files uploaded from disk preview locally as data URLs, so host them or save them in /public/images/ when shipping.",
  },
  {
    question: "How do the pure white hover strokes, ChaDi-to-Developer morph, and 390px mobile bar work?",
    answer:
      "Each menu row cycles through four calligraphic SVG strokes without repeating consecutively, baseline width spans keep the shared letter D locked cleanly during the ChaDi-to-Developer bounce morph, and on 390px mobile screens the drawer keeps only MENU + ChaDi on rest before gliding Book a Call below the expanded drawer.",
  },
  {
    question: "Do I need extra animation libraries or specific framework versions?",
    answer:
      "No extra animation or icon packages are required. Paste the component into any React 18+ TypeScript project with Tailwind CSS and swap the /images/chadi-developer-cutout.png fallback for your own transparent cutout or hosted URL.",
  },
  {
    question: "Is Elastic Morph Navbar free?",
    answer:
      "No — Elastic Morph Navbar is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: OVERVIEW_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

const ElasticMorphNavbarPage = () => {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [codeExportScope, setCodeExportScope] = useState<"navbar" | "full">("full");
  const [key, setKey] = useState(0);

  const [brandName, setBrandName] = useState("ChaDi");
  const [hoverBrandName, setHoverBrandName] = useState("Developer");
  const [ctaLabel, setCtaLabel] = useState("Book a Call");
  const [heroHeadline, setHeroHeadline] = useState("WE CRAFT FLUID INTERFACES");
  const [heroSubheadline, setHeroSubheadline] = useState("Where clean architecture meets liquid motion");
  const [heroCtaLabel, setHeroCtaLabel] = useState("Book a Call");
  const [heroImageUrl, setHeroImageUrl] = useState(DEFAULT_ELASTIC_HERO_ART);
  const [canvasColor, setCanvasColor] = useState("#EFEBE6");
  const [inkColor, setInkColor] = useState("#38190B");
  const [accentColor, setAccentColor] = useState("#FF9E00");
  const [elasticity, setElasticity] = useState(1.15);
  const [links, setLinks] = useState<ElasticMorphNavLink[]>(DEFAULT_ELASTIC_MORPH_LINKS);

  const heroUploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Elastic Morph Navbar — Liquid Portfolio Navigation & ChaDi Wordmark Morph | AnimateKit";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  const handleImageUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setHeroImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const resetDefaults = () => {
    setBrandName("ChaDi");
    setHoverBrandName("Developer");
    setCtaLabel("Book a Call");
    setHeroHeadline("WE CRAFT FLUID INTERFACES");
    setHeroSubheadline("Where clean architecture meets liquid motion");
    setHeroCtaLabel("Book a Call");
    setHeroImageUrl(DEFAULT_ELASTIC_HERO_ART);
    setCanvasColor("#EFEBE6");
    setInkColor("#38190B");
    setAccentColor("#FF9E00");
    setElasticity(1.15);
    setLinks(DEFAULT_ELASTIC_MORPH_LINKS);
    setCodeExportScope("full");
  };

  const exportToggleBar = (
    <ToggleGroup
      type="single"
      value={codeExportScope}
      onValueChange={(v) => v && setCodeExportScope(v as "navbar" | "full")}
      className="bg-secondary rounded-lg p-1 w-fit"
    >
      <ToggleGroupItem
        value="navbar"
        className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3.5 py-1.5 text-xs rounded-md"
      >
        Navbar Only
      </ToggleGroupItem>
      <ToggleGroupItem
        value="full"
        className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3.5 py-1.5 text-xs rounded-md"
      >
        Hero + Navbar
      </ToggleGroupItem>
    </ToggleGroup>
  );

  return (
    <div className="flex-1 min-h-screen">
      <div className="px-4 sm:px-6 md:px-8 py-6 border-b border-border">
        <span className="text-[10px] font-mono uppercase tracking-widest text-primary">Navigations</span>
        <div className="flex items-center gap-2.5 flex-wrap mt-1">
          <h1 className="text-2xl font-bold text-foreground">Elastic Morph Navbar</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Editorial portfolio pill header featuring a bottom-edge liquid dome button fill, a two-layer amber-leads-espresso elastic expansion, pure white calligraphic hover strokes, a two-item mobile bar with delayed Book a Call reveal, and an elastic ChaDi-to-Developer wordmark morph.
        </p>
      </div>

      {/* Preview / Code + Viewport / Export Bar */}
      <div className="px-4 sm:px-6 md:px-8 pt-6 pb-4 flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup
          type="single"
          value={view}
          onValueChange={(v) => v && setView(v as "preview" | "code")}
          className="bg-secondary rounded-lg p-1"
        >
          <ToggleGroupItem
            value="preview"
            className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5"
          >
            <Eye className="h-3.5 w-3.5" /> Preview
          </ToggleGroupItem>
          <ToggleGroupItem
            value="code"
            className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5"
          >
            <Code className="h-3.5 w-3.5" /> Code
          </ToggleGroupItem>
        </ToggleGroup>

        {view === "preview" ? (
          <div className="flex items-center gap-2">
            <ToggleGroup
              type="single"
              value={viewportMode}
              onValueChange={(v) => v && setViewportMode(v as "desktop" | "mobile")}
              className="bg-secondary rounded-lg p-1"
            >
              <ToggleGroupItem
                value="desktop"
                aria-label="Desktop viewport"
                className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3 py-1.5 text-xs rounded-md gap-1.5"
              >
                <Monitor className="h-3.5 w-3.5" /> Desktop
              </ToggleGroupItem>
              <ToggleGroupItem
                value="mobile"
                aria-label="Mobile viewport"
                className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3 py-1.5 text-xs rounded-md gap-1.5"
              >
                <Smartphone className="h-3.5 w-3.5" /> Mobile
              </ToggleGroupItem>
            </ToggleGroup>

            <Button variant="outline" size="sm" onClick={() => setIsFullscreen(true)} className="h-8 text-xs gap-1.5">
              <Maximize2 className="h-3.5 w-3.5" /> Full Screen
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-xs text-muted-foreground">Export:</span>
            {exportToggleBar}
          </div>
        )}
      </div>

      {/* Stage OR Copyable Code */}
      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame onReload={() => setKey((k) => k + 1)}>
            {viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#EFEBE6]">
                <ElasticMorphNavbar
                  key={`${key}-mobile`}
                  brandName={brandName}
                  hoverBrandName={hoverBrandName}
                  ctaLabel={ctaLabel}
                  heroHeadline={heroHeadline}
                  heroSubheadline={heroSubheadline}
                  heroCtaLabel={heroCtaLabel}
                  heroImageUrl={heroImageUrl}
                  canvasColor={canvasColor}
                  inkColor={inkColor}
                  accentColor={accentColor}
                  elasticity={elasticity}
                  links={links}
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <ElasticMorphNavbar
                key={`${key}-desktop`}
                brandName={brandName}
                hoverBrandName={hoverBrandName}
                ctaLabel={ctaLabel}
                heroHeadline={heroHeadline}
                heroSubheadline={heroSubheadline}
                heroCtaLabel={heroCtaLabel}
                heroImageUrl={heroImageUrl}
                canvasColor={canvasColor}
                inkColor={inkColor}
                accentColor={accentColor}
                elasticity={elasticity}
                links={links}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateElasticMorphCode({
              exportScope: codeExportScope,
              brandName,
              hoverBrandName,
              ctaLabel,
              heroHeadline,
              heroSubheadline,
              heroCtaLabel,
              heroImageUrl,
              canvasColor,
              inkColor,
              accentColor,
              elasticity,
              links,
            })}
            language="tsx"
          />
        )}
      </div>

      {/* Overview | Customize Switch */}
      <div className="px-4 sm:px-6 md:px-8 pb-6 flex justify-center">
        <div
          role="tablist"
          aria-label="Component documentation and customization"
          className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-lg shadow-black/20"
        >
          <button
            type="button"
            role="tab"
            aria-selected={lowerTab === "overview"}
            onClick={() => setLowerTab("overview")}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              lowerTab === "overview" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lowerTab === "customize"}
            onClick={() => setLowerTab("customize")}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              lowerTab === "customize" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Customize
          </button>
        </div>
      </div>

      {lowerTab === "overview" ? (
        <ProOverviewSection
          kicker="Liquid Portfolio Choreography"
          title="Elastic Morph Navbar — React & Tailwind CSS Editorial Header"
          description="Built around tactile spring physics, Elastic Morph Navbar pairs a bottom-edge liquid dome Menu pill and amber-to-espresso drawer reveal with four non-repeating white calligraphic strokes, a dedicated 390px mobile bar with delayed CTA reveal, and a centered ChaDi-to-Developer letter morph."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
          schemaJsonLd={FAQ_JSON_LD}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Settings &amp; Media</h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Code Output Scope</Label>
                {exportToggleBar}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs text-muted-foreground">Liquid Elasticity</Label>
                  <span className="text-xs font-mono text-foreground tabular-nums">{elasticity.toFixed(2)}×</span>
                </div>
                <Slider
                  value={[elasticity]}
                  onValueChange={([v]) => setElasticity(v)}
                  min={0.6}
                  max={1.8}
                  step={0.05}
                  className="py-1.5"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Resting Brand Wordmark</Label>
                <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hover Morph Target Word</Label>
                <Input value={hoverBrandName} onChange={(e) => setHoverBrandName(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Navbar CTA Button Label</Label>
                <Input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hero CTA Label</Label>
                <Input value={heroCtaLabel} onChange={(e) => setHeroCtaLabel(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hero Display Headline</Label>
                <Input value={heroHeadline} onChange={(e) => setHeroHeadline(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hero Editorial Subheadline</Label>
                <Input value={heroSubheadline} onChange={(e) => setHeroSubheadline(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hero Illustration (URL / Upload)</Label>
                <div className="flex gap-2">
                  <Input
                    value={heroImageUrl.startsWith("data:") ? "Uploaded custom illustration" : heroImageUrl}
                    onChange={(e) => setHeroImageUrl(e.target.value)}
                    placeholder="Paste artwork URL..."
                    className="h-8 text-xs font-mono flex-1"
                  />
                  <input ref={heroUploadRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files?.[0])} />
                  <Button type="button" variant="secondary" size="sm" onClick={() => heroUploadRef.current?.click()} className="h-8 px-2.5 text-xs gap-1 shrink-0">
                    <Upload className="h-3.5 w-3.5" /> Import
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Canvas</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={canvasColor} onChange={(e) => setCanvasColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={canvasColor} onChange={(e) => setCanvasColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Ink</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={inkColor} onChange={(e) => setInkColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={inkColor} onChange={(e) => setInkColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">Amber Accent</Label>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-8 h-8 rounded border border-border bg-transparent cursor-pointer shrink-0" />
                    <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-8 text-[11px] font-mono px-2" />
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-5 space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-300">Expanded Menu Links</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {links.map((l, idx) => (
                  <div key={`${l.href}-${idx}`} className="rounded-lg border border-border bg-neutral-900/70 p-3 space-y-1.5">
                    <Label className="text-[11px] text-zinc-300">Row 0{idx + 1}</Label>
                    <Input
                      value={l.label}
                      onChange={(e) =>
                        setLinks((prev) => prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)))
                      }
                      className="h-8 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="px-4 sm:px-6 md:px-8 pb-8">
        <PropsTable props={propsData} />
      </div>

      {/* Full Screen Preview Modal */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-[#EFEBE6] flex flex-col overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Full screen elastic morph navbar preview"
        >
          <div className="fixed bottom-4 right-4 z-50">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsFullscreen(false)}
              className="bg-white/95 hover:bg-white text-neutral-900 border border-black/10 shadow-lg gap-1.5 text-xs"
            >
              <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
            </Button>
          </div>
          <div className={viewportMode === "mobile" ? "flex-1 flex items-center justify-center min-h-screen w-full p-4 sm:p-6 bg-neutral-950" : "flex-1 flex items-stretch justify-center min-h-screen w-full"}>
            <ElasticMorphNavbar
              brandName={brandName}
              hoverBrandName={hoverBrandName}
              ctaLabel={ctaLabel}
              heroHeadline={heroHeadline}
              heroSubheadline={heroSubheadline}
              heroCtaLabel={heroCtaLabel}
              heroImageUrl={heroImageUrl}
              canvasColor={canvasColor}
              inkColor={inkColor}
              accentColor={accentColor}
              elasticity={elasticity}
              links={links}
              forceMobile={viewportMode === "mobile"}
              className={
                viewportMode === "mobile"
                  ? "w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden shrink-0"
                  : "w-full rounded-none min-h-screen"
              }
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ElasticMorphNavbarPage;
