import { useState, useEffect } from "react";
import LiquidRiseFooter, {
  DEFAULT_LIQUID_FOOTER_MENU_LINKS,
  DEFAULT_LIQUID_FOOTER_SOCIAL_LINKS,
  LiquidRiseFooterLink,
} from "@/components/animations/LiquidRiseFooter";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw } from "lucide-react";

const generateLiquidRiseFooterCode = (params: {
  headline: string;
  ctaLabel: string;
  email: string;
  bigWordmark: string;
  bgColor: string;
  squiggleColor: string;
  wordmarkColor: string;
  elasticity: number;
  staggerMs: number;
  menuLinks: LiquidRiseFooterLink[];
  socialLinks: LiquidRiseFooterLink[];
}) => `import { useState, useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";

export interface LiquidRiseFooterLink {
  label: string;
  href: string;
}

export interface LiquidRiseFooterProps {
  headline?: string;
  ctaLabel?: string;
  ctaHref?: string;
  emailLabel?: string;
  email?: string;
  menuHeading?: string;
  menuLinks?: LiquidRiseFooterLink[];
  hoursTitle?: string;
  hoursValue?: string;
  socialLinks?: LiquidRiseFooterLink[];
  taglineLine1?: string;
  taglineLine2?: string;
  locationLine1?: string;
  locationLine2?: string;
  copyrightText?: string;
  bigWordmark?: string;
  bgColor?: string;
  squiggleColor?: string;
  wordmarkColor?: string;
  ctaBgColor?: string;
  elasticity?: number;
  staggerMs?: number;
  className?: string;
}

const DEFAULT_MENU: LiquidRiseFooterLink[] = ${JSON.stringify(params.menuLinks, null, 2)};
const DEFAULT_SOCIALS: LiquidRiseFooterLink[] = ${JSON.stringify(params.socialLinks, null, 2)};

const CircleFloodCta = ({
  label,
  buttonColor,
  floodColor,
  onClick,
}: {
  label: string;
  buttonColor: string;
  floodColor: string;
  onClick?: () => void;
}) => {
  const ref = useRef<HTMLButtonElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [width, setWidth] = useState(148);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [label]);

  const scale = Math.max(5.5, (width * 2.2) / 30);

  return (
    <button
      ref={ref}
      type="button"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      style={{ backgroundColor: buttonColor, borderColor: buttonColor }}
      className="relative overflow-hidden rounded-full border h-[40px] pl-4 pr-[4px] gap-3 inline-flex items-center justify-between text-white whitespace-nowrap shrink-0 cursor-pointer"
    >
      <span
        aria-hidden="true"
        style={{
          width: "30px",
          height: "30px",
          right: "4px",
          top: "50%",
          backgroundColor: floodColor,
          transform: hovered
            ? \`translate3d(0, -50%, 0) scale(\${scale.toFixed(2)})\`
            : "translate3d(0, -50%, 0) scale(1)",
          transition: "transform 900ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="pointer-events-none absolute rounded-full z-0"
      />
      <span className="relative z-10 text-[13px] font-medium tracking-[-0.015em] leading-none">
        {label}
      </span>
      <span aria-hidden="true" className="relative z-10 w-[30px] h-[30px] rounded-full flex items-center justify-center shrink-0">
        <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300" style={{ transform: hovered ? "translate3d(1.5px, -1.5px, 0)" : "none" }} />
      </span>
    </button>
  );
};

export const LiquidRiseFooter = ({
  headline = ${JSON.stringify(params.headline)},
  ctaLabel = ${JSON.stringify(params.ctaLabel)},
  ctaHref = "#pro",
  emailLabel = "Email us",
  email = ${JSON.stringify(params.email)},
  menuHeading = "Main Menu",
  menuLinks = DEFAULT_MENU,
  hoursTitle = "Monday–Friday",
  hoursValue = "10:00 – 17:00",
  socialLinks = DEFAULT_SOCIALS,
  taglineLine1 = "Handmade for web.",
  taglineLine2 = "Built with liquid motion",
  locationLine1 = "Animate UI",
  locationLine2 = "Worldwide",
  copyrightText = "© Copyright 2026 - Animate UI",
  bigWordmark = ${JSON.stringify(params.bigWordmark)},
  bgColor = ${JSON.stringify(params.bgColor)},
  squiggleColor = ${JSON.stringify(params.squiggleColor)},
  wordmarkColor = ${JSON.stringify(params.wordmarkColor)},
  ctaBgColor = "#0A0A0A",
  elasticity = ${params.elasticity},
  staggerMs = ${params.staggerMs},
  className = "",
}: LiquidRiseFooterProps) => {
  const [phase, setPhase] = useState<"idle" | "enter" | "exit">("idle");
  const [animGeneration, setAnimGeneration] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [footerWidth, setFooterWidth] = useState(1080);

  const footerRef = useRef<HTMLElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const phaseRef = useRef<"idle" | "enter" | "exit">("idle");

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    const updateWidth = () => { if (el.clientWidth > 0) setFooterWidth(el.clientWidth); };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const footerEl = footerRef.current;
    if (!footerEl) return;

    const findScrollParent = (el: HTMLElement | null): HTMLElement | null => {
      let cur = el?.parentElement ?? null;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        const oy = window.getComputedStyle(cur).overflowY;
        if (oy === "auto" || oy === "scroll" || oy === "overlay") return cur;
        cur = cur.parentElement;
      }
      return null;
    };

    const scrollRoot = findScrollParent(footerEl);
    let rafId = 0;

    const evaluate = () => {
      const fEl = footerRef.current;
      if (!fEl) return;
      const rootRect = scrollRoot ? scrollRoot.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
      const viewHeight = Math.max(240, rootRect.bottom - rootRect.top);
      const footerRect = fEl.getBoundingClientRect();
      const enterThreshold = rootRect.bottom - Math.min(130, viewHeight * 0.24);
      const exitThreshold = rootRect.bottom - 52;

      if (phaseRef.current !== "enter" && footerRect.top <= enterThreshold) {
        phaseRef.current = "enter";
        setPhase("enter");
        setAnimGeneration((g) => g + 1);
      } else if (phaseRef.current === "enter" && footerRect.top >= exitThreshold) {
        phaseRef.current = "exit";
        setPhase("exit");
        setAnimGeneration((g) => g + 1);
      }
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(evaluate);
    };

    evaluate();
    const scrollTarget: EventTarget = scrollRoot ?? window;
    scrollTarget.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    const observer = new IntersectionObserver(onScroll, { root: scrollRoot, threshold: [0, 0.12, 0.3] });
    observer.observe(footerEl);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      scrollTarget.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      observer.disconnect();
    };
  }, []);

  const revealed = phase === "enter";
  const isMobile = footerWidth < 720;
  const chars = Array.from(bigWordmark || "PRO UI");
  const safeCharUnits = Math.max(3.6, chars.length * 0.62);
  const rawFontPx = Math.round((footerWidth * (isMobile ? 0.9 : 0.92)) / safeCharUnits);
  const wordmarkFontPx = Math.max(46, Math.min(isMobile ? 116 : 310, rawFontPx));

  return (
    <footer
      ref={footerRef}
      style={{
        backgroundColor: bgColor,
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
      className={\`relative w-full overflow-hidden text-white select-none \${isMobile ? "px-5 pt-9 pb-5" : "px-8 sm:px-12 pt-11 sm:pt-14 pb-6"} \${className}\`}
    >
      <style>{\`
        @keyframes chadi-lrf-liquid-rise {
          0% { opacity: 0; transform: translate3d(0, 126%, 0) scaleY(\${(1 + 0.34 * elasticity).toFixed(3)}) scaleX(0.78); }
          42% { opacity: 1; transform: translate3d(0, -11%, 0) scaleY(\${(1 + 0.13 * elasticity).toFixed(3)}) scaleX(\${Math.max(0.74, 1 - 0.1 * elasticity).toFixed(3)}); }
          64% { opacity: 1; transform: translate3d(0, 4.5%, 0) scaleY(\${Math.max(0.68, 1 - 0.16 * elasticity).toFixed(3)}) scaleX(\${(1 + 0.11 * elasticity).toFixed(3)}); }
          82% { opacity: 1; transform: translate3d(0, -2.6%, 0) scaleY(\${(1 + 0.055 * elasticity).toFixed(3)}) scaleX(\${Math.max(0.9, 1 - 0.04 * elasticity).toFixed(3)}); }
          100% { opacity: 1; transform: translate3d(0, 0, 0) scaleY(1) scaleX(1); }
        }
        @keyframes chadi-lrf-liquid-fall {
          0% { opacity: 1; transform: translate3d(0, 0, 0) scaleY(1) scaleX(1); }
          26% { opacity: 1; transform: translate3d(0, 5%, 0) scaleY(0.88) scaleX(1.1); }
          100% { opacity: 0; transform: translate3d(0, 126%, 0) scaleY(\${(1 + 0.34 * elasticity).toFixed(3)}) scaleX(0.8); }
        }
      \`}</style>

      <svg aria-hidden="true" viewBox="0 0 1440 840" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 w-full h-full">
        <path
          d="M 110,-50 C 260,80 420,180 350,260 C 280,340 160,210 260,120 C 370,25 560,290 480,430 C 400,565 180,480 250,350 C 325,215 620,250 760,120 C 900,-10 1080,60 990,215 C 900,365 730,275 840,175 C 960,65 1170,210 1120,415 C 1070,610 755,585 735,445 C 715,310 925,255 1030,365 C 1140,480 1245,355 1375,245 C 1475,160 1515,355 1410,515 C 1300,680 1075,690 950,580"
          fill="none"
          stroke={squiggleColor}
          strokeWidth="30"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            strokeDasharray: 4600,
            strokeDashoffset: revealed || reducedMotion ? 0 : 4600,
            transition: reducedMotion ? "none" : revealed ? "stroke-dashoffset 1800ms cubic-bezier(0.22, 1, 0.36, 1)" : "stroke-dashoffset 950ms cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        />
      </svg>

      <div className="relative z-10 max-w-[1380px] mx-auto">
        <div className={isMobile ? "flex flex-col gap-9" : "grid grid-cols-12 gap-8 items-start"}>
          <div className={isMobile ? "space-y-6" : "col-span-6 space-y-12"}>
            <div className="space-y-5">
              <h2 className={\`\${isMobile ? "text-[32px] leading-[1.03] max-w-[310px]" : "text-[42px] lg:text-[48px] leading-[1.02] max-w-[460px]"} font-semibold tracking-[-0.03em] text-white\`}>
                {headline}
              </h2>
              <CircleFloodCta
                label={ctaLabel}
                buttonColor={ctaBgColor}
                floodColor={bgColor}
                onClick={() => { if (!ctaHref.startsWith("#")) window.location.href = ctaHref; }}
              />
            </div>
            <div className="space-y-0.5">
              <p className="text-[12px] text-white/75">{emailLabel}</p>
              <a href={\`mailto:\${email}\`} className="inline-block text-[14px] sm:text-[15px] font-medium text-white">
                {email}
              </a>
            </div>
          </div>

          <div className={isMobile ? "space-y-8" : "col-span-6 flex flex-col justify-between min-h-[252px]"}>
            <div className={isMobile ? "grid grid-cols-2 gap-6" : "grid grid-cols-3 gap-6"}>
              <div className="space-y-3">
                <p className="text-[12px] text-white/75">{menuHeading}</p>
                <ul className="space-y-1.5">
                  {menuLinks.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} className="inline-block text-[14px] font-semibold text-white hover:translate-x-1 transition-transform">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="text-[11.5px] font-medium text-[#17120F] leading-[1.4]">
                <p>{hoursTitle}</p>
                <p>{hoursValue}</p>
              </div>
              <div className={isMobile ? "col-span-2 flex flex-wrap gap-6" : "space-y-1.5 justify-self-end"}>
                {socialLinks.map((soc) => (
                  <div key={soc.label}>
                    <a href={soc.href} className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-white">
                      <span>{soc.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 items-end">
              <div className="sm:col-span-2 text-[12px] sm:text-[13px] font-medium text-white leading-[1.35]">
                <p>{taglineLine1}</p>
                <p>{taglineLine2}</p>
              </div>
              <div className="text-[12px] sm:text-[13px] font-medium text-white leading-[1.35] sm:justify-self-end">
                <p>{locationLine1}</p>
                <p>{locationLine2}</p>
              </div>
            </div>
          </div>
        </div>

        <div className={isMobile ? "mt-10 mb-2" : "mt-14 mb-2"}>
          <p className="text-[11px] font-medium text-white/90">{copyrightText}</p>
        </div>

        <div ref={wordmarkRef} className="relative w-full pt-8 -mt-8 pb-2 -mb-2 overflow-hidden">
          <div key={\`\${phase}-\${animGeneration}\`} style={{ color: wordmarkColor, fontSize: \`\${wordmarkFontPx}px\`, lineHeight: 0.84 }} className="w-full flex items-baseline justify-between font-bold tracking-[-0.045em] uppercase whitespace-nowrap">
            {chars.map((char, idx) => (
              <span
                key={idx}
                style={{
                  display: "inline-block",
                  minWidth: char === " " ? "0.24em" : undefined,
                  transformOrigin: "50% 100%",
                  opacity: reducedMotion ? 1 : phase === "idle" ? 0 : undefined,
                  transform: reducedMotion ? "none" : phase === "idle" ? "translate3d(0, 126%, 0)" : undefined,
                  animation: !reducedMotion && char !== " "
                    ? phase === "enter"
                      ? \`chadi-lrf-liquid-rise 960ms cubic-bezier(0.22, 1, 0.36, 1) \${idx * staggerMs}ms both\`
                      : phase === "exit"
                        ? \`chadi-lrf-liquid-fall 560ms cubic-bezier(0.4, 0, 0.2, 1) \${(chars.length - 1 - idx) * Math.min(48, Math.round(staggerMs * 0.6))}ms both\`
                        : "none"
                    : "none",
                }}
              >
                {char === " " ? "\\u00A0" : char}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default LiquidRiseFooter;`;

