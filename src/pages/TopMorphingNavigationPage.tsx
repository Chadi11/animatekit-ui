import { useState, useEffect, useRef } from "react";
import TopMorphingNavigation, {
  DEFAULT_TOP_MORPH_LINKS,
  DEFAULT_TOP_MORPH_HIGHLIGHTS,
  TopMorphNavLink,
  TopMorphNavHighlight,
} from "@/components/animations/TopMorphingNavigation";
import { DEFAULT_ARCHITECTURAL_HERO } from "@/components/animations/MorphingNavigation";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Eye, Code, Monitor, Smartphone, Maximize2, Minimize2, RotateCcw, Upload, X } from "lucide-react";

const serializeAssetRef = (val: string, fallback: string) => {
  if (!val) return '""';
  if (val.startsWith("data:") || val.startsWith("blob:") || val.startsWith("/src/") || val.startsWith("/assets/")) {
    return JSON.stringify(fallback);
  }
  return JSON.stringify(val);
};

const generateTopMorphNavCode = (opts: {
  exportScope: "navbar" | "full";
  brandName: string;
  logoUrl: string;
  heroImageUrl: string;
  heroTitle: string;
  heroDescription: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  barColor: string;
  barTextColor: string;
  inkColor: string;
  links: TopMorphNavLink[];
  highlights: [TopMorphNavHighlight, TopMorphNavHighlight];
}) => {
  const includeHeroDefault = opts.exportScope === "full";
  const serializedLinks = opts.links
    .map(
      (l) => `  { label: ${JSON.stringify(l.label)}, description: ${JSON.stringify(l.description)}, href: ${JSON.stringify(l.href)} }`
    )
    .join(",\n");
  const serializedHighlights = opts.highlights
    .map(
      (h, idx) => `  {
    id: ${JSON.stringify(h.id)},
    title: ${JSON.stringify(h.title)},
    caption: ${JSON.stringify(h.caption)},
    image: ${serializeAssetRef(h.image, `/images/top-highlight-${idx + 1}.jpg`)},
    alt: ${JSON.stringify(h.alt)},
    href: ${JSON.stringify(h.href)},
  }`
    )
    .join(",\n");

  const heroInterface = includeHeroDefault
    ? `  heroImageUrl?: string;
  heroTitle?: string;
  heroDescription?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  inkColor?: string;\n`
    : "";

  const heroDefaults = includeHeroDefault
    ? `  heroImageUrl = ${serializeAssetRef(opts.heroImageUrl, "/images/hero-architectural-studio.jpg")},
  heroTitle = ${JSON.stringify(opts.heroTitle)},
  heroDescription = ${JSON.stringify(opts.heroDescription)},
  primaryCtaLabel = ${JSON.stringify(opts.primaryCtaLabel)},
  secondaryCtaLabel = ${JSON.stringify(opts.secondaryCtaLabel)},
  inkColor = ${JSON.stringify(opts.inkColor)},\n`
    : "";

  const returnBody = includeHeroDefault
    ? `  return (
    <section
      ref={containerRef}
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={\`relative w-full overflow-hidden rounded-2xl \${
        isMobile ? "min-h-[640px]" : "min-h-[600px] md:min-h-[640px]"
      } flex flex-col justify-between bg-[#151412] \${className}\`}
    >
      <img
        src={heroImageUrl}
        alt={\`\${brandName} architectural hero photography\`}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-transparent via-black/25 to-black/70 pointer-events-none"
      />

      <div className="absolute top-0 inset-x-0 z-40">{floatingNav}</div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 sm:px-8 pt-24 pb-12 sm:pb-14">
        <div className="max-w-[780px] mx-auto">
          <h1
            style={{ color: inkColor }}
            className={\`\${
              isMobile ? "text-[36px] leading-[1.03]" : "text-[44px] sm:text-[56px] lg:text-[64px] leading-[1.02]"
            } font-semibold tracking-[-0.035em] [text-wrap:balance] drop-shadow-sm\`}
          >
            {heroTitle}
          </h1>
          <p
            style={{ color: inkColor }}
            className={\`mt-4 sm:mt-5 opacity-85 \${
              isMobile ? "text-[14.5px] max-w-[320px]" : "text-[16px] sm:text-[18px] max-w-[580px]"
            } mx-auto leading-[1.55] font-normal\`}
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
  );`
    : `  return (
    <div
      ref={containerRef}
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={\`relative w-full \${className}\`}
    >
      {floatingNav}
    </div>
  );`;

  return `import { useState, useRef, useEffect, useCallback } from "react";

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
${heroInterface}  barColor?: string;
  barTextColor?: string;
  links?: TopMorphNavLink[];
  highlights?: [TopMorphNavHighlight, TopMorphNavHighlight];
  forceMobile?: boolean;
  onNavigate?: (label: string, href: string) => void;
  className?: string;
}

const DEFAULT_LINKS: TopMorphNavLink[] = [
${serializedLinks}
];

const DEFAULT_HIGHLIGHTS: [TopMorphNavHighlight, TopMorphNavHighlight] = [
${serializedHighlights}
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
  brandName = ${JSON.stringify(opts.brandName)},
  logoUrl = ${serializeAssetRef(opts.logoUrl, "/images/studio-logo.png")},
${heroDefaults}  barColor = ${JSON.stringify(opts.barColor)},
  barTextColor = ${JSON.stringify(opts.barTextColor)},
  links = DEFAULT_LINKS,
  highlights = DEFAULT_HIGHLIGHTS,
  forceMobile = false,
  onNavigate,
  className = "",
}: TopMorphingNavigationProps) => {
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
      if (e.key === "Escape") { setExpanded(false); setPinned(false); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
  }, []);

  const isMobile = forceMobile || containerWidth < 768;

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) { window.clearTimeout(closeTimerRef.current); closeTimerRef.current = null; }
  }, []);

  const openMenu = useCallback(() => { clearCloseTimer(); setExpanded(true); }, [clearCloseTimer]);

  const scheduleClose = useCallback(() => {
    if (pinned || lastPointerTypeRef.current === "touch") return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => setExpanded(false), 150);
  }, [clearCloseTimer, pinned]);

  const springTransition = reducedMotion
    ? "opacity 140ms ease"
    : "max-height 500ms cubic-bezier(0.34, 1.42, 0.64, 1), border-radius 380ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 320ms ease";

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
          transition: springTransition,
        }}
        className="pointer-events-auto overflow-hidden shadow-[0_14px_40px_rgba(0,0,0,0.28)] border border-black/[0.08]"
      >
        <div className="h-[52px] px-4 sm:px-5 grid grid-cols-[1fr_auto_1fr] items-center">
          <div className="justify-self-start flex items-center">
            <button type="button" onClick={() => onNavigate?.(brandName, "#home")} className="w-8 h-8 flex items-center justify-center rounded-full" aria-label={brandName}>
              {logoUrl ? <img src={logoUrl} alt={\`\${brandName} logo\`} referrerPolicy="no-referrer" className="w-6 h-6 object-contain rounded-sm" /> : <CompactLogoMark color={barTextColor} />}
            </button>
          </div>
          <button type="button" onClick={() => onNavigate?.(brandName, "#home")} className="justify-self-center text-[15px] font-semibold tracking-[-0.02em] whitespace-nowrap px-2">
            {brandName}
          </button>
          <div className="justify-self-end flex items-center">
            <button
              type="button"
              onPointerDown={(e) => { lastPointerTypeRef.current = e.pointerType || "mouse"; }}
              onMouseEnter={() => { if (lastPointerTypeRef.current !== "touch") openMenu(); }}
              onClick={() => {
                if (lastPointerTypeRef.current === "touch") { setExpanded((p) => !p); setPinned((p) => !p); }
                else { setExpanded((p) => { const next = !p; setPinned(next); return next; }); }
              }}
              aria-expanded={expanded}
              aria-label={expanded ? "Collapse navigation menu" : "Expand navigation menu"}
              className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-black/[0.06] transition-colors touch-manipulation"
            >
              <BareThreeLines open={expanded} color={barTextColor} />
            </button>
          </div>
        </div>

        <div
          style={{
            opacity: expanded ? 1 : 0,
            transform: expanded ? "translate3d(0, 0, 0)" : "translate3d(0, -10px, 0)",
            transition: reducedMotion ? "opacity 120ms ease" : "opacity 240ms ease 90ms, transform 340ms cubic-bezier(0.34, 1.32, 0.64, 1) 70ms",
          }}
          className="px-4 sm:px-5 pb-4 sm:pb-5"
        >
          <div className="h-px w-full bg-black/[0.08] mb-3.5" />
          <nav className="space-y-1">
            {links.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => { onNavigate?.(item.label, item.href); setExpanded(false); setPinned(false); }}
                className="group w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-left hover:bg-black/[0.05] transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold truncate">{item.label}</p>
                  <p className="text-[11.5px] opacity-60 truncate">{item.description}</p>
                </div>
              </button>
            ))}
          </nav>
          <div className="mt-3.5 grid grid-cols-2 gap-2.5">
            {highlights.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => { onNavigate?.(card.title, card.href); setExpanded(false); setPinned(false); }}
                className="group relative rounded-[14px] overflow-hidden aspect-[16/10] bg-neutral-900 text-left"
              >
                <img src={card.image} alt={card.alt} referrerPolicy="no-referrer" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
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

${returnBody}
};

export default TopMorphingNavigation;`;
};

