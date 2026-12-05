import { useState, useEffect, useRef } from "react";
import BottomMorphingNavigation, {
  DEFAULT_BOTTOM_MORPH_LINKS,
  DEFAULT_BOTTOM_MORPH_HIGHLIGHTS,
  BottomMorphNavLink,
  BottomMorphNavHighlight,
} from "@/components/animations/BottomMorphingNavigation";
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

const generateBottomMorphCode = (opts: {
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
  links: BottomMorphNavLink[];
  highlights: [BottomMorphNavHighlight, BottomMorphNavHighlight];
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
    image: ${serializeAssetRef(h.image, `/images/bottom-highlight-${idx + 1}.jpg`)},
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
    ? `  heroImageUrl = ${serializeAssetRef(opts.heroImageUrl, "/images/hero-open-sky-arch.jpg")},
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
        className="absolute inset-0 bg-gradient-to-b from-transparent via-black/25 to-black/75 pointer-events-none"
      />

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 sm:px-8 pt-12 pb-28">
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

      <div className="absolute bottom-0 inset-x-0 z-40">{bottomNav}</div>
    </section>
  );`
    : `  return (
    <div
      ref={containerRef}
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      className={\`relative w-full min-h-[460px] flex items-end justify-center \${className}\`}
    >
      <div className="w-full">{bottomNav}</div>
    </div>
  );`;

  return `import { useState, useRef, useEffect, useCallback } from "react";

export interface BottomMorphNavLink {
  label: string;
  description: string;
  href: string;
}

export interface BottomMorphNavHighlight {
  id: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
  href: string;
}

export interface BottomMorphingNavigationProps {
  brandName?: string;
  logoUrl?: string;
${heroInterface}  barColor?: string;
  barTextColor?: string;
  links?: BottomMorphNavLink[];
  highlights?: [BottomMorphNavHighlight, BottomMorphNavHighlight];
  forceMobile?: boolean;
  onNavigate?: (label: string, href: string) => void;
  className?: string;
}

const DEFAULT_LINKS: BottomMorphNavLink[] = [
${serializedLinks}
];

const DEFAULT_HIGHLIGHTS: [BottomMorphNavHighlight, BottomMorphNavHighlight] = [
${serializedHighlights}
];

const BottomLogoMark = ({ color }: { color: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0" aria-hidden="true">
    <rect x="3.5" y="4.5" width="17" height="15" rx="2" stroke={color} strokeWidth="1.8" />
    <path d="M8.5 19.5V11.5C8.5 9.6 10.1 8 12 8C13.9 8 15.5 9.6 15.5 11.5V19.5" stroke={color} strokeWidth="1.8" />
  </svg>
);

const CircleTriggerGlyph = ({ open, color }: { open: boolean; color: string }) => (
  <span className="relative w-4 h-4 flex items-center justify-center" aria-hidden="true">
    <span className={\`absolute inset-0 flex flex-col justify-between py-[2px] items-center transition-all duration-250 \${open ? "opacity-0 scale-75 rotate-45" : "opacity-100 scale-100 rotate-0"}\`}>
      <span style={{ backgroundColor: color }} className="w-4 h-[1.7px] rounded-full" />
      <span style={{ backgroundColor: color }} className="w-4 h-[1.7px] rounded-full" />
      <span style={{ backgroundColor: color }} className="w-4 h-[1.7px] rounded-full" />
    </span>
    <svg viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" className={\`w-3.5 h-3.5 transition-all duration-250 \${open ? "opacity-100 scale-100 rotate-0" : "opacity-0 scale-50 -rotate-45"}\`}>
      <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" />
    </svg>
  </span>
);

export const BottomMorphingNavigation = ({
  brandName = ${JSON.stringify(opts.brandName)},
  logoUrl = ${serializeAssetRef(opts.logoUrl, "/images/studio-logo.png")},
${heroDefaults}  barColor = ${JSON.stringify(opts.barColor)},
  barTextColor = ${JSON.stringify(opts.barTextColor)},
  links = DEFAULT_LINKS,
  highlights = DEFAULT_HIGHLIGHTS,
  forceMobile = false,
  onNavigate,
  className = "",
}: BottomMorphingNavigationProps) => {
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

  useEffect(() => () => { if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current); }, []);

  const isMobile = forceMobile || containerWidth < 768;
  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) { window.clearTimeout(closeTimerRef.current); closeTimerRef.current = null; }
  }, []);
  const openMenu = useCallback(() => { clearCloseTimer(); setExpanded(true); }, [clearCloseTimer]);
  const scheduleClose = useCallback(() => {
    if (pinned || lastPointerTypeRef.current === "touch") return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => setExpanded(false), 160);
  }, [clearCloseTimer, pinned]);

  const floatingWidth = isMobile ? "min(352px, calc(100% - 24px))" : "424px";
  const morphEase = reducedMotion
    ? "opacity 140ms ease"
    : "max-height 480ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 380ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 320ms ease";

  const bottomNav = (
    <div className="relative z-40 w-full pb-4 sm:pb-6 px-3 flex justify-center items-end pointer-events-none">
      <div
        onMouseEnter={() => { if (expanded) clearCloseTimer(); }}
        onMouseLeave={scheduleClose}
        style={{
          width: floatingWidth,
          maxHeight: expanded ? (isMobile ? "490px" : "450px") : "56px",
          backgroundColor: barColor,
          color: barTextColor,
          borderRadius: expanded ? "24px" : "28px",
          transition: morphEase,
        }}
        className="pointer-events-auto flex flex-col-reverse overflow-hidden shadow-[0_18px_50px_rgba(0,0,0,0.34)] border border-black/[0.08]"
      >
        <div className="h-[56px] shrink-0 px-3.5 sm:px-4 grid grid-cols-[1fr_auto_1fr] items-center">
          <div className="justify-self-start flex items-center">
            <button type="button" onClick={() => onNavigate?.(brandName, "#home")} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-black/[0.05] transition-colors" aria-label={brandName}>
              {logoUrl ? <img src={logoUrl} alt={\`\${brandName} logo\`} referrerPolicy="no-referrer" className="w-6 h-6 object-contain rounded-sm" /> : <BottomLogoMark color={barTextColor} />}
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
                if (expanded && (pinned || lastPointerTypeRef.current === "touch")) { setExpanded(false); setPinned(false); }
                else { setExpanded((prev) => { const next = !prev; setPinned(next); return next; }); }
              }}
              aria-expanded={expanded}
              aria-label={expanded ? "Close bottom navigation menu" : "Open bottom navigation menu"}
              style={{ backgroundColor: expanded ? barTextColor : "rgba(20, 19, 17, 0.08)" }}
              className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-250 hover:scale-105 touch-manipulation"
            >
              <CircleTriggerGlyph open={expanded} color={expanded ? barColor : barTextColor} />
            </button>
          </div>
        </div>

        <div
          style={{
            opacity: expanded ? 1 : 0,
            transform: expanded ? "translate3d(0, 0, 0)" : "translate3d(0, 12px, 0)",
            transition: reducedMotion ? "opacity 120ms ease" : "opacity 240ms ease 80ms, transform 340ms cubic-bezier(0.22, 1, 0.36, 1) 60ms",
          }}
          className="px-4 sm:px-5 pt-4 sm:pt-5"
        >
          <div className="grid grid-cols-2 gap-2.5 mb-3.5">
            {highlights.map((card) => (
              <button key={card.id} type="button" onClick={() => { onNavigate?.(card.title, card.href); setExpanded(false); setPinned(false); }} className="group relative rounded-[14px] overflow-hidden aspect-[16/10] bg-neutral-900 text-left">
                <img src={card.image} alt={card.alt} referrerPolicy="no-referrer" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute inset-x-2.5 bottom-2">
                  <p className="text-[10px] text-white/75 truncate">{card.caption}</p>
                  <p className="text-xs font-semibold text-white truncate">{card.title}</p>
                </div>
              </button>
            ))}
          </div>
          <nav aria-label="Bottom morphing navigation links" className="space-y-1">
            {links.map((item) => (
              <button key={item.label} type="button" onClick={() => { onNavigate?.(item.label, item.href); setExpanded(false); setPinned(false); }} className="group w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-left hover:bg-black/[0.05] transition-colors">
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold truncate">{item.label}</p>
                  <p className="text-[11.5px] opacity-60 truncate">{item.description}</p>
                </div>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-3.5 h-3.5 opacity-45 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden="true">
                  <path d="M5.5 3.5L10 8l-4.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            ))}
          </nav>
          <div className="h-px w-full bg-black/[0.08] mt-3" />
        </div>
      </div>
    </div>
  );

${returnBody}
};
`;
};

const propsData = [
  { name: "brandName", type: "string", default: '"Atelier Kanso"', description: "Centered brand title inside the bottom floating bar." },
  { name: "logoUrl", type: "string", default: '""', description: "Optional custom brand logo image URL or uploaded data URI." },
  { name: "heroImageUrl", type: "string", default: "Architectural Open-Sky Hero", description: "Full-bleed photographic backdrop behind the hero section." },
  { name: "heroTitle", type: "string", default: '"Spaces shaped by quiet light"', description: "Hero headline text displayed centered over the hero photography." },
  { name: "heroDescription", type: "string", default: '"Architectural environments..."', description: "Supporting architectural studio description paragraph." },
  { name: "primaryCtaLabel", type: "string", default: '"Explore projects"', description: "Primary solid CTA button label." },
  { name: "secondaryCtaLabel", type: "string", default: '"Book studio visit"', description: "Secondary translucent pill CTA button label." },
  { name: "barColor", type: "string", default: '"#FAF6F0"', description: "Surface background color of the bottom bar and upward-grown drawer." },
  { name: "barTextColor", type: "string", default: '"#141311"', description: "Foreground typography and icon color inside the bottom capsule." },
  { name: "includeHero", type: "boolean", default: "true", description: "Toggle between Navbar Only and full Hero + Navbar rendering." },
  { name: "forceMobile", type: "boolean", default: "false", description: "Locks compact mobile proportions inside desktop frames." },
];

const BottomMorphingNavigationPage = () => {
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
  const [links, setLinks] = useState<BottomMorphNavLink[]>(DEFAULT_BOTTOM_MORPH_LINKS);
  const [highlights, setHighlights] = useState<[BottomMorphNavHighlight, BottomMorphNavHighlight]>(
    DEFAULT_BOTTOM_MORPH_HIGHLIGHTS
  );

  const logoUploadRef = useRef<HTMLInputElement | null>(null);
  const heroUploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Bottom Morphing Navigation — React & Tailwind CSS Floating Drawer | AnimateKit";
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
    setLinks(DEFAULT_BOTTOM_MORPH_LINKS);
    setHighlights(DEFAULT_BOTTOM_MORPH_HIGHLIGHTS);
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
          <h1 className="text-2xl font-bold text-foreground">Bottom Morphing Navigation</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Bottom-anchored floating navigation capsule that grows smoothly upward into an editorial drawer while transforming the trigger circle into a crisp X close button.
        </p>
      </div>

      {/* Preview / Code + Viewport / Export Switch */}
      <div className="px-4 sm:px-6 md:px-8 pt-6 pb-4 flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup
          type="single"
          value={view}
          onValueChange={(v) => v && setView(v as "preview" | "code")}
          className="bg-secondary rounded-lg p-1"
        >
          <ToggleGroupItem value="preview" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5">
            <Eye className="h-3.5 w-3.5" /> Preview
          </ToggleGroupItem>
          <ToggleGroupItem value="code" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-4 py-1.5 text-xs rounded-md gap-1.5">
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
              <ToggleGroupItem value="desktop" aria-label="Desktop viewport" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3 py-1.5 text-xs rounded-md gap-1.5">
                <Monitor className="h-3.5 w-3.5" /> Desktop
              </ToggleGroupItem>
              <ToggleGroupItem value="mobile" aria-label="Mobile viewport" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3 py-1.5 text-xs rounded-md gap-1.5">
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
                <BottomMorphingNavigation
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
              <BottomMorphingNavigation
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
            code={generateBottomMorphCode({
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
        <div role="tablist" aria-label="Component overview and settings" className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-lg shadow-black/20">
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
        <div className="px-4 sm:px-6 md:px-8 pb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-border bg-card p-5 space-y-2">
            <h3 className="text-sm font-semibold text-white">Upward Bottom Morph</h3>
            <p className="text-xs text-[#B5B5BD] leading-relaxed">
              Anchored in the thumb-friendly lower viewport via reverse flex ordering so the menu grows smoothly upward while the trigger row stays locked in place.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 space-y-2">
            <h3 className="text-sm font-semibold text-white">In-Place Circle X Close</h3>
            <p className="text-xs text-[#B5B5BD] leading-relaxed">
              Once expanded, the right trigger circle stays fixed in its exact bottom corner and cross-rotates from three lines into a high-contrast X dismiss circle.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 space-y-2">
            <h3 className="text-sm font-semibold text-white">Navbar Only or Full Hero Export</h3>
            <p className="text-xs text-[#B5B5BD] leading-relaxed">
              Switch seamlessly between exporting only the bottom floating capsule or the complete open-sky architectural hero section with your custom uploads.
            </p>
          </div>
        </div>
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-8">
          <div className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Customize Bottom Morphing Navigation</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Customize logo, open-sky hero image, colors, links, and code export scope.
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-foreground">
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </Button>
            </div>

            <div className="rounded-lg border border-border bg-neutral-900/60 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-white">Code Export Scope</p>
                <p className="text-[11px] text-zinc-400">Synced with Code tab — choose Navbar Only or Full Hero + Navbar.</p>
              </div>
              {exportToggleBar}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Brand Name</Label>
                <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Primary CTA Label</Label>
                <Input value={primaryCtaLabel} onChange={(e) => setPrimaryCtaLabel(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Secondary CTA Label</Label>
                <Input value={secondaryCtaLabel} onChange={(e) => setSecondaryCtaLabel(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5 lg:col-span-2">
                <Label className="text-xs text-zinc-300">Hero Title</Label>
                <Input value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5 lg:col-span-3">
                <Label className="text-xs text-zinc-300">Hero Description</Label>
                <Input value={heroDescription} onChange={(e) => setHeroDescription(e.target.value)} className="h-9 text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-border pt-5">
              <div className="space-y-2 rounded-lg border border-border bg-neutral-900/70 p-3.5">
                <Label className="text-xs font-medium text-white">Brand Logo</Label>
                <div className="flex items-center gap-2">
                  <Input
                    value={logoUrl.startsWith("data:") ? "" : logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="Paste logo URL or upload..."
                    className="h-8 text-xs"
                  />
                  <input ref={logoUploadRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files?.[0], setLogoUrl)} />
                  <Button type="button" variant="outline" size="sm" onClick={() => logoUploadRef.current?.click()} className="h-8 text-xs gap-1.5 shrink-0">
                    <Upload className="h-3.5 w-3.5" /> Upload
                  </Button>
                  {logoUrl && (
                    <Button type="button" variant="ghost" size="icon" onClick={() => setLogoUrl("")} className="h-8 w-8 shrink-0" aria-label="Clear custom logo">
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>

              <div className="space-y-2 rounded-lg border border-border bg-neutral-900/70 p-3.5">
                <Label className="text-xs font-medium text-white">Hero Background Photo</Label>
                <div className="flex items-center gap-2">
                  <Input
                    value={heroImageUrl.startsWith("data:") ? "" : heroImageUrl}
                    onChange={(e) => setHeroImageUrl(e.target.value)}
                    placeholder="Paste hero image URL or upload..."
                    className="h-8 text-xs"
                  />
                  <input ref={heroUploadRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files?.[0], setHeroImageUrl)} />
                  <Button type="button" variant="outline" size="sm" onClick={() => heroUploadRef.current?.click()} className="h-8 text-xs gap-1.5 shrink-0">
                    <Upload className="h-3.5 w-3.5" /> Upload
                  </Button>
                  {heroImageUrl !== DEFAULT_ARCHITECTURAL_HERO && (
                    <Button type="button" variant="ghost" size="icon" onClick={() => setHeroImageUrl(DEFAULT_ARCHITECTURAL_HERO)} className="h-8 w-8 shrink-0" aria-label="Reset hero image">
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-border pt-5">
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Bottom Bar Surface</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={barColor} onChange={(e) => setBarColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={barColor} onChange={(e) => setBarColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Bar Ink Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={barTextColor} onChange={(e) => setBarTextColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={barTextColor} onChange={(e) => setBarTextColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Hero Ink Color</Label>
                <div className="flex items-center gap-2">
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

      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-[#151412] flex flex-col overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Full screen bottom morphing navigation preview"
        >
          <div className="fixed bottom-4 right-4 z-50">
            <Button variant="secondary" size="sm" onClick={() => setIsFullscreen(false)} className="bg-white/95 hover:bg-white text-neutral-900 border border-black/10 shadow-lg gap-1.5 text-xs">
              <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
            </Button>
          </div>
          <div className={viewportMode === "mobile" ? "flex-1 flex items-center justify-center min-h-screen w-full p-4 sm:p-6" : "flex-1 flex items-stretch justify-center min-h-screen w-full"}>
            <BottomMorphingNavigation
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

export default BottomMorphingNavigationPage;