const propsData = [
  { name: "headline", type: "string", default: '"Lightweight React & Tailwind CSS Animated UI"', description: "Primary studio headline anchored in the top-left footer quadrant" },
  { name: "ctaLabel", type: "string", default: '"Explore Pro"', description: "Pill CTA label using the Circle Flood radial hover effect" },
  { name: "email", type: "string", default: '"hello@animateui.xyz"', description: "Direct studio email address beneath the Email us label" },
  { name: "bigWordmark", type: "string", default: '"PRO UI"', description: "Oversized bottom display wordmark scaled dynamically via ResizeObserver" },
  { name: "bgColor", type: "string", default: '"#F26229"', description: "Signature vermilion orange footer surface color" },
  { name: "squiggleColor", type: "string", default: '"#E1531E"', description: "Stroke color for the continuous looping background SVG ribbon" },
  { name: "wordmarkColor", type: "string", default: '"#F3EFEA"', description: "Muted warm cream color for the oversized bottom wordmark" },
  { name: "elasticity", type: "number", default: "1.25", description: "Controls stretch overshoot and marshmallow squash rebound intensity (0.6 – 1.8)" },
  { name: "staggerMs", type: "number", default: "75", description: "Sequential delay in ms between each rising glyph in the bottom wordmark" },
  { name: "forceMobile", type: "boolean", default: "false", description: "Locks layout into compact 390px single-column mobile spacing" },
];

