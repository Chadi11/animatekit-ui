import { useState, useEffect, useRef } from "react";
import MorphingNavigation, {
  DEFAULT_ARCHITECTURAL_HERO,
  DEFAULT_MORPH_NAV_CATEGORIES,
  MorphNavCategory,
} from "@/components/animations/MorphingNavigation";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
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

const generateMorphingNavCode = (opts: {
  exportScope: "navbar" | "full";
  brandName: string;
  logoUrl: string;
  heroImageUrl: string;
  heroTitle: string;
  heroDescription: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  menuLabel: string;
  inkColor: string;
  menuSurfaceColor: string;
  morphDurationMs: number;
  categories: MorphNavCategory[];
}) => {
  const includeHeroDefault = opts.exportScope === "full";
  const serializedCategories = opts.categories
    .map((cat, idx) => {
      const linksStr = cat.links
        .map((l) => `      { label: ${JSON.stringify(l.label)}, href: ${JSON.stringify(l.href)} }`)
        .join(",\n");
      const galleryStr = cat.gallery
        .map(
          (g, gIdx) => `      {
        id: ${JSON.stringify(g.id)},
        title: ${JSON.stringify(g.title)},
        location: ${JSON.stringify(g.location)},
        image: ${serializeAssetRef(g.image, `/images/morph-cat-${idx + 1}-${gIdx + 1}.jpg`)},
        alt: ${JSON.stringify(g.alt)},
        href: ${JSON.stringify(g.href)},
      }`
        )
        .join(",\n");

      return `  {
    id: ${JSON.stringify(cat.id)},
    label: ${JSON.stringify(cat.label)},
    subtitle: ${JSON.stringify(cat.subtitle)},
    links: [
${linksStr}
    ],
    gallery: [
${galleryStr}
    ],
  }`;
    })
    .join(",\n");

  const heroPropsInterface = includeHeroDefault
    ? `  heroImageUrl?: string;
  heroTitle?: string;
  heroDescription?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;\n`
    : "";

  const heroPropsDefaults = includeHeroDefault
    ? `  heroImageUrl = ${serializeAssetRef(opts.heroImageUrl, "/images/hero-architectural-studio.jpg")},
  heroTitle = ${JSON.stringify(opts.heroTitle)},
  heroDescription = ${JSON.stringify(opts.heroDescription)},
  primaryCtaLabel = ${JSON.stringify(opts.primaryCtaLabel)},
  secondaryCtaLabel = ${JSON.stringify(opts.secondaryCtaLabel)},\n`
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

      {navContent}

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 sm:px-8 pt-6 pb-12 sm:pb-14">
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
      {navContent}
    </div>
  );`;

  return `import { useState, useRef, useEffect, useCallback } from "react";

export interface MorphNavGalleryCard {
  id: string;
  title: string;
  location: string;
  image: string;
  alt: string;
  href: string;
}

export interface MorphNavCategory {
  id: string;
  label: string;
  subtitle: string;
  links: { label: string; href: string }[];
  gallery: [MorphNavGalleryCard, MorphNavGalleryCard];
}

export interface MorphingNavigationProps {
  brandName?: string;
  logoUrl?: string;
${heroPropsInterface}  menuLabel?: string;
  inkColor?: string;
  menuSurfaceColor?: string;
  morphDurationMs?: number;
  categories?: MorphNavCategory[];
  forceMobile?: boolean;
  onNavigate?: (label: string, href: string) => void;
  className?: string;
}

const DEFAULT_CATEGORIES: MorphNavCategory[] = [
${serializedCategories}
];

const ArchitecturalMark = ({ color }: { color: string }) => (
  <svg viewBox="0 0 32 32" fill="none" className="w-7 h-7 shrink-0" aria-hidden="true">
    <rect x="4" y="6" width="24" height="20" rx="2" stroke={color} strokeWidth="1.9" />
    <path d="M11 26V14.5C11 11.7 13.2 9.5 16 9.5C18.8 9.5 21 11.7 21 14.5V26" stroke={color} strokeWidth="1.9" />
    <line x1="4" y1="26" x2="28" y2="26" stroke={color} strokeWidth="1.9" />
  </svg>
);

