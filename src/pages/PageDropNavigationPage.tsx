import { useState, useEffect, useRef } from "react";
import PageDropNavigation, {
  DEFAULT_PAGEDROP_CARDS,
  PageDropCardItem,
} from "@/components/animations/PageDropNavigation";
import pageDropSeaImg from "@/assets/images/page_drop_sea_1796492044299.jpg";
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

const generatePageDropCode = (opts: {
  exportScope: "navbar" | "full";
  brandName: string;
  logoUrl: string;
  heroImageUrl: string;
  heroTitle: string;
  heroDescription: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  menuLabel: string;
  closeLabel: string;
  stageBgColor: string;
  heroBgColor: string;
  inkColor: string;
  accentColor: string;
  cards: PageDropCardItem[];
}) => {
  const includeHeroDefault = opts.exportScope === "full";
  const serializedCards = opts.cards
    .map(
      (c, i) => `  {
    id: ${JSON.stringify(c.id)},
    title: ${JSON.stringify(c.title)},
    description: ${JSON.stringify(c.description)},
    cardColor: ${JSON.stringify(c.cardColor)},
    imageUrl: ${serializeAssetRef(c.imageUrl, `/images/page-drop-card-${i + 1}.jpg`)},
    href: ${JSON.stringify(c.href)},
  }`
    )
    .join(",\n");

  return `import { useState, useRef, useEffect, useCallback } from "react";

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
${includeHeroDefault ? `  heroImageUrl?: string;\n  heroTitle?: string;\n  heroDescription?: string;\n  primaryCtaLabel?: string;\n  secondaryCtaLabel?: string;\n` : ""}  menuLabel?: string;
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

const DEFAULT_CARDS: PageDropCardItem[] = [
${serializedCards}
];

const StudioMonogram = ({ color }: { color: string }) => (
  <svg viewBox="0 0 24 14" fill="none" className="w-5 h-3 shrink-0" aria-hidden="true">
    <path d="M1 7H9M9 7L6.5 4.5M9 7L6.5 9.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13 2H17.5C19 2 20 2.9 20 4.3C20 5.5 19.2 6.3 18 6.6L20.3 12H18.1L16.1 7H14.8V12H13V2ZM14.8 3.6V5.5H17.1C17.9 5.5 18.2 5.1 18.2 4.5C18.2 3.9 17.9 3.6 17.1 3.6H14.8Z" fill={color} />
  </svg>
);

export const PageDropNavigation = ({
  brandName = ${JSON.stringify(opts.brandName)},
  logoUrl = ${serializeAssetRef(opts.logoUrl, "/images/studio-logo.png")},
${includeHeroDefault ? `  heroImageUrl = ${serializeAssetRef(opts.heroImageUrl, "/images/hero-coastal.jpg")},\n  heroTitle = ${JSON.stringify(opts.heroTitle)},\n  heroDescription = ${JSON.stringify(opts.heroDescription)},\n  primaryCtaLabel = ${JSON.stringify(opts.primaryCtaLabel)},\n  secondaryCtaLabel = ${JSON.stringify(opts.secondaryCtaLabel)},\n` : ""}  menuLabel = ${JSON.stringify(opts.menuLabel)},
  closeLabel = ${JSON.stringify(opts.closeLabel)},
  stageBgColor = ${JSON.stringify(opts.stageBgColor)},
  heroBgColor = ${JSON.stringify(opts.heroBgColor)},
  inkColor = ${JSON.stringify(opts.inkColor)},
  accentColor = ${JSON.stringify(opts.accentColor)},
  cards = DEFAULT_CARDS,
  includeHero = ${includeHeroDefault},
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
  const toggleMenu = useCallback(() => setMenuOpen((p) => !p), []);
  const headlineWords = heroTitle.trim().split(/\\s+/);
  const leftHeadline = headlineWords.length > 1 ? headlineWords.slice(0, Math.ceil(headlineWords.length / 2)).join(" ") : heroTitle;
  const rightHeadline = headlineWords.length > 1 ? headlineWords.slice(Math.ceil(headlineWords.length / 2)).join(" ") : "";

  return (
    <section
      ref={containerRef}
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif", backgroundColor: stageBgColor }}
      className={\`relative w-full overflow-hidden rounded-2xl \${includeHero ? (isMobile ? "min-h-[640px]" : "min-h-[600px] md:min-h-[640px]") : "min-h-[520px]"} \${className}\`}
    >
      <div className={\`absolute inset-x-0 top-0 z-10 px-4 sm:px-8 pt-4 sm:pt-7 \${isMobile ? "bottom-[164px]" : "bottom-[168px]"} flex flex-col justify-between \${menuOpen ? "pointer-events-auto" : "pointer-events-none"}\`}>
        <div style={{ opacity: menuOpen ? 1 : 0, transform: menuOpen ? "translate3d(0,0,0)" : "translate3d(0,-10px,0)", transition: reducedMotion ? "opacity 140ms ease" : "transform 420ms ease, opacity 280ms ease" }} className="flex items-center justify-between mb-3">
          <span style={{ color: inkColor }} className="text-[11px] font-semibold uppercase tracking-[0.16em] opacity-60">Collections</span>
          <button type="button" onClick={() => setMenuOpen(false)} style={{ color: inkColor }} className="min-h-[34px] px-3.5 rounded-full border border-black/15 bg-white/85 text-xs font-semibold">{closeLabel}</button>
        </div>

        <div className={\`flex-1 min-h-0 \${isMobile ? "grid grid-cols-2 gap-2.5" : "grid grid-cols-4 gap-3.5 lg:gap-4"}\`}>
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
                onClick={() => { onNavigate?.(card.title, card.href); setMenuOpen(false); }}
                style={{
                  opacity: menuOpen ? 1 : 0,
                  transform: menuOpen ? (isHovered ? "translate3d(0,-4px,0) scale(1.01)" : "translate3d(0,0,0) scale(1)") : "translate3d(0,-26px,0) scale(0.95)",
                  transition: reducedMotion ? "opacity 160ms ease" : \`transform 520ms cubic-bezier(0.22,1,0.36,1) \${menuOpen && !isHovered ? enterDelay : (!menuOpen ? exitDelay : 0)}ms, opacity 340ms ease \${menuOpen ? enterDelay : exitDelay}ms\`,
                }}
                className="group relative flex flex-col overflow-hidden rounded-[6px] bg-white text-left shadow-lg"
              >
                <div style={{ backgroundColor: card.cardColor }} className="relative flex-[1.75] w-full p-3 sm:p-4 flex flex-col justify-between">
                  <div>{logoUrl ? <img src={logoUrl} alt={brandName} referrerPolicy="no-referrer" className="h-3.5 w-auto object-contain brightness-200" /> : <StudioMonogram color="#FFFFFF" />}</div>
                  <div className="flex items-end justify-between gap-2 pt-2">
                    <p className="text-[11px] leading-[1.35] max-w-[116px] text-white/75">{card.description}</p>
                    <span style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }} className="text-[18px] lg:text-[21px] font-medium tracking-[-0.02em] text-white whitespace-nowrap leading-none">{card.title}</span>
                  </div>
                </div>
                <div className="relative flex-1 w-full overflow-hidden bg-slate-200">
                  <img src={card.imageUrl} alt={card.title} referrerPolicy="no-referrer" className={\`w-full h-full object-cover transition-transform duration-500 \${isHovered ? "scale-105" : "scale-100"}\`} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div
        onClick={() => { if (menuOpen) setMenuOpen(false); }}
        style={{
          backgroundColor: heroBgColor,
          transformOrigin: "top center",
          transform: menuOpen ? (isMobile ? "translate3d(0,76%,0) scale(0.56)" : "translate3d(0,77%,0) scale(0.46)") : "translate3d(0,0,0) scale(1)",
          borderRadius: menuOpen ? "18px" : "0px",
          transition: reducedMotion ? "opacity 160ms ease" : "transform 600ms cubic-bezier(0.22,1,0.36,1), border-radius 520ms cubic-bezier(0.22,1,0.36,1)",
          boxShadow: menuOpen ? "0 -12px 36px -10px rgba(15,23,42,0.22)" : "none",
        }}
        className={\`relative z-20 w-full \${includeHero ? (isMobile ? "min-h-[640px]" : "min-h-[600px] md:min-h-[640px]") : "min-h-[520px]"} flex flex-col justify-between overflow-hidden\`}
      >
        <header className="relative z-30 w-full px-5 sm:px-9 pt-5 sm:pt-7 flex items-center justify-between">
          <button type="button" onClick={(e) => { e.stopPropagation(); if (menuOpen) setMenuOpen(false); else onNavigate?.(brandName, "#home"); }} aria-label={brandName}>
            {logoUrl ? <img src={logoUrl} alt={\`\${brandName} logo\`} referrerPolicy="no-referrer" className="h-6 w-auto object-contain" /> : <StudioMonogram color={inkColor} />}
          </button>
          <span style={{ color: inkColor }} className="text-[11px] sm:text-xs font-bold tracking-[0.22em] uppercase">{brandName}</span>
          <button type="button" onClick={(e) => { e.stopPropagation(); toggleMenu(); }} aria-expanded={menuOpen} style={{ color: inkColor }} className="min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-semibold hover:bg-black/[0.05] flex items-center">
            <span>{menuOpen ? closeLabel : menuLabel}</span>
          </button>
        </header>

        ${includeHeroDefault ? `<div className="relative z-10 flex-1 flex flex-col items-center justify-start text-center px-5 sm:px-10 pt-16 sm:pt-24 pb-10">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5 max-w-[820px] mb-5">
            <span style={{ color: inkColor }} className="text-[42px] sm:text-[52px] font-semibold tracking-[-0.03em] leading-[1.05]">{leftHeadline}</span>
            <span className="inline-block w-14 h-14 sm:w-20 sm:h-20 rounded-xl overflow-hidden shadow-md border border-black/10 shrink-0"><img src={heroImageUrl} alt={brandName} referrerPolicy="no-referrer" className="w-full h-full object-cover" /></span>
            {rightHeadline && <span style={{ color: inkColor }} className="text-[42px] sm:text-[52px] font-semibold tracking-[-0.03em] leading-[1.05]">{rightHeadline}</span>}
          </div>
          <p style={{ color: inkColor }} className="opacity-70 text-[15.5px] max-w-[540px] leading-[1.58]">{heroDescription}</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={(e) => { e.stopPropagation(); onNavigate?.(primaryCtaLabel, "#residences"); }} style={{ backgroundColor: accentColor }} className="min-h-[44px] px-6 py-2.5 rounded-full text-white text-sm font-semibold">{primaryCtaLabel}</button>
            <button type="button" onClick={(e) => { e.stopPropagation(); onNavigate?.(secondaryCtaLabel, "#viewing"); }} style={{ color: inkColor }} className="min-h-[44px] px-6 py-2.5 rounded-full border border-black/20 bg-white/80 text-sm font-medium">{secondaryCtaLabel}</button>
          </div>
        </div>` : `<div className="flex-1 flex items-center justify-center p-12 text-slate-600 text-sm">Click Menu to drop the page and cascade all 4 destination cards above it.</div>`}

        <div style={{ color: inkColor }} className="px-5 sm:px-9 py-3.5 border-t border-black/10 flex items-center justify-between text-[11px] opacity-60">
          <span>Curated Portfolio</span>
          <span>04 Signature Collections</span>
        </div>
      </div>
    </section>
  );
};
`;
};