const FAQ_ITEMS = [
  {
    q: "How does the bottom PRO UI liquid-elastic scroll entrance trigger?",
    a: "An IntersectionObserver watches the wordmark baseline. As you scroll down past the lead-in view into the footer, each glyph rises from beneath the masked floor, stretches tall, squashes gently on landing, and settles through a staggered elastic wave.",
  },
  {
    q: "How does PRO UI fill any width cleanly on both mobile and laptop?",
    a: "A ResizeObserver tracks the live footer container width and calculates a proportional display font size for the bottom wordmark so PRO UI fits edge-to-edge cleanly without wrapping or horizontal overflow.",
  },
  {
    q: "Is the white Scroll down preview screen included in the copied code?",
    a: "No. The white scroll-down lead-in view is only shown in the live interactive preview so you can scroll down to test the animation; the Code tab exports pure footer-only React + Tailwind code.",
  },
  {
    q: "Does Liquid Rise Footer require GSAP or Framer Motion?",
    a: "Zero external animation libraries are required. Everything runs natively with IntersectionObserver, ResizeObserver, inline SVG vector strokes, and GPU-composited transforms.",
  },
];

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

const LiquidRiseFooterPage = () => {
  const [headline, setHeadline] = useState("Lightweight React & Tailwind CSS Animated UI");
  const [ctaLabel, setCtaLabel] = useState("Explore Pro");
  const [email, setEmail] = useState("hello@animateui.xyz");
  const [bigWordmark, setBigWordmark] = useState("PRO UI");
  const [bgColor, setBgColor] = useState("#F26229");
  const [squiggleColor, setSquiggleColor] = useState("#E1531E");
  const [wordmarkColor, setWordmarkColor] = useState("#F3EFEA");
  const [elasticity, setElasticity] = useState(1.25);
  const [staggerMs, setStaggerMs] = useState(75);
  const [menuLinks, setMenuLinks] = useState<LiquidRiseFooterLink[]>(DEFAULT_LIQUID_FOOTER_MENU_LINKS);
  const [socialLinks, setSocialLinks] = useState<LiquidRiseFooterLink[]>(DEFAULT_LIQUID_FOOTER_SOCIAL_LINKS);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Liquid Rise Footer — React & Tailwind Scroll-Reveal Studio Footer | AnimateKit";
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

  const resetDefaults = () => {
    setHeadline("Lightweight React & Tailwind CSS Animated UI");
    setCtaLabel("Explore Pro");
    setEmail("hello@animateui.xyz");
    setBigWordmark("PRO UI");
    setBgColor("#F26229");
    setSquiggleColor("#E1531E");
    setWordmarkColor("#F3EFEA");
    setElasticity(1.25);
    setStaggerMs(75);
    setMenuLinks(DEFAULT_LIQUID_FOOTER_MENU_LINKS);
    setSocialLinks(DEFAULT_LIQUID_FOOTER_SOCIAL_LINKS);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-4 sm:px-6 md:px-8 pt-6 md:pt-8 pb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest text-primary mb-1">Sections</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl font-bold text-foreground">Liquid Rise Footer</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Saturated vermilion studio footer with a continuous looping background ribbon, radial Circle Flood CTA, and a scroll-triggered liquid-elastic PRO UI wordmark entrance. Scroll down inside the preview to reveal the footer.
        </p>
      </div>

      {/* Preview / Code + Viewport Switcher */}
      <div className="px-4 sm:px-6 md:px-8 pb-4 flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup
          type="single"
          value={view}
          onValueChange={(v) => v && setView(v as "preview" | "code")}
          className="bg-secondary rounded-lg p-1 w-fit"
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

        {view === "preview" && (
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

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFullscreen(true)}
              className="h-8 text-xs gap-1.5"
            >
              <Maximize2 className="h-3.5 w-3.5" /> Full Screen
            </Button>
          </div>
        )}
      </div>

      {/* Preview Canvas or Footer-Only Code Export */}
      <div className="px-4 sm:px-6 md:px-8 pb-6">
        {view === "preview" ? (
          <PreviewFrame onReload={() => setKey((k) => k + 1)}>
            {viewportMode === "mobile" ? (
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-white">
                <LiquidRiseFooter
                  key={`${key}-mobile`}
                  headline={headline}
                  ctaLabel={ctaLabel}
                  email={email}
                  bigWordmark={bigWordmark}
                  bgColor={bgColor}
                  squiggleColor={squiggleColor}
                  wordmarkColor={wordmarkColor}
                  elasticity={elasticity}
                  staggerMs={staggerMs}
                  menuLinks={menuLinks}
                  socialLinks={socialLinks}
                  forceMobile
                  className="rounded-none border-0"
                />
              </div>
            ) : (
              <LiquidRiseFooter
                key={`${key}-desktop`}
                headline={headline}
                ctaLabel={ctaLabel}
                email={email}
                bigWordmark={bigWordmark}
                bgColor={bgColor}
                squiggleColor={squiggleColor}
                wordmarkColor={wordmarkColor}
                elasticity={elasticity}
                staggerMs={staggerMs}
                menuLinks={menuLinks}
                socialLinks={socialLinks}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateLiquidRiseFooterCode({
              headline,
              ctaLabel,
              email,
              bigWordmark,
              bgColor,
              squiggleColor,
              wordmarkColor,
              elasticity,
              staggerMs,
              menuLinks,
              socialLinks,
            })}
            language="React / TypeScript"
          />
        )}
      </div>

      {/* Overview / Customize Switcher */}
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
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              lowerTab === "overview"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lowerTab === "customize"}
            onClick={() => setLowerTab("customize")}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              lowerTab === "customize"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
            }`}
          >
            Customize
          </button>
        </div>
      </div>

      {lowerTab === "overview" ? (
        <article className="px-4 sm:px-6 md:px-8 pb-6 space-y-6">
          <script type="application/ld+json">{JSON.stringify(FAQ_JSON_LD)}</script>

          <section className="rounded-xl border border-border bg-card p-6 space-y-5">
            <div className="space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-widest text-primary">
                Scroll-Triggered Liquid Typography
              </p>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Liquid Rise Footer — React &amp; Tailwind CSS Studio Footer Section
              </h2>
              <p className="text-sm text-[#B5B5BD] leading-relaxed max-w-3xl">
                Designed to anchor studio portfolios and UI libraries with unmistakable momentum, Liquid Rise Footer pairs a vivid vermilion canvas and looping SVG backdrop with oversized edge-to-edge display characters that rise and squash with fluffy liquid elasticity on scroll.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Fluffy Elastic Glyph Wave</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Each character of PRO UI rises sequentially from a masked floor with vertical stretch, buoyant overshoot, and soft squash-and-rebound settling.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Clean Footer-Only Code</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  The preview starts above the fold on a white scroll cue so you can test the entrance live, while the Code tab exports pure footer JSX ready for any site.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Proportional ResizeObserver Fit</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Automatically scales the bottom wordmark font size to match desktop widths, mobile viewports, and custom strings without wrapping or clipping.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                Technical Q&amp;A
              </p>
              <h3 className="text-lg font-semibold text-white">
                Frequently Asked Questions
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FAQ_ITEMS.map((faq) => (
                <div key={faq.q} className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                  <h4 className="text-xs font-semibold text-white leading-snug">{faq.q}</h4>
                  <p className="text-xs text-[#B5B5BD] leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        </article>
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                Customize Liquid Rise Footer
              </h3>
              <Button variant="outline" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5">
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Footer Headline</Label>
                <Input value={headline} onChange={(e) => setHeadline(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">CTA Pill Label</Label>
                <Input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Giant Bottom Wordmark</Label>
                <Input value={bigWordmark} onChange={(e) => setBigWordmark(e.target.value)} maxLength={12} className="h-8 text-xs font-mono" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Contact Email</Label>
                <Input value={email} onChange={(e) => setEmail(e.target.value)} className="h-8 text-xs font-mono" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Liquid Elasticity <span className="text-primary ml-1">{elasticity.toFixed(2)}x</span>
                </Label>
                <Slider
                  value={[elasticity]}
                  onValueChange={([v]) => setElasticity(v)}
                  min={0.6}
                  max={1.8}
                  step={0.05}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Glyph Stagger <span className="text-primary ml-1">{staggerMs}ms</span>
                </Label>
                <Slider
                  value={[staggerMs]}
                  onValueChange={([v]) => setStaggerMs(v)}
                  min={25}
                  max={150}
                  step={5}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Footer Background</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer"
                  />
                  <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Background Ribbon Stroke</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={squiggleColor}
                    onChange={(e) => setSquiggleColor(e.target.value)}
                    className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer"
                  />
                  <Input value={squiggleColor} onChange={(e) => setSquiggleColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Bottom Wordmark Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={wordmarkColor}
                    onChange={(e) => setWordmarkColor(e.target.value)}
                    className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer"
                  />
                  <Input value={wordmarkColor} onChange={(e) => setWordmarkColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="px-4 sm:px-6 md:px-8 pb-12">
        <PropsTable props={propsData} />
      </div>

      {/* Full Screen Overlay */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Liquid Rise Footer full screen preview"
          className={`fixed inset-0 z-50 overflow-y-auto flex flex-col ${
            viewportMode === "mobile" ? "bg-neutral-950 sm:py-6 items-center" : "bg-white"
          }`}
        >
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="fixed top-4 right-4 z-[60] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/15 text-xs font-medium text-white hover:bg-zinc-800 backdrop-blur-md transition-colors shadow-lg"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Exit Full Screen
          </button>

          {viewportMode === "mobile" ? (
            <div className="w-full max-w-[390px] mx-auto bg-white sm:rounded-[28px] sm:border-[6px] sm:border-neutral-800 shadow-2xl overflow-hidden shrink-0">
              <LiquidRiseFooter
                key={`${key}-fs-mobile`}
                headline={headline}
                ctaLabel={ctaLabel}
                email={email}
                bigWordmark={bigWordmark}
                bgColor={bgColor}
                squiggleColor={squiggleColor}
                wordmarkColor={wordmarkColor}
                elasticity={elasticity}
                staggerMs={staggerMs}
                menuLinks={menuLinks}
                socialLinks={socialLinks}
                forceMobile
                useViewportScroll
              />
            </div>
          ) : (
            <LiquidRiseFooter
              key={`${key}-fs-desktop`}
              headline={headline}
              ctaLabel={ctaLabel}
              email={email}
              bigWordmark={bigWordmark}
              bgColor={bgColor}
              squiggleColor={squiggleColor}
              wordmarkColor={wordmarkColor}
              elasticity={elasticity}
              staggerMs={staggerMs}
              menuLinks={menuLinks}
              socialLinks={socialLinks}
              useViewportScroll
            />
          )}
        </div>
      )}
    </div>
  );
};

export default LiquidRiseFooterPage;