const propsData = [
  { name: "brandName", type: "string", default: '"Atelier Kanso"', description: "Text logo locked dead-center horizontally between the left emblem and right three-line icon." },
  { name: "logoUrl", type: "string", default: '""', description: "Optional custom icon URL or upload overriding the minimalist architectural emblem." },
  { name: "heroImageUrl", type: "string", default: "Architectural studio photo", description: "Shared architectural photograph filling the hero canvas beneath the pinned bar." },
  { name: "heroTitle", type: "string", default: '"Spaces shaped by quiet light"', description: "Main centered headline rendered inside the architectural hero section." },
  { name: "heroDescription", type: "string", default: "Architectural studio summary", description: "Supporting hero copy rendered beneath the headline." },
  { name: "primaryCtaLabel", type: "string", default: '"Explore projects"', description: "Label for the warm ivory solid hero button." },
  { name: "secondaryCtaLabel", type: "string", default: '"Book studio visit"', description: "Label for the frosted translucent secondary hero button." },
  { name: "barColor", type: "string", default: '"#FAF6F0"', description: "Background fill color of the top rounded floating capsule and grown drawer." },
  { name: "barTextColor", type: "string", default: '"#141311"', description: "Ink color for the centered text logo, links, and three-line trigger." },
  { name: "includeHero", type: "boolean", default: "true", description: "Toggle exporting only the floating top bar or full architectural hero composition." },
  { name: "forceMobile", type: "boolean", default: "false", description: "Forces responsive 390px compact drawer layout regardless of container width." },
];