const propsData = [
  { name: "brandName", type: "string", default: '"REALESTATE"', description: "Centered studio wordmark inside the minimal header." },
  { name: "logoUrl", type: "string", default: '""', description: "Optional custom company logo shown in the top-left corner and card corners." },
  { name: "heroImageUrl", type: "string", default: "Coastal Villa Hero", description: "Architectural photography frame embedded inside the split display headline." },
  { name: "cards", type: "PageDropCardItem[]", default: "4 Vertical Collections", description: "Four tall destination cards cascading sequentially above the shrunken miniature page." },
  { name: "stageBgColor", type: "string", default: '"#EAEDF2"', description: "Studio light gallery surface behind the four dropped cards." },
  { name: "heroBgColor", type: "string", default: '"#FAFAFC"', description: "Crisp white surface for the website canvas before and after shrinking." },
  { name: "includeHero", type: "boolean", default: "true", description: "Synced toggle between Navbar Only and complete Hero + Navbar output." },
];

const PageDropNavigationPage = () => {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [codeExportScope, setCodeExportScope] = useState<"navbar" | "full">("full");
  const [key, setKey] = useState(0);

  const [brandName, setBrandName] = useState("REALESTATE");
  const [logoUrl, setLogoUrl] = useState("");
  const [heroImageUrl, setHeroImageUrl] = useState(pageDropSeaImg);
  const [heroTitle, setHeroTitle] = useState("Living Life Elevated");
  const [heroDescription, setHeroDescription] = useState(
    "Curated coastal villas, forest estates, and rare skyline residences shaped around natural light and calm geometry."
  );
  const [primaryCtaLabel, setPrimaryCtaLabel] = useState("Explore residences");
  const [secondaryCtaLabel, setSecondaryCtaLabel] = useState("Private viewing");
  const [menuLabel, setMenuLabel] = useState("Menu");
  const [closeLabel, setCloseLabel] = useState("Close");
  const [stageBgColor, setStageBgColor] = useState("#EAEDF2");
  const [heroBgColor, setHeroBgColor] = useState("#FAFAFC");
  const [inkColor, setInkColor] = useState("#141824");
  const [accentColor, setAccentColor] = useState("#1A2B4C");
  const [cards, setCards] = useState<PageDropCardItem[]>(DEFAULT_PAGEDROP_CARDS);

  const logoUploadRef = useRef<HTMLInputElement | null>(null);
  const heroUploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Page Drop Navigation — React & Tailwind Card Reveal | AnimateKit";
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
    setBrandName("REALESTATE");
    setLogoUrl("");
    setHeroImageUrl(pageDropSeaImg);
    setHeroTitle("Living Life Elevated");
    setHeroDescription(
      "Curated coastal villas, forest estates, and rare skyline residences shaped around natural light and calm geometry."
    );
    setPrimaryCtaLabel("Explore residences");
    setSecondaryCtaLabel("Private viewing");
    setMenuLabel("Menu");
    setCloseLabel("Close");
    setStageBgColor("#EAEDF2");
    setHeroBgColor("#FAFAFC");
    setInkColor("#141824");
    setAccentColor("#1A2B4C");
    setCards(DEFAULT_PAGEDROP_CARDS);
    setCodeExportScope("full");
  };

  const exportToggleBar = (
    <ToggleGroup
      type="single"
      value={codeExportScope}
      onValueChange={(v) => v && setCodeExportScope(v as "navbar" | "full")}
      className="bg-secondary rounded-lg p-1 w-fit"
    >
      <ToggleGroupItem value="navbar" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3.5 py-1.5 text-xs rounded-md">
        Navbar Only
      </ToggleGroupItem>
      <ToggleGroupItem value="full" className="data-[state=on]:bg-background data-[state=on]:text-foreground px-3.5 py-1.5 text-xs rounded-md">
        Hero + Navbar
      </ToggleGroupItem>
    </ToggleGroup>
  );

  return (
    <div className="flex-1 min-h-screen">
      <div className="px-4 sm:px-6 md:px-8 py-6 border-b border-border">
        <span className="text-[10px] font-mono uppercase tracking-widest text-primary">Navigations</span>
        <div className="flex items-center gap-2.5 flex-wrap mt-1">
          <h1 className="text-2xl font-bold text-foreground">Page Drop Navigation</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Studio-light navigation where the full website shrinks smoothly into a centered miniature dock at the bottom while four vertical architectural destination cards cascade sequentially above it.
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
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#EAEDF2]">
                <PageDropNavigation
                  key={`${key}-mobile`}
                  brandName={brandName}
                  logoUrl={logoUrl}
                  heroImageUrl={heroImageUrl}
                  heroTitle={heroTitle}
                  heroDescription={heroDescription}
                  primaryCtaLabel={primaryCtaLabel}
                  secondaryCtaLabel={secondaryCtaLabel}
                  menuLabel={menuLabel}
                  closeLabel={closeLabel}
                  stageBgColor={stageBgColor}
                  heroBgColor={heroBgColor}
                  inkColor={inkColor}
                  accentColor={accentColor}
                  cards={cards}
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <PageDropNavigation
                key={`${key}-desktop`}
                brandName={brandName}
                logoUrl={logoUrl}
                heroImageUrl={heroImageUrl}
                heroTitle={heroTitle}
                heroDescription={heroDescription}
                primaryCtaLabel={primaryCtaLabel}
                secondaryCtaLabel={secondaryCtaLabel}
                menuLabel={menuLabel}
                closeLabel={closeLabel}
                stageBgColor={stageBgColor}
                heroBgColor={heroBgColor}
                inkColor={inkColor}
                accentColor={accentColor}
                cards={cards}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generatePageDropCode({
              exportScope: codeExportScope,
              brandName,
              logoUrl,
              heroImageUrl,
              heroTitle,
              heroDescription,
              primaryCtaLabel,
              secondaryCtaLabel,
              menuLabel,
              closeLabel,
              stageBgColor,
              heroBgColor,
              inkColor,
              accentColor,
              cards,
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
            <h3 className="text-sm font-semibold text-white">Miniature Page Shrink Dock</h3>
            <p className="text-xs text-[#B5B5BD] leading-relaxed">
              Opening smoothly scales the entire website from full size down into a live miniature preview anchored cleanly along the bottom center.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 space-y-2">
            <h3 className="text-sm font-semibold text-white">Staggered 4-Card Reveal</h3>
            <p className="text-xs text-[#B5B5BD] leading-relaxed">
              Four vertical architectural cards cascade in sequentially above the docked page, pairing vertical rotated titles with full-bleed photography.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 space-y-2">
            <h3 className="text-sm font-semibold text-white">Compact Mobile 2×2 Grid</h3>
            <p className="text-xs text-[#B5B5BD] leading-relaxed">
              Adapts inside the 390px compact mobile viewport into a clean two-by-two card grid floating right above the shrunken hero tab.
            </p>
          </div>
        </div>
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-8">
          <div className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Customize Page Drop Navigation</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Edit studio branding, dropped cards, colors, hero copy, and code export scope.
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

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Brand Wordmark</Label>
                <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Hero Headline</Label>
                <Input value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Primary CTA</Label>
                <Input value={primaryCtaLabel} onChange={(e) => setPrimaryCtaLabel(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Secondary CTA</Label>
                <Input value={secondaryCtaLabel} onChange={(e) => setSecondaryCtaLabel(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5 lg:col-span-4">
                <Label className="text-xs text-zinc-300">Hero Description</Label>
                <Input value={heroDescription} onChange={(e) => setHeroDescription(e.target.value)} className="h-9 text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-border pt-5">
              <div className="space-y-2 rounded-lg border border-border bg-neutral-900/70 p-3.5">
                <Label className="text-xs font-medium text-white">Company Logo</Label>
                <div className="flex items-center gap-2">
                  <Input value={logoUrl.startsWith("data:") ? "" : logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="Paste logo image URL or upload..." className="h-8 text-xs" />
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
                <Label className="text-xs font-medium text-white">Hero Headline Thumbnail</Label>
                <div className="flex items-center gap-2">
                  <Input value={heroImageUrl.startsWith("data:") ? "" : heroImageUrl} onChange={(e) => setHeroImageUrl(e.target.value)} placeholder="Paste image URL or upload..." className="h-8 text-xs" />
                  <input ref={heroUploadRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files?.[0], setHeroImageUrl)} />
                  <Button type="button" variant="outline" size="sm" onClick={() => heroUploadRef.current?.click()} className="h-8 text-xs gap-1.5 shrink-0">
                    <Upload className="h-3.5 w-3.5" /> Upload
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-border pt-5">
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Reveal Stage Grey</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={stageBgColor} onChange={(e) => setStageBgColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={stageBgColor} onChange={(e) => setStageBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Hero Surface</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={heroBgColor} onChange={(e) => setHeroBgColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={heroBgColor} onChange={(e) => setHeroBgColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Primary Navy Accent</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-5 space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-300">Dropped Page Cards</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {cards.map((card, idx) => (
                  <div key={card.id} className="rounded-lg border border-border bg-neutral-900/60 p-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={card.cardColor}
                        onChange={(e) =>
                          setCards((prev) => prev.map((c, i) => (i === idx ? { ...c, cardColor: e.target.value } : c)))
                        }
                        className="w-8 h-7 rounded border border-border bg-transparent cursor-pointer shrink-0"
                        aria-label={`${card.title} panel color`}
                      />
                      <Input
                        value={card.title}
                        onChange={(e) =>
                          setCards((prev) => prev.map((c, i) => (i === idx ? { ...c, title: e.target.value } : c)))
                        }
                        className="h-8 text-xs font-medium"
                      />
                    </div>
                    <Input
                      value={card.description}
                      onChange={(e) =>
                        setCards((prev) => prev.map((c, i) => (i === idx ? { ...c, description: e.target.value } : c)))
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
          className="fixed inset-0 z-50 bg-[#EAEDF2] flex flex-col overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Full screen page drop navigation preview"
        >
          <div className="fixed bottom-4 right-4 z-50">
            <Button variant="secondary" size="sm" onClick={() => setIsFullscreen(false)} className="bg-neutral-900 hover:bg-neutral-800 text-white border border-black/10 shadow-lg gap-1.5 text-xs">
              <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
            </Button>
          </div>
          <div className={viewportMode === "mobile" ? "flex-1 flex items-center justify-center min-h-screen w-full p-4 sm:p-6 bg-[#111216]" : "flex-1 flex items-stretch justify-center min-h-screen w-full"}>
            <PageDropNavigation
              brandName={brandName}
              logoUrl={logoUrl}
              heroImageUrl={heroImageUrl}
              heroTitle={heroTitle}
              heroDescription={heroDescription}
              primaryCtaLabel={primaryCtaLabel}
              secondaryCtaLabel={secondaryCtaLabel}
              menuLabel={menuLabel}
              closeLabel={closeLabel}
              stageBgColor={stageBgColor}
              heroBgColor={heroBgColor}
              inkColor={inkColor}
              accentColor={accentColor}
              cards={cards}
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

export default PageDropNavigationPage;