const MenuGlyph = ({ open, color }: { open: boolean; color: string }) => (
  <span className="relative w-4 h-3.5 flex flex-col justify-between items-center" aria-hidden="true">
    <span style={{ backgroundColor: color }} className={\`w-4 h-[1.7px] rounded-full transition-transform duration-300 \${open ? "translate-y-[6px] rotate-45" : ""}\`} />
    <span style={{ backgroundColor: color }} className={\`w-4 h-[1.7px] rounded-full transition-opacity duration-200 \${open ? "opacity-0" : "opacity-100"}\`} />
    <span style={{ backgroundColor: color }} className={\`w-4 h-[1.7px] rounded-full transition-transform duration-300 \${open ? "-translate-y-[6px] -rotate-45" : ""}\`} />
  </span>
);

export const MorphingNavigation = ({
  brandName = ${JSON.stringify(opts.brandName)},
  logoUrl = ${serializeAssetRef(opts.logoUrl, "/images/studio-logo.png")},
${heroPropsDefaults}  menuLabel = ${JSON.stringify(opts.menuLabel)},
  inkColor = ${JSON.stringify(opts.inkColor)},
  menuSurfaceColor = ${JSON.stringify(opts.menuSurfaceColor)},
  morphDurationMs = ${opts.morphDurationMs},
  categories = DEFAULT_CATEGORIES,
  forceMobile = false,
  onNavigate,
  className = "",
}: MorphingNavigationProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const morphTimerRef = useRef<number | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  const [containerWidth, setContainerWidth] = useState(1200);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState(categories[0]?.id ?? "residences");
  const [morphingStage, setMorphingStage] = useState<"idle" | "compressing" | "blooming">("idle");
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
      if (e.key === "Escape") { setMenuOpen(false); setPinnedOpen(false); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    if (morphTimerRef.current) window.clearTimeout(morphTimerRef.current);
  }, []);

  const isMobile = forceMobile || containerWidth < 768;

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) { window.clearTimeout(closeTimerRef.current); closeTimerRef.current = null; }
  }, []);

  const openMenu = useCallback(() => { clearCloseTimer(); setMenuOpen(true); }, [clearCloseTimer]);

  const scheduleClose = useCallback(() => {
    if (pinnedOpen || lastPointerTypeRef.current === "touch") return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => setMenuOpen(false), 170);
  }, [clearCloseTimer, pinnedOpen]);

  const handleSelectCategory = useCallback((categoryId: string) => {
    if (categoryId === activeCategoryId) return;
    if (morphTimerRef.current) window.clearTimeout(morphTimerRef.current);
    if (reducedMotion) { setActiveCategoryId(categoryId); return; }

    setMorphingStage("compressing");
    const phaseDelay = Math.max(120, Math.round(morphDurationMs * 0.34));
    morphTimerRef.current = window.setTimeout(() => {
      setActiveCategoryId(categoryId);
      setMorphingStage("blooming");
      morphTimerRef.current = window.setTimeout(() => setMorphingStage("idle"), Math.max(200, Math.round(morphDurationMs * 0.6)));
    }, phaseDelay);
  }, [activeCategoryId, morphDurationMs, reducedMotion]);

  const activeCategory = categories.find((c) => c.id === activeCategoryId) ?? categories[0];

  const handleCloseMenu = useCallback(() => {
    clearCloseTimer();
    setPinnedOpen(false);
    setMenuOpen(false);
  }, [clearCloseTimer]);

  const panelRadius = morphingStage === "compressing" ? "34px" : isMobile ? "22px" : "24px";
  const panelTransform = !menuOpen
    ? "translate3d(0, -14px, 0) scale(0.92)"
    : morphingStage === "compressing"
    ? "translate3d(0, 4px, 0) scale(0.975)"
    : "translate3d(0, 0, 0) scale(1)";

  const navContent = (
    <div className="relative z-30 w-full">
      <header className="relative z-40 w-full max-w-[1260px] mx-auto px-4 sm:px-8 pt-4 sm:pt-6 pb-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="justify-self-start flex items-center">
          <button type="button" onClick={() => onNavigate?.(brandName, "#home")} className="flex items-center justify-center rounded-lg min-w-[40px] min-h-[40px]" aria-label={brandName}>
            {logoUrl ? <img src={logoUrl} alt={\`\${brandName} logo\`} referrerPolicy="no-referrer" className="w-8 h-8 object-contain rounded" /> : <ArchitecturalMark color={inkColor} />}
          </button>
        </div>
        <button type="button" onClick={() => onNavigate?.(brandName, "#home")} style={{ color: inkColor }} className="justify-self-center text-[16px] sm:text-[19px] font-semibold tracking-[-0.025em] whitespace-nowrap shrink-0 px-2 py-1">
          {brandName}
        </button>
        <div className="justify-self-end flex items-center gap-2.5 sm:gap-3" onMouseLeave={scheduleClose}>
          <span style={{ color: inkColor }} className="hidden sm:inline text-[12px] font-medium uppercase tracking-[0.14em] opacity-90 select-none pointer-events-none whitespace-nowrap">
            {menuOpen ? "Close" : menuLabel}
          </span>
          <button
            type="button"
            onPointerDown={(e) => { lastPointerTypeRef.current = e.pointerType || "mouse"; }}
            onMouseEnter={() => { if (lastPointerTypeRef.current !== "touch") openMenu(); }}
            onClick={() => {
              if (lastPointerTypeRef.current === "touch") { setMenuOpen((p) => !p); setPinnedOpen((p) => !p); }
              else { setMenuOpen((p) => { const next = !p; setPinnedOpen(next); return next; }); }
            }}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            style={{ backgroundColor: menuOpen ? inkColor : "rgba(20, 19, 17, 0.42)", borderColor: menuOpen ? inkColor : "rgba(250, 246, 240, 0.36)" }}
            className="w-11 h-11 rounded-full border backdrop-blur-md flex items-center justify-center shrink-0 transition-all duration-300 hover:scale-105 touch-manipulation"
          >
            <MenuGlyph open={menuOpen} color={menuOpen ? "#141311" : inkColor} />
          </button>
        </div>
      </header>

      <div onMouseEnter={clearCloseTimer} onMouseLeave={scheduleClose} className={\`absolute left-3 right-3 sm:left-8 sm:right-8 top-[68px] sm:top-[82px] z-30 max-w-[1196px] mx-auto \${menuOpen ? "pointer-events-auto" : "pointer-events-none"}\`}>
        <div
          style={{
            backgroundColor: menuSurfaceColor,
            borderRadius: panelRadius,
            transform: panelTransform,
            opacity: menuOpen ? 1 : 0,
            transition: reducedMotion ? "opacity 160ms ease" : \`transform \${morphDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1), opacity \${Math.round(morphDurationMs * 0.65)}ms ease, border-radius \${morphDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1)\`,
          }}
          className="origin-top-right overflow-hidden border border-[#FAF6F0]/14 shadow-[0_32px_90px_rgba(0,0,0,0.55)] backdrop-blur-xl text-[#FAF6F0]"
        >
          <div className={\`p-4 sm:p-7 grid \${isMobile ? "grid-cols-1 gap-5 max-h-[520px] overflow-y-auto" : "grid-cols-[290px_1fr] lg:grid-cols-[330px_1fr] gap-8"}\`}>
            <div className="flex flex-col justify-between gap-4">
              <div>
                <p className="text-[11px] font-medium text-[#FAF6F0]/55 tracking-wide mb-2.5">Select a discipline to morph gallery</p>
                <nav className={isMobile ? "flex items-center gap-2 overflow-x-auto pb-1" : "space-y-1"}>
                  {categories.map((cat, idx) => {
                    const isSelected = cat.id === activeCategory.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleSelectCategory(cat.id)}
                        className={isMobile ? \`min-h-[42px] px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 \${isSelected ? "bg-[#FAF6F0] text-[#141311]" : "bg-[#FAF6F0]/8 text-[#FAF6F0]/80"}\` : \`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all \${isSelected ? "bg-[#FAF6F0] text-[#141311]" : "text-[#FAF6F0]/85 hover:bg-[#FAF6F0]/8"}\`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="text-[11px] font-mono tabular-nums opacity-50">0{idx + 1}.</span>
                          <span className="text-sm font-semibold truncate">{cat.label}</span>
                        </span>
                      </button>
                    );
                  })}
                </nav>
              </div>
              <div className="pt-3 border-t border-[#FAF6F0]/10">
                <p className="text-xs text-[#FAF6F0]/65 leading-relaxed mb-3">{activeCategory.subtitle}</p>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                  {activeCategory.links.map((item) => (
                    <button key={item.label} type="button" onClick={() => { onNavigate?.(\`\${activeCategory.label} → \${item.label}\`, item.href); handleCloseMenu(); }} className="text-left py-1.5 text-xs text-[#FAF6F0]/85 hover:text-white truncate min-h-[36px]">
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className={\`grid \${isMobile ? "grid-cols-2 gap-2.5" : "grid-cols-2 gap-4"} items-stretch\`}>
              {activeCategory.gallery.map((card, cardIdx) => {
                const isCompressing = morphingStage === "compressing";
                const imgTransform = !menuOpen ? "translate3d(0, 18px, 0) scale(0.92)" : isCompressing ? "translate3d(0, 8px, 0) scale(0.94)" : "translate3d(0, 0, 0) scale(1)";
                return (
                  <button
                    key={\`\${activeCategory.id}-\${card.id}\`}
                    type="button"
                    onClick={() => { onNavigate?.(card.title, card.href); handleCloseMenu(); }}
                    style={{
                      opacity: menuOpen && !isCompressing ? 1 : 0,
                      transform: imgTransform,
                      transition: reducedMotion ? "opacity 140ms ease" : \`transform \${Math.round(morphDurationMs * 0.9)}ms cubic-bezier(0.22, 1, 0.36, 1) \${cardIdx * 55}ms, opacity \${Math.round(morphDurationMs * 0.55)}ms ease \${cardIdx * 55}ms\`,
                    }}
                    className={\`group relative rounded-[16px] overflow-hidden bg-[#22201D] text-left \${isMobile ? "aspect-[3/4]" : "aspect-[4/3] lg:aspect-[5/4] min-h-[240px]"}\`}
                  >
                    <img src={card.image} alt={card.alt} referrerPolicy="no-referrer" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute inset-x-3 sm:inset-x-4 bottom-3 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#FAF6F0]/70 font-medium truncate">{card.location}</p>
                        <p className="text-sm sm:text-base font-semibold text-[#FAF6F0] truncate">{card.title}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

${returnBody}
};

export default MorphingNavigation;`;
};

const propsData = [
  { name: "brandName", type: "string", default: '"Atelier Kanso"', description: "Centered display wordmark positioned between the corner logo and right Menu circle." },
  { name: "logoUrl", type: "string", default: '""', description: "Optional custom logo URL or uploaded file replacing the geometric architectural emblem." },
  { name: "heroImageUrl", type: "string", default: "Architectural studio photo", description: "Full-bleed architectural photograph behind the borderless top header and hero content." },
  { name: "heroTitle", type: "string", default: '"Spaces shaped by quiet light"', description: "Primary display headline centered over the photographic hero scrim." },
  { name: "heroDescription", type: "string", default: "Architectural studio summary", description: "Supporting value proposition paragraph displayed under the hero title." },
  { name: "primaryCtaLabel", type: "string", default: '"Explore projects"', description: "Label for the warm ivory solid primary hero action button." },
  { name: "secondaryCtaLabel", type: "string", default: '"Book studio visit"', description: "Label for the translucent frosted outline hero secondary button." },
  { name: "menuLabel", type: "string", default: '"Menu"', description: "Descriptor label rendered beside the circular three-line trigger." },
  { name: "morphDurationMs", type: "number", default: "460", description: "Duration in milliseconds for menu container opening morph and link-switch transitions." },
  { name: "categories", type: "MorphNavCategory[]", default: "4 architectural disciplines", description: "Disciplines, link lists, and dual architectural photo galleries revealed on morph." },
  { name: "includeHero", type: "boolean", default: "true", description: "Renders full architectural photographic hero behind the borderless header or navbar only." },
  { name: "forceMobile", type: "boolean", default: "false", description: "Forces responsive 390px compact drawer layout regardless of container width." },
];

const FAQ_ITEMS = [
  {
    q: "Why does the Morphing Navigation header sit directly on the hero image without a bar?",
    a: "Removing solid header pills lets the full-bleed architectural photography fill the upper frame edge-to-edge while keeping only the corner logo, centered brand wordmark, and Menu circle trigger legible above the gradient scrim.",
  },
  {
    q: "What triggers the menu morphing open?",
    a: "Hovering or clicking specifically on the right-side circular three-line trigger (or tapping it on mobile) opens the morphed editorial drawer cleanly without accidental triggers across the rest of the header.",
  },
  {
    q: "How does clicking links inside the open menu morph with new images?",
    a: "Selecting any discipline link inside the open panel runs a compact two-phase morphing pulse that softens the container corners, smoothly clears the prior gallery, and blooms a fresh architectural photography pair in place.",
  },
  {
    q: "Can I copy just the standalone navbar instead of the whole hero section?",
    a: "Yes. Use the Navbar Only vs Hero + Navbar switch inside the Code view or Customize tab to export either the minimal navigation header alone or the full photographic hero composition.",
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

const MorphingNavigationPage = () => {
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
  const [menuLabel, setMenuLabel] = useState("Menu");
  const [inkColor, setInkColor] = useState("#FAF6F0");
  const [menuSurfaceColor, setMenuSurfaceColor] = useState("#151412");
  const [morphDurationMs, setMorphDurationMs] = useState(460);
  const [categories, setCategories] = useState<MorphNavCategory[]>(DEFAULT_MORPH_NAV_CATEGORIES);

  const logoUploadRef = useRef<HTMLInputElement | null>(null);
  const heroUploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Morphing Navigation — React & Tailwind CSS Architectural Menu | AnimateKit";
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
    setMenuLabel("Menu");
    setInkColor("#FAF6F0");
    setMenuSurfaceColor("#151412");
    setMorphDurationMs(460);
    setCategories(DEFAULT_MORPH_NAV_CATEGORIES);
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
          <h1 className="text-2xl font-bold text-foreground">Morphing Navigation</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Borderless photographic header where hovering or tapping the menu circle morphs open a studio drawer—and clicking any link inside morphs the container again with fresh architectural photography.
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
                <MorphingNavigation
                  key={`${key}-mobile`}
                  brandName={brandName}
                  logoUrl={logoUrl}
                  heroImageUrl={heroImageUrl}
                  heroTitle={heroTitle}
                  heroDescription={heroDescription}
                  primaryCtaLabel={primaryCtaLabel}
                  secondaryCtaLabel={secondaryCtaLabel}
                  menuLabel={menuLabel}
                  inkColor={inkColor}
                  menuSurfaceColor={menuSurfaceColor}
                  morphDurationMs={morphDurationMs}
                  categories={categories}
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <MorphingNavigation
                key={`${key}-desktop`}
                brandName={brandName}
                logoUrl={logoUrl}
                heroImageUrl={heroImageUrl}
                heroTitle={heroTitle}
                heroDescription={heroDescription}
                primaryCtaLabel={primaryCtaLabel}
                secondaryCtaLabel={secondaryCtaLabel}
                menuLabel={menuLabel}
                inkColor={inkColor}
                menuSurfaceColor={menuSurfaceColor}
                morphDurationMs={morphDurationMs}
                categories={categories}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateMorphingNavCode({
              exportScope: codeExportScope,
              brandName,
              logoUrl,
              heroImageUrl,
              heroTitle,
              heroDescription,
              primaryCtaLabel,
              secondaryCtaLabel,
              menuLabel,
              inkColor,
              menuSurfaceColor,
              morphDurationMs,
              categories,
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
              <p className="text-[10px] font-mono uppercase tracking-widest text-primary">Two-Stage Photographic Morph</p>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Morphing Navigation — React &amp; Tailwind CSS Photographic Hero Menu
              </h2>
              <p className="text-sm text-[#B5B5BD] leading-relaxed max-w-3xl">
                Designed for architecture practices, design studios, and flagship galleries, Morphing Navigation lays a clean transparent bar directly over your hero photography and triggers a rich dual-stage morph strictly from the right Menu circle.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Isolated Circle Trigger</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Only hovering or clicking the right circular three-line control opens the menu—keeping your corner emblem and centered brand name distraction-free.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Live In-Menu Gallery Morph</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Clicking any discipline link executes an organic container pulse and transitions fresh architectural showcase cards right inside the active panel.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-white">Navbar-Only or Full Export</p>
                <p className="text-xs text-[#B5B5BD] leading-relaxed">
                  Toggle effortlessly between exporting just the standalone header drawer or the complete architectural hero section with headlines and two buttons.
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
                <Label className="text-xs text-muted-foreground">Corner Logo Image (URL / Upload)</Label>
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
                <Label className="text-xs text-muted-foreground">Menu Text beside Circle</Label>
                <Input value={menuLabel} onChange={(e) => setMenuLabel(e.target.value)} className="h-8 text-xs" />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">Hero Description</Label>
                <Input value={heroDescription} onChange={(e) => setHeroDescription(e.target.value)} className="h-8 text-xs" />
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
                <Label className="text-xs text-muted-foreground">Warm Ivory Ink</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={inkColor} onChange={(e) => setInkColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={inkColor} onChange={(e) => setInkColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Menu Panel Fill</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={menuSurfaceColor} onChange={(e) => setMenuSurfaceColor(e.target.value)} className="w-10 h-8 rounded border border-border bg-transparent cursor-pointer" />
                  <Input value={menuSurfaceColor} onChange={(e) => setMenuSurfaceColor(e.target.value)} className="h-8 text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs text-muted-foreground">
                  Morph Duration <span className="text-primary ml-1 tabular-nums">{morphDurationMs}ms</span>
                </Label>
                <Slider value={[morphDurationMs]} onValueChange={([v]) => setMorphDurationMs(v)} min={260} max={760} step={20} />
              </div>
            </div>

            {/* Category Links Customizer */}
            <div className="border-t border-border pt-5 space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-300">Morphing Category Titles</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {categories.map((cat, idx) => (
                  <div key={cat.id} className="rounded-lg border border-border bg-neutral-900/70 p-3 space-y-1.5">
                    <Label className="text-[11px] text-zinc-300">Link 0{idx + 1}</Label>
                    <Input
                      value={cat.label}
                      onChange={(e) =>
                        setCategories((prev) => prev.map((c, i) => (i === idx ? { ...c, label: e.target.value } : c)))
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
          aria-label="Full screen morphing navigation preview"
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
            <MorphingNavigation
              brandName={brandName}
              logoUrl={logoUrl}
              heroImageUrl={heroImageUrl}
              heroTitle={heroTitle}
              heroDescription={heroDescription}
              primaryCtaLabel={primaryCtaLabel}
              secondaryCtaLabel={secondaryCtaLabel}
              menuLabel={menuLabel}
              inkColor={inkColor}
              menuSurfaceColor={menuSurfaceColor}
              morphDurationMs={morphDurationMs}
              categories={categories}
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

export default MorphingNavigationPage;
