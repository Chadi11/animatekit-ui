import { useState, useEffect, useRef } from "react";
import MinimalTopMorphNavigation, {
  DEFAULT_MINIMAL_PRIMARY_LINKS,
  DEFAULT_MINIMAL_LEGAL_LINKS,
  MinimalMorphLinkItem,
} from "@/components/animations/MinimalTopMorphNavigation";
import PreviewFrame from "@/components/PreviewFrame";
import CodeBlock from "@/components/CodeBlock";
import PropsTable from "@/components/PropsTable";
import ProBadge from "@/components/ProBadge";
import ProOverviewSection from "@/components/ProOverviewSection";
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

const generateMinimalMorphCode = (opts: {
  exportScope: "navbar" | "full";
  brandName: string;
  logoUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  heroDescription: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  headerCtaLabel: string;
  menuLabel: string;
  defaultTheme: "light" | "dark";
  orbitImageSize: number;
  primaryLinks: MinimalMorphLinkItem[];
  legalLinks: MinimalMorphLinkItem[];
}) => {
  const includeHeroDefault = opts.exportScope === "full";
  const serializeLinks = (arr: MinimalMorphLinkItem[]) =>
    arr.map((l) => `  { label: ${JSON.stringify(l.label)}, href: ${JSON.stringify(l.href)} }`).join(",\n");

  return `import { useState, useRef, useEffect, useCallback } from "react";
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
${serializeLinks(opts.primaryLinks)}
];

const DEFAULT_LEGAL_LINKS: MinimalMorphLinkItem[] = [
${serializeLinks(opts.legalLinks)}
];

const DEFAULT_ORBIT_IMAGES = [
  "/images/lookbook-1.jpg",
  "/images/lookbook-2.jpg",
  "/images/lookbook-3.jpg",
  "/images/lookbook-4.jpg",
  "/images/lookbook-5.jpg",
  "/images/lookbook-6.jpg",
  "/images/lookbook-7.jpg",
  "/images/lookbook-8.jpg",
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
  brandName = ${JSON.stringify(opts.brandName)},
  logoUrl = ${serializeAssetRef(opts.logoUrl, "/images/brand-mark.png")},
  heroTitle = ${JSON.stringify(opts.heroTitle)},
  heroSubtitle = ${JSON.stringify(opts.heroSubtitle)},
  heroDescription = ${JSON.stringify(opts.heroDescription)},
  primaryCtaLabel = ${JSON.stringify(opts.primaryCtaLabel)},
  secondaryCtaLabel = ${JSON.stringify(opts.secondaryCtaLabel)},
  headerCtaLabel = ${JSON.stringify(opts.headerCtaLabel)},
  menuLabel = ${JSON.stringify(opts.menuLabel)},
  defaultTheme = ${JSON.stringify(opts.defaultTheme)},
  primaryLinks = DEFAULT_PRIMARY_LINKS,
  legalLinks = DEFAULT_LEGAL_LINKS,
  orbitImages = DEFAULT_ORBIT_IMAGES,
  orbitImageSize = ${opts.orbitImageSize},
  includeHero = ${includeHeroDefault},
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
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenuOpen(false); setPinned(false); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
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

  const tileSize = isMobile ? Math.round(orbitImageSize * 0.65) : orbitImageSize;
  const centerWidth = Math.round(tileSize * 1.18);
  const centerHeight = Math.round(tileSize * 1.36);
  const rx = isMobile ? Math.round(68 + tileSize * 0.74) : Math.round(108 + tileSize * 0.86);
  const ry = isMobile ? Math.round(66 + tileSize * 0.72) : Math.round(100 + tileSize * 0.72);
  const diagX = Math.round(rx * 0.707);
  const diagY = Math.round(ry * 0.707);

  const coords = [
    { x: 0, y: -ry, rot: 0 },
    { x: diagX, y: -diagY, rot: 14 },
    { x: rx, y: 0, rot: -7 },
    { x: diagX, y: diagY, rot: 12 },
    { x: 0, y: ry, rot: 0 },
    { x: -diagX, y: diagY, rot: -12 },
    { x: -rx, y: 0, rot: 7 },
    { x: -diagX, y: -diagY, rot: -14 },
  ];

  return (
    <section
      ref={containerRef}
      style={{
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
        backgroundColor: transparentBg ? "transparent" : surfaceBg,
        color: transparentBg ? "#FFFFFF" : inkPrimary,
        transition: "background-color 300ms ease, color 300ms ease",
      }}
      className={\`relative w-full \${transparentBg ? "overflow-visible" : "overflow-hidden rounded-2xl"} \${
        transparentBg
          ? ""
          : includeHero
            ? isMobile
              ? "min-h-[640px]"
              : "min-h-[600px] md:min-h-[640px]"
            : isMobile
              ? "min-h-[360px]"
              : "min-h-[340px]"
      } flex flex-col justify-between \${className}\`}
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
          {/* Fixed-size centered dark pill */}
          <div className={\`relative z-20 \${isMobile ? "h-[34px] px-2 gap-1.5" : "h-[36px] px-2.5 gap-2.5"} rounded-full bg-[#141416] text-white flex items-center border border-white/10 shadow-lg\`}>
            <button
              type="button"
              onPointerDown={(e) => { lastPointerTypeRef.current = e.pointerType || "mouse"; }}
              onClick={() => { setMenuOpen((p) => { const next = !p; setPinned(next); return next; }); }}
              aria-expanded={menuOpen}
              className="flex items-center gap-1.5 sm:gap-2 pl-1 pr-1.5 h-7 rounded-full hover:bg-white/10 touch-manipulation"
            >
              <span className="text-[11.5px] font-medium whitespace-nowrap">{menuOpen ? "×" : "≡"} {menuLabel}</span>
            </button>

            <div className="h-[24px] rounded-full bg-white/10 p-0.5 flex items-center gap-0.5">
              <button type="button" onClick={(e) => { e.stopPropagation(); setTheme("light"); }} aria-label="Light mode" className={\`w-5 h-5 rounded-full flex items-center justify-center \${isLight ? "bg-white text-[#141416]" : "text-white/60"}\`}><Sun className="w-3 h-3" /></button>
              <button type="button" onClick={(e) => { e.stopPropagation(); setTheme("dark"); }} aria-label="Dark mode" className={\`w-5 h-5 rounded-full flex items-center justify-center \${!isLight ? "bg-white text-[#141416]" : "text-white/60"}\`}><Moon className="w-3 h-3" /></button>
            </div>
          </div>

          {/* Glassy gray morph sheet wrapping fixed pill */}
          <div
            style={{
              width: menuOpen ? (isMobile ? "220px" : "234px") : isMobile ? "158px" : "172px",
              opacity: menuOpen ? 1 : 0,
              transform: menuOpen ? "translate3d(0,0,0) scale(1)" : "translate3d(0,-6px,0) scale(0.95)",
              maxHeight: menuOpen ? "360px" : "44px",
              backgroundColor: glassSheetBg,
              backdropFilter: "blur(22px)",
              WebkitBackdropFilter: "blur(22px)",
              transition: "width 440ms cubic-bezier(0.22,1,0.36,1), max-height 480ms cubic-bezier(0.22,1,0.36,1), transform 420ms cubic-bezier(0.22,1,0.36,1), opacity 240ms ease",
            }}
            className={\`absolute top-[-5px] z-10 overflow-hidden rounded-[22px] border border-black/10 px-4 pb-4 pt-[52px] \${menuOpen ? "pointer-events-auto" : "pointer-events-none"}\`}
          >
            <p style={{ color: inkMuted }} className="text-[9.5px] font-semibold uppercase tracking-[0.14em] mb-1.5">{menuLabel}</p>
            <nav className="flex flex-col items-start">
              {primaryLinks.map((item, idx) => {
                const k = \`p-\${idx}\`;
                const isHovered = hoveredLinkKey === k;
                const delay = menuOpen ? 80 + idx * 45 : 0;
                return (
                  <button
                    key={k}
                    type="button"
                    onMouseEnter={() => setHoveredLinkKey(k)}
                    onMouseLeave={() => setHoveredLinkKey((p) => (p === k ? null : p))}
                    onClick={() => { onNavigate?.(item.label, item.href); setMenuOpen(false); setPinned(false); }}
                    style={{
                      color: inkPrimary,
                      opacity: menuOpen ? 1 : 0,
                      transform: menuOpen ? "translate3d(0,0,0)" : "translate3d(0,8px,0)",
                      transition: \`transform 360ms cubic-bezier(0.22,1,0.36,1) \${delay}ms, opacity 260ms ease \${delay}ms\`,
                    }}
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
            <div className="my-3 h-px w-full bg-black/10" />
            <div className="flex flex-col items-start gap-1">
              {legalLinks.map((item, idx) => (
                <button key={item.href} type="button" onClick={() => onNavigate?.(item.label, item.href)} style={{ color: inkMuted, opacity: menuOpen ? 1 : 0, transition: \`opacity 240ms ease \${190 + idx * 40}ms\` }} className="text-[11px] font-medium hover:underline">
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="relative z-30 h-[38px] flex items-center gap-2 shrink-0">
          {!isMobile && (
            <button type="button" aria-label="Account" onClick={() => onNavigate?.("Account", "#account")} className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center shrink-0"><User className="w-3.5 h-3.5" /></button>
          )}
          <button type="button" onClick={() => onNavigate?.(headerCtaLabel, "#start")} style={{ backgroundColor: isLight ? "#141416" : "#FFFFFF", color: isLight ? "#FFFFFF" : "#111113" }} className={\`\${isMobile ? "h-7 px-3 text-[10.5px]" : "h-8 px-3.5 text-[11.5px]"} rounded-full font-semibold whitespace-nowrap shrink-0\`}>{headerCtaLabel}</button>
        </div>
      </header>

      {!transparentBg && (includeHero ? (
        <div className="relative flex-1 flex flex-col justify-between px-5 sm:px-8 pt-6 pb-8">
          <div style={{ minHeight: isMobile ? \`\${Math.max(290, ry * 2 + tileSize + 24)}px\` : \`\${Math.max(380, ry * 2 + tileSize + 28)}px\` }} className="relative flex-1 flex items-center justify-center">
            <div className="relative flex items-center justify-center">
              <div style={{ width: \`\${centerWidth}px\`, height: \`\${centerHeight}px\` }} className="rounded-xl overflow-hidden border border-black/10 shadow-md"><img src={orbitImages[activeOrbitIdx % orbitImages.length]} alt="Featured look" className="w-full h-full object-cover" /></div>
              {coords.map((pos, idx) => (
                <button key={idx} type="button" onMouseEnter={() => setActiveOrbitIdx(idx)} style={{ width: \`\${tileSize}px\`, height: \`\${tileSize}px\`, transform: \`translate3d(\${pos.x}px, \${pos.y}px, 0) rotate(\${pos.rot}deg)\` }} className={\`absolute \${isMobile ? "rounded-[12px]" : "rounded-[16px]"} overflow-hidden border border-black/10 shadow-md transition-transform duration-300\`}>
                  <img src={orbitImages[idx % orbitImages.length]} alt={\`Look \${idx + 1}\`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h1 className="text-[38px] sm:text-[46px] font-semibold tracking-[-0.03em] leading-[1.03]">
                <span className="block">{heroTitle}</span>
                <span style={{ color: inkMuted }} className="block font-medium">{heroSubtitle}</span>
              </h1>
              <p style={{ color: inkMuted }} className="mt-2.5 text-[14.5px] max-w-[460px] leading-[1.55]">{heroDescription}</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button type="button" onClick={() => onNavigate?.(primaryCtaLabel, "#catalog")} style={{ backgroundColor: isLight ? "#141416" : "#FFFFFF", color: isLight ? "#FFFFFF" : "#111113" }} className="min-h-[42px] px-5 py-2 rounded-full text-sm font-semibold">{primaryCtaLabel}</button>
              <button type="button" onClick={() => onNavigate?.(secondaryCtaLabel, "#reel")} style={{ color: inkPrimary }} className="min-h-[42px] px-5 py-2 rounded-full border border-black/20 text-sm font-medium">{secondaryCtaLabel}</button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center p-12 text-sm opacity-65">Hover the centered dark pill or toggle Light/Dark mode live.</div>
      ))}
    </section>
  );
};
`;
};