const FAQ_ITEMS = [
  {
    q: "How does the centered text logo stay fixed when the bar expands?",
    a: "The top header row uses a three-track symmetric grid (1fr auto 1fr) while holding the floating capsule anchored to the top center, so downward menu expansion never nudges the brand wordmark left, right, or vertically.",
  },
  {
    q: "What triggers the floating bar to grow taller with a bounce?",
    a: "Hovering specifically on the bare three-line icon (or tapping it on touch devices) animates max-height with a spring overshoot curve (cubic-bezier(0.34, 1.42, 0.64, 1)) so the bar expands downward cleanly and settles with a tactile bounce.",
  },
  {
    q: "Can I customize the hero photo, logo, and copy only the navbar code?",
    a: "Yes. Open Customize to upload a custom logo or architectural hero photo, and use the Navbar Only vs Hero + Navbar switch in Code view or Settings to copy the exact scope your project needs.",
  },
  {
    q: "Does the expanded floating bar push the hero headline down?",
    a: "No. The top floating capsule sits on an absolute overlay layer above the architectural hero so expanding into the menu smoothly drapes over the background without causing layout shift.",
  },
];

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

const TopMorphingNavigationPage = () => {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [codeExportScope, setCodeExportScope] = useState<"navbar" | "full">("full");
  const [key, setKey] = useState(0);

  const [brandName, setBrandName] = useState("Atelier Kanso");
  const [logoUrl, setLogoUrl] = useState("");
  const [heroImageUrl, setHeroImageUrl] = useState(DEFAULT_ARCHITECTURAL_HERO);
  const [heroTitle, setHeroTitle] = useState("Spaces shaped by quiet light");
  const [heroDescription, setHeroDescription] = useState(
    "Architectural environments crafted from raw stone, warm timber, and measured daylight for contemporary living and cultural institutions."
  );
  const [primaryCtaLabel, setPrimaryCtaLabel] = useState("Explore projects");
  const [secondaryCtaLabel, setSecondaryCtaLabel] = useState("Book studio visit");
  const [barColor, setBarColor] = useState("#FAF6F0");
  const [barTextColor, setBarTextColor] = useState("#141311");
  const [inkColor, setInkColor] = useState("#FAF6F0");
  const [links, setLinks] = useState<TopMorphNavLink[]>(DEFAULT_TOP_MORPH_LINKS);
  const [highlights, setHighlights] = useState<[TopMorphNavHighlight, TopMorphNavHighlight]>(
    DEFAULT_TOP_MORPH_HIGHLIGHTS
  );

  const logoUploadRef = useRef<HTMLInputElement | null>(null);
  const heroUploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Top Morphing Navigation — React & Tailwind CSS Floating Spring Bar | AnimateKit";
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

  const handleImageUpload = (file: File | undefined, onLoaded: (dataUrl: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onLoaded(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const resetDefaults = () => {
    setBrandName("Atelier Kanso");
    setLogoUrl("");
    setHeroImageUrl(DEFAULT_ARCHITECTURAL_HERO);
    setHeroTitle("Spaces shaped by quiet light");
    setHeroDescription(
      "Architectural environments crafted from raw stone, warm timber, and measured daylight for contemporary living and cultural institutions."
    );
    setPrimaryCtaLabel("Explore projects");
    setSecondaryCtaLabel("Book studio visit");
    setBarColor("#FAF6F0");
    setBarTextColor("#141311");
    setInkColor("#FAF6F0");
    setLinks(DEFAULT_TOP_MORPH_LINKS);
    setHighlights(DEFAULT_TOP_MORPH_HIGHLIGHTS);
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
          <h1 className="text-2xl font-bold text-foreground">Top Morphing Navigation</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Compact rounded floating navbar pinned at the top center with equal spacing around a locked-center text logo—hovering the bare three-line icon grows the bar taller into a full menu with a gentle spring bounce.
        </p>
      </div>

      {/* Preview / Code + Viewport / Export Scope Bar */}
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
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#151412]">
                <TopMorphingNavigation
                  key={`${key}-mobile`}
                  brandName={brandName}
                  logoUrl={logoUrl}
                  heroImageUrl={heroImageUrl}
                  heroTitle={heroTitle}
                  heroDescription={heroDescription}
                  primaryCtaLabel={primaryCtaLabel}
                  secondaryCtaLabel={secondaryCtaLabel}
                  barColor={barColor}
                  barTextColor={barTextColor}
                  inkColor={inkColor}
                  links={links}
                  highlights={highlights}
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <TopMorphingNavigation
                key={`${key}-desktop`}
                brandName={brandName}
                logoUrl={logoUrl}
                heroImageUrl={heroImageUrl}
                heroTitle={heroTitle}
                heroDescription={heroDescription}
                primaryCtaLabel={primaryCtaLabel}
                secondaryCtaLabel={secondaryCtaLabel}
                barColor={barColor}
                barTextColor={barTextColor}
                inkColor={inkColor}
                links={links}
                highlights={highlights}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateTopMorphNavCode({
              exportScope: codeExportScope,
              brandName,
              logoUrl,
              heroImageUrl,
              heroTitle,
              heroDescription,
              primaryCtaLabel,
              secondaryCtaLabel,
              barColor,
              barTextColor,
              inkColor,
              links,
              highlights,
            })}
            language="tsx"
          />
        )}
      </div>

      {/* Overview | Customize Bar */}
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
        <article className="px-4 sm:px-6 md:px-8 pb-6 space-y-6">
          <script type="application/ld+json">{JSON.stringify(FAQ_JSON_LD)}</script>
          <section className="rounded-xl border border-border bg-card p-6 space-y-5">
            <div className="space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-widest text-primary">Spring-Bounce Floating Pill Menu</p>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Top Morphing Navigation — React &amp; Tailwind CSS Centered Floating Bar
              </h2>
              <p className="text-sm text-[#B5B5BD] leading-relaxed max-w-3xl">
                Built to sit discreetly above full-bleed architectural hero photography, Top Morphing Navigation keeps your left emblem and right three-line icon evenly spaced around a fixed-center brand text logo—expanding smoothly downward with a subtle spring bounce on hover.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Fixed-Center Text Lockup</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Symmetrical three-track header alignment holds the central brand text wordmark steady at rest and throughout menu expansion.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Bouncy Downward Growth</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Spring overshoot easing gives the growing rounded card tactile weight while keeping links crisp and preventing hero layout jump.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Flexible Code Export</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Switch between Navbar Only to embed into any existing hero, or Hero + Navbar to copy the full architectural photography section.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-6 space-y-4">
            <h3 className="text-lg font-semibold text-white">Frequently Asked Questions</h3>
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
                <Label className="text-xs text-muted-foreground">Centered Brand Text</Label>
                <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Bar Logo Image (URL / Upload)</Label>
                <div className="flex gap-2">
                  <Input
                    value={logoUrl.startsWith("data:") ? "Uploaded custom logo" : logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="Default architectural mark..."
                    className="h-8 text-xs font-mono flex-1"
                  />
                  <input ref={logoUploadRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files?.[0], setLogoUrl)} />
                  <Button type="button" variant="secondary" size="sm" onClick={() => logoUploadRef.current?.click()} className="h-8 px-2.5 text-xs gap-1 shrink-0">
                    <Upload className="h-3.5 w-3.5" /> Import
                  </Button>
                  {logoUrl && (
                    <Button type="button" variant="ghost" size="icon" onClick={() => setLogoUrl("")} className="h-8 w-8 shrink-0" title="Clear logo">
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hero Background Photo (URL / Upload)</Label>
                <div className="flex gap-2">
                  <Input
                    value={heroImageUrl.startsWith("data:") ? "Uploaded studio photo" : heroImageUrl}
                    onChange={(e) => setHeroImageUrl(e.target.value)}
                    placeholder="Paste background photo URL..."
                    className="h-8 text-xs font-mono flex-1"
                  />
                  <input ref={heroUploadRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files?.[0], setHeroImageUrl)} />
                  <Button type="button" variant="secondary" size="sm" onClick={() => heroUploadRef.current?.click()} className="h-8 px-2.5 text-xs gap-1 shrink-0">
                    <Upload className="h-3.5 w-3.5" /> Import
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hero Headline</Label>
                <Input value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Primary Button Label</Label>
                <Input value={primaryCtaLabel} onChange={(e) => setPrimaryCtaLabel(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Secondary Button Label</Label>
                <Input value={secondaryCtaLabel} onChange={(e) => setSecondaryCtaLabel(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Hero Description</Label>
                <Input value={heroDescription} onChange={(e) => setHeroDescription(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Floating Bar Fill</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={barColor} onChange={(e) => setBarColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={barColor} onChange={(e) => setBarColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Bar Ink Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={barTextColor} onChange={(e) => setBarTextColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={barTextColor} onChange={(e) => setBarTextColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Hero Text Ink</Label>
                <div className="flex items-center gap-2 max-w-xs">
                  <input type="color" value={inkColor} onChange={(e) => setInkColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={inkColor} onChange={(e) => setInkColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-5 space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-300">Menu Links</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {links.map((l, idx) => (
                  <div key={l.href} className="rounded-lg border border-border bg-neutral-900/70 p-3 space-y-1.5">
                    <Label className="text-[11px] text-zinc-300">Item 0{idx + 1}</Label>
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
          className="fixed inset-0 z-50 bg-[#151412] flex flex-col overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Full screen top morphing navigation preview"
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
          <div className={viewportMode === "mobile" ? "flex-1 flex items-center justify-center min-h-screen w-full p-4 sm:p-6" : "flex-1 flex items-stretch justify-center min-h-screen w-full"}>
            <TopMorphingNavigation
              brandName={brandName}
              logoUrl={logoUrl}
              heroImageUrl={heroImageUrl}
              heroTitle={heroTitle}
              heroDescription={heroDescription}
              primaryCtaLabel={primaryCtaLabel}
              secondaryCtaLabel={secondaryCtaLabel}
              barColor={barColor}
              barTextColor={barTextColor}
              inkColor={inkColor}
              links={links}
              highlights={highlights}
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

export default TopMorphingNavigationPage;