const propsData = [
  { name: "brandName", type: "string", default: '"Forma"', description: "Studio identifier paired with the corner geometric mark." },
  { name: "logoUrl", type: "string", default: '""', description: "Optional custom company logo image pinned cleanly in the top-left corner." },
  { name: "defaultTheme", type: '"light" | "dark"', default: '"light"', description: "Initial showcase surface polarity, toggled live via the Sun/Moon switch inside the center pill." },
  { name: "menuLabel", type: "string", default: '"Menu"', description: "Label displayed inside the fixed compact obsidian top-center pill." },
  { name: "primaryLinks", type: "MinimalMorphLinkItem[]", default: "PDPs / Products / Videos / Our features", description: "Staggered links inside the frosted glassy sheet; hovering reveals a solid pure black square beside each label." },
  { name: "legalLinks", type: "MinimalMorphLinkItem[]", default: "Privacy / Terms / Cookies", description: "Compact legal footer links sequenced underneath a subtle hairline rule." },
  { name: "headerCtaLabel", type: "string", default: '"Get started"', description: "Action pill paired beside the right-corner profile button." },
  { name: "orbitImageSize", type: "number", default: "84", description: "Desktop pixel size (56–120 px) of the orbiting lookbook cards; proportionally scaled for center preview and mobile." },
  { name: "includeHero", type: "boolean", default: "true", description: "Synced toggle between Navbar Only and complete Hero + Navbar output." },
  { name: "transparentBg", type: "boolean", default: "false", description: "Renders the header bar over transparent host backgrounds without the showcase hero canvas." },
];

const OVERVIEW_COMPATIBILITY = {
  packages: "lucide-react for the User, Sun, and Moon icons inside the floating pill.",
  tailwind: "Works out of the box with Tailwind CSS v3.4+ and v4 utility classes including backdrop-blur.",
  fontsAndAliases: "Load Plus Jakarta Sans (Google Fonts). Standalone TSX file with zero workspace path-alias imports required.",
  frameworks: "Built for React 18/19 + TypeScript. The ResizeObserver orbit placement and frosted sheet morph translate directly to Vue 3 or vanilla CSS transitions.",
};

const OVERVIEW_FAQS = [
  {
    question: "Can I customize this without editing code?",
    answer:
      "Yes. Open the Customize tab below to choose Code Export Scope (Navbar Only or Hero + Navbar), switch Default Polarity (Light or Dark), scale Orbit Lookbook Image Size (56–120 px), edit Brand Name, Menu Label, Header/Primary/Secondary CTAs, Hero Headline/Subtitle/Description, paste or upload a Corner Brand Logo, and edit all Primary Navigation Links and Legal Footer Links before copying your TSX code. External logo or lookbook image URLs remain saved directly inside the exported TSX; files uploaded from your device preview locally via data URLs, so host them or use /public/images/ paths in your app.",
  },
  {
    question: "How does the centered pill keep clean spacing at 390px mobile?",
    answer:
      "Minimal Top Morph keeps its compact dark pill pinned dead-center on both desktop and mobile while scaling right-side controls cleanly (and supporting an optional compactMobileCta mode when paired with long custom action labels inside transitions).",
  },
  {
    question: "Do I need extra animation libraries or specific framework versions?",
    answer:
      "Only React 18+, Tailwind CSS, and lucide-react are needed. All morphing frosted-glass expansions, solid square hover indicators, and orbit image tilts run purely with CSS transitions and ResizeObserver.",
  },
  {
    question: "Is Minimal Top Morph free?",
    answer:
      "No — Minimal Top Morph is a Pro component. Access requires a Pro plan: $10/month (billed quarterly), $99/year, or $199 lifetime.",
  },
];

const MinimalTopMorphNavigationPage = () => {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lowerTab, setLowerTab] = useState<"overview" | "customize">("overview");
  const [codeExportScope, setCodeExportScope] = useState<"navbar" | "full">("full");
  const [key, setKey] = useState(0);

  const [brandName, setBrandName] = useState("Forma");
  const [logoUrl, setLogoUrl] = useState("");
  const [defaultTheme, setDefaultTheme] = useState<"light" | "dark">("light");
  const [heroTitle, setHeroTitle] = useState("Your catalog,");
  const [heroSubtitle, setHeroSubtitle] = useState("instantly re-shot.");
  const [heroDescription, setHeroDescription] = useState(
    "Studio lookbook photography, interactive video loops, and high-converting PDPs produced automatically from a single product brief."
  );
  const [primaryCtaLabel, setPrimaryCtaLabel] = useState("Explore catalog");
  const [secondaryCtaLabel, setSecondaryCtaLabel] = useState("Watch studio reel");
  const [headerCtaLabel, setHeaderCtaLabel] = useState("Get started");
  const [menuLabel, setMenuLabel] = useState("Menu");
  const [orbitImageSize, setOrbitImageSize] = useState(84);
  const [primaryLinks, setPrimaryLinks] = useState<MinimalMorphLinkItem[]>(DEFAULT_MINIMAL_PRIMARY_LINKS);
  const [legalLinks, setLegalLinks] = useState<MinimalMorphLinkItem[]>(DEFAULT_MINIMAL_LEGAL_LINKS);

  const logoUploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Minimal Top Morph — Frosted Pill Dropdown & Live Theme | AnimateKit";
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
    setBrandName("Forma");
    setLogoUrl("");
    setDefaultTheme("light");
    setHeroTitle("Your catalog,");
    setHeroSubtitle("instantly re-shot.");
    setHeroDescription(
      "Studio lookbook photography, interactive video loops, and high-converting PDPs produced automatically from a single product brief."
    );
    setPrimaryCtaLabel("Explore catalog");
    setSecondaryCtaLabel("Watch studio reel");
    setHeaderCtaLabel("Get started");
    setMenuLabel("Menu");
    setOrbitImageSize(84);
    setPrimaryLinks(DEFAULT_MINIMAL_PRIMARY_LINKS);
    setLegalLinks(DEFAULT_MINIMAL_LEGAL_LINKS);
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
          <h1 className="text-2xl font-bold text-foreground">Minimal Top Morph</h1>
          <ProBadge size="sm" />
        </div>
        <p className="text-sm text-[#B5B5BD] mt-1 max-w-2xl leading-relaxed">
          Top-center floating dark pill with live Light/Dark switch that preserves its exact compact size inside a frosted glassy sheet expanding behind it, revealing staggered links with solid black hover squares.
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
              <div className="w-full max-w-[390px] mx-auto rounded-[28px] border-[6px] border-neutral-800 shadow-2xl overflow-hidden bg-[#FAFAFA]">
                <MinimalTopMorphNavigation
                  key={`${key}-mobile`}
                  brandName={brandName}
                  logoUrl={logoUrl}
                  defaultTheme={defaultTheme}
                  heroTitle={heroTitle}
                  heroSubtitle={heroSubtitle}
                  heroDescription={heroDescription}
                  primaryCtaLabel={primaryCtaLabel}
                  secondaryCtaLabel={secondaryCtaLabel}
                  headerCtaLabel={headerCtaLabel}
                  menuLabel={menuLabel}
                  orbitImageSize={orbitImageSize}
                  primaryLinks={primaryLinks}
                  legalLinks={legalLinks}
                  forceMobile
                  className="rounded-none"
                />
              </div>
            ) : (
              <MinimalTopMorphNavigation
                key={`${key}-desktop`}
                brandName={brandName}
                logoUrl={logoUrl}
                defaultTheme={defaultTheme}
                heroTitle={heroTitle}
                heroSubtitle={heroSubtitle}
                heroDescription={heroDescription}
                primaryCtaLabel={primaryCtaLabel}
                secondaryCtaLabel={secondaryCtaLabel}
                headerCtaLabel={headerCtaLabel}
                menuLabel={menuLabel}
                orbitImageSize={orbitImageSize}
                primaryLinks={primaryLinks}
                legalLinks={legalLinks}
              />
            )}
          </PreviewFrame>
        ) : (
          <CodeBlock
            code={generateMinimalMorphCode({
              exportScope: codeExportScope,
              brandName,
              logoUrl,
              heroTitle,
              heroSubtitle,
              heroDescription,
              primaryCtaLabel,
              secondaryCtaLabel,
              headerCtaLabel,
              menuLabel,
              defaultTheme,
              orbitImageSize,
              primaryLinks,
              legalLinks,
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
        <ProOverviewSection
          kicker="Minimal Frosted Navigation"
          title="Minimal Top Morph — React & Tailwind CSS Frosted Pill Header"
          description="A compact obsidian pill header with an embedded Light/Dark polarity switch that smoothly expands into a frosted glass menu sheet, featuring staggered links with solid square hover markers and an orbiting lookbook hero stage."
          compatibility={OVERVIEW_COMPATIBILITY}
          faqs={OVERVIEW_FAQS}
        />
      ) : (
        <div className="px-4 sm:px-6 md:px-8 pb-8">
          <div className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Customize Minimal Top Morph</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Configure initial theme polarity, corner logo, navigation links, hero messaging, and export scope.
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={resetDefaults} className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-foreground">
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-lg border border-border bg-neutral-900/60 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-white">Code Export Scope</p>
                  <p className="text-[11px] text-zinc-400">Synced with Code tab — choose Navbar Only or Hero + Navbar.</p>
                </div>
                {exportToggleBar}
              </div>

              <div className="rounded-lg border border-border bg-neutral-900/60 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-white">Default Polarity</p>
                  <p className="text-[11px] text-zinc-400">Preview starts in Light mode; toggle anytime in pill.</p>
                </div>
                <ToggleGroup
                  type="single"
                  value={defaultTheme}
                  onValueChange={(v) => v && setDefaultTheme(v as "light" | "dark")}
                  className="bg-secondary rounded-lg p-1"
                >
                  <ToggleGroupItem value="light" className="data-[state=on]:bg-background px-3 py-1 text-xs rounded-md">Light</ToggleGroupItem>
                  <ToggleGroupItem value="dark" className="data-[state=on]:bg-background px-3 py-1 text-xs rounded-md">Dark</ToggleGroupItem>
                </ToggleGroup>
              </div>
            </div>

            {/* Orbit Lookbook Image Size Slider */}
            <div className="rounded-lg border border-border bg-neutral-900/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium text-white">Orbit Lookbook Image Size</Label>
                <span className="text-xs font-mono text-zinc-300 tabular-nums">{orbitImageSize} px</span>
              </div>
              <Slider
                value={[orbitImageSize]}
                min={56}
                max={120}
                step={2}
                onValueChange={(v) => setOrbitImageSize(v[0])}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Brand Name</Label>
                <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Header Right CTA</Label>
                <Input value={headerCtaLabel} onChange={(e) => setHeaderCtaLabel(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Hero Title Line 1</Label>
                <Input value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Hero Title Line 2</Label>
                <Input value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5 lg:col-span-2">
                <Label className="text-xs text-zinc-300">Hero Description</Label>
                <Input value={heroDescription} onChange={(e) => setHeroDescription(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Primary CTA</Label>
                <Input value={primaryCtaLabel} onChange={(e) => setPrimaryCtaLabel(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-zinc-300">Secondary CTA</Label>
                <Input value={secondaryCtaLabel} onChange={(e) => setSecondaryCtaLabel(e.target.value)} className="h-9 text-xs" />
              </div>
            </div>

            <div className="border-t border-border pt-5 space-y-2 rounded-lg">
              <Label className="text-xs font-medium text-white">Corner Brand Logo</Label>
              <div className="flex items-center gap-2 max-w-xl">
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

            <div className="border-t border-border pt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2.5">
                <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-300">Primary Menu Links</h4>
                <div className="grid grid-cols-2 gap-2">
                  {primaryLinks.map((l, idx) => (
                    <Input
                      key={l.href}
                      value={l.label}
                      onChange={(e) =>
                        setPrimaryLinks((prev) => prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)))
                      }
                      className="h-8 text-xs"
                    />
                  ))}
                </div>
              </div>
              <div className="space-y-2.5">
                <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-300">Legal Footer Links</h4>
                <div className="grid grid-cols-3 gap-2">
                  {legalLinks.map((l, idx) => (
                    <Input
                      key={l.href}
                      value={l.label}
                      onChange={(e) =>
                        setLegalLinks((prev) => prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)))
                      }
                      className="h-8 text-xs"
                    />
                  ))}
                </div>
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
          className="fixed inset-0 z-50 bg-[#FAFAFA] flex flex-col overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Full screen minimal top morph navigation preview"
        >
          <div className="fixed bottom-4 right-4 z-50">
            <Button variant="secondary" size="sm" onClick={() => setIsFullscreen(false)} className="bg-neutral-900 hover:bg-neutral-800 text-white border border-black/10 shadow-lg gap-1.5 text-xs">
              <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
            </Button>
          </div>
          <div className={viewportMode === "mobile" ? "flex-1 flex items-center justify-center min-h-screen w-full p-4 sm:p-6 bg-[#111216]" : "flex-1 flex items-stretch justify-center min-h-screen w-full"}>
            <MinimalTopMorphNavigation
              brandName={brandName}
              logoUrl={logoUrl}
              defaultTheme={defaultTheme}
              heroTitle={heroTitle}
              heroSubtitle={heroSubtitle}
              heroDescription={heroDescription}
              primaryCtaLabel={primaryCtaLabel}
              secondaryCtaLabel={secondaryCtaLabel}
              headerCtaLabel={headerCtaLabel}
              menuLabel={menuLabel}
              orbitImageSize={orbitImageSize}
              primaryLinks={primaryLinks}
              legalLinks={legalLinks}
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

export default MinimalTopMorphNavigationPage;
